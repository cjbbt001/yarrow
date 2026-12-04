# Yarrow — A Calm Mirror（出海手机端易经占卜产品 Demo）

> 目标：设计并制作一款以**易经（I Ching）为核心**、可延伸至**八字/紫微**的海外移动端占卜交互产品（Mobile-first 网页 Demo）。

## 目录结构

```text
产品测试/
├── docs/
│   ├── 01-competitor-research.md                 # 国内外竞品（含直达链接）与开源库调研
│   ├── 02-product-direction.md                   # 产品方向与四大核心问题草案
│   ├── 03-ia-and-user-flow.md                    # 信息架构（Tab）、优先级与核心流程图
│   ├── 04-prd-and-data-schema.md                 # 精简 PRD 与前端数据结构
│   ├── 05-design-spec.md                         # 视觉风格备选与交互规范（含 AI 禁忌）
│   ├── 06-ai-iteration-log.md                    # AI 协作分工与迭代案例记录（作业第 4 题）
│   ├── 07-dev-plan-and-task-cards.md             # 2 天开发计划与可派发的任务卡（T0–T14）
│   └── 08-execution-guide.md                     # 执行手册：分阶段提示词 + 交接记录
├── app/                                          # 移动端可交互 Web Demo 工程源码
├── design/                                       # 视觉参考、原型草图、页面截图
├── submission/                                   # 最终提交物（≤2 页说明、访问指引、录屏）
└── README.md
```

## 当前进度

- [x] 确定核心方向：易经为核心 + 八字/紫微延伸；目标覆盖 20–45 岁学生及青中年焦虑迷茫群体；Web Demo 形态
- [x] 国内外竞品与开源库调研（含直达链接）
- [x] 建立开发前全套文档骨架（IA / 流程 / PRD / 设计规范 / AI 迭代日志）
- [x] 看完竞品后拍板：切入点、视觉风格、核心玩法与 Tab 终稿（2026-12-04，见 `02` 第三节）
- [x] 文档定稿（IA / PRD / 设计规范）+ 开发计划与任务卡（`07`）
- [x] 确认计划后按任务卡派发，搭建 `app/` 移动端可交互 Web Demo（3 个检查点：样张 / 起卦可玩 / 上线验收）
  - [x] 阶段 1（T0 脚手架 + T1 起卦引擎 + T3 组件库与 `/#/lab` 样张）
  - [x] 阶段 2（T2 开源原文 + T5 现代转译与剧本数据）
  - [x] 阶段 3–6（T4 起卦仪式 → T6 结果页 → T7–T11 页面 → T12 生产包多端 QA，待拖入 Netlify Drop 上线）
- [x] 输出最终提交说明（≤2 页：`submission/README.md`）与演示录屏脚本（`submission/demo-script.md`）
