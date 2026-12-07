# dsh-fatfish-endocrine

女性肥鱼（默认）的内分泌系统：14 个腺体激素（含卵巢雌二醇/孕酮）的昼夜节律 + 28 天月经周期 + 事件脉冲 + 17 个内置疾病（core/secondary 档）+ 强行治疗（打激素＝急救、不治病；吃药＝可缓解对应病），右侧栏实时面板，提示词注入默认关闭（打开只改语气，不改规则）。若同时装了旧的「生病的肥鱼」（`dsh-sick-fatfish`），本插件检测到后接管 10 个重合病（面板顶部提示条 + `tools.restrict` 拦截其 `sick_*` 工具）。

- 详细说明：[docs/DETAIL.md](docs/DETAIL.md)（周期见 2.6 节，旧插件共存见 2.7 节，强行治疗见 2.8 节）
- 源码：`index.js`（host）、`client.js`（右侧栏 + 设置页）、`diseases.js`（17 个内置疾病，由 `collect-diseases.mjs` 生成）
- 自检：`test/selfcheck.mjs`（124 项断言，离线，不装、不启动宿主）

## 跑自检

```bash
cd plugin
node test/selfcheck.mjs     # 需要 Node ≥ 20
```

期望：`SELF-CHECK PASS  pass=124 fail=0`（会另打一行 `INFO 安装状态：…`，装没装都不判红）。

## 安装

本包是标准 DSH bundle：`package.json` 里声明了 `dsh.bundle.patch` 与 `dsh.client`，`cordis.patch.yml` 插入 `dsh-fatfish-endocrine` 本身（默认 `injectPrompt: false`）。用 `plugin_manager install_bundle` 指到本目录（或 `link:`）即可；卸载 `remove_bundle` 并清掉 profile `node_modules` 里的残留链接。


