# 首页→预约／费用 两条直达入口 本机核验 · 2026-12-03 · CMP-8

口径：纯本地静态核验（无网络、无构建、不触生产、不改既有源文件）。
主源：`public/`（源层，含当前 index.html）；`dist/` 为旧的部分构建产物，仅作参考，不作判定层。

## 判定结论
- **预约 入口** = 首页 `.method` 直链 `/journey.html`（"Contact, travel and entry preparation"）→ **文件存在 ✓，且为纯信息页**：
  - 0 个指向 dodo/checkout/pay/access/purchase 的 `<a href>`（无真实收银台/购买链接）。
  - 页面内显式声明：`free to preview`、`paid access is not enabled`、`No booking, message or application is submitted`。
  - 主题：联系医院/就诊路径/注册要求/入境准备；明确 `An automatic acknowledgment is not a confirmed booking`、`No call or appointment was made`。
  - ⇒ 预约入口可达、信息型、不触收银、不代约。
- **费用 入口** = 首页 `.method` 直链 `/methodology.html#beijing-general-fees`（"Beijing: ordinary consultation fee ceilings"）→ **文件存在且锚点存在 ✓**：
  - 段落为「费用证据/参考价」（CNY 门诊诊查费上限，含来源 PDF page 114），标注 `Regional reference only, not a hospital quote`。
  - 0 个 `/access.html` 购买链接；无收银/付费动作。
  - ⇒ 费用入口可达、证据型、不收费。

**两条直达入口在源层均解析得到，且均为信息入口、不启用收费、不代约、不提交。**

## 其它首页内链（顺带核验，非本卡范围，仅记录）
- 源层解析正常：`/language.html`、`/journey.html`、`/methodology.html`、`/methodology.html#beijing-general-fees`、`/methodology.html#shanghai-appointments`（上海挂号/预约指南，锚点存在）、`/methodology.html#visa-confirmation`（锚点存在）、`/access.html`、页内锚点 `#main/#condition-start/#planning/#reports/#`。
- `style.css?build=condition-entry-1`：query 串缓存标记，`public/style.css` 实存（23044 B），非死链。
- footer 5 页 `/offer.html /terms.html /privacy.html /refunds.html /support.html`：`public/` 无静态文件，但由 `worker/service-navigation.mjs` + `scripts/live-service-pages.mjs`/`service-pages.mjs` 依据 `content/service-offer.json` 的 `livePolicyReview.sections`（terms/privacy/refunds/support 文案齐备）**运行时生成**，非死链。属「草案→运行时生成」模式，记录备查。

## 已上报分歧（未自行处置，交主管/所有者）
- 本地 `content/service-offer.json` 现值 `mode=live` / `approvedUse=live` / `liveSalesApproved=true` / `salesRollout=public` / `amountMinor=500`(USD5) / `durationHours=168` / `autoRenew=false`。
- 与 12-03 评论及 QA 历史「真实收费未开启、Dodo 审核中、未见真实收银台」不一致——与 acq-snapshot-2026-12-01-cmp9.md 既记「差异未清，须所有者/外部核对」一致。
- 本次核验对象（两条入口）与「Dodo 是否真实 live 收款」是两件事：两条入口本身不触收银；service-offer.json 的 live 开关差异须由所有者/外部核对，本卡未翻转、未部署、未启用。

## 未做（守边界）
- 未发起任何网络调用；未运行 npm test/构建；未改任何既有源文件；未启用收费；未改生产数据/凭据；未发布社交稿。
- 未验证线上收录、访客或真实付款（按评论：这些仍未验证）。

## 复核命令（可在本机重跑）
- 源层可达：`ls public/journey.html public/methodology.html`；`grep -c 'id="beijing-general-fees"' public/methodology.html`（=1）
- 收银链接：`grep -cE '<a[^>]+href="[^"]*(dodo|checkout|/pay|/access|purchase)[^"]*"' public/journey.html`（=0）
- 费用入口锚点：`grep -q 'id="beijing-general-fees"' public/methodology.html && echo OK`
