English version: [README.md](README.md)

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
## 目录结构

```text
├── app/                              # Vite + React + TS + PWA Web 应用源码与 Netlify Functions
├── design/                           # Figma 设计系统与 README 引用的核心产品截图
├── submission/
│   ├── Yarrow-产品说明.md            # 产品说明（Markdown）
│   └── Yarrow-产品说明.pdf           # 产品说明（A4 PDF）
├── netlify.toml                      # Netlify 构建、缓存策略与 Serverless Functions 配置
├── .env.example                      # AI 代理与匿名统计环境变量示例
├── README.md
└── README.zh-CN.md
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
