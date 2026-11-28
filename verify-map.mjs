// 校验 disease-hormone-map.json：等级合法、fit 合法、A/B 必须有 PMID、引用无 unused；设了 DISEASE_SRC 时再核对覆盖。
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '')
const PLUGINS = process.env.DISEASE_SRC || ''
const HORMONE_IDS = ['crh', 'acth', 'adh', 't4', 'pth', 'cortisol', 'epinephrine', 'insulin', 'testosterone', 'melatonin', 'thymosin', 'leptin']

const map = JSON.parse(readFileSync(join(ROOT, 'disease-hormone-map.json'), 'utf8'))
const slugs = map.diseases.map((d) => d.slug)
const dirs = PLUGINS
  ? readdirSync(PLUGINS, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== '_tools').map((d) => d.name)
  : null

let pass = 0
let fail = 0
const failures = []
function ok(name, cond, detail) {
  if (cond) { pass += 1; console.log('PASS  ' + name) }
  else { fail += 1; failures.push(name + (detail ? ' — ' + detail : '')); console.log('FAIL  ' + name + (detail ? ' — ' + detail : '')) }
}

ok('疾病条目 40 条', map.diseases.length === 40, 'got ' + map.diseases.length)
ok('slug 唯一', new Set(slugs).size === slugs.length)
if (dirs) ok('覆盖源目录全部病插件', dirs.length === 40 && dirs.every((d) => slugs.includes(d)) && slugs.every((s) => dirs.includes(s)), 'dirs=' + dirs.length)
else console.log('SKIP  覆盖源目录全部病插件（未设置 DISEASE_SRC，跳过与源目录的比对）')
ok('等级只有 A/B/C/D', map.diseases.every((d) => ['A', 'B', 'C', 'D'].includes(d.evidence)))
ok('fit 只有 core/secondary/external', map.diseases.every((d) => ['core', 'secondary', 'external'].includes(d.fit)))
ok('external 都有 fitWhy', map.diseases.filter((d) => d.fit === 'external').every((d) => typeof d.fitWhy === 'string' && d.fitWhy.length > 0))
ok('A/B 有 PMID', map.diseases.filter((d) => ['A', 'B'].includes(d.evidence)).every((d) => d.pmids.length > 0))
ok('C/D 允许空 PMID 但不要求', map.diseases.filter((d) => ['C', 'D'].includes(d.evidence)).every((d) => Array.isArray(d.pmids)))
ok('所有 PMID 在 references 里', map.diseases.flatMap((d) => d.pmids).every((p) => map.references[p]))
ok('references 无 unused', Object.keys(map.references).every((p) => map.diseases.some((d) => d.pmids.includes(p))))
ok('hormones 键都是 12 激素 id', map.diseases.every((d) => Object.keys(d.hormones || {}).every((k) => HORMONE_IDS.includes(k))))
ok('hormones 值在 -30..30', map.diseases.every((d) => Object.values(d.hormones || {}).every((v) => Number.isFinite(v) && v >= -30 && v <= 30)))
ok('external 不带 hormones', map.diseases.filter((d) => d.fit === 'external').every((d) => !d.hormones || Object.keys(d.hormones).length === 0))
ok('每条有 note', map.diseases.every((d) => typeof d.note === 'string' && d.note.length > 0))

const byLevel = map.diseases.reduce((acc, d) => { acc[d.evidence] = (acc[d.evidence] || 0) + 1; return acc }, {})
const byFit = map.diseases.reduce((acc, d) => { acc[d.fit] = (acc[d.fit] || 0) + 1; return acc }, {})
console.log('\n等级分布: ' + JSON.stringify(byLevel))
console.log('fit 分布: ' + JSON.stringify(byFit))
console.log('PMID 条数: ' + Object.keys(map.references).length)

console.log('\nMAP-CHECK ' + (fail === 0 ? 'PASS' : 'FAIL') + '  pass=' + pass + ' fail=' + fail)
if (failures.length) { for (const f of failures) console.log(' - ' + f); process.exit(1) }
