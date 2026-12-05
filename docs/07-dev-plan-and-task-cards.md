# 开发计划与演进路线图（Dev Roadmap）

> 状态：**v3 全阶段已完成并正式上线（`https://yarrow-iching.netlify.app/`）**——P0–P5 全部交付，64 卦全量现代转译完成，DeepSeek 线上 AI、BYOK、3D 乾隆通宝/满文铜钱与手记月历均已实装，56/56 单测与 18/18 E2E 全通过。

---

## 一、v1 已完成里程碑归档（T0–T12, T14）

| 阶段 | 包含任务 | 交付状态 | 关键产出 |
| :--- | :--- | :--- | :--- |
| **工程与核心引擎** | T0 脚手架 · T1 起卦引擎 · T8/T10 历法引擎 | ✅ 已完成 | React/TS/Tailwind 工程、64 卦引擎与 10 万次分布单测、`tyme4ts` + `iztro` 排盘 |
| **文本与双语数据** | T2 公有领域原文 · T5 现代转译 · `i18n` 双语化 | ✅ 已完成 | 64 卦/384 爻原文+Legge 1882、12 卦精写、EN/中文全站实时切换 |
| **核心功能与页面** | T3 组件库 · T4 起卦 · T6 结果 · T7/T9/T11 全页面 | ✅ 已完成 | 11 路由全部打通，支持 3 个 Demo 剧本、AI 追问、Echo 回访与 LocalStorage 持久化 |
| **QA 与提交物** | T12 多端生产 QA · T14 提交材料 | ✅ 已完成 | `390×844` / `412×915` / `1440×900` 全流程截图、`submission/` 文档与迭代日志 |

---

## 二、v2 升级阶段规划（Figma 先行 → UI 重构 → 3D/Shader → 部署）

> 原则：业务流程与数据底座保持稳定，不再新增无关功能分支；集中精力把设计语言、材质质感、3D 道具动效和桌面宣传页打磨到作品集级水准。

### V2-1 · Figma 规范库与关键屏原型（当前阶段）
* **目标**：连接 TalkToFigma，先在 Figma 建立 v2 设计规范与核心原型，经用户审核确认后再落地代码。
* **产出**：
  1. `Page 1 · Design System`：Anthropic 暖纸/生丝/淡竹色板、字阶、1px 网格线、按钮/卡片/印章/六爻组件库。
  2. `Page 2 · Core Prototypes`：移动端 `Today`、`Cast`、`Reading`（本卦+变卦），以及桌面端 `Landing / Showcase`（参考 `rauno.me` + Anthropic 编辑布局）。
* **验收**：去掉多余注解与 AI 味文案，用户在 Figma 内确认视觉方向。

### V2-2 · UI 与材质系统重构
* **目标**：按确认后的 Figma 稿替换现有视觉 token、卡片边框、字距行距、极淡宣纸/生丝/竹纹质感，并精炼中英文文案语气。
* **验收**：390×844 对比 Figma 原型还原度达标，单屏文字与留白符合规范库要求。

### V2-3 · Three.js / R3F 3D 铜钱与水墨 Shader 升级
* **目标**：
  * 使用 React Three Fiber + 自定义 Shader 实现 3 枚磨砂古铜钱物理抛落、翻转、碰撞静止效果（蓄力阶段借鉴胶囊交互张力）。
  * 在起卦舞台与变卦背景接入极淡交互式 WebGL 水墨晕染 Shader，并保证减弱动效模式下平滑降级。
* **验收**：移动端帧率流畅、无 WebGL 内存泄漏、正反面结果与底层 `castCoins()` 100% 一致。

### V2-4 · 桌面宣传页与最终上线（T13）
* **目标**：完善宽屏访问体验（`rauno.me` 灵感微交互介绍页 + 无缝切入试玩），构建最终 `app/dist` 拖入 Netlify Drop 部署上线，回填线上链接与录屏。

---

## 三、v3 产品化与上线路线图（P0–P5）

| 阶段 | 包含卡片 | 状态 | 核心交付与验证 |
| :--- | :--- | :--- | :--- |
| **P0 · 视觉修复** | P0-1..P0-4 | ✅ 已完成 | 3D 铜钱全舞台自适应相机、移除 `InkFilter` 重写整数 `HexagramGlyph`、建立三端 Playwright 视觉基线 |
| **P1 · 产品化底座** | P1-1..P1-8 | ✅ 已完成 | 去 Demo/假数据、`Gate` 权益占位、`version: 2` 迁移、空状态与免责声明、手动起卦、JSON 导出导入、`AppErrorBoundary` |
| **P2 · AI 代理占位** | P2-1..P2-3 | ✅ 已完成 | 流式 `AIProvider`（Mock + Remote 503 自动降级）、`FollowUpSheet` 停止/重试/10 轮上限、Netlify `ai-follow-up.mts` 代理 |
| **P4 · PWA 与性能** | P4-1..P4-3 | ✅ 已完成 | 离线 PWA + 更新 Toast、安全区/44px 热区/16px 输入、`BrowserRouter` + 懒加载 + AVIF/WebP + 字体裁剪（首屏 JS gzip -70.9%） |
| **P5 · 正式上线** | P5-1..P5-6 | ✅ 已完成 | `netlify.toml`、双语 `/privacy` 与 `/terms`、OG 分享图/SEO/根路径分流、无 Cookie 统计占位、GitHub Actions CI |
| **P3 · 内容补全** | P3-1..P3-3 | ✅ 已完成 | 其余 52 卦 `hexagrams.modern.json` + `contentZh.ts` 全量补全（64/64 `curated: true`），附 `app/src/data/REVIEW.md` 对照审核表并全量校验 `CURATED_IDS` 1–64 |
