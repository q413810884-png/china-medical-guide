# Launch readiness — private prototype, 2026-11-16

## Implemented and independently executable
- Twelve source-backed hospital pages, search/filter directory, local shortlist/worksheet, unsent liaison draft.
- Server-rendered hospital detail pages and direct link index, unique title/description/canonical; private noindex/nofollow and robots disallow remain intentional.
- Source policy and prototype privacy disclosures; price/deposit/date distinctions; historical price and overdue review labels.
- Test-only backend with platform identity, D1, immutable source snapshots, create idempotency, revision checks, atomic quota, simulated states, recoverable archive and sample report response.
- Basic accessibility: keyboard skip link/focus, named modal, live result counts, save state, reduced motion, responsive wrapping and 44px buttons. Not a certified accessibility audit.
- Defensive headers, same-origin JSON writes, bounded request body, parameterized SQL and per-owner queries. Not a full production security certification.

## Verified
Code and real temporary SQLite tests cover migrations, concurrency, retry, quota, isolation, archive/restore and reopening persistence. Actual desktop/400px Chromium tested directory and local demo cycle with synthetic local identity; sample download completed. Hosted D1 schema exists. Read-only independent code review completed and findings fixed.

## Unique user/action boundary still preventing hosted E2E
The hosted owner-private Site requires ChatGPT login in the cloud browser. No hosted order exists; a real signed-in write/read and cross-session download test remains unverified. Local synthetic identity does not prove this. Preserve access policy and never spoof owner identity or use a service token as a visitor identity.

## Not merely an account/login problem
These still require substantive operational/legal/content decisions or work before accepting customers:
1. Identify the actual operator/merchant, customer countries, permissible product scope and responsible human review/support process.
2. Approve the report contents, pricing, delivery SLA, failed-contact policy, cancellation/refund rules and boundaries of hospital liaison.
3. Review consumer/privacy/medical-information obligations in the intended markets; finalize terms and retention/erasure process. No blanket claim of legal compliance.
4. Confirm a payment provider explicitly permits the business. Open/verify the merchant account only with authorization; real credentials and provider sandbox are not connected.
5. Implement and test actual provider checkout, signed/idempotent events, reconciliation, receipt, fulfillment, refund and disputes. The simulated workflow cannot validate real money movement.
6. Expand useful disease/service-specific information with current scoped estimates. Public sources alone do not establish full disease-treatment costs, appointment acceptance or travel eligibility.
7. Establish a human-reviewed weekly update pipeline and measurable stale/conflict handling; date labels alone are not updates.
8. Authorize public launch/domain. Only then change noindex/robots/access and consider Search Console verification/sitemap submission. Nothing has been publicly indexed or submitted.
9. Verify touch/mobile browsers, hosted authentication, failure/retry and recovery under deployment conditions; current narrow-screen desktop testing is not native iOS/Android testing.

## Data treatment
No patient health or identity documents are requested. Test records retain Site user ID and public-information snapshots. Archive is recoverable, not deletion. Per-test-order deletion now requires a second confirmation and removes the order/snapshot. Minimal pseudonymous retry receipts have a 90-day target; automatic cleanup is not active. Complete account/platform-log erasure is not implemented or promised. No third-party analytics, hospital outreach, real charge or payment refund has occurred.

## 2026-11-16 接手后待决项

上文的 owner-private 描述属于历史环境。接手时 Sites 显示 public，页面可匿名读取，测试订单 API 的匿名请求返回 401。公开/私有及新版发布由站点所有者决定。真实登录写读仍需单独授权的测试环境和实际会话验证。

- 大陆主体可把 PayPal 中国跨境商户服务列入待核选项。其公开费表对适用账户列出国际商用收款 4.40% 加按币种计的固定费，原交易手续费在退款时不退。需按实际主体与产品核对准入、提现、换汇、争议和退款成本。大陆个人能否经营并以本业务收款待确认。[PayPal 中国商家费表](https://securepayments.paypal.com/c2/business/paypal-business-fees?locale.x=en_C2)
- 香港或其他支持地区的主体可再评估 Stripe。地区支持、账户准入和业务审批分别核实。让平台按拟售的行政信息产品、医院对接权限和是否涉及转付医疗费作书面判断。[Stripe 地区名单](https://stripe.com/global) · [受限制业务说明](https://support.stripe.com/questions/prohibited-and-restricted-business-list-faqs)
- 法律、税务与隐私审查需要结合主体和首发市场，核实履约与税务责任、跨境个人信息处理、退款与争议、远程行政服务和医疗服务的边界。首轮获客可先准备英文医院来源页和行政问题清单，由内容负责人定期复核。索引、引流与外联等到所有者决定发布范围后再做。
- 选定支付平台之后，在隔离沙盒验证拒付、取消、签名校验、重复与乱序事件、金额/币种不一致、退款确认及样本访问撤回。当前支付状态模拟没有调用平台。[PayPal Webhook 文档](https://developer.paypal.com/api/rest/webhooks/) · [退款接口](https://developer.paypal.com/checkout/refund-payment)
