# 中国医疗指南（China Medical Guide / CareAtlas）｜项目总览

> 整合日期：2026-12-06。本目录（`/Volumes/C盘/Users/项目/中国医疗指南`）是本项目**唯一的工作目录**，同时也是 GitHub 私有仓库 [`q413810884-png/china-medical-guide`](https://github.com/q413810884-png/china-medical-guide) 的本地克隆。
> 原分散在桌面、`/Users/liyue/Documents/ChatGPT/google关键词/careatlas`、`/Volumes/C盘/AI工作区/`、`/Volumes/D盘/项目资料归档/中国医疗指南` 及其他项目证据目录中的散落副本，已全部甄别并整合至本目录（清单见 [`项目资料/资产整合清单.md`](项目资料/资产整合清单.md)）。

## 1. 一句话与核心状态
面向来华就医外国人的英文信息站：免费指南（预约、费用、行前准备）引流 → USD 5 / 168 小时的医院与疾病覆盖信息查询。**只卖信息，不代挂号、不对接医院、不提供治疗。**

| 项 | 核实状态（截至 2026-12-06） |
| --- | --- |
| 正式网站 | https://careatlas-china-liyue.exquisitegem1.chatgpt.site/ |
| 托管平台 | ChatGPT Sites（项目 ID 见 `.openai/hosting.json`：`appgprj_6afa3f1f58648191b7d60b8676cfa244`，D1：`DB`）；GitHub 仅作私有备份 |
| 线上版本 | **v121**（2026-12-06 08:04 北京时间发布，部署 `appgdep_6b14a69c8fe88191a29390f0fe8a835e`，Sites commit `c77a62ad`，回执见 `05-运营与搜索证据/20261206-v121发布回执.json`），与本仓库 `main` 网站源码完全一致 |
| 收款与订单 | Dodo Payments（USD 5 / 168h，不自动续费）；12-06 后台 Live 模式下 Payments 仍空，Sites LIVE 库仍仅 1 笔 `checkout_ready`（无 payment_id），权限与退款均 0，**可确认收入 USD 0** |
| 搜索收录 | Google Search Console 已验证；12-06 效果报告覆盖至 12-03（累计 **8 次曝光、0 次点击**）；首页已索引、sitemap 发现 7 条、4 篇指南仍未编入索引；12-06 单次提交首页时遇 Google 每日配额上限，待次日继续提交 4 篇指南 |
| 视频获客 | 12-03 在 YouTube（频道 `@yueliyue-f7s`）公开发布 2 条英文 Shorts：12-06 实读 `jAOEY0Zvocs` 累计 **12 次观看**、`OTy9xPmoMHI` 累计 **36 次观看**（近 48h 27 次、26 次来自 Shorts 动态）；12-06 已将频道头图 `Free China Hospital Guide` 链接调至第 1 位并在两条 Shorts 下发布引导评论（置顶需频道主完成 Studio 一次性高级功能验证） |
| 自动巡检 | Sites 每日 09:00 巡检当前为停用（`is_enabled=false`，自 11-26 起已停用），不影响发布或收款；需先确认接手人与接收位置并手动跑通一次再决定恢复 |
| 项目定位 | 第二梯队（Huda 互搭为核心）；2026-12-03 李越定为**公司首笔收入优先线** |
| 硬边界 | 零预算、不自动外联、不擅开收款或真实订单、密钥只由李越本人经安全输入填写 |

## 2. 目录结构
```
中国医疗指南/
├── 项目总览-START-HERE.md      ← 本文件
├── README.md / *.md            网站技术与运营文档（QA、PAYMENTS、ACQUISITION、LAUNCH-READINESS…）
├── public/ worker/ src/ db/ drizzle/ scripts/ tests/ content/ dist/   线上 v121 完整源码
└── 项目资料/
    ├── 00-交接与决策/          2026-12-06 最新权威交接（含 3 份手册）、11-26 交接、工作体系项目卡、Obsidian 决策与会话
    ├── 01-验收与基线报告/      11-26 搜索/验收/执行单、12-01/12-03 CMP 快照、首页双入口验收、核心增长落地验收
    ├── 02-获客推广素材/        社媒套图与短视频（YouTube/TikTok/IG/FB/Reddit）、零预算推广稿与样片、渠道审片
    ├── 03-官方来源资料/        眼科价格表与预约截图等官方原始来源（PDF/XLSX/PNG/JPG）
    ├── 04-UI设计方案/          历次 UI 方案与桌面/移动端设计截图
    ├── 05-运营与搜索证据/      12-03/12-04 发布/YouTube/GSC/Dodo 回执、12-04 流量快照、v120 回执、11-26 验收证据
    ├── 06-补丁存档/            历次未上线或已存档候选补丁原件（含 sticky-header anchor 补丁等）
    ├── 07-AI记忆摘录/          Codex / Claude 关于本项目的关键记忆摘录
    └── 资产整合清单.md         全盘搜索、整合去向、清理清单与保留边界
```

## 3. Git 分支全景
| 分支 | 内容 | 状态 |
| --- | --- | --- |
| `main` | 线上 **v121** 源码 + `项目总览-START-HERE.md` + `项目资料/` | ✅ **当前权威主分支** |
| `candidate/20261206-passport-guides-only` | 北京/上海外国护照预约指南独立拆分版（已基于 **v121** 重放，提交 `edda7cc`，通过全量 `npm test`） | ⏳ **已批准作为 v122 候选（待 Codex 发布）** |
| `candidate/20261206-visitor-dedup-cookie-fix` | 基于 v121 移植 `0008` 访客去重地基并修复 `cv_vid` Cookie（`same-origin`）与行映射 Bug（提交 `9c78695`，通过 `npm test` + 真实 Chromium E2E） | ⏳ **待审批 D1 `0008` 迁移与 Secret 后上线** |
| `candidate/20261204-checkout-availability-retry` | 权限页（`access.html` / `purchase.js`）收银台不可用重试逻辑 | ✅ **已上线 v121（已并入 `main`）** |
| `candidate/20261204-passport-guides-design` | 北京/上海外国护照预约指南 + discovery 页 `design-nine` 改版（3 个提交） | ⏳ 视觉改版待单独审批，**未上线** |
| `candidate/20261126-adult-cataract-details` | 成人白内障三家医院官方详情（11-26 补丁，已在 v120 上重放） | ⏳ 需刷新来源证据后作为内容批次，**未上线** |
| `archive/20261201-cmp-fork` | 11-24 起分叉的 12-01 线：匿名访客去重对账（`0008` 迁移/`visitor-signature.mjs`/`visitor-reconcile.mjs`）、`llms.txt`、`robots.txt`、`SEA-INDEXING.md`、worktree 草稿 | ⚠️ **未合入线上**，需修复 `cv_vid` Cookie 链路并决定是否移植 |
| `archive/20261128-social-kit` | X/Twitter 等 6 渠道社媒稿（原 Hermes 任务 `t_ba7890fd`） | 📦 存档 |
| `history/sites-deploy-log` | Sites 平台原始部署历史（`2026-11-16` → **v121** `c77a62ad`） | 📦 只读历史存档 |
| `codex/careatlas-v120` | 2026-12-04 旧备份分支（已快进合入 `main`） | 保留远端兼容 |

> 注：未合入 `candidate/20261204-passport-guides-design` 的 `20261204-discovery-anchor.patch`（`public/style.css` 与 `design-nine` 冲突）已保留在 [`项目资料/06-补丁存档/20261204-discovery-anchor.patch`](项目资料/06-补丁存档/20261204-discovery-anchor.patch)。

## 4. 当前首要交接指引（先读哪三份）
1. [`项目资料/00-交接与决策/2026-12-06-最新交接/01-接手指令.md`](项目资料/00-交接与决策/2026-12-06-最新交接/01-接手指令.md)
2. [`项目资料/00-交接与决策/2026-12-06-最新交接/02-当前状态与工程手册.md`](项目资料/00-交接与决策/2026-12-06-最新交接/02-当前状态与工程手册.md)
3. [`项目资料/00-交接与决策/2026-12-06-最新交接/03-历史功能与设计需求.md`](项目资料/00-交接与决策/2026-12-06-最新交接/03-历史功能与设计需求.md)
4. 补充核验：[`项目资料/00-交接与决策/2026-12-06-Codex答复与核验.md`](项目资料/00-交接与决策/2026-12-06-Codex答复与核验.md)

## 5. 发布与同步规则（GitHub vs ChatGPT Sites）
* `git push origin main` **只同步 GitHub 私有仓**，不会发布线上站点。原 `.sites-checkout` 无需解绑，由 `.openai/hosting.json` 标识项目。
* GitHub `main` 与 Sites 发布仓文件一致但无共同 Git 祖先，且本目录包含 `项目资料/`。正式发版时须通过 `get_site` + `create_source_repository_write_credential` 打开**隔离的 Sites 发布工作副本**，只移植已审查的源码差异（不带入 `项目资料/`），跑通 `npm test` / `build-worker.mjs` 后运行 Sites 插件 `site-workflow.mjs` 打包，再调 `save_site_version` 与 `deploy_site_version`。

## 6. 下一步候选优先级与已知坑点（截至 2026-12-06）
* `candidate/20261204-checkout-availability-retry` 已作为 **v121** 上线，现剩余未上线候选按优先级如下：
1. **v122 候选（待 Codex 发布）：`candidate/20261206-passport-guides-only`**（`edda7cc`）— 已基于 v121 重放北京/上海外国护照挂号指南并通过全量 `npm test`（复核见 `01-验收与基线报告/20261206-北京上海护照指南独立拆分复核.md`）。
2. **度量地基候选（待审批 `0008` 迁移）：`candidate/20261206-visitor-dedup-cookie-fix`**（`9c78695`）— 已修复 `public/operations.js` 的 `credentials: 'same-origin'` 与 `worker/operations-metrics.mjs` 第 63 行 `.map(visitorRow)` 漏映射 Bug 并完成真实 Chromium E2E 验收（见 `01-验收与基线报告/20261206-访客去重Cookie链路修复验收.md`）；上线须严格遵循「先执行 `0008` 表迁移 → 再配置 `OPERATIONS_VISITOR_SECRET`」。
3. **内容候选：`candidate/20261126-adult-cataract-details`** — 刷新预约/费用/材料证据后作为独立内容批次。
4. **视觉候选：`design-nine` + `20261204-discovery-anchor.patch`** — 保留 `design-nine` 布局并实测 320–400px 与桌面吸顶导航是否遮挡锚点，仅在仍遮挡时移植高度测量偏移逻辑。
* **CMP 分叉与 D1 迁移坑点**：线上 D1 停在 `0007`（9 张表），**不含 `0008`（`information_visitor_events`）**。若后续启用 `archive/20261201-cmp-fork` 的访客去重，必须先修 `public/operations.js` 中 `credentials: 'omit'` 导致 `cv_vid` Cookie 无法复用的 Bug，且上线顺序必须**先审批并执行 `0008` 表迁移，再配置 `OPERATIONS_VISITOR_SECRET`**，避免批量写入连累现有聚合计数失败。

## 7. 本地校验
```bash
npm ci
npm test
```
