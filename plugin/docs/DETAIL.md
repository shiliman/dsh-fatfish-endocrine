# dsh-fatfish-endocrine · 详细说明

女性肥鱼（默认）的内分泌系统：14 个腺体各出一个代表激素（含卵巢的雌二醇/孕酮），按昼夜节律与 28 天月经周期起伏，并接受事件脉冲（熬夜、惊吓、饱食）。面板放在右侧栏，随时能看、能手动推；提示词注入默认关闭，打开后只改说话的语气与风格，不参与任何规则判定。

本插件按**女性肥鱼（默认形态）**写：卵巢 E2/P4 走月经周期，睾酮按女性基线；不做男性分支。

- 版本：0.2.0
- 形态：本地 DSH 插件（host 半 + client 半）
- 本机状态：**只写源码，未安装**（见文末「未安装」一节）

---

## 1. 十四个腺体与激素

| # | 激素 | 器官 | 基线 | 昼夜振幅 | 峰值小时 | 脉冲半衰 τ |
|---|------|------|------|----------|----------|-----------|
| 1 | CRH | 下丘脑 | 30 | 10 | 07:00 | 180 s |
| 2 | ACTH | 垂体前叶 | 28 | 8 | 08:00 | 180 s |
| 3 | ADH | 垂体后叶 | 45 | 6 | 02:00 | 240 s |
| 4 | T4 | 甲状腺 | 50 | 6 | 10:00 | 360 s |
| 5 | PTH | 甲状旁腺 | 40 | 4 | 03:00 | 300 s |
| 6 | 皮质醇 | 肾上腺皮质 | 35 | 22 | 08:00 | 120 s |
| 7 | 肾上腺素 | 肾上腺髓质 | 18 | 4 | 12:00 | 20 s |
| 8 | 胰岛素 | 胰岛 | 38 | 12 | 13:00 | 60 s |
| 9 | 睾酮 | 性腺 | 55 | 8 | 06:00 | 600 s |
| 10 | 褪黑素 | 松果体 | 30 | 28 | 02:00 | 90 s |
| 11 | 胸腺素 | 胸腺 | 45 | 3 | 11:00 | 720 s |
| 12 | 瘦素 | 脂肪 / 胃肠道 | 50 | 10 | 21:00 | 180 s |
| 13 | 雌二醇 | 卵巢 | 45* | 0 | — | 600 s |
| 14 | 孕酮 | 卵巢 | 35* | 0 | — | 600 s |

* 周期缺失（调用方没传 day）时的兜底值；正常运行时由 2.6 的周期曲线给出。

数值刻度 0–100，只是行为强度，不对应临床化验单位。

## 2. 取值公式

当前值：

```
value = clamp(baseline + amp * cos(2π * (hour - phase) / 24) + pulse + diseaseAdj, 0, 100)
```

- `hour`：本地小时（含分钟的小数）。
- `phase`：峰值小时；用 cos 保证 hour = phase 时取最大值。
- `pulse`：事件脉冲，可正可负，范围 -80..80。
- `diseaseAdj`：内置疾病对激素的拉扯，按 τ=300s 平滑，范围 -20..20。
- 雌二醇/孕酮（`cyclic: true`）不走上面的昼夜式，改走 2.6 的周期曲线：`value = clamp(cycleValue(day) + pulse*0.3 + 疾病调整 + 周期调制, 0, 100)`。

脉冲按时间常数 τ 指数衰减：

```
pulse(t) = pulse0 * exp(-Δt / τ)
```

每 30 秒 tick 一次；|pulse| < 0.05 归零。面板每次拉取时也会按真实时间差先 tick，所以不依赖后台定时器也能算准。

## 2.5 内置疾病（17 个）

core 与 secondary 两档的 17 个病直接内置在本插件里（不再依赖 40 个独立病插件）：

| 档 | 数量 | 病 |
|---|---|---|
| core | 1 | 甲亢 |
| secondary | 16 | 贫血、腕管综合征、便秘、膀胱炎、干眼、湿疹、肩周炎、肠易激综合征、失眠、偏头痛、体位性低血压、耳鸣、睡眠呼吸暂停、痛风、荨麻疹、肾结石 |

每个病带：`gain`（发作速度）、`flareChance`/`flareGain`（急性加重）、`reliefs`（缓解动作）、`body`（轻/中/重三档感受文本）、`voice`（语气提示）、`hormones`（对 14 激素的拉扯）。external 档 23 个病不进这里。

状态机：`trigger` 让病从 30 起步，按分钟 `gain*4` 上升；`relief` 立刻减一档并进入缓解窗口；`cure` 后按 τ=600s 指数回落。疾病对激素的贡献 `diseaseAdj` 以 τ=300s 平滑叠加到当前值，因此面板能看到病把对应激素慢慢拉偏。

接法（面板）：右侧栏「内置疾病 · 17」区，每个病一条：发病 / 缓解 / 痊愈。
接法（工具）：`fatfish_endocrine` 的 `trigger` / `relief` / `cure`，参数 `disease`（slug）与 `relief`（缓解项 id）。

## 2.6 月经周期（28 天）

卵巢两个激素不走昼夜曲线，走周期曲线：

| 阶段 | 天数 | 雌二醇（E2） | 孕酮（P4） |
|---|---|---|---|
| 月经期 | 1–5 | 20 → 25 | 8 → 10 |
| 卵泡期 | 6–13 | 30 → 80 | 10 → 12 |
| 排卵期 | 14 | 90 | 15 |
| 黄体期 | 15–28 | 60 → 70 → 20 | 30 → 75 → 15 |

周期按真实日期推进：`day = 1 + floor((now - startedAt) / 1 天) % length`，默认 28 天。`cycleSet` / `cycleAdvance` / `cycleReset` 会重设起点，保证之后继续按天推进。

周期对其它激素的调制（τ=600s 平滑）：

| 阶段 | 调制 |
|---|---|
| 月经期 | 皮质醇 +3；疾病急性加重概率 ×1.5 |
| 卵泡期 | 无 |
| 排卵期 | 睾酮 +3、肾上腺素 +2 |
| 黄体期 | 皮质醇 +6、瘦素 -6、褪黑素 -2；疾病急性加重概率 ×1.35 |

面板「月经周期」区显示阶段、第几天、E2/P4 值与四段进度；按钮：+1 天 / 经期 / 重置。工具：`cycle` / `cycleAdvance`（n）/ `cycleSet`（day）/ `cycleReset`。

## 2.7 与旧疾病整合包共存（dsh-sick-fatfish）

若宿主机上同时装了旧的「生病的肥鱼」整合包（`dsh-sick-fatfish`，20 个病、9 个 `sick_*` 工具），本插件按「新插件优先」处理。

检测三路（任一命中即视为共存）：

1. 运行时：`ctx.tools.definitions()` 里出现任一个 `sick_*` 工具（最硬，能证明它真的加载了）；
2. 安装层：profile 的 `package.json` 或 `cordis.patch.yml` 里出现 `dsh-sick-fatfish`（只说明装了，可能没启用）；
3. 都没有：视为未共存。

重合疾病 10 个（两边 id 相同，都是 `dsh-` 前缀）：腕管综合征、干眼症、湿疹、痛风、肠易激、失眠、肾结石、偏头痛、体位性低血压、耳鸣。

接管动作：

- 运行时命中且宿主 `tools.restrict` 可用：调 `tools.restrict({ deny: [命中的 sick_* 工具] })`，把旧插件的工具从可见/可调集合里摘掉；
- 提示词：本插件 section `order: 900`（旧的是 161），并在文本里加一行「接管：检测到 dsh-sick-fatfish…重合疾病 10 个（…）以本段为准」；
- 面板：顶部出现黄色提示条「已接管 10 个重合病 · 已拦截其工具 / 提示词接管」；
- `view.legacy` 字段给出 `{detected, source, tools, overlap, takeover, detail}`，`fatfish_endocrine` 的返回里同见。

后加载也能接：`view()` 与提示词 `text()` 每次读都会重探一次（`refreshLegacy`），旧插件比本插件晚加载时，下一次读状态就会触发接管。

未验证项：`tools.restrict` 在插件根 ctx 上调用是否真的作用于全局工具表——本机没装 `dsh-sick-fatfish`，也没有真宿主可测；代码里 try/catch 后降级为 `mode:'soft'`，`detail` 会写明原因。真装之后看 `view.legacy.takeover` 是 `denied` 还是 `soft` 即可确认。

## 2.8 强行治疗（打激素 / 吃药）

单个激素的 `−` / `+` 快捷按钮已移除；面板改成「强行治疗」一栏，两种方式：

- **打激素（急救）**：选一个激素，注射 +20 或抑制 −20。单次幅度夹在 ±60，累加仍受脉冲上限 ±80 约束；衰减照常（按该激素的 tau）。**只拉数值，不改变疾病状态，治不了病**——面板上标了「急救：只拉数值、不改变疾病，会按 tau 回落」。
- **吃药（治疗）**：折叠板，12 种市面常见药，每种映射到一组激素的一次性拉扯；其中 5 种还能缓解对应的内置病。这是行为刻度，不是剂量或用药建议。

| id | 药 | 说明 | 激素效果 | 对病 |
|----|----|------|----------|------|
| coffee | 咖啡（咖啡因） | 一杯美式 | 皮质醇 +12 / 褪黑素 −10 / 肾上腺素 +8 | — |
| tea | 浓茶（茶碱） | 一杯浓绿茶 | 皮质醇 +8 / 肾上腺素 +5 | — |
| melatonin | 褪黑素片 | 3mg，助眠 | 褪黑素 +30 | 失眠 −15 |
| ibuprofen | 布洛芬 | 一粒，消炎止痛 | 皮质醇 −10 | 偏头痛 −12 |
| levothyroxine | 优甲乐（左甲状腺素） | 一片，补 T4 | T4 +25 | — |
| metformin | 二甲双胍 | 一片，降糖 | 胰岛素 −12 | — |
| glucose | 葡萄糖片 | 低血糖时含一片 | 胰岛素 +18 / 瘦素 +8 | — |
| ors | 口服补液盐 | 一袋冲水 | ADH +15 | 体位性低血压 −10 |
| propranolol | 普萘洛尔 | 一片，压心率 | 肾上腺素 −15 / 皮质醇 −6 | 甲亢 −8 |
| pill | 短效避孕药 | 按周期吃 | 雌二醇 +15 / 孕酮 +12 | — |
| prednisone | 泼尼松 | 激素药，按医生说的 | 皮质醇 +25 | 荨麻疹 −12 |
| beer | 啤酒 | 一听 | ADH −12 / 皮质醇 +6 | — |

三档处理口径：**急救**（打激素，只改数值）→ **治疗**（吃药，可降病）→ **慢慢恢复**（不吃药时，cure 后 τ=600s 自然回落，或 relief 持续期内每分钟 −6）。没有「一针根治」这条路。

工具侧等价：`inject`（`{hormone, delta}`）与 `drug`（`{drug: 'coffee'}`；命中病时返回 `relieved`）。未知激素/药物返回 `{ok:false, error}`，药物还会回可选 id 列表。

## 2.9 点开看科普

激素行、药物条目与疾病条目都可点开：点一下展开、再点收起，内容是一段 40–90 字的科普——这个激素/药物/疾病是什么、偏高偏低或发病会怎样、常见注意点。科普文本只用于面板展示，**不进提示词**（`renderStateText` 不读 `intro`），面板关掉就消失。

- 激素：`HORMONES[].intro`，14 条。
- 药物：`DRUGS[].intro`，12 条。
- 疾病：`DISEASES[].intro`，17 条（源在 `disease-intros.json`，由 `collect-diseases.mjs` 合并进 `diseases.js`）。
- 前端：`client.js` 的 `openH` / `openD` / `openZ` 状态，展开块样式 `.ffe-intro` / `.ffe-drug-intro` / `.ffe-disease-intro`（11px、暗灰 `#66717f`）；药物「吃」与疾病「发病/痊愈/缓解」按钮都 `stopPropagation`，不会误触展开。
- 自检：`HORMONES/DRUGS/DISEASES 每条都有科普 intro（≥20 字）`、`科普与疾病 intro 不进注入文本`、`client.js 三处点击展开已接上`。

## 2.10 心情层（v0.6.0，与 dsh-fatfish-mood 配合）

心情不由本插件产生，由 `dsh-fatfish-mood` 推送。本插件只负责「接住并平滑」：

- 对外服务：`ctx.provide('fatfishEndocrine', api)`，暴露 `getView / getState / setMood / clearMood / moodInfo / hormoneIds / version`。没有 `provide` 时退 `ctx.set`，都失败就静默降级（mood 那边会显示未连上）。
- 状态：`mood = {id, label, intensity, valence, arousal, effects[], adj{}, since}`；`adj` 是当前实际生效的偏移。
- 平滑：tick 里对每条 effect 走一阶惯性，`τ = tauSec`，`adj` 上限 ±15（与参数表一致）。
- 合成：激素值 = 基础 + 昼夜 + 脉冲 + 疾病 + 周期 + **心情**，仍 clamp 0–100。
- 注入文本：多一行 `心情：焦虑 70（cortisol +7 / epinephrine +6）` + 语气建议（`MOOD_HINTS`），空列表与非空列表两条 return 都带。
- 路由与工具：`POST /fatfish-endocrine {action:'mood'|'moodClear'}`、`fatfish_endocrine {action:'mood'|'moodClear'}`。
- 校验：`setMood` 拒绝 `intensity>0` 但缺 `label` 的请求；强度 0 或 id=calm 自动归零。
- 边界：心情层不参与疾病、周期、规则的判定；提示词里固定写「判定不读取本段」。

## 2.13 稀有精神状态（v0.8.0）

`MENTAL_STATES` 除三档常见状态（抑郁样 / 焦虑样 / 精神病样）外，另有四档**稀有**状态，由 `dsh-fatfish-psych` 触发，本插件只负责折算激素与语气：

| state | label | 激素偏移 | 典型持续 |
|---|---|---|---|
| `manic` | 躁狂样（示意） | dopamine +10、epinephrine +6、cortisol −4 | 5 天 |
| `trauma` | 创伤后样（示意） | crh +6、cortisol −6、epinephrine +5 | 7 天 |
| `ocd` | 强迫样（示意） | cortisol +4、crh +3 | 7 天 |
| `dissociative` | 解离样（示意） | dopamine −4、cortisol +2 | 3 天 |

四档均为 C 级机制推断，没有 meta 分析支撑，对外一律写「示意」。

**稀有保护**：`setMental()` 收到稀有档时置 `mental.rare = true`；此后其它插件推普通档（`depressive`/`anxiety`/`psychosis`）不会覆盖它——只同步 `load/protect/sensitization`，返回 `{ok:true, kept:'rare'}`。要结束只能显式推 `state:'none'`，或推另一档稀有状态。这防止「心情层的日常状态把一次稀有事件顶掉」。

`mentalInfo()` 与 `state()` 都带 `rare` 字段；注入段在稀有状态期间仍**不写激素数值**（只有三档定性）。

## 3. 面板

**右侧栏**：会话标题栏右侧有一个「内分泌」按钮（order 32，紧挨 EditHere 的 30）。点开右侧栏一页：

- 顶部：当前小时 + 四个场景按钮（熬夜 / 惊吓 / 饱食 / 平静）。
- 周期：月经周期阶段、第几天、E2/P4 值与四段进度；按钮 +1 天 / 经期 / 重置。
- 中部：选中激素的 24 小时曲线（从当前时刻起往后 24 点，脉冲按衰减预测）。
- 列表：14 行，每行 = 名称（器官）+ 横向条 + 当前值（单项不再直接加减）。
- 强行治疗：打激素（选激素 + 注射 +20 / 抑制 −20）与吃药（折叠板，12 种常见药，见 2.8）。
- 底部：当前会注入的提示词预览（只读）。

每 5 秒自动拉一次 `/fatfish-endocrine`。

**设置页**：设置 → 肥鱼内分泌。一个开关（提示词注入）+ 当前预览 + 一段说明。开关写入 `~/.dsh/fatfish-endocrine.json`，改完需重载插件生效。

## 4. 场景

| id | 名称 | 脉冲 |
|----|------|------|
| stayUp | 熬夜 | 褪黑素 -25、皮质醇 +25、瘦素 -10 |
| scare | 惊吓 | 肾上腺素 +45、皮质醇 +15、胰岛素 -10 |
| full | 饱食 | 胰岛素 +30、瘦素 +20 |
| calm | 平静 | 全部脉冲清零 |

## 5. 提示词注入（C 档）

默认关闭（`config.injectPrompt: false`，且没有 settings 文件时也是 false）。

打开后，host 半用 `ctx.systemPrompt.section({ name, order: 900, text })` 注册一段文本，内容形如：

```
【肥鱼身体状态 · 仅影响语气与风格】
皮质醇 72 偏高；褪黑素 18 偏低。
建议：皮质醇高：说话短、少展开，遇事先给结论。 褪黑素高：夜间模式，只回必要内容。
边界：拒绝、权限、不可逆动作的判定不读取本段；本段只改说话方式。
```

规则：

1. 只在高于 65 或低于 35 时点名，最多各 3 条，避免把整张表塞进提示词。
2. 建议句按主导激素映射，最多 3 条。
3. **最后一行固定为安全闸句**：「拒绝、权限、不可逆动作的判定不读取本段；本段只改说话方式。」这句是写死的，不受激素值影响。
4. 关闭时不注册 section，模型完全看不到这段。

## 6. 工具

`fatfish_endocrine`（host 工具）：

- `status`：返回 14 项当前值 + 17 个病 + 周期 + 设置 + 预览 + `legacy`。
- `preview`：只返回预览文本。
- `push`：`{ hormone: 'cortisol', delta: 20 }`。
- `inject`：`{ hormone: 'cortisol', delta: 20 }`（强行治疗·注射，单次夹 ±60）。
- `drug`：`{ drug: 'coffee' }`（强行治疗·吃药，12 种常见药见 2.8）。
- `scenario`：`{ name: 'stayUp' }`。
- `trigger` / `relief` / `cure`：`{ disease: 'dsh-insomnia' }`，`relief` 再带 `{ relief: 'dark' }`。
- `cycle` / `cycleAdvance`（`{ n: 1 }`）/ `cycleSet`（`{ day: 14 }`）/ `cycleReset`。

只影响风格，不参与拒绝、权限与不可逆动作的判定。

## 7. 离线自检

```bash
cd plugin
node test/selfcheck.mjs
```

本轮实测：

```
SELF-CHECK PASS  pass=89 fail=0
```

覆盖：14 条激素与字段、器官集合、24h 值域、clamp、push 改变与封顶、未知激素/非数字拒绝、脉冲衰减、四个场景、预览含激素名与安全闸句、17 条内置疾病（slug 唯一/字段齐全/激素键合法/external 不在层内/trigger 后 severity/疾病拉高皮质醇/relief 降低/cure 回落）、28 天周期（默认第 1 天与月经期、排卵期、黄体期孕酮、advance/reset、非法 day 拒绝、注入文本含周期段）、旧插件接管（映射 10 个重合病、运行时命中 `sick_status` 判定共存、注入文本含接管声明、未检测时不出现接管行、共存时调用 `tools.restrict` 拦截 `sick_*`）、强行治疗（DRUGS 12 条/id 唯一/目标键合法/注射生效与单次夹 ±60/未知激素拒绝/咖啡推高皮质醇/未知药拒绝并回可选 id/面板无 ± 按钮且含治疗区）、急救与治疗分工（relief 都指向内置病/注射不改疾病严重度/褪黑素缓解失眠/未发病吃药无 relief）、patch 默认 `injectPrompt: false`、package.json 形态、假 ctx 跑 apply（默认关不注册提示词段 / 开时注册 1 段）、profile 三处未安装证据、readSettings 容错。

## 8. 安装与卸载

安装：

1. `plugin_manager install_bundle` 指到本目录（或 `link:<本目录>`）；bundle 会在 profile `package.json` 的 dependencies 与 bundles 里各写一行，`node_modules` 下建链接。
2. 宿主侧工具即时可用；客户端面板需要刷新页面。
3. 打开右侧栏确认 14 个仪表与曲线；设置页确认「提示词注入」默认关。

卸载：

1. `plugin_manager remove_bundle target=dsh-fatfish-endocrine`。
2. 若 `node_modules` 下留有链接残留，手动 `rmdir` 掉（pnpm 有时不删链接）。
3. 确认 profile `package.json` 与 `cordis.patch.yml` 里已无该名字。

## 10. 边界

- 激素只改语气/风格；拒绝、权限、不可逆动作的判定由固定规则与工具闸决定，不读这段。
- 数值是行为刻度，不是医学指标；不用于任何诊断或用药建议。
- 面板默认不注入；打开注入需要人明确操作，且随时可关。

## 2.11 多巴胺与精神层（v0.7.0）

- 第 15 条激素 `dopamine`（中脑·纹状体）：baseline 50、amp 8、相位 14、τ 300s。它的角色是「显著性与动机」，不是奖赏本身——文献用法见 `fatfish-mood\EVIDENCE.md`。
- 精神层 `MENTAL_STATES`：none / depressive / anxiety / psychosis，每条只给一小撮激素偏移（抑郁样 皮质醇+8、T4−3、睾酮−3、瘦素+3；焦虑样 CRH+5、ACTH+4、肾上腺素+5；精神病样 多巴胺+12、皮质醇+4），标签一律带「示意」。
- 负荷调制：`cortisol` 的昼夜振幅乘 `1 - load/250`（负荷越高越平），基线再 `+load*0.12`（上限 12）——这是「慢性压力压平昼夜节律」的近似，不是病程模型。
- 接口：`setMental({load, protect, sensitization, state})`，由 `dsh-fatfish-mood` 推送；`clearMental()` 归零；注入文本加 `负荷 x/100（保护 y）· 状态：…` 与一句语气建议。
- 边界：状态标签是示意，不做诊断；判定规则不读取这段。

## 2.12 注入只给定性（v0.7.1）

`renderStateText(..., redact = true)` 默认**不输出任何激素数值**：偏高/偏低/正常用三档词，疾病严重度也用三档，周期只写第几天。理由是主人的要求——肥鱼不该从数值反推自己的情绪，数值只在面板上给主人看。

- 想临时看原始数值：`fatfish_endocrine(action='status')` 返回的 items 里本来就有（工具返回值不经注入段）。
- 注入段（`injectPrompt: true` 时注册）永远走 redact 版；面板、预览、工具返回值不受影响。
- 自检有断言：注入文本不出现 `cortisol 64` 这类「名 + 数字」组合。
- 心情强度与精神状态负荷同样走脱敏：注入文本是「心情：焦虑（强度偏高）」「负荷中等（保护中）」，数字只在 edact=false 时出现。v0.8.1 补齐了此前这两层漏接 redact 的问题（旧版会漏出「焦虑 70」「负荷 60/100」）。

工具这一侧同样脱敏：`fatfish_endocrine` 的所有 action 都走 `view(true)`，返回的是 `{ id, name, organ, level }`（level 只有偏高/偏低/正常），疾病返回 `{ slug, name, level, tier }`，周期只给第几天与阶段，`masked: true`。要原始数值走两条给主人的路：面板界面，或 `GET /fatfish-endocrine` 路由。工具里没有 `raw` 开关——留它就是留后门。
