// 从 disease-hormone-map.json 生成 disease-hormone-map.md。单一权威源是 JSON。
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '')
const map = JSON.parse(readFileSync(join(ROOT, 'disease-hormone-map.json'), 'utf8'))

const order = ['A', 'B', 'C', 'D']
const fitName = { core: '接（内分泌本体）', secondary: '可接（次要）', external: '不接（外在主导）' }
const byLevel = order.map((lv) => [lv, map.diseases.filter((d) => d.evidence === lv)])

const lines = []
lines.push('# 40 个病 × 内分泌轴：激素映射与文献依据')
lines.push('')
lines.push('数据源：`disease-hormone-map.json`（本文件由 `build-map.mjs` 生成，不要手改）。')
lines.push('病源：`DISEASE_SRC` 指向的 40 个单病插件目录（各自的 `src/data.js`；不含 `dsh-sick-fatfish` / `dsh-poop-fatfish` 两个整合包，它们是分开的大插件）。')
lines.push('文献：PubMed 检索结果，按 PMID 可核验；检索脚本 `pubmed-query.mjs`，原始返回 `pubmed-out.json`。')
lines.push('')
lines.push('## 证据分级')
lines.push('')
for (const k of order) lines.push('- **' + k + '**：' + map.legend[k])
lines.push('')
lines.push('等级分布：' + order.map((k) => k + ' ' + map.diseases.filter((d) => d.evidence === k).length + ' 个').join(' / ') + '。')
lines.push('')
lines.push('## 接不接（fit）')
lines.push('')
lines.push('按用户 2026-11-28 的口径：**外在因素影响更强的病先不做进内分泌插件**。`core` 是内分泌本体；`secondary` 是文献里已证实有关联、但不是唯一主因，可接但不强推；`external` 主因是感染/结构/劳损/环境，一律不接。')
lines.push('')
const fits = ['core', 'secondary', 'external']
for (const f of fits) {
  const group = map.diseases.filter((d) => d.fit === f)
  lines.push('- **' + fitName[f] + '**（' + group.length + ' 个）：' + group.map((d) => d.slug).join('、'))
}
lines.push('')
lines.push('## 一、按轴看')
lines.push('')
for (const [axis, desc] of Object.entries(map.axes)) {
  const group = map.diseases.filter((d) => d.axis.includes(axis))
  if (!group.length) continue
  lines.push('### ' + axis + '（' + desc + '）')
  lines.push('')
  for (const d of group) {
    const hs = Object.entries(d.hormones || {}).map(([k, v]) => k + (v > 0 ? '+' : '') + v).join(' ')
    lines.push('- **' + d.name + '**（' + d.slug + '）· ' + d.evidence + ' 级 · ' + fitName[d.fit] + (hs ? ' · 激素拉扯 `' + hs + '`' : '') + ' — ' + d.note)
  }
  lines.push('')
}
lines.push('## 二、逐病表')
lines.push('')
lines.push('| 病 | slug | 轴 | 激素拉扯 | 等级 | 接不接 | PMID |')
lines.push('|---|---|---|---|---|---|---|')
for (const d of map.diseases) {
  const hs = Object.entries(d.hormones || {}).map(([k, v]) => k + (v > 0 ? '+' : '') + v).join(' ') || '—'
  lines.push('| ' + d.name + ' | `' + d.slug + '` | ' + (d.axis.join(' / ') || '—') + ' | `' + hs + '` | ' + d.evidence + ' | ' + fitName[d.fit] + ' | ' + (d.pmids.join(', ') || '—') + ' |')
}
lines.push('')
lines.push('## 三、暂不接（外在因素主导）')
lines.push('')
for (const d of map.diseases.filter((x) => x.fit === 'external')) {
  lines.push('- **' + d.name + '**（' + d.slug + '）：主因 ' + d.fitWhy + '。' + d.note)
}
lines.push('')
lines.push('这 23 个不接进内分泌插件；插件里只走原有症状逻辑。以后要接，先把主因从外在因素改成内分泌，或者面板里补上对应的轴（比如胃泌素、组胺、5-HT）。')
lines.push('')
lines.push('## 四、未找到直接证据（D 级）')
lines.push('')
for (const d of map.diseases.filter((x) => x.evidence === 'D')) {
  lines.push('- **' + d.name + '**（' + d.slug + '）：' + d.note)
}
lines.push('')
lines.push('这 4 个没有硬编激素拉扯。')
lines.push('')
lines.push('## 五、怎么接进插件')
lines.push('')
lines.push('只对 `core` / `secondary` 生效。现有 12 激素面板是简化模型（没有 TSH、醛固酮、雌激素、胃泌素、5-HT），所以每个病只映射到面板里最近的 1–2 个激素，作为慢变量拉扯；病本身的状态机不变。示例：')
lines.push('')
lines.push('```js')
lines.push('// 插件 data.js 里加一段（示意，未安装）')
lines.push('hormones: { t4: -12, testosterone: -8 },   // 贫血（secondary）')
lines.push('hormones: { cortisol: 12, melatonin: -15 }, // 失眠（secondary）')
lines.push('hormones: { insulin: 15, cortisol: 5 },     // 痛风（secondary）')
lines.push('```')
lines.push('')
lines.push('规则：')
lines.push('')
lines.push('1. 只有 core/secondary 且 A/B 级带 `hormones`；C 级默认不带，只在说明里写机制；D 级不带；external 一律不接。')
lines.push('2. 每条每天最多把激素推 ±2，避免一个病把面板拉满；多个病叠加时按最大绝对值取，不求和。')
lines.push('3. 激素只改语气/风格（接 `dsh-fatfish-endocrine` 的 C 档注入），不参与拒绝、权限、不可逆动作的判定。')
lines.push('4. 病痊愈后按 `tau` 自然回落，不瞬间归零。')
lines.push('')
lines.push('## 六、文献列表')
lines.push('')
const pmids = [...new Set(map.diseases.flatMap((d) => d.pmids))].sort()
for (const p of pmids) {
  const r = map.references[p]
  lines.push('- PMID ' + p + ' · ' + r.title + ' · *' + r.journal + '* · ' + r.year)
}
lines.push('')
lines.push('## 七、怎么复核')
lines.push('')
lines.push('```bash')
lines.push('node build-map.mjs      # 从 JSON 重新生成本文件')
lines.push('DISEASE_SRC=<单病插件目录> node verify-map.mjs')
lines.push('```')
lines.push('')
lines.push('校验：slug 唯一、等级合法、fit 合法、A/B 必有 PMID、PMID 都在 references、references 无 unused、hormones 键都是 12 激素之一、值域 ±30；设了 `DISEASE_SRC` 时再核对与源目录一一覆盖。')

writeFileSync(join(ROOT, 'disease-hormone-map.md'), lines.join('\n') + '\n', 'utf8')
console.log('wrote disease-hormone-map.md, ' + lines.length + ' lines')
