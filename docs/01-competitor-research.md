# 国内外占卜产品竞品调研与开源技术选型

> 调研目的：明确海外主流占卜产品的体验与变现标杆、海外易经垂直品的现状缺口、国内玄学 App 的长短板，以及可用于 3 天快速落地的开源算法库。

## 快速访问链接

### 海外主流占卜 / 占星标杆
* **Co-Star**（极简黑白 / 社交合盘）：https://www.costarastrology.com
* **The Pattern**（去术语化 / 心理周期）：https://www.thepattern.com
* **Labyrinthos**（现代插画塔罗 / 复盘日记）：https://labyrinthos.co
* **Nebula**（商业化漏斗 / 付费墙参考）：https://asknebula.com

### 海外垂直易经（I Ching）产品
* **Brian Browne Walker's I Ching**（现代英译极简经典）：https://brianbrownewalker.com
* **I Ching: App of Changes**（大衍筮法正统概率）：https://ichingappofchanges.com

### 国内玄学 & AI 占卜产品
* **测测**（综合身心灵社区）：https://www.cece.com （品牌官网：https://www.cylingo.com ）
* **问真八字**（专业八字排盘）：https://www.iwzbz.com （网页排盘：https://pcbz.iwzwh.com/#/home/index ）
* **文墨天机**（专业紫微斗数）：https://www.ziwei001.cn （海外站：https://www.ziwei001.com ）
* **OpenFate**（AI 多术数解析）：https://openfate.ai （GitHub：https://github.com/openfate-ai ）

### GitHub 开源排盘与历法库
* **iztro（紫微斗数核心库，支持英文）**：https://github.com/SylarLong/iztro （文档：https://iztro.com ）
* **react-iztro（紫微 React 排盘组件）**：https://github.com/SylarLong/react-iztro
* **tyme4ts（6tail 新一代干支/八字/节气库）**：https://github.com/6tail/tyme4ts
* **lunar-typescript（经典农历/八字/黄历库）**：https://github.com/6tail/lunar-typescript

---

## 一、海外主流占卜/占星标杆（学体验、学架构、学变现）

| 产品 | 定位与视觉风格 | Tab 架构与核心亮点 | 变现模式 | 可借鉴点 / 需避开的坑 |
| :--- | :--- | :--- | :--- | :--- |
| **Co-Star** | 极简黑白杂志风、NASA 星历、毒舌反鸡汤 | Home（每日金句）/ Friends（合盘）/ Shop（Ask the Void）/ Profile | 免费核心 + 深度报告/问答微交易（低打扰） | **借鉴**：去神棍化的高级排版、极强分享欲的短句。<br>**避坑**：层级深容易迷路，缺少仪式交互。 |
| **The Pattern** | 现代柔和卡片风、**彻底去术语化** | Today（时机）/ Discover（关系与洞察）/ Connect / Profile | Freemium + Pattern Plus 订阅解锁深度周期 | **借鉴**：把晦涩术语翻译成心理模式与“人生时机”，极易引发欧美用户共鸣。<br>**避坑**：纯长文阅读偏重，缺少即时互动感。 |
| **Labyrinthos** | 温暖插画风、塔罗工具 + 学习 + 日记 | Home（抽牌）/ Library（牌义库）/ Quiz / Mirror（复盘统计） | 良心免费 + 实体牌/扩展牌组变现 | **借鉴**：把占卜与 **Journal / Mirror 复盘统计**结合，解决留存痛点。 |
| **Nebula** | 深紫星空炫酷风、全能占卜 + 真人聊天 | Home / Horoscope / Chart / Tarot / Chat | 强漏斗引导 + 高客单订阅/按分钟付费聊天 | **借鉴**：精准的 Onboarding 心理测试钩子。<br>**避坑**：视觉套路化严重，付费墙过于激进导致差评。 |

---

## 二、海外垂直易经（I Ching）产品现状（找差异化缺口）

目前 App Store / Google Play 上的海外易经产品两极分化严重：

1. **传统极简/学术派**
   - **I Ching: Book of Changes (Brian Browne Walker)**：付费买断（约 $7.99），主打现代直白译文、模拟抛硬币、简单日记。质感尚可，但无日常留存机制、无个性化。
   - **I Ching: App of Changes (Brian Fitzgerald)**：Reddit `r/iching` 口碑最佳，严格实现大衍筮法（蓍草概率）与变卦逻辑，但 UI 停留在早期工具软件时代。
   - **Hexagram (Otoware)**：极简无广告单页工具，纯威廉译本参考，缺乏引导，新手上手难。
2. **新派融合尝试**
   - **Yilore (The I Ching Tarot)**：尝试用“卡牌化”包装 64 卦，降低西方塔罗用户的迁移门槛。
   - **Taowise / YaoWise**：引入 AI 结合具体问题解卦，但在手机端仪式感、信息架构完整度、日常留存闭环上仍较单薄。

> **核心市场空白**：海外缺一款 **“拥有 Co-Star/The Pattern 级别现代审美与心理转译 + 保留正统易经起卦/变卦仪式感 + 具备日常留存与决策复盘闭环”** 的移动端产品。

---

## 三、国内玄学与 AI 算命产品（学底层严谨度与 AI 范式）

| 类型 | 代表产品 | 核心优势 | 局限性（出海不可照搬的点） |
| :--- | :--- | :--- | :--- |
| **泛玄学社区** | **测测** | 多术数融合（星座+八字+塔罗）、合盘裂变强、达人生态完整 | 界面信息过载，国内社区运营模式在海外冷启动成本极高。 |
| **专业排盘工具** | **问真八字** / **文墨天机** | 真太阳时、五柱排盘、紫微多流派（三合/飞星/四化）算法极准 | 工具感太重、术语密集，海外普通用户打开 5 秒即流失。 |
| **AI Native 新物种** | **问天 AI / OpenFate / 各类大模型算命** | **“精准算法排盘 + 大模型结合情境解读”**，弱化宿命论、主打心理策略与对话追问 | 纯长文本万字报告不适合移动端高频体验，容易“算完一次就走”。 |

> **关键启示**：**不能让 LLM 裸算排盘/起卦**（大模型极易产生干支、卦象、安星幻觉）。最佳技术架构是 **“开源确定性算法引擎（排盘/起卦） + 现代心理转译层 / AI 情境解读”**。

---

## 四、GitHub 开源排盘与历法库调研（3 天落地利器）

为了确保 Demo 底层“真算、不瞎编”，且未来能低成本扩展八字/紫微板块，以下 JS/TS 生态开源库最值得关注：

| 方向 | 推荐开源库 | 核心能力 | 适用场景与评估 |
| :--- | :--- | :--- | :--- |
| **紫微斗数** | **`SylarLong/iztro`**<br>`react-iztro` | 紫微斗数 JS/TS 核心库，支持十二宫、主辅星、四化、大限流年，**原生支持多语言（含英文 `en-US`）**；`react-iztro` 可直接渲染星盘组件。 | **强烈推荐**。若加紫微板块，可直接用 `iztro` 输出结构化命宫/主星/流年数据，前端自己按海外极简美学重绘卡片（不必照搬传统十二宫格子）。 |
| **农历 / 八字 / 干支** | **`6tail/tyme4ts`**<br>`6tail/lunar-typescript` | `tyme4ts` 是 6tail 新一代 TS 时空历法库，精准支持公农历转换、24 节气、四柱八字、干支五行、黄历宜忌。 | **强烈推荐**。用于计算“今日流日干支/五行势能”（Daily Tab），以及用户生日的日主五行分析，体积轻、零幻觉。 |
| **易经 / 六爻** | `iching.js` / 自研轻量 TS 引擎 | 64 卦、三枚铜钱/大衍筮法概率模型、动爻、本卦→变卦、互卦计算逻辑非常清晰（约 150 行 TS 即可写完）。 | **建议核心引擎自研 + 结构化双语卦辞 JSON**，能 100% 掌控英文现代转译质量和交互状态（如逐爻动画、动爻高亮）。 |

---

## 五、调研结论：我们的差异化落点

1. **视觉与心智**：学 **Co-Star / The Pattern**（去深紫星空、去算命味，走东方禅意极简 + 现代心理学表达）。
2. **核心体验**：补足海外易经 App 的最大短板——把**抛铜钱/摇卦仪式感**、**本卦→变卦的动态推演**做得丝滑且通俗。
3. **留存与架构**：学 **Labyrinthos + The Pattern**，用 **每日五行势能（`tyme4ts`） + 卦象复盘回响（Echo）** 解决易经低频问题。
4. **专业纵深**：后台用确定性算法（自研六爻 + `tyme4ts` + `iztro`）打底，把专业术语放在折叠层，既能秒懂又经得起懂行的人检验。
