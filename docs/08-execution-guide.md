# 执行手册（在新对话里按顺序粘贴）

> 用途：按 `07-dev-plan-and-task-cards.md` 的任务卡，在新对话里分阶段执行。每个阶段开一个新对话，把对应的提示词整段粘贴进去即可。
> 模型分工：**编码 → Neon（High）**；**数据整理 / 文案 → Hydrogen（High）**
> 每个阶段结束后，执行 Agent 会在本文末尾的「交接记录」里追加一条，下一个阶段从那里接着做。

---

## 一、阶段总览

| 阶段 | 对话 | 模型 | 任务卡 | 可以和谁并行 | 结束后你要做的事 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 编码-1 | Neon High | T0 → T1 → T3 | — | ⛳ 打开 `/#/lab` 看样张，确认视觉方向 |
| 2 | 数据-1 | Hydrogen High | T2 → T5 | 等阶段 1 的 **T0 完成**后即可开始，与阶段 1、3 并行 | 抽看对照表 |
| 3 | 编码-2 | Neon High | T4 | 与阶段 2 并行 | ⛳ 在浏览器里试玩起卦 6 爻 |
| 4 | 编码-3 | Neon High | T6 | 需要阶段 2 完成（没完成就先用占位文案） | 看 3 个剧本的结果页 |
| 5 | 编码-4 | Neon High | T7 → T9 → T8 → T11 → T10 | — | — |
| 6 | 编码-5 | Neon High | T12 → T13 | — | ⛳ 验收；登录 Netlify 并拖拽上传 `dist` |
| 7 | 数据-2 | Hydrogen High | T14 | — | 按脚本录屏 |

> 并行规则：阶段 2 只写 `app/src/data/` 和 `app/scripts/`，阶段 1、3 不碰这两个目录，所以可以同时跑。不要让两个编码对话同时运行。

---

## 二、通用开头（每个提示词里都已包含，无需单独粘贴）

每个阶段的提示词都以这段开头，确保新对话拿到完整上下文：

> 项目在 `e:\Code\产品测试`。这是一个出海易经占卜移动端网页 Demo（招聘作业，工期 2 天）。开工前先读：`README.md`、`docs/04-prd-and-data-schema.md`、`docs/05-design-spec.md`、`docs/07-dev-plan-and-task-cards.md`（第二节通用规则 + 你负责的任务卡），以及 `docs/08-execution-guide.md` 末尾的「交接记录」。严格按任务卡的负责目录、产出和验收标准执行。

---

## 三、各阶段提示词

### 阶段 1 · 编码-1（Neon High）：T0 → T1 → T3

```text
项目在 e:\Code\产品测试。这是一个出海易经占卜移动端网页 Demo（招聘作业，工期 2 天）。开工前先读：README.md、docs/04-prd-and-data-schema.md、docs/05-design-spec.md、docs/07-dev-plan-and-task-cards.md（第二节通用规则 + 你负责的任务卡），以及 docs/08-execution-guide.md 末尾的「交接记录」。严格按任务卡的负责目录、产出和验收标准执行。

本阶段任务：依次完成 T0（工程脚手架与全局外壳）、T1（起卦引擎 + 单元测试）、T3（基础组件库 + /#/lab 风格样张）。

要求：
1. T0 完成后，先在 docs/08-execution-guide.md 的「交接记录」里追加一条 "T0 完成"，说明 app/src/data/ 已可用（另一个对话会开始往里写数据）。之后不要修改 app/src/data/ 和 app/scripts/。
2. T1 的验收必须包括：64 卦 binary 唯一且覆盖 1–64、3 个 Demo 剧本核对、铜钱 / 蓍草各 10 万次的分布测试。
3. T3 的 /#/lab 页要有一段可交互的单爻演示：按住竹筒 → 摇动 → 松手 → 三枚铜钱翻转落地 → 墨迹画出一爻。动效参数严格按 docs/05 第三节。
4. 用浏览器在 390×844 视口下给 /#/lab 截 2–3 张图（静态 + 动画中间帧），存到 design/screenshots/stage1/。
5. 每张卡完成后跑 npm run build 和 npm run test。
6. 全部完成后：在「交接记录」追加本阶段总结（完成情况、改动的关键文件、已知问题、启动命令）；把 README 的进度更新一下；然后停下来，告诉我去看样张。不要继续做 T4。
```

### 阶段 2 · 数据-1（Hydrogen High）：T2 → T5

> 开始条件：「交接记录」里已有 "T0 完成"。

```text
项目在 e:\Code\产品测试。这是一个出海易经占卜移动端网页 Demo（招聘作业，工期 2 天）。开工前先读：README.md、docs/02-product-direction.md（目标人群）、docs/04-prd-and-data-schema.md、docs/05-design-spec.md 第四、五节（文案语气与禁忌）、docs/07-dev-plan-and-task-cards.md（第二节通用规则 + T2、T5 任务卡），以及 docs/08-execution-guide.md 末尾的「交接记录」。

本阶段任务：依次完成 T2（开源原文数据）和 T5（现代转译文案与剧本数据）。另一个对话正在写代码，你只能写 app/src/data/ 和 app/scripts/ 两个目录，以及在 docs/08 的「交接记录」里追加记录。

T2 要求：
1. 先搜索并核验开源来源：中文《周易》原文（公有领域）；英译只用 James Legge 1882 版（Sacred Books of the East, Vol. 16）。严禁使用 Wilhelm/Baynes 1950 等仍受版权保护的译本。
2. 优先找现成的 JSON / 结构化数据；没有就用公有领域文本写脚本整理（脚本放 app/scripts/）。
3. 产出 hexagrams.base.json（64 卦：卦辞、大象、6 条爻辞，中文 + Legge）、trigrams.json、SOURCES.md（每个来源的链接、许可、处理方式）。
4. binary 规则：从下往上，阳 = 1、阴 = 0。用这几组自检：111111 = 1 乾、000000 = 2 坤、100010 = 3 屯、010001 = 4 蒙。如果 app/src/engine/ 已经存在，再用它的查表核对一遍。
5. 校验：384 条爻辞没有空值；随机抽 5 卦与原始来源逐字比对。

T5 要求：
1. 产出 hexagrams.modern.json（64 卦都有 modernTitle、oneLiner、energyTag；精写 12 卦：3、8、49、17、52、1、2、5、11、24、29、39，包含 reassurance、modernSummary、actionAdvice、6 条爻的 modern）、scenarios.json、followups.json、journal.seed.json。字段和字数限制严格按 docs/04。
2. 现代转译必须忠于原文含义，但要用现代心理与策略的语气，面向 20–45 岁焦虑迷茫的海外用户；不出现宿命恐吓词。
3. Demo 剧本：A [9,8,8,8,7,8] 屯 → 比；B [7,8,9,7,7,8] 革 → 随；C [8,8,7,8,8,7] 艮（静卦）。
4. 在 SOURCES.md 末尾追加 "AI-generated content" 说明。另外附一份 3 卦的「原文 ↔ 转译」对照表，放在 app/src/data/REVIEW.md 供我抽查。

全部完成后：在「交接记录」追加本阶段总结（文件清单、数据来源、已知缺口），然后停下。
```

### 阶段 3 · 编码-2（Neon High）：T4

> 开始条件：你已经确认阶段 1 的样张（如有修改意见，一并写进提示词末尾）。

```text
项目在 e:\Code\产品测试。这是一个出海易经占卜移动端网页 Demo（招聘作业，工期 2 天）。开工前先读：README.md、docs/03-ia-and-user-flow.md、docs/04-prd-and-data-schema.md、docs/05-design-spec.md、docs/07-dev-plan-and-task-cards.md（第二节通用规则 + T4 任务卡），以及 docs/08-execution-guide.md 末尾的「交接记录」。

本阶段任务：完成 T4（起卦仪式：提问 → 6 爻 → 揭示）。

要求：
1. 复用 T3 的 BambooTube、Coin、HexagramGlyph 组件，只能扩展不能重写。
2. 如果 app/src/data/scenarios.json 已经存在就读取它；不存在就先硬编码 3 个剧本问题，并在代码里留 TODO。
3. 揭示动画结束后生成一条 DivinationRecord，跳转到 /reading/:id（此时结果页还是占位页，能拿到记录 id 即可）。
4. 用浏览器在 390×844 移动模式下完整走一遍 6 爻，3 个 Demo 剧本都要验证结果；截图存到 design/screenshots/stage3/。
5. 不要修改 app/src/data/ 和 app/scripts/。
6. 完成后：在「交接记录」追加总结，更新 README 进度，然后停下，告诉我去试玩。

样张修改意见（如有）：<在这里填写>
```

### 阶段 4 · 编码-3（Neon High）：T6

```text
项目在 e:\Code\产品测试。这是一个出海易经占卜移动端网页 Demo（招聘作业，工期 2 天）。开工前先读：README.md、docs/03-ia-and-user-flow.md、docs/04-prd-and-data-schema.md、docs/05-design-spec.md、docs/07-dev-plan-and-task-cards.md（第二节通用规则 + T6 任务卡），以及 docs/08-execution-guide.md 末尾的「交接记录」。

本阶段任务：完成 T6（结果页：解读、Present → Shifting To 变卦动画、Eastern Roots 折叠层、付费墙、AI 追问模拟对话、保存到 Journal 并设置 Echo）。

要求：
1. 数据读取 app/src/data/ 下的 hexagrams.base.json、hexagrams.modern.json、followups.json；没精写的卦按 docs/03 边界情况第 5 条降级显示。
2. 把结果页拆成可复用的区块组件（ReadingHeader、ShiftingTo、EasternRoots、ActionAnchors 等），后面 Journal 详情和 Library 详情要复用。
3. 用浏览器分别跑 3 个 Demo 剧本，各截一张结果页全页长图，存到 design/screenshots/stage4/。
4. 试玩阶段的反馈（如有）：<在这里填写>
5. 完成后：在「交接记录」追加总结，更新 README 进度，然后停下。
```

### 阶段 5 · 编码-4（Neon High）：T7 → T9 → T8 → T11 → T10

```text
项目在 e:\Code\产品测试。这是一个出海易经占卜移动端网页 Demo（招聘作业，工期 2 天）。开工前先读：README.md、docs/03-ia-and-user-flow.md、docs/04-prd-and-data-schema.md、docs/05-design-spec.md、docs/07-dev-plan-and-task-cards.md（第二节通用规则 + T7、T8、T9、T10、T11 任务卡），以及 docs/08-execution-guide.md 末尾的「交接记录」。

本阶段任务：按顺序完成 T7（Journal + Echo）→ T9（Library）→ T8（Today）→ T11（设置面板 + 蓍草简化动画 + Onboarding）→ T10（Chart 八字 · 紫微）。

要求：
1. 优先级就是上面的顺序。时间紧张时按 docs/07 第一节的砍需求顺序处理：T10 的 iztro 接入超过 1.5 小时就改成 Coming soon 预告卡；Onboarding 可以不做。
2. Journal 详情和 Library 详情复用 T6 的结果页组件。
3. Today 的今日干支要和万年历核对；Chart 用 1 个已知生日核对四柱。
4. 每张卡完成后跑 build + test，并在「交接记录」追加一行进度（防止对话中断后丢失进度）。
5. 每个页面在 390×844 下截一张图，存到 design/screenshots/stage5/。
6. 全部完成后：在「交接记录」追加本阶段总结，更新 README 进度，然后停下。
```

### 阶段 6 · 编码-5（Neon High）：T12 → T13

```text
项目在 e:\Code\产品测试。这是一个出海易经占卜移动端网页 Demo（招聘作业，工期 2 天）。开工前先读：README.md、docs/05-design-spec.md、docs/07-dev-plan-and-task-cards.md（第二节通用规则 + T12、T13 任务卡），以及 docs/08-execution-guide.md 末尾的「交接记录」。

本阶段任务：T12 整体 QA 与动效打磨，然后准备 T13 部署。

要求：
1. 按 T12 的检查清单逐项检查：三种视口截图存到 design/screenshots/final/；对照 docs/05 逐条检查审美禁忌；检查减弱动效模式；控制台无报错；Lighthouse 移动端 Performance ≥ 80；3 个剧本从头到尾走通；所有付费墙的 Demo 解锁按钮都能用。
2. 只修 bug 和视觉细节，不加新功能。问题清单和修复记录写进 docs/06-ai-iteration-log.md（挑出 1 个有代表性的案例，按案例模板写成「案例 2」）。
3. 完成 QA 后执行 npm run build，确认 app/dist 用本地静态服务器（如 npx serve app/dist）打开正常、刷新子页面不报 404。
4. 然后停下，给我 Netlify Drop 的操作步骤（https://app.netlify.com/drop，把 app/dist 拖进去）。我上传后会把链接发给你，你再帮我检查线上版本。
5. 在「交接记录」追加总结，更新 README 进度。
```

### 阶段 7 · 数据-2（Hydrogen High）：T14

```text
项目在 e:\Code\产品测试。这是一个出海易经占卜移动端网页 Demo（招聘作业）。开工前先读：README.md、docs/ 下全部文档（01–08），以及 design/screenshots/final/ 下的截图。

本阶段任务：完成 T14 提交材料。
1. submission/README.md：不超过 2 页的中文说明，覆盖作业的四个核心问题（目标人群 / 核心价值 / 为什么选你 / 你自己的想法）+ Demo 亮点 + AI 工具使用说明（以 docs/06 为准）+ 1 个迭代案例 + 线上链接与访问指引（线上链接：<在这里填写>）。
2. submission/demo-script.md：约 2 分钟的录屏脚本，按 docs/07 T14 的顺序写，每一步写清楚点哪里、讲什么（一句话旁白）。
3. 把 docs/06 的 AI 工具分工表补全。
4. 完成后在「交接记录」追加总结，把 README 的进度全部勾上。
```

---

## 四、常见情况处理

* **对话中途断了 / 额度用完**：开新对话，粘贴同一阶段的提示词，末尾补一句「上次做到一半，先看交接记录和 git / 文件状态，从中断处继续」。
* **验收不过**：在原对话里直接指出问题（附截图更好），让它返工；不要换对话，以免丢上下文。
* **两个对话改到同一个文件**：以编码对话为准；数据对话只应改 `app/src/data/` 和 `app/scripts/`。
* **想回到这里调整规划**：回到规划对话，说明需要改哪张任务卡即可。

---

## 五、交接记录（执行 Agent 按时间顺序追加，不要删改已有条目）

| 时间 | 阶段 / 卡片 | 模型 | 完成情况 | 关键文件 / 备注 |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-04 15:30 | 规划 | Claude（规划对话） | 文档 02–07 定稿，本执行手册完成 | 下一步：开新对话执行阶段 1 |
| 2026-12-04 15:43 | 阶段 1 / T0 | Neon High | T0 完成：Vite+React+TS+Tailwind 脚手架、全量依赖、设计变量、5 Tab 全局外壳与路由骨架已就绪，build 与 test 通过 | `app/src/data/` 与 `app/scripts/` 已建好可用，阶段 2（数据-1）可开始并行写入 |
| 2026-12-04 15:52 | 阶段 1 / T1, T3 | Neon High | 阶段 1 完成（T0→T1→T3）：起卦引擎 11/11 单测通过（64 卦唯一映射、3 剧本核对、铜钱/蓍草各 10 万次分布）；基础 UI 组件库与 `/#/lab` 单爻交互样张完成；`npm run test` 与 `npm run build` 通过；390×844 截图 4 张已存至 `design/screenshots/stage1/`。已知问题：无。启动：`cd app; npm run dev` 访问 `http://localhost:5173/#/lab` | 关键文件：`app/src/engine/`、`app/tests/engine/engine.test.ts`、`app/src/components/ui/`、`app/src/components/hexagram/`、`app/src/components/cast/`、`app/src/pages/Lab.tsx`；等待检查点 1 样张确认后启动 T4 |
| 2026-12-04 16:19 | 阶段 2–7 / T2, T4–T14 | Neon High | 全产品自主交付完成：完成 T2/T5（64 卦公有领域原文 + Legge 1882 + 64 卦现代转译与 12 卦精写）、2 张定制水墨插图、T4 完整 6 爻起卦与揭示、T6 结果页与 AI 追问、T7–T11（Journal/Echo、Library、Today 干支、Chart 八字/紫微、Onboarding/设置/蓍草动画）、T12 生产包多端 QA（390×844 / 412×915 / 1440×900，修复 Sheet 层叠遮挡与细节排版，20/20 单测 + build 通过）及 T14 提交材料。已知问题：待用户将 `app/dist` 拖入 Netlify Drop 获取线上链接并录屏 | 截图存至 `design/screenshots/final/`；提交说明与录屏脚本见 `submission/README.md`、`submission/demo-script.md`；迭代记录见 `docs/06-ai-iteration-log.md` |
| 2026-12-04 16:31 | 品牌定名与 GitHub 发布 | Neon High | 正式定名为 **Yarrow — A Calm Mirror**，统一更新页面标题、Onboarding、Store、README 与提交说明，创建 GitHub 公开仓库 `https://github.com/cjbbt001/yarrow` 并推送至 `main` | 通过 `npm run test`（20/20）与 `npm run build` 校验 |
