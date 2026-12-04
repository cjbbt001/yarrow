# 精简版 PRD 与数据结构（PRD & Data Schema）

> 状态：✅ 已定稿（2026-12-04），是开发任务卡（`07`）的直接输入
> 术语说明：**PRD** = 产品需求文档；**Data Schema** = 数据字段结构；**Mock Data** = 预先写好的模拟数据。

---

## 一、技术栈（所有任务卡统一遵守）

| 项 | 选择 | 说明 |
| :--- | :--- | :--- |
| 构建 | Vite + React 18 + TypeScript | 工程放在 `app/` |
| 样式 | Tailwind CSS（设计变量写进 `tailwind.config` 和 CSS 变量） | 色号、字号以 `05` 为准 |
| 动效 | Framer Motion + SVG 滤镜（`feTurbulence` / `feDisplacementMap`） | 只做 2D，不用 three.js |
| 路由 | React Router **HashRouter** | 任何静态托管都能直接用，无需服务器重写规则 |
| 状态 | Zustand + `persist`（localStorage） | Journal、设置、生日数据都存在本地 |
| 历法 | `tyme4ts`（八字 / 干支 / 五行）、`iztro`（紫微，P1） | 确定性计算，不让 AI 算 |
| 字体 | 用 `@fontsource` **本地打包** Cormorant Garamond + Inter | 不走 Google Fonts CDN（国内访问不稳定）；中文用系统宋体兜底 |
| 构建配置 | Vite 配置 `base: './'` | 部署到任意子路径都能用 |

---

## 二、页面模块拆解

### 0. 全局外壳
* [ ] 桌面端居中显示手机画幅（`max-width: 430px`），手机端全屏
* [ ] 底部 5 Tab，`Cast` 居中、主按钮样式
* [ ] 右上角齿轮 → 设置面板：起卦方式（Coins / Yarrow / Manual 占位）、Demo 模式、模拟已订阅、减弱动效、重置本地数据

### 1. Onboarding（P1，≤ 30 秒，可跳过）
* [ ] 第 1 屏：价值主张 *A calm mirror for uncertain times*（理性的镜子，去迷信）
* [ ] 第 2 屏：选最困扰的主题（Study & AI / Career / Relationships / Inner calm）→ 决定 Cast 页先显示哪些场景胶囊
* [ ] 第 3 屏：生日（可跳过，Chart 和 Today 会用到）

### 2. Today（P0）
* [ ] 日期 + 今日干支（中文 + 拼音 + 英文五行，如 *Yang Wood over Fire*）
* [ ] 五行气候卡：一句现代解读 + 今日宜进 / 宜守（按天干五行套固定模板文案，10 天干 × 1 条）
* [ ] 主按钮 *Ask the oracle* → 进入 Cast
* [ ] 待回访 Echo 提醒条（如果有）

### 3. Cast（P0，核心）
**3.1 提问页**
* [ ] 问题输入框（提示：*Ask an open question — about change, choice, direction*）
* [ ] 场景胶囊 4–6 个（点一下填入问题）；*Cast without a question* 链接
* [ ] Demo 模式开启时，胶囊旁显示 Demo 标记，选中后走固定剧本卦

**3.2 起卦仪式页**（动效参数见 `05`）
* [ ] 上方：问题小字回显 + 进度 `Line 3 of 6`
* [ ] 中部：竹筒（SVG）。按住 ≥ 600ms → 摇动循环；松手 → 三枚铜钱落地、翻转、停下，显示字面 / 背面
* [ ] 下方：卦象区，从下往上逐爻用墨迹画出；老阳 / 老阴用朱砂点标记
* [ ] 按住不足 600ms → 提示 *Hold to shake*
* [ ] 起卦方式为 Yarrow 时：竹筒换成一束蓍草，松手后显示分堆的简化动画，再画出一爻
* [ ] Manual：设置里显示 *Coming soon* 占位卡，不可选
* [ ] 6 爻完成 → 卦象揭示动画 → 自动进入结果页

**3.3 结果页**（从上到下）
* [ ] 卦象图 + 编号 + 英文现代标题 + 中文卦名 / 拼音
* [ ] 情绪安抚语（*reassurance*，1 句）
* [ ] 现代解读（≤ 80 词）+ 行势标签（Expand / Hold / Pivot / Rest）
* [ ] 行动锚点三栏：*Lean into* / *Step back from* / *Reflect*
* [ ] **Present → Shifting To**（有动爻时）：两个卦象并排，动爻变化动画；动爻现代解读 —— 免费层显示第一句，其余毛玻璃遮住（付费墙）
* [ ] **Eastern Roots** 折叠层：中文卦辞 + Legge 卦辞 + 中文象辞 + Legge 象辞 + 动爻原文 + 上下卦（三爻卦名 / 自然象 / 中文）
* [ ] *Ask a follow-up*（付费墙）→ 对话面板
* [ ] 底部固定：*Save to Journal* + *Set an Echo*（7 天 / 30 天）

**3.4 AI 追问（模拟）**
* [ ] 3 个推荐追问胶囊（剧本预设）→ 点击后 AI 回答以打字机效果逐字出现
* [ ] 剧本 2–3 轮；可以自由输入，但非剧本问题统一回复一段通用引导语
* [ ] 每个 Demo 剧本卦有专属剧本，其他卦用通用剧本

### 4. Journal（P0 / P1）
* [ ] 列表：日期、问题、卦象小图、本卦 → 变卦名、Echo 状态标签（P0）
* [ ] 预设 3 条历史记录（模拟老用户，其中 1 条 Echo 已到期待回访）（P0）
* [ ] 详情：复用结果页组件 + 回访区（*What did you decide?* / *How did it unfold?* 两个输入框 + 保存）（P0）
* [ ] 周期复盘报告卡：如 *Your last 30 days: 3 of 5 casts leaned "Hold"*，正文放付费墙（P1）

### 5. Library（P1）
* [ ] 64 卦网格（卦象 + 编号 + 英文名）
* [ ] 按上下卦查询：两个 8 选 1 选择器 → 直接跳到对应卦
* [ ] 单卦详情：复用结果页（不显示变卦区和保存按钮）

### 6. Chart（P1，来不及就降为 P2 预告卡）
* [ ] 生日输入（日期 + 时辰 + *I don't know my birth time*）
* [ ] 日主五行卡（`tyme4ts`）：四柱（中文 + 拼音）、日主五行、原型描述 1 段
* [ ] 紫微命宫主星卡（`iztro`，`en-US` 语言包）：命宫主星名 + 1 段现代解读
* [ ] *Full Blueprint report* → 付费墙
* [ ] 会员方案卡：Free / Plus（月付）/ 单次解锁（价格只做展示）

---

## 三、核心算法规则（给引擎任务卡）

### 铜钱法（默认）
* 每枚铜钱 50/50：**字面（inscribed）= 2，背面（reverse）= 3**
* 三枚相加：`6` 老阴（动） / `7` 少阳 / `8` 少阴 / `9` 老阳（动）
* 概率：6 = 1/8，7 = 3/8，8 = 3/8，9 = 1/8

### 蓍草法（大衍筮法，设置可选）
* 完整模拟 49 根蓍草三变（参考 App of Changes 公开的算法说明），或直接按理论概率抽样
* 概率：6 = 1/16，7 = 5/16，8 = 7/16，9 = 3/16（单元测试要验证这组分布）

### 卦象计算
* `lines[0]` 是**初爻（最下面）**；阳爻（7、9）记 `1`，阴爻（6、8）记 `0`；`binary` 从下往上拼接
* 本卦：按 7/9 → 1、6/8 → 0 生成
* 变卦：动爻翻转（9 → 0，6 → 1），没有动爻就不生成
* 下卦 = `binary[0..2]`，上卦 = `binary[3..5]`；通过上下卦查表得到文王卦序（King Wen 1–64）
* 自检：`111111` = 1 乾，`000000` = 2 坤，`100010` = 3 屯，`010001` = 4 蒙

---

## 四、数据结构（Data Schema）

内容分两个文件，**开源原文**和 **AI 现代转译**分开存放，便于标注来源和许可：

```text
app/src/data/
├── hexagrams.base.json     # 64 卦：卦名、二进制、上下卦、中文原文、Legge 英译（开源 / 公有领域）
├── hexagrams.modern.json   # 64 卦现代英文转译：每卦一句；精写 12 卦有完整字段（AI 撰写）
├── trigrams.json           # 8 个三爻卦
├── scenarios.json          # 场景胶囊 + Demo 剧本卦
├── followups.json          # AI 追问剧本
├── journal.seed.json       # 3 条预设历史记录
└── SOURCES.md              # 数据来源、许可、AI 生成说明
```

```ts
// ---------- 起卦 ----------
export type YaoValue = 6 | 7 | 8 | 9;            // 6 老阴(动) 7 少阳 8 少阴 9 老阳(动)
export type CastMethod = 'coins' | 'yarrow' | 'manual';
export type CoinFace = 'inscribed' | 'reverse';  // 字面 = 2，背面 = 3

export interface LineCast {
  value: YaoValue;
  coins?: [CoinFace, CoinFace, CoinFace];        // 铜钱法才有，供动画显示
}

// ---------- 三爻卦 ----------
export interface Trigram {
  binary: string;          // 3 位，从下往上，如 "111"
  chineseName: string;     // 乾
  pinyin: string;          // Qian
  englishName: string;     // Heaven
  image: string;           // 自然象：Sky / Earth / Thunder / Water / Mountain / Wind / Fire / Lake
}

// ---------- 64 卦：开源原文层 ----------
export interface HexagramBase {
  id: number;              // 1–64，文王卦序
  binary: string;          // 6 位，从下往上
  chineseName: string;     // 屯
  pinyin: string;          // Zhun
  leggeTitle: string;      // Legge 原译名
  lowerTrigram: string;    // 三爻卦 binary
  upperTrigram: string;
  judgment: { zh: string; legge: string };   // 卦辞
  image: { zh: string; legge: string };      // 大象
  lines: Array<{ position: 1|2|3|4|5|6; zh: string; legge: string }>; // 爻辞
}

// ---------- 64 卦：AI 现代转译层 ----------
export type EnergyTag = 'Expand' | 'Hold' | 'Pivot' | 'Rest';

export interface HexagramModern {
  id: number;
  modernTitle: string;     // 如 "Sprouting Through Frost"
  oneLiner: string;        // 64 卦都要有，≤ 20 词
  energyTag: EnergyTag;
  curated: boolean;        // 精写的 12 卦为 true
  // 以下字段仅 curated = true 时提供
  reassurance?: string;    // ≤ 25 词，先接住情绪
  modernSummary?: string;  // ≤ 80 词
  actionAdvice?: { leanInto: string; stepBackFrom: string; reflectionPrompt: string };
  lines?: Array<{ position: 1|2|3|4|5|6; modern: string }>; // 每条 ≤ 40 词
}

// ---------- 场景与 Demo 剧本 ----------
export interface Scenario {
  id: string;
  category: 'study_ai' | 'career' | 'relationship' | 'inner_calm';
  label: string;           // 胶囊文字
  question: string;        // 填入的问题
  demoCast?: YaoValue[];   // Demo 模式下固定的 6 爻
}

export interface FollowUpScript {
  hexagramId: number | 'generic';
  turns: Array<{ userPrompt: string; assistantReply: string }>; // 2–3 轮
}

// ---------- 记录（Journal）----------
export interface DivinationRecord {
  id: string;
  createdAt: string;               // ISO
  method: CastMethod;
  category?: Scenario['category'];
  question: string;
  lines: LineCast[];               // 长度 6，从下往上
  primaryHexagramId: number;
  changingLines: number[];         // 1–6
  relatingHexagramId?: number;
  echo?: {
    remindAt: string;              // ISO
    status: 'pending' | 'due' | 'done';
    decision?: string;             // 当时怎么选
    outcome?: string;              // 后来怎么样
  };
  isDemoSeed?: boolean;
}

// ---------- 设置与用户 ----------
export interface Settings {
  castMethod: CastMethod;          // 默认 'coins'
  demoMode: boolean;               // 默认 true（方便评审）
  simulateSubscribed: boolean;     // 默认 false
  reducedMotion: 'system' | 'on' | 'off';
  onboarded: boolean;
}

export interface BirthProfile {
  date: string;                    // YYYY-MM-DD
  time?: string;                   // HH:mm，不知道时为空
  gender?: 'male' | 'female';      // iztro 需要
}
```

---

## 五、Demo 剧本卦（12 个精写卦从这里来）

| 剧本 | 场景 | 本卦 | 动爻 | 变卦 | 演示点 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| A | *Graduating into an AI job freeze* | 3 屯 Zhun | 初爻 | 8 比 Bi | 有动爻 → 变卦对比 |
| B | *Should I leave my job for something new?* | 49 革 Ge | 三爻 | 17 随 Sui | 有动爻 + AI 追问剧本 |
| C | *I can't stop overthinking at night* | 52 艮 Gen | 无 | — | 静卦的边界情况 |

> 本卦、变卦以引擎计算结果为准，编写剧本时先用引擎核对。
> 精写 12 卦：3、8、49、17、52（剧本用到的）+ 1 乾、2 坤、5 需、11 泰、24 复、29 坎、39 蹇（覆盖求职、等待、困境、转机等常见场景）。
