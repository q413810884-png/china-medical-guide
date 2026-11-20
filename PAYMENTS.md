# 收款准备：7 天全站查询

本地付款匹配增量：worker/payment-match.mjs 接受内部标准化、已核验付款记录，校验订单/账号/商品/金额/币种/环境，不包含Dodo API或回调入口。已退款、退款处理中、争议撤权分别保留不同状态；测试证明乱序旧付款不能恢复访问。`npm run test:access` 包含该模块。SQL定义新增access_revoked供新建隔离库测试，已有本地/托管数据库尚未迁移，不能假设CREATE IF NOT EXISTS会升级旧表约束。上线前须制定保留数据的迁移并验证；未连接真实支付。

核实日期：2026-11-20（北京时间）。状态：PARTIAL；网站v65已发布，真实支付未接入，收费未启用。

2026-11-20 再核官方 Merchant Acceptance Policy：仍将人工数字服务、医疗及专业服务、签证办理服务列入不支持类别；数字出版物及固定数字产品可能进入个案审查。不能从 DUO 已有账户推定本站获批。下方准入询问已获用户一次性授权并于2026-11-20发送；已收到AI客服答复，尚未获正式批准。当前七天权限模块、可选资料出口校验及本地 SQLite/浏览器合成付款退款路径已实现；线上收费和平台沙箱仍未接通。旧文中的“尚未实现权限”描述属于此前状态。

## 已确认的产品决定

- 用户确认：一次购买可查询网站全部信息，一周时间；不再按此前 24 小时假设开发。
- 用户确认主体：中国大陆个人。2026-11-20同意先用于预览和测试：USD5/连续168小时、不自动续费；重复扣款、付费无访问、重大范围不符可申请退款；中国工作日2天内首次回复目标。尚未批准真实销售或保证退款到账时限。
- 用户确认由本人负责人工复核和回复，允许将既有Dodo收件Gmail作为公开客服地址；配置在content/service-offer.json。未发送客服测试邮件，收件/人工回复和节假日值守尚未验收。
- 医院及科室的官方联系电话属于待补齐的信息范围。未公布的科室直线不得用总机冒充；分别记录号码用途、科室/院区、官方来源、核实日期和待核实状态。
- 建议实现口径：支付经服务端核验成功起连续 168 小时，不自动续费；重复通知不能延期，退款后撤销权限。七天权限已在本地实现并通过合成事件/SQLite测试；未证明托管支付授予权限。它与旧30天测试报告机制是不同路径。

## DUO 可复用的事实与边界

只读检查了相邻 duostage 项目的 cloud/dodo.mjs、tests/dodo.test.mjs、PAYMENTS.md 和 HANDOFF-ClaudeCode.md。DUO 工作区已有大量未提交修改，本次未修改任何 DUO 文件或配置。

PAYMENTS.md 的早期“没有密钥/回调”记录已被交接文档后续记录覆盖：2026-11-15 11:05 的记录称已在 Sites 配置测试密钥并发布，测试配置 enabled=true；示例事件返回 503。该历史记录不证明完整付款成功，也不证明商户获批或提现。

本次请求 https://duostagevideo.com/api/config 得到 Cloudflare 拦截页，未读到当前配置。当前后台、审核和结算状态 NOT_PROVEN。没有读取、复制或输出密钥。

本次实际执行 `node --test tests/dodo.test.mjs`：4 项通过。覆盖默认关闭/正式开关、签名与时效、目录价格/结账请求、订单匹配与退款争议判断；使用 fixture 和假 fetch，是本地契约测试，不是 Dodo 沙箱付款。

可复用服务端验签、订单匹配和支付状态复核逻辑，但 DUO 的 job_id/视频下载授权不能直接当作本站的用户访问权限。需独立商品、订单命名空间和回调路由，不复用视频商品或覆盖 DUO 回调。是否可沿用同一商户账户须由 Dodo 确认新网站和新业务范围。

## 官方规则核查

1. [商户国家名单](https://docs.dodopayments.com/miscellaneous/accepted-countries-and-territories)：列出 China，个人以本人政府身份证明核验；支持地区不等于具体账户、商品及提现方式获批。
2. [商户业务政策](https://docs.dodopayments.com/miscellaneous/merchant-acceptance)：医疗及其他专业服务、以人工劳动为主的数字服务被列入不支持范围；数字指南/出版物等也可能需要审查。政策还关注简单包装免费内容的价值。本项目可以申请解释“来源可追溯的数字信息查询”是否合适，但不能自行认定豁免。人工医院对接不能未经确认并入商品，不能通过改名掩盖真实交付。
3. [公开费率](https://dodopayments.com/pricing)：美国境内卡/钱包为 4% + USD 0.40；美国以外卡/APM 加 1.5%；退款处理 USD 1、争议 USD 30。一次性购买不是自动续费订阅。按国际卡计算，USD 3 的处理费约 USD 0.565、USD 5 约 USD 0.675，均未含税务、换汇、退款、争议及维护成本，实际以账户报价为准。2026-11-20重新读取当前页：普通结算列为免费；非美国商户USD SWIFT结算列为USD 25。此前“低于USD 1000收USD 5”的FAQ表述本次未见，撤出当前费用结论，仅保留此历史更正。具体账户可用结算路径、银行/中间行费、换汇、最低额及准备金仍需平台确认。

## 2026-11-20 平台回复复查（尚未获批）

已读取同一邮件线程的回复，时间2026-11-20 09:20:32（Asia/Shanghai），消息1a1f68a86818c859。邮件明确自称Dodo AI support assistant，不能认定人工合规审核或准入许可。回复要求实际价格/交付说明、公开服务条款/隐私/退款取消政策/联系入口，再提交Product Information Form正式审核；同一主体可按多品牌机制审查，不替代本站审核。大陆个人具体结算币种/路线未确认；普通结算免费与低于USD1000收USD5的官方资料冲突，账户适用费率仍待确认。未回复此邮件、未提交表单或启用收费。

## 已授权发送的准入询问（2026-11-20）

发送后通过Gmail重新读取，收件人及主题一致，标签SENT；message/thread id：1a1f688d0abbe764。仅证明发件箱记录存在，不证明对方收到、阅读或批准。未附证件、银行卡、密钥；未创建商品或收费。

To: compliance@dodopayments.com（官方 Merchant Acceptance Policy 的业务准入联系地址；2026-11-20读取确认）

Subject: Eligibility review — seven-day access to a China hospital information directory

I am an individual merchant in mainland China and have an existing Dodo account used for the DuoStage project. I would like to confirm eligibility for a separate website before creating a product or accepting payments.

Website: https://careatlas-china-liyue.exquisitegem1.chatgpt.site/ . It is currently a free public preview; no live payments or paid access have been enabled. The site also links to official visa and entry-policy information, but does not handle visa applications or travel bookings.

The proposed product is a one-time purchase of seven days of access to a searchable directory of Chinese hospitals. It organizes official hospital sources, specialties, published contact and appointment channels, and scoped outpatient/inpatient fee information, with review dates and uncertainty labels. The price is not yet finalized. We do not own the underlying official facts; the intended value is organization, comparison, provenance and maintenance, whose quality we still need to validate.

The access product does not provide diagnosis, treatment advice, guaranteed appointments, or collection/forwarding of hospital fees. A broader project idea includes human administrative liaison; that service is not included in this proposed access product and would require separate eligibility confirmation before sale.

Given your medical/professional-services and manual-services restrictions, is this specific digital information-access product eligible? Can it be reviewed under my existing account with a separate website/product? What evidence and policies are required? For a mainland China individual, which payout currencies and routes are available? Please clarify the published free regular payout versus USD 25 non-US USD SWIFT payout, minimum payout, intermediary/bank and FX charges, reserves, refund processing charges and whether original transaction fees are returned. Please confirm rather than relying on the prior video's product classification.

## 本次规则核对与待确认边界

- 2026-11-20只读核查既有Dodo服务邮件：11月15日、17日均提醒商户验证未完成、不能处理真实付款。这是当时邮件状态，不代表今天后台状态；尚未取得当前后台验证通过证据。未打开登录验证码/恢复邮件，未提交身份材料；随后用户明确授权一次准入询问，发送证据见上。
- 商户国家资格以核验身份证明签发国判定；China列入名单不等于本站、具体账户或人民币提现获批。不得要求用户在聊天提供证件。
- 官方政策最后修改标2026-05-20。本次仍列人工数字服务、医疗/专业服务、签证代办及预订限制；数字出版物和标准化产品可进入个案审核，但本站七天查询并无自动豁免。目录中的免费签证信息不等于代办服务，仍须如实披露整站内容与实际交付。
- 当前公开卡费计算仍为美国卡4%+USD0.40、非美国加1.5%；USD3/5例仅测试经济性，不是定价决议。退款USD1、争议USD30可超过低价订单收入；未计内容维护、支持、税费和支付失败成本，不能据手续费余额宣称盈利。
- 准入询问已按用户授权发送一次，包含具体结算/退款问题；后续外部动作仍按授权范围执行。无需为继续本地工程提供密钥。

## 开通前验证关卡

- 平台书面确认新业务、网站及个人主体适用性；用户授权后才能发送上述询问、创建平台商品或提交审核。
- 价格、交付范围、开始计时规则、退款与客服政策确认；正式支付开关保持关闭。
- 当前完整医院数据在 public/app.js 及公开页面中，不能只加按钮收费。须在隔离环境建立服务端访问校验，并检查静态包、来源清单、详情页与下载接口绕过路径。不能承诺收回已公开或已保存的数据。
- 测试商品和安全注入的测试密钥；不索要聊天中的密钥，不使用 DUO 商品作本站收费。
- 沙箱实际验证创建、支付、取消、重试、重复/乱序事件、退款、到期、跨用户访问和服务重启。回跳页面不授予权限；只有已核验的服务端订单状态可授予。
- 托管登录、支付回调送达和订单持久化仍须分别证明。真实收费、提现及用户最终验收均 NOT_RUN。

## 正式审核提交准备（未提交）

- 网站：原Sites公开URL；v65公开可读，信息访问产品仍销售关闭。
- 产品：来源可追溯的中国医院信息目录，计划一次性连续168小时全站访问，无自动续费。USD5已批准用于预览测试，正式销售/最终税费展示仍待确认。
- 内容覆盖：30院12城、25预约指南、30联系来源、9院58费用项；历史价格、未知字段和待核实范围对外明示。原始官方来源可独立访问。
- 不提供：医疗建议/治疗、保证挂号、医院费用代收、签证或旅行代办；人工医院外联不包含在本商品内。
- 已公开：offer/terms/privacy/refunds/support预览页面及用户授权客服邮箱。经营者正式披露、适用规则审查、保留/删除和人工售后流程仍未完成。
- 技术：现有ChatGPT平台登录；旧托管合成订单可写读、下载、模拟退款。七天权限仅本地集成验证，未创建本站Dodo商品/回调或配置密钥。不得复用DUO视频商品。
- 获客：搜索自然流量计划；Google首页已收录，不代表任何关键词排名或付费需求验证。未投放广告/对外宣传。
- Dodo后台：Google登录后要求设备通行密钥/已有身份验证，当前停在/login/verify。未修改安全设置、未提交审核表单或新建商品。继续操作需用户自行完成该验证；不在聊天索取验证码或证件。

## Dodo协议准备增量（本地，未接入线上）

worker/dodo-provider.mjs实现仅test模式的内部核验：Standard Webhooks原文HMAC、5分钟时间窗、多签名轮换、固定test API重读、业务/品牌/商品/账号/订单/checkout/数量/税前金额核对、退款和争议状态检查。paid_at只采用已保存的原始成功时间或已验签payment.succeeded事件时间，不用付款创建/最后更新时间冒充成功时间；时间缺失时不授权。未添加公开回调路由、checkout创建路由或生产迁移，生成Worker不包含该模块。

新增环境变量名均以DODO_INFORMATION_开头：TEST_ENABLED、MODE、API_KEY、PRODUCT_ID、BUSINESS_ID、BRAND_ID、WEBHOOK_SECRET。MODE仅支持test；尚未配置任何值或调用真实API，不能据本地签名/HTTP替身测试称沙箱已通。正式接入仍需持久化信息商品订单、保存原始成功时间、幂等回调入库及失败/退款对账；不能沿用旧30天测试订单冒充七天付费商品。退款处理中后又失败的恢复/补偿须有可审核处理机制，当前保守撤权逻辑不会凭旧paid事件自动恢复，未完成此项不得上线。

当前官方依据：https://docs.dodopayments.com/developer-resources/webhooks （Standard Webhooks核验）；https://docs.dodopayments.com/api-reference/payments/get-payments-1 （付款创建时间并非成功时间、商品/退款/争议字段）。2026-11-20读取。
