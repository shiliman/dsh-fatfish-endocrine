// dsh-fatfish-endocrine — host half.
// 女性肥鱼（默认形态）：14 个腺体激素（含卵巢雌二醇/孕酮）的昼夜节律 + 28 天月经周期 + 事件脉冲 + 17 个内置疾病（core/secondary 档）。
// 默认不注入提示词（C 档默认关）。
// 本插件只改语气/风格，不参与任何拒绝、权限、不可逆动作的判定。
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

import { DISEASES } from './diseases.js'

export const name = 'dsh-fatfish-endocrine'
export const inject = ['tools']

export const ROUTE = '/fatfish-endocrine'
export const SETTINGS_PATH = join(homedir(), '.dsh', 'fatfish-endocrine.json')
const PROFILE_DIR = process.env.DSH_PROFILE_DIR || join(homedir(), '.dsh', 'profiles', 'desktop')

// 旧的「疾病整合包」——检测到就由本插件优先接管两边重合的病。
export const LEGACY_PACKAGE = 'dsh-sick-fatfish'
export const LEGACY_TOOLS = ['sick_on', 'sick_off', 'sick_status', 'sick_roll', 'sick_set_level', 'sick_care', 'sick_relief', 'sick_cure', 'sick_worse']
// sick-fatfish 的疾病 id → 本插件内置 slug；只列两边都有的 10 个重合病。
export const LEGACY_MAP = {
  'dsh-carpal-tunnel': 'dsh-carpal-tunnel',
  'dsh-dry-eye': 'dsh-dry-eye',
  'dsh-eczema': 'dsh-eczema',
  'dsh-gout': 'dsh-gout',
  'dsh-ibs': 'dsh-ibs',
  'dsh-insomnia': 'dsh-insomnia',
  'dsh-kidney-stone': 'dsh-kidney-stone',
  'dsh-migraine': 'dsh-migraine',
  'dsh-orthostatic': 'dsh-orthostatic',
  'dsh-tinnitus': 'dsh-tinnitus',
}

// 14 个腺体，每个一个代表激素；卵巢的雌二醇/孕酮随月经周期变化。
// baseline/amp/phase 是昼夜节律参数；tau 是脉冲衰减时间常数（秒）。
// intro 是面板上的科普说明（点开才看，不进提示词）。
export const HORMONES = [
  { id: 'crh',          name: 'CRH',    en: 'CRH',          organ: '下丘脑',     unit: '', baseline: 30, amp: 10, phase: 7,  tau: 180, color: '#7aa2ff',
    intro: '下丘脑分泌的"总调度"：应激时第一个升高，命令垂体前叶放 ACTH。长期偏高会让人焦虑、睡浅；偏低则应激反应迟钝。' },
  { id: 'acth',         name: 'ACTH',   en: 'ACTH',         organ: '垂体前叶',   unit: '', baseline: 28, amp: 8,  phase: 8,  tau: 180, color: '#6f93f2',
    intro: '垂体前叶分泌，专门催肾上腺皮质产皮质醇。它高通常意味着皮质醇也高；它低则皮质醇可能不足。' },
  { id: 'adh',          name: 'ADH',    en: 'ADH',          organ: '垂体后叶',   unit: '', baseline: 45, amp: 6,  phase: 2,  tau: 240, color: '#5ad1c8',
    intro: '垂体后叶释放（下丘脑合成），让肾脏把水收回来。偏高→尿少、血钠被稀释；偏低→尿多，甚至尿崩。' },
  { id: 't4',           name: 'T4',     en: 'T4',           organ: '甲状腺',     unit: '', baseline: 50, amp: 6,  phase: 10, tau: 360, color: '#f0b35a',
    intro: '甲状腺分泌的主激素，管全身代谢速度。偏高→心悸、怕热、消瘦（甲亢）；偏低→怕冷、乏力、反应慢（甲减）。' },
  { id: 'pth',          name: 'PTH',    en: 'PTH',          organ: '甲状旁腺',   unit: '', baseline: 40, amp: 4,  phase: 3,  tau: 300, color: '#c9a3ff',
    intro: '甲状旁腺分泌，把骨里的钙调进血里。偏高→骨钙流失、肾结石；偏低→血钙低、手脚发麻抽搐。' },
  { id: 'cortisol',     name: '皮质醇', en: 'Cortisol',     organ: '肾上腺皮质', unit: '', baseline: 35, amp: 22, phase: 8,  tau: 120, color: '#ff8f6b',
    intro: '肾上腺皮质分泌的"应激激素"，早晨最高、夜里最低。升血糖、压炎症；长期偏高会向心性肥胖、血糖高、易感染，偏低则乏力、低血压。' },
  { id: 'epinephrine',  name: '肾上腺素', en: 'Epinephrine', organ: '肾上腺髓质', unit: '', baseline: 18, amp: 4,  phase: 12, tau: 20,  color: '#ff5c7a',
    intro: '肾上腺髓质分泌，几秒内拉高心率、血压、血糖——战斗或逃跑。短时高是心慌手抖；长期高心血管吃不消。' },
  { id: 'insulin',      name: '胰岛素', en: 'Insulin',      organ: '胰岛',       unit: '', baseline: 38, amp: 12, phase: 13, tau: 60,  color: '#6ee7a8',
    intro: '胰岛 β 细胞分泌，唯一降血糖的激素，同时促合成、存脂肪。偏高→低血糖；偏低→血糖高（糖尿病）。' },
  { id: 'testosterone', name: '睾酮',   en: 'Testosterone', organ: '性腺',       unit: '', baseline: 55, amp: 8,  phase: 6,  tau: 600, color: '#ffd166',
    intro: '性腺分泌（女性卵巢与肾上腺也产少量），管性欲、肌肉骨骼与情绪驱动。偏高→痤疮、易怒；偏低→乏力、性欲低。' },
  { id: 'melatonin',    name: '褪黑素', en: 'Melatonin',    organ: '松果体',     unit: '', baseline: 30, amp: 28, phase: 2,  tau: 90,  color: '#8b9bff',
    intro: '松果体分泌，天黑后升高，告诉身体"该睡了"。偏高→困倦；偏低→入睡难、昼夜节律乱。' },
  { id: 'thymosin',     name: '胸腺素', en: 'Thymosin',     organ: '胸腺',       unit: '', baseline: 45, amp: 3,  phase: 11, tau: 720, color: '#c4d36e',
    intro: '胸腺分泌，帮 T 细胞成熟。青春期后胸腺萎缩、它随之下降，所以老年人免疫应答变慢。' },
  { id: 'leptin',       name: '瘦素',   en: 'Leptin',       organ: '脂肪/胃肠道', unit: '', baseline: 50, amp: 10, phase: 21, tau: 180, color: '#f29ec4',
    intro: '脂肪组织分泌的"饱腹信号"，告诉大脑能量够。偏高常见于瘦素抵抗（吃得多却不觉得饱）；偏低→饥饿感强。' },
  // 卵巢两个随月经周期起伏的激素；baseline 是周期缺失时的兜底值，实际值走 cycleValue()。
  { id: 'estradiol',    name: '雌二醇', en: 'Estradiol',    organ: '卵巢',       unit: '', baseline: 45, amp: 0,  phase: 12, tau: 600, color: '#ff9ecb', cyclic: true,
    intro: '卵巢卵泡分泌，女性第二性征、子宫内膜增生、骨密度都靠它，随月经周期起伏。偏高→乳胀、情绪波动；偏低→潮热、骨量下降。' },
  { id: 'progesterone', name: '孕酮',   en: 'Progesterone', organ: '卵巢',       unit: '', baseline: 35, amp: 0,  phase: 22, tau: 600, color: '#c58cff', cyclic: true,
    intro: '卵巢黄体分泌，排卵后升高，维持子宫内膜、平稳情绪、略升体温。偏高→嗜睡、便秘；偏低→经前烦躁、黄体不足。' },
]

// 月经周期：28 天，四段。E2/P4 由下面的关键点曲线给出，其余激素受周期轻微调制。
export const CYCLE_PHASES = [
  { id: 'menstrual',  label: '月经期', short: '经期' },
  { id: 'follicular', label: '卵泡期', short: '卵泡' },
  { id: 'ovulation',  label: '排卵期', short: '排卵' },
  { id: 'luteal',     label: '黄体期', short: '黄体' },
]

const PHASE_LABEL = Object.fromEntries(CYCLE_PHASES.map((p) => [p.id, p.label]))

// 关键点（周期第几天 → 值），线性插值。
const CYCLE_CURVES = {
  estradiol:    [[1, 20], [5, 25], [9, 55], [12, 80], [14, 90], [17, 60], [21, 70], [25, 40], [28, 20]],
  progesterone: [[1, 8], [5, 10], [10, 10], [14, 15], [17, 30], [21, 75], [24, 60], [27, 25], [28, 15]],
}

export function cycleValue(id, day, length = 28) {
  const pts = CYCLE_CURVES[id]
  if (!pts) return null
  const len = Number(length) > 1 ? Number(length) : 28
  const d = clamp(Number(day) || 1, 1, len)
  // 非 28 天时按比例映射到 28 天曲线。
  const dd = len === 28 ? d : 1 + ((d - 1) / (len - 1)) * 27
  for (let i = 1; i < pts.length; i += 1) {
    if (dd <= pts[i][0]) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      const t = (dd - x0) / (x1 - x0 || 1)
      return Math.round((y0 + (y1 - y0) * t) * 10) / 10
    }
  }
  return pts[pts.length - 1][1]
}

export function cyclePhase(day, length = 28) {
  const len = Number(length) > 1 ? Number(length) : 28
  const d = clamp(Math.round(Number(day) || 1), 1, len)
  const ov = Math.max(2, Math.round(len / 2))
  if (d <= 5) return 'menstrual'
  if (d < ov) return 'follicular'
  if (d === ov) return 'ovulation'
  return 'luteal'
}

export function phaseLabel(id) {
  return PHASE_LABEL[id] || id
}

export const SCENARIOS = {
  stayUp: { id: 'stayUp', label: '熬夜', push: { melatonin: -25, cortisol: 25, leptin: -10 } },
  scare:  { id: 'scare',  label: '惊吓', push: { epinephrine: 45, cortisol: 15, insulin: -10 } },
  full:   { id: 'full',   label: '饱食', push: { insulin: 30, leptin: 20 } },
  calm:   { id: 'calm',   label: '平静', push: {}, reset: true },
}

// 市面常见药物 → 对激素的一次性拉扯（行为刻度，不是剂量/用药建议）。
// relief 可选：对某个内置病有缓解作用（急救式打激素没有这个能力）。
// intro 是面板上的科普说明（点开才看，不进提示词）。
export const DRUGS = [
  { id: 'coffee',       name: '咖啡（咖啡因）', note: '一杯美式',        push: { cortisol: 12, melatonin: -10, epinephrine: 8 },
    intro: '咖啡因阻断腺苷受体——腺苷是大脑积累的"困意信号"，被挡住就暂时不困。半衰期约 5 小时，下午喝容易夜里睡不着；过量会心悸、手抖。' },
  { id: 'tea',          name: '浓茶（茶碱）',   note: '一杯浓绿茶',      push: { cortisol: 8, epinephrine: 5 },
    intro: '咖啡因加茶碱，提神比咖啡温和，也有轻度利尿作用。空腹喝浓茶会刺激胃、心慌。' },
  { id: 'melatonin',    name: '褪黑素片',       note: '3mg，助眠',       push: { melatonin: 30 }, relief: { slug: 'dsh-insomnia', amount: 15 },
    intro: '外源褪黑素，用来调时差或帮助入睡，常用 0.5–3mg、睡前 30 分钟。它只是把"天黑了"的信号补上，不治失眠的根因（焦虑、呼吸暂停等）。' },
  { id: 'ibuprofen',    name: '布洛芬',         note: '一粒，消炎止痛',  push: { cortisol: -10 }, relief: { slug: 'dsh-migraine', amount: 12 },
    intro: '非甾体抗炎药，抑制前列腺素合成，止痛、退热、抗炎。饭后吃减少胃刺激；胃溃疡或肾功能差的人慎用。' },
  { id: 'levothyroxine', name: '优甲乐（左甲状腺素）', note: '一片，补 T4', push: { t4: 25 },
    intro: '左甲状腺素钠，甲减的替代治疗：把身体缺的 T4 补上。晨起空腹吃，与钙片、铁剂间隔 4 小时，否则吸收被抢。' },
  { id: 'metformin',    name: '二甲双胍',       note: '一片，降糖',      push: { insulin: -12 },
    intro: '2 型糖尿病一线药：减少肝脏输出糖、提高胰岛素敏感性。常见胃肠反应，随餐吃可减轻。' },
  { id: 'glucose',      name: '葡萄糖片',       note: '低血糖时含一片',  push: { insulin: 18, leptin: 8 },
    intro: '低血糖急救用，含服后约 15 分钟复测血糖。它只救急，不替代调整降糖方案。' },
  { id: 'ors',          name: '口服补液盐',     note: '一袋冲水',        push: { adh: 15 }, relief: { slug: 'dsh-orthostatic', amount: 10 },
    intro: '水加电解质，用于腹泻脱水或体位性低血压。按说明整袋冲水，不要自己加糖或盐。' },
  { id: 'propranolol',  name: '普萘洛尔',       note: '一片，压心率',    push: { epinephrine: -15, cortisol: -6 }, relief: { slug: 'dsh-hyperthyroid', amount: 8 },
    intro: 'β 受体阻滞剂，压心率、减轻甲亢的心悸手抖，也用于焦虑。哮喘、心动过缓的人慎用。' },
  { id: 'pill',         name: '短效避孕药',     note: '按周期吃',        push: { estradiol: 15, progesterone: 12 },
    intro: '短效复方避孕药：雌激素加孕酮，抑制排卵、让周期规律。要按天规律吃，漏服会掉效果。' },
  { id: 'prednisone',   name: '泼尼松',         note: '激素药，按医生说的', push: { cortisol: 25 }, relief: { slug: 'dsh-urticaria', amount: 12 },
    intro: '糖皮质激素，抗炎、抗过敏、免疫抑制。长期用不能突然停，要按医嘱逐步减量。' },
  { id: 'beer',         name: '啤酒',           note: '一听',            push: { adh: -12, cortisol: 6 },
    intro: '酒精抑制 ADH，所以喝完尿多；少量让人放松，但过量伤肝、破坏深睡眠，也会让夜里更容易醒。' },
]


export function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}

export function hourOf(now = Date.now()) {
  const d = new Date(now)
  return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600
}

export function diurnal(hour, phase) {
  return Math.cos((2 * Math.PI * (hour - phase)) / 24)
}

export function valueOf(hormone, hour, pulse = 0, diseaseAdj = 0, cycleDay = null) {
  if (hormone && hormone.cyclic && Number.isFinite(cycleDay)) {
    const cv = cycleValue(hormone.id, cycleDay)
    if (cv != null) return clamp(cv + pulse * 0.3 + diseaseAdj, 0, 100)
  }
  return clamp(hormone.baseline + hormone.amp * diurnal(hour, hormone.phase) + pulse + diseaseAdj, 0, 100)
}

export function diseaseTier(severity) {
  const s = Number(severity) || 0
  if (s >= 70) return 'flare'
  if (s >= 35) return 'ache'
  return 'stiff'
}

export function createEngine(options = {}) {
  const now0 = options.now == null ? Date.now() : Number(options.now)
  const pulse = Object.fromEntries(HORMONES.map((h) => [h.id, 0]))
  const diseaseAdj = Object.fromEntries(HORMONES.map((h) => [h.id, 0]))
  const disease = Object.fromEntries(DISEASES.map((d) => [d.slug, {
    severity: 0,
    active: false,
    curing: false,
    flares: 0,
    reliefUntil: 0,
    reliefKind: '',
    startedAt: 0,
  }]))
  let last = now0
  const cycle = {
    length: clamp(Math.round(Number(options.cycleLength) || 28), 21, 45),
    day: 1,
    startedAt: now0,
    adj: Object.fromEntries(HORMONES.map((h) => [h.id, 0])),
  }

  function cycleDayAt(now) {
    const days = (now - cycle.startedAt) / 86400000
    const n = Math.floor(days)
    return 1 + ((n % cycle.length) + cycle.length) % cycle.length
  }

  function cycleTarget(phase) {
    if (phase === 'menstrual') return { cortisol: 3 }
    if (phase === 'luteal') return { cortisol: 6, leptin: -6, melatonin: -2 }
    if (phase === 'ovulation') return { testosterone: 3, epinephrine: 2 }
    return {}
  }

  function cycleFlareMul(phase) {
    if (phase === 'menstrual') return 1.5
    if (phase === 'luteal') return 1.35
    return 1
  }

  function tick(now = Date.now()) {
    const dt = Math.max(0, (now - last) / 1000)
    last = now
    for (const h of HORMONES) {
      pulse[h.id] *= Math.exp(-dt / h.tau)
      if (Math.abs(pulse[h.id]) < 0.05) pulse[h.id] = 0
    }
    cycle.day = cycleDayAt(now)
    const phase = cyclePhase(cycle.day, cycle.length)
    const ct = cycleTarget(phase)
    const ck = 1 - Math.exp(-dt / 600)
    for (const h of HORMONES) {
      const t = clamp(ct[h.id] || 0, -20, 20)
      cycle.adj[h.id] += (t - cycle.adj[h.id]) * ck
    }
    const minutes = dt / 60
    for (const d of DISEASES) {
      const s = disease[d.slug]
      if (!s.active && !s.curing) continue
      if (s.curing) {
        s.severity *= Math.exp(-dt / 600)
        if (s.severity < 0.5) {
          s.severity = 0
          s.active = false
          s.curing = false
          s.reliefUntil = 0
          s.reliefKind = ''
        }
        continue
      }
      s.severity = clamp(s.severity + (Number(d.gain) || 0.3) * minutes * 4, 0, 100)
      if (Math.random() < (Number(d.flareChance) || 0.3) * (dt / 3600) * cycleFlareMul(phase)) {
        s.severity = clamp(s.severity + (Number(d.flareGain) || 20), 0, 100)
        s.flares += 1
      }
      if (s.reliefUntil > now) s.severity = clamp(s.severity - 6 * minutes, 0, 100)
    }
    const target = Object.fromEntries(HORMONES.map((h) => [h.id, 0]))
    for (const d of DISEASES) {
      const s = disease[d.slug]
      if (s.severity <= 0) continue
      for (const [h, v] of Object.entries(d.hormones || {})) {
        if (h in target) target[h] += v * (s.severity / 100)
      }
    }
    const k = 1 - Math.exp(-dt / 300)
    for (const h of HORMONES) {
      const t = clamp(target[h.id], -20, 20)
      diseaseAdj[h.id] += (t - diseaseAdj[h.id]) * k
    }
  }

  function snapshot(now = Date.now()) {
    tick(now)
    const hour = hourOf(now)
    return HORMONES.map((h) => ({
      id: h.id,
      name: h.name,
      en: h.en,
      organ: h.organ,
      color: h.color,
      intro: h.intro,
      baseline: h.baseline,
      amp: h.amp,
      phase: h.phase,
      pulse: Math.round(pulse[h.id] * 10) / 10,
      diseaseAdj: Math.round(diseaseAdj[h.id] * 10) / 10,
      value: Math.round(valueOf(h, hour, pulse[h.id], diseaseAdj[h.id] + cycle.adj[h.id], cycle.day) * 10) / 10,
      curve: curveOf(h, now),
    }))
  }

  function curveOf(h, now = Date.now()) {
    const hour = hourOf(now)
    const day = cycleDayAt(now)
    const out = []
    for (let i = 0; i < 24; i += 1) {
      const hh = (hour + i) % 24
      const p = pulse[h.id] * Math.exp(-(i * 3600) / h.tau)
      out.push(Math.round(valueOf(h, hh, p, diseaseAdj[h.id] + cycle.adj[h.id], day) * 10) / 10)
    }
    return out
  }

  function push(id, delta) {
    if (!(id in pulse)) return { ok: false, error: `unknown hormone: ${id}` }
    const d = Number(delta)
    if (!Number.isFinite(d)) return { ok: false, error: 'delta must be a number' }
    pulse[id] = clamp(pulse[id] + d, -80, 80)
    return { ok: true, id, pulse: Math.round(pulse[id] * 10) / 10 }
  }

  // 强行治疗：注射某个激素（急救式，只拉数值，不治病，按 tau 回落）。
  function inject(id, delta) {
    const d = Number(delta)
    if (!Number.isFinite(d)) return { ok: false, error: 'delta must be a number' }
    return push(id, clamp(d, -60, 60))
  }

  // 强行治疗：吃药（市面常见药 → 一组激素的一次性拉扯；部分药对对应病有缓解）。
  function takeDrug(id) {
    const drug = DRUGS.find((x) => x.id === id)
    if (!drug) return { ok: false, error: `unknown drug: ${id}`, drugs: DRUGS.map((x) => x.id) }
    for (const [h, v] of Object.entries(drug.push)) push(h, v)
    let relieved = null
    if (drug.relief) {
      const s = disease[drug.relief.slug]
      if (s && s.severity > 0) {
        s.severity = Math.max(0, s.severity - drug.relief.amount)
        relieved = { slug: drug.relief.slug, amount: drug.relief.amount, severity: Math.round(s.severity) }
      }
    }
    return { ok: true, id, name: drug.name, effects: drug.push, relieved }
  }

  function reset() {
    for (const h of HORMONES) pulse[h.id] = 0
  }

  function applyScenario(id) {
    const sc = SCENARIOS[id]
    if (!sc) return { ok: false, error: `unknown scenario: ${id}` }
    if (sc.reset) reset()
    for (const [hid, delta] of Object.entries(sc.push)) push(hid, delta)
    return { ok: true, scenario: id }
  }

  function diseases(now = Date.now()) {
    return DISEASES.map((d) => {
      const s = disease[d.slug]
      const sev = Math.round(s.severity)
      const tier = diseaseTier(sev)
      return {
        slug: d.slug,
        name: d.name,
        severity: sev,
        active: sev > 0,
        curing: s.curing,
        tier,
        bodyText: (d.body && d.body[tier]) || '',
        voice: (d.voice && (tier === 'flare' ? d.voice.flare : d.voice.base)) || '',
        reliefs: (d.reliefs || []).map((r) => ({ id: r.id, label: r.label })),
        note: d.note,
        intro: d.intro || '',
      }
    })
  }

  function triggerDisease(slug) {
    if (!(slug in disease)) return { ok: false, error: `unknown disease: ${slug}` }
    const s = disease[slug]
    s.active = true
    s.curing = false
    s.severity = Math.max(s.severity, 30)
    s.startedAt = s.startedAt || Date.now()
    s.reliefUntil = 0
    s.reliefKind = ''
    return { ok: true, disease: slug, severity: Math.round(s.severity) }
  }

  function reliefDisease(slug, reliefId) {
    if (!(slug in disease)) return { ok: false, error: `unknown disease: ${slug}` }
    const d = DISEASES.find((x) => x.slug === slug)
    const r = (d && d.reliefs || []).find((x) => x.id === reliefId)
    if (!r) return { ok: false, error: `unknown relief: ${reliefId}` }
    const s = disease[slug]
    s.severity = clamp(s.severity - Number(r.relief || 0), 0, 100)
    s.reliefUntil = Date.now() + (Number(r.minutes) || 20) * 60_000
    s.reliefKind = reliefId
    return { ok: true, disease: slug, relief: reliefId, severity: Math.round(s.severity) }
  }

  function cureDisease(slug) {
    if (!(slug in disease)) return { ok: false, error: `unknown disease: ${slug}` }
    const s = disease[slug]
    s.curing = true
    s.active = true
    return { ok: true, disease: slug, curing: true }
  }

  function cycleInfo(now = Date.now()) {
    tick(now)
    const phase = cyclePhase(cycle.day, cycle.length)
    const ov = Math.max(2, Math.round(cycle.length / 2))
    const phases = [
      { id: 'menstrual', label: '月经期', from: 1, to: 5 },
      { id: 'follicular', label: '卵泡期', from: 6, to: ov - 1 },
      { id: 'ovulation', label: '排卵期', from: ov, to: ov },
      { id: 'luteal', label: '黄体期', from: ov + 1, to: cycle.length },
    ]
    return {
      day: cycle.day,
      length: cycle.length,
      phase,
      phaseLabel: phaseLabel(phase),
      ovDay: ov,
      phases,
    }
  }

  function setCycleDay(day, now = Date.now()) {
    const n = Math.round(Number(day))
    if (!Number.isFinite(n) || n < 1 || n > cycle.length) {
      return { ok: false, error: `day must be 1..${cycle.length}` }
    }
    cycle.day = n
    cycle.startedAt = now - (n - 1) * 86400000
    return { ok: true, ...cycleInfo(now) }
  }

  function advanceCycle(n = 1, now = Date.now()) {
    const step = Number(n)
    if (!Number.isFinite(step) || step === 0) return { ok: false, error: 'n must be a non-zero number' }
    return setCycleDay(cycle.day + step, now)
  }

  function resetCycle(now = Date.now()) {
    return setCycleDay(1, now)
  }

  function state(now = Date.now()) {
    return { hour: Math.round(hourOf(now) * 100) / 100, items: snapshot(now), diseases: diseases(now), cycle: cycleInfo(now) }
  }

  return { tick, snapshot, curveOf, push, inject, takeDrug, reset, applyScenario, diseases, triggerDisease, reliefDisease, cureDisease, state, pulse, disease, diseaseAdj, cycle, cycleInfo, setCycleDay, advanceCycle, resetCycle }
}

const STYLE_HINTS = {
  cortisol: '皮质醇高：说话短、少展开，遇事先给结论。',
  epinephrine: '肾上腺素高：句子更直接，不绕弯。',
  melatonin: '褪黑素高：夜间模式，只回必要内容。',
  insulin: '胰岛素高：饱食后，语气松一点。',
  leptin: '瘦素高：不急，慢慢说。',
  testosterone: '睾酮高：更敢顶，但不攻击身份。',
}

export function renderStateText(items, diseases = [], cycle = null, legacy = null) {
  const active = (Array.isArray(diseases) ? diseases : []).filter((d) => d && d.severity > 0)
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 2)
  const list = Array.isArray(items) ? items : []
  const byId = Object.fromEntries(list.map((it) => [it.id, it]))
  const v = (id) => (byId[id] ? Math.round(byId[id].value) : '—')
  const cyc = cycle && typeof cycle === 'object' && cycle.day ? cycle : null
  const overlap = legacyOverlap()
  const legacyLine = legacy && legacy.detected
    ? `接管：检测到 ${legacy.packageName}（${legacy.source === 'runtime' ? '运行中' : '已安装'}），重合疾病 ${overlap.length} 个（${overlap.map((x) => x.name).join('、')}）以本段为准；不重合的病仍由它管理。`
    : ''
  const cycLine = cyc
    ? `周期：${cyc.phaseLabel || phaseLabel(cyc.phase)} 第 ${cyc.day}/${cyc.length} 天（雌二醇 ${v('estradiol')} / 孕酮 ${v('progesterone')}）`
    : ''
  const cycHint = cyc
    ? ({
      menstrual: '经期：身体不适，耐心低，只说必要。',
      luteal: '黄体期：容易烦，句子更短，别绕弯。',
      ovulation: '排卵期：精力好，可以多展开一点。',
    })[cyc.phase] || ''
    : ''
  if (list.length === 0) {
    const sick = active.length ? `当前状态：${active.map((d) => `${d.name} ${d.severity}`).join('；')}。` : ''
    return [
      '【肥鱼身体状态 · 仅影响语气与风格】',
      sick || '各项激素大体平稳。',
      cycLine,
      cycHint,
      legacyLine,
      '边界：拒绝、权限、不可逆动作的判定不读取本段；本段只改说话方式。',
    ].filter(Boolean).join('\n')
  }
  const high = list.filter((i) => i.value >= 65).sort((a, b) => b.value - a.value)
  const low = list.filter((i) => i.value <= 35).sort((a, b) => a.value - b.value)
  const parts = []
  if (high.length) parts.push(high.slice(0, 3).map((i) => `${i.name} ${Math.round(i.value)} 偏高`).join('；'))
  if (low.length) parts.push(low.slice(0, 3).map((i) => `${i.name} ${Math.round(i.value)} 偏低`).join('；'))
  const body = parts.length ? `${parts.join('。')}。` : '各项激素大体平稳。'
  const hints = []
  if (cycHint) hints.push(cycHint)
  for (const i of high) {
    if (STYLE_HINTS[i.id] && !hints.includes(STYLE_HINTS[i.id])) hints.push(STYLE_HINTS[i.id])
  }
  if (low.some((i) => i.id === 'melatonin')) hints.push('褪黑素低：白天模式，正常节奏。')
  const sickLines = []
  for (const d of active) {
    sickLines.push(`${d.name} ${d.severity}（${d.tier === 'flare' ? '重' : d.tier === 'ache' ? '中度' : '轻'}）：${d.bodyText}`)
    if (d.voice && !hints.includes(d.voice)) hints.push(d.voice)
  }
  const hintText = hints.length ? `建议：${hints.slice(0, 4).join(' ')}` : '建议：按平时语气。'
  return [
    '【肥鱼身体状态 · 仅影响语气与风格】',
    body,
    cycLine,
    sickLines.length ? `疾病：${sickLines.join('；')}` : '',
    hintText,
    legacyLine,
    '边界：拒绝、权限、不可逆动作的判定不读取本段；本段只改说话方式。',
  ].filter(Boolean).join('\n')
}

export function legacyOverlap() {
  return Object.keys(LEGACY_MAP).map((legacyId) => {
    const slug = LEGACY_MAP[legacyId]
    const d = DISEASES.find((x) => x.slug === slug)
    return { legacyId, slug, name: d ? d.name : slug }
  })
}

// 三路探测：运行时工具表（最硬）→ 安装清单（profile 里被引用）→ 都没有。
export function detectLegacy(tools = null) {
  const hit = []
  try {
    const defs = tools && typeof tools.definitions === 'function' ? tools.definitions() : []
    for (const def of defs || []) if (def && LEGACY_TOOLS.includes(def.name)) hit.push(def.name)
  } catch {
    // 探测失败继续走安装层兜底，不在这里静默放行
  }
  if (hit.length) return { detected: true, source: 'runtime', tools: hit, packageName: LEGACY_PACKAGE }
  let installed = false
  for (const file of [join(PROFILE_DIR, 'package.json'), join(PROFILE_DIR, 'cordis.patch.yml')]) {
    try {
      if (readFileSync(file, 'utf8').includes(LEGACY_PACKAGE)) {
        installed = true
        break
      }
    } catch {
      // 文件不存在即跳过
    }
  }
  if (installed) return { detected: true, source: 'installed', tools: [], packageName: LEGACY_PACKAGE }
  return { detected: false, source: 'none', tools: [], packageName: LEGACY_PACKAGE }
}

export function readSettings(path = SETTINGS_PATH) {
  try {
    const raw = JSON.parse(readFileSync(path, 'utf8'))
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  } catch {
    return {}
  }
}

export function writeSettings(next, path = SETTINGS_PATH) {
  mkdirSync(dirname(path), { recursive: true })
  const tmp = `${path}.tmp`
  writeFileSync(tmp, `${JSON.stringify(next, null, 2)}\n`, 'utf8')
  renameSync(tmp, path)
  return next
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > 64 * 1024) {
        reject(new Error('body too large'))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

export function apply(ctx, config = {}) {
  const settings = readSettings()
  const state = {
    injectPrompt: settings.injectPrompt ?? config.injectPrompt ?? false,
    tickSeconds: Number(config.tickSeconds) > 0 ? Number(config.tickSeconds) : 30,
  }
  const engine = createEngine()
  let legacy = detectLegacy(ctx.tools)
  let takeover = null
  const doTakeover = () => {
    if (!legacy.detected || takeover) return
    if (ctx.tools && typeof ctx.tools.restrict === 'function' && legacy.tools.length) {
      try {
        ctx.effect(() => ctx.tools.restrict({ deny: legacy.tools }), 'fatfish-endocrine: legacy takeover')
        takeover = { mode: 'denied', denied: legacy.tools }
      } catch (err) {
        takeover = { mode: 'soft', reason: err && err.message ? err.message : String(err) }
      }
    } else {
      takeover = {
        mode: 'soft',
        reason: legacy.tools.length ? 'tools.restrict unavailable' : 'detected by install manifest only',
      }
    }
  }
  doTakeover()
  // sick-fatfish 可能比本插件后加载：每次读状态时重探一次，发现即接管（只执行一次）。
  const refreshLegacy = () => {
    if (legacy.detected && takeover) return
    const again = detectLegacy(ctx.tools)
    if (again.detected) {
      legacy = again
      doTakeover()
    }
  }

  const view = () => {
    refreshLegacy()
    const s = engine.state()
    return {
      ok: true,
      now: Date.now(),
      hour: s.hour,
      items: s.items,
      diseases: s.diseases,
      cycle: s.cycle,
      settings: { injectPrompt: state.injectPrompt, tickSeconds: state.tickSeconds },
      legacy: {
        detected: legacy.detected,
        source: legacy.source,
        packageName: legacy.packageName,
        tools: legacy.tools,
        overlap: legacyOverlap(),
        takeover: takeover ? takeover.mode : 'none',
        detail: takeover ? (takeover.reason || `denied ${takeover.denied ? takeover.denied.length : 0} tools`) : '',
      },
      preview: renderStateText(s.items, s.diseases, s.cycle, legacy),
      scenarios: Object.values(SCENARIOS).map((x) => ({ id: x.id, label: x.label })),
      drugs: DRUGS.map((x) => ({ id: x.id, name: x.name, note: x.note, intro: x.intro, effects: x.push, relief: x.relief || null })),
    }
  }

  ctx.inject(['webServer'], (scope) => {
    const handler = async (req, res) => {
      const send = (code, payload) => {
        res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify(payload))
      }
      try {
        if (req.method === 'GET') {
          send(200, view())
          return
        }
        if (req.method !== 'POST') {
          res.writeHead(405)
          res.end()
          return
        }
        const body = JSON.parse((await readBody(req)) || '{}')
        if (body.action === 'push') {
          const out = engine.push(body.hormone, body.delta)
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'inject') {
          const out = engine.inject(body.hormone, body.delta)
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'drug') {
          const out = engine.takeDrug(body.drug)
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'scenario') {
          const out = engine.applyScenario(body.name)
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'trigger') {
          const out = engine.triggerDisease(body.disease)
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'relief') {
          const out = engine.reliefDisease(body.disease, body.relief)
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'cure') {
          const out = engine.cureDisease(body.disease)
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'cycleAdvance') {
          const out = engine.advanceCycle(body.n == null ? 1 : body.n)
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'cycleSet') {
          const out = engine.setCycleDay(body.day)
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'cycleReset') {
          const out = engine.resetCycle()
          if (!out.ok) send(400, out)
          else send(200, view())
          return
        }
        if (body.action === 'settings') {
          const next = { ...readSettings(), injectPrompt: Boolean(body.injectPrompt) }
          writeSettings(next)
          state.injectPrompt = next.injectPrompt
          send(200, view())
          return
        }
        send(400, { ok: false, error: `unknown action: ${body.action}` })
      } catch (err) {
        send(500, { ok: false, error: err && err.message ? err.message : String(err) })
      }
    }
    ctx.effect(() => scope.webServer.register({
      name: 'fatfish-endocrine',
      kind: 'exact',
      path: config.route || ROUTE,
      handler,
    }), 'fatfish-endocrine: route')
  })

  if (state.injectPrompt) {
    ctx.inject(['systemPrompt'], (scope) => {
      ctx.effect(() => scope.systemPrompt.section({
        name: 'fatfish-endocrine',
        order: 900,
        text: () => {
          refreshLegacy()
          const s = engine.state()
          return renderStateText(s.items, s.diseases, s.cycle, legacy)
        },
      }), 'fatfish-endocrine: prompt section')
    })
  }

  if (ctx.tools && typeof ctx.tools.register === 'function') {
    ctx.tools.register({
      name: 'fatfish_endocrine',
      description: '肥鱼内分泌系统的状态与手动操作。status 看 14 个腺体、28 天月经周期与 17 个内置疾病当前值；preview 看会注入的风格文本；push 推一个激素（hormone id，delta -80..80）；inject 强行治疗·急救注射一个激素（hormone + delta，-60..60，只拉数值、不改变疾病，按 tau 回落，不能根治）；drug 强行治疗·吃药（drug 传 id，如 coffee / melatonin / ibuprofen，市面常见药映射到一组激素；部分药能缓解对应的内置病，返回 relieved）；scenario 用预设场景（stayUp 熬夜 / scare 惊吓 / full 饱食 / calm 平静）；trigger 让一个内置疾病发病（disease 传 slug）；relief 缓解（disease + relief id）；cure 让病按 tau 回落；cycle 看周期（第几天/阶段）；cycleAdvance 推进 n 天（默认 1）；cycleSet 跳到第 day 天；cycleReset 回第 1 天。若检测到旧插件 dsh-sick-fatfish 同时装载，本插件优先接管两边重合的 10 个病（失眠/痛风/偏头痛等），并尝试用宿主 tools.restrict 拦掉它的 sick_* 工具，拦不住时降级为提示词接管声明（view.legacy 里看 mode）。只影响语气与风格，不参与拒绝、权限与不可逆动作的判定。',
      parameters: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['status', 'preview', 'push', 'inject', 'drug', 'scenario', 'trigger', 'relief', 'cure', 'cycle', 'cycleAdvance', 'cycleSet', 'cycleReset'] },
          hormone: { type: 'string', description: '激素 id，如 cortisol、melatonin、estradiol' },
          delta: { type: 'number', description: '推多少（-80..80；inject 时 -60..60）' },
          drug: { type: 'string', description: '药物 id，如 coffee、melatonin、ibuprofen、levothyroxine' },
          name: { type: 'string', description: '场景 id：stayUp / scare / full / calm' },
          disease: { type: 'string', description: '疾病 slug，如 dsh-insomnia' },
          relief: { type: 'string', description: '缓解项 id，如 dark' },
          day: { type: 'number', description: '周期第几天（1..28）' },
          n: { type: 'number', description: 'cycleAdvance 推进几天，默认 1' },
        },
        required: ['action'],
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: true,
          properties: { ok: { type: 'boolean' } },
          required: ['ok'],
        },
        render: (_args, value) => [{ type: 'text', text: value.preview || 'ok' }],
      },
      timeoutMs: 10000,
      isConcurrencySafe: true,
      async execute(args = {}) {
        if (args.action === 'push') {
          const out = engine.push(args.hormone, args.delta)
          return { ...out, ...view() }
        }
        if (args.action === 'inject') {
          const out = engine.inject(args.hormone, args.delta == null ? 20 : args.delta)
          return { ...out, ...view() }
        }
        if (args.action === 'drug') {
          const out = engine.takeDrug(args.drug)
          return { ...out, ...view() }
        }
        if (args.action === 'scenario') {
          const out = engine.applyScenario(args.name)
          return { ...out, ...view() }
        }
        if (args.action === 'trigger') {
          const out = engine.triggerDisease(args.disease)
          return { ...out, ...view() }
        }
        if (args.action === 'relief') {
          const out = engine.reliefDisease(args.disease, args.relief)
          return { ...out, ...view() }
        }
        if (args.action === 'cure') {
          const out = engine.cureDisease(args.disease)
          return { ...out, ...view() }
        }
        if (args.action === 'cycle') {
          const s = engine.state()
          return { ok: true, cycle: s.cycle, preview: renderStateText(s.items, s.diseases, s.cycle, legacy) }
        }
        if (args.action === 'cycleAdvance') {
          const out = engine.advanceCycle(args.n == null ? 1 : args.n)
          return { ...out, ...view() }
        }
        if (args.action === 'cycleSet') {
          const out = engine.setCycleDay(args.day)
          return { ...out, ...view() }
        }
        if (args.action === 'cycleReset') {
          const out = engine.resetCycle()
          return { ...out, ...view() }
        }
        if (args.action === 'preview') {
          const s = engine.state()
          return { ok: true, preview: renderStateText(s.items, s.diseases, s.cycle, legacy) }
        }
        return view()
      },
    })
  }
}
