# Yarrow — A Calm Mirror

> 一款面向海外 20–45 岁群体的现代易经占卜与决策复盘 PWA Web 应用（Mobile-first + Desktop Showcase）。  
> **GitHub**：https://github.com/cjbbt001/yarrow  
> **线上部署（Netlify）**：`https://yarrow-iching.netlify.app/`（GitHub `cjbbt001/yarrow` 自动构建与 PR Deploy Previews 已开启）。

## 目录结构

```text
├── docs/
│   ├── 01-competitor-research.md     # 竞品与开源库调研
│   ├── 02-product-direction.md       # 产品定位与核心价值
│   ├── 03-ia-and-user-flow.md        # 信息架构（5 Tab）与核心流程
│   ├── 04-prd-and-data-schema.md     # 技术栈、PRD 与数据结构
│   ├── 05-design-spec.md             # v2/v3 设计规范库（Anthropic 暖纸 × 东方材质 × 3D/Shader）
│   ├── 06-ai-iteration-log.md        # AI 协作分工与迭代案例记录
│   ├── 07-dev-plan-and-task-cards.md # v1/v2 归档与 v3 产品化上线路线图
│   ├── 08-execution-guide.md         # 执行进度与交接记录
│   └── 09-v3-productization-plan.md  # v3 产品化详细执行方案
├── app/                              # Vite + React + TS + PWA Web 应用源码与 Netlify Functions
├── design/                           # 视觉参考与多端 QA 截图（含 v3 P0–P5 视觉基线）
├── submission/                       # 最终提交说明与 2 分钟录屏脚本
├── netlify.toml                      # Netlify 构建、缓存策略与 Serverless Functions 配置
├── .env.example                      # AI 代理与匿名统计环境变量示例
└── README.md
```

## 本地运行

```powershell
cd app
npm install
npm run test    # 56 项单元测试（64 卦全量、10 万次分布、历法、迁移、手动起卦、多流派 AI、BYOK、日历与统计）
npm run dev     # 本地开发预览
npm run build   # 构建生产包至 app/dist（含 PWA Service Worker 与 Manifest）
npm run e2e     # Playwright 跨三档视口（390×844 / 412×915 / 1440×900）18 项端到端校验
```

## AI 环境变量与用户自带 Key（BYOK）

默认通过 Netlify Edge/Functions 代理接入 DeepSeek（OpenAI 兼容格式，`VITE_AI_MODE=remote`）；未配置 `AI_API_KEY` 或设 `VITE_AI_MODE=mock` 时自动降级为本地规则与流式 Mock（见 `.env.example`）。同时支持访客在「设置」或解卦 AI 面板中填写自己的 OpenAI 兼容 API Key（仅存于本机 `localStorage` `yarrow-ai-byok`，直连模型服务商，不随日记 JSON 导出）：

```env
VITE_AI_MODE=mock
AI_BASE_URL=https://api.deepseek.com
AI_API_KEY=
AI_MODEL=deepseek-chat
AI_MAX_TOKENS=600
```

## Netlify 部署步骤（GitHub 自动部署 + Deploy Previews）

1. 登录 [Netlify](https://app.netlify.com/)，点击 **Add new site → Import an existing project → Deploy with GitHub**。
2. 在 GitHub 授权页面选择仓库 `cjbbt001/yarrow`（需用户在 Netlify 网页端亲自完成 GitHub 授权）。
3. 确认构建配置（已由根目录 [`netlify.toml`](./netlify.toml) 自动预填）：
   - **Base directory**：`app`
   - **Build command**：`npm run build`
   - **Publish directory**：`app/dist`
   - **Functions directory**：`app/netlify/functions`
4. 在 **Site configuration → Build & deploy → Continuous deployment** 中开启 **Deploy Previews**（PR 自动生成预览链接）。
5. 可选环境变量（**Site configuration → Environment variables**）：
   - 接入真实 AI 追问：`VITE_AI_MODE=remote`、`AI_API_KEY=<你的 Key>`（可选 `AI_BASE_URL`、`AI_MODEL`）。
   - 开启匿名统计：`VITE_PLAUSIBLE_DOMAIN=<你的域名>`。

## 当前进度

- [x] **v1/v2 核心架构**：Today 干支、Cast 6 爻仪式（R3F 3D 铜钱 / 蓍草 / 水墨 Shader）、Reading 变卦与追问、Journal & Echo 回访、Library 64 卦检索、Chart 八字/紫微排盘、全站 `EN / 中文` 实时切换
- [x] **v3 · P0 视觉基线与 E2E**：铜钱舞台自适应相机与阴影、整数网格 `HexagramGlyph`、Playwright 390/412/1440 视觉基线
- [x] **v3 · P1 去 Demo 化与产品化**：清理种子/Demo 开关、空白启动、手动物理起卦录入、Store v2 迁移、JSON 导出导入、全量 JSX 双语化与全局 `AppErrorBoundary`
- [x] **v3 · P2 通用 AI 代理占位**：前端流式 `AIProvider`（Mock / Remote 503 降级）、`FollowUpSheet` 停止/重试/10 轮上限、Netlify Function 代理骨架与限流校验
- [x] **v3 · P4 PWA 与性能优化**：`vite-plugin-pwa` 离线缓存与更新提示、全站安全区 / ≥44px 热区 / 16px 输入、`BrowserRouter` + 路由懒加载 + AVIF/WebP + 字体裁剪（首屏 JS gzip -70.9%）
- [x] **v3 · P5 正式上线就绪**：`netlify.toml` 部署配置、双语 `/privacy` 与 `/terms`、OG/Twitter 分享卡片与 `sitemap.xml`、无 Cookie 统计占位（GitHub Actions CI 配置另存于 `backup/p5-ci` 分支）
- [x] **v3 · P3 六十四卦现代转译全量补全**：64 卦 × 6 爻（384 爻）现代中英解读全部完成并生成对照审核表 [`app/src/data/REVIEW.md`](./app/src/data/REVIEW.md)
- [x] **v3 · 上线后产品打磨**：乾隆通宝/满文宝泉局 3D 无穿模铜钱、朱熹/京房纳甲/梅花/现代多流派解卦与 DeepSeek 线上实连、用户自带 API Key（BYOK）、手记月历视图及两字卦印章自适应（`yarrow-iching.netlify.app` 已公开上线并通过真机验收）
