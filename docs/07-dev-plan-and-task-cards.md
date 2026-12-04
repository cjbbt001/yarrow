# 开发计划与任务卡（Dev Plan & Task Cards）

> 状态：待确认（确认后由协调 Agent 按卡片派发给执行 Agent）
> 工期：约 2 天 · 输入文档：`02` 方向 / `03` IA / `04` PRD 与数据结构 / `05` 视觉与动效
> 分工：协调 Agent 只负责派发、审核和更新文档，不写业务代码；编码和数据卡交给执行 Agent。

---

## 一、总体排期与依赖

```mermaid
flowchart LR
    T0["T0 工程脚手架"] --> T1["T1 起卦引擎"]
    T0 --> T2["T2 开源原文数据"]
    T0 --> T3["T3 组件库 + 风格样张"]
    T3 --> CP1{"⛳ 检查点 1：看样张"}
    CP1 --> T4["T4 起卦仪式"]
    T1 --> T4
    T1 --> T5["T5 现代转译与剧本"]
    T2 --> T5
    T4 --> CP2{"⛳ 检查点 2：起卦可玩"}
    CP2 --> T6["T6 结果页"]
    T5 --> T6
    T6 --> T7["T7 Journal"]
    T6 --> T9["T9 Library"]
    T3 --> T8["T8 Today"]
    T3 --> T10["T10 Chart"]
    T4 --> T11["T11 设置 / 蓍草 / Onboarding"]
    T7 --> T12["T12 QA 与打磨"]
    T8 --> T12
    T9 --> T12
    T10 --> T12
    T11 --> T12
    T12 --> CP3{"⛳ 检查点 3：上线验收"}
    CP3 --> T13["T13 部署"]
    T13 --> T14["T14 提交材料"]
```

| 时段 | 任务（`∥` 表示并行） | 结束时的检查点 |
| :--- | :--- | :--- |
| Day 1 上午 | T0 → T1 ∥ T2 ∥ T3 | ⛳ 1：你看样张截图，确认视觉方向 |
| Day 1 下午 | T4 ∥ T5 | ⛳ 2：你在浏览器里试玩起卦全流程 |
| Day 1 晚 – Day 2 上午 | T6 → T7 ∥ T8 ∥ T9 ∥ T10 ∥ T11 | — |
| Day 2 下午 | T12 → T13 → T14 | ⛳ 3：你验收线上链接，然后录屏 |

**砍需求的顺序**（时间不够时从上往下砍）：T10 降为预告卡 → T11 Onboarding 不做 → T9 只做网格不做上下卦查询 → T7 周期复盘报告只放静态卡。**T4、T6 不砍。**

---

## 二、所有执行 Agent 的通用规则

1. 开工前先读 `docs/04-prd-and-data-schema.md` 和 `docs/05-design-spec.md`，再读本卡片。
2. **目录归属**：只改卡片里“负责目录”下的文件。需要改别人的目录时，在汇报里说明，不要直接改。
3. **依赖**：T0 一次性装好所有依赖，后续卡片**不改 `package.json`**；确实需要新包时，在汇报里说明。
4. **路由**：T0 预先注册好所有路由和占位页，后续卡片只替换自己的页面组件，不改 `App.tsx` 路由表。
5. 界面文字全部用英文；不使用 Google Fonts CDN；遵守 `05` 第五节的审美禁忌。
6. 交付前必须通过 `npm run build` 和 `npm run test`。
7. **汇报格式**：改动文件清单 / 验收标准逐条自查结果 / 已知问题 / UI 卡附 390×844 截图路径。

### 代码目录与归属

```text
app/
├── src/
│   ├── App.tsx, main.tsx, router        # T0
│   ├── styles/                          # T0（设计变量、宣纸纹理、字体）
│   ├── store/                           # T0 建骨架；T6、T7 扩展 journal 部分
│   ├── engine/                          # T1
│   ├── data/                            # T2（base、trigrams、SOURCES）· T5（modern、scenarios、followups、journal.seed）
│   ├── components/ui/                   # T3（Button、Card、Tag、Sheet、Paywall、TabBar）
│   ├── components/hexagram/             # T3（HexagramGlyph 墨迹爻线、InkFilter）
│   ├── components/cast/                 # T3 建 Coin / BambooTube；T4 负责交互编排；T11 加 YarrowBundle
│   ├── components/reading/              # T6
│   └── pages/
│       ├── Lab.tsx                      # T3（样张页 /#/lab）
│       ├── Today.tsx                    # T8
│       ├── Cast/                        # T4（提问、仪式、揭示）
│       ├── Reading.tsx                  # T6
│       ├── Journal/                     # T7
│       ├── Library/                     # T9
│       ├── Chart.tsx                    # T10
│       ├── Onboarding.tsx               # T11
│       └── Settings.tsx                 # T11（T0 先放骨架）
└── tests/                               # 各卡的单元测试
```

---

## 三、任务卡

### T0 · 工程脚手架与全局外壳
* **依赖**：无 · **负责目录**：`app/` 根目录、`src/App.tsx`、`src/main.tsx`、`src/styles/`、`src/store/`、`src/pages/*` 占位页
* **输入**：`04` 第一节技术栈、`05` 第一、二节
* **产出**：
  * Vite + React + TS 工程；一次性安装 `tailwindcss`、`framer-motion`、`react-router-dom`、`zustand`、`tyme4ts`、`iztro`、`@fontsource/cormorant-garamond`、`@fontsource/inter`、`vitest`
  * `vite.config.ts` 设置 `base: './'`；使用 HashRouter
  * 设计变量写进 CSS 变量和 Tailwind 配置；宣纸噪点纹理
  * 桌面端居中显示手机画幅的外壳；底部 5 Tab（Cast 居中、墨黑圆形）；右上角齿轮
  * 路由：`/today`（默认）、`/journal`、`/journal/:id`、`/cast`、`/reading/:id`、`/library`、`/library/:id`、`/chart`、`/onboarding`、`/settings`、`/lab`，全部先放占位页
  * Zustand store 骨架：`settings`（字段见 `04` 的 `Settings`）、`journal`（`DivinationRecord[]`）、`birthProfile`，带 persist
* **验收**：`npm run dev` 能打开；5 个 Tab 都能切换；桌面端看到手机画幅；字体在断网时依然生效；build 和 test 通过

### T1 · 起卦引擎
* **依赖**：T0 · **负责目录**：`src/engine/`、`tests/engine/`
* **输入**：`04` 第三节算法规则
* **产出**：
  * `castLine(method)`：返回 `LineCast`；coins 时带三枚铜钱的字面 / 背面
  * `yarrowLine()`：大衍筮法（模拟三变，或按理论概率抽样均可）
  * `buildHexagram(lines)`：返回 `{ primaryId, primaryBinary, changingLines, relatingId?, relatingBinary? }`
  * `binaryToKingWen` 查表、`trigramsOf(binary)`
  * `seededCast(values)`：给 Demo 剧本用
* **验收**：
  * 单元测试：`111111` → 1、`000000` → 2、`100010` → 3、`010001` → 4；64 个 binary 全部唯一且覆盖 1–64
  * 剧本核对：`[9,8,8,8,7,8]` → 3 屯变 8 比；`[7,8,9,7,7,8]` → 49 革变 17 随；`[8,8,7,8,8,7]` → 52 艮，无变卦
  * 各抽 10 万次，铜钱法和蓍草法的 6/7/8/9 分布与理论值误差 < 1%

### T2 · 开源原文数据（64 卦 · 爻辞 · Legge）
* **依赖**：T0（可与 T1 并行，用 T1 的查表核对 binary） · **负责目录**：`src/data/hexagrams.base.json`、`trigrams.json`、`SOURCES.md`
* **输入**：`04` 的 `HexagramBase`、`Trigram`
* **要求**：
  * 优先找已有的开源 JSON / 文本数据集（GitHub、Wikisource、sacred-texts、Project Gutenberg 等），**逐个核验许可**：中文原文属公有领域；英译**只用 James Legge 1882 版**（*Sacred Books of the East*, Vol. 16）
  * **不得使用** Wilhelm/Baynes（1950）及其他仍受版权保护的现代译本
  * 找不到干净的 JSON 时，就用公有领域文本自己整理，脚本放 `app/scripts/`
* **产出**：64 卦完整数据（卦辞、大象、6 条爻辞，中文 + Legge）；8 个三爻卦；`SOURCES.md` 写清每个来源的链接、许可和处理方式
* **验收**：JSON 能通过 TS 类型校验；64 × 6 = 384 条爻辞没有空值；随机抽 5 卦与原始来源逐字比对一致；binary 与 T1 查表一致

### T3 · 基础组件库 + 风格样张
* **依赖**：T0 · **负责目录**：`src/components/ui/`、`src/components/hexagram/`、`src/components/cast/Coin.tsx`、`BambooTube.tsx`、`src/pages/Lab.tsx`
* **输入**：`05` 全文
* **产出**：
  * `HexagramGlyph`：传入 6 爻，渲染墨迹爻线；支持逐爻画出动画、动爻朱砂点、尺寸参数
  * `InkFilter`：`feTurbulence` / `feDisplacementMap` 墨迹滤镜
  * `Coin`：字面 / 背面两种状态 + 翻转动画；`BambooTube`：待机、摇动、倾倒三种状态（纯 SVG，线稿风格）
  * `Button`、`Card`、`Tag`、`Sheet`（底部抽屉）、`Paywall`（毛玻璃遮罩 + Demo 解锁按钮）、`Collapsible`
  * `/#/lab` 样张页：展示以上所有组件，并做一段“按住竹筒 → 摇动 → 松手 → 三枚铜钱落地 → 画出一爻”的单爻演示
* **验收**：390×844 截图 2–3 张（静态页 + 动画中间帧）；对照 `05` 的审美禁忌自查；**⛳ 检查点 1：交给用户确认视觉方向后才能开始 T4**

### T4 · 起卦仪式（提问 → 6 爻 → 揭示）
* **依赖**：T1、T3、检查点 1 · **负责目录**：`src/pages/Cast/`、`src/components/cast/`（T3 的两个文件只能扩展，不能重写）
* **输入**：`03` 第二节、`04` 3.1–3.2、`05` 3.1、3.3、3.4
* **产出**：
  * 提问页：输入框 + 场景胶囊（先用 3 个剧本问题硬编码，T5 完成后改读 `scenarios.json`）+ *Cast without a question*
  * 仪式页：完整的按住 / 松手交互，6 爻逐个生成；进度 `Line n of 6`；按住不足 600ms 时给提示
  * Demo 模式下选择剧本场景时，用 `seededCast` 固定结果
  * 揭示动画 → 生成一条 `DivinationRecord`（暂不保存）→ 跳转 `/reading/:id`
  * 中途离开再回来，从下一爻继续；提供 *Start over*
  * 尊重减弱动效设置
* **验收**：鼠标和触屏（DevTools 移动模式）都能完成 6 爻；3 个剧本场景结果与 T1 核对一致；单爻节奏约 1.8s；**⛳ 检查点 2：用户试玩**

### T5 · 现代转译文案与剧本数据
* **依赖**：T1、T2 · **负责目录**：`src/data/hexagrams.modern.json`、`scenarios.json`、`followups.json`、`journal.seed.json`；在 `SOURCES.md` 末尾追加“AI 生成内容说明”
* **输入**：`02` 目标人群、`04` 的数据结构和第五节剧本表、`05` 第四节语气、`hexagrams.base.json`（转译必须忠于原意）
* **产出**：
  * 64 卦都有 `modernTitle`、`oneLiner`、`energyTag`
  * 精写 12 卦（3、8、49、17、52、1、2、5、11、24、29、39）：`reassurance`、`modernSummary`、`actionAdvice`、6 条爻的 `modern`
  * `scenarios.json`：6 个场景胶囊，其中 3 个带 `demoCast`（A、B、C 剧本）
  * `followups.json`：剧本 A、B 各 3 轮专属追问；1 套通用追问
  * `journal.seed.json`：3 条历史记录（时间分别是 3 天前、9 天前、32 天前；其中 1 条 Echo 已到期 `due`，1 条已完成 `done` 并写好 decision / outcome）
* **验收**：字数符合 `04` 的限制；不出现宿命恐吓词；每条精写内容都能对应回原文含义（抽 3 卦附原文 ↔ 转译对照表）；JSON 通过类型校验

### T6 · 结果页（解读 · 变卦 · Eastern Roots · 付费墙 · AI 追问 · 保存）
* **依赖**：T4、T5（T5 没完成时先用占位文案） · **负责目录**：`src/pages/Reading.tsx`、`src/components/reading/`、`store/` 的 journal 写入部分
* **输入**：`04` 3.3–3.4、`05` 3.5–3.6
* **产出**：`04` 3.3 列出的全部区块；静卦时隐藏变卦区；没精写的卦降级显示；付费墙和模拟已订阅开关联动；AI 追问面板（胶囊 + 打字机效果）；*Save to Journal* + *Set an Echo*（7 天 / 30 天）
* **组件要求**：结果页拆成可复用的区块组件（如 `ReadingHeader`、`ShiftingTo`、`EasternRoots`、`ActionAnchors`），给 T7 和 T9 复用
* **验收**：3 个剧本卦各截一张全页长图；变卦动画符合 `05` 3.5；保存后在 store 里能看到记录；单屏纯文字不超过 150 词

### T7 · Journal 与 Echo 回访
* **依赖**：T6 · **负责目录**：`src/pages/Journal/`、`store/` 的 Echo 部分
* **产出**：列表（首次打开时注入 seed 数据）；详情页复用 T6 组件 + 回访区；Echo 状态按当前时间自动计算 `pending` / `due`；周期复盘报告卡（统计近 30 天 energyTag 分布，正文放付费墙）
* **验收**：新起的卦能出现在列表顶部；回访内容保存后刷新页面仍在；`due` 状态的记录在 Today 页能看到提醒（与 T8 约定通过 store 的 selector 读取）

### T8 · Today 今日势能
* **依赖**：T3 · **负责目录**：`src/pages/Today.tsx`（文案模板可以放 `src/data/today.json`）
* **产出**：用 `tyme4ts` 计算今日干支（中文 + 拼音 + 英文五行）；10 天干 × 1 条现代解读和宜进 / 宜守文案；*Ask the oracle* 主按钮；待回访 Echo 提醒条
* **验收**：今日干支与万年历核对一致（截图附核对来源）；页面一屏放得下、无需滚动

### T9 · Library 64 卦查询
* **依赖**：T6 · **负责目录**：`src/pages/Library/`
* **产出**：64 卦网格；上下卦两个 8 选 1 选择器，选完直接跳转；单卦详情复用 T6 组件（隐藏变卦区和保存按钮）
* **验收**：64 卦都能打开；上下卦查询结果与 T1 一致

### T10 · Chart 命理（八字 · 紫微）
* **依赖**：T3 · **负责目录**：`src/pages/Chart.tsx`、`src/components/chart/`
* **产出**：生日表单（含 *I don't know my birth time*）；`tyme4ts` 四柱 + 日主五行卡；`iztro`（`en-US`）命宫主星卡；*Full Blueprint report* 付费墙；会员方案卡（Free / Plus / 单次解锁）
* **降级方案**：`iztro` 接入超过 1.5 小时就停下，紫微卡改为 *Coming soon* 预告卡
* **验收**：用 1 个已知生日核对四柱结果；不填时辰时不报错，并隐藏紫微卡

### T11 · 设置面板、蓍草动画与 Onboarding
* **依赖**：T4 · **负责目录**：`src/pages/Settings.tsx`、`src/pages/Onboarding.tsx`、`src/components/cast/YarrowBundle.tsx`
* **产出**：设置项（起卦方式 Coins / Yarrow / Manual 占位、Demo 模式、模拟已订阅、减弱动效、重置本地数据）；蓍草简化动画（`05` 3.2），由 T4 的仪式页根据设置切换；3 屏 Onboarding（首次打开时出现，可跳过）
* **验收**：切换到 Yarrow 后能完整起一卦；Manual 不可选、显示 *Coming soon*；重置后回到首次打开的状态

### T12 · 整体 QA 与动效打磨
* **依赖**：T7–T11 · **负责目录**：全局（只修 bug 和视觉细节，不加新功能）
* **检查清单**：
  * 在 390×844（iPhone）、412×915（Android）和桌面 1440 宽三种尺寸下走完主链路，截图存到 `design/screenshots/`
  * 对照 `05` 逐条检查色彩、字体、间距和审美禁忌
  * 减弱动效模式检查；控制台无报错；Lighthouse 移动端 Performance ≥ 80
  * 3 个剧本从头走到尾，每个付费墙的 Demo 解锁按钮都能用
* **验收**：问题清单和修复记录写进 `docs/06-ai-iteration-log.md`；**⛳ 检查点 3：用户验收**

### T13 · 部署（免费，不买域名）
* **依赖**：检查点 3 · **需要用户操作**：登录托管平台账号

| 平台 | 费用 / 免费域名 | 上手方式 | 国内访问（经验判断，部署后要实测） |
| :--- | :--- | :--- | :--- |
| **Netlify** | 免费额度够用 / `xxx.netlify.app` | **把 `dist` 文件夹拖进网页就能发布（Netlify Drop），不需要 git** | 一般能打开，速度中等 |
| **GitHub Pages** | 免费 / `用户名.github.io/仓库名` | 需要 GitHub 仓库 + Actions 自动部署 | 一般能打开，偶尔慢 |
| Vercel | 免费 / `xxx.vercel.app` | 连接 GitHub 后自动部署，体验最好 | `vercel.app` 在国内经常打不开，不适合作为主链接 |
| Cloudflare Pages | 免费 / `xxx.pages.dev` | 支持拖拽上传 | `pages.dev` 在国内不稳定 |

* **推荐**：**Netlify Drop 作为主链接**（零配置、几分钟上线）；如果已经建了 GitHub 仓库，再加一个 GitHub Pages 作为备用链接；录屏作为最后的兜底
* **验收**：用手机 4G（国内网络）和桌面浏览器各打开一次主链接，刷新任何子页面都不出现 404（HashRouter 保证）

### T14 · 提交材料
* **依赖**：T13 · **负责目录**：`submission/`、`docs/06-ai-iteration-log.md`
* **产出**：
  * `submission/README.md`：不超过 2 页的说明（作业的四个核心问题 + Demo 亮点 + AI 使用说明 + 1 个迭代案例），附线上链接和访问指引
  * `submission/demo-script.md`：录屏脚本（约 2 分钟：Today → 剧本 B 起卦 → 结果页 → 变卦 → AI 追问 → 保存 → Journal 回访 → Library / Chart 一扫而过）
  * 整理补全 `06` 的 AI 工具分工表
* **需要用户操作**：按脚本录屏

---

## 四、协调方式

* 协调 Agent 按依赖顺序派发卡片，同一时段内并行的卡片目录互不重叠，可以在同一个工作区里同时运行
* 每张卡完成后，协调 Agent 按验收标准抽查（读代码 + 看截图），不通过就打回给同一个执行 Agent 返工
* 3 个检查点必须等用户确认后才能继续
* 每个检查点后更新 README 的进度，并把值得写进作业的取舍记到 `06`
