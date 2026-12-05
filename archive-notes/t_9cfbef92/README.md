# 中国医疗指南 · China Medical Guide

## 当前运行状态（2026-11-24，优先于历史说明）

界面修复：公开查询入口与账户购买页沿用现有绿色视觉统一；支持Enter搜索、正常尺寸购买确认框、真实权限后才出现受限指南入口；付费目录清理旧销售关闭/预览承诺。当前发布与验收以QA最新段落为准。具体第二套原稿未定位，本轮不声称原稿复刻；最终外观仍由用户验收。

获客工作以ACQUISITION.md为准：6个免费可索引入口（含3篇新指南），付费目录保持门禁；IndexNow仅通知公开网址，真实回执见QA，社交5平台稿未发布。Google首页收录不等于关联关键词排名/流量。

公众正式购买已开放；当前最新v113/env11/public，具体部署与证据见QA。免费疾病→成人/儿童/科室覆盖确认→登录→购买USD5/168小时、不续费→服务端核实付款后查询资料。现网已验证公开购买入口、原未付订单复用、未付费拒绝资料、匿名资源保护与账号导出。Dodo三项审核通过、LIVE商品和回调启用，结算ACTIVATED；尚无真实客户付款、退款到账或银行结算，不能称商业实收已验证。Dodo公司明确禁止商户自买，不用自买制造验收证据。

权威源码仍为本Sites checkout，GitHub为私有备份；版本/发布/实测回执见QA.md与LAUNCH-READINESS.md。医院资料缺项和自动留存清理仍需继续完成，未提供的费用、排期、外籍和语言服务不得推断。


## 已确认的产品边界（2026-11-23，优先于下方历史记录）

本站销售整理后的中国就医信息查询权限（USD5／168小时），不销售医院对接。商品是信息本身及其查询便利：医院/科室、官方挂号渠道与操作说明、医院官网/APP/公众号/小程序入口、公开费用与有来源的区间、就诊材料、语言服务、一般流程与时间参考、官方联系电话。用户拿到信息后自行联系、预约、确认接诊、治疗及返程安排；本站不介入、不跟进、不承诺医院回复或预约成功。医院回复、逐家外联、患者个案确认均不是目录发布前提；优先整理已有官方公开信息，不新增医院联系。

流程与时间可使用官方或权威来源的一般参考，不要求每条都取得医院个案答复；但必须区分一般参考、某院已发布规则、当前排期和个人安排。没有依据时不能写“中国统一等待几天”；病种/分期可用于组织有来源的一般资料，不据此生成个人治疗方案、统一疗程或总价。单项费用、套餐、估算范围及未包含项须区分。

每个医院记录提供核实过归属的官方电话；有科室/国际部电话则分别标注，没有直线就给医院总机，不编造多个号码。优先提供官方预约网页；APP/公众号/小程序有可用官方入口则提供并注明打开条件，无法直接打开时展示官方名称或院方发布的入口，不能伪造深链接、宣称所有浏览器都能打开。由用户自行使用翻译工具与医院沟通。

后续获客渠道：Google、Bing，以及YouTube、TikTok、Instagram、Facebook、Reddit。此为后续内容分发候选，不代表已开通或有效；当前先做好信息商品，不据此授权创建账号、发布、群发、广告付费或外联。

## 历史产品与状态（2026-11-21；当前部署以QA.md末尾为准）

2026-11-22：Hermes原生项目careatlas（中国医疗指南）已登记本目录，并绑定同名看板；总览任务t_ab932754记录网站、GitHub、证据位置和上线条件，未分配Agent或启动调度。管理入口为Hermes项目列表“中国医疗指南”；CLI可用 `hermes project show careatlas`、`hermes kanban --board careatlas list`。Sites仍是主源码，不由看板自动发布或收费。

隔离本地验收可运行 `LOCAL_PREVIEW_DB_NAME=acceptance-20261121.sqlite LOCAL_ACCESS_ANONYMOUS=1 npm run dev`。数据库名仅允许本地.sqlite文件名，固定放在忽略目录.local-demo内；不重置旧test.sqlite。迁移在事务中执行，失败回滚并保留旧库。默认旧库若已有无迁移记录的表，会明确失败，不能自动认领未知Schema。该模式仍是本地合成环境，不是托管登录或真实付款。

用户最新明确：只做面向海外用户的中国医疗信息查询，拟一次USD5/连续168小时/不续费；首发不提供医院对接、代约或人工交付。医院、科室、已有公开费用、预约材料、语言、官方联系方式及来源日期是商品内容。用户自行通过官方渠道联系医院。缺项明示，不以医院回复或逐家电话核实作为信息查询首发的前置条件；不猜测医疗或费用信息。

当前线上v98，收费关闭；首页已收敛为免费预览与七天查询两个入口，移除对接服务宣传和测试流程入口，现有信息查询/收藏/对比保持。旧草稿及TEST工具作为历史工程成果保留，不继续扩展为首发人工服务，也不新增医院外联。已有授权发件仅保留记录，收到回复后按许可核对资料，不自动追发。

代码/本地合成支付链路与真实收费严格区分：商户准入/身份结算、正式收款配置和真实购买交付未验证，不能标完成。当前证据见QA.md，支付阻碍见PAYMENTS.md，源码继续以Sites仓库为准。

## 历史状态（v87，以下不代表当前版本）

v87新增北京普通门诊/住院诊查区域官方参考：三级门诊基础及职级加收、住院诊查与床位区别、后续执行日期及适用限制。首页/北京医院页可达，桌面和400px实际表格/来源/跳转通过；不当作具体医院国际部价目，仍9院58项。行政来源指南现20条，维护198声明/97URL；这不代表全部已复核。

v86权限页补现有ChatGPT登录入口，售前说明同一购买账号及地区/移动端/恢复未验收范围；实际匿名点击到auth.openai.com/log-in，401提示与五政策页200/销售关闭回归通过。没有完成新的登录或账号恢复验收。Dodo补充邮件已获“转交团队”确认，尚无准入批准。

v85将未发结账请求的目录检查失败保留为created，支持原请求安全恢复；丢失sessionStorage后可从服务器列表Resume。真实浏览器+内存SQLite演练0POST失败→同一订单1POST恢复通过，仅本地provider替身。托管原needs_review重试仍409、两张TEST表逐字段不变，不自动清理旧异常。

v84用北京儿童医院原站补国际部直线59616263、时段/地址、一般门诊预约指引及ENT类别；实际匿名400px儿童ENT查询1条并进入独立来源详情。合成四项交付稿已生成：注册/预约partial，语言/费用unavailable；未发送或绑定收费订单，四项验收门槛未通过。

v83受限TEST只读复核可从保存会话自动发现付款引用，随后完整核验。已用原Dodo拒付会话实测自动查到failed付款，无手工输入；两张TEST表均3行且逐字段不变。没有会话ID的needs_review仍不能结案，未实现旧链接取消或真实商业处理闭环。

v82在隔离付费HTML增加状态复核：到期关闭、回页检查及最长60秒轮询；只读status不返回医院数据。内存SQLite+真实浏览器验证已打开目录退款关闭、医院详情真实计时到期及状态503关闭。免费预览不注入，匿名status401；现网正式门禁/权限表仍未启用。

v81修正隔离付费模式：有效权限首页返回原疾病主流程，access页确认成功后提供入口；未购买/过期/退款仍售前页。临时内存SQLite+真实浏览器验证白内障查询、详情/下载接口200及合成退款后403。正式权限表、生产支付和线上门禁仍未启用，不能称真实购买交付。

v80疾病入口扩至14个主题：新增慢性鼻窦炎/耳鸣→ENT、心力衰竭→Cardiology、骨关节炎→Rheumatology或Orthopedics。独立匿名线上浏览器已验证5条成人路径（3/3/2/1/1条科室记录）、儿童ENT空结果及400px无溢出；胸痛等未知输入不猜测。具体病种接诊/临床适配仍未证明，目录不是完整疾病库。

v79补充瑞金医院政府专页的国际服务邮箱、英语服务范围、门诊/住院楼层与电话时段；电话/邮箱入口及独立复核日期已在现网浏览器确认。预约材料/海外手机号/实际预约未证明，独立预约指引仍28/30。

v78新增后端付款请求保护：有效权限或已知未决订单阻止新请求；同一旧请求复用原会话。本地完整测试通过，托管已登录账号并发新请求均409、旧请求200 reused；两张测试表前后均3行且逐行不变。有效权限及全新账号并发创建仅本地替身验证；旧付款链接取消、人工关闭未决订单和真实商业验收仍未完成。

v77统一36个公开内容页的价格范围/条款/隐私/退款/客服入口，并补疾病导航的浏览器内处理披露；静态资源使用内容哈希。匿名线上逐页检查和400px服务链接通过。Dodo仍停在账户类型选择，只有AI准入答复；完整PIF本地草稿及一次补充人工预审邮件已准备，待外发授权。未提交审核或开启收费。

v76主入口已按用户要求改为疾病/既有诊断→确认科室及成人/儿童服务→候选医院理由→预约/费用/联系方式。首批10个中英文主题，仅浏览器内精确导航、不上传/保存输入、不诊断或按临床质量排名；未知/否定/多病情不猜测，儿童资料不足明确无匹配。线上肺癌→肿瘤科→3条信息→医院详情已验证，完整测试通过；覆盖仍有限，非全部疾病库。原目录保留为辅助入口。

v74补充华山、中山、深圳三院独立官方预约指引；中山国际部采用当前院方地址/邮箱/材料来源并提示旧目录差异。现为30院12城、28条预约指南、9院58条费用证据；瑞金/湘雅独立预约路径仍待核实。公开匿名页200与受限测试接口401已实际检查，无新收款或医院外联。

2026-11-20 v73新增受限TEST订单只读对账入口与人工处理分支，已用既有Dodo退款/拒付交易及错单实际验证，DB前后保持不变。缺回调/退款失败分支已有本地测试与人工重放指引，自动对账、告警和真实补偿未完成。客服邮箱同邮箱收发自测已通过，海外送达与负责人真实履约仍待验收。

已授权追加两张独立测试表并部署，旧订单两行的迁移前后摘要一致。Dodo独立TEST商品、专用密钥及回调已配置；实际平台测试卡拒付、成功付款后168小时权限、重复回调不续期、全额测试退款撤权，以及退款后重放旧成功消息已取得托管证据。v72回放收到200且权限保持403；无真实资金。详见QA最新章节。

真实收费仍关闭，本站仍公开免费预览。商户准入/PIF、正式品牌和结算、人工咨询收件回复、退款失败补偿、跨账号/海外真实设备验收尚未完成；不得把TEST链路称为完整商业闭环。客服邮箱已获授权公开，人工回复由用户负责。下方早期日志中“无支付商接入”“尚未登录”“未做沙箱”均为历史状态，以本节及QA最新实测为准。

当前原项目公开免费预览，30院12城、30条独立联系来源、28条预约指南、9院58条选定费用证据。费用筛选已上线；资料数不代表已确认接诊/现价。最新逐项验收以 [LAUNCH-READINESS.md](LAUNCH-READINESS.md) 的逐项审计（含历史版本标注）为准，实际测试证据见 [QA.md](QA.md)。下方标注2026-11-16的扩充日志均为历史，不应照其旧数量验收。

2026-11-20 用户确认没有榜单授权，采用官方外链查询。当前源码已移除全部复旦名次字段及其展示/导出，只保留独立来源的服务类别。旧版本日志中的榜单说明为历史记录，不代表当前产品；新生成的旧订单报告也省略名次，不修改存储快照，不召回已下载文件。

七天权限已有服务端规则、独立事件表、数据库读取适配器和 `/access.html` 页面；可按医院/城市/专科关键词查询，阅读官方联系来源及 `/preparation.html` 资料准备指引。生产权限写入和支付商回调尚未连接，不能收费。较早章节中的“七天权限未实现”指原版本，完整商业闭环仍未完成。

运行 `npm test` 和 `npm run test:access`。普通本地预览 `npm run dev`；隔离付费模式用 `LOCAL_INFORMATION_PAYWALL=1 PORT=4176 npm run dev`，匿名检查另加 `LOCAL_ACCESS_ANONYMOUS=1`。这些变量只由本地脚本使用，不会配置线上站点。

仅本地合成事件演练：`node scripts/access-fixture.mjs paid unique-test-name`，随后同名 `refunded`。脚本固定使用 `.local-demo/test.sqlite` 和合成身份，不接受客户身份或数据库路径，不联系支付平台；同笔交易不会重置续期。测试记录保留，不当作真实付款证据。线上需单独配置 `INFORMATION_ACCESS_DB` 并完成授权迁移及托管身份验证；`INFORMATION_PAYWALL=enabled` 尚未在线启用。默认仍为公开预览。

已实测本地 Chromium 的授权查询、中文筛选、详情、行程导航和退款清空；原生手机、海外网络、真实购买/退款及 Google 实际收录仍未证明。Dodo 准入询问草稿见 PAYMENTS.md，尚待外联授权，不能借用 DUO 商品替本站收费。

Working prototype. Sites access was public when checked on 2026-11-16. Working name is not trademark/domain cleared.

Latest owner decision (2026-11-16): one purchase should unlock all website information for seven days; merchant is a mainland China individual. Price remains undecided. This supersedes the proposed 24-hour access scope; seven-day policy and local tests exist, while real payment and hosted access activation are unverified. Dodo reuse assessment, current evidence and an unsent eligibility inquiry are in [PAYMENTS.md](PAYMENTS.md). Existing USD 5 / 30-day sample-report tests do not implement the new product.

## Source and build
Edit `public/` for the directory and clearly labeled test UI, `worker/handler.mjs` for the server. Run `node scripts/build-worker.mjs` to embed assets in the Worker. `.openai/hosting.json` preserves the existing project and declares D1 `DB`. `dist/server/index.js` is generated; do not edit it. Do not use the old static dist root as the current app.

## Implemented
30 hospital records across twelve cities with official-source references (including unresolved retrievals); search/city filters; source dialogs; local shortlist and worksheet download; unsent administrative liaison draft. Dated fees become historical after service date; old reviews are marked overdue, not automatically refreshed.
The `/demo.html` page has authenticated TEST ONLY orders with a fixed USD 5 fixture, simulated payment/refund, sample report response and D1 persistence. No payment provider is connected. No hospital is contacted. No patient data/free-text fields are accepted. Users may explicitly confirm per-order deletion; sample access expires after 30 days. Minimal pseudonymous deletion receipts have a 90-day expiry target, with automatic physical cleanup still disabled. This is not a PayPal sandbox integration or purchased research delivery.

## Verification
Run `node tests/smoke.cjs`, `node tests/order-domain.cjs`, `node tests/server-demo.mjs`, `node tests/sample-report.mjs`, `node tests/demo-ui.cjs`, and `node tests/pages.mjs`. Directory has actual desktop and 400-CSS-pixel browser checks. Local-development server demo has a real-browser full cycle using a clearly labeled synthetic identity and local SQLite, including actual sample download and reload persistence. Hosted D1 schema exists but cloud-browser signed-in test workflow is blocked on owner authentication; a native read-only view shows an existing test row and expected column names; the current controlled browser still lacks a signed-in identity, so no full hosted account workflow is proven. Read QA.md for exact verification boundaries.

## Launch blockers
Real merchant identity/provider approval, payment integration and signed webhooks, legal/privacy review, approved sale scope/prices/refunds, purchased-report quality assurance, receipts/support, public SEO/domain and weekly source-refresh activation. Do not equate the test workflow with live commercial readiness.

## Editorial publication gate and weekly review preparation
Every `node scripts/build-worker.mjs` now runs `scripts/content-audit.mjs` before writing build output. Missing provenance, duplicate/unsafe IDs, malformed or future review dates, non-HTTPS/credential-bearing source URLs, unqualified prices, prices on unretrieved sources and unlabelled deposits block the build. This validates structure, not truth: a human must still open and verify the official evidence.
`node scripts/review-sources.mjs [previous-manifest.json]` prints a fresh offline review queue, and optional added/removed/changed-record comparison without fetching sources or changing dates. The generated `content/source-manifest.json` is tracked with each source commit and served at `/source-manifest.json` with the existing noindex header. Its recursive deterministic SHA-256 fingerprints cover hospital snapshots and editorial guide metadata. External webpages and editorial prose are outside the fingerprint scope. Recomputing/rebuilding is not source re-verification. Review overdue/unavailable/unknown-effective-date flags remain explicit rather than automatically approved. Run `npm test` for the maintained complete local regression command.

### Operator source review

Run `node scripts/review-sources.mjs` to refresh the offline queue without changing any recorded review dates. Start with unresolved sources, overdue reviews and historical prices. Use the manifest's source and scope to check the official page. Record a new UTC review date only after reading the source and comparing the displayed claim with it. Record missing/conflicting evidence explicitly and leave case-specific appointment or visa eligibility pending. Review the hospital fee and separate appointment source independently.

Edit hospital records in `public/app.js` and guide metadata in `content/guides.json`. Guide prose is in `public/methodology.html`, `public/journey.html`, `public/preparation.html` and `public/hainan.html`; keep each source marker aligned with its metadata entry. Run `npm test` before handing over the local result. Compare the queue with the prior manifest using the optional filename argument. A human operator must own recurring review and approve changes. No scheduled refresh runs today.

### 当前实施重点：轻量行政信息沟通

按用户2026-11-20明确的方向，优先让海外用户找到医院/院区、科室或服务类别、门诊/就诊方式、官方预约、外籍材料问题、费用范围与联系方式。内部维护仍以官方来源、日期、适用范围和待确认项为核心。新医院页把联系/预约/费用入口放在前部，院区说明及护照/手机/语言/材料问题用可展开区承载；问题清单不等于医院已确认的材料要求。不新增病历收集、诊断或治疗承诺。原35项扩展及商业验收状态继续保留，不因界面整理标为完成。

### 线上公开预览验收（v64）

以下是可复核步骤，不表示支付、预约或交付已经打通。实际执行回执见QA.md及本地evidence。

1. 打开原站，确认目录30院/12城；中文搜索上海应为8条、儿科5条、耳鼻喉/英文ENT各3条，组合上海 儿科为2条；选择Xi’an仅出现高新，切换Nantong仅出现通大附院，再重置筛选。分类是来源描述，不是国际部开诊或质量认证。
2. 打开医院详情，核对号码用途、来源、日期、价格类别及未知项。南通影像费用为元/部位，不是国际报价或完整检查账。电话链接存在不等于已拨通。
3. 收藏医院、打开对比并下载研究表；从Prepare a request选择医院及陪护/回国复查/协助问题，预览后下载。检查UNSENT、每项Pending、联系来源、预约指引及不填病历提示；不提交或发送。
4. 打开journey.html#unilateral，选Canada/2027-01-01应提示超出已核实期限，改Russia应清旧结果并可重查；始终保留就医/陪护未确认。与57国过境和61国海南查询分别使用。
5. 打开budget.html，只用自拟测试金额核算；未输入项目不当作零，押金不重复计入最终费用，币种不得自行混算。不要填真实病历或身份信息。
6. 分别在约400px和桌面宽度检查筛选、弹窗、下载及返回目录。匿名订单/权限接口401是未登录限制，不是成功验收；登录后业务读写仍须专门验证。

网站仍免费公开预览，付费入口未启用。Google所有权/实时可索引、实际收录和关键词排名是不同证据；当前不能承诺已搜到或付款后完整使用。

### 本地验收

在此 checkout 下使用 Node 22 运行 `node scripts/build-worker.mjs`，运行 `npm test` 执行构建及当前全部自动测试。预览运行 `npm run dev`，在浏览器打开 `http://127.0.0.1:4173/`。

1. 从目录打开上海预约和签证指引，对照官方链接、核实日期、复核期限和适用限制；打开 `/source-manifest.json`，核对当前医院记录及指引清单。
2. 将浏览器调整为约 400 CSS px。选择医院及行政问题，预览并下载请求草稿；确认每条所选问题都有待核实状态、答案、证据、日期及剩余疑问字段。用合成内容填写操作员工作表即可演练人工交付；草稿和工作表均留在本地。
3. 打开 `/demo.html`，创建合成测试订单，模拟付款、生成并下载样本，刷新检查持久化，模拟退款后检查下载入口撤回。测试数据保存在此 checkout 的 .local-demo 中。

4. 按 DELIVERY-FLOW.md 运行本地操作员 create/render 命令。对照已生成的 .local-demo/acceptance-delivery.txt，检查已答复和无法确认事项、证据及限制。

### 专科目录增量（2026-11-16，本地未部署）

目录现为 16 家，保留原有 12 条，并补充天坛、复旦眼耳鼻喉、中山眼科中心、深圳三院。11 家具有共 12 条已读历史专科证据，覆盖 10 个专科筛选项；其余医院没有专科证据不代表质量较差。可同时选择城市、专科并按中文医院名／专科词搜索；收藏、下载、详情页和测试报告保留证据年份、区域、来源与独立复核日期。

内容组织参考 medicalBridge 的科室入口及 China Patient Support 的城市／专科／院区信息结构，仅作产品参考，不把其营销描述当医疗证据：
- https://medicalbridgechina.com/zh/hospitals
- https://chinapatientsupport.com/zh/hospitals

专科事实来自复旦大学医院管理研究所 2023 年专科声誉原表：https://fdygs.q-health.cn/news2023-1.aspx ；深圳三院使用华南区域表：https://fdygs.q-health.cn/news2023-1-41.aspx 。这是有意选取的历史背景，不声称最新榜单；不推断治疗结果或任何院区的实际接诊。行政信息另取医院／政府来源。天坛政府服务页重复取回失败，列入 secondary_source_unresolved；深圳三院开诊公告不当作当前接诊确认。

验收示例：选择 Ophthalmology + Guangzhou，搜索“眼科”，收藏并下载；选择 Infectious diseases + Shenzhen，确认详情标注 South China 而不是全国名次。七天复核队列独立检查专科来源，不改写原价格日期。未实现的专科、医生、院区和当前接诊信息保持待核实，目录覆盖并不完整。


### 儿童医院、数量与官方预约入口（2026-11-16，取代上节数量）

当前 20 家：北京 6、上海 6、广州 4、深圳 4；新增北京儿童医院、复旦大学附属儿科医院、广州市妇女儿童医疗中心、深圳市儿童医院。Pediatrics 筛选有 4 条，城市和专科数量均由当前数据计算；专科可重叠，不能相加当医院总数。儿童医院分类不等于专科实力排名；其中 3 家另有 2023 小儿内科声誉证据，深圳儿童医院未填造排名。

8 家详情页有独立官方预约指引入口，其余明确待核实。链接使用已找到的官方 HTTPS 页面，不构造小程序 scheme、appId 或第三方黄牛链接。儿童与监护人信息只在医院验证过的系统处理。广州妇儿预约网页在真实浏览器成功打开，但不证明小程序唤起、海外证件注册、实际挂号、签到或排队成功。北京儿童医院的 APP／服务号名称来自 2023 政府指南；上海儿科与深圳儿童官方指引本次直接取回失败，保留失败标记和官方链接。

费用分开显示门诊参考、项目单价、押金与未核实治疗总额。已有具来源的金额继续使用原记录和核实日期；没有新增编造的儿童专家／主任价格。医生职称、普通/特需/国际门诊、院区及出诊日期必须同时匹配，才能填具体挂号价格。现有价格覆盖 PARTIAL，儿童医院当前分级挂号费和治疗项目费用仍待取得官方证据。预约和费用元数据纳入构建检查、快照指纹及独立过期队列。

本轮验收：筛选 Pediatrics，再逐个选四城，每城应有 1 条；搜“儿童”应有 4 条；打开广州妇儿详情的 Official booking channels，外链应进入 ihis.gzfezx.com。只检查页面和导航，不提交预约或个人信息。


### 需求研究与住院收费增量（2026-11-16，最新状态）

市场核查及产品判断见 MARKET-RESEARCH.md：区分在华居民、旅行中就医、专程入境求医、港澳跨境与医疗旅游体验，不提供全国来源国/城市排名或未经证实的市场规模。网站的信息报告说明已明确医院比较、预约路径、门诊和住院费用构成、未知事项与来源日期。尚未开展付费意愿访谈或销售。

目录 21 家（北京6、上海7、广州4、深圳4），儿科分类5家。新增上海市儿童医院独立条目，不与复旦儿科混用价格。该院6月30日官方公示选录12条费用，包含普通门诊基价、医生加收、特需档次、床位、住院诊查、护理和一项操作单价。补充北大人民国际患者病房参考，以及中山肿瘤官方PDF中的6条特需门诊/床位/住院诊查/护理参考。现在6家医院有23条结构化费用项目，并不代表21家费用齐备或这些项目全部已经确认对某个外国患者适用。

单位、加收语义、服务档次、来源、核实日期和未明确的生效日期保留在详情页、比较下载和测试报告。请求草稿新增门诊费用核实与住院/押金问题。不得按最低价当报价，不把床费/押金当总治疗费，不从医生职称推算实名挂号费用。港大深圳来源仍超时；中山眼科新价格公示链接返回404，不把搜索摘要金额填进目录。


### 逐来源复核回执（离线工具）

`node scripts/review-sources.mjs --worksheet .local-demo/source-review-receipt.json` 创建新回执，已有文件拒绝覆盖。每个医院主来源、联系、预约、保险、费用项、专科和指南独立列项，初始全部pending。只填写公开来源证据，不填写患者资料。

逐项打开原始官方来源后填写review：outcome为matches_claim/change_needed/unavailable，reviewedAtUTC为实际UTC时间，method保持webpage_only，finalURL为实际页面最终HTTPS地址（无法取得可为null），evidence记录证据文件位置或公开页面定位，notes记录对照与未核实范围，secondsSpent记录实际耗时。没有检查的条目保持全部默认值，不因HTTP200或构建成功标记matches_claim。

`node scripts/review-sources.mjs --validate-review .local-demo/source-review-receipt.json` 校验完整性、来源及声明指纹、时间和证据。valid仅指回执结构与当前资料一致，不证明内容真实或审批通过；pending计数仍是未完成工作。源资料变化后旧回执拒绝使用，需重新对照。校验绝不修改checked日期、源代码或线上站点。change_needed需人工比对证据后编辑原始资料并测试；unavailable不能刷新成功复核日。运营负责人仍未指定，本工具不启动定时核实。

### 减少复核重复操作

维护清单现包含14个疾病导航主题，按同一来源分组、指纹校验及旧回执重整流程处理；别名、科室或范围变化会使旧映射回执失效。2026-11-21离线统计为195个声明/94个独立URL，不代表已完成195次复核。当前回执 `.local-demo/source-review-v84-navigation-rebased.json` 保留历史证据，194项pending只是这份回执的待填状态，不抹除网页已有核查日期，也不证明本次网络核实。

`node scripts/review-sources.mjs --source-groups` 按完全相同的来源URL列出对应targetId，可打开一次PDF后逐条核对关联声明；不合并不同查询参数，也不批量通过。v50当前164个独立项对应68个URL；这不是维护工时估算。

`node scripts/review-sources.mjs --validate-review <receipt.json> --summary` 只输出一致性、错误、各状态数量、已记工时及下一动作汇总，保留非零失败退出码。省略--summary可查看逐项结果。新建回执所有项pending表示本次回执尚未填写，不抹除代码中已有来源核查历史。工具不联网，不更新来源日期或发布。

资料更新后可运行 `node scripts/review-sources.mjs --rebase-review <old-receipt.json> <new-file.json>`。旧回执先检查自身声明指纹和复核字段；只有targetId、exact source、claim和指纹均未变时保留原review，变化/新增项为pending，删除项记入汇总。新文件拒绝覆盖，原回执不动。generatedAtUTC保留原复核周期起点，rebasedAtUTC为迁移时间，previousReceiptSHA256追溯上一回执；迁移不是新复核/审批/日期刷新。只核对回执一致性，不能证明审核者身份或来源真实。

## 人工客服执行边界（尚待收件/回复验收）

客服邮件由用户本人查看与回复。收到访问/退款问题后，仅以购买账号和订单编号核对，不索取卡号、病历或证件；区分付款记录、权限状态和退款到账，不用撤权截图代替退款凭证。纠错仅需页面链接、字段及官方公开来源。每项处理应记录收到时间、问题分类、负责人、首次回复和结果；未核实的问题明确标注未核实。涉及医院外联必须先取得该次具体授权，不能因用户下载了请求草稿而自动联系医院。当前客服邮箱已获公开授权，但网站未验收真实收件/回复，未提供自动接单或自动外发。


运营统计：经营者入口 `/operations.html`，数据来自仅经营者可读的 `/api/operations/report`；须平台可信登录身份与 `OPERATIONS_OWNER_EMAIL` 精确匹配。`OPERATIONS_METRICS_ENABLED` 默认为关闭，开启前先迁移0007；缺表或不可读取时返回未取得，不伪装为0。不要用点击计数推断独立访客、真实付款或银行到账。Sites关联每日09:00只读巡检已建立，自动首次运行尚待验证；主源码与私有备份关系不变。
