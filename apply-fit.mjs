// 给 40 条疾病标 fit：core=内分泌本体 / secondary=内分泌是已证实但非唯一因素 / external=外在因素主导，先不接进插件。
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '')
const FILE = join(ROOT, 'disease-hormone-map.json')
const map = JSON.parse(readFileSync(FILE, 'utf8'))

const CORE = { 'dsh-hyperthyroid': '甲状腺本身' }

const EXTERNAL = {
  'dsh-chilblain': '寒冷刺激',
  'dsh-flat-foot': '足弓结构',
  'dsh-motion-sickness': '前庭运动刺激',
  'dsh-tennis-elbow': '重复劳损',
  'dsh-athlete-foot': '真菌感染',
  'dsh-nail-fungus': '真菌感染',
  'dsh-paronychia': '细菌/嵌甲',
  'dsh-rhinitis': '过敏原/感染',
  'dsh-pharyngitis': '感染',
  'dsh-sinusitis': '感染',
  'dsh-stomatitis': '局部/免疫/营养',
  'dsh-angular-cheilitis': '营养/感染',
  'dsh-toothache': '龋齿/牙髓',
  'dsh-gastritis': 'H. pylori 主导',
  'dsh-gerd': '饮食/肥胖/括约肌',
  'dsh-hiccup': '膈肌刺激',
  'dsh-floaters': '玻璃体老化',
  'dsh-plantar-fasciitis': '负重/鞋',
  'dsh-de-quervain': '重复劳损',
  'dsh-vocal-nodule': '用声过度',
  'dsh-cervical': '姿势/退变',
  'dsh-lumbar-disc': '姿势/退变',
  'dsh-bppv': '耳石脱落',
}

for (const d of map.diseases) {
  if (CORE[d.slug]) { d.fit = 'core'; d.fitWhy = CORE[d.slug] }
  else if (EXTERNAL[d.slug]) { d.fit = 'external'; d.fitWhy = EXTERNAL[d.slug]; d.hormones = {} }
  else { d.fit = 'secondary'; d.fitWhy = '内分泌是已证实但非唯一因素' }
}

writeFileSync(FILE, JSON.stringify(map, null, 2) + '\n', 'utf8')
const counts = map.diseases.reduce((a, d) => { a[d.fit] = (a[d.fit] || 0) + 1; return a }, {})
console.log('fit counts: ' + JSON.stringify(counts))
