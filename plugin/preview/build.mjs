// 生成面板预览 HTML：抽 client.js 的真实 CSS，用 diseases.js / index.js 的真实数据。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DISEASES } from '../diseases.js'
import { HORMONES, SCENARIOS, DRUGS } from '../index.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')

const client = fs.readFileSync(path.join(root, 'client.js'), 'utf8')
const m = client.match(/var CSS = \[([\s\S]*?)\]\.join\(''\)/)
if (!m) throw new Error('CSS block not found in client.js')
const css = [...m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((x) => x[1]).join('')

const adj = { cortisol: 8, melatonin: -6, leptin: -4 }
const hormones = HORMONES.map((h) => ({
  id: h.id,
  name: h.name,
  organ: h.organ,
  color: h.color,
  intro: h.intro,
  baseline: h.baseline,
  amp: h.amp,
  phase: h.phase,
  cyclic: !!h.cyclic,
  cycleValue: h.id === 'estradiol' ? 68 : h.id === 'progesterone' ? 58 : 0,
  adj: adj[h.id] || 0,
}))

const active = { 'dsh-insomnia': 60, 'dsh-hyperthyroid': 22 }
const diseases = DISEASES.map((d) => ({
  slug: d.slug,
  name: d.name,
  severity: active[d.slug] || 0,
  active: !!active[d.slug],
  curing: false,
  reliefs: (d.reliefs || []).slice(0, 1),
  intro: d.intro || '',
}))

const insomnia = DISEASES.find((d) => d.slug === 'dsh-insomnia')
const preview = [
  '【肥鱼身体状态 · 仅影响语气与风格】',
  '皮质醇 64 偏高；褪黑素 24 偏低。',
  '周期：黄体期 第 21/28 天（雌二醇 68 / 孕酮 58）',
  '疾病：失眠 60（中度）：' + (insomnia && insomnia.body ? insomnia.body.ache : ''),
  '建议：皮质醇高：说话短、少展开，遇事先给结论。 黄体期：容易烦，句子更短，别绕弯。',
  '边界：拒绝、权限、不可逆动作的判定不读取本段；本段只改说话方式。',
].join('\n')

const data = {
  hour: 9,
  hormones,
  diseases,
  cycle: { day: 21, length: 28, phase: 'luteal', phaseLabel: '黄体期' },
  legacy: {
    packageName: 'dsh-sick-fatfish',
    overlap: [
      { name: '腕管综合征' }, { name: '干眼症' }, { name: '湿疹' }, { name: '痛风' }, { name: '肠易激综合征' },
      { name: '失眠' }, { name: '肾结石' }, { name: '偏头痛' }, { name: '体位性低血压' }, { name: '耳鸣' },
    ],
  },
  preview,
  scenarios: Object.values(SCENARIOS).map((s) => ({ id: s.id, label: s.label })),
  drugs: DRUGS.map((d) => ({ id: d.id, name: d.name, note: d.note, intro: d.intro, effects: d.push, relief: d.relief || null })),
}

const tpl = fs.readFileSync(path.join(here, 'template.html'), 'utf8')
const html = tpl
  .replace('__CSS__', css)
  .replace('__DATA__', JSON.stringify(data, null, 2))

fs.writeFileSync(path.join(here, 'panel.html'), html, 'utf8')
console.log('written preview/panel.html', html.length, 'bytes, css', css.length, 'bytes, diseases', diseases.length)
