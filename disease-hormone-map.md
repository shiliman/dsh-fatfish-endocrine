# 40 个病 × 内分泌轴：激素映射与文献依据

数据源：`disease-hormone-map.json`（本文件由 `build-map.mjs` 生成，不要手改）。
病源：`DISEASE_SRC` 指向的 40 个单病插件目录（各自的 `src/data.js`；不含 `dsh-sick-fatfish` / `dsh-poop-fatfish` 两个整合包，它们是分开的大插件）。
文献：PubMed 检索结果，按 PMID 可核验；检索脚本 `pubmed-query.mjs`，原始返回 `pubmed-out.json`。

## 证据分级

- **A**：临床指南、系统综述或队列研究明确该病与某内分泌轴相关
- **B**：有观察研究或机制综述支持，但非该病核心机制
- **C**：仅机制推断或间接证据，文献不足以单独支撑
- **D**：未找到直接内分泌证据，不硬编

等级分布：A 7 个 / B 16 个 / C 13 个 / D 4 个。

## 接不接（fit）

按用户 2026-11-28 的口径：**外在因素影响更强的病先不做进内分泌插件**。`core` 是内分泌本体；`secondary` 是文献里已证实有关联、但不是唯一主因，可接但不强推；`external` 主因是感染/结构/劳损/环境，一律不接。

- **接（内分泌本体）**（1 个）：dsh-hyperthyroid
- **可接（次要）**（16 个）：dsh-anemia、dsh-carpal-tunnel、dsh-constipation、dsh-cystitis、dsh-dry-eye、dsh-eczema、dsh-frozen-shoulder、dsh-gout、dsh-ibs、dsh-insomnia、dsh-kidney-stone、dsh-migraine、dsh-orthostatic、dsh-sleep-apnea、dsh-tinnitus、dsh-urticaria
- **不接（外在主导）**（23 个）：dsh-angular-cheilitis、dsh-athlete-foot、dsh-bppv、dsh-cervical、dsh-chilblain、dsh-de-quervain、dsh-flat-foot、dsh-floaters、dsh-gastritis、dsh-gerd、dsh-hiccup、dsh-lumbar-disc、dsh-motion-sickness、dsh-nail-fungus、dsh-paronychia、dsh-pharyngitis、dsh-plantar-fasciitis、dsh-rhinitis、dsh-sinusitis、dsh-stomatitis、dsh-tennis-elbow、dsh-toothache、dsh-vocal-nodule

## 一、按轴看

### HPA（下丘脑-垂体-肾上腺：CRH / ACTH / 皮质醇）

- **湿疹**（dsh-eczema）· B 级 · 可接（次要） · 激素拉扯 `cortisol+8` — 慢性心理应激经 HPA/皮质醇影响皮肤免疫细胞与屏障。
- **胃炎**（dsh-gastritis）· B 级 · 不接（外在主导） — 胃泌素在 H. pylori 相关胃炎/癌变中居中心；应激经 HPA 影响黏膜。
- **痛风**（dsh-gout）· A 级 · 可接（次要） · 激素拉扯 `insulin+15 cortisol+5` — 胰岛素抵抗降低肾尿酸排泄；急性期 ACTH/皮质醇轴参与抗炎。
- **肠易激综合征**（dsh-ibs）· B 级 · 可接（次要） · 激素拉扯 `cortisol+10` — 脑-肠轴：CRH/HPA 与 5-HT、菌群代谢物共同影响 motility 与内脏敏感。
- **失眠**（dsh-insomnia）· A 级 · 可接（次要） · 激素拉扯 `cortisol+12 melatonin-15` — 慢性失眠者 HPA 轴活性升高（皮质醇↑）；褪黑素节律延迟/幅度下降。
- **偏头痛**（dsh-migraine）· A 级 · 可接（次要） · 激素拉扯 `melatonin-10` — 雌激素波动（月经性偏头痛）；褪黑素用于预防；HPA 参与发作阈值。
- **体位性低血压**（dsh-orthostatic）· B 级 · 可接（次要） · 激素拉扯 `cortisol-8 epinephrine-10` — 肾上腺皮质功能不全（醛固酮/皮质醇不足）、糖尿病自主神经、甲减均可致。
- **睡眠呼吸暂停**（dsh-sleep-apnea）· A 级 · 可接（次要） · 激素拉扯 `testosterone-12 cortisol+10 insulin+10` — OSA 与睾酮下降、皮质醇升高、胰岛素抵抗互为因果。
- **荨麻疹**（dsh-urticaria）· A 级 · 可接（次要） · 激素拉扯 `cortisol+8` — 慢性自发性荨麻疹与自身免疫甲状腺病/抗甲状腺抗体共病（系统综述）。

### HPT（下丘脑-垂体-甲状腺：TRH / TSH / T4 / T3）

- **贫血**（dsh-anemia）· B 级 · 可接（次要） · 激素拉扯 `t4-12 testosterone-8` — 甲减可致正细胞/大细胞贫血；雄激素低下削弱促红作用。
- **腕管综合征**（dsh-carpal-tunnel）· B 级 · 可接（次要） · 激素拉扯 `t4-12` — 甲减、妊娠、糖尿病是已知相关因素。
- **便秘**（dsh-constipation）· B 级 · 可接（次要） · 激素拉扯 `t4-15` — 甲减使胃肠蠕动减慢；糖尿病自主神经病变亦可致便秘。
- **干眼**（dsh-dry-eye）· B 级 · 可接（次要） · 激素拉扯 `testosterone-8` — 雄激素缺乏降低睑板腺/泪腺功能；甲减与 Graves 眼病亦可致干眼。
- **肩周炎**（dsh-frozen-shoulder）· B 级 · 可接（次要） · 激素拉扯 `t4-12 insulin+6` — 与甲状腺病、糖尿病强关联；2025 综述把它视为系统性免疫代谢病。
- **甲亢**（dsh-hyperthyroid）· A 级 · 接（内分泌本体） · 激素拉扯 `t4+20 cortisol+6` — 甲状腺激素升高；常伴入睡困难、心悸、体重下降。
- **体位性低血压**（dsh-orthostatic）· B 级 · 可接（次要） · 激素拉扯 `cortisol-8 epinephrine-10` — 肾上腺皮质功能不全（醛固酮/皮质醇不足）、糖尿病自主神经、甲减均可致。
- **耳鸣**（dsh-tinnitus）· B 级 · 可接（次要） · 激素拉扯 `t4-8` — 队列研究显示甲减及共病与耳鸣风险升高相关。
- **荨麻疹**（dsh-urticaria）· A 级 · 可接（次要） · 激素拉扯 `cortisol+8` — 慢性自发性荨麻疹与自身免疫甲状腺病/抗甲状腺抗体共病（系统综述）。
- **声带结节**（dsh-vocal-nodule）· C 级 · 不接（外在主导） — 甲减可致声嘶/声带黏液水肿；反流是常见共因。

### HPG（下丘脑-垂体-性腺：GnRH / LH / FSH / 睾酮 / 雌激素）

- **贫血**（dsh-anemia）· B 级 · 可接（次要） · 激素拉扯 `t4-12 testosterone-8` — 甲减可致正细胞/大细胞贫血；雄激素低下削弱促红作用。
- **腕管综合征**（dsh-carpal-tunnel）· B 级 · 可接（次要） · 激素拉扯 `t4-12` — 甲减、妊娠、糖尿病是已知相关因素。
- **膀胱炎**（dsh-cystitis）· B 级 · 可接（次要） — 绝经后雌激素缺乏→泌尿生殖道萎缩→复发感染；局部雌激素可降低复发。
- **干眼**（dsh-dry-eye）· B 级 · 可接（次要） · 激素拉扯 `testosterone-8` — 雄激素缺乏降低睑板腺/泪腺功能；甲减与 Graves 眼病亦可致干眼。
- **胃食管反流**（dsh-gerd）· B 级 · 不接（外在主导） — 孕激素/雌激素松弛下食管括约肌（妊娠期反流）；肥胖与药物亦是风险。
- **偏头痛**（dsh-migraine）· A 级 · 可接（次要） · 激素拉扯 `melatonin-10` — 雌激素波动（月经性偏头痛）；褪黑素用于预防；HPA 参与发作阈值。
- **睡眠呼吸暂停**（dsh-sleep-apnea）· A 级 · 可接（次要） · 激素拉扯 `testosterone-12 cortisol+10 insulin+10` — OSA 与睾酮下降、皮质醇升高、胰岛素抵抗互为因果。

### 胰岛（胰岛素 / 胰高血糖素 / 胰岛素抵抗）

- **脚气（足癣）**（dsh-athlete-foot）· C 级 · 不接（外在主导） — 糖尿病与足癣/甲癣共病率升高。
- **腱鞘炎**（dsh-de-quervain）· C 级 · 不接（外在主导） — 与糖尿病/甲减弱关联，证据不足。
- **飞蚊症**（dsh-floaters）· C 级 · 不接（外在主导） — 糖尿病视网膜病变可伴飞蚊；非糖尿病者多为玻璃体老化。
- **肩周炎**（dsh-frozen-shoulder）· B 级 · 可接（次要） · 激素拉扯 `t4-12 insulin+6` — 与甲状腺病、糖尿病强关联；2025 综述把它视为系统性免疫代谢病。
- **痛风**（dsh-gout）· A 级 · 可接（次要） · 激素拉扯 `insulin+15 cortisol+5` — 胰岛素抵抗降低肾尿酸排泄；急性期 ACTH/皮质醇轴参与抗炎。
- **灰指甲**（dsh-nail-fungus）· C 级 · 不接（外在主导） — 糖尿病与甲癣共病率升高。
- **甲沟炎**（dsh-paronychia）· C 级 · 不接（外在主导） — 糖尿病易继发感染；无特异激素。
- **足底筋膜炎**（dsh-plantar-fasciitis）· B 级 · 不接（外在主导） — 糖尿病队列中足底筋膜炎风险升高（1 型与 2 型均见）。
- **鼻窦炎**（dsh-sinusitis）· C 级 · 不接（外在主导） — 糖尿病（尤其控制差）与真菌性鼻窦炎相关。
- **睡眠呼吸暂停**（dsh-sleep-apnea）· A 级 · 可接（次要） · 激素拉扯 `testosterone-12 cortisol+10 insulin+10` — OSA 与睾酮下降、皮质醇升高、胰岛素抵抗互为因果。
- **口腔炎（复发性口疮）**（dsh-stomatitis）· B 级 · 不接（外在主导） — B12/铁/叶酸缺乏是常见可纠正因素；糖尿病易并发。
- **网球肘**（dsh-tennis-elbow）· D 级 · 不接（外在主导） — 肌腱劳损为主；糖尿病仅为弱易感背景。
- **耳鸣**（dsh-tinnitus）· B 级 · 可接（次要） · 激素拉扯 `t4-8` — 队列研究显示甲减及共病与耳鸣风险升高相关。
- **牙痛**（dsh-toothache）· B 级 · 不接（外在主导） — 糖尿病牙周炎风险升高；维 D 不足与牙周炎/CKD 相关。

### 骨钙（PTH / 维生素 D / 骨代谢）

- **耳石症**（dsh-bppv）· B 级 · 不接（外在主导） — 维生素 D 不足与 BPPV 复发相关，补维 D 降低复发。
- **颈椎病**（dsh-cervical）· C 级 · 不接（外在主导） — 维 D 与慢性肌骨痛相关，非颈椎病特异机制。
- **肾结石**（dsh-kidney-stone）· A 级 · 可接（次要） · 激素拉扯 `pth+8` — 原发性甲旁亢→高钙尿→结石；正钙血症型甲旁亢同样增加结石风险。
- **腰椎间盘突出**（dsh-lumbar-disc）· C 级 · 不接（外在主导） — 维 D 与椎间盘退变有动物/基因层面证据，临床因果未定。
- **牙痛**（dsh-toothache）· B 级 · 不接（外在主导） — 糖尿病牙周炎风险升高；维 D 不足与牙周炎/CKD 相关。

### 胃肠（胃泌素 / 胃动素 / 5-HT / VIP / GLP-1）

- **胃炎**（dsh-gastritis）· B 级 · 不接（外在主导） — 胃泌素在 H. pylori 相关胃炎/癌变中居中心；应激经 HPA 影响黏膜。
- **胃食管反流**（dsh-gerd）· B 级 · 不接（外在主导） — 孕激素/雌激素松弛下食管括约肌（妊娠期反流）；肥胖与药物亦是风险。
- **打嗝**（dsh-hiccup）· C 级 · 不接（外在主导） — 胃扩张、电解质紊乱、迷走/膈神经受刺激；无特异激素。
- **肠易激综合征**（dsh-ibs）· B 级 · 可接（次要） · 激素拉扯 `cortisol+10` — 脑-肠轴：CRH/HPA 与 5-HT、菌群代谢物共同影响 motility 与内脏敏感。
- **声带结节**（dsh-vocal-nodule）· C 级 · 不接（外在主导） — 甲减可致声嘶/声带黏液水肿；反流是常见共因。

### 松果体（褪黑素与昼夜节律）

- **失眠**（dsh-insomnia）· A 级 · 可接（次要） · 激素拉扯 `cortisol+12 melatonin-15` — 慢性失眠者 HPA 轴活性升高（皮质醇↑）；褪黑素节律延迟/幅度下降。
- **偏头痛**（dsh-migraine）· A 级 · 可接（次要） · 激素拉扯 `melatonin-10` — 雌激素波动（月经性偏头痛）；褪黑素用于预防；HPA 参与发作阈值。

### 肾上腺髓质（肾上腺素 / 去甲肾上腺素）

- **晕动症**（dsh-motion-sickness）· D 级 · 不接（外在主导） — 前庭-自主神经反射；无特异内分泌轴，文献仅作机制背景。
- **体位性低血压**（dsh-orthostatic）· B 级 · 可接（次要） · 激素拉扯 `cortisol-8 epinephrine-10` — 肾上腺皮质功能不全（醛固酮/皮质醇不足）、糖尿病自主神经、甲减均可致。

### 免疫（胸腺素与免疫-内分泌交互）

- **口角炎**（dsh-angular-cheilitis）· C 级 · 不接（外在主导） — 主因铁/B 族维生素缺乏；糖尿病高糖环境易继发感染。
- **冻疮**（dsh-chilblain）· D 级 · 不接（外在主导） — 未找到直接内分泌证据；按寒冷-血管机制处理。
- **咽炎**（dsh-pharyngitis）· C 级 · 不接（外在主导） — 以感染/反流/过敏为主，内分泌仅为易感背景。
- **鼻炎**（dsh-rhinitis）· C 级 · 不接（外在主导） — 过敏/血管运动性为主；性激素与甲状腺关联弱。
- **鼻窦炎**（dsh-sinusitis）· C 级 · 不接（外在主导） — 糖尿病（尤其控制差）与真菌性鼻窦炎相关。
- **口腔炎（复发性口疮）**（dsh-stomatitis）· B 级 · 不接（外在主导） — B12/铁/叶酸缺乏是常见可纠正因素；糖尿病易并发。

## 二、逐病表

| 病 | slug | 轴 | 激素拉扯 | 等级 | 接不接 | PMID |
|---|---|---|---|---|---|---|
| 贫血 | `dsh-anemia` | HPT / HPG | `t4-12 testosterone-8` | B | 可接（次要） | 10518398, 35414435 |
| 口角炎 | `dsh-angular-cheilitis` | 免疫 | `—` | C | 不接（外在主导） | 16978405 |
| 脚气（足癣） | `dsh-athlete-foot` | 胰岛 | `—` | C | 不接（外在主导） | 33891512 |
| 耳石症 | `dsh-bppv` | 骨钙 | `—` | B | 不接（外在主导） | 38474817, 35878631 |
| 腕管综合征 | `dsh-carpal-tunnel` | HPT / HPG | `t4-12` | B | 可接（次要） | 38697747 |
| 颈椎病 | `dsh-cervical` | 骨钙 | `—` | C | 不接（外在主导） | 38734042 |
| 冻疮 | `dsh-chilblain` | 免疫 | `—` | D | 不接（外在主导） | — |
| 便秘 | `dsh-constipation` | HPT | `t4-15` | B | 可接（次要） | 20351569 |
| 膀胱炎 | `dsh-cystitis` | HPG | `—` | B | 可接（次要） | 31232721 |
| 腱鞘炎 | `dsh-de-quervain` | 胰岛 | `—` | C | 不接（外在主导） | — |
| 干眼 | `dsh-dry-eye` | HPG / HPT | `testosterone-8` | B | 可接（次要） | 24689906, 36114138 |
| 湿疹 | `dsh-eczema` | HPA | `cortisol+8` | B | 可接（次要） | 32276734 |
| 扁平足 | `dsh-flat-foot` | — | `—` | D | 不接（外在主导） | — |
| 飞蚊症 | `dsh-floaters` | 胰岛 | `—` | C | 不接（外在主导） | — |
| 肩周炎 | `dsh-frozen-shoulder` | HPT / 胰岛 | `t4-12 insulin+6` | B | 可接（次要） | 41156183, 30811157 |
| 胃炎 | `dsh-gastritis` | 胃肠 / HPA | `—` | B | 不接（外在主导） | 40411354 |
| 胃食管反流 | `dsh-gerd` | HPG / 胃肠 | `—` | B | 不接（外在主导） | 8257464, 29199166 |
| 痛风 | `dsh-gout` | 胰岛 / HPA | `insulin+15 cortisol+5` | A | 可接（次要） | 39191722, 35646298 |
| 打嗝 | `dsh-hiccup` | 胃肠 | `—` | C | 不接（外在主导） | — |
| 甲亢 | `dsh-hyperthyroid` | HPT | `t4+20 cortisol+6` | A | 接（内分泌本体） | 34504473 |
| 肠易激综合征 | `dsh-ibs` | HPA / 胃肠 | `cortisol+10` | B | 可接（次要） | 33493503 |
| 失眠 | `dsh-insomnia` | HPA / 松果体 | `cortisol+12 melatonin-15` | A | 可接（次要） | 35091194 |
| 肾结石 | `dsh-kidney-stone` | 骨钙 | `pth+8` | A | 可接（次要） | 25911000, 36382756 |
| 腰椎间盘突出 | `dsh-lumbar-disc` | 骨钙 | `—` | C | 不接（外在主导） | 38225869 |
| 偏头痛 | `dsh-migraine` | HPG / 松果体 / HPA | `melatonin-10` | A | 可接（次要） | 40265504, 35456034, 30653130 |
| 晕动症 | `dsh-motion-sickness` | 肾上腺髓质 | `—` | D | 不接（外在主导） | 10097881 |
| 灰指甲 | `dsh-nail-fungus` | 胰岛 | `—` | C | 不接（外在主导） | 33891512 |
| 体位性低血压 | `dsh-orthostatic` | HPA / 肾上腺髓质 / HPT | `cortisol-8 epinephrine-10` | B | 可接（次要） | 6720230, 30190008 |
| 甲沟炎 | `dsh-paronychia` | 胰岛 | `—` | C | 不接（外在主导） | — |
| 咽炎 | `dsh-pharyngitis` | 免疫 | `—` | C | 不接（外在主导） | — |
| 足底筋膜炎 | `dsh-plantar-fasciitis` | 胰岛 | `—` | B | 不接（外在主导） | 31279734 |
| 鼻炎 | `dsh-rhinitis` | 免疫 | `—` | C | 不接（外在主导） | — |
| 鼻窦炎 | `dsh-sinusitis` | 胰岛 / 免疫 | `—` | C | 不接（外在主导） | — |
| 睡眠呼吸暂停 | `dsh-sleep-apnea` | HPG / HPA / 胰岛 | `testosterone-12 cortisol+10 insulin+10` | A | 可接（次要） | 36152143 |
| 口腔炎（复发性口疮） | `dsh-stomatitis` | 免疫 / 胰岛 | `—` | B | 不接（外在主导） | 33103958 |
| 网球肘 | `dsh-tennis-elbow` | 胰岛 | `—` | D | 不接（外在主导） | — |
| 耳鸣 | `dsh-tinnitus` | HPT / 胰岛 | `t4-8` | B | 可接（次要） | 35233053 |
| 牙痛 | `dsh-toothache` | 胰岛 / 骨钙 | `—` | B | 不接（外在主导） | 32385881, 38541146 |
| 荨麻疹 | `dsh-urticaria` | HPT / HPA | `cortisol+8` | A | 可接（次要） | 28407273, 40075855 |
| 声带结节 | `dsh-vocal-nodule` | HPT / 胃肠 | `—` | C | 不接（外在主导） | 35488756 |

## 三、暂不接（外在因素主导）

- **口角炎**（dsh-angular-cheilitis）：主因 营养/感染。主因铁/B 族维生素缺乏；糖尿病高糖环境易继发感染。
- **脚气（足癣）**（dsh-athlete-foot）：主因 真菌感染。糖尿病与足癣/甲癣共病率升高。
- **耳石症**（dsh-bppv）：主因 耳石脱落。维生素 D 不足与 BPPV 复发相关，补维 D 降低复发。
- **颈椎病**（dsh-cervical）：主因 姿势/退变。维 D 与慢性肌骨痛相关，非颈椎病特异机制。
- **冻疮**（dsh-chilblain）：主因 寒冷刺激。未找到直接内分泌证据；按寒冷-血管机制处理。
- **腱鞘炎**（dsh-de-quervain）：主因 重复劳损。与糖尿病/甲减弱关联，证据不足。
- **扁平足**（dsh-flat-foot）：主因 足弓结构。结构性问题，无直接内分泌机制。
- **飞蚊症**（dsh-floaters）：主因 玻璃体老化。糖尿病视网膜病变可伴飞蚊；非糖尿病者多为玻璃体老化。
- **胃炎**（dsh-gastritis）：主因 H. pylori 主导。胃泌素在 H. pylori 相关胃炎/癌变中居中心；应激经 HPA 影响黏膜。
- **胃食管反流**（dsh-gerd）：主因 饮食/肥胖/括约肌。孕激素/雌激素松弛下食管括约肌（妊娠期反流）；肥胖与药物亦是风险。
- **打嗝**（dsh-hiccup）：主因 膈肌刺激。胃扩张、电解质紊乱、迷走/膈神经受刺激；无特异激素。
- **腰椎间盘突出**（dsh-lumbar-disc）：主因 姿势/退变。维 D 与椎间盘退变有动物/基因层面证据，临床因果未定。
- **晕动症**（dsh-motion-sickness）：主因 前庭运动刺激。前庭-自主神经反射；无特异内分泌轴，文献仅作机制背景。
- **灰指甲**（dsh-nail-fungus）：主因 真菌感染。糖尿病与甲癣共病率升高。
- **甲沟炎**（dsh-paronychia）：主因 细菌/嵌甲。糖尿病易继发感染；无特异激素。
- **咽炎**（dsh-pharyngitis）：主因 感染。以感染/反流/过敏为主，内分泌仅为易感背景。
- **足底筋膜炎**（dsh-plantar-fasciitis）：主因 负重/鞋。糖尿病队列中足底筋膜炎风险升高（1 型与 2 型均见）。
- **鼻炎**（dsh-rhinitis）：主因 过敏原/感染。过敏/血管运动性为主；性激素与甲状腺关联弱。
- **鼻窦炎**（dsh-sinusitis）：主因 感染。糖尿病（尤其控制差）与真菌性鼻窦炎相关。
- **口腔炎（复发性口疮）**（dsh-stomatitis）：主因 局部/免疫/营养。B12/铁/叶酸缺乏是常见可纠正因素；糖尿病易并发。
- **网球肘**（dsh-tennis-elbow）：主因 重复劳损。肌腱劳损为主；糖尿病仅为弱易感背景。
- **牙痛**（dsh-toothache）：主因 龋齿/牙髓。糖尿病牙周炎风险升高；维 D 不足与牙周炎/CKD 相关。
- **声带结节**（dsh-vocal-nodule）：主因 用声过度。甲减可致声嘶/声带黏液水肿；反流是常见共因。

这 23 个不接进内分泌插件；插件里只走原有症状逻辑。以后要接，先把主因从外在因素改成内分泌，或者面板里补上对应的轴（比如胃泌素、组胺、5-HT）。

## 四、未找到直接证据（D 级）

- **冻疮**（dsh-chilblain）：未找到直接内分泌证据；按寒冷-血管机制处理。
- **扁平足**（dsh-flat-foot）：结构性问题，无直接内分泌机制。
- **晕动症**（dsh-motion-sickness）：前庭-自主神经反射；无特异内分泌轴，文献仅作机制背景。
- **网球肘**（dsh-tennis-elbow）：肌腱劳损为主；糖尿病仅为弱易感背景。

这 4 个没有硬编激素拉扯。

## 五、怎么接进插件

只对 `core` / `secondary` 生效。现有 12 激素面板是简化模型（没有 TSH、醛固酮、雌激素、胃泌素、5-HT），所以每个病只映射到面板里最近的 1–2 个激素，作为慢变量拉扯；病本身的状态机不变。示例：

```js
// 插件 data.js 里加一段（示意，未安装）
hormones: { t4: -12, testosterone: -8 },   // 贫血（secondary）
hormones: { cortisol: 12, melatonin: -15 }, // 失眠（secondary）
hormones: { insulin: 15, cortisol: 5 },     // 痛风（secondary）
```

规则：

1. 只有 core/secondary 且 A/B 级带 `hormones`；C 级默认不带，只在说明里写机制；D 级不带；external 一律不接。
2. 每条每天最多把激素推 ±2，避免一个病把面板拉满；多个病叠加时按最大绝对值取，不求和。
3. 激素只改语气/风格（接 `dsh-fatfish-endocrine` 的 C 档注入），不参与拒绝、权限、不可逆动作的判定。
4. 病痊愈后按 `tau` 自然回落，不瞬间归零。

## 六、文献列表

- PMID 10097881 · Vestibular autonomic regulation (including motion sickness and the mechanism of vomiting) · *Current Opinion in Neurology* · 1999
- PMID 10518398 · Anemia in hypothyroidism · *Medicinski pregled* · 1999
- PMID 16978405 · Plummer-Vinson syndrome · *Orphanet Journal of Rare Diseases* · 2006
- PMID 20351569 · The thyroid and the gut · *Journal of Clinical Gastroenterology* · 2010
- PMID 24689906 · Sex hormones and the dry eye · *Clinical & Experimental Optometry* · 2014
- PMID 25911000 · Primary hyperparathyroidism and nephrolithiasis · *Annales d'Endocrinologie* · 2015
- PMID 28407273 · Comorbidity of chronic spontaneous urticaria and autoimmune thyroid diseases: A systematic review · *Allergy* · 2017
- PMID 29199166 · Which drugs are risk factors for the development of gastroesophageal reflux disease? · *Turkish Journal of Gastroenterology* · 2017
- PMID 30190008 · Orthostatic Hypotension: JACC State-of-the-Art Review · *Journal of the American College of Cardiology* · 2018
- PMID 30653130 · Therapeutic role of melatonin in migraine prophylaxis: A systematic review · *Medicine* · 2019
- PMID 30811157 · Adhesive Capsulitis: Diagnosis and Management · *American Family Physician* · 2019
- PMID 31232721 · Vaginal Estrogen for the Prevention of Recurrent Urinary Tract Infection in Postmenopausal Women: A Randomized Clinical Trial · *Female Pelvic Medicine & Reconstructive Surgery* · 2021
- PMID 31279734 · Plantar fasciitis in patients with type 1 and type 2 diabetes: A contemporary cohort study · *Journal of Diabetes and its Complications* · 2019
- PMID 32276734 · Stress-induced Interaction of Skin Immune Cells, Hormones, and Neurotransmitters · *Clinical Therapeutics* · 2020
- PMID 32385881 · Diabetes as a potential risk for periodontitis: association studies · *Periodontology 2000* · 2020
- PMID 33103958 · Role of vitamin B12 in treating recurrent aphthous stomatitis: A review · *International Journal for Vitamin and Nutrition Research* · 2022
- PMID 33493503 · The Microbiota-Gut-Brain Axis: From Motility to Mood · *Gastroenterology* · 2021
- PMID 33891512 · Onychomycosis and Tinea Pedis in the Feet of Patients With Diabetes · *International Journal of Lower Extremity Wounds* · 2023
- PMID 34504473 · Thyroid Dysfunction and Sleep Disorders · *Frontiers in Endocrinology* · 2021
- PMID 35091194 · HPA axis activity in patients with chronic insomnia: A systematic review and meta-analysis of case-control studies · *Sleep Medicine Reviews* · 2022
- PMID 35233053 · Hypothyroidism and related comorbidities on the risks of developing tinnitus · *Scientific Reports* · 2022
- PMID 35414435 · Haematological actions of androgens · *Best Practice & Research Clinical Endocrinology & Metabolism* · 2022
- PMID 35456034 · Role of Estrogens in Menstrual Migraine · *Cells* · 2022
- PMID 35488756 · Optimization of an integrated approach to voice correction for endocrinopathies (analytical review) · *Problemy Endokrinologii* · 2022
- PMID 35646298 · Natural Adrenocorticotropic Hormone (ACTH) Relieves Acute Inflammation in Gout Patients by Changing the Function of Macrophages · *Journal of Healthcare Engineering* · 2022
- PMID 35878631 · Vitamin D Supplementation for Benign Paroxysmal Positional Vertigo: A Systematic Review · *Otology & Neurotology* · 2022
- PMID 36114138 · Analysis of diagnostic tests in patients with dry eye and hypothyroidism: an observational study · *Archivos de la Sociedad Espanola de Oftalmologia* · 2023
- PMID 36152143 · Sleep, testosterone and cortisol balance, and ageing men · *Reviews in Endocrine & Metabolic Disorders* · 2022
- PMID 36382756 · Normocalcemic primary hyperparathyroidism · *Archives of Endocrinology and Metabolism* · 2022
- PMID 38225869 · Vitamin D delays intervertebral disc degeneration and improves bone quality in ovariectomized rats · *Journal of Orthopaedic Research* · 2024
- PMID 38474817 · Vitamin D Supplementation and Recurrence of Benign Paroxysmal Positional Vertigo · *Nutrients* · 2024
- PMID 38541146 · Vitamin D Deficiency, Chronic Kidney Disease and Periodontitis · *Medicina (Kaunas)* · 2024
- PMID 38697747 · Carpal tunnel syndrome · *Handbook of Clinical Neurology* · 2024
- PMID 38734042 · Serum Vitamin D and Chronic Musculoskeletal Pain: A Cross-Sectional Study of 349,221 Adults in the UK · *The Journal of Pain* · 2024
- PMID 39191722 · Hyperuricemia and its related diseases: mechanisms and advances in therapy · *Signal Transduction and Targeted Therapy* · 2024
- PMID 40075855 · Autoimmune Thyroid Diseases in Chronic Spontaneous Urticaria: The Role of Hormones, Anti-Thyroid Antibodies, and Ultrasound · *Diagnostics (Basel)* · 2025
- PMID 40265504 · Migraine in women: a review · *Current Opinion in Neurology* · 2025
- PMID 40411354 · The central role of gastrin in Helicobacter pylori gastric carcinogenesis · *Scandinavian Journal of Gastroenterology* · 2025
- PMID 41156183 · Frozen Shoulder as a Systemic Immunometabolic Disorder: The Roles of Estrogen, Thyroid Dysfunction, Endothelial Health, Lifestyle, and Clinical Implications · *Journal of Clinical Medicine* · 2025
- PMID 6720230 · Orthostatic hypotension associated with hypothyroidism · *Acta Clinica Belgica* · 1984
- PMID 8257464 · Gastrointestinal motility disorders during pregnancy · *Annals of Internal Medicine* · 1993

## 七、怎么复核

```bash
node build-map.mjs      # 从 JSON 重新生成本文件
DISEASE_SRC=<单病插件目录> node verify-map.mjs
```

校验：slug 唯一、等级合法、fit 合法、A/B 必有 PMID、PMID 都在 references、references 无 unused、hormones 键都是 12 激素之一、值域 ±30；设了 `DISEASE_SRC` 时再核对与源目录一一覆盖。
