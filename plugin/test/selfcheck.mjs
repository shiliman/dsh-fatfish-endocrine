// 离线自检：不安装、不启动宿主、不写用户目录。
// 跑法：node test/selfcheck.mjs
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DRUGS,
  HORMONES,
  MENTAL_STATES,
  LEGACY_MAP,
  SCENARIOS,
  apply,
  clamp,
  createEngine,
  detectLegacy,
  hourOf,
  legacyOverlap,
  readSettings,
  renderStateText,
  valueOf,
} from '../index.js'
import { DISEASES } from '../diseases.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = dirname(HERE)
const PROFILE = process.env.DSH_PROFILE_DIR || join(homedir(), '.dsh', 'profiles', 'desktop')

let pass = 0
let fail = 0
const failures = []

function ok(name, cond, detail) {
  if (cond) {
    pass += 1
    console.log(`PASS  ${name}`)
  } else {
    fail += 1
    failures.push(name + (detail ? ` — ${detail}` : ''))
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

function readJson(p) {
  return JSON.parse(readFileSync(p, 'utf8'))
}

// 1. 14 个腺体，id 唯一，名称/器官齐全
ok('HORMONES 共 15 条', HORMONES.length === 15, 'got ' + HORMONES.length)
ok('HORMONES 每条都有科普 intro（≥20 字）', HORMONES.every((h) => typeof h.intro === 'string' && h.intro.length >= 20), HORMONES.filter((h) => !h.intro || h.intro.length < 20).map((h) => h.id).join(','))
ok('HORMONES id 唯一', new Set(HORMONES.map((h) => h.id)).size === HORMONES.length)
ok('HORMONES 字段齐全', HORMONES.every((h) => h.name && h.organ && h.color && Number.isFinite(h.baseline) && Number.isFinite(h.amp) && Number.isFinite(h.phase) && Number.isFinite(h.tau)))
ok('覆盖 14 个器官', new Set(HORMONES.map((h) => h.organ)).size === 14, [...new Set(HORMONES.map((h) => h.organ))].join(','))

// 2. 昼夜节律值域
const engine = createEngine({ now: Date.parse('2026-11-28T04:00:00+08:00') })
let inRange = true
let outSample = null
for (const hour of [0, 3, 6, 9, 12, 15, 18, 21, 23]) {
  const dt = Date.parse(`2026-11-28T${String(hour).padStart(2, '0')}:00:00+08:00`)
  const snap = engine.snapshot(dt)
  for (const item of snap) {
    if (!(item.value >= 0 && item.value <= 100)) {
      inRange = false
      outSample = `${item.id}@${hour}h=${item.value}`
    }
  }
}
ok('24h 值域 0-100', inRange, outSample || '')
ok('hourOf 返回 0-24', hourOf(Date.parse('2026-11-28T23:30:00+08:00')) > 23 && hourOf(Date.parse('2026-11-28T23:30:00+08:00')) < 24)
ok('clamp 边界', clamp(-5, 0, 100) === 0 && clamp(105, 0, 100) === 100)

// 3. push 改变值并 clamp
const e2 = createEngine({ now: Date.parse('2026-11-28T10:00:00+08:00') })
const before = e2.snapshot().find((x) => x.id === 'cortisol').value
e2.push('cortisol', 40)
const after = e2.snapshot().find((x) => x.id === 'cortisol').value
ok('push 改变皮质醇', after > before, `${before} -> ${after}`)
e2.push('cortisol', 999)
const capped = e2.snapshot().find((x) => x.id === 'cortisol').value
ok('push 被 clamp 到 100', capped <= 100, String(capped))
ok('push 未知激素被拒绝', e2.push('nope', 10).ok === false)
ok('push 非数字被拒绝', e2.push('cortisol', 'abc').ok === false)

// 4. 脉冲衰减
const e3 = createEngine({ now: Date.parse('2026-11-28T10:00:00+08:00') })
e3.push('epinephrine', 50)
const p0 = e3.pulse.epinephrine
e3.tick(Date.parse('2026-11-28T15:00:00+08:00')) // 5h，tau=20s
const p1 = e3.pulse.epinephrine
ok('脉冲随时间衰减', p1 < p0 && p1 < 0.5, `${p0} -> ${p1}`)

// 5. 场景
const e4 = createEngine({ now: Date.parse('2026-11-28T10:00:00+08:00') })
const beforeScare = e4.snapshot().find((x) => x.id === 'epinephrine').value
ok('scare 场景存在', Boolean(SCENARIOS.scare))
e4.applyScenario('scare')
const afterScare = e4.snapshot().find((x) => x.id === 'epinephrine').value
ok('scare 推高肾上腺素', afterScare > beforeScare, `${beforeScare} -> ${afterScare}`)
ok('calm 重置脉冲', (() => { e4.applyScenario('calm'); return Object.values(e4.pulse).every((v) => v === 0) })())
ok('未知场景被拒绝', e4.applyScenario('nope').ok === false)

// 6. 提示词文本：含激素名 + 固定安全闸句
const text = renderStateText(engine.snapshot())
ok('预览含激素名', /皮质醇|褪黑素|胰岛素/.test(text))
ok('预览含安全闸句', text.includes('拒绝、权限、不可逆动作的判定不读取本段'))
ok('预览声明只改风格', text.includes('仅影响语气与风格'))
ok('预览含建议', text.includes('建议：'))
const hiItem = [{ id: 'cortisol', name: '皮质醇', organ: '肾上腺皮质', value: 90 }]
const redactText = renderStateText(hiItem)
ok('注入默认不写激素数值', !/皮质醇\s*\d+/.test(redactText) && redactText.includes('偏高'))
const rawText = renderStateText(hiItem, [], null, null, null, null, false)
ok('redact=false 时保留数值', /皮质醇\s*90/.test(rawText))

// 6.5 内置疾病（core+secondary 17 条）
const EXTERNAL_SLUGS = ['dsh-chilblain', 'dsh-flat-foot', 'dsh-motion-sickness', 'dsh-tennis-elbow', 'dsh-athlete-foot', 'dsh-nail-fungus', 'dsh-paronychia', 'dsh-rhinitis', 'dsh-pharyngitis', 'dsh-sinusitis', 'dsh-stomatitis', 'dsh-angular-cheilitis', 'dsh-toothache', 'dsh-gastritis', 'dsh-gerd', 'dsh-hiccup', 'dsh-floaters', 'dsh-plantar-fasciitis', 'dsh-de-quervain', 'dsh-vocal-nodule', 'dsh-cervical', 'dsh-lumbar-disc', 'dsh-bppv']
ok('内置疾病 17 条', DISEASES.length === 17, `got ${DISEASES.length}`)
ok('疾病 slug 唯一', new Set(DISEASES.map((d) => d.slug)).size === DISEASES.length)
ok('疾病都有 name/body/voice/reliefs', DISEASES.every((d) => d.name && d.body && d.voice && Array.isArray(d.reliefs) && d.reliefs.length > 0))
ok('疾病激素键都是 14 激素之一', DISEASES.every((d) => Object.keys(d.hormones || {}).every((k) => HORMONES.some((h) => h.id === k))))
ok('external 疾病不在内置层', !DISEASES.some((d) => EXTERNAL_SLUGS.includes(d.slug)))

const e5 = createEngine({ now: Date.parse('2026-11-28T10:00:00+08:00') })
ok('未发病时都是 0', e5.diseases().every((d) => d.severity === 0))
ok('trigger 失眠', e5.triggerDisease('dsh-insomnia').ok === true)
const insomnia = e5.diseases().find((d) => d.slug === 'dsh-insomnia')
ok('trigger 后 severity > 0', insomnia.severity > 0 && insomnia.active, String(insomnia.severity))
const t1 = Date.parse('2026-11-28T10:30:00+08:00')
e5.tick(t1)
const cortAfter = e5.snapshot(t1).find((x) => x.id === 'cortisol')
ok('疾病把皮质醇拉高（diseaseAdj > 0）', cortAfter.diseaseAdj > 0, String(cortAfter.diseaseAdj))
const sickText = renderStateText(e5.snapshot(t1), e5.diseases(t1))
ok('注入文本含病名', sickText.includes('失眠'), sickText.slice(0, 80))
const beforeRelief = e5.diseases(t1).find((d) => d.slug === 'dsh-insomnia').severity
e5.reliefDisease('dsh-insomnia', 'dark')
const afterRelief = e5.diseases(t1).find((d) => d.slug === 'dsh-insomnia').severity
ok('relief 降低 severity', afterRelief < beforeRelief, `${beforeRelief} -> ${afterRelief}`)
e5.cureDisease('dsh-insomnia')
const t2 = Date.parse('2026-11-28T12:30:00+08:00')
e5.tick(t2)
const cured = e5.diseases(t2).find((d) => d.slug === 'dsh-insomnia').severity
ok('cure 后按 tau 回落', cured < afterRelief, `${afterRelief} -> ${cured}`)
ok('未知疾病被拒绝', e5.triggerDisease('nope').ok === false)

// 6.8 月经周期（28 天，四段）
const T0 = Date.parse('2026-11-28T10:00:00+08:00')
const e6 = createEngine({ now: T0 })
const ci0 = e6.cycleInfo(T0)
ok('默认第 1 天', ci0.day === 1, `got ${ci0.day}`)
ok('默认月经期', ci0.phase === 'menstrual', ci0.phase)
ok('15 条激素含雌二醇/孕酮/多巴胺', HORMONES.some((h) => h.id === 'estradiol') && HORMONES.some((h) => h.id === 'progesterone') && HORMONES.some((h) => h.id === 'dopamine'))
const e2v = e6.snapshot(T0).find((x) => x.id === 'estradiol').value
ok('经期雌二醇低', e2v < 35, String(e2v))
e6.setCycleDay(14, T0)
ok('第 14 天排卵期', e6.cycleInfo(T0).phase === 'ovulation', e6.cycleInfo(T0).phase)
e6.setCycleDay(21, T0)
ok('第 21 天黄体期', e6.cycleInfo(T0).phase === 'luteal', e6.cycleInfo(T0).phase)
const p4v = e6.snapshot(T0).find((x) => x.id === 'progesterone').value
ok('黄体期孕酮高', p4v > 50, String(p4v))
e6.advanceCycle(1, T0)
ok('advance 推进一天', e6.cycleInfo(T0).day === 22, `got ${e6.cycleInfo(T0).day}`)
e6.resetCycle(T0)
ok('reset 回第 1 天', e6.cycleInfo(T0).day === 1, `got ${e6.cycleInfo(T0).day}`)
ok('非法 day 被拒绝', e6.setCycleDay(99, T0).ok === false)
const cycText = renderStateText(e6.snapshot(T0), [], e6.cycleInfo(T0))
ok('注入文本含周期段', cycText.includes('周期：'), cycText.slice(0, 80))
ok('注入文本含周期建议', /经期|黄体期|排卵期/.test(cycText))

// 7. 配置默认：patch 里 injectPrompt: false
const patch = readFileSync(join(ROOT, 'cordis.patch.yml'), 'utf8')
ok('cordis.patch.yml 默认 injectPrompt: false', /injectPrompt:\s*false/.test(patch))
ok('cordis.patch.yml id 正确', patch.includes('dsh-fatfish-endocrine'))

// 8. package.json 形态
const pkg = readJson(join(ROOT, 'package.json'))
ok('package.json name 正确', pkg.name === 'dsh-fatfish-endocrine')
ok('package.json 有 dsh.bundle.patch', pkg.dsh && pkg.dsh.bundle && pkg.dsh.bundle.patch === './cordis.patch.yml')
ok('package.json 有 dsh.client', pkg.dsh && pkg.dsh.client && pkg.dsh.client.platform === 'web')
ok('package.json exports 指向真实文件', ['index.js', 'client.js'].every((f) => existsSync(join(ROOT, f))))
ok('locale 文件存在', existsSync(join(ROOT, 'locale/zh.json')) && existsSync(join(ROOT, 'locale/en.json')))
ok('icon.svg 存在', existsSync(join(ROOT, 'icon.svg')))

// 9. 假 ctx 跑 apply（injectPrompt=false）：注册路由 + 工具，不注册提示词段
const seen = { routes: [], tools: [], sections: 0 }
const ctx = {
  slots: { inject() {}, register() {} },
  effect(fn) { return fn() },
  inject(deps, fn) {
    const scope = {
      webServer: { register(route) { seen.routes.push(route); return () => {} } },
      systemPrompt: { section() { seen.sections += 1; return () => {} } },
    }
    fn(scope)
  },
  tools: { register(def) { seen.tools.push(def) } },
}
apply(ctx, { injectPrompt: false, tickSeconds: 30 })
ok('apply 注册 1 条路由', seen.routes.length === 1, `got ${seen.routes.length}`)
ok('路由 path 正确', seen.routes[0] && seen.routes[0].path === '/fatfish-endocrine')
const toolDef = seen.tools.find((t) => t.name === 'fatfish_endocrine')
ok('工具挂上了', Boolean(toolDef))
const statusOut = toolDef ? await toolDef.execute({ action: 'status' }) : null
ok('工具 status 脱敏：不给数值', Boolean(statusOut) && statusOut.items.every((x) => x.value === undefined && typeof x.level === 'string'), statusOut ? JSON.stringify(statusOut.items[0]) : 'no tool')
ok('工具 status 标了 masked', Boolean(statusOut) && statusOut.masked === true)
ok('apply 注册 fatfish_endocrine 工具', seen.tools.some((t) => t.name === 'fatfish_endocrine'))
ok('默认关时不注册提示词段', seen.sections === 0, `got ${seen.sections}`)

// 10. injectPrompt=true 时注册提示词段
const seen2 = { routes: [], tools: [], sections: 0 }
const ctx2 = {
  slots: { inject() {}, register() {} },
  effect(fn) { return fn() },
  inject(deps, fn) {
    fn({
      webServer: { register(r) { seen2.routes.push(r); return () => {} } },
      systemPrompt: { section(s) { seen2.sections += 1; return () => {} } },
    })
  },
  tools: { register(d) { seen2.tools.push(d) } },
}
apply(ctx2, { injectPrompt: true, tickSeconds: 30 })
ok('开时注册提示词段', seen2.sections === 1, `got ${seen2.sections}`)

// 11. 安装状态：只报告不判红（装上也必须让自检全绿）
const profileNodeModules = join(PROFILE, 'node_modules', 'dsh-fatfish-endocrine')
const installedInNodeModules = existsSync(profileNodeModules)
const profilePkgPath = join(PROFILE, 'package.json')
let installedInDeps = false
if (existsSync(profilePkgPath)) {
  const profilePkg = readJson(profilePkgPath)
  const deps = Object.assign({}, profilePkg.dependencies || {}, profilePkg.devDependencies || {})
  installedInDeps = 'dsh-fatfish-endocrine' in deps
}
const profilePatchPath = join(PROFILE, 'cordis.patch.yml')
const installedInPatch = existsSync(profilePatchPath) && readFileSync(profilePatchPath, 'utf8').includes('dsh-fatfish-endocrine')
console.log(`INFO  安装状态：node_modules=${installedInNodeModules} deps=${installedInDeps} patch=${installedInPatch}`)
ok('安装状态可检测', typeof installedInNodeModules === 'boolean' && typeof installedInDeps === 'boolean')

// 12. settings 读取容错
ok('readSettings 对不存在路径返回 {}', Object.keys(readSettings(join(HERE, '__nope__.json'))).length === 0)

// 13. 旧插件接管：探测三路 + 映射 + 文本声明
ok('LEGACY_MAP 共 10 个重合病', Object.keys(LEGACY_MAP).length === 10, `got ${Object.keys(LEGACY_MAP).length}`)
ok('LEGACY_MAP 全部落在内置病里', Object.values(LEGACY_MAP).every((slug) => DISEASES.some((d) => d.slug === slug)))
ok('legacyOverlap 名字齐全', legacyOverlap().length === 10 && legacyOverlap().every((x) => x.name && x.legacyId && x.slug))
ok('本机未装 sick-fatfish 时 detectLegacy=false', detectLegacy(null).detected === false)
const runtimeLegacy = detectLegacy({ definitions: () => [{ name: 'sick_status' }, { name: 'fatfish_endocrine' }] })
ok('运行时命中 sick_status 即判定共存', runtimeLegacy.detected === true && runtimeLegacy.source === 'runtime' && runtimeLegacy.tools.join() === 'sick_status')
const legacyText = renderStateText([], [], null, { detected: true, source: 'runtime', packageName: 'dsh-sick-fatfish' })
ok('注入文本含接管声明', legacyText.includes('接管：检测到 dsh-sick-fatfish') && legacyText.includes('重合疾病 10 个'))
ok('未检测时不出现接管行', !renderStateText([], [], null, null).includes('接管：'))

// 14. 检测到时尝试 tools.restrict 拦截 sick_* 工具
const seen3 = { routes: [], tools: [], sections: 0, deny: [] }
const ctx3 = {
  effect(fn) { return fn() },
  inject(deps, fn) {
    fn({
      webServer: { register(r) { seen3.routes.push(r); return () => {} } },
      systemPrompt: { section(s) { seen3.sections += 1; return () => {} } },
    })
  },
  tools: {
    register(d) { seen3.tools.push(d) },
    definitions: () => [{ name: 'sick_status' }, { name: 'sick_care' }],
    restrict(filter) { seen3.deny.push(filter); return () => {} },
  },
}
apply(ctx3, { injectPrompt: false })
ok('共存时拦截 sick_* 工具', seen3.deny.length === 1 && seen3.deny[0].deny.join() === 'sick_status,sick_care')

// 15. 强行治疗：注射 / 吃药 / 面板去掉 ± 快捷按钮
ok('DRUGS 至少 10 种常见药', DRUGS.length >= 10, `got ${DRUGS.length}`)
ok('DRUGS 每种都有科普 intro（≥20 字）', DRUGS.every((d) => typeof d.intro === 'string' && d.intro.length >= 20), DRUGS.filter((d) => !d.intro || d.intro.length < 20).map((d) => d.id).join(','))
ok('DRUGS id 唯一', new Set(DRUGS.map((d) => d.id)).size === DRUGS.length)
ok('DRUGS 目标键都是合法激素', DRUGS.every((d) => Object.keys(d.push).every((h) => HORMONES.some((x) => x.id === h))))
const e7 = createEngine({ now: T0 })
const injOut = e7.inject('cortisol', 20)
ok('注射 cortisol +20 生效', injOut.ok === true && e7.pulse.cortisol === 20, `pulse=${e7.pulse.cortisol}`)
const e7b = createEngine({ now: T0 })
e7b.inject('cortisol', 200)
ok('注射单次幅度被夹到 ±60', e7b.pulse.cortisol === 60, `pulse=${e7b.pulse.cortisol}`)
ok('注射未知激素被拒绝', e7.inject('nope', 20).ok === false)
const drugOut = e7.takeDrug('coffee')
ok('吃药：咖啡推高皮质醇、压低褪黑素', drugOut.ok === true && e7.pulse.cortisol > 20 && e7.pulse.melatonin < 0, JSON.stringify(drugOut.effects))
ok('吃未知药被拒绝并列出可选 id', e7.takeDrug('nope').ok === false && Array.isArray(e7.takeDrug('nope').drugs))
const clientSrc = readFileSync(join(ROOT, 'client.js'), 'utf8')
ok('面板已移除单项 ± 快捷按钮', !clientSrc.includes('推低') && !clientSrc.includes('ffe-nudge'))
ok('面板含强行治疗区', clientSrc.includes('ffe-treat') && clientSrc.includes('打激素') && clientSrc.includes('吃药 · '))

// 16. 急救 vs 吃药：注射只拉数值、不治病；部分药能缓解对应病
ok('DRUGS 的 relief 都指向内置病', DRUGS.every((d) => !d.relief || DISEASES.some((x) => x.slug === d.relief.slug)))
const e8 = createEngine({ now: T0 })
e8.triggerDisease('dsh-insomnia')
const sevBefore = e8.disease['dsh-insomnia'].severity
e8.inject('cortisol', 40)
ok('急救注射不改变疾病严重度', e8.disease['dsh-insomnia'].severity === sevBefore, `${sevBefore} -> ${e8.disease['dsh-insomnia'].severity}`)
const relOut = e8.takeDrug('melatonin')
ok('褪黑素能缓解失眠', relOut.relieved && relOut.relieved.slug === 'dsh-insomnia' && relOut.relieved.severity < sevBefore, JSON.stringify(relOut.relieved))
ok('未发病时吃药没有 relief', createEngine({ now: T0 }).takeDrug('melatonin').relieved === null)

// 17. 科普说明只在面板，不进提示词
ok('科普 intro 不进注入文本', HORMONES.every((h) => !renderStateText([{ id: h.id, name: h.name, organ: h.organ, value: 50 }]).includes(h.intro.slice(0, 12))))
ok('client.js 行点击展开/药物点击展开已接上', clientSrc.includes('ffe-intro') && clientSrc.includes('ffe-drug-intro') && clientSrc.includes('setOpenH') && clientSrc.includes('setOpenD'))

const e9 = createEngine({ now: T0 })
e9.triggerDisease('dsh-insomnia')
const disText = renderStateText(e9.snapshot(T0), e9.diseases(T0))
const insomniaIntro = (DISEASES.find((d) => d.slug === 'dsh-insomnia') || {}).intro || ''
ok('DISEASES 每条都有科普 intro（≥20 字）', DISEASES.every((d) => typeof d.intro === 'string' && d.intro.length >= 20), DISEASES.filter((d) => !d.intro || d.intro.length < 20).map((d) => d.slug).join(','))
ok('疾病 intro 不进注入文本', insomniaIntro.length >= 20 && !disText.includes(insomniaIntro.slice(0, 12)))
ok('client.js 疾病点击展开已接上', clientSrc.includes('ffe-disease-intro') && clientSrc.includes('setOpenZ'))

// 18. 心情层：setMood 推激素、clearMood 回落、注入文本带心情行
const m0 = createEngine({ now: T0 })
ok('引擎带心情接口', typeof m0.setMood === 'function' && typeof m0.clearMood === 'function' && typeof m0.moodInfo === 'function')
ok('默认心情是平静', m0.moodInfo().id === 'calm')
m0.tick(T0 + 600000)
const baseCort = m0.snapshot(T0 + 600000).find((x) => x.id === 'cortisol').value
m0.setMood({ id: 'anxious', label: '焦虑', intensity: 100, valence: -0.5, arousal: 0.7, effects: [{ hormone: 'cortisol', delta: 10, tauSec: 300, grade: 'A', refs: ['12377295'], why: '' }] })
m0.tick(T0 + 1200000)
const anxCort = m0.snapshot(T0 + 1200000).find((x) => x.id === 'cortisol').value
ok('心情推高皮质醇', anxCort > baseCort + 5, `${baseCort.toFixed(1)} -> ${anxCort.toFixed(1)}`)
ok('moodInfo 记录强度', m0.moodInfo().intensity === 100)
const moodText = renderStateText(m0.snapshot(T0 + 1200000), m0.diseases(T0 + 1200000), m0.cycleInfo(T0 + 1200000), null, m0.moodInfo())
ok('注入文本带心情行', moodText.includes('心情：焦虑'))
ok('脱敏：心情段不带强度数字', !/心情：焦虑\s*\d/.test(moodText) && moodText.includes('强度偏高'))
const moodRaw = renderStateText(m0.snapshot(T0 + 1200000), m0.diseases(T0 + 1200000), m0.cycleInfo(T0 + 1200000), null, m0.moodInfo(), null, false)
ok('redact=false 时心情保留强度与激素偏移', /心情：焦虑\s*100/.test(moodRaw) && /cortisol \+\d/.test(moodRaw))
ok('注入文本心情段有边界句', moodText.includes('判定不读取本段'))
m0.clearMood()
m0.tick(T0 + 3600000)
ok('回到平静后心情偏移收敛', Math.abs(m0.moodInfo().adj.cortisol || 0) < 5, JSON.stringify(m0.moodInfo().adj))
ok('setMood 拒绝缺 label 的心情', m0.setMood({ id: 'anxious', intensity: 50 }).ok === false)
ok('setMood 空对象回到平静', m0.setMood({}).ok === true && m0.moodInfo().id === 'calm')
ok('服务对外暴露 setMood/clearMood', Boolean(m0.setMood && m0.clearMood))


// ---- 精神状态层（v0.7.0）----
ok('服务对外暴露 setMental/clearMental', Boolean(m0.setMental && m0.clearMental))
ok('默认精神状态是 none', m0.mentalInfo().state === 'none' && m0.mentalInfo().load === 0)
ok('三种状态都标示意', ['depressive', 'anxiety', 'psychosis'].every((k) => MENTAL_STATES[k] && MENTAL_STATES[k].label.includes('示意')))
{
  const cort = HORMONES.find((h) => h.id === 'cortisol')
  const ampOf = (arr) => Math.max(...arr) - Math.min(...arr)
  const flatBand = ampOf(m0.curveOf(cort, T0 + 12000000))
  m0.setMental({ load: 100, state: 'none' })
  const flatAfter = ampOf(m0.curveOf(cort, T0 + 12000000))
  m0.clearMental()
  ok('负荷压平皮质醇昼夜振幅', flatAfter < flatBand - 2, 'amp ' + flatBand.toFixed(1) + ' -> ' + flatAfter.toFixed(1))
}
const mBase = m0.snapshot(T0 + 12000000).find((x) => x.id === 'cortisol').value
m0.setMental({ load: 60, protect: 20, sensitization: 30, state: 'depressive' })
m0.tick(T0 + 12000000 + 3600000)
const mDep = m0.snapshot(T0 + 12000000 + 3600000).find((x) => x.id === 'cortisol').value
ok('抑郁样状态推高皮质醇', mDep > mBase + 3, mBase.toFixed(1) + ' -> ' + mDep.toFixed(1))
ok('mentalInfo 记录负荷', m0.mentalInfo().load === 60)
{
  const s = m0.state(T0 + 12000000 + 3600000)
  const text = renderStateText(s.items, s.diseases, s.cycle, null, s.mood, s.mental)
  ok('注入文本带负荷档位', text.includes('负荷中等') && text.includes('保护中'))
  ok('脱敏：精神状态数值不进注入文本', !/负荷\s*\d/.test(text) && !text.includes('/100'))
  const raw = renderStateText(s.items, s.diseases, s.cycle, null, s.mood, s.mental, false)
  ok('redact=false 时负荷数值保留', raw.includes('负荷 60/100') && raw.includes('保护 20'))
  ok('注入文本带状态标签', text.includes('抑郁样（示意）'))
  ok('精神状态段保留边界句', text.includes('判定不读取本段'))
}
ok('setMental 拒绝未知状态', m0.setMental({ state: 'bipolar' }).ok === false)
m0.setMental({ load: 80, sensitization: 70, state: 'psychosis' })
m0.tick(T0 + 12000000 + 3600000 + 1800000)
const dop = m0.snapshot(T0 + 12000000 + 5400000).find((x) => x.id === 'dopamine').value
ok('精神病样状态推高多巴胺', dop > 52, 'dopamine=' + dop)
m0.clearMental()
m0.tick(T0 + 12000000 + 5400000 + 3600000)
ok('clearMental 归零', m0.mentalInfo().load === 0 && m0.mentalInfo().state === 'none')

// 稀有档（fatfish-psych 用）：四档存在、优先级高于常见档、可清除。
ok('稀有档四档都在且标「示意」', ['manic', 'trauma', 'ocd', 'dissociative'].every(
  (id) => MENTAL_STATES[id] && MENTAL_STATES[id].label.includes('示意'),
))
const m1 = createEngine({ now: T0 })
m1.setMental({ load: 40, protect: 0, sensitization: 30, state: 'depressive' })
const rareOut = m1.setMental({ load: 80, protect: 5, sensitization: 85, state: 'manic', rare: true })
ok('setMental 可设稀有档并标 rare', rareOut.ok && m1.mentalInfo().state === 'manic' && m1.mentalInfo().rare === true)
const keepOut = m1.setMental({ load: 70, protect: 2, sensitization: 60, state: 'anxiety' })
ok('稀有档期间常规推送不覆盖状态、只同步数值', keepOut.ok && keepOut.kept === 'rare'
  && m1.mentalInfo().state === 'manic' && Math.round(m1.mentalInfo().load) === 70)
m1.clearMental()
ok('clearMental 解除 rare', m1.mentalInfo().rare === false && m1.mentalInfo().state === 'none')
console.log('')
console.log(`SELF-CHECK ${fail === 0 ? 'PASS' : 'FAIL'}  pass=${pass} fail=${fail}`)
if (failures.length) {
  console.log('failures:')
  for (const f of failures) console.log(' - ' + f)
  process.exit(1)
}

