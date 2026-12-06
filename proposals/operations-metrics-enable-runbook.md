# 开启「真实访客统计」操作说明（careatlas 生产环境）

> 本卡只准备可部署产物 + 操作说明，**不部署到生产**（部署由 Codex 侧执行）。
> 所有密钥/邮箱/凭据用占位符表示，**不含任何真实值**。

## 0. 结论先说
- 运营统计代码已写好并随包上线：`worker/operations-metrics.mjs`、`worker/visitor-signature.mjs`、`public/operations.html`、`public/operations-report.js`。
- 有**两条线**，各自独立开关、互不影响：
  - **聚合计数线**（老）：表 `information_daily_metrics`，迁移 `drizzle/0007_first_sharon_ventura.sql`，开关 `OPERATIONS_METRICS_ENABLED`。只数动作条数。
  - **去重真人数线**（新，本卡新增）：表 `information_visitor_events`，迁移 `drizzle/0008_overjoyed_chimera.sql`，开关同样是 `OPERATIONS_METRICS_ENABLED`，**另外需要 `OPERATIONS_VISITOR_SECRET`**。存不可逆、每日轮换的匿名签名，按天去重数「不同真人」，并单列 bot / 自己访问 / 隐私退出。
- 默认**关闭**（`OPERATIONS_METRICS_ENABLED` 不等于字符串 `'true'` 时，读取接口返回「未取得」，不写库、不假装 0）；缺 `OPERATIONS_VISITOR_SECRET` 时只写聚合计数、不写去重签名（`visitor_log:'not_configured'`）。
- 要打开「去重真人数」，需要三件事，都在**托管平台控制台**完成，**不在仓库里**：
  1. 在 OpenAI Sites 控制台设置三个环境变量（见 §1）。
  2. 先执行 0007 + 0008 迁移到生产 D1（见 §2），再部署，再开开关。
  3. 按 §6 的清单逐项核对。

## 1. 环境变量入口（已查清）
- **不是 CLI，也不是仓库文件。**
  - 仓库 `.gitignore` 忽略 `.env*` 与 `.wrangler/`；全仓无 `.env`/`.dev.vars`。
  - `node_modules/.bin` 只有 `drizzle-kit`，无 `openai`/`sites` 命令行工具。
- **入口 = OpenAI Sites 平台控制台**，项目 `appgprj_6afa3f1f58648191b7d60b8676cfa244`，线上域名 `careatlas-china-liyue.exquisitegem1.chatgpt.site`。
  - 该平台的 env 以「环境 revision（环境revision / env10、env11…）」版本化，每次改动 +1；QA.md 历史里每次部署都标注了 `环境revision` 与「Sites 环境变量只读检查」。
  - 设置方式（操作者在该项目控制台的环境变量区）：
    - `OPERATIONS_METRICS_ENABLED = true`（必须是字面字符串 `true`，代码判定为 `env.OPERATIONS_METRICS_ENABLED === 'true'`）
    - `OPERATIONS_OWNER_EMAIL = <经营者在 ChatGPT 平台的可信登录邮箱>`（占位符；必须与登录该后台的账号邮箱**精确匹配**，否则报告/读数接口 403，匿名 401）
    - `OPERATIONS_VISITOR_SECRET = <一段足够强的随机串>`（占位符；**去重真人数线的密钥**，只存在于平台环境变量，**绝不进仓库、绝不进数据库**）。
      - 取法：在**本机**跑 `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` 得到 64 位十六进制，再把结果**手动粘贴**到平台。本说明不生成、不打印任何真实密钥。
      - 缺失或太短时：`worker/operations-metrics.mjs` 的 `visitorSecret(env)` 返回 null，于是**只写聚合计数、不写去重签名**（`visitor_log:'not_configured'`），不会崩溃、不会假数字。
  - 改完会生成新的「环境 revision」；**由 Codex 侧执行一次部署**让新 revision 生效。
  - 核对方法（只读，**不打印密钥值**）：用平台的「Sites 环境变量只读检查」确认 revision 已变、配置键列表含这三个键（`OPERATIONS_METRICS_ENABLED`、`OPERATIONS_OWNER_EMAIL`、`OPERATIONS_VISITOR_SECRET`）。

## 2. 0007 迁移（开启前置条件）
- 迁移文件：`drizzle/0007_first_sharon_ventura.sql`，创建表 `information_daily_metrics`（PK `day,event,page,channel`，含 5 个 CHECK + 1 个 event/page 配对约束）。
- 已进 drizzle journal：`drizzle/meta/_journal.json` 第 8 条 `0007_first_sharon_ventura`（when=1795515545825，v6）；`drizzle/meta/0007_snapshot.json` 存在。
- 与人工草案一致：`proposals/operations-daily-metrics.sql`（标注 LOCAL PROPOSAL ONLY）与生成的 0007 语义相同（同 5 个 CHECK + PK + 配对约束）。
- **本地已验证**：`tests/operations-metrics.mjs` 把 0007 应用到内存 SQLite 并断言（`npm test` 已含，见 §3）；`scripts/preview.mjs` 按顺序执行 `drizzle/*.sql` 建本地库。
- **生产 D1 未由本卡执行**（禁区：不部署、不碰生产库）。确认生产是否已应用 0007 的方法：
  - 在生产 D1 上跑：`SELECT name FROM sqlite_master WHERE name='information_daily_metrics';`（有行=已建表）。
  - 或部署后访问 §4 的接口：`/api/operations/config` 返回 `enabled:true` 且 `/api/operations/report` 返回 rows（不是「未取得」）即证明表可用。
- 迁移是**纯新增空表**，不改/不删任何既有表或行（0007 内无 DROP/ALTER/DELETE/UPDATE/INSERT/REPLACE；测试已断言失败可回滚、既有行/索引保持不变）。

## 2b. 0008 迁移（去重真人数线前置条件，本卡新增）
- 迁移文件：`drizzle/0008_overjoyed_chimera.sql`，创建表 `information_visitor_events`（列 `day,ts,event,page,channel,signature,visitor_class`），含 5 个 CHECK 约束：
  - `signature` 必须 64 位十六进制（`length=64 AND NOT GLOB '*[^0-9a-f]*'`）；
  - `visitor_class` ∈ `human/bot/self/optout`；
  - `event` ∈ `coverage_check/access_open/checkout_prepare`，`page` ∈ `discovery/access`，且 event/page 必须配对（coverage_check+discovery；access_open/checkout_prepare+access）；
  - `channel` ∈ `direct/google/bing/youtube/tiktok/instagram/facebook/reddit/other`；
  - 三个索引：`(day)`、`(day,visitor_class)`、`(day,signature)`（去重数靠 `COUNT(DISTINCT signature)` 走 `(day,signature)`）。
- 已进 drizzle journal：`drizzle/meta/_journal.json` 第 9 条 `0008_overjoyed_chimera`。
- **生产 D1 未由本卡执行**（禁区：不部署、不碰生产库）。确认生产是否已应用 0008：`SELECT name FROM sqlite_master WHERE name='information_visitor_events';`（有行=已建表）。
- 同样是**纯新增空表**，不改/不删任何既有表或行（0008 内无 DROP/ALTER/DELETE/UPDATE/INSERT/REPLACE）。
- 依赖 0007 先建好 0007 的表，0008 在 0007 之后；两者都是空表，互不冲突，按 0007→0008 顺序执行即可。

## 3. 本地测试证据
- 命令：`npm test`（= `npm run test:access` + 一串 `node tests/*.mjs`，含 `tests/operations-metrics.mjs`）。
- 结果：**退出码 0**，完整日志 `/tmp/careatlas-metrics-tests.log`（67 处 PASS，无真实失败；日志里像「failure」的行是测试故意合成的失败用例输出）。
- 运营指标那条：`PASS LOCAL ONLY: additive migration/rollback and preservation, real SQLite aggregation, input privacy rejection, same-origin boundary, default closed, GPC/DNT, owner report, missing-table errors and caps. Hosted identity trust and production collection NOT_RUN.`

## 4. 开启后怎么看「今天有没有真人进站」
- **页面**：`https://careatlas-china-liyue.exquisitegem1.chatgpt.site/operations.html`（经营者入口「运营计数」），点「刷新统计」。
- **身份**：必须用**经营者账号**登录：`/signin-with-chatgpt?return_to=%2Foperations.html`，登录账号的可信邮箱必须 == `OPERATIONS_OWNER_EMAIL`。其他账号/匿名 → 401/403。
- **接口**：
  - `GET /api/operations/config`（开关/采集状态）。
  - `GET /api/operations/report`（老线：最近 30 个北京时间自然日的**聚合操作条数**，按 日期/操作/页面/渠道）。
  - `GET /api/operations/visitors`（**新线：去重真人数**，按 北京时间自然日返回 `human_visitors`，并单列 `bot/self/optout` 与 `distinct_signatures_sql`；读数器同时跑「逐行 `reconcileVisitorRows`」和「SQL `COUNT(DISTINCT signature)`」两条独立路径，**两数必须相等才算数**，这就是「本地对账工具与线上读数互相验证」的落点）。
  - `GET /api/operations/visitor-log`（把原始事件按行导出为 ndjson，供 `scripts/visitor-reconcile.mjs` 本地复核；响应头带 `X-Robots-Tag: noindex, nofollow`、`Cache-Control: no-store`）。
- **能核对到的数字**：`coverage_check`（检查信息覆盖，配 `discovery` 免费首页）、`access_open`（打开查询权限页）、`checkout_prepare`（点击准备付款，配 `access` 权限页）；渠道 ∈ direct/google/bing/youtube/tiktok/instagram/facebook/reddit/other。
- **重要边界（别把数字读过头）**：`information_daily_metrics` 只存**聚合操作次数**，不是「去重后的真人数」，**不含**真人/机器人/自己访问的拆分；去重真人数由 `information_visitor_events`（0008）+ 匿名签名给出。「真人」是**上界估计**，不等于已验证真人，更不是付款或到账。本地对账工具 `scripts/visitor-reconcile.mjs` 已**提交**（commit `13741cc`），与线上读数器共用同一份 `worker/visitor-signature.mjs` 的分类与聚合，**两边对同一个数字**。
- 启用统计之前的日期没有数据；缺表/不可读时显示「未取得」，不能当成 0。

## 5. 禁区（本卡遵守）
- 不写/不打印任何真实凭据、API key、token 值（本文全用占位符；`OPERATIONS_VISITOR_SECRET` 只给本机生成命令，不给真实值）。
- 未获授权前不开启真实收款/支付/商户审核。
- 不改 schema 之外的表、不删数据（0007、0008 均纯新增空表）。
- 不存 IP、不存账号标识、不做跨站指纹：`information_visitor_events` 只存 `signature + day + event + page + channel + visitor_class`，签名是不可逆的 HMAC、每日轮换，跨天不可互推。
- 不部署到生产（由 Codex 侧执行）。

## 6. 给 Codex 侧的一行部署清单
1. 在生产 D1 应用 0007（新增空表 `information_daily_metrics`），再应用 0008（新增空表 `information_visitor_events`）。
2. 在 OpenAI Sites 控制台设 `OPERATIONS_METRICS_ENABLED=true`、`OPERATIONS_OWNER_EMAIL=<经营者登录邮箱>`、`OPERATIONS_VISITOR_SECRET=<本机 randomBytes(32).hex>`，生成新环境 revision。
3. 部署（appgdep_…）使新 revision 生效。
4. 用经营者账号访问 §4 的 `/api/operations/visitors`，确认 `human_visitors` 有数、且 `distinct_signatures_sql` 与逐行 `human_visitors` 相等（两数对得上）。
