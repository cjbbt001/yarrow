# Yarrow v3 · 产品化执行计划

> **执行方**：Gemini　**规划方**：Claude　**基线**：`main@df9a18e`（22/22 单测通过，`tsc` 无报错）
> **目标**：把 Demo 做成可正式上线的移动端产品（PWA），部署到 Netlify。AI 部分先做成可替换的占位实现。

---

## 〇、已确认决策

| # | 事项 | 决策 |
| :-- | :-- | :-- |
| D1 | 移动端形态 | **PWA** 优先上线（可添加到主屏、全屏运行、离线可用）；以后用 Capacitor 打包上架，现在不做 |
| D2 | 托管 | **Netlify 关联 GitHub 自动部署**，PR 生成预览链接；暂用 `*.netlify.app` 子域名；AI 代理用 Netlify Functions |
| D3 | 付费 | **全部功能免费开放**；代码里保留权益层（entitlement）占位，界面上不出现 Plus 或 Paywall |
| D4 | Demo 遗留 | 示例场景只保留为**问题模板**（只填问题，不预设结果）；**删除假日记**，新用户从空白开始 |
| D5 | 52 卦内容 | 由 Gemini 按已有 12 卦的风格起草，对照公有领域原文生成审核表，用户分批抽查 |
| D6 | AI 接入 | 做成**通用的 OpenAI 兼容接口**（baseURL / key / model 可配置），**默认 DeepSeek** |

## 执行规则（Gemini 必读）

1. **每张任务卡单独一个 commit**，提交信息格式为 `type(scope): 描述 [卡号]`，例如 `fix(cast): ... [P0-1]`。
2. 每张卡完成后都要跑 `npm run test && npm run build`，两者都通过才能进入下一张卡。改到测试的卡要同步更新测试，**不能删测试来让它通过**。
3. **不得改动起卦概率逻辑**（`engine/cast.ts` 里的 `castLine / castCoins / castYarrow`）。10 万次分布测试必须一直通过。
4. 所有新增的用户可见文案都要同时写进 `i18n/ui.ts` 的 EN 和 ZH，不允许写死英文。
5. 每个阶段结束后，在 `docs/08-execution-guide.md` 追加一行交接记录，并把截图存到 `design/screenshots/v3/<阶段>/`。
6. 遇到计划没覆盖到的设计取舍就停下来，向用户确认，不要自己决定。

---

## P0 · 视觉 Bug 修复（最高优先级）

### P0-1 铜钱舞台：不裁切、居中、阴影和方孔

**根因**
- 画布固定为 `h-[220px]`，被 `justify-between` 顶到舞台最上方（[RitualStep.tsx#L243-L269](file:///e:/Code/产品测试/app/src/pages/Cast/RitualStep.tsx#L243-L269)）。
- 抛掷时最高点 `y≈2.05+0.32`，超出了相机视锥（`[0,5.4,3.3]`，fov 36），再被外层 `overflow-hidden` 裁掉（[BronzeCoinsStage.tsx#L274-L276](file:///e:/Code/产品测试/app/src/components/webgl/BronzeCoinsStage.tsx#L274-L276)）。
- 阴影半径 0.84，比铜钱的 0.74 大，形成一圈灰环（[#L161](file:///e:/Code/产品测试/app/src/components/webgl/BronzeCoinsStage.tsx#L161)）。
- 钱身孔半宽 0.20，贴图孔半宽 0.23，尺寸不一致（[#L33](file:///e:/Code/产品测试/app/src/components/webgl/BronzeCoinsStage.tsx#L33) / [#L59](file:///e:/Code/产品测试/app/src/components/webgl/BronzeCoinsStage.tsx#L59)）。

**做法**
1. RitualStep：舞台容器加 `relative`；`BronzeCoinsStage` 改成 `absolute inset-0` 铺满舞台；读数和按钮放进底部的 `absolute` 浮层里（`z-10`）。
2. BronzeCoinsStage：新建 `<CameraRig>` 组件，用 `useThree().size` 读出宽高比，按包围盒自动适配相机：
   - 包围盒：x ∈ [-1.9, 1.9]，z ∈ [-1.3, 1.7]，y ∈ [0, 弹跳最高点]。
   - 算出能装下整个包围盒的相机距离，留 12% 余量。宽高比变化时（`resize`）重新计算。
   - 视觉中心：底部浮层大约占 120px，把 `lookAt` 的目标往上偏移对应的世界距离，让铜钱落在「舞台去掉浮层」后的区域中心。
3. 抛掷轨迹：最高点降到约 1.1–1.3，同时让 z 先向镜头方向移动 +0.6 再回落，靠透视放大来表现上抛感。三段弹跳的时间节奏保持不变，因为它和 `readoutAt / drawAt / finishAt` 是对齐的。
4. 阴影：用 CanvasTexture 生成径向渐变（中心 `rgba(20,20,19,0.22)`，边缘透明），圆半径改为 0.78；`opacity` 随高度衰减的逻辑保留。
5. 两处方孔尺寸统一为 0.2。
6. `CoinsVectorFallback`（动效减弱模式）：SVG 改成 `preserveAspectRatio="xMidYMid meet"` 并铺满舞台，三枚钱整体居中。
7. 静止时的结果面朝向必须和 `currentCast.coins` 一致，现有逻辑不能被破坏。

**验收**
- 390×844、412×915、1440×900（桌面端居中的手机容器）三档视口下连续抛 6 次，铜钱全程不被裁切，静止时位于视觉中心。
- 没有灰色光圈，方孔干净。
- 动效减弱模式下的降级图同样居中。

### P0-2 卦象线条：无失真重写

**根因**
- `InkFilter` 用了 `feDisplacementMap`（scale 2），会直接改变爻线的几何轮廓（[InkFilter.tsx#L19-L32](file:///e:/Code/产品测试/app/src/components/hexagram/InkFilter.tsx#L19-L32)）。
- `lg` 和 `md` 尺寸都套了这个滤镜（[HexagramGlyph.tsx#L98](file:///e:/Code/产品测试/app/src/components/hexagram/HexagramGlyph.tsx#L98)）。
- RevealStep 用 CSS `scale: 1.25` 放大卦象，失真跟着放大（[RevealStep.tsx#L53](file:///e:/Code/产品测试/app/src/pages/Cast/RevealStep.tsx#L53)）。
- `sm` 尺寸是 3.5px，落在半像素上。

**做法**
1. 删除 `InkFilter.tsx` 和所有 `filter=` 引用。
2. 尺寸表改成全整数，并新增 `xl`：

   | size | width | stroke | gapY | dotR | dotOffset |
   | :-- | :-- | :-- | :-- | :-- | :-- |
   | xl | 200 | 12 | 12 | 4 | 14 |
   | lg | 160 | 10 | 10 | 3 | 12 |
   | md | 108 | 8 | 7 | 3 | 10 |
   | sm | 44 | 4 | 4 | 2 | 6 |

3. 爻线用 `<rect x y width height>` 绘制，`y` 取整数（`visualRow * (stroke+gap)`），`shape-rendering="crispEdges"`。阴爻的中间空档 `yinGap = round(width*0.18)`，左右两段宽度取整，保证左右对称。
4. 动画：每根爻线用 `motion.rect`，`style={{ transformOrigin: 'left center', transformBox: 'fill-box' }}`，`scaleX` 从 0 到 1；阴爻右半段延迟 0.22s。不再使用 `strokeDashoffset`。
5. 「墨感」最多只能用不改变几何的方式实现：给 `<rect>` 填一个极淡的 `<pattern>` 噪点纹理，或者 `fill-opacity` 设为 0.94–1。**禁止任何 displacement。**
6. RevealStep 改用 `size="xl"`，去掉 `scale` 动画，只保留 `y` 位移和 `opacity`。

### P0-3 全量检查所有绘制组件

逐个检查下面的调用点：尺寸是否合适、是否被 CSS 缩放、是否模糊或变形、中英文切换时布局是否正常。

| 文件 | 检查项 |
| :-- | :-- |
| `pages/Cast/RitualStep.tsx#L330` | md 卦象 + 空位虚线引导 |
| `pages/Cast/RevealStep.tsx#L56` | 换成 xl |
| `components/reading/ReadingHeader.tsx#L48` | lg |
| `components/reading/ShiftingTo.tsx#L71, #L104` | 本卦和变卦并排时的宽度 |
| `pages/Library/index.tsx#L105, #L152` | 列表里的 sm、md |
| `pages/Journal/index.tsx#L118` | sm |
| `components/webgl/ShowcaseStage3D.tsx#L71` | 3D 场景里的 HTML 卦象，是否有 transform 缩放 |
| `pages/Lab.tsx` | 样张页，P1 会删掉，这里只确认不报错 |
| `components/cast/Coin.tsx`、`BambooTube.tsx`、`YarrowBundle.tsx` | 线条和描边是否锐利；没被引用的组件直接删除 |
| `components/webgl/InkWashCanvas.tsx` | 背景水墨是否压暗前景、是否有锯齿 |

### P0-4 Playwright 视觉基线

- 新增开发依赖 `@playwright/test`，以及 `npm run e2e` 和 `npm run e2e:update` 两条脚本。
- 用例：Today、Cast 问题页、Cast 起卦中（mock 掉 `Math.random` 以固定结果）、Reveal、Reading、Library、Journal。每个用例在三档视口下截图。
- 基线截图提交到仓库，同时复制一份到 `design/screenshots/v3/p0/` 给用户验收。

**P0 阶段验收**：用户确认截图之后再进入 P1。

---

## P1 · 去 Demo 化与产品化

### P1-1 删除 Demo 开关和假数据
- `Settings` 类型删除 `demoMode`、`simulateSubscribed`。删除 `journal.seed.json`、`hydrateSeedRecords`、`seedJournalIfNeeded` 以及所有调用点（`Today.tsx`、`Journal/index.tsx` 等）。
- `scenarios.json` 删掉 `demoCast` 字段，`Scenario` 类型同步修改。AskStep 去掉 `seededValues` 和 demo 标签，RitualStep 和 `ActiveCastSession` 删掉 `seededValues`。
- `engine` 里的 `seededCast` **保留**，测试要用。
- 设置页删掉「Review」整个分区和 Lab 入口；路由删掉 `/lab`，同时删除 `Lab.tsx`。
- i18n 删除对应的废弃 key。

### P1-2 权益层占位，Paywall 下线
- 新建 `src/entitlements/index.ts`：
  ```ts
  export type Feature = 'shifting' | 'followUp' | 'patterns' | 'blueprint';
  export function useEntitlement(feature: Feature): { unlocked: boolean } // 当前恒为 true
  ```
- `Paywall.tsx` 改名为 `Gate.tsx`：`unlocked` 为 true 时直接渲染 children；为 false 时只渲染一个中性的占位（以后再做付费墙）。界面上不再出现任何 Plus、价格或解锁相关的文案。
- 替换 ShiftingTo、FollowUpSheet、Journal、Chart 中的 4 处用法。

### P1-3 store 版本迁移
- `persist` 加上 `version: 2` 和 `migrate`。迁移内容：删除 `demoMode`、`simulateSubscribed`；从 `journal` 里过滤掉 `id` 以 `seed-` 开头的记录；删除 `journalSeeded`。
- 新增单测：用 v1 格式的数据走一遍迁移，验证结果正确。

### P1-4 空状态与免责声明
- 日记为空：插图或卦象线稿 + 一句引导 + 「开始第一次起卦」按钮。
- Today 上没有到期的 Echo 时，对应模块隐藏或显示一句平和的提示。
- 命盘未填写时显示引导卡片。
- Onboarding 最后一页和设置页底部加上免责声明：「Yarrow 用于自我反思，不构成医疗、法律、财务或心理专业建议」（EN 和 ZH 都要）。

### P1-5 手动起卦（Manual）
- 设置页启用 `manual` 选项。
- RitualStep 中 `castMethod === 'manual'` 时：每一爻显示三枚可点击切换正反面的铜钱，加一个「记录此爻」按钮，值由 `coinsToValue` 计算。走现有的 `onLineCast` 流程。
- record 的 `method` 字段新增 `'manual'`，并同步类型和 i18n。
- 单测：三枚铜钱的每种组合都能映射到正确的 6/7/8/9。

### P1-6 日记导出和导入
- 设置页新增「导出数据（JSON）」和「导入数据」。
- 导入时校验 schema，同 id 的记录以较新的为准，导入前弹出确认。

### P1-7 i18n 与可访问性查漏
- 起卦按钮的 `aria-label`（[RitualStep.tsx#L287-L291](file:///e:/Code/产品测试/app/src/pages/Cast/RitualStep.tsx#L287-L291)）、AppShell 里的 `"Switch language"` 和 `"Overview"` 等写死的英文改走 i18n。
- 用脚本扫描 `src/**/*.tsx` 中 JSX 里出现的英文字面量，逐一处理。
- `<html lang>` 跟随当前语言动态设置。

### P1-8 全局错误边界
- 新建 `AppErrorBoundary`：出错时显示友好页面和「重新加载」按钮，并调用 `reportError()` 占位函数（目前只 `console.error`，以后接 Sentry）。

---

## P2 · AI 占位架构（通用接口，默认 DeepSeek）

### P2-1 前端接口
新建 `src/ai/`：
```ts
// types.ts
export interface AIMessage { role: 'system' | 'user' | 'assistant'; content: string }
export interface AIContext { hexagramId: number; relatingId?: number; changingLines: number[]; question: string; locale: 'en' | 'zh' }
export interface AIProvider {
  followUp(ctx: AIContext, history: AIMessage[], signal?: AbortSignal): AsyncIterable<string>; // 流式文本块
}
```
- `mockProvider.ts`：优先匹配现有 `followups.json` 的脚本，匹配不到就用通用回复。按 2–4 个字一块输出，块间隔 25ms，模拟流式效果。
- `remoteProvider.ts`：`POST /api/ai/follow-up`，解析 SSE（`data: {delta}` / `data: [DONE]`）。
- `index.ts`：由 `import.meta.env.VITE_AI_MODE`（`mock` | `remote`，默认 `mock`）决定使用哪个实现，导出 `getAIProvider()`。
- `prompts.ts`：system prompt 模板（中英双语），内容包括：语气克制、以反思为导向、不做宿命论断言、遇到医疗/法律/自伤话题时引导求助。上下文注入卦名、卦辞、动爻和现代解读。

### P2-2 追问 UI 接入
- FollowUpSheet 改为调用 `getAIProvider().followUp()`，删掉本地的打字机定时器，直接渲染流式文本。
- 补齐各种状态：加载中（光标闪烁）、可中断（AbortController，有「停止」按钮）、出错后可重试、单次会话限 10 轮（超过后提示开启新问题）。
- 预设追问的芯片按钮保留。

### P2-3 Netlify Function 代理骨架
- `netlify/functions/ai-follow-up.ts`（或 `.mts`）：使用 OpenAI 兼容的 `/chat/completions` 接口，`stream: true`，原样转发 SSE。
- 环境变量（写进 `.env.example` 和 README）：
  ```
  AI_BASE_URL=https://api.deepseek.com
  AI_API_KEY=
  AI_MODEL=deepseek-chat
  AI_MAX_TOKENS=600
  ```
- 限流：按 IP 每分钟 10 次（先用内存实现，并注明以后改用 Netlify Blobs 或 Upstash）。请求体大小上限 8KB，校验 `history` 长度。
- 没有配置 `AI_API_KEY` 时返回 503，前端自动降级到 mock。
- 本卡**不要求真实调通**，只要求代码结构完整、类型检查通过，并且本地 `netlify dev` 下能返回 503 降级。

---

## P3 · 52 卦内容补全（可与 P2、P4 并行）

### P3-1 起草
- 目标：`hexagrams.modern.json` 中 `curated: false` 的 52 卦，补齐 `reassurance / modernSummary / actionAdvice / lines[6]`。字段结构、字数上限和语气严格对齐已有 12 卦（参照 `id: 1, 3, 49, 52`）。
- 中文版写进 `i18n/contentZh.ts` 的对应结构。
- 每一条都要对照 `hexagrams.base.json` 中的原文和 Legge 1882 译文，不得编造原文没有的含义；禁用宿命和恐吓类词汇（沿用现有 data.test 的禁词表）。
- **分 4 批提交**，每批 13 卦，按卦序 1–64 排列，跳过已完成的。每批完成后把 `curated` 改为 `true`。

### P3-2 审核表
- 每批同时追加 `src/data/REVIEW.md` 的对照表，三列：原文 / Legge → 现代转译 → 对照说明。
- 每批提交后暂停，等用户抽查确认后再继续下一批。

### P3-3 测试
- `data.test.ts` 和 `i18n.test.ts` 中的 `CURATED_IDS` 改为 1–64 全量，字段完整性和禁词校验覆盖全部 64 卦。
- 业务代码里 `curated` 为 false 时的降级分支保留，作为兜底。

---

## P4 · PWA 与性能

### P4-1 PWA
- 接入 `vite-plugin-pwa`（`registerType: 'prompt'`）：manifest 中 name 为 `Yarrow`，short_name 为 `Yarrow`，theme 和 background 颜色取 `--paper`，`display: standalone`。
- 图标：192、512、maskable 512，以及 apple-touch-icon 180。可以用 image-generator 出图，或用 SVG 卦象图形导出。
- 准备 iOS 启动屏，`index.html` 加上 `apple-mobile-web-app-capable` 和 `status-bar-style` 等 meta。
- Service Worker 预缓存所有静态资源和数据 JSON，保证离线可以完整起卦和查看日记。有新版本时弹 toast 提示刷新。

### P4-2 移动端细节
- 顶栏、TabBar 和底部浮层都要适配 `env(safe-area-inset-*)`。
- 所有可点击元素不小于 44×44px，重点检查语言切换按钮、齿轮图标和芯片按钮。
- 输入框聚焦时 iOS 不能自动缩放（`font-size ≥ 16px`）。
- 页面高度统一用 `100dvh`，检查 iOS Safari 地址栏伸缩时布局是否正常。

### P4-3 路由与性能
- `HashRouter` 改为 `BrowserRouter`，新增 `public/_redirects`（`/* /index.html 200`）；`vite.config` 的 `base` 改为 `/`。
- 路由级懒加载：Cast（three）、Chart（iztro/tyme4ts）、Showcase 改用 `React.lazy` 加 `Suspense`，fallback 用宣纸底色骨架屏。
- 两张 jpg 转成 WebP（加 AVIF），提供 `srcset`，目标每张小于 150KB。
- 字体只保留实际用到的字重子集。

**验收**：Lighthouse 移动端 Performance ≥ 85、Accessibility ≥ 95、PWA 可安装；首页首屏 JS（gzip）比基线下降 50% 以上。基线数据由 Gemini 在 P4 开始前先测一次并记录下来。

---

## P5 · 正式上线

### P5-1 Netlify 部署配置
- 根目录新增 `netlify.toml`：`base = "app"`，`command = "npm run build"`，`publish = "dist"`，`functions = "netlify/functions"`；设置 Node 版本；静态资源加长缓存 header，`index.html` 设为 `no-cache`。
- 在 README 写清操作步骤：在 Netlify 后台 Import from GitHub，选择仓库 `cjbbt001/yarrow`，打开 Deploy Previews。**这一步需要用户自己在 Netlify 网页上授权**，Gemini 只负责准备配置和说明文档。

### P5-2 法务页面
- 新增 `/privacy` 和 `/terms` 两个路由（中英双语），从设置页底部和桌面端页脚都能进入。
- 隐私政策要点：数据默认只存在本机；启用 AI 追问时，问题文本会发送给第三方模型服务商（DeepSeek）；所用统计服务不使用 cookie。

### P5-3 SEO 与分享
- `index.html` 补齐 title、description、OG 和 Twitter card（需要一张 1200×630 的分享图）、canonical、favicon。
- 新增 `robots.txt` 和 `sitemap.xml`，至少包含 `/`、`/showcase`、`/library`、`/privacy`、`/terms`。
- 桌面端访问根路径时展示 Showcase 宣传页，入口按钮进入应用；移动端访问根路径直接进入应用（Onboarding 或 Today）。

### P5-4 统计埋点占位
- 新建 `src/analytics/index.ts`，提供 `track(event, props)`，目前什么都不做。在关键节点埋点：onboarding_complete、cast_start、cast_complete、reading_view、followup_send、journal_save、echo_complete。
- 预留 Plausible 的 script 开关（`VITE_PLAUSIBLE_DOMAIN`，有值才注入）。

### P5-5 CI
- 新增 `.github/workflows/ci.yml`：在 PR 和 push 到 main 时运行 `npm ci`、`test`、`build`、`e2e`（Playwright 使用 chromium）。

### P5-6 上线冒烟测试与文档
- 在线上地址用 iPhone Safari、Android Chrome、桌面 Chrome 走完全流程：Onboarding → 起卦（铜钱、蓍草、手动）→ Reading → 追问（mock）→ 保存日记 → 导出数据 → 添加到主屏后离线打开。
- 更新 `README.md`（线上链接、运行与部署说明、环境变量）、`docs/07`（路线图改为 v3）、`docs/08`（交接记录）。

---

## 附录 A · 需要同步修改的测试

| 测试 | 修改 |
| :-- | :-- |
| `tests/smoke.test.ts#L13-L15` | 删掉 `simulateSubscribed` 的断言，改成断言 `castMethod` 和 `locale` |
| `tests/data/data.test.ts#L90-L109` | Demo 剧本测试改为直接用 `seededCast([...])` 加固定数组，验证 `buildHexagram`，不再依赖 `scenarios.demoCast` |
| `tests/data/data.test.ts#L111-L119` | 删除 journal seed 的断言 |
| `tests/data/data.test.ts#L19-L64`、`tests/i18n.test.ts#L11-L22` | P3 完成后 `CURATED_IDS` 改为 1–64 |
| 新增 | store 迁移、手动起卦映射、导入导出 schema、AI mock provider 流式输出 |

## 附录 B · 交付顺序与检查点

```mermaid
flowchart LR
  P0["P0 视觉修复"] -->|"用户确认截图"| P1["P1 产品化"]
  P1 --> P2["P2 AI 占位"]
  P1 --> P3["P3 内容 4 批"]
  P1 --> P4["P4 PWA 与性能"]
  P2 --> P5["P5 上线"]
  P4 --> P5
  P3 -->|"每批用户抽查"| P5
```

| 检查点 | 需要用户做什么 |
| :-- | :-- |
| P0 结束 | 看三档视口截图，确认铜钱和卦象已经修好 |
| P3 每批结束 | 抽查 13 卦的现代转译 |
| P5-1 | 在 Netlify 网页上授权 GitHub 并导入仓库 |
| 以后接入 AI | 在 Netlify 环境变量里填 `AI_API_KEY`，把 `VITE_AI_MODE` 设为 `remote` |
