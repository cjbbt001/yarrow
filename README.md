# Yarrow — A Calm Mirror

> 一款面向海外 20–45 岁群体的现代易经占卜与决策复盘 Web 应用（Mobile-first + Desktop Showcase）。  
> **GitHub**：https://github.com/cjbbt001/yarrow

## 目录结构

```text
├── docs/
│   ├── 01-competitor-research.md     # 竞品与开源库调研
│   ├── 02-product-direction.md       # 产品定位与核心价值
│   ├── 03-ia-and-user-flow.md        # 信息架构（5 Tab）与核心流程
│   ├── 04-prd-and-data-schema.md     # 技术栈、PRD 与数据结构
│   ├── 05-design-spec.md             # v2 设计规范库（Anthropic 暖纸 × 东方材质 × 3D/Shader）
│   ├── 06-ai-iteration-log.md        # AI 协作分工与迭代案例记录
│   ├── 07-dev-plan-and-task-cards.md # v1 归档与 v2 升级路线图
│   └── 08-execution-guide.md         # 执行进度与交接记录
├── app/                              # Vite + React + TS Web 应用源码
├── design/                           # 视觉参考与多端 QA 截图
├── submission/                       # 最终提交说明与 2 分钟录屏脚本
└── README.md
```

## 本地运行

```powershell
cd app
npm install
npm run test    # 22 项单元测试（64 卦、10 万次分布、历法、双语校验）
npm run dev     # 本地开发预览
npm run build   # 构建生产包至 app/dist
```

## AI 环境变量（通用 OpenAI 兼容接口，默认 DeepSeek）

未配置 `AI_API_KEY` 或 `VITE_AI_MODE=mock` 时，追问自动降级为本地流式 Mock；配置环境变量并设置 `VITE_AI_MODE=remote` 即可切换为线上代理（见 `.env.example`）：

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

- [x] **v1 功能全链路闭环**：Today 干支、Cast 6 爻仪式（铜钱 / 蓍草）、Reading 变卦与 AI 追问、Journal & Echo 回访、Library 64 卦检索、Chart 八字/紫微排盘、全站 `EN / 中文` 实时切换
- [x] **多端 QA 与开源发布**：22/22 单元测试与生产构建通过，已推送 GitHub
- [ ] **v2 视觉与体验升级（进行中）**：
  - [x] 定稿 v2 规范库（Anthropic 编辑排版 × 宣纸/生丝/淡竹质感 × R3F 3D 铜钱/水墨 Shader）并精简文档
  - [ ] 连接 Figma（TalkToFigma）绘制规范库与核心关键屏原型待确认
  - [ ] 落地 v2 UI 重构、3D 古铜钱/Shader 动效与桌面端宣传页，并部署 Netlify Drop
