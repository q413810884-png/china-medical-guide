# Launch readiness — working prototype, 2026-11-16

## 当前收费产品缺口复查（2026-11-16，优先于下文历史记录）

用户已确定大陆个人主体、一次购买全站查询 7 天；价格未定。以下是当前代码检查，不是上线批准。历史的 12/16/20 家、主体未定、报告收费等描述保留为历史。

1. **付费价值与售前承诺 — PARTIAL。** 当前 21 家医院，仅 6 家有共 23 个结构化费用项，不能宣传全医院完整收费库。contactInfo 独立联系证据字段只有 1 家，bookingInfo 字段 8 家；其他 note 等字段可能含号码或路径，因此这些不是“只有一家有电话/八家能预约”的统计。尚无统一的科室/院区电话、号码用途、国际拨号、分机、服务时间、语言及独立复核状态体系。付费前需要展示实际覆盖、缺失内容和样例，明确官方原始信息可免费查阅；收费价值在整理、检索、比较和维护。付费意愿、首发人群与内容可用性尚未用目标用户验证。
2. **七天访问权限 — NOT_RUN。** 当前是 USD 5 固定测试报告，创建后 30 天失效；没有七天访问商品。本地首页原有“5 美元每报告”已改为待定价七天商品说明，明确尚未实现。完整资料在前端 app.js、详情页和来源清单，必须服务端控制所有信息出口，不能只锁 UI。起算、显示时区、重复购买、是否叠加、到期提示、退款撤权及账号恢复待实现。建议连续 168 小时、无自动续费，未获确认部分不作销售承诺。
3. **海外用户真实可达性 — NOT_PROVEN。** 当前依赖 ChatGPT 平台登录；没有该账号的用户路径未解决。需要普通海外账号登录/恢复、移动设备、受支持浏览器、付款后原账号恢复权限验证。医院端还需分别核对护照、海外手机号、中国号码、儿童监护人、普通/特需/国际门诊和语言要求；官网链接可打开不证明预约可完成。实际号源、排号与小程序唤起未集成。
4. **支付到结算 — NOT_PROVEN。** Dodo 新业务准入、独立商品、实际沙箱、身份与支付关联、金额/币种/税额展示、重复及乱序回调、漏通知补查、退款与争议、收据/商户账单名称、结算对账和大陆个人提现尚未打通。不能复用 DUO 视频商品替代本站审查；见 PAYMENTS.md。退款后撤权不等于钱已退回。
5. **售后与故障履约 — NOT_RUN。** 需明确客服渠道、工作时区、响应目标；处理付款成功却无权限、资料缺失/重大错误、无法登录、网站中断、重复付款和未到账。制定退款/延长访问处理规则，不能先写一概不退。7 天内遇故障如何补偿尚无规则。需保存最小必要订单与交付证据，具体期限待专业审查。
6. **维护容量与可用证据 — PARTIAL。** 有离线队列与过期标志，没有值班负责人、每周实际投入预算、失败重试处理时限、纠错入口/发布审核和执行记录。需要单独管理短期专家出诊费、长期价目、预约路径与电话复核，不能以主记录更新掩盖子项过期。购买期间资料变化或下架须有可解释的更新时间和更正记录。
7. **隐私、内容权利与运营责任 — PARTIAL。** 不收病历原则已在原型体现，但真实收款新增的邮箱、订单及支付平台共享、删除请求、日志和备份保留仍需落地。需专业人士结合目标市场确认数字内容履约/退款、主体经营与税务义务、资料翻译与转载授权边界、医院商标/非合作声明。这里只列待确认事项，不作法律结论。客服和儿童场景也不能诱导上传病历或身份文件。
8. **故障恢复与监控 — NOT_RUN。** 需在隔离环境验证订单/访问权限备份恢复、部署回滚、回调失败告警、支付与本地权限定期对账、异常频率限制、依赖/密钥管理。当前临时 SQLite 重启测试不等于托管数据库灾难恢复；浏览器收藏也不是跨设备账号数据。
9. **获客与经济性 — NOT_PROVEN。** 不能把外籍居民就诊量当作赴华医疗游客或付费需求。需明确首发用户、语言、搜索需求、免费展示范围与收费差异；计入资料维护、客服、退款/争议、结算和获客成本测算单笔利润。未授权宣传、投放、索引或权限变更；视觉学习与改版仍在功能之后。

最近实际验证：本次修改前 npm test 八套检查退出 0；该结果仅覆盖现有原型，不覆盖上述未实现能力。修改后结果记录于 QA.md。本次只修正本地商品说明及更新现有验收文档，不修改支付状态机、认证或数据库。上线与真实收费仍不可验收。

## Implemented and independently executable
- Twenty-one hospital pages with official-source references, search/filter directory, local shortlist/worksheet, unsent liaison draft.
- Server-rendered hospital detail pages and direct link index, unique title/description/canonical; noindex/nofollow and robots disallow remain in the application.
- Source policy and prototype privacy disclosures; price/deposit/date distinctions; historical price and overdue review labels.
- Test-only backend with platform identity, D1, immutable source snapshots, create idempotency, revision checks, atomic quota, simulated states, recoverable archive and sample report response.
- Basic accessibility: keyboard skip link/focus, named modal, live result counts, save state, reduced motion, responsive wrapping and 44px buttons. Not a certified accessibility audit.
- Defensive headers, same-origin JSON writes, bounded request body, parameterized SQL and per-owner queries. Not a full production security certification.

## Verified
Code and real temporary SQLite tests cover migrations, concurrency, retry, quota, isolation, archive/restore and reopening persistence. Actual desktop/400px Chromium tested directory and local demo cycle with synthetic local identity; sample download completed. Hosted D1 schema exists. Read-only independent code review completed and findings fixed.

## Unique user/action boundary still preventing hosted E2E
The current Site is public. Its test-order API requires a signed-in visitor. No hosted test order has been created by this checkout; a real signed-in write/read and cross-session download test remains unverified. Local synthetic identity does not prove this. Preserve access policy and never spoof owner identity or use a service token as a visitor identity.

## Not merely an account/login problem
These still require substantive operational/legal/content decisions or work before accepting customers:
1. Identify the actual operator/merchant, customer countries, permissible product scope and responsible human review/support process.
2. Approve the report contents, pricing, delivery SLA, failed-contact policy, cancellation/refund rules and boundaries of hospital liaison.
3. Review consumer/privacy/medical-information obligations in the intended markets; finalize terms and retention/erasure process. No blanket claim of legal compliance.
4. Confirm a payment provider explicitly permits the business. Open/verify the merchant account only with authorization; real credentials and provider sandbox are not connected.
5. Implement and test actual provider checkout, signed/idempotent events, reconciliation, receipt, fulfillment, refund and disputes. The simulated workflow cannot validate real money movement.
6. Expand useful disease/service-specific information with current scoped estimates. Public sources alone do not establish full disease-treatment costs, appointment acceptance or travel eligibility.
7. Establish a human-reviewed weekly update pipeline and measurable stale/conflict handling; date labels alone are not updates.
8. Authorize public launch/domain. Only then change noindex/robots/access and consider Search Console verification/sitemap submission. No indexing submission was performed in this task. Actual search-engine indexing is unverified.
9. Verify touch/mobile browsers, hosted authentication, failure/retry and recovery under deployment conditions; current narrow-screen desktop testing is not native iOS/Android testing.

## Data treatment
No patient health or identity documents are requested. Test records retain Site user ID and public-information snapshots. Archive is recoverable, not deletion. Per-test-order deletion now requires a second confirmation and removes the order/snapshot. Minimal pseudonymous retry receipts have a 90-day target; automatic cleanup is not active. Complete account/platform-log erasure is not implemented or promised. No third-party analytics, hospital outreach, real charge or payment refund has occurred.

## 2026-11-16 接手后待决项

上文的 owner-private 描述属于历史环境。接手时 Sites 显示 public，页面可匿名读取，测试订单 API 的匿名请求返回 401。公开/私有及新版发布由站点所有者决定。真实登录写读仍需单独授权的测试环境和实际会话验证。

- 大陆主体可把 PayPal 中国跨境商户服务列入待核选项。其公开费表对适用账户列出国际商用收款 4.40% 加按币种计的固定费，原交易手续费在退款时不退。需按实际主体与产品核对准入、提现、换汇、争议和退款成本。大陆个人能否经营并以本业务收款待确认。[PayPal 中国商家费表](https://securepayments.paypal.com/c2/business/paypal-business-fees?locale.x=en_C2)
- 香港或其他支持地区的主体可再评估 Stripe。地区支持、账户准入和业务审批分别核实。让平台按拟售的行政信息产品、医院对接权限和是否涉及转付医疗费作书面判断。[Stripe 地区名单](https://stripe.com/global) · [受限制业务说明](https://support.stripe.com/questions/prohibited-and-restricted-business-list-faqs)
- 法律、税务与隐私审查需要结合主体和首发市场，核实履约与税务责任、跨境个人信息处理、退款与争议、远程行政服务和医疗服务的边界。首轮获客可先准备英文医院来源页和行政问题清单，由内容负责人定期复核。索引、引流与外联等到所有者决定发布范围后再做。
- 选定支付平台之后，在隔离沙盒验证拒付、取消、签名校验、重复与乱序事件、金额/币种不一致、退款确认及样本访问撤回。当前支付状态模拟没有调用平台。[PayPal Webhook 文档](https://developer.paypal.com/api/rest/webhooks/) · [退款接口](https://developer.paypal.com/checkout/refund-payment)

## 本次交接验收审计（2026-11-16）

1. 原项目盘点已完成。原仓库 main 保留在 v15 的 a491173；本地 codex/careatlas-acceptance 分支包含接手修改。原有源码、迁移、历史文档保留。新增功能未发布。
2. 信息与网站可本地验收。12 条医院记录与两条行政指引具备来源和范围，失败尝试单列。两家医院的价格来源仍无法重新取得完整证据，按待核实展示。桌面 Chrome 和 400px 浏览器已有实际路径证据，原生手机与最终审美验收为 NOT_RUN。
3. 核实与交付为 PARTIAL。请求下载、来源队列、操作员逐项答复及本地交付文件已实现。操作员文件可通过 from-order 关联本地测试订单及其快照，生成前校验模拟付款与退款状态；正式后台任务分派、人工审批、客户通知及实际发送尚未实现。
4. 订单与支付为 PARTIAL。本地 SQLite、回调状态模拟、重复/并发/失败/退款/访问撤回已验证。平台实际登录写读及支付商沙盒尚未验证。真实商户主体、准入和费率未确认，无法据此交付真实收款能力。
5. 运营与合规为 PARTIAL。已有官方费率/平台限制来源和待决范围。经营主体、首发市场、定价、交付时效、退款条款、运营责任人及专业审查仍待确定；获客与医院外联尚未执行。
6. 本地验收入口为 npm test 与 npm run dev，人工步骤见 README。完整商业闭环、托管最新版本和用户最终验收为 NOT_PROVEN。

目前跨环境验证需要可用的真实登录会话和允许部署的测试环境。原指令明确要求发布、访问权限、外联和真实收费等待明确授权，后续“直接落实”未指定新的公开范围或经营主体。下一阶段从确认测试环境发布范围、实际主体和支付平台账户开始，再落实后台人工履约和真实平台集成。凭据应通过平台安全配置提供。


## 最新用户顺序与本地增量（2026-11-16）

医院目录已本地扩为 16 家，增加城市与专科组合查询、中文搜索以及有年份/区域/来源的专科背景。功能测试证据见 QA，线上仍是此前版本。更多专科、院区和实际国际患者路径仍需逐项核实，不以数量代替信息可用性。

用户指定后续 UI 参考：抖音号 **594427972**。顺序明确为先完善、验证功能，再确认该账号、实际学习可访问的视频并应用于网站。尚未确认账号身份或观看视频，不得声称已学习；当前只做新增筛选控件必要的响应式适配，没有开展视觉改版。最终审美需要用户验收，发布和访问范围仍待授权。登录、支付、人工业务交付等原阻碍不因目录增量而消失。


最新医院范围已增至 20 家，四城均有儿童医院分类入口；11 个专科分类（含 Pediatrics），并显示收录数量。已实现官方预约网页／指引跳转，尚未实现医院接口集成、APP／小程序可靠唤起或实时号源／排队。价格结构已分清，儿童专家／主任费及治疗费用尚无足够官方证据。继续优先核实逐院收费与适用门诊，不将当前目录发布成完整医疗价格库。UI 学习顺序及抖音号 594427972 保持不变。


本轮需求与费用最新状态：MARKET-RESEARCH.md 记录城市/来源国/渠道证据及统计口径限制。目录21家，6家具有23条结构化费用项，门诊/住院范围、附加费/床位/护理和来源均可本地验收；全目录收费证据仍 PARTIAL。已将信息包定位落实到产品文案、草稿核实问题、费用下载和测试报告。市场愿付价格、可售质量、实际医院确认与真实收款未证明。外籍居民量不可直接作专程来华市场规模；未取得的全国原始统计不用于销售预测。

## 五项执行顺序（用户已授权逐步实施）

1. 核心付费资料：进行中。2026-11-16 本地新增北大人民国际部、中山眼科国际医疗联系证据，独立联系字段由 1 家增至 3 家；无发布日期明确为空，不编造。未电话核实，全目录及科室直线仍未完成。
2. 七天服务端权限：未实现；计时、所有出口校验、到期/退款和恢复验证。
3. Dodo 独立接入：准入资料已准备，真实平台沙箱未运行；不得沿用视频商品审核或开启收费。
4. 购买与售后：未完成；范围披露、身份恢复、订单、客服与退款/故障补偿。
5. 整体验收与运营：既有本地测试可运行，完整新商品未通过；移动端、恢复、维护责任与最终用户验收待执行。

电话增量测试：npm test 退出 0，证据 .local-demo/contact-test.log。复用可选 contactInfo，允许 published=null；未修改数据库或身份系统。资料日期未知的渲染统一显示 not stated。没有部署或联系任何外部人员。

## 2026-11-17 搜索公开发布实际结果

用户已授权发布并开放搜索。Sites v16 已成功部署，源提交 fe3b813c773fc966fb3cea494486d510b1547e4e；部署 appgdep_6afbfd49ab48819196d032ec51e00397。普通 Chrome 实际访问首页、robots.txt、sitemap.xml、journey.html、demo.html 均200；首页/指引为 index,follow，测试页 noindex，匿名订单API401。400px准备指引无水平溢出。24条站点地图不含测试页。发布内容仍为免费预览，不具备真实收费和七天授权。

十项执行状态：1版本/公开状态检查完成；2内容页索引开放完成；3测试页/API隔离完成；4站点地图及robots完成；5规范URL/基础描述完成（更丰富SEO内容待完善）；6医院/旅行/政策公开内容已发布，关键词需求验证未完成；7普通Chrome线上访问/窄屏已测，原生手机和海外网络未测；8发布成功；9Google/Bing站长验证及账号提交待用户可用账号，未执行；10已记录证据，实际抓取/收录/排名NOT_PROVEN。没有独立应用商店APP，不能承诺应用收录。

已知问题：托管注入的内联脚本触发CSP拒绝，favicon404；未放宽安全策略以掩盖问题。来源内容与用户路径仍可读取，完整登录流程另行验证。命令行访问历史403不能代表普通浏览器不可用，也不能证明搜索爬虫可用。需通过站长工具的实时URL检查核验Google抓取。
