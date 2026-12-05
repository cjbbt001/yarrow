# Yarrow · 执行进度与交接记录

> 本文件记录项目各阶段实际推进状态与关键交接节点，供跨对话接力使用。

---

## 一、当前所处阶段

* **v1 基线**：已完成并推送至 GitHub（`https://github.com/cjbbt001/yarrow`），具备完整双语（EN / 中文）可运行功能，当前本地预览运行于 `http://localhost:4173/`。
* **v3 产品化（P5 完成 · 上线就绪）**：已完成 P0–P2 与 **P4（PWA 与性能）**、**P5（Netlify 部署配置、双语法务页、SEO/OG/站点地图、无 Cookie 统计占位、GitHub Actions CI 与全量文档同步）**；48/48 单测与 18/18 E2E 全通过，Lighthouse Mobile 评分 Perf 91 / A11y 100 / BP 100 / SEO 100。待用户在 Netlify 网页端完成 GitHub 授权部署并走查线上冒烟清单；**P3（52 卦内容 4 批补全）** 排期在最后。

---

## 二、交接记录（按时间顺序追加）

| 时间 | 阶段 / 卡片 | 模型 | 完成情况 | 关键文件 / 备注 |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-04 15:30 | 规划 | Claude（规划对话） | 文档 02–07 初版定稿 | — |
| 2026-12-04 15:43 | 阶段 1 / T0 | Neon High | T0 完成：Vite+React+TS+Tailwind 脚手架、全局外壳与路由骨架 | `app/` 工程初始化完成 |
| 2026-12-04 15:52 | 阶段 1 / T1, T3 | Neon High | T1 引擎 11/11 单测通过；T3 组件库与 `/#/lab` 样张完成（含 `InkFilter` 修复） | `design/screenshots/stage1/` |
| 2026-12-04 16:19 | 阶段 2–7 / v1 全链路 | Neon High | 完成 T2/T5（64 卦原文与现代转译）、2 张定制插图、T4–T11 全页面、T12 生产包多端 QA 与 T14 提交材料 | `design/screenshots/final/`、`submission/` |
| 2026-12-04 16:31 | 品牌定名与 GitHub | Neon High | 正式定名 **Yarrow — A Calm Mirror**，推送首个完整版至 `https://github.com/cjbbt001/yarrow` | Commit `ca9958a` |
| 2026-12-04 16:45 | 双语化支持 | Neon High | 完成全站 `EN / 中文` 实时切换与 64 卦/剧本/干支/命盘双语适配，22/22 单测通过 | `app/src/i18n/`、`app/tests/i18n.test.ts` |
| 2026-12-04 17:16 | v2 规范整理 | Neon High | 按用户反馈升级 `05` 规范库（Anthropic 暖纸排版 + 克制东方材质 + R3F 3D/Shader 方向）并精简同步 `02/04/07/08/README` | 待接入 Figma TalkToFigma Channel 绘制原型 |
| 2026-12-05 13:45 | v3 / P0-1..P0-4 | Neon High | 修复铜钱舞台相机适配/阴影/方孔、移除 InkFilter 并以整数 rect 重写 HexagramGlyph（新增 xl）、排查全量绘制组件、建立 390/412/1440 Playwright 视觉基线（22/22 单测、tsc+build、18/18 e2e 全通过） | `design/screenshots/v3/p0/`（待用户确认后进入 P1） |
| 2026-12-05 14:15 | v3 / P1-1..P1-8 | Neon High | 完成去 Demo 化与删假数据、权益层占位与下线 Paywall、store v2 迁移、空状态与免责声明、手动录入起卦、JSON 导出导入、全量 JSX/a11y 双语化与 `<html lang>`、全局 `AppErrorBoundary`（35/35 单测、tsc+build、18/18 e2e 全通过） | `design/screenshots/v3/p1/`（已就绪进入 P2） |
| 2026-12-05 14:25 | v3 / P2-1..P2-3 | Neon High | 完成前端 `AIProvider`（Mock 2–4 字流式 + Remote SSE 503 自动降级 + 双语安全 Prompt）、`FollowUpSheet` 流式接入（停止/重试/10 轮上限）、Netlify `ai-follow-up.mts` 代理骨架与限流/校验测试（45/45 单测、tsc+build、18/18 e2e 全通过） | `design/screenshots/v3/p2/`、`.env.example` |
| 2026-12-05 15:26 | v3 / P4-1..P4-3 | Execution | 完成 PWA 离线/Manifest/iOS 启动屏/更新 Toast（`[P4-1]`）、全站安全区/≥44px 热区/16px 输入防缩放/`100dvh`（`[P4-2]`）、`BrowserRouter` + `React.lazy` + 拆分纯数学 `dailyGanzhi.ts` + AVIF/WebP 响应式图（3.5–27.5 KB）+ Fontsource 子集裁剪（`[P4-3]`）。首屏 JS gzip：`678.41 kB` → `197.65 kB`（**-70.9%**）；Lighthouse Mobile（`/today`）：Perf 91 / A11y 100 / BP 100；46/46 单测、18/18 e2e 全通过 | `design/screenshots/v3/p4/`、`app/public/_redirects` |
| 2026-12-05 15:33 | v3 / P5-1..P5-6 | Execution | 完成根目录 `netlify.toml` 与导入指南（`[P5-1]`）、双语 `/privacy` 与 `/terms` 页及页脚入口（`[P5-2]`）、`1200×630` `og-share.png` / SEO Meta / `robots.txt` / `sitemap.xml` / 桌面端根路径 Showcase 分流（`[P5-3]`）、`src/analytics/index.ts` 无操作埋点与 Plausible 开关（`[P5-4]`）、GitHub Actions CI（`[P5-5]`）、文档同步（`[P5-6]`）。48/48 单测、18/18 e2e 全通过；Lighthouse Mobile（`/today`）：Perf 91 / A11y 100 / BP 100 / SEO 100 | `design/screenshots/v3/p5/`、`netlify.toml`、`.github/workflows/ci.yml` |
