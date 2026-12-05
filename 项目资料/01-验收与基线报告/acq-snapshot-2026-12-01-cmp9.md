# 获客快照 · 2026-12-01 · CMP-9（重试/阻塞态回报）

口径：李越 2026-11-28 定。真实访问→免费互动/覆盖→权限页→购买→成功付款与银行结算，五级分计；
真人=匿名签名去重独立访客，排除机器人、排除本人（本机/代理出口）；未归因标 unknown；
拿不到就写"未达成+原因+次日行动"，禁止估算、禁止把点击/浏览当访客。

## 漏斗五级（本轮回读，逐项）
- L1 真实访问（独立真人访客）：未取得。原生 Sites UV/PV 上次"仍未取得"；本地运营统计只记汇总动作，
  按设计不含去重独立访客。
- L2 免费内容互动/覆盖查询：仅汇总动作计数（coverage_check/access_open），按设计"重复/机器人/验收流量可包含"，
  不能用作真人访客，故按口径#1 不可上报为真人。
- L3 访问权限页（access_open）：同上，仅汇总计数，不作真人。
- L4 购买：本周期无真实新订单。既有 1 条 checkout_ready 旧订单、无 payment_id（v114 回读 1/0/0）。
- L5 成功付款与银行结算：NOT_PROVEN，从未发生。
- 归因：无渠道归因数据，一律 unknown；不把任何数摊到 google/x/社交等渠道。

## 结论：未达成 20 真人。原因（项目自身审计证据，非估算）
1. Cloudflare 403（t_e74eb088）：终端/脚本预检仍被 Cloudflare 403 拦截，不能把非浏览器访问等同人类
   浏览器或已验证搜索爬虫。决定大陆/脚本流量能否进站——未解除，20 人目标可行性存疑。需运维/所有者处置。
2. 社交发布未获批准（t_ba7890fd / t_cba47eea）：YouTube/TikTok/Instagram/Facebook/Reddit 五份稿件全部
   DRAFT_NOT_PUBLISHED、未选账号、未发布、未发私信。未获逐条当次确认不得对外发布。
3. 独立访客度量结构上不可得（t_d484a8d3 / t_76e0ba01）：已上线运营统计仅记 coverage_check/access_open/
   checkout_prepare 的按日汇总动作，明确"不存用户/疾病/IP/URL、不称 UV"，且原生 Sites UV 仍未取得。
   口径#1 的去重真人数字当前工具链无法诚实产出。
4. 收款开关（t_6c177db8）：content/service-offer.json 本地现值 mode=live、liveSalesApproved=true、USD5/168h；
   但 Dodo 实际线上状态离线不可核对，差异未清，须所有者/外部核对。

## 本次重试已做（非破坏、纯本地）
- 回读 content/service-offer.json（L1-4 现状如上）、worker/operations-metrics.mjs、ACQUISITION.md、QA.md 尾。
- 未发起任何网络调用（避免复现 900s 超时）；未运行 npm test/构建（v114 已于 2026-11-24 退出 0，见 QA.md）。
- 未发布任何社交稿；未改动 OPERATIONS_METRICS_ENABLED 或付费配置；未删除/覆盖任何既有文件。

## 次日行动（需所有者/主管拍板或处置）
- A. 解除 Cloudflare 对终端/脚本/爬虫的 403（或给出可验证的放行方式），否则 20 人目标无法诚实达成。
- B. 选定一个愿意公开使用的社交账号，逐条确认 ACQUISITION.md 中具体稿件后发布；发布前保持全部草稿。
- C. 取得原生 Sites UV/PV 或部署可去重的匿名访客签名事件，使 L1 可被数字核对（现不可得）。
- D. 核对 Dodo 实际线上状态与 service-offer.json live 开关是否一致。
- E. 维持每 2-3h 一次快照；仍按"未达成+原因+次日行动"口径，绝不估算。
