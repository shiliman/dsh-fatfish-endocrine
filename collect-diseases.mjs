// 从 40 病插件抽 core+secondary 17 条的 data.js，合并疾病映射，生成 plugin/diseases.js。
// 用法：DISEASE_SRC=<40 个单病插件的父目录> node collect-diseases.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '')
const SRC = process.env.DISEASE_SRC
if (!SRC) {
  console.error('需要设置 DISEASE_SRC（40 个单病插件所在目录，如 .../病态插件）')
  process.exit(1)
}
const map = JSON.parse(readFileSync(join(ROOT, 'disease-hormone-map.json'), 'utf8'))
const intros = JSON.parse(readFileSync(join(ROOT, 'disease-intros.json'), 'utf8'))
const picked = map.diseases.filter((d) => d.fit === 'core' || d.fit === 'secondary')

const out = []
for (const d of picked) {
  const mod = await import(pathToFileURL(join(SRC, d.slug, 'src', 'data.js')).href)
  const data = mod.DATA
  out.push({
    slug: d.slug,
    name: d.name,
    prefix: data.prefix,
    gain: data.gain,
    flareChance: data.flareChance,
    flareGain: data.flareGain,
    reliefs: data.reliefs,
    body: data.body,
    voice: data.voice,
    hormones: d.hormones || {},
    evidence: d.evidence,
    note: d.note,
    intro: intros[d.slug] || '',
  })
}

const body = '// 自动生成：源为 40 病插件的 src/data.js + disease-hormone-map.json（只取 core/secondary 17 条）。不要手改。\n' +
  'export const DISEASES = ' + JSON.stringify(out, null, 2) + '\n'
writeFileSync(join(ROOT, 'plugin', 'diseases.js'), body, 'utf8')
console.log('wrote plugin/diseases.js, ' + out.length + ' diseases')
for (const x of out) console.log(' - ' + x.slug + ' | ' + x.name + ' | hormones=' + JSON.stringify(x.hormones))
