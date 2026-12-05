# Yarrow

> 一款面向海外 20–45 岁群体的现代易经占卜与决策复盘 PWA Web 应用（Mobile-first + Desktop Showcase）。  
> **GitHub**：https://github.com/cjbbt001/yarrow  
> **线上部署（Netlify）**：`https://yarrow-iching.netlify.app/`（GitHub `cjbbt001/yarrow` 自动构建与 PR Deploy Previews 已开启）。

## 产品截图（Product Screenshots）

### 桌面端 3D 摇卦仪式（Desktop Showcase & Cast）

![Desktop Cast Ritual](./design/screenshots/v3/p5/desktop-1440/cast-ritual.png)

### 移动端核心界面（Mobile 390px）

| Today · 每日干支气候 | Reading · 本卦与朱砂动爻 | Library · 64 卦交叉速查 |
| :---: | :---: | :---: |
| ![Today](./design/screenshots/v3/p5/mobile-390/today.png) | ![Reading Shifting](./design/screenshots/v3/p5/mobile-390/reading-shifting.png) | ![Library](./design/screenshots/v3/p5/mobile-390/library.png) |

| Journal · 六爻月历复盘 | Chart · 八字与紫微底盘 |
| :---: | :---: |
| ![Journal](./design/screenshots/v3/p5/mobile-390/journal.png) | ![Chart](./design/screenshots/final/chart-390.png) |

## Figma 设计稿与规范（Design System）

以暖宣纸（`#FAF9F5`）、生丝底色、1px 细线与克制的覆盆子朱砂色（单屏 ≤ 5%）构建东方杂志编辑感设计系统：

![Figma Design System](./design/figma.png)

## 后续演进方向（Roadmap）

1. **完善命理板块（紫微斗数与八字决断分析）**：在现有 `Chart` 基础排盘之上，补齐**紫微十二宫联动、四化与大限流年走势**，以及**八字十神生克、喜用神与流年流月决断分析**，与易经起卦形成“长周期命盘底色 × 当下具体抉择”的双层对照。
2. **商业化逻辑优化（单一入口全量解锁）**：避免在全站各处埋设令人反感的付费墙与弹窗拦截，**全站仅保留一处克制的统一开通入口**；免费用户可完整使用基础主流程，开通会员后**自动静默解锁全站所有进阶板块**（深度紫微/八字决断、四流派深度 AI 追问、长期复盘报告等）。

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

