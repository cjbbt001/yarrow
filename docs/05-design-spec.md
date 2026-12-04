# Yarrow · 视觉与动效规范库（Design System Spec v2）

> 状态：✅ v2 定稿（2026-12-04）  
> 核心语言：**Anthropic 的暖纸排版骨架 × 克制的中国传统材质质感（宣纸 / 生丝 / 淡竹纹）× Three.js 金属光影与水墨流体**  
> 适用范围：Figma 原型设计库（`Design System`）与前端组件库（Web 移动端 + 桌面端宣传展示页）

---

## 一、设计原则（Design Principles）

1. **编辑感优先（Editorial Restraint）**：依靠精准的 1px 结构细线（hairline rules）、明确的分区比例与大留白建立秩序，不靠厚重阴影、彩色渐变或装饰边框堆砌层次。
2. **材质克制表达（Materiality, Whispered）**：用极淡的物理质感表达东方气韵，而非具象贴图——**宣纸**作为底色与极细噪点、**生丝**用于卡片微哑光层、**竹纹**仅体现在极浅的几何肌理或分割过渡上，对比度控制在极低范围，绝不抢正文焦点。
3. **无多余 UI 与无 AI 味文案（Zero Redundancy）**：删除一切多余注解、冗余引导句和感叹号；文案语气直白、平实、有人味，参考 Anthropic 官网的克制陈述节奏。

---

## 二、色彩与材质变量（Color & Material Tokens）

| Token | 色值 | 材质隐喻 | 用途 |
| :--- | :--- | :--- | :--- |
| `--bg-paper` | `#FAF9F5` | 宣纸 | 页面主底色（Anthropic 暖纸白，消除冷数码感） |
| `--bg-silk` | `#F2F0E8` | 生丝 | 卡片、折叠层、底部抽屉与表单底色 |
| `--bg-bamboo` | `#E9E6DC` | 淡竹 | 桌面端外围画布底色、胶囊激活底与极淡质感层 |
| `--ink-primary` | `#141413` | 松烟墨 | 主标题、主按钮、六爻实线、核心图标 |
| `--ink-secondary` | `#5C5A55` | 淡墨 | 正文段落、次级说明 |
| `--ink-muted` | `#9B978F` | 灰墨 | 辅助标签、时间戳、占位与禁用态 |
| `--border-hairline` | `rgba(20, 20, 19, 0.10)` | 纸折线 | 全站 1px 结构分割线与网格线 |
| `--accent-crimson` | `#AC1F18` | 覆盆子红 | **全站唯一彩色**：动爻标记、印章、当前选中态（单屏面积 ≤ 5%） |
| `--metal-bronze` | `#8A7A5C` | 哑光古铜 | 仅用于 3D 铜钱本体与金属高光漫反射 |

> **材质叠加规范**：宣纸噪点叠加透明度 `2.5%–3.5%`；生丝与淡竹质感通过极细水平纤维纹理或低对比着色体现，禁止出现强渐变、霓虹光效与高饱和高光。

---

## 三、字体与排版阶梯（Typography Scale）

* **字体栈（全部本地打包，不依赖外网 CDN）**：
  * **英文 Display / 标题**：`Cormorant Garamond`（400 / 500）
  * **英文 UI / 正文**：`Inter`（400 / 500 / 600）
  * **中文经典原文 / 卦名**：`"Songti SC", "STSong", "Noto Serif SC", serif`
  * **中文 UI / 正文**：`system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`

| 角色 | 字号 / 行高 | 字重 | 字距 | 用途 |
| :--- | :--- | :--- | :--- | :--- |
| **Display** | `36px / 42px` | 500 | `-0.015em` | 卦名主标题、桌面端 Hero 主标题 |
| **H2** | `24px / 30px` | 500 | `-0.005em` | 区块标题（变卦、本命原型、模块头） |
| **Body** | `15px / 24px` | 400 | `0` | 解读正文、追问对话（单段 ≤ 80 词 / 140 字） |
| **UI Compact** | `13px / 20px` | 400 / 500 | `0` | 卡片内文、按钮、胶囊选项 |
| **Overline / Tag** | `11px / 16px` | 500 | `+0.08em` | 英文全大写标签、日期、卦序与状态标 |
| **Classical ZH** | `16px / 28px` | 400 | `0.02em` | 卦辞、大象、爻辞文言原文 |

---

## 四、空间布局与组件规范（Grid & Components）

### 1. 视口与分区
* **移动端（`390×844` 基准）**：左右边距 `24px`；间距严格遵循 `4 / 8 / 12 / 16 / 24 / 32 / 48` 倍数；以 `1px --border-hairline` 横线分隔区块，减少嵌套圆角盒子。
* **桌面端（`1440×900` 基准）**：采用两套合理构图——① **宣传引导模式 / Showcase**（参考 `rauno.me` + Anthropic 网页）：宽屏双栏编辑网格（左侧声明与核心操作，右侧交互式 3D 展示/试玩舞台）；② **使用模式**：支持宽屏分栏阅读与居中手机操作流。
* **圆角克制**：矩形按钮与结构卡片 `2px`（编辑杂志感）；胶囊与筛选标签 `999px`；禁止大圆角气泡卡片。

### 2. Figma 规范库核心组件清单
* `Button`：`Primary`（墨黑底暖纸字）、`Secondary`（1px 线框生丝底）、`Ghost`（纯文字/下划线）、`Pill`（999px 胶囊）。
* `SurfaceCard`：`Paper`（带 1px 细线框）与 `Silk`（生丝填充无边框或细线框）。
* `Tag / Seal`：中性胶囊标 + `1px` 朱砂方印（单字卦名印章）。
* `HexagramGlyph`：`LG`（160px 宽，10px 线粗，阴爻 18% 断口）、`MD`（108px）、`SM`（44px），含动态朱砂动爻圆点（`6px`）。
* `TabBar`：高度 `64px`，1.5px 线性图标 + 11px 标签，居中 `Cast` 墨黑主按钮（52px 圆形三爻符号）。
* `Sheet`：独立 Portal 浮层底部抽屉（`z-[60]`），带轻阻尼下拉与 `1px` 顶线。

---

## 五、动效与 3D / Shader 规范（v2 Motion & WebGL）

> **设计参考**：UI 微交互与弹簧物理遵循 **Apple HIG Motion**；桌面端宣传与空间感参考 **Rauno Freiberg (`rauno.me`)**；起卦摇币的立体触感参考 **Stock Gift Capsule**，并以 **Three.js / React Three Fiber + GLSL Shader** 为主导实现；全程兼容 `prefers-reduced-motion`（降级为 ≤ 250ms 淡入）。

| 场景 | 技术选型 | 动效与材质表现 |
| :--- | :--- | :--- |
| **UI 状态与抽屉切换** | Motion (`motion/react`) | Apple HIG 弹簧物理（Critically damped `response: 0.32, damping: 1`；轻弹反馈 `damping: 0.82`），支持手势跟手与中途打断 |
| **起卦舞台 · 3D 古铜钱** | Three.js / React Three Fiber + PBR/Shader | 3 枚古铜钱采用哑光磨砂金属 PBR + 自定义边缘磨损 Shader；按住蓄力时在容器内受限碰撞微震（参考胶囊蓄力张力），松手后物理抛落、多轴翻转、碰撞桌面静止，呈现正背两面读数 |
| **背景水墨交互层** | WebGL GLSL Fluid / Ink Shader | 极低对比度、透明度 `≤ 6%` 的宣纸水墨流场（参考 `three-fluid-fx` 思路），仅在起卦蓄力与变卦时刻随指针或节点产生微弱墨韵扩散 |
| **墨迹画爻与变卦** | SVG `feDisplacementMap` + Motion | 显式坐标 `filterUnits="userSpaceOnUse"` 毛边墨线；变卦时旧动爻墨迹淡散后从中间断裂或合拢为新爻 |
| **桌面宣传与介绍页** | Motion + R3F 视差 | 参考 `rauno.me` 极简实验质感：细线栅格随滚动微移、交互式 3D 铜钱/卦象响应指针倾角 |

---

## 六、文案语气与审美禁忌（Tone & Anti-Patterns）

### 文案规范（Anthropic Tone）
* **结构**：稳住情绪 → 看清当下处境 → 一条可执行的轻量行动。
* **克制去 AI 味**：不写空洞赞美、不堆砌“赋能/闭环/深度洞察”等黑话、不用感叹号鼓动情绪、不出现多余界面解释注解；中英文保持同等简练。

### 红线（绝对禁止）
* ❌ 深紫星空渐变、发光粒子、水晶球、塔罗巫师插画
* ❌ 亮金配大红的老黄历/算命摊视觉；闪亮的金币质感
* ❌ 具象山水画、毛笔狂草大标题、整株装饰竹子、传统太极图
* ❌ 宿命恐吓词（*Bad Luck / Disaster / Doomed / 必有大凶*）
* ❌ Emoji 当 UI 图标、超过 `2px` 的粗描边
