# Yarrow — 招聘作业最终提交材料包（Submission Package）

> **作品名称**：Yarrow（蓍草）  
> **线上可体验链接（PWA）**：https://yarrow-iching.netlify.app/  
> **GitHub 开源仓库**：https://github.com/cjbbt001/yarrow  
> **投递目标邮箱**：`rip@arkon-tech.com` ； `hazel@arkon-tech.com`

---

## 提交文件清单与用途

1. **[`Yarrow-产品说明.pdf`](./Yarrow-产品说明.pdf) / [`Yarrow-产品说明.md`](./Yarrow-产品说明.md)（核心必交 · 已预排版为严格 2 页 A4 PDF）**
   - 完整覆盖作业要求的全部模块：作品访问与体验说明、出海竞品简析与切入判断、四个核心产品问题（目标人群 / 核心价值 / 差异化优势 / 个人关键设计判断）、5-Tab 信息架构与边界处理、AI 工具协同与真实三轮迭代案例、后续 2 个演进方向 + 潜在踩坑 + 优先级取舍与 MVP 验证指标。
2. **[`email-template.md`](./email-template.md)（投递邮件正文模板 & 提交前自检清单）**
   - 收件人、邮件标题格式、精炼正文摘要（让面试官在打开邮件 30 秒内即抓住作品亮点并点击体验链接）以及附件核对清单。
3. **[`demo-script.md`](./demo-script.md)（可选加分项 · 2 分钟演示录屏分镜脚本）**
   - 按 `0:00 – 2:10` 时间轴编排的线上正式版演示脚本，可直接照此录制 MP4 视频作为体验备份附件。

---

## 本地复现与工程验证命令（供技术复核）

```powershell
cd app
npm install
npm run test    # 运行 56 项单元测试（64 卦引擎、10 万次铜钱/蓍草概率分布、历法、多流派规则、BYOK、JSON 导入导出）
npm run build   # TypeScript 类型检查 + Vite 生产包与离线 PWA 构建
npm run preview # 本地预览生产构建包
```
