# Yarrow — 精简 PRD 与数据结构（v2）

> 状态：✅ v1 核心链路已全部上线验证；本文同步体现 **中英文双语** 与 **v2 视觉 / Three.js Shader** 技术栈

---

## 一、技术栈

| 项 | 选择 | 说明 |
| :--- | :--- | :--- |
| 构建 | Vite 6 + React 18 + TypeScript | 工程位于 `app/`，`base: './'`，支持任意静态路径 |
| 样式 | Tailwind CSS + CSS Variables | 色号、字阶与材质变量统一以 `docs/05-design-spec.md` v2 为准 |
| 动效与 3D | Motion（Framer Motion）+ Three.js / React Three Fiber + GLSL Shader | UI 采用 Apple HIG 弹簧物理；起卦支持 3D 哑光金属铜钱物理抛落与微弱水墨流体 Shader |
| 路由 | React Router `HashRouter` | 静态托管刷新子页面零 404 |
| 状态与多语言 | Zustand + `persist`（`yarrow-store`）+ 自研 `i18n` | 支持实时 `EN / 中文` 切换、手记与生日配置本地持久化 |
| 历法引擎 | `tyme4ts`（干支 / 八字四柱）+ `iztro`（紫微斗数） | 确定性计算，不依赖 LLM 算盘 |
| 字体 | `@fontsource/cormorant-garamond` + `@fontsource/inter` 本地打包 | 断网与国内网络零外部字体依赖；中文宋体/系统无衬线兜底 |

---

## 二、页面与核心线路范围（v1 已就绪 · v2 重点升级 UI 与仪式表现）

### 0. 全局外壳与桌面端
* 移动端（`390×844`）：顶部极简标题栏（日期/页面名 + `中文/EN` + 设置齿轮）+ 底部 5 Tab 导航（`Cast` 居中墨黑主按钮）。
* 桌面端（`1440×900`）：v1 为居中 `430px` 手机框；**v2 计划升级为 Rauno 式宽屏宣传展示 + 沉浸双栏阅读体验**。

### 1. Onboarding（3 屏，可跳过）
* 价值主张 → 选择最困扰主题（影响 `Cast` 场景胶囊排序）→ 可选生日输入（供 `Chart` 使用）。

### 2. Today（今日势能）
* `tyme4ts` 计算当日干支五行（中文 + 拼音 + 英文五行）→ 10 天干气候卡片（宜进 / 宜守）→ 待回访 Echo 提醒条 → *Ask the Oracle* 主按钮。

### 3. Cast & Reading（核心占卜主流程）
* **提问**：开放输入 + 6 个场景胶囊（含 3 个 Demo 剧本：A `3 屯 → 8 比`、B `49 革 → 17 随`、C `52 艮` 静卦）+ 不写问题直接起卦。
* **起卦仪式**：按住 ≥ 600ms 蓄力摇动 → 铜钱抛落（v2 升级为 Three.js 3D 铜钱与水墨 Shader）/ 蓍草分堆 → 6 爻逐一从下往上墨迹落盘（支持中途退出续摇）。
* **揭示与结果**：变卦对比（*Present → Shifting To*）+ 动爻首句免费 / 深层进付费墙 + *Eastern Roots* 折叠（原文 + Legge 1882 + 上下卦）+ 模拟 AI 追问（3 轮打字机）+ 存入 Journal 与 7/30 天 Echo 预约。

### 4. Journal · Library · Chart · Settings
* **Journal**：3 条跨度 3/9/32 天的历史种子 + 近 30 天能量分布卡 + Echo 回访打卡。
* **Library**：64 卦全量网格 + 搜索筛选 + 上下三爻卦组合直达查表。
* **Chart**：`tyme4ts` 四柱与日主五行 + `iztro` 紫微命宫主星（不知出生时辰自动降级为三柱并隐藏紫微卡）+ 会员方案预览。
* **Settings**：中英文切换、铜钱/蓍草法（Manual 占位）、Demo 模式、模拟已订阅、减弱动效、重看引导与重置本地数据。

---

## 三、核心算法与数据结构（保持不变）

* **铜钱法概率**：6 老阴（1/8）· 7 少阳（3/8）· 8 少阴（3/8）· 9 老阳（1/8）
* **大衍筮法概率**：49 根蓍草三变模拟，6（1/16）· 7（5/16）· 8（7/16）· 9（3/16）
* **编码规则**：`lines[0]` 为初爻，阳爻记 `1`、阴爻记 `0`，自下而上拼接 6 位二进制映射文王卦序 1–64（自检：`111111`=1 乾、`000000`=2 坤、`100010`=3 屯、`010001`=4 蒙）。
* **核心 TS 模型**：`LineCast`、`Trigram`、`HexagramBase`、`HexagramModern`、`Scenario`、`FollowUpScript`、`DivinationRecord`、`Settings`（含 `locale: 'en' | 'zh'`）、`BirthProfile`（定义见 `app/src/types/index.ts`）。
