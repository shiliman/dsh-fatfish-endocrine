# dsh-fatfish-endocrine

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的一条「内分泌系统」插件：14 个腺体激素的昼夜节律、28 天月经周期、事件脉冲、17 个内置疾病、强行治疗（打激素/吃药）与点开科普。v0.7 起加「心情」与「精神状态」（抑郁样/焦虑样/精神病样 + 稀有四档，均标示意）两层。右侧栏实时面板，提示词注入默认关闭——打开也只改语气与风格，不参与拒绝、权限和不可逆动作的判定。

![面板](plugin/preview/panel.png)

## 它做什么

- **14 条激素**：CRH、ACTH、ADH、T4、PTH、皮质醇、肾上腺素、胰岛素、睾酮、褪黑素、胸腺素、瘦素、雌二醇、孕酮。普通激素按「基线 + 昼夜余弦 + 脉冲 + 疾病/周期调整」计算，卵巢两条走 28 天周期曲线插值。
- **月经周期**：经期 / 卵泡 / 排卵 / 黄体四段，可推进、跳到经期、重置；周期会调制皮质醇、瘦素、褪黑素、睾酮与肾上腺素，并把疾病发作概率乘上 1.5（经期）/ 1.35（黄体）。
- **17 个内置疾病**（甲亢、失眠、痛风、肾结石、偏头痛、睡眠呼吸暂停、荨麻疹、贫血、腕管综合征、便秘、膀胱炎、干眼、湿疹、肩周炎、肠易激综合征、体位性低血压、耳鸣）：每个有严重度、三档身体描述、针对性说话约束与缓解动作；疾病按 300 秒时间常数拉动激素。
- **强行治疗**：打激素＝急救，只拉数值、不治病、按 tau 回落；吃药＝12 种市面常见药（咖啡、浓茶、褪黑素、布洛芬、优甲乐、二甲双胍、葡萄糖片、口服补液盐、普萘洛尔、短效避孕药、泼尼松、啤酒），其中 5 种能缓解对应疾病。
- **科普**：激素、药物、疾病点一下展开 40–90 字说明，只进面板、不进提示词。
- **旧插件共存**：检测到 `dsh-sick-fatfish` 时，面板顶部提示，并对 10 个重合病接管（拦截它的 `sick_*` 工具）。

![吃药面板](plugin/preview/panel-drugs.png)

## 安装

本包是标准 DSH bundle（`package.json` 里有 `dsh.bundle.patch` 与 `dsh.client`，`cordis.patch.yml` 插入自身）。用 `plugin_manager install_bundle` 指向本目录（或 `link:<本目录>`）即可。

```bash
# 自检（不需要装、不启动宿主）
cd plugin
node test/selfcheck.mjs
```

期望 `SELF-CHECK PASS  pass=124 fail=0`。

## 结构

```
plugin/                 # 插件本体
  index.js              # 宿主：激素引擎、疾病状态机、周期、路由、工具、可选提示词段
  client.js             # 客户端：右侧栏面板、设置页、标题栏入口
  diseases.js           # 17 个内置疾病（collect-diseases.mjs 生成，勿手改）
  cordis.patch.yml      # bundle patch（默认 injectPrompt: false）
  docs/DETAIL.md        # 完整设计说明（含参数表）
  test/selfcheck.mjs    # 124 项离线断言
  preview/              # 静态预览与截图脚本
disease-hormone-map.json    # 40 个病 × 内分泌轴的映射与证据（单一数据源）
disease-hormone-map.md      # 由 build-map.mjs 生成的可读版
disease-intros.json         # 17 条疾病科普文案
collect-diseases.mjs        # 从单病插件抽取 17 条并合并映射
build-map.mjs / verify-map.mjs / apply-fit.mjs
pubmed-query.mjs / pubmed-out.json   # PubMed E-utilities 检索原始返回
```

## 文献

疾病的激素关联按 A/B/C/D 分级，A/B 必须有 PMID；`disease-hormone-map.json` 里 41 篇文献全部可在 PubMed 核验，映射表由 `verify-map.mjs` 校验（等级、fit、引用闭环、值域）。

## 边界

- 激素只改说话方式；拒绝、权限、不可逆动作的判定由固定规则与工具闸决定，不读这一段。
- 数值是行为刻度，不是医学指标；不用于诊断或用药建议。
- 面板默认不注入；打开注入需要人明确操作，随时可关。

## License

MIT

