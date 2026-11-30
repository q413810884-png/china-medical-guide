# QA and source audit

## 2026-11-24 公开首页与购买体验修复（当轮截图审查）

最终v113发布：source b4180c134178a0d1f8d63c673df8d2d13c8520a9；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_cd4e677e4e488191994b7297ea7d0b65；deployment appgdep_6b055f8a38388191a2cabe4e384e3ef1，succeeded 2026-11-24T09:57:42Z/env11/public未变。与v112版式相同，仅校正访问提示中的订单位置并带入验收记录。

最终现网负向验收：不匹配条件使确认区与购买区同时隐藏；当前未付费账号点击检查权限返回明确未激活/不要重复付款，受限指南仍隐藏。发现旧提示称订单位于above，与新窄屏上下布局不一致，已改为on this page；最终完整回归通过（/tmp/careatlas-ui-release-final-20261124.log），该微文案补丁另存发布回执。

v112已上线：source d2101c00be6ae1355d80eed17fa80d83034e2e73；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_8808184f341881918dc979bc8b6c4124；deployment appgdep_6b055dbe8a34819198e982c5c87211d4，succeeded 2026-11-24T09:50:03Z，env11/public不变。原网址真实1280/400实测新hero/form存在、30院/12城/14主题计数正常、Enter查询到成人覆盖、无疾病URL参数、旧订单引导复用。截图live-desktop/live-mobile/live-result/live-access-mobile/live-access-desktop均在ui-20261124前缀下，已查看。

现网购买页checkbox20px，400px下scrollWidth=clientWidth385、受限指南隐藏、原未付款订单使新购按钮禁用；/api/information/orders200仍1单且无付款绑定、未付费/api/access/information403、匿名/app.js401、sitemap200仍6个公开URL。未创建订单、未填写真实支付资料、未扣款/退款；不把该流程升级为真实付款后交付。最终外观待用户验收。

BEFORE/v111：真实浏览器公开首页为单列信息查询页，与既有付费目录视觉不同；购买页确认框实测width1155.625px，导致横向溢出；目录源码残留Payments are not enabled/Sales are closed/No payment taken及未售卖弹窗。第二套完整原始设计稿本轮未找到，不宣称像素级复刻；采用现有项目绿色/衬线标题体系，未重建项目或另选服务定位。

改动：公开首页桌面双栏、手机先查询后覆盖/费用说明；真实表单支持Enter，定位成人/儿童确认；动态目录数量仅计数不泄露医院名字。账户/购买双卡片、20px确认框、明确5美元/168小时/不续费、范围折叠说明；已付用户入口只在权限核实后显示。付费目录清理旧销售关闭文案，范围弹窗与正式商品一致；暂停新购时不再误称全站免费。没有改变认证、Dodo密钥、支付规则、Schema或真实订单，没有付款/退款/医院外联。

最新完整npm test退出0（/tmp/careatlas-ui-release-20261124.log），含支付/退款/过期/重复回调/免费资料边界旧回归；新增有效权限目录不得展示关闭态、指南导航仅在已验证权限显示的回归。git diff --check通过。源码原有ACQUISITION等5处dirty工作保留，随本轮打包，不归作本轮独立新成果。

当轮截图及步骤（均在.local-demo/evidence；已逐张查看）：
1. v111真实公开首页desktop/mobile：ui-20261124-before-desktop.png、before-mobile.png；购买before-access.png显示确认框错位。
2. LOCAL新首页：ui-20261124-local-desktop-final.png、local-mobile-refined.png、local-320.png；1280/400/320无横溢，400px输入top593/按钮top657，320px输入top665，含本地测试条。
3. LOCAL查询：按Enter匹配cataract→adult→coverage，焦点到discoveryAge、网址无查询；local-result.png；unknown条件的上下文和购买区均隐藏，不促购。浏览器自动翻译可能使静态标签中文/动态状态英文，不作为完整多语言能力已实现。
4. LOCAL账户：local-access-desktop.png、local-access-mobile.png；checkbox20px，385px有效视口scroll385，确认后按钮启用，没有点击创建订单。
5. LOCAL合成已付目录：local-paid-directory.png、local-paid-mobile.png；白内障成人匹配3记录，旧关闭提示消失，400px无横溢。该过程是无数据库/无真实身份/无provider传输的隔离本地夹具，绝非真实付款后的线上交付验收。

上线后回执与真实账号复核另记。最终审美/风格由用户验收；医院费用/时间/语言资料缺项、真实独立客户付款与银行到账、点击渠道统计、定时运营任务和社交账号发布仍不能标记完成。


## 2026-11-23 多渠道搜索获客入口

v111正式发布：source d8cca66192897826f12df278cfcdb4d4130daf81；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_a62fdae280c88191bea382fd1dc88d51；deployment appgdep_6b0448e671648191b248b72a02a1e313，succeeded 2026-11-23T14:08:51Z/env11/public保持。托管打包结果验证部署成功；因浏览器已handOff等待Bing登录，本轮新页面真实桌面/400px视觉验收NOT_RUN，不能沿用v110旧图。

IndexNow已实际向https://api.indexnow.org/indexnow发送一次6URL通知，host/keyLocation与本站一致，返回HTTP202。按https://www.indexnow.org/documentation响应定义：URL received/key validation pending。这是实际收到通知且密钥待验证，不是未提交，也不是已收录。第一次控制台receipt字段received仅对200为true，含义不清；已修正运维CLI对200/202均标received=true并保留pendingVerification，新增回归通过。没有为得到200重复发送，也未使用Googlebot伪装或付费访问旁路。

HTTP预检403属于非浏览器访问观察，不能据202证明已消除，亦不能推断全部搜索爬虫被拦。尚待搜索引擎完成密钥验证、Bing账号登录、Google重新读取6页sitemap及关键词曝光。Google当日配额未再重试。修正回执语义及本段属于发布后的CLI/证据补充，运行中的Worker仍为上述v111同一产物。

BEFORE：v110付费模式只公开3个可索引URL，Google首页已收录但旧标题未刷新，非品牌关键词/真实流量未证明。

新增3篇免费编辑指南（预约、费用组成、时间/行程），来源为当日实际读取的北京政府医疗指南、2025-06-04京通英文公告、2025-11-17上海学生就医手册，严格保留各自适用范围，未转录医院排名、病种总价或全国等待时间。与原3页共6个免费规范URL，互链、独立metadata、OG/Twitter文字预览、Article微数据；不改CSP/auth/支付/Schema，不向机器人展示付费数据。

完整npm test退出0（/tmp/careatlas-acquisition-final-20261123.log）。新增actual Worker回归：6页匿名200/index-follow、原主入口互链、来源/日期/安全转义、无具体医院名称、付费资源匿名401、IndexNow入口专用环境值隔离、DRY_RUN不发送和202/429结果区分。实测为本地合成配置；无关键词排名或社交发布证明。

用户明确授权IndexNow创建及公开URL提交。验证值仅在Sites secret INDEXNOW_VERIFICATION_KEY（env11），源码只有/indexnow-key.txt受控返回此值，未输出key、未改原支付配置。Bing后台停在登录选择，已handOff并请用户登录；在确认前不接管浏览器。

非浏览器访问已观察到托管层403：终端Node/curl及Node REPL获取线上sitemap均返回Cloudflare HTML，首方web工具也不能读取首页；未假设是应用付费门禁，未伪装Googlebot/绕过挑战。CLI预检因此拒绝提交（Public sitemap unavailable），未把它当成功；后续一次提交将以已发布的6个公有URL按标准IndexNow协议通知并由搜索引擎验证所有权，回执单独记录，不能据此证明所有爬虫可抓取。

五平台英文发布稿保存在content/acquisition-campaigns.json（YouTube/TikTok/Instagram/Facebook/Reddit），均DRAFT_NOT_PUBLISHED/NOT_SELECTED。没有发帖、私信、广告或采集患者资料。


## 2026-11-23 公众购买上线

Google首页更新请求最终明确返回“超出了配额/今天已经超出了每日配额/请明天再尝试”。本次新请求未成功提交，不重试、不据此声称标题已刷新；已有首页收录状态仍是已收录。这次明确配额消息不能反推此前conditions页泛化错误原因相同。

最终管理面回读：最新v110、audience public、URL不变。Google首页URL检查当场显示“网址已收录到Google/网页已编入索引”；这与站点搜索结果一致，不把旧概述0索引统计当当前状态。对发生内容变更的根URL仅点击一次请求编入索引，Google正在测试实际网址（非再次重试conditions页失败）。最终提交结果另记，不凭点击声称提交成功。

v110登录衔接修复已发布：source b27ec3eb88c5b64afb8e6090827d8c58ca749e69；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_12931f9446b08191804f398b73e74d46；deployment appgdep_6b040a45027c8191b959fbeadc7cb6e5，succeeded 2026-11-23T09:41:44Z/env10。发布后真实浏览器GET /discovery.js包含return_to=/access.html且不带疾病信息；首页匿名200/index,follow、无旧销售关闭字样/无医院名称；匿名status401、匿名隐私导出401。公众模式下实际网关伪造身份头测试：omit凭据仍401，正常登录附加伪造头仍200/原1订单，未接受客户端伪造账号。

Google真实搜索site:本站域名能看到首页结果，仍为旧“Information & Liaison”标题；未证明非品牌关键词排名或真实获客。GSC概述0点击报告截至11月21日，历史索引报告0不替代眼前搜索可见证据；下一步只对变更后的首页检查并尝试一次更新请求，不重复条件页既有失败。

v109 source669b9e5b590c6e9fd744505c3e84caf8831d0cca；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_0b599a84713881919d78d974b4151c3d；deployment appgdep_6b040941456081918076b641e0bf98cc，succeeded 2026-11-23T09:37:24Z，env10。公众新购限制已解除。发布后匿名status401（不再sales_closed503）、真实登录status200/purchaseAvailable=true；既有未付款订单仍1条且阻止重复建单；未付款资料403；匿名demo.js401；公开条款/商品页200/无SALES CLOSED/版本2026-11-23-2。

真实浏览器cataract→Ophthalmology→adult→资料覆盖→购买入口已点击到access页，未发送疾病词或显示具体医院。400px下免费结果与购买页scrollWidth385，无横向溢出；保留唯一原订单收银台链接，不新建或付款。Dodo正式回调列表显示本网站endpoint Enabled；描述中的旧disabled文字不是运行状态。Payouts重新实读ACTIVATED/available0/incoming0/minimumUSD100/no payout history（未读/输出完整银行资料）。

后续同轮发现并修复登录跳转：已覆盖疾病资料后，匿名用户登录应直接回/access.html，避免重新输入；不保存疾病/年龄/科室到URL或storage。最新完整npm test退出0（/tmp/careatlas-public-sales-signin-final-20261123.log），新断言固定安全return_to且不携带健康查询条件。

BEFORE：v108公众接口因acceptance限制返回503。用户已明确要求现在完成正常收费。真实Dodo后台重新显示3项Approved及Live payments active；独立LIVE商品GET200，USD500 minor units、一次性、独立品牌、无折扣。

修改：source salesRollout=public、政策版本2026-11-23-2，访问页/免费疾病入口去除旧关闭草稿提示。保留服务端鉴权、七天权限、退款门禁、同账号未决订单保护和失败关闭；不修改Schema、凭据、DUO或银行。完整npm test退出0（/tmp/careatlas-public-sales-final-20261123.log），含实际构建产物匿名泄露扫描、public/acceptance回归、重复回调、退款及168小时权限。均不能替代真实客户交易。


## 2026-11-23 无真实资金验收与旧测试脚本边界修复

v108已发布：source403e96bbdb719933e97423a2756cbf8e1d80f6ba；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_a65a4cc9b59c81919e7c42f92be84366；deployment appgdep_6b03fa7b3cb48191867c7faa5083e169，succeeded 2026-11-23T08:34:15Z，env9未变。发布后真实浏览器：demo.js/demo.html/app.js/北大国际详情均匿名401、当前未付费账号403、no-store，不再返回医院名称；匿名导出401、带owner参数导出400；正式订单仍1条未付款；公众购买status503；sitemap200/3URL/无付费详情。访问页新文案已加载，当前桌面无横向溢出；本轮未重跑窄屏。

BEFORE：v107 现网匿名 GET /demo.js 返回200，包含构建注入的医院名称目录；/app.js、医院详情、source-manifest 已拒绝匿名。根因：付费资源路径遗漏旧 demo.js/demo.html，既有测试只覆盖主目录。修复：两个旧资源复用现有退款感知权限；不改认证、Schema、订单或收费开关。

本地最新 npm test 退出0（/tmp/careatlas-nonfund-final-20261123.log）。新增 packaged Worker 检查：遍历 public 资源和生成政策页，匿名200响应不包含任何目录医院全名；旧演示资源匿名401、未付费403、合成有效权限200/no-store、退款后403。另有 LIVE 模块与临时 SQLite 的同路径回归，属于合成环境，不等于真实付款验收。

现网真实登录只读复核：LIVE订单仍1条checkout_ready/未绑定付款，权限inactive；隐私导出200，1订单/0权限事件/0退款恢复，未含付款URL或内部请求键。TEST商品核验200；原已退款订单向真实测试平台复核为refunded=true、权限inactive、outcome=refund_reconciled、writesPerformed=false。未新建任何订单、未重放付款通知、未填写支付资料或扣款。TEST另两条未付款/需复核订单保留，不能假定过期就删除或重建。

证据边界：本轮没有重新完成一笔托管沙箱付款到退款的全新流程；重复回调、168小时和失败恢复由本地最新回归验证，既往托管记录仅为历史证据。真实买家付款、实际退款到卡、银行结算仍NOT_PROVEN；公众新购仍关闭。自动留存清理尚未实现，不把导出或纯计算调度器称为删除机制。


## 2026-11-21 v98公开服务名已同步

source 7408f800c5e729eb8515e346e4a14456bc1d8414；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_d00e77c88c808191818079eefb845eae；deployment appgdep_6b0130d6191c81918ef9ec2a975ee588 succeeded，05:49:21.857202Z，环境revision4保持。只改展示信息及复验记录，没有正式收款配置。

Ego space14现网terms/privacy实际读取到“中国医疗指南 / China Medical Guide”与个人运营说明、SALES CLOSED，正式status仍503/sales_closed。浏览器随后自动翻译了页面，截图/语义快照中的中文译名不是源码另做的本地化；未更改浏览器翻译设置。space14已finish。公开服务名配置不代表平台KYC/准入/真实收费已完成。

## 2026-11-21 公开服务名选择与展示候选

用户将公开名称选择交给我，沿用“中国医疗指南 / China Medical Guide”，说明“个人运营的信息查询服务 / Individually operated information-query service”。operatorDisplayName由null配置为品牌，不公开或猜测个人姓名、公司登记资料；政策页明确标签为Public service name，不将品牌当作已验证法定主体。价格/168h/不续费/live关闭及个人主体决定不变。

完整npm test退出0（/tmp/careatlas-public-service-name-20261121.log）；服务名/说明、HTML转义、旧查询及支付关闭态回归通过。运行环境只读核对revision4、9个原配置键，无LIVE前缀键和paywall键，不读取/输出密钥值。下一步仅发布显示字段，不开收费。

## 2026-11-21 v97托管身份头边界只读实测

以Ego space13复用真实登录访问本站，针对同一只读/api/information-test/orders实际fetch：正常登录200/3单；omit凭据401；omit凭据并提交合成oai用户ID与公开白名单邮箱仍401；携带登录凭据同时伪造合成用户ID/其他邮箱仍200/原3单。由此证明本次公开域名/TEST读取路径不采用这些客户端伪造头，未读其他账号、未写订单、未新建认证系统。不得扩大为所有目标国家/所有账号恢复/正式LIVE购买已验证。space13已finish。

Dodo人工原线程再次重读仍5条、无新消息；未追发。已向用户询问愿意公开的名称；用户授权我选择，选用既有品牌“中国医疗指南 / China Medical Guide”，经营说明“个人运营的信息查询服务”。只配置对外服务名，不从Gmail显示名猜测/公开个人姓名，也不把品牌写成已验证法定主体。真实收费保持关闭；本轮仅只读验证，无网站发布。

## 2026-11-21 v97首发信息查询范围已发布

source 1390c88b139de2f26c6331eed09741b92e5ce073；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_1dfb696dbaec819183e2dbb6306557f2；deployment appgdep_6b012cc041cc8191b3ad7119a42f3cae succeeded，05:31:56.360034Z，环境revision4未改。Sites管理标题同步“中国医疗指南 · China Medical Guide”，URL不变。

Ego space12现网确认标题、两张信息访问卡、对接CTA/测试工作流入口不存在、疾病入口保留；七天内容弹窗实际打开并含168h/不提供医院对接或代约/收费关闭。关闭动作工具报zero-sized，但后续实际dialog.open=false，未凭工具报错修改正常代码。400px价格单列346.5px、scrollWidth=clientWidth=385，正式status503。space12已finish。真实收费尚未开启；此变更是按用户明确的新范围去除首发人工服务，不以医院回复作为查询产品前提。

## 2026-11-21 用户明确首发仅信息查询：范围收敛候选

依最新指令移除首页LAYER2远程对接卡片/Prepare a request与公开TEST入口，站名改中国医疗指南/China Medical Guide、七天查询导航，两张价格卡；原疾病→科室→医院、搜索/筛选/收藏/对比/费用来源和官方联系方式保持。计划说明与offer强调用户自行联系医院，不提供医院对接/代约。商品配置serviceScope=information-only，价格/168h/不续费/live关闭未变。

历史草稿生成及TEST代码/数据保留，主入口不再调用liaison；原模拟草稿测试改显式调用历史工具，保留旧资产回归。新增首页不提供对接服务与TEST入口的断言。完整npm test退出0（/tmp/careatlas-information-only-20261121.log）。无新Schema、凭据、医院外联或支付配置。医院回复不作为轻量查询首发的必要条件，信息缺项仍公开标注，不虚构补齐。

## 2026-11-21 v96外联状态说明已同步

source d320a62f6ff7114ef6f71bad5a9c76757cc54068；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_c58e4a674d708191bb200f5577901cb5；deployment appgdep_6b012a4a90b881919dc651f850d993fb succeeded，2026-11-21T05:21:26.627942Z；环境revision4保持。仅联系人状态文字更正，无新Schema、支付配置或患者资料。

重建、页面与内容审计退出0；Ego space10现网确认询问已发/21日未记录回复、旧未发邮件错误说法消失、未确认预约/住院及原19日费用核查日期保留；正式status503/sales_closed。space10已finish。Gmail发件证据见下一节；不将其升级为院方回复或信息验证。

## 2026-11-21 上海市儿童医院特诊部一次外联已获授权并发送

用户明确授权后，核对已连接Gmail为q413810884@gmail.com，in:sent收件人/主题查重为0。现成.local-demo/shchildren-public-information-inquiry-20261121.txt未改实质内容，以转义HTML发送一次至tezhenbu@shchildren.com.cn，无CC/BCC/附件、不涉患者、不代约、不承诺合作；披露独立目录与拟收费查询，并问答复可否摘要公开。message/thread 1a1fc8a4ab9778ec；重读SENT、To、主题和完整HTML正文精确匹配，无附件，目前线程1封。授权已用完，不重发/追发；不是送达、院方确认或四项验收完成。

同步把shchildren联系人说明的“未发邮件”改成21日已发询问/该日未记录回复；联系来源核查日、原价目及费用日期不刷新。以源数据和发件记录分别证明“公开来源已读”与“已发询问”，不升级为医院核实。

## 2026-11-21 v95医院行政信息已发布

source 3aa8a990103723fd92d936db86385dbe6a49f2a0；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_10605674f1c08191b0b1de4b774ccbc6；deployment appgdep_6b01282831a081918a4539bf268908e4 succeeded，2026-11-21T05:12:20.215745Z；环境revision4不变。

Ego space8直接导航现网shchildren，三条分工电话/科室邮箱及语言非保证边界均存在，原费用19日保留；bch显示21日403重查失败、价格未知和北京材料独立链接；ruijin显示邮件已发/无答复且旧“未发邮件”错误语句不存在。methodology新地区材料段、2023-01-28发布日期、21日review/28日recheck、原始官方来源和医院适用性限制均实读；400px scrollWidth=clientWidth=385，截图v95-materials-mobile-20261121.png。无预约、电话、邮件发送或真实付款动作。

## 2026-11-21 医院行政信息复核候选

Dodo原线程重读仍5条、瑞金仍只有1条发件，无新回复；未追加外联。纠正瑞金contactInfo中“No call or email sent”的过时事实：已发一次公开信息邮件，尚无答复，不能视为目录核实。公共详情模板改为“发布的渠道不证明当前服务或预约成功”，避免与实际邮件记录冲突。

上海市儿童医院特诊部原站https://www.shchildren.com.cn/ks/qt/ks_tzb/contents/537/3120.html已由web与Ego space8实际读取：泸定路门诊52976386/住院52976370、北京西路门诊62793211及tezhenbu邮箱；明确各自用途、院区/楼层、常规门诊时段与列示英语/日语/普通话/沪语。保留“非医生或翻译保证、材料/海外SMS/号源未确认”。原站未显示出版日期，不复制排名、宣传性强弱或保险直付保证。旧费用及普通预约guide日期不刷新。

北京儿童医院官方6737页web失败、Ego实际403；新增lastReviewAttempt=2026-11-21/unavailable并标预约来源当前无法重取，保留旧成功阅读日期20日及费用null。北京官方预约规范https://www.beijing.gov.cn/zhengce/zhengcefagui/202301/t20230131_2909194.html第15/21条可读，增加独立地区材料说明与各北京医院详情链接：姓名/护照等证件号/联系方式、代约人信息、就诊核对同一证件；明确不是该院国际门诊/外国儿童监护材料清单、不证明海外SMS/APP可用、不收身份资料。互联网医院二维码PDF不被误用为现场预约入口。

完整npm test已退出0（/tmp/careatlas-hospital-admin-final-20261121.log）；之后仅修正英文地址为24, Lane 1400，再重建/页面/内容审计退出0。旧测试guides计数20→21，联系断言由一般目录改为专科来源的明确分工；历史fixture只cap checked遗漏lastReviewAttempt.date，已补同类日期归一，未放宽真实时钟审计。源数据比较确认全30院主review日期、全部feeItems逐项不变；上海儿童预约guide日期未动，独立contact日期21日。

费用仍仅9院58项，BCH四项未全确认；没有电话、预约或患者数据操作。拟发布内容更正，不改支付环境/Schema。

## 2026-11-21 v94购买入口关闭态发布

source 7e2e41ccf261dcad4276740f0daaa3e8b8f47780；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_26d9042b8c18819181e28448ef0b539c；deployment appgdep_6b01254504588191a1f1e029eefbef1f succeeded，2026-11-21T05:00:00.672978Z；环境revision4不变，public/active/v94。无新迁移、无LIVE商品/凭据操作。

Ego space7现网access页：purchase区hidden=true、begin disabled=true、checkout链接0；显示free research preview；实际GET status与POST合成requestId创建收银台均503/sales_closed，没有订单写入。旧TEST登录orders200/3，omit凭据orders401。D1正式三表全为空。space7已finish，无本轮遗留测试服务。证明关闭态可用和旧TEST读路径，不证明开放购买/真实资金/正式交付。

## 2026-11-21 购买入口候选（关闭态准备）

新增public/purchase.js与access.html默认hidden购买区。只有已认证、资格配置通过的服务端status返回固定USD5/168h/不续费及canCreateCheckout才可开放；勾选范围确认后才POST UUID，不自动跳转/扣款。保存同一requestId，现有未付/未知订单阻止另开；只允许https checkout.dodopayments.com链接，付款已关联或权限有效时不展示付款链接。请求超时不自动重试，禁止再次创建直到重新核实。status同时做只读旧付款复购核验，不把简单无权限等同于可重新付款。

本地完整npm test退出0（/tmp/careatlas-purchase-release-20261121.log）。新DOM模拟明确仅模拟层：自动创建0次、确认门槛、双击仅1次POST、刷新不新建、异常保留UUID禁重试、错误价格/匿名/关闭/不可信链接拒绝。实际Ego space6 + loopback真实handler/0006SQLite验证保存1单及重载续用、合成付款后1条资料且购买禁用/付款链接0、待退款禁购且资料0、恢复1条且原到期12:54:22未变、到期0。400px宽385无横向溢出，截图purchase-local-flow-20261121.png。付款证据由明确/__fixture本地控制写入，provider为stub，非Dodo真实回调/资金；其他协议测试单独覆盖签名。__fixture和SYNTHETIC_BROWSER不在构建产物中。

Ego原生checkbox操作完成；创建按钮遇到异步状态导致disabled，后续Check按钮遇到布局拦截，故创建/读取用官方page.evaluate触发原DOM handler，未把这部分称原生指针完整验收。space6及本地服务已关闭。当前checkbox不提供持久化条款接受审计，正式文案/政策/经营者披露和激活审核仍是未完成项。

本轮不改Schema、LIVE凭据/商品/环境。当前正式offer仍preview/liveSalesApproved=false；拟以关闭态发布，浏览器仅验证买入口隐藏且正式订单仍空。真实商业闭环NOT_PROVEN。

## 2026-11-21 v93统一权限接入关闭态发布

source f6ef8180cc0205218b57991f210d05e18f7df63d；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_8a3d18ce7da88191a0563722a49d0588；deployment appgdep_6b01216325248191a59df278c1b6da96 succeeded，2026-11-21T04:43:26.958458Z；环境revision4保持，没有新迁移。正式三表再次只读核对均0行。

Ego space5在线原生点击Check my access：地址中合成email/payment_id/status清除为?returned=1，不授予资料（0条）；正式/information/access仍503关闭；既有登录TEST orders200/3、access403，omit凭据orders401。旧/api/access/information仍未配置，因此当前显示服务未开放/不可用，未证明线上正式资料交付。space5已finish。源码修复与本地真实浏览器恢复链路通过，不等于开放LIVE或完成商业验收。

## 2026-11-21 付费页面统一权限候选（本地验收）

发现旧/api/access接口与首页/医院详情仍使用旧事件评估器，不能读取LIVE退款恢复审计。改为LIVE启用时统一通过information-live-routes.entitlementFor读取同一refund-aware存储；不允许回退到旧ACCESS_STORE授权。LIVE开关为true时自动保护资料路由，即使遗漏paywall配置也关闭并503；provider配置还要求明确paywall enabled。当前offer/live开关未变，未开启收费，没有新Schema。

新tests/live-paywall.mjs使用实际0006及合成批准配置/事件，验证首页、app.js、医院详情、旧/new access接口在付款、待退款、恢复、到期、成功退款、其他用户、缺DB/缺paywall配置时一致；旧ACCESS_STORE不能绕过LIVE规则。付款返回URL中的邮箱/状态/payment_id等会清除为?returned=1，参数不授予权限。

完整npm test退出0（/tmp/careatlas-live-paywall-20261121.log）。实际Ego space4 + loopback真实handler/SQLite合成会话：访问页原生按钮点击显示1条合成资料→待退款0条→失败恢复1条且原到期2026-11-28 11:59:59本地显示未变→到期0条；400px scrollWidth=clientWidth=385；截图.local-demo/evidence/live-access-recovered-local-20261121.png。原生浏览器真实页面路径通过，但资金/会话/平台批准全是fixture，不能称真实业务打通。space4和fixture服务已关闭。

NOT_PROVEN：正式平台准入、LIVE网关真实性、真实付款/退款交付；service-pages当前仍刻意拒绝liveSalesApproved=true的发布，正式商品文案/购买入口/上架激活仍有工作，不宣称现在可收费。下一步以默认关闭状态发布接入修复，不改环境、0006或线上订单。

## 2026-11-21 v92已授权追加正式空表与关闭态部署

用户明确授权0006三张空表/索引、关闭态部署及回归。source 5b1b2a0576acae99f765fc215276ad7b83747de5；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_45ea6c430c88819187017d6172490c65；deployment appgdep_6b011e69f5608191a8d123fd01fc1de5 succeeded，2026-11-21T04:30:46.407653Z。环境revision4未改，仍public/active，最新v92。

Sites发布流程已执行0006；线上DB从5表到8表，information_checkout_orders/information_access_events/information_refund_recoveries均0行，回归后再次读取仍0。旧TEST订单3、权限事件3、恢复审计0及删除回执0的完整工具投影与之前一致。demo_orders两行可见投影一致，但一段长snapshot被工具截断，其全文逐字一致NOT_PROVEN；没有扩大为完整blob校验。基线/之后原始投影保存在.local-demo/evidence/live-migration-{before,after}-20261121.json。

Ego官方技能/当前skill指南已读并使用space2，复用其既有登录，无需重新登录。浏览器内实际读取TEST orders200/3，access403；通过原页面DOM click触发已退款订单复核得到refund_reconciled；恢复接口实际POST409/manual_review/writesPerformed=false，随后access403且无医院数据。Ego原生pointer click在TEST页连续遇到element detached；最终用官方允许的page.evaluate触发原按钮及浏览器fetch核实。因此本轮证明DOM处理/真实托管API，不声称该TEST页原生指针交互验收通过。首页原生输入/点击白内障→Ophthalmology→adult→医院筛选成功。

未登录浏览器fetch(credentials:omit)实际TEST orders/access401，正式access503。直接Node公网fetch受边缘403 HTML拦截，不把它当应用认证结果。正式orders/status/access均503且无医院数据；旧/api/access/status仍503“not configured”，所以正式访问交付尚未打通。offer/terms/privacy/refunds/support均200且SALES CLOSED。400px首页与筛选结果检查scrollWidth=clientWidth=385，截图v92-mobile(-results)-20261121.png；Ego操作轮次会重置桌面尺寸，因此仅称这两个实际400px状态无横向溢出，不扩展为全部窄屏交互通过。space2已finish，无遗留本轮浏览器页。

真实收费、LIVE商品/密钥/订单写入、正式登录防伪边界、付费页面切换及真实客户交付仍NOT_PROVEN。医院资料四项缺口/人工核实、Dodo准入/身份与结算、私有GitHub备份门槛仍未因此完成。当前主线仍PARTIAL。

## 2026-11-21 正式托管接入候选与0006迁移（待授权，不部署）

已生成 drizzle/0006_eager_mimic.sql，仅CREATE三张表及索引：information_checkout_orders、information_access_events、information_refund_recoveries；不ALTER/写入/删除现有五张表。db/schema.ts、Drizzle journal/snapshot同步。测试已切换为该实际生成迁移，避免另造近似LIVE结构。

本地migration验证旧五表合成数据/表结构/索引保留、三张新表初始为空、事务失败可回滚；TEST模式/错误价格货币商品/非法绑定和重复请求被约束拒绝。正式恢复表拒绝TEST JSON。新information-live-routes.mjs接入候选构建，默认关闭，既有handler新增独立/api/information/分支；关闭时不读取DB、不请求平台、不返回医院数据。实际当前offer在单一LIVE flag被错误置true时仍不能启用。未修改客服、旧TEST接口或发布权限。

完整npm test最新退出0（/tmp/careatlas-live-rollout-candidate-verified-20261121.log）。首轮发现旧TEST退款测试错误假设0005永远是最新迁移；改为显式选择被审计0005及其前序，而非放松旧数据保护断言；新0006由独立migration测试审计。共享路由/构建/TEST回归重跑通过。

当前Sites只读核对：active/public、最新v91；DB仍仅deleted_test_requests、demo_orders、information_test_access_events、information_test_checkout_orders、information_test_refund_recoveries。0006尚未在线运行；候选源码保存不等于公开部署。

拟请求的授权仅：追加0006三张空表与索引、保留原数据、发布保持LIVE关闭的入口，然后验证关闭态及旧TEST回归；不设置LIVE凭据/商品、不代填KYC/银行、不收费、不写合成LIVE订单。真正激活、托管防伪身份边界、现有付费页面接入以及真实付款验收仍需后续关卡，不能据此标记商业闭环完成。

## 2026-11-21 到期后复购核验（本地准备）

当前官方依据：https://docs.dodopayments.com/developer-resources/checkout-session 明确链接单次使用、默认24小时过期；GET /checkouts/{id}给出id/created_at/payment_id/payment_status，付款字段为空不能推定结束。官方TypeScript SDK的CheckoutSessionStatus同样不包含独立closed字段：https://raw.githubusercontent.com/dodopayments/dodopayments-typescript/main/src/resources/checkout-sessions.ts 。这是文档依据，不是对本账户LIVE行为的实测。

新增live-repurchase-preparation.mjs，通过保存订单的sessionID重读会话、重读完整匹配付款和原始成功事件，要求原168小时已结束、会话创建不晚于付款且已超过24小时加5分钟缓冲、付款仍成功且无待退款/成功退款/任何争议，再允许一个新请求。默认未注入核验仍关闭。没有把会话状态当授权来源。

本地策略测试覆盖错误用户/mode、未决状态、错付款、未到期、非法时间、退款/争议、平台异常；真实loopback HTTP验证原到期后允许新订单，旧单不变、新单未付仍403、第二个新请求409。最新51次合成平台请求/9次POST。未付款放弃的旧订单、退款/争议订单仍人工处理，不声称所有复购已自动化。没有修改线上数据、Schema或公开v91。

Dodo原线程最新重读仍5条消息，无人工准入/社媒字段豁免答复；没有追加发送。NOT_PROVEN：本账户LIVE会话不可复用/过期、真实复购、托管路由与完整商业闭环。

## 2026-11-21 隔离HTTP付款与交付接口

新增 scripts/lib/live-http-preparation.mjs，仅由测试显式构造，不被部署Worker导入。固定HTTPS来源、必须注入服务端会话解析器，不直接相信浏览器owner字段或oai身份头。接口覆盖checkout/orders/status/access、签名webhook和按保存订单发起退款恢复。POST同源JSON、千字节业务请求/256KiB回调限制；响应no-store、不公开CORS、不返回内部owner或已付款收银台链接；数据库/平台错误不泄漏详情。

实际启动loopback HTTP服务器，通过fetch验证：匿名/伪造身份头401、错误方法405、跨来源403、额外owner字段400、超限413；其他用户看不到订单、不能恢复其退款或读资料。另用合成cookie会话串起HTTP创建/复用→签名回调→200资料→待退款403→失败核实恢复剩余权限→成功退款403。支付平台也仅loopback，临时SQLite，最新47次合成平台请求/8次合成POST，无真实资金。

NOT_PROVEN：OpenAI托管认证网关及防伪头机制、正式Schema/路由/环境、真实付款/退款/海外交付。复购会话关闭尚未实现。未发布或修改线上数据库、开关。

## 2026-11-21 LIVE准备的退款失败恢复（仅本地）

将既有TEST退款恢复策略提取为共用的内部已验证快照规则；默认TEST不变，新增显式live命名空间，固定表名和不同恢复mode。LIVE适配器仅返回已校验且去除客户资料的退款证据；本地交付协调器通过保存订单的paymentId进行核实，不接受调用者指定付款状态。没有新增迁移、线上Schema或路由，生产功能未启用。

连续验证：待退款拒绝交付→权威退款快照显示失败→恢复原168小时内剩余时间→重复恢复不新增审计→重建服务不续期→到期拒绝；原权限事件逐列保持；新待退款使旧恢复失效；准备恢复后出现新事件时，SQLite条件INSERT拒绝过时审计。TEST恢复记录不能用于LIVE规则或写入LIVE审计。协议测试最新40次loopback请求、7次合成POST，独立协调器仍4次stub调用。

完整npm test退出0；此后新增的原子并发/命名空间用例通过最新test:live-preparation。TEST本地恢复与handler路径各自重跑通过。未进行Dodo真实退款失败、托管LIVE持久化、真实付费或客户交付验收。复购会话关闭与正式HTTP认证接入仍未完成。公开网站仍v91。

## 2026-11-21 离线付款通知到信息交付的连续验收

新增 scripts/lib/live-delivery-preparation.mjs：复用既有正式命名空间订单存储、事件写入与七天权限规则；签名校验和支付平台重读后，先绑定保存订单的付款，再写权限事件。交付时按owner重新计算权限，仅有效时调用信息读取器。该模块未接线上路由，不代替身份认证，也不执行迁移。

在现有loopback协议测试接入临时SQLite与交付读取器，连续验证：创建并保存收银台→签名成功通知→持久化权限→信息交付；重复事件仅一条，重建服务保留到期时间，其他owner/未付款/到期/退款均403且不读取资料；退款后的旧成功通知不能恢复权限，伪造签名不写入。新增整体测试后协议请求为33次（7次合成POST）；故意在订单已绑定、权限事件写入时中断，验证未授予访问，重建服务并重试原通知后才完成交付。完整npm test退出0，此补充中断用例的最新test:live-preparation也退出0。初次伪造签名断言因测试时钟已跳至七天后而先触发过期检查，已将该用例时钟恢复后验证签名拒绝，未放松校验。

证据为 LOCAL loopback HTTP + SQLite + 内部读取器。NOT_PROVEN：托管路由/认证/正式Schema、LIVE失败退款恢复、真实付款/退款、海外用户交付；公开v91及线上配置、数据未变。

## 2026-11-21 正式支付离线准备（未部署、未开通）

新增 scripts/lib/live-provider-preparation.mjs 与 live-checkout-preparation.mjs，以及两个独立测试。正式模式仅允许显式合格配置和注入 transport；当前站点关闭销售/经营者名称未配置，因此发起请求前拒绝启用。复用商品、付款与签名校验，TEST 默认路径保持；订单存储的 live 命名空间只在临时 SQLite 中演练，没有创建线上正式表或新增迁移。

本地验证：loopback HTTP 26次合成请求（含6次合成收银台POST），以及SQLite/provider stub订单流程4次调用。覆盖TEST/LIVE隔离、USD5目录校验、签名/付款重读、退款争议拒绝授权、原始付款时间、同请求并发去重、重建后复用、跨用户拒绝、已有权限拒绝再次付款、请求前失败恢复原单、POST结果不明保留待核实并禁止重试。证据等级分别为 LOCAL HTTP 和 LOCAL SQLite，不是Dodo正式业务。

NOT_PROVEN：正式平台准入、LIVE商品/凭据、正式数据库/路由/权限写入、旧付款会话关闭后的复购、安全上线与真实用户付款交付。当前公开网站仍为v91，未修改线上配置或数据。

## 2026-11-21 获授权的一次正式产品提交被平台社媒校验拦截

用户随后授权一次人工路径询问，已发送至原compliance线程：message 1a1fc2f9b247e1d1，thread 1a1f688d0abbe764。发送前核对连接客服账号及原4条消息，无该询问重复发送；发送后SENT/To/Subject及完整授权正文前缀匹配（Gmail自动追加原线程引文），此刻5条且无新回复。未再试提交表单、未填公司/假链接、未提交证件银行。平台人工受理/豁免或用户另行愿意提供有效主页前，正式产品送审仍受阻，真实收费关闭。

实际重开Dodo已保存草稿，核对本站、正式拟首发USD5以及本次不提供社媒说明后，在用户明确授权下勾准确性确认并仅点击一次“保存并继续”。界面出现“必须是有效 URL”，product仍草稿、总进度0/3，身份/银行锁定；观察窗口未捕获产品提交成功响应，不能记为已送审。没有虚构社媒、使用公司资料、改内部API参数绕过校验或重复提交。随后按用户单独授权发送人工路径询问，见本节首段；未扩大为更多外联授权。

源码验收记录备份初次失败原因为系统/usr/bin/git受新出现的Xcode license提示阻止，不是.git丢失。独立已安装/Users/liyue/.brew/bin/git 2.54.0可正常读取同一HEAD和两项文档改动，未重建/覆盖仓库、未接受系统许可、未装依赖。后续源助手用该Git的PATH继续。

后续验证发现Homebrew Git仅本地命令可用，HTTPS remote helper仍缺/opt/homebrew路径的libintl。保留已生成本地af892125d9e4ba7722fe10145976229bf3fc5dcf提交，改用现成Codex bundled Git 2.56（PATH首项/Users/liyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/fallback）运行相同源助手，实际push/package退出0并保留同一提交。没有改系统库、装依赖、重建仓库、重置或强推。后续本机源操作优先复核该独立Git，不能因/usr/bin/git或Homebrew remote报错就判断源码丢失。

## 2026-11-21 v91拟首发价格与政策现网验收

source 90ab6fc29d7049eb417a270a555a181423b8cdbe；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_c2da323580808191916137b7c20c58fc；deployment appgdep_6b01102724608191994de7e2af80376d succeeded（03:29:47Z），环境revision4不变。用户批准正式首发条款后发布，未配置live商品/密钥/收款开关。

独立匿名Chromium依次实际导航offer/terms/privacy/refunds/support：均200且SALES CLOSED，400px实际385/385，无checkout链接；offer含owner-approved planned launch price及付款前税费展示，refunds含原168小时剩余期限与当前仅TEST适用边界。专用匿名会话已关闭，未触及其他项目。完整npm test最新通过；其中旧弹窗测试文字断言随准确的“Live checkout is not enabled”更新，关闭收款行为断言保持。

Dodo产品草稿已在保存后刷新时的正常GET响应中读取，包含批准拟首发价格及“不提供社交主页”的说明，social_media_links=[""]。只查公开申请字段，未取认证头或敏感资料；准确性确认未勾、未点击正式保存并继续。空社媒能保存草稿，不证明正式校验也接受，不能据此称正式申请已送达或批准。具体正式送审授权待用户答复。

## 2026-11-21 首发方案确认与产品审核草稿持久性

用户明确采用正式首发USD5/168小时/不续费，税前基础价、税费付款前显示；仍使用个人主体，不使用公司社媒。新增launchTermsApproved与对应公开文案，保留preview模式、liveSalesApproved=false和所有收款关闭保护。最新npm test退出0（/tmp/careatlas-launch-final-20261121.log），原收费关闭与匿名/权限回归保持，新断言覆盖已批准拟首发价、税费说明与仅TEST退款恢复边界；不是实际付款。

Dodo保存草稿后界面显示草稿，刷新却显示主体选择。没有把它直接判为保存失败：监听正常页面加载的特定GET响应确认business_type=Individual，产品草稿200且包含准确网址、已批准拟首发价格与“不提供社媒”的说明；social_media_links=[""]。不读取任何认证头/密钥，不使用内部API绕过网页提交。前端回初始的根因仍INCONCLUSIVE，草稿持久保存已取得后台响应证据。实际未勾准确性确认、未正式提交；0/3不升级为通过。官网当前文档说明账户类型和验证资料跨test/live共享，这不是独立TEST merchant申请。

## 2026-11-21 v90托管TEST迁移与保护实测

用户明确授权0005迁移/TEST开关/部署后执行。源码99ca0f64ff9aab0605c5ebfc4d34b45336155536；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_13569e1cf360819187ed082ef44c001c；deployment appgdep_6b010bda57748191a7acbef80dc70040 succeeded（03:11:34Z）。只新增DODO_INFORMATION_TEST_REFUND_RECOVERY_ENABLED，保留既有8个配置键，环境revision3→4；真实支付开关及正式权限表未建立/启用。

原托管DB表4→5，新恢复表0行；旧TEST订单3行/事件3行旧字段逐项相同，新增refund_id全NULL，不猜旧关联。旧demo2行可读取投影一致，1条snapshot被工具截断，不能声称完整blob逐字不变。证据.local-demo/evidence/refund-migration-before-20261121.json及after同名文件。既有迁移0000–0004未改，无删除/更新旧列SQL。

在本站新标签、原实际登录会话：订单200、3条、refundRecoveryEnabled=true；初次UI等待超时后未判业务失败，改为同时捕获按钮POST响应核实：原已成功退款订单恢复返回409/manual_review/writesPerformed=false，界面显示不允许恢复，访问仍403且不含医院资料；新增审计表复查仍0行。另独立匿名浏览器页面实际200，订单GET和恢复POST均401。没有伪造托管付款、插入合成paid事件或生成新Dodo订单来冒充正向测试。

正向退款失败恢复与原期限保持：本地完整请求/loopback支付替身/SQLite及Chromium已验；真实Dodo失败退款、托管恢复INSERT及并发、海外真实用户购买仍NOT_PROVEN。共享浏览器会话中其他项目正在使用，后续按精确URL定位本站/Dodo页，不关闭其他页面。未作额外医院/支付邮件发送。

## 2026-11-21 11:05 CST：退款恢复接入TEST流程，本地验收完成、待线上迁移授权

将单一规则移入Worker兼容模块，新增TEST恢复审计适配器和受原账号/同源限制的恢复入口；由独立默认关闭开关控制。原正式权限表和授权策略未改。迁移0005_useful_groot.sql由Drizzle生成：只给information_test_access_events加可空refund_id，新增information_test_refund_recoveries及索引；旧迁移不改。用单条条件INSERT比较原事件元组，避免分离预查的竞态；成功退款、新未决退款或撤权保持关闭，重复旧成功不续期也不无故撤销恢复。

最新npm test退出0：/tmp/careatlas-refund-final-regression-20261121.log，包含原套件、28次loopback GET规则测试、17次付款读取的真实TEST处理器/SQLite测试。覆盖原通知观察pending→403→签名refund.failed→恢复原剩余期限、重复事件、重建处理器、准点到期、跨账号/跨源/错付款、复核页一致性、并发新退款导致条件INSERT不写入、成功退款压过迟到失败、缺迁移时503且默认关闭回归。生成迁移实际在临时SQLite执行，三条旧合成权限事件和原demo记录保留。不是Dodo真实退款失败、D1执行或真实登录验收。

实际Chromium打开本地原payment-test页面，缺退款失败通知时点“Recheck failed refund and restore remaining TEST access”→恢复；再次点击及页面重新加载仍为原2026-11-28T00:59:59Z到期，400px实际385/385无横向溢出。页面明确LOCAL SYNTHETIC ACCOUNT，使用loopback支付替身，未打开其外部付款链接。截图.local-demo/evidence/refund-recovery-local-ui-20261121.png；测试服务和专用浏览器已关闭。全程无线上写入、真实收费或外联。

本次只读托管DB overview仍4张旧业务表，没有恢复审计表；Dodo原线程仍转交团队，无人工批准；瑞金原线程仍仅SENT无回复。待用户对上述具体TEST迁移及开关/部署授权，之后才能验托管路径。不把本地浏览器/SQLite当作线上完整商业闭环。

## 2026-11-21 用户采用退款失败恢复规则：仅本地实验

收到用户明确选择“采用恢复原剩余期限规则”后实施，未将此前自动继续消息视为同意。新增本地模块scripts/lib/refund-recovery-local.mjs、独立测试命令npm run test:refund-recovery-local及未应用SQL提案db/proposals/refund-recovery-test-only.sql；Worker/公开页面/既有事件处理与托管库均未改。

最新命令退出0，/tmp/careatlas-refund-recovery-local-20261121.log：28次实际loopback HTTP GET，原Dodo适配器重读并验证合成订单/品牌/商品/金额后，内存SQLite记录一次恢复，原事件保留，原到期时间2026-11-27T10:00:00Z不因复核/重复操作后移；验证准确到期关闭、跨账号隔离、其他未决/成功/部分/未知退款、任何争议、缺退款编号旧记录、错误品牌/账号/金额、连接失败及复核后新增退款事件阻止恢复。SQL提案在内存库应用，三条旧合成记录原列逐值保留，新增退款编号为NULL；无效/缺字段审计JSON被拒绝。既有node tests/access.mjs退出0，确认旧权限策略保留。

本地SQLite事务中的快照检查不是已验证的D1并发方案。没有真实Dodo退款失败、托管恢复、浏览器用户恢复或真实客户交付证据；没有应用线上Schema、创建密钥/订单或发布新版。接入既有TEST路由与D1原子写适配仍NOT_RUN；四项资料、Dodo准入及商业闭环仍PARTIAL。所有改动留在本地，未上传GitHub或Sites源码仓库。

## 2026-11-21 09:49 商业关卡复核（未改线上）

当前源码874da994cf458676fee39d6e40622ba970a9e9fe、工作区复查初始干净。复用careatlas-access的Dodo/verification：旧DOM最初有个人/PIF字段；重新加载后回到主体类型选择，产品字段不存在。没有点击选择/保存/继续，不据旧DOM声称商户或PIF已提交。PIF本地草稿补充已授权瑞金公开资料外联事实，不改发送时历史邮件。

读取现有权限/对账实现，确认refund_pending后遇退款失败仍持续撤权，需人工处理；这不是一个测试已经证明的自动恢复分支。已向用户提出恢复原剩余期限规则，尚待答复。官方API目录本次提供Get Refund Detail /refunds/{refund_id}，本机读取原文包含refund_id/payment_id/status/created_at及succeeded/failed/pending/review；不据其认定已经有具体交易恢复证据。未调用退款写接口、改线上表/权限/真实收费。无代码变化，未重复跑上一轮已通过的全套测试。

## 2026-11-21 北京儿童医院语言来源与首次医院核实邮件

v89已部署：source 3e370222c351845882663dc13169b9aeeef52a34，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_533d28715a5881919345543442cc02fc，deployment appgdep_6b00f7d448748191a8aa612a671138b1 succeeded，环境revision3不变。独立匿名浏览器详情200，新语言原文链接/医院层级边界/费用未知提示均存在，原国际部tel入口2处保留；1200px实际1185/1185、400px实际385/385无横向溢出。既有平台脚本CSP错误仍在，未放宽。没有支付配置或数据库变更。

读取北京市政府Medical Guide外语服务附表，原文明确列北京儿童医院（首都医科大学）English。网站增加该独立来源、2026-11-21 UTC复核日期及范围；原文更新日期未捕获，不把URL年份当现行有效期限。仅医院层级语言列示，不能证明指定医生、翻译预约/价格或病历翻译要求；未刷新院方联系方式/价格复核日期、增加费用或预约计数。

本地合成交付v3保留v2原始医院快照，仅新增语言证据并将language由unavailable改partial；其余项目仍partial，不是四项全部已确认。文件.local-demo/bch-four-areas-review-20261121-language-v3.json与对应delivery.txt，脚本独占创建成功；未关联真实订单、未发送客户。最新npm test退出0，日志/tmp/careatlas-bch-language-review-tests.log；新增服务端断言检查原文链接、英语列示及未知边界。

用户明确授权一次瑞金外联后，Gmail预查无相同主题发件；从客服账号发给vip@rjh.com.cn，message/thread 1a1fbc598b2d0501，2026-11-21T01:43:13Z。重读SENT验证收件人/主题/正文逐字一致，无附件。只请求公开行政资料与摘要公开许可，无患者/证件/预约提交；发出不证明送达或医院核实。Dodo原线程只读复查仍4条消息，最新仍1a1fba6eaf454db7转交团队确认，没有人工准入批准。没有重复外发Dodo邮件。

## 2026-11-21 瑞金服务语言与来源冲突纠正（本地验证）

发布后验收：v88，source 7629323a8e31aed5810ee776f4ca27e35dd40f8a，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_7681f23f64288191939d58a72b3d5466，deployment appgdep_6b00f5ce40b48191a6a9d4be80e6a261 succeeded，运行环境revision3不变。独立匿名浏览器实际详情200，五种语言、楼层冲突、材料未知、新原文链接及原电话/邮箱入口均存在；400px宽度385/385，1200px布局另作检查。仍有既有平台脚本CSP错误，未放宽策略。未写数据库、启用收费或新增外联。

直接读取上海市政府法文目录 https://french.shanghai.gov.cn/fr-Healthcare/20250815/a77394075c10491982a88d11bad4d81f.html ，原文来源署名上海市卫健委。新增其独立外链、2026-11-21 UTC网页复核日期及五种列示服务语言。新版目录住院楼层与旧英文目录不一致，两组均列出并要求向院方确认，不选择性宣称某组已核实为当前病区。原电话/时段复核日期保留，不借此更新其他医院、费用或预约核实日期。

院方主页及国际部联系页：网页检索/curl403，实际浏览器出现ERR_EMPTY_RESPONSE/ERR_SSL_PROTOCOL_ERROR；未绕过认证或削弱TLS。通过其他目录只定位院方URL，不采用其材料、费用或预约说法。独立预约仍28/30、费用仍9院58项；护照/监护材料、翻译可用性及报价未知，没有电话/邮件外联。

最新npm test退出0，输出 /tmp/careatlas-ruijin-source-review-tests.log；新增服务端详情断言覆盖语言、两来源差异、材料未知及原文链接。自动测试不证明实际预约、语言服务履约或收费。

## 2026-11-21 09:30 搜索入口复查（v87，PARTIAL）

复用已登录的 careatlas-access Google Search Console，会话资源确认为本站。站点地图表仍显示成功、上次读取11月19日、已发现24页；不是全站收录数。检查 /methodology.html：Google索引记录为“网址尚未收录”“Google无法识别此网址”，无上次抓取记录；实际网址测试09:30通过“网址可编入Google索引”。随后只点击一次请求编入索引，返回“提交您的索引编制请求时出现了问题。请稍后重试。”没有成功提交确认，不记为已提交或已收录，也未连续重试。

独立匿名浏览器 careatlas-acceptance-20261121 实际导航：首页、/methodology.html、/sitemap.xml、/robots.txt 均200；说明页canonical正确、北京区域费用锚点存在；实际站点地图36条且含说明页，robots允许公开路径并禁止/api/。Node fetch及Playwright APIRequestContext对相同公开路径返回403，浏览器页面导航200；属于客户端访问差异，根因INCONCLUSIVE，不能将其解释为全站故障，也不能据此承诺所有地区/爬虫均可访问。现有平台脚本CSP控制台错误仍存在，未放宽策略。

失败截图：.local-demo/evidence/gsc-methodology-request-error-20261121.png。本轮未修改线上代码、访问权限、订单或支付配置，未再发邮件。关键词搜索排名、说明页实际收录、海外访问及真实商业闭环仍NOT_PROVEN。

## 2026-11-16 七天收费产品遗漏复查

本次读取当前代码、结构化医院记录、支付准备及历史验收证据；未逐条重新访问医院来源，不更新医院核实日期。保留原有 README/PAYMENTS 未提交工作，修改前备份首页、app.js 和上线清单至 .local-demo/baselines/before-paid-access-audit/。

修正本地首页与商品弹窗的旧“5 美元单份报告”定位，改为一次购买七天全站查询、价格待定、权限尚未实现及未开售；人工对接单列。保留现有测试报告机制，不把文案变更说成权限功能完成。

修改前后各执行 npm test，八套既有检查完成；修改后完整输出 .local-demo/paid-access-audit-test.log。另直接请求生成 Worker 的首页，返回 200，断言七天商品、未实现提示及移除旧报告售价均通过。此为生成服务响应与本地回归，不是新浏览器视觉验收。构建重写 dist/server/index.js 和来源清单的生成时间，不代表再次核实外部来源。

本次未新增依赖、未写线上数据、未发布、未联系平台/医院、未开启收费。七天权限、真实身份/支付端到端、手机体验及商业闭环仍 NOT_PROVEN；详见 LAUNCH-READINESS.md 顶部当前缺口清单。
Audit: 2026-11-15 UTC. This is a review date, not a publication date.

## Passed
- JavaScript syntax validation.
- DOM-mock behavior checks: 6-record render, city and text filters, zero-result state, reset, save/remove repeated, source detail scope, close/reopen, empty shortlist, disabled-payment explanation, liaison draft form and privacy warning.
- PUMCH official schedule retrieved: Dr Zhang Taiping, General Surgery, West Campus international service, 2026-11-17, consultation fee 900 CNY. This remains a dated example; not availability or general treatment pricing.
- Shanghai government directory retrieved: Huashan 8F Building 1 No12 Middle Wulumuqi Rd; Zhongshan 10B Gate No111 Yixueyuan Rd; Ruijin No197 Ruijin Rd Number Two. No verified treatment totals.
- SYSUCC official international guide retrieved: medical documents Chinese-only and hospital does not provide their translation. No verified treatment totals.
- HKU Shenzhen official ordinary/international tariff directories identified in indexed official results. Direct retrieval timed out; this limit is now disclosed. No item prices or totals asserted.

## Fixed
- Beijing decorative map status no longer says Research queue despite containing a record.
- Source review date now explicitly distinguished from source publication date.
- Shenzhen direct-fetch limitation disclosed.
- Test runner now works regardless of calling directory.
- Specific consultation dated-example label is prominent.

## Not run
- No CUA/browser tool currently available in this thread. Sites managed guidance forbids substituting an ad-hoc browser or installing one. No desktop/mobile rendered screenshots, real-browser interaction or download end-to-end tests were run.
- CSS has mobile breakpoints, but responsive code presence is not visual verification.
- No real checkout, payment, refund, email or hospital outreach flow exists.

## v3 content and expiry update
- Official PKUPH FAQ retrieved on 2026-11-15 UTC: expert fee 1,000–4,000 CNY/visit, inpatient ward 1,000–1,500 CNY/day, examination/treatment extra. No effective/publication date asserted. Remote international clinical consultation not available per FAQ.
- Official Beijing Government Friendship International Medical Center directory retrieved on 2026-11-15 UTC: no emergency service at that center, not an assertion about whole hospital.
- 8 records total. PUMCH dated fee automatically becomes historical after 2026-11-17 in Asia/Shanghai; this does not claim price changes, merely expiration of the dated example. Returned tabs refresh labels and close stale detail dialogs.
- Additional tests cover expiry boundary including UTC-to-China-date conversion and the two new records.
- Shenzhen remains explicitly not independently rechecked by direct retrieval; no new price validation claimed.

## v4 safe request preparation
- Browser/CUA discovery repeated: none available; no improvised browser installed.
- Added explicit review step before local draft download; no backend submission.
- Draft builder validates hospital and question allowlists; rejects unknowns and no selection, deduplicates selected question IDs. No free-text medical fields.
- Added stale source-review label after seven UTC calendar days, explicitly not an auto-refresh claim.
- Tests passed: existing behavior, source/date boundaries, allowed/rejected draft inputs, form validation, review, generated Blob filename/type, start-over. All are code/DOM-mock tests, not screenshots or real browser E2E.

## 2026-11-16 source expansion
Independently retrieved Shanghai UFH dental page and Shanghai hospital pricing link, Qianhai Taikang international guide (foreign inpatient section), PUMCH appointment guide and Guangzhou UFH checkup page. Added three hospital records (11 total). Shanghai amounts are undated reference list/average fees, not current offers. Shenzhen amounts are explicitly typed deposits, not treatment costs. Guangzhou bilingual claim is limited to laboratory reports. Contact telephone numbers were not called. PUMCH contact-guide publication/review dates are separate from older schedule price review. HKU Shenzhen timeout disclosure remains unchanged. Exports now retain source uncertainty, effective-date limitations and contact provenance.
Syntax, DOM-mock smoke suite and pure-local order-domain suite pass. Simulator source remains outside dist and is not a deployed API, payment integration or actual PayPal sandbox. Real browser verification still pending at this source commit.

### Actual cloud-browser desktop verification (2026-11-16, after v5)
CUA became available. Used the documented Sites preview at http://127.0.0.1:4173/ in Chrome. Inspected actual screenshots of desktop landing, deposit source dialog and unsent liaison preview. Tested Shenzhen filter (2 records), deposit detail, save/shortlist, real comparison download, empty-question error, selected-hospital/question review, real draft download, start-over and payment-disabled information dialog. Both downloads returned completed browser file paths. No hospital/contact/payment operation performed. Mobile visual verification remains outstanding because the exposed browser API has no viewport adjustment. Browser observations do not establish actual merchant payment/fulfillment readiness.

### Narrow-screen verification and fix (2026-11-16)
The browser blocks developer tools by organization policy; no bypass attempted. Instead used ordinary native window resizing (500 CSS px) and normal 125% browser zoom to test a real 400-CSS-pixel viewport. This is responsive desktop Chromium testing, NOT iOS/Android device emulation. Actual DOM measured viewport 400 and document scrollWidth 388 (no horizontal overflow). Inspected homepage, dental detail, liaison selection and review screenshots, exercised search and liaison controls. Found that changing dialog content retained the prior scroll position, placing review text offscreen; fixed resets to top and reverified actual dialog scrollTop=0. Replaced unsupported diagonal-arrow glyph with ordinary right-arrow entity. Native-phone/touch testing remains outstanding; current desktop and narrow-viewport functionality has now been exercised, not just mocked.

## Server test workflow preparation
Generated one additive demo_orders migration and successfully applied SQL to local SQLite. Handler tests use mock D1 for owner isolation, missing auth, cross-origin requests, invalid fields, fixed server price, state/revision checks, report labeling and refund revocation. Real hosted D1 and signed-in browser flow must be verified separately. Existing pure local simulator remains isolated from the runtime. Worker embeds existing public assets, preserving source content.

### Test-workflow security/correctness review
Independent read-only review found create retry duplication, non-atomic order quota, missing access to older records, mutable report regeneration and refresh-before-download handling. Fixed owner+request-key uniqueness and atomic quota INSERT, all-records listing within the 100-order test limit, immutable source snapshot per order, response handling before list refresh, and bounded request-body reads. Added recoverable archive/restore (no permanent deletion). Real temporary SQLite tests now apply all generated migrations, cover parallel creation and transitions, quota concurrency, owner separation, refund access, repeat sample delivery, archive restoration and persistence after reopening the database. Hosted D1 schema confirmed by connector; hosted table is empty. Signed-in browser end-to-end testing remains blocked by the private Site login gate, not by database availability.

### Local server demo actual-browser acceptance
Used supported Sites preview with scripts/preview.mjs. This preview adapter injects a SYNTHETIC LOCAL identity and uses ignored local SQLite; it is not packaged into the hosted Worker and does not bypass hosted authentication. A visible LOCAL TEST banner distinguishes it. In actual Chromium at 400 CSS pixels: create Shenzhen test order, simulate payment, prepare sample, receive completed browser download, reload and confirm persisted delivered state, simulate refund (download control removed), archive and restore. Returned to directory and confirmed Beijing filter still shows 3 records. These results validate local handler/UI integration, NOT hosted login or hosted write/read. No real payment or third-party contact occurred.

## Source pages, private SEO and accessibility (v9 work)
Added 11 server-rendered hospital pages with unique titles/descriptions/canonicals, directly linked from server-rendered home content; methodology/privacy-boundary page. Retained private access, noindex header/meta and robots Disallow; no public crawl submission. Re-read SYSUCC official guide on 2026-11-16 and clarified Chinese-mobile registration, online payment channels and on-site-machine alternative. Do not publish newly conflicting Beijing UFH fees until reconciled.
Added named modal, live results, shortlist pressed state, skip links, larger controls, reduced motion and stronger muted-text contrast. Browser review at 400px found breadcrumb link hidden by general mobile nav rule; corrected with scoped rule. Actual new source page/methodology navigation and named modal verified. App behavior works under new CSP; browser log errors observed were extension metadata errors, not a demonstrated app error. Security headers are defense in depth, not a complete certification.

## Prelaunch engineering review (v10 work)
Formal Codex Security skill was consulted, but this environment has no Standard scan tool or installed plugin and its required prologue resource could not be read. This pass is a bounded engineering review, not a completed formal scan/certification.
Reviewed platform identity trust boundary, owner-scoped SQL and transitions, same-origin JSON/CSRF defenses, no-store/private fields, CSP, archive recovery and immutable source snapshots. Added strict JSON media-type matching. Expanded real-SQLite tests for missing/null/foreign origin, chunked bodies over 1000 bytes, hidden owner/snapshot/request-key fields, no CORS, lost-response replay and source mutation after order creation.
Actual recoverability defect fixed: browsers blocking sessionStorage previously could not create test orders even though the page loaded. The retry key now remains in memory as fallback. Added operation busy state, 15-second request timeout with honest uncertain-state guidance, and helpful expired-login HTML handling. UI mock tests verify creation with blocked storage, controls recovery and successful report download even if subsequent refresh fails. Hosted visitor auth is still not verified; local test identity is not platform authentication.
Actual local browser at 400 CSS pixels rechecked create, simulate-paid, simulate-refund and controls returning to enabled. Observed disabling/replacing controls could lose keyboard focus; completion now focuses the status message after user actions, but not during initial page load. UI test verifies focus restoration. No hosted orders were written.

## Test data lifecycle (v11 work)
Added second-confirmation per-order delete, per-owner revision checks and transactional receipt+delete. Added a schema-only receipt table with fingerprint/deletion/expiry timestamps. Real temporary SQLite covers denied foreign-owner/missing confirmation/stale revision deletes, deletion-versus-update race (one success), failed-create retry prevention, 30-day access expiry without data removal, and 90-day receipt maintenance dry-run versus synthetic purge. UI mocks cover review/cancel without network writes, in-dialog stale-state error and explicit successful confirmation. No existing hosted record was deleted: hosted orders table was checked empty before work. Maintenance helper is source-only and inactive in production.
Actual 400px browser checked review → cancel (row preserved), then explicit deletion of one synthetic local order → refreshed list confirming absence. Before this UI test, a complete equivalent SQLite backup of both synthetic local orders was made and verified. No hosted user data was involved. Native dialog initially focuses Keep test order; cancellation restores invoking-button focus and successful deletion focuses the status. The source-only maintenance helper is not in the deployed bundle.

## Downloaded-sample completeness (v13 work)
Fixed a real content omission: the server sample previously omitted the record's displayed price, price label, publication/effective-date qualifiers and separate appointment guide. Samples now carry all those scoped fields from their immutable order snapshot, including deposit-versus-treatment distinction, secondary source URLs and independent contact-review dates. The download-time China date marks past dated quotes historical; UTC review age marks records older than seven days overdue. Explicitly says downloading does not refresh research and a saved file's status can age. It remains an automatically assembled TEST sample, not a purchased report or hospital response.
All 12 current snapshots tested for source/scope/price retention; exact China-midnight quote expiry and seven-day review boundary tested; source mutation check retained. Real temporary SQLite integration verifies actual delivery response includes price and qualification. Full smoke, domain, server, mocked UI and source-page suites pass. This backend/report-text-only change has no new browser visual QA; hosted authenticated E2E remains unverified and no hosted order was created.

## Shanghai administrative guide (v14 work)
Read the Shanghai Government's local-hospital visit guide directly on 2026-11-16 UTC. The page itself says updated May 26, 2026; the date-like URL path is not used as its publication date. Added concise in-person registration and Suishenban steps with SMS verification and possible basic-Chinese needs. Explicitly states overseas-number support, foreign-passport app eligibility and English service are not established; no app/SMS/booking testing, hospital-specific applicability or guaranteed acceptance is claimed. Linked the section from the home directory and Shanghai hospital detail pages only. No existing fee review date changed. No inaccessible Fudan PDF content added.
Generated-page checks verify citation, both dates, caveats, anchor existence and city-specific links. All six test suites, including sample-report checks, pass. New prose reuses the existing page layout; no new browser visual test this pass. No personal information sent to any hospital or app, no payment/booking/external contact, owner-only/noindex unchanged.

## Content publication gate and provenance (v15 work)
Added a build-blocking structured editorial check, public-information-only manifest with stable recursive record hashes, and offline source-review/diff command. All 12 records have explicit retrieval outcome; HKU's unresolved retrieval cannot carry a published price. Negative fixtures cover duplicate IDs, bad HTTPS/credentials, future/invalid dates, missing scope, missing date/price qualification, deposits and independent contact provenance. A subprocess test proves actual invalid build fails before replacing prior output. Change detection covers additions/removals/edits; time fixtures produce overdue/historical queues. This does not prove factual accuracy, fetch sources or perform human review.
Reopened Qianhai Taikang's English international guide on 2026-11-16, added it as a supplemental official source and clarified specialist/time requests need coordination. International remote-consultation text concerns overseas expert input with treatment in China; it does not establish overseas access to Chinese doctors. Existing deposit source and price dates remain separate.
Seven suites pass including real temporary SQLite, source-manifest private route and all existing regression tests. No new browser visual QA or hosted authenticated test; no hosted records modified, no payment/outreach/access change.

## 2026-11-16 接手复验

- Sites 按原项目 ID 取回干净源码。基线 `a49117331d129b13e5233301cc16a8758145e024` 对应已保存且无部署记录的 v15。v14 的部署查询返回 succeeded，当前 Sites 访问模式为 public。没有推送、保存版本、部署或改变访问设置。
- 无登录普通 Chrome 的线上首页和测试页均返回 200，测试订单 GET 返回 401，响应说明缺少登录身份。命令行根路径请求收到 Cloudflare 403，浏览器正常打开。用户界面所报「错误请求」的具体请求仍待定位。浏览器另见 inline CSP 拒绝和 favicon 404，未证实与用户所见报错相关。Hosted signed-in GET/POST 和跨会话读取为 NOT_RUN。
- 本地 Worker 使用 Node 22，SQLite 使用合成身份和测试数据。Chrome 1280px 打开目录及签证指引，400px 指引无水平溢出。400px 实测选择费用问题、预览人工核实字段并下载草稿。既有测试订单实测创建、模拟付款、准备样本、完成下载、刷新后保留交付状态、模拟退款后撤回下载入口。未使用供应商沙盒、真实账号订单或真实收费。
- 新增的上海预约和签证条目引用已打开的官方来源。未逐条重核 12 家医院的全部来源。签证/免签、接诊与费用适用性按个案确认。新构建和七套回归测试通过，详见 README 中的本地验收命令。

### 来源复核与维护回归补充

2026-11-16 再次读取北大人民医院 FAQ、中肿国际患者指南与北大国际医院预约流程，相关费用范围、中文文件限制、预约确认要求均与已展示内容一致。北大人民医院主来源复核日期更新为当日。上海和睦家价格页再次取回正文时超时，价格未作重新核实。其他本轮只打开页面但未逐项比对的资料不计入复核完成。

发现维护队列遗漏独立预约来源过期情况，现加入 contact_review_overdue。回归用例使用“费用来源刚复核、预约来源已过期”的组合，验证主来源更新不能掩盖预约来源过期。

### 测试页登录恢复入口

本地补上 Sites 文档规定的 /signin-with-chatgpt 顶层导航，固定返回 /demo.html。订单请求返回 401 时显示登录入口并清空旧订单显示；成功读取后隐藏入口。复用了平台身份机制。

已通过 DOM 回归和构建页面检查。Chrome 对本地订单 GET 人工注入 401，验证登录链接出现、target=_top、返回路径正确；移除注入后恢复本地 SQLite GET，验证提示隐藏。这一条是模拟会话失效的浏览器验证。真实平台登录及托管写读仍为 NOT_RUN，线上尚未部署本改动。

### 来源覆盖复验与失败尝试记录

2026-11-16 读取并逐项对照上海政府目录中的华山、中山、瑞金地址，以及北京政府友谊医院国际中心的急诊限制与预约路径，四条来源日期已更新。另核对协和张太平 11 月 17 日西院 900 元示例及预约专线、前海泰康外籍住院押金和英文协调预约限制、广州和睦家检验报告语言与咨询电话，未据此扩大接诊或价格承诺。

港大深圳普通和国际价目目录、上海和睦家牙科页本轮读取超时。记录 lastReviewAttempt 并进入 latest_review_unresolved 队列，历史成功核实日期保留。上海和睦家历史参考金额附带再次读取失败说明。失败尝试日期接受构建校验，未来日期会被拒绝。

证据位置为现有记录的官方 source/extraSource/contactInfo.source URL。采用页面检索工具读取与逐项对照，没有电话、注册或预约验证。更新后七套本地测试通过，失败尝试字段也进入快照指纹。

### 本地人工交付完整路径

新增 scripts/liaison-review.mjs，复用网站医院资料与行政问题定义。用北大人民医院的费用及预约问题创建合成请求，填写已核对的 FAQ 费用答复与来源，并明确预约空位无法确认，成功生成 .local-demo/acceptance-delivery.txt。此文件可供所有者审阅，未对外发送。当前范围为本地操作员演练。

子进程测试验证创建、pending 阻止交付、answered/unavailable 混合结果输出、重复输出保护、未来证据日期拒绝、医院快照意外更改拒绝。首次测试因中文目录 URL 编码未解码失败，改用 fileURLToPath 后通过。新脚本无部署入口、无网络请求、无新增依赖。

### 统一验收入口

新增 npm test，顺序构建后运行八套测试，包含本地人工交付 CLI。最新完整运行输出保存在 .local-demo/acceptance-test.log。Sites 再次读取确认 access_mode=public、latest_version_number=15。修正 README/上线说明里将历史私有状态当成当前事实的表述。未执行部署、权限修改、外部发送或生产数据写入。

### 本地订单关联人工核实

from-order 读取本地预览的合成订单及其原始医院快照，render 在写交付稿前复核订单状态。真实临时 SQLite 测试通过创建订单、生成核实记录、未付款阻止交付、模拟付款后生成含订单编号和 revision 的人工稿、模拟退款后再次生成被拒绝。数据库只读事务覆盖文件生成。现有无订单合成核实流程仍通过。测试文件保存在临时目录并清理，没有写入线上数据库。

### 托管认证的实际阻断定位

2026-11-16 通过普通 Chrome 打开原站平台登录路径 /signin-with-chatgpt?return_to=%2Fdemo.html，站点正常跳转到 auth.openai.com/oauth/authorize。认证站返回 HTTP 403，页面显示“正在进行安全验证”，Cloudflare Ray ID 为 a5b5615a7efb7341。再次读取页面仍停留于验证页。没有完成登录，也没有绕过验证。此证据定位了当前自动化浏览器的认证阻断，不能证明用户先前所见「错误请求」具有相同原因。

Sites 环境变量只读检查显示 revision=0、配置键列表为空。代码没有支付供应商接入，当前没有可用平台沙盒配置。线上新版部署和访问范围仍受原授权边界限制。

验收结论为 PARTIAL。已完成的本地测试及人工交付稿可供验收。真实登录会话、允许发布的环境和经营主体/支付资格是继续完成托管商业路径的外部依赖。正式人工后台、支付接入、客户发送和运营执行仍属于未完成范围。


## 2026-11-16 专科目录增量验证（本地）

- BEFORE: 07a847d，干净工作区；备份 .local-demo/baselines/before-specialties-07a847d.tar。现有 12 条保留，新增 4 条；可选 specialty 元数据沿用现有医院快照，旧订单缺少此字段仍可生成测试报告。未修改数据库迁移、身份认证或支付状态机。
- Node 22.22.0 / macOS：npm test 最新八套检查退出 0；输出 .local-demo/specialty-test.log。新增组合筛选、双语查找、区域/年份/来源校验、独立过期标记、旧快照兼容及报告保留来源的回归。
- 本地 Chromium，127.0.0.1:4173：1440px 与 400px，组合筛选、中文搜索、保存/刷新、实际下载文件、重置、详情跳转和横向溢出断言完成；截图人工读取。证据 .local-demo/specialty-browser.log 和 .local-demo/qa-specialties/。下载内容实读含年份、区域、官方来源及适用限制。
- 浏览器仅见 favicon.ico 404；现有站点图标缺失，未影响本轮交互。Node 实验性 SQLite 和生成 Worker 模块类型提示仍在，不是业务成功证据。
- NOT_RUN：原生 iOS/Android；本轮托管认证和订单写读；抖音 UI 视频学习与视觉改版。NOT_PROVEN：真实医院接诊、收费和付费交付。未部署，未改权限，未对外联系；本轮浏览器未创建订单。


## 2026-11-16 儿童医院与预约导航增量

- BEFORE: abf1634，干净工作区；备份 .local-demo/baselines/before-pediatrics-abf1634.tar。保留全部原记录，新增 4 条。未改认证、数据库迁移或支付流程。
- npm test 八套测试退出 0，.local-demo/children-test.log。新增城市/专科数量、儿童中文查询、官方链接安全及日期校验、失败来源队列、缺失价格和押金分类断言。
- 本地 Chromium 1440px/400px：四城各 1 条儿科、中文搜索共 4 条、详情导航、窄屏无横向溢出。截图已读。广州妇儿官方按钮确实打开新标签并到达 ihis.gzfezx.com；没有提交表单。证据 .local-demo/children-browser.log 与 .local-demo/qa-children/。
- NOT_RUN：小程序／APP 唤起、外国护照与监护人注册、真实挂号、签到／排队查询、原生手机。儿童门诊分级费用和治疗费用仍 NOT_PROVEN；没有把旧价或第三方价格补成当前报价。
- 上海儿科指南取回 HTTP 420；深圳政府儿童医院页两种路径均超时；广州医生列表显示非当前日期，不作为实时号源。这些限制保留在对应记录。当前线上没有部署本轮修改，访问权限不变。


## 2026-11-16 需求研究与门诊/住院费用验证

- BEFORE: 25c0170，工作区干净，备份 .local-demo/baselines/before-demand-fees-25c0170.tar。新增可选 ward/inpatient_care 费用分类、条目发布日期与编码，沿用医院快照；数据库、认证、支付流程不变。
- npm test 最新八套执行退出0，.local-demo/demand-fees-test.log。验证附加费不是总额、床位/护理分项、医院身份隔离、发布日期与生效日期区分、旧快照兼容、费用完整进入测试报告、门诊/住院待核实问题。
- 本地 Chrome 1440px/400px：唯一医院查询、真实比较文件下载、上海儿童与中山肿瘤费用呈现、长PDF链接无横向溢出、生成仍未发送的门诊/住院请求。下载文本实读，截图已检查。证据 .local-demo/demand-fees-browser.log 和 .local-demo/qa-demand-fees/。
- 当前数据21医院，6医院有23个结构化费用项；本轮增加19项（上海儿童12、中山肿瘤6、北大人民病房1）。这些是公示单位/分档价格，不是总治疗报价。
- 信息来源核查是公开网页/文档核查，未打电话、未确认个案接诊/价格。市场报告是有限公开证据综述，非全国统计或付费用户验证。正式支付、真实业务交付、线上新版及最终验收仍未完成。无外联、无真实订单、无权限变更或发布。

## 2026-11-17 三组就医准备内容

新增 public/journey.html、journey.js，首页及全部医院详情链接到该页，构建显式打包。三组内容：官方联系与确认步骤、往返行政准备清单、按护照类型/目的/路线生成签证核查问题。复核北大国际预约流程、NIA 单方免签及过境政策，来源发布日期/查阅日/复核期限和个案不确定性在页面列出。旅行部分为编辑整理的提问清单，不提供治疗或适航结论。

npm test 八套回归退出 0，输出 .local-demo/journey-test.log。生成 Worker 的四个相关路由返回200，首页/医院详情包含入口；DOM stub 下12种表单组合均保持资格未确认，往返和非普通护照显示特定提醒。没有网络提交或存储。真实浏览器布局及手机为 NOT_RUN；国籍和具体日期驱动的完整政策查询仍未实现，当前是核查问题生成器，不能称为签证资格判定器。无部署、外联、真实订单或权限修改。既有未提交工作保留，未安装依赖。

## 2026-11-17 授权公开搜索准备

用户明确授权发布和搜索收录。首页、21家医院及两项指引页允许索引，生成24条规范URL的sitemap.xml；robots允许内容抓取，测试页和来源清单保留noindex，API仍认证且禁止抓取。八套回归退出0，.local-demo/search-launch-test.log；补充检查24条地图、页面索引分层、404不索引及匿名订单401通过。未改变支付、数据库或已有订单。公开的是不收费的信息预览，七天权限未完成。搜索引擎实际抓取/收录和海外手机访问未证明。
# 2026-11-20 本地付费资料下载补验

v20线上真实Chromium：主页输入“北京大学国际医院”得到1条对应记录，点击医院信息链接进入/hospitals/pkuih。主页点击budget-outline.txt与records-outline.txt均实际下载，cmp与public原文均退出0。部署appgdep_6aff4dc528908191865ff453c7e493c6，源码112a8ed231adf8229f07724890ef569e3ab32bf6；公开免费预览，env revision 0。此证据覆盖线上查询到详情与空白模板交付，不覆盖真实登录购买或Google搜索发现。

v18线上普通Chromium fetch：/、/preparation.html、/hainan.html、两个txt模板及/hospitals/gzufh均200；gzufh详情含保险说明；/api/access/information及/api/demo/orders匿名均401。新指引和txt为noindex，首页/医院页index。发现首页未链接新指引后已本地补入口并通过npm test，尚未再次部署该入口修复。

4178 本地付费模式、合成身份与有效 browser-second 合成购买。真实 Chromium 点击预算及病历整理下载链接，生成 `.playwright-cli/visit-budget-outline.txt` 与 `.playwright-cli/records-organization-outline.txt`。逐个 cmp 与 public 原文比较均退出0，文件非空。海南选择器另在4177实测 Vietnam命中、Other不误判禁止入境，400px下文档宽385px。线上支付/托管身份/真实医疗交付不在本次证据范围，未部署。


### v21：公开指南索引配置（2026-11-20 Asia/Shanghai）
源码 `69b214f97cec2fbc5424a6a289051125ee862567`；保存版本21，部署 `appgdep_6aff50acd53c8191a4d7cecb9df6e97f` succeeded，env revision0。发布前重新运行 npm test 与 npm run test:access 均退出0；合成付款、临时SQLite与DOM模拟的证据等级保持原限制。
线上Chromium同源实际请求：/preparation.html、/hainan.html 均200，X-Robots-Tag=index, follow，meta=index,follow，各自canonical正确；/sitemap.xml 200，26个loc且含两页；robots.txt允许内容并声明地图、禁止/api/；匿名/api/access/information仍401。未改访问权限、数据库绑定或启用真实支付。
用户最新截图为2026-11-19 22:27实际版本测试“网址可编入Google索引”，不证明已收录。当前自动化浏览器Search Console标签位于/about，无法代为再次提交；未声称请求成功、Google收录或关键词排名。


### v22：前海泰康联系与保险证据（2026-11-20）
官方服务流程页面重新读取后增加独立contactInfo/insuranceInfo，未刷新原费用日期。npm test退出0。源码f120df1a6404e8bde8b648dede5e84b389eebe06，部署appgdep_6aff51445d68819197cc249cec519b50 succeeded，env revision0。首次导航读到旧内容，后续相同规范URL实际fetch返回200/no-store且含新内容，重新加载页面后另行核查；首次旧响应原因未定位，不能直接归因缓存。无电话、保险确认或预约交易。


### v23：成都华西与城市筛选（2026-11-20）
官网国际医疗目录、支持页与图片预约指引已读取；新增westchina记录，22院5城。城市菜单与数量由数据生成；保留儿童医院5院，小儿外科不推断为综合儿科接诊。预约页图片内容未转录/实测、费用及排名未补造，支持电话用途明确为签证支持咨询。npm test退出0；新增成都/中文筛选及页面范围断言通过。
源码f8e7b648617508c34110a8c44c506493069b3e2c，部署appgdep_6aff521e9824819180ca149d274cd262 succeeded，env revision0。线上Chromium实际选择Chengdu得到1条，点击医院信息进入/hospitals/westchina；快照page-2026-11-19T19-47-09-431Z.yml与page-2026-11-19T19-47-23-807Z.yml。无电话、注册、预约或支付。


### v24：华西官方图片预约流程
四张官方图片已逐张视觉读取，补入华医通邮箱/护照建卡、登记号及国际中心预约电话，保留与支持FAQ的差异及未实测范围。npm test退出0；源码fdb68a82cbf90376c94b22a884044b5b0adde76e；部署appgdep_6aff52cdc0788191902316111a5e7646 succeeded，env revision0。图片仅在/tmp/careatlas-wch-evidence用于本地核查，不转载图、不安装App、不上传身份数据。


### v25：240小时过境名单查询
NIA 2026-08-20政策全文读取，57国名单本地匹配并区分护照/往返或第三地路线，强调目的、口岸、区域和入境批准未确定。六条指南纳入来源manifest，独立核查日期2026-11-19 UTC，复核周期七日。npm test退出0；新增名单唯一性、扩容国家、未列国、证件和路线边界断言。
源码e173e6d1ed00b3d265a0517c1b1c02c166f1989a；部署appgdep_6aff5379fac48191b77c8d347dc006d9 succeeded，env revision0。线上Chromium实际选择United States并提交默认return路线：结果同时显示名单匹配与第三地条件不满足，不输出入境许可。快照page-2026-11-19T19-53-02-433Z.yml。未发送/保存选项或申请签证，未建立完整口岸查询库。


### v26：过境口岸与停留区域
NIA官方政策链接的194194.png已逐行视觉读取，录入65口岸/24地区及各行停留区域。未推断运行班次、医疗目的或个体准入；明确指定范围内跨省不等于全国自由活动。表单改选清除旧结果。npm test退出0，含计数/唯一性及成都、太原、铁路口岸范围断言。
源码53e31e7dfdd271e5a14d6609c14e18567b5720c5；部署appgdep_6aff543be4b8819189a84e83be4da407 succeeded，env revision0。线上Chromium实际选62成都天府并提交，显示11城市限制；67个选项=65口岸+空选+未列。改选54后旧结果清除。快照page-2026-11-19T19-56-18-796Z.yml与page-2026-11-19T19-56-33-962Z.yml。图片仅临时核查未转载。


### v27：就医/陪护S2材料与居留路径
读取开普敦2026-11-09、驻伊朗2025-06-12材料指南及NIA2019居留指南相关段落。三节按申请地与条件展示，不将资金/人数推广全球，不保证S2停留180天或自动转一年居留。九条指南进入manifest。npm test退出0，含地域/材料/历史来源边界断言。
源码fb6537e862a32aa5cae42b0d7ba18662980bf922；部署appgdep_6aff54f8ab0c8191b0117907b4cf93ee succeeded，env revision0。未申请签证/居留、未提交资料或联系使领馆。


### v28：医院付款准备与现金流清单
国务院2024访客支付指引重新读取，明确历史一般说明不证明当前费率/个人限额/医院接受。增加现金柜台核对、发行方限额费用、保险/押金/退款证据等问题及离线预算字段；不启用本站支付。十条来源进入manifest。npm test退出0，保留付款/直付/退款边界断言。
源码0beac20e70bd21d3e95f2266e3c66eb1dccf1300；部署appgdep_6aff558cae8481919bbaa879de44c6d0 succeeded，env revision0。线上Chromium400px读取付款节及预算txt200并检查新增字段；这不是实际绑卡、医院付款或银行到账测试。

本次首次同页hash导航保留旧DOM，未出现付款节；明确reload后再检查。不能用首次页面结果证明新内容已显示；预算txt为独立请求，首次已取得新字段。


### v29：收藏证据对比与下载
扩充shortlist为医院对比卡，分别显示门诊/操作、住院/床位、押金、联系、预约、保险及历史专科；逐项来源/日期/缺失可见，不计算价格总和或最便宜排名。下载补入保险来源。npm test退出0，边界断言包含缺失非零/押金/联系/独立超期。
本地真实Chromium127.0.0.1:4180：通过保存按钮收藏qhtk/shchildren并打开对比，400px对话框scrollWidth=clientWidth=330，单列；1200px为两列且scrollWidth=clientWidth=633。实际下载china-medical-research-worksheet.txt，读取并核对两院费用、商保专线/预授权、来源和非医疗建议标记。预览进程已关闭；保留原有其他预览状态与本地合成数据库。
源码4b2bf8ae936bf5a528243a9b7291454101f3c5c6；部署appgdep_6aff56d6999c81918247e500bd004e26 succeeded，env revision0。此轮完整对比交互为本地真实浏览器证据，线上仅核查脚本发布内容；未验证购买。


### 离线来源复核回执工具（未新增线上部署）
在既有review-sources脚本补--worksheet及--validate-review；新增source-review-workflow模块及测试，npm test纳入。完整npm test通过；之后仅补缺失claim防御，专项再次退出0。实际对当前22院/10指南生成96个独立声明核对项，全为pending、已完成0、记录耗时0。回执/校验结果保留在.local-demo/source-review-receipt-2026-11-20.json与source-review-validation-2026-11-20.json（忽略目录）。
校验拦截旧指纹、来源/声明改写、重复/漏项、缺证据、无效/未来/早于创建时间、非网页核实方法和覆盖既有回执；不变更checked日期或发布内容。完成回执测试均为合成数据，valid不代表核实真实性或审批。实际值班负责人、真实每周维护耗时及96项逐条复核尚未完成。源代码本地保留，线上仍v29；未增加依赖、定时任务或外部发送。


### 深圳儿童医院真实网页复核与回执应用（2026-11-20）
通过正常HTTPS取得深圳市政府post_9384153完整页，解析并读取总机/预约段。保留原文.local-demo/szch-government-2026-11-20.html，SHA256 7c83b10cdcaac8032df5a69e99c3b2d3c277541f7d8ba10bb522164fea1a5bf1。官网szkid.com.cn证书验证失败，未绕过，不发布其内容。
真实szch/main回执为change_needed，计时18秒为该声明的重读记录，不包括此前检索/下载或完整运营成本；其余95项未审。修改前校验valid；人工修改主记录与预约指引、加入contactInfo后旧回执校验拒绝3个变化/新增目标。这是网页证据更新，不是电话、预约、外籍资格或收费核实。npm test整体通过，未解决来源测试仍由hku/chfu覆盖。

v30发布：源码9fc7b28168e9f3216cd05dba7d466da02342b00e，部署appgdep_6aff588750048191bfe28e01230b1c97 succeeded，env revision0。线上真实Chromium打开/hospitals/szch后检查总机、非国际专线限制、已发布预约路径与未核实费用；快照page-2026-11-19T20-14-22-180Z.yml。本地复核工具源码随版本保存，证据回执/原文留在忽略目录，不作为公共下载发布。


### v31：嘉会国际医院及历史价目证据
读取嘉会国际患者、院址、保险页与官方2024-01-15上海地区价目图片（逐项视觉读取）。新增jiahui：目录23院5城、7院28条feeItems；新增5条均标历史2024参考，不作为当前报价。CT仅颈椎平扫，MRI英文brain stem与中文颅脑差异显式待确认；4000元/日为标准病房每日服务费，非床位单项或完整住院费。未采用报道外籍接诊量、第三方现价或个人商保资格推断。
完整npm test退出0。源码a896a786ad94172ec4a33220983d58184700fca8，部署appgdep_6aff597fbc648191b79d0befd5293b87 succeeded，env revision0。线上Chromium实际打开/hospitals/jiahui并核查历史价格、范围差异、办公室、院址与保险节；sitemap包含新院。快照page-2026-11-19T20-18-28-706Z.yml。无预约/联系/收费。


### v32：武汉同济国际医疗部
读取官网contents/1423/50696.html及两张联系二维码图片（仅读取文字，未扫码/添加联系）。新增汉口与光谷预约邮箱、院址和联系时段；不把fax转为电话、不把全院专科直接当已确认国际接诊；未核得数字价格、具体保险资格或卡支付。24院6城。npm test退出0。
源码0e93b78a1ec30d84fd43f9eab3a7f540404fdc3c；部署appgdep_6aff5a3c56fc81918146606768f50f53 succeeded，env revision0。线上真实Chromium选Wuhan得1条，点击详情进入/hospitals/whtongji，核查双院区邮箱与未核费用；快照page-2026-11-19T20-21-50-383Z.yml、page-2026-11-19T20-22-04-162Z.yml。没有发送邮件/订号。


### v33：明确用途的电话/邮箱入口
11院contactInfo.channels仅由已有独立联系文字转录，不刷新来源日期。页面、详情弹窗和收藏对比渲染tel/mailto，原文字与来源保留。构建拒绝不在所引文字中的值、非法协议/邮箱头注入、非字符串；电话分机仍由说明提供，国内400号码标明海外未测。武汉同济只加邮箱，不把传真变成拨号入口。
完整npm test通过。源码788bbc3cda8f00f43c57257d49caeb431f1fdb56；部署appgdep_6aff5b53fa888191a5da442f836936fc succeeded，env revision0。线上真实Chromium重载后读四院响应，检查href与用途/传真排除。未点击外拨或邮件链接，因此不证明设备应用唤起、电话接通或邮件送达。


### v34：用户输入报价预算工具
新增/budget.html及budget.js，首页/行程/权限页可达；同币种整数分计算、不提供汇率/诊疗预测/保险扣减，空白保持未知、押金单列且不相加，改填/重置禁用旧下载。未使用存储或网络发送金额。同步把预算两入口及原hainan.js纳入可选付费路由门禁，线上付费开关未启用。
完整npm test通过，含预算边界和门禁回归。本地真实Chromium输入100.10+0.20、押金500，显示部分小计100.30、未知8项、押金500独立；实际下载文本保留上述信息。改负数清除旧结果并拒绝计算；400px宽度385无横向溢出，桌面路径也已执行。预览进程已关闭。
源码32bac325dfebfc27a1089826800c72f753f07adc；部署appgdep_6aff5ccba7bc8191a7abc793b294b86b succeeded，env revision0。线上实际空表提交显示10未知项而非完整零预算，地图含新页；快照page-2026-11-19T20-32-53-398Z.yml。全部为算术样例，不是实际医院报价或完整治疗预算。


### v35：天津国际肿瘤医疗信息
读取官方国际部首页及2026-07-30预约/住院材料/支付说明、2026-07-29商保名录。新增tjmuch，25院7城；门诊、护士站分机和邮箱分开，付款页境外卡移动POS为医院发布说明，未做交易或个人覆盖验证。南京鼓楼官网返回403，未凭媒体公告添加已核实预约资料。npm test整体退出0。
源码d03e22132dde31a3a715a55882771ffa5dd29447；部署appgdep_6aff5db94234819189cc991dcb430730 succeeded，env revision0。线上Chromium实际打开/hospitals/tjmuch，核查tel/mailto、楼栋、境外卡说明/限制及费用未知；快照page-2026-11-19T20-36-38-184Z.yml。未拨号、邮件、预约或支付。


### v36：海南乐城特许药械行政准备
读取2023框架（2025政府转载）、2026-06首次申报FAQ、2023-10带离规则及2025-07-11调整通知。一个URL路径含2025的PDF正文为2022文件，未把其旧固定上传规则发布为当前要求；文档日期以正文为准。新增四条独立指南来源，合计14。内容区分入境/临床准入、机构申请、条件性带离、分级监测和返国边境另行确认。不列未核实607等统计、不推荐具体产品或保证库存/费用/资格。
完整npm test通过。源码3ce12374e917ec228df154094d006ba3be1173f1；部署appgdep_6aff5eaff594819188102cc9d57a94f9 succeeded，env revision0。线上Chromium实际打开/hainan.html检查四节来源/日期和旧国籍选择器仍生成；快照page-2026-11-19T20-40-38-696Z.yml。无真实药械申请或患者资料传输。


### v37：五院独立政府目录联系证据
重新读取上海市政府国际医疗服务目录对应行，补华山、中山、瑞金、复旦眼耳鼻喉、上海儿童医院电话/院址/时段及tel入口。联系记录独立checked=2026-11-19 UTC，旧主记录/价格/专科日期不变。瑞金单列号码旁联系时段，不把医院8–17开放时间代作电话接听时间；国内400号海外未测。17院独立联系记录不等于17院已接通或全部国际接诊确认。
完整npm test退出0。源码611fe9d41bcab47ade6a5020aa562e9786fa1b08；部署appgdep_6aff5f7786bc8191896164d640a7306f succeeded，env revision0。线上真实Chromium同源请求五院200，读取拨号href和用途限制；未点击外拨或预约。


### v38：北京三院联系与预约范围
读取友谊医院北京市政府三院区国际中心目录、北京儿童医院政府2026-01-05联系地图、天坛官网一般挂号全文及医院页脚联系信息。补三院contactInfo及友谊/天坛bookingInfo，20院联系、17院预约指引。儿童号码为医院一般联系，天坛一般挂号不证明国际/护照路径；不以病区护士站替代通用预约热线，不把中心急诊限制扩大到全院。旧价格/排名日期未更新。
完整npm test通过。源码8f1330dadff3d0ef092ad81293a11d6aaea3033b；部署appgdep_6aff60635bd88191ba6eb8d6ae706bcd succeeded，env revision0。线上Chromium同源读取三院200及tel/预约源入口。无外拨、注册或预约提交。

### 待发布：中肿与港大深圳联系补齐
官方国际中心页核查中肿国际门诊两号码、住院号码、邮箱；预约指南单列国内手机号及支付限制。港大深圳预约页经正常HTTPS下载完整读取，2026-03-11发布，区分普通英语与国际中心深港号码和时段。只更新联系/预约日期，原价格目录仍unavailable。完整npm test退出0；实际本地Worker两院路由200且渲染指定联系入口。未外拨、未预约、未部署，线上验证NOT_RUN。

v39已发布：commit 8bc473828e760fbad13575d0b8a13117a0736ef4，deployment appgdep_6aff6323bb3881919af4c98e9fd3e286 succeeded，env revision0。线上真实Chromium同源fetch两院均200，确认港大3条tel、中肿3条tel及邮箱href与未测试限制文本。港大详情400px视口文档385px无横向溢出。未点击外拨/邮箱、未完成预约。web工具访问本站失败，使用原浏览器会话验证；不视作所有网络均可达。

### v40：儿童与妇幼联系缺口
正常HTTPS完整读取复旦儿科海外预约指南，补首诊/复诊/罕见疑难会诊三邮箱；广州妇儿仅录官方分诊页总机，明确非国际预约专线。国际门诊链接返回不合当前日期的八月标签及暂无医生数据，记录为不可据此推定号源。npm test退出0，更新原失效来源断言为邮箱渲染验证。源码d2b93d0b66c5ad1dea680ec8cd7e313c594da5a7；deployment appgdep_6aff63dc6ad08191b34a71a26d74210a succeeded，env revision0。无电话/邮件发送或预约提交。

### v41：深圳三院官方联系与到院起点
正常SSL curl读取国际部启用报道及患者联系页，独立记录总机/院址/地铁换乘指引；总机非已确认国际预约专线，未混用投诉时段/传真。挂号页curl成功但空正文，不证明预约可用。npm test退出0。commit d384a710285c0a191a05beeb5d130974af7ab93a；deployment appgdep_6aff646ec6d881918ef3a19d9fe2d60d succeeded，env revision0。未外拨/出行/预约。

### v41托管身份与持久化前置核查
真实受控Chromium同源GET /api/demo/orders和/api/access/information分别401，响应no-store，未创建任何订单。/signin-with-chatgpt?return_to=%2Fdemo.html导航到auth.openai.com/log-in，说明登录入口可达但该浏览器尚未登录。托管D1写读/跨账号隔离/交付下载仍NOT_RUN；本地SQLite不可替代。已向用户请求仅在该窗口登录，不索取聊天凭据。当前源码实计25院7城25独立contactInfo、18bookingInfo、7院28feeItems。

### 默认回归漏项修正
发现npm test此前未调用已有test:access中的payment-match、access-migration、access-events及access-ui四项。package.json改为复用npm run test:access后再执行其余套件，避免平行测试列表漂移。最新npm test退出0，读取日志确认金额/身份匹配、旧Schema迁移保留与回滚、磁盘事件重开/重复/跨owner/争议不复活、UI失败恢复均执行。证据仍限本地fixture/SQLite/DOM，非Dodo验签、托管迁移或真实收退款。仅测试入口与验收文档变更，无支付启用、线上迁移或外部调用。

### 南京鼓楼覆盖核查与首页旧文案
官网https://www.njglyy.com/index.aspx经正常HTTPS完整读取，链接国际部开诊公告https://mp.weixin.qq.com/s/AnvxqVTSED1fDU1lpZnkyQ；公告返回环境异常/去验证，非正文。官网科室目录https://www.njglyy.com/ksdh/ksdh.aspx返回HTTP500。未录入清单中68182820及九科室等未核实细节、未新增医院记录。待官方正文可读后核查，不以第三方目录替代。首页装饰图旧Four cities文案与实际七城冲突，改为不依赖城市数量的Official sources，避免下次扩城再次过时。

v42发布commit 0c8ac4b8f8a925d7445cbd79c081c27ab0ed1f9e；deployment appgdep_6aff65bae2a08191bc22cbc62c8f0866 succeeded，env revision0。本次统一默认访问/支付测试入口、收款文档和首页数量无关文案；完整npm test退出0。

### v42线上免费路径实际验收
真实Chromium本站public页面：400x860中文复旦搜索显示华山/中山/眼耳鼻喉/复旦儿科四院，实际点击收藏儿科与眼耳鼻喉，打开shortlist并下载china-medical-research-worksheet-1.txt；读取文件确认两院来源、独立联系及新邮箱。选择chfu及住院押金退款、语言翻译两问题→Review unsent request→Download this draft，实际文件hospital-liaison-request.txt逐项断言医院、两问题、官方链接、UNSENT DRAFT与ALL QUESTIONS PENDING。400视口文档385，dialog client/scroll均330；1200x900文档1185，dialog均633，无横向溢出。无文件上传input，无外部发送，下载不等于人工核实/交付。刷新页面后收藏仍2；仅同一浏览器storage恢复，非跨设备账号恢复。下载保存在ignored .playwright-cli；不含患者数据。

### 港大深圳特需诊查价目核查
普通及港澳通道两个目录均正常HTTPS读取；特需第二版公告post_1560208.html发布2025-06-04，附件https://www.hku-szh.org/attachment/0/73/73266/1560208.pdf共13页。只将第1页渲染1800px图片逐行看过：门诊一档1000、二档600、三档400、高级顾问2000元/次；住院婴儿500、二档1000、一档1500元/日。其余12页未声称读完。未录印章遮挡编码；档次非职称，住院诊查非床位、当前适用及生效日期未确认。七项分别记录PDF、网页发布日期、独立checked及范围。清除旧两个目录读取失败状态，但不更新其他医院价格。完整npm test退出0。

v43部署commit 842443cfbefe49c0effccdbb5e0175ab0a78f58e；deployment appgdep_6aff6792e3608191bf37fa9b3fb737e0 succeeded，env revision0。线上真实浏览器同源读取/hospitals/hku为200，检查PDF来源、门诊2000/次、住院1500/日、非床位及生效日未知标识。未进行预约/收费。

### v44：来源状态与联系标题纠偏
本轮正常HTTPS重读复旦儿科海外指南并确认三邮箱，更新主记录的检索状态/日期/说明，费用和实际预约仍未核实。原主记录HTTP420旧状态与新booking/contact矛盾已消除。全院通用contactInfo标题改官方联系信息，不把总机/住院电话叫预约专线；单项号码用途保留。负向测试改为显式unavailable fixture，不再依赖医院必须读取失败；真实页面回归防止420旧文案再出现。npm test退出0。commit46899c848cfd68d1fce2a9f3ab3f84ed41297512，deployment appgdep_6aff682f8f3c8191a4d952e89e48b524 succeeded，env revision0。

### 港大深圳床位价目：待发布
视觉读取已下载官方13页PDF的第2、3页，新增13条ward：套房日间2400、产科高级3500、高级4800、特级9800；A级单人机构病区标准400/小阳台800/大阳台1200、标准1为1200/标准2为1480、精致1为1500/精致2为1780、a为2000/b为2280，均元/床日。机构病区资格、房型现价/空床/结算规则未知，不推广最低价；与医生诊查/护理及其他费用分离。保留代码、PDF页次与2025-06-04发布来源，生效日未知。只读过1–3页，未声称全13页。完整npm test退出0。

v45：commit252f92a09b3e437a15d16afacc76e343440e53b6；deployment appgdep_6aff68b27dd48191a3cf41019b32d027 succeeded，env revision0。线上真实Chromium同源读取港大页200，核对9800套房、400机构病区、床日单位、项目代码和资格限制。无预约/收费/出行操作。

### 长沙湘雅政府目录起点：待发布
医院官网正常HTTPS返回412，不尝试绕过。取得香港政府驻湘联络处practical_guide_changsha_sc.pdf（166页扫描件，约65MB，仅/tmp），文字抽取无文本；按目录定位后将PDF第110页放大逐行读表：中南大学湘雅医院，开福区湘雅路87号，总机+8673184328888、国际部预约+8673189752088，与二/三院分开。该页明确参考其他网页并建议查院网，发布日期未确认，不以搜索引擎抓取时间当出版日期。不声称全书读完。新记录标政府目录、院网secondary unavailable、无专科/价格/时段/护照或接诊验证，未加bookingInfo。npm test退出0，覆盖26资料路由及新数量，不发生外拨/真实预约。

v46：commit1ccf9361850c8729bade1971a9b94c22a68190ac，deployment appgdep_6aff69c9d320819191034a37129ad0c5 succeeded，env revision0。线上真实Chromium湘雅200、国际部tel、政府来源/出版日期未知/院网412说明及首页直接链接确认。无电话/预约测试。

### v47费用证据筛选
新增feeEvidence选单：全部/任意结构化费用/门诊诊查/床位，和既有城市专科文本交集，重置同时清除。明确历史价目非现价/空床/总预算，不把inpatient_care算ward。npm test退出0，补组合/缺失/重置回归。本地400px真实Chromium任意费用8院、长沙+床位0/empty、reset清城市；文档385无溢出。发布commit c5ba2005452dc7a7ad72edeceef537226503dd98，deployment appgdep_6aff6adbf42081918561ee9d27b2f775 succeeded，env revision0。线上400px实际选择深圳+床位显示港大1院、历史范围说明在；本轮4182预览已停止。

### 西安候选来源冲突核查
正常SSL医院页失败，未绕过证书验证。直接读取保险商官方页及xlsx原始单元格，发现国际部机构名有暂停开诊标记；仅用于阻止把旧网页摘要当当前服务，不推断医院全院停诊。原始xlsx SHA256 3ab64a17460514bef66160e57190f20b2b225aaf47f8c91c69a8eb8842b5867b，保存在.local-demo/evidence/cigna-mainland-3ab64a174605.xlsx（ignored）；未装依赖、未提交个人资料、未新增医院或改线上。研究出处/范围见MARKET-RESEARCH.md。

### v48保险名单的适用范围
直接读取招商信诺官方network页面和原始xlsx。现有医院中文名称/显式别名匹配23院53个不同provider条目，未匹配3院不作无保险结论；匹配名中未见暂停不证明实际开诊或直付。新journey保险说明区分直付/特定/优选/不予赔付清单、plan及生效日期，提供官方xlsx链接，要求单独确认授权担保/自付/排除和院区。不提供个人保单或全市场结论。guide元数据publishedDate=null，新增独立来源审查，不刷新医院费用日期。npm test退出0；指南审计计数改以输入长度验证避免旧常数漏项。commit0af0913443f3686f4c5bc18866d06694d01a4eae，deployment appgdep_6aff6d4eeba48191befe6d6b2d5c5a3a succeeded，env revision0。线上Chromium同源journey200，确认新区块、官方原表/来源、范围说明及marker替换；未外联/理赔/支付。

### v48线上32URL抓取与索引配置验证
真实Chromium从线上sitemap.xml解析32个同源URL，逐个实际fetch：32均200、title非空且唯一、恰好1个h1、canonical精确等于本站origin+各自path、无noindex。包含26院及首页/方法/行程/预算/资料/海南。原始结构化结果保存在ignored .local-demo/evidence/public-crawl-v48.json；未使用平台bypass token。robots200，含本站sitemap及Disallow /api/；demo/access/manifest实际200但noindex，且不在地图。该检查是当前浏览器的HTTP/HTML事实，不模拟Google抓取、不证明Google收录、排名、海外网络或真实账号业务。未申请索引/改权限/创建订单。

### v49嘉会前后衔接指南
重读医院international service/36完整页，新增独立bookingInfo：院方公布赴华前二诊、估计、语言、资料、交通住宿及随访，要求确认具体服务/费用/跨境资格/取消及本地医生衔接；未执行临床或行政服务。未据新闻个案推导全国国籍排名/疗效。npm test退出0。commit9ba4dbdf6c0f508c8b32b7eddc229a655094f4a7，deployment appgdep_6aff6e8714ac8191bef7efed8b4d433d succeeded，env revision0。线上Chromium嘉会200，核对prearrival/返国随访问题/费用/未执行说明。旧2024费用日期未刷新。

### v50重庆金山院区
完整读取医院fahcqmu.cn/js国际部、预约和联系页，以及正常SSL curl取回重庆卫健委2024-11-14双语热线全文。新增cqmu-jinshan，国际服务、金渝大道50号、预约指导与一般不接14岁以下儿童/特殊病种需科室确认边界分列。联系号码18623389261是卫健委医院级双语咨询，不冒充金山国际专科预约。无费项/保单直付结论。npm test退出0，27条路由/报告/访问测试通过。commit b144724b38583ddabbc6501b79a37a7880e5349d，deployment appgdep_6aff6f4a90988191898befe1e0630e9d succeeded，env revision0。线上Chromium新页200，核对tel/年龄/院址/2024来源/院区确认提示及首页链接。无电话/注册/预约。

### v50本地维护工具简化
新建ignored source-review-v50.json，164项全pending（仅新回执初始状态，不否定历史核查）。实际CLI验证结构一致、0完成、0秒。新增--source-groups按exact URL分组，当前164目标/68URL，保留每个targetId，不自动判真；--validate-review ... --summary保留errors/counts/actions/工时和失败退出码，避免完整836行结果反复输出。node tests/source-review-workflow.mjs退出0：目标无丢失/重复/错源、summary与详细计数一致、缺项仍exit1、源文件不改/回执拒绝覆盖。仅本地工具/文档修改，不需要网站运行时发布，未联网外联或更新checked。

### 一项真实来源复核回执（非fixture）
2026-11-19T21:58:26Z开始，正常HTTPS重新下载重庆卫健委双语公告，读取中英介绍、2024-11-14发布/成文日期及第1院行，21:58:59Z完成内容比对。cqmu-jinshan/contact与有限网页声明匹配；未核实金山专线、号码权属/接通/语言实际响应。证据HTML SHA256 20cba83e2aec64cf437da8f2eb3f82befa6929a201a8b99b4c709d0ed8c7bb64，ignored .local-demo/evidence/chongqing-bilingual-contact-review.html。新回执source-review-v50-contact-completed.json保留原baseline，实际CLI summary valid=true、matches_claim1/pending163、33秒。33秒仅这次复核区间，不含前期研究及回执录入，不推算全站维护总工时。校验仍要求编辑复审，app.js哈希前后相同；未自动改日期/发布/拨号。与先前合成fixture测试分开记录。

### v51上海和睦家牙科来源重读
完整读取psh.ufh.com.cn/en/dental及上海官方主页，后者PRICING明确链接前者，不从psh域名猜浦东院区。价目页成人洁牙680–1155/儿童435，涂氟成人235/儿童225，X光200–900，参考均价/不含折扣/不是总方案声明仍在；不以页脚2014版权当发布日期。清除旧失败记录，成人原项更新并新增4独立项，出版/执行日未知、院区现价须确认。内容审计失败规则改独立fixture，DOM日期检查取当前来源日期，不强迫旧状态。完整npm test退出0（含上轮维护工具）。commit755a2d09503463121859f7991852e1257a33cfeb，deployment appgdep_6aff722b04d481918e156b43d64aeedf succeeded，env revision0。线上Chromium上海和睦家200，核对儿童435/涂氟225/X光200–900、旧失败消失、院区/执行日未知说明。无诊疗/预约/支付。

### 离线复核回执随资料更新迁移
实际旧v50已复核回执对v51校验失败：shufh main/fee0变化、fee1–4新增。新增rebaseWorksheet及CLI --rebase-review，要求旧回执内部指纹/复核时间/证据字段有效；按targetId+source+claim+SHA完全相同才复制review。原generatedAtUTC与review时间不变，新增迁移时间/父回执指纹；变化/新增pending、删除计数、输出wx拒绝覆盖，不改源资料。单元覆盖变化重置/新增/删除/篡改拒绝/未来拒绝/不变时间保留，CLI覆盖原文不动与拒绝覆盖。实际迁移v50到v51得到168项、167pending/1matches_claim，162未变目标含原pending，2reset、4added；重庆contact整项与原始回执完全相等，保留33秒，不声称新增复核。node tests/source-review-workflow.mjs通过。仅本地工具，线上v51业务不变。

### v52南京鼓楼一般预约起点
官网带id=1科室页实际200（无参数路径500不能推断全站失效），原始一般预约页yygh/yygh.aspx完整读取：护照号实名/有效身份凭证、微信小程序/电话/现场路线。新增njgulou仅一般预约及风湿科资料，contact为总机02583106666，非未核实国际专线68182820；国际部公告微信仍验证限制，不填媒体价格或当前国际科室/院区。npm test退出0（含回执迁移专项）。commit17e11f1e845c870f4d10e490cbbbc3a1a054b185，deployment appgdep_6aff7392d224819188f075df171be7a9 succeeded，env revision0。线上Chromium新详情200、护照/总机/国际路径待确认/无报价及首页链接验证。无注册/预约/外联。

### v53费用分类概览
卡片保留原参考价/费用存在提示，新增各kind计数，不合计价格，不混押金、床位与inpatient_care；未记录费用的不显示伪0元。新增文字14px及换行。npm test退出0。本地400px选择深圳+床位仅港大，4门诊/13床位/3住院服务，文档385无溢出。commit193f73a01f446bf7ef8763a1b898f3298b6d11b6，deployment appgdep_6aff758c62cc81918425ba8db36df40c succeeded，env revision0。线上实际加载8张费用概览、港大分类及押金预付款标签；4183本轮预览已停。未改资料价格/checked/收费开关。

### 榜单来源权利声明与影响盘点
实际读取官方首页及homePage.aspx，明确版权声明。源码实计14院15条Fudan specialties，天坛main亦引用；尚无项目授权记录。已准备本地外链替代文案预览，不改运行时代码/数据、不部署，不以网站声明自行作法律结论。等待用户的重要产品语义/授权决定；核实新版本时未继续复制榜单。

### v53托管数据库存在性只读验证
通过Sites read_database_overview(project_id原项目,binding_name=DB)实际返回bindings=[DB]、tables=[deleted_test_requests,demo_orders]，projection未截断/未省略。只证明当前绑定和这两张表存在，不证明列结构、账号隔离、事务、写入/重启恢复或交付。未读任何订单行、未执行SQL/迁移。概览未见information_access_events，不据本地SQL文件宣称线上七天权限已配置。Worker现有未登录401、无DB503和查询异常通用503处理已检查，未发现必须修改的异常泄露；不为修改而加诊断端点。真实浏览器重查两个GET仍401/no-store，未创建订单。当前阻碍是受控窗口登录，需用户本人完成；未伪造header或读浏览器凭据。

### 托管列名补证与既有测试记录边界
Sites read_database_table_rows以overview返回的精确DB/表名只读请求；limit0未成功，使用最小limit1页。仅输出/保留columns与model_projection，不显示或保存单元格。demo_orders列为id,owner,hospital,payment,service,revision,created,archived,request_key,snapshot（10列），deleted_test_requests为fingerprint,deleted_at,expires_at（3列），与源码迁移列名一致。两结果无截断/省略，next_offset=null，未继续分页。订单表返回1条既有测试行，删除回执0条；这不是本轮写入，未判明owner/创建者/业务结果。旧“线上尚无测试订单”全局表述证据不足，改为“本轮未创建、真实会话路径未验证”。列名不证明类型/约束/唯一索引、业务正确或收付款；没有执行任何写入/迁移。

### 金山院区收费公示入口补充（本地，未发布）
官方价格公示页 https://www.fahcqmu.cn/js/hzfw/jggs.htm 的附件经正常SSL下载，PDF共1977页。实际视觉核对首页标题“截止2026.10.15”和“价格仅供参考，以实时价格为准”；仅核对首页及所选上下文，没有逐页人工阅读。截止日期不是发布日期或生效日期，未证明国际部适用；未新增任何金额或feeItems。extraSource改为该价格公示入口，政府双语热线来源仍保留于contactInfo。最新npm test实际退出0（/tmp/careatlas-final-tariff-tests.log），属于本地自动回归，不证明线上预约、支付或医院接通。生成产物随构建更新；尚未发布此项修改，线上仍为v53。

### 当前来源维护队列同步（离线）
用已保留的v51回执对当前28院源码执行rebase，输出.local-demo/source-review-v53-tariff-rebased.json（非发布资料）。实际结果：166条保留原状态，2条修改后重置、4条新增，共172条；171待核对、1条历史matches_claim，保留原33秒而不伪造本次核实时长。validate --summary返回valid=true仅证明一致性，不证明来源当前真实。review-sources新增--help/-h支持及未知选项错误，避免将--help当文件读取；未改变核实或日期规则。

### 金山院区联系电话与流程源补证
正常SSL curl读取官方预约页及门诊流程页；页脚确有工作日8:00–17:00的023-88955500与非工作时间023-88955777，预约指引新增这两条带范围的院区号码，不称国际部/急救专线，不称拨打成功。视觉读取门诊流程图，仅证明图示存在；未据其推定护照/海外手机号可注册。npm test最新退出0，日志/tmp/careatlas-jinshan-campus-tests.log。受控浏览器tab-list仍显示OpenAI登录页及Search Console介绍页，尚不能做已登录订单验证。

### v54已部署与线上验证
原项目commit c0bf28298d468960665ae21e0788bfd16efc88c4，saved version appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_941a9f3d0ef08191a1b43a6a7eb6f2ba，deployment appgdep_6aff79c36a048191962b0a5205362176 succeeded，env revision0，保持public。真实Chromium加载/hospitals/cqmu-jinshan：院区两个电话、1977页全院参考价范围说明、公示链接、原政府双语热线来源均存在；400px视口文档385无横向溢出。仅证明页面实际显示，不证明拨号、医院接诊、实时费用或预约成功。维护回执再同步为.local-demo/source-review-v54-rebased.json，预约文字改动1条reset，172条合计171pending/1历史match，valid=true，核实日期未自动变更。

### v54全站浏览器抓取与元数据修复
当前公开搜索两条域名/站内查询均未返回结果，仅证明该查询工具本次无结果，不代表Google索引全局结论。普通curl读取/sitemap.xml得到Cloudflare Attention Required 403；未伪造爬虫、修改访问权限或绕过验证。现有未登录Chromium同路径200，实际逐一fetch站点地图34页均200，34个不同title；methodology.html有两个相同canonical。证据.local-demo/evidence/public-crawl-v54.json。核查源码亦发现重复description，删除各一；新增全站每页单一self-canonical/description/h1与唯一title检查，实际暴露preparation/hainan缺description，补齐后npm test退出0，日志/tmp/careatlas-seo-metadata-tests.log。测试证明本地Worker文档，不证明Google收录/真实爬虫可达。

### v55搜索入口修复部署与全站检查
commit08c7d1247056631ee7eeb46339cffea723bf5935，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_e9bd69eb2fc48191a47bfad9b5d49b8b，deployment appgdep_6aff7a96c8ec819191b4a496ddba5d84 succeeded，env revision0，原项目public不变。发布后普通未登录Chromium逐页读取sitemap34页，34个200、唯一标题，各单一self-canonical/description/h1，无noindex；证据.local-demo/evidence/public-crawl-v55.json。没有扩大成Google收录或爬虫可达结论；本轮curl Cloudflare403仍为独立未解决现象。未改医院证据日期、真实付款或访问门禁。

### 南通大学附属医院来源补充（待部署）
新增nantong-ahnmc，第29院/第11城。实际正常SSL读取官方2026-09-21国际医疗试点公告shownews.asp?id=21859（GB18030正确解码）、jyzn1.asp一般预约/页脚、ksebyhk.asp普通ENT科室。东西院一站式门诊咨询59985006/85052213、地址与普通微信/PC预约入口按用途区分。不能把普通科室或30天预约窗口解释为国际部30余开诊专科；未获完整国际科室表、国际直接电话/地点/护照注册/海外SMS/现价，均保留待确认。未采用搜索摘要中的旧400电话，也未发布普通病历本1元为医疗费。无Fudan新数据、无feeItems。完整npm test退出0（/tmp/careatlas-nantong-tests.log）；更新目录数量测试时误改华西区号的测试断言被回归发现，已恢复原28并重跑通过；正式医院号码未被改动。维护回执同步.local-demo/source-review-v56-rebased.json，新增4项均pending，共176项175pending/1历史match，未自动提升为核实完成。

### v56部署与实际浏览器验收
commit eb8a197c2c2bb19fb3c9a56cbfe5d9731eb23456，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_4118c52aacc48191b85296670adb14f7，deployment appgdep_6aff7b8a43f48191b783f39bc4f9e6ef succeeded，env revision0/public保持。线上Chromium400px：目录29院11城，真实选择Nantong得到1条卡片；新详情页两个正确tel链接、未知报价/国际科室表边界和自canonical均存在，文档宽385无横向溢出。未实际拨号/注册/挂号。新增医院页元数据已通过本地全sitemap测试；线上完整35页重抓本轮未跑，不将v55旧34页回执称最新全量结果。

### 南通影像单价证据补充（待部署）
正常SSL下载官方jyzn2-3.asp，正确GB18030解析HTML表格，逐行核对6个编码/名称/单位/金额：012301020010000 CT平扫190、012301020020000 CT增强255、012301030010000 MR平扫440、012301030020000 MR增强495、012303030010000 PET/CT局部2455、012303030020000 PET/CT躯干4000，均元/部位。仅选定6行，未人工逐项核全表；未推断任何项目实际可预约或应检查。全院价目非国际报价、非检查总账，药品/造影及加收范围需确认，published/effective均null。官方预交金页jyzn2-4.asp为2025-05-19院内规则，多退少补且按病种/患者类型；本轮未解析附件、未录入押金金额或当治疗总价。原HTML SHA256 af29306badff1be21b38ce659fbf46efbcf3d94bdca364a87305a1a6aac69af3，存ignored本地evidence。npm test退出0，/tmp/careatlas-nantong-imaging-tests.log。维护回执v57新增6、主记录改动reset1，其余保留；182项181pending/1历史match，不伪造新核实时长。

### v57部署及真实页面核对
commit0ea185817060f714a41bbbb4773e8e97e416c7f2，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_9341732647b48191941fdff506851ecb，deployment appgdep_6aff7c658d2c81918d97513132530caa succeeded，env revision0/public保持。真实Chromium重载南通详情页后6条编码费用存在，190/region及4000/region、非国际报价/非完整检查账、生效日期未确立、2条tel均保留。400px文档385无横向溢出；无医院检查预约/电话/真实账单或支付测试。现9院58条selected费用证据，仍不是实时全量价格库。

### 单方面免签查询补充（待部署）
实际读取NIA英文50国名单（2026-02-17）与MFA领事FAQ当前中英内容，另核对驻希腊/瑞士使馆更新FAQ及旧驻英FAQ差异：旧俄罗斯2026-09-14已被当前MFA及较新FAQ列明2027-12-31替代。仅采用当前MFA期限，文莱未设固定截止、其余48国2026-12-31；FAQ无已确定发布时间故null，不用URL年份代替。journey.js增加独立50国名单及China入境日期比较，不改变原57国过境/65口岸查询；other country不推导必须签证、其他证件不套普通护照、非法/历史日期不判当前适用。就医和陪护目的仍须负责机关确认，绝不建议伪装旅游目的。新增2条独立来源及7日复核metadata，总17指南。新增unilateral测试覆盖截止日含当天/次日、2027俄/文莱、非法日期、空选/不在名单/其他证件及不得批准就医入境。npm test退出0（/tmp/careatlas-unilateral-final-tests.log）。本地真实Chromium1200px实际填写Canada/2027-01-01=>超期限，改Russia清旧结果并重查=>未超，均保留医疗目的未确认；400px文档385/form346.5无横溢出，两个官方来源链接存在。未上传旅行信息/身份、未申请签证或入境。来源回执v58新增2pending，184项183pending/1历史match；此一致性记录不代替来源事实核对。

### v58部署与线上单方面免签路径
commitbab96bd013e109b3bfcea7f91688622cf5291ea7，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_41c5fbd1cabc8191b14dd77c636aac35，deployment appgdep_6aff7dadda748191bf094b6e2ff1ad98 succeeded，env revision0/public保持。实际Chromium进入线上/journey.html#unilateral，50国+空选+other共52选项，填写Canada/2027-01-01后显示超出已核实期限及医疗/陪护未确认。400px文档385无横溢出，原57国过境表未改变。仅验证公开查询交互，无入境资格批准/出行提交。4184本轮本地预览进程SIGINT已退出130，未保留额外服务。

### 西安高新医院来源补充（待部署）
新增xian-gaoxin，第30院/第12城。实际读取官网single-150.aspx心内一科介绍（未标日期，含国际专家诊室、门诊88330239及国际门诊88330088/普通门诊88335088）、single-41.aspx联系/团结南路16号、官网实际链接的wechat.imc-xa.cn/gxhtml/预约平台。Web提取平台timeout后普通SSL curl成功6095字节，确有西安高新医院平台名及一般预约须知，不等于完成注册。官网2012-01-13国际部介绍虽列19专科/时段，但未当作2026完整开诊表。高校汇总将88330088归为西交一附院，官网归为高新；不采用高校汇总号码归属或二手JCI/最强英语/价格断言。无排名或新费用，心内科分类仅指官方科室介绍，不是强弱排名。号码用途区分且均未拨打，护照/海外SMS/语言/当前号源未知；不把整个imc-xa.cn共享域认为同一医院。npm test退出0（/tmp/careatlas-xian-tests.log）；精确更新数量断言并保留既有28区号。维护v59回执188项187pending/1历史match，新4项均pending，未假造人工核实完成。

### v59部署与线上西安路径
commit eccf0a7268a3a647e5f862565902524afd5e7652，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_eded39ddaa3481918f32a9236511df4d，deployment appgdep_6aff7edba8cc8191a0a1d77b2c17a718 succeeded，env revision0/public保持。真实Chromium400px实际选择Xi’an城市=>1条高新卡片；详情三个正确tel、官网所链预约入口、现价未知及当前国际号源未确认说明均存在。文档宽385无横溢出。未拨打/注册/挂号或作出医院承诺。本轮未重新全站抓取，不将旧34页记录充作当前36页验收。

### 行政草稿补齐陪护与回国复查（待部署）
原6个问题ID及文字保持，新增companion/followup/accessibility（监护陪护住宿/收费、跨境随访渠道与费用及交接、行动/语言协助收费）。buildLiaisonDraft复用既有contactText/bookingText导出独立联系来源/核对日期和预约范围，不加入患者自由文本或诊断，不自动外发，不复制榜单。原商品弹窗“七天控制未实现”改成准确的未启用付费访问/托管购买与账号权限未验证，保留not for sale。npm test退出0（/tmp/careatlas-followup-tests.log），新草稿断言核对3项pending/完整官方电话及来源/预约入口/UNSENT与无病历提示。真实运行本地operator create产出.local-demo/followup-intake-v60.json，模式SYNTHETIC_LOCAL_REVIEW，3项pending；不是真实订单/人工答复/交付，未改旧问题契约或医院资料日期。

### v60部署与真实草稿文件下载
commit9f17c42ab79c858b61fe5a4acd23257953d04f0b，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_ccd38774f4388191bda7f9eafd9ccf07，deployment appgdep_6aff7ff24b688191ad445d70d59677e5 succeeded，env revision0/public保持。线上Chromium400px通过实际按钮选西安高新、勾陪护/回国随访/协助3项、Review预览、Download实际产出.playwright-cli/hospital-liaison-request-1.txt，读取文件核实UNSENT、3pending、88330088、独立联系来源、预约入口、跨境费用/交接、No hospital contacted及不添加病历提示均保留。文档385/dialog346.5无横溢出。仅证明未发送草稿路径，非真实订单/付费/医院联系/交付；无新增私人资料或外部发送。

### v60整体审计与当前覆盖统计纠正
运行源码VM统计：30院12城、30 contactInfo、22 bookingInfo、5 insuranceInfo、9院58 feeItems、17 guides、14院15 specialties。此前23预约指引为误计，README及当前上线说明修正为22；不改历史来源日期或网站资料。原35项表由旧v47更新为v60，逐项保留PARTIAL/NOT_PROVEN，加入榜单权利决定及当前单免/影像/随访路径证据。浏览器本次真实逐页fetch sitemap36页，36个200/唯一title，单canonical/description/h1且无noindex，证据.local-demo/evidence/public-crawl-v60.json。API demo/orders及access/information均401/no-store，未写订单；管理会话仍停登录入口，不把已有托管表/测试行当作业务通过。README补可操作公开预览验收步骤，区分实际回执与待验证行为。仅文档修改，本轮不发布新版。

### 中文/组合检索修复（待部署）
BEFORE直接执行现有matchesHospital：上海4（实际Shanghai8），儿科1（Pediatrics5），耳鼻喉1（ENT3），ENT24（误匹配patient/center），Shanghai ENT0，上海 儿科0。根因是仅拼接部分原字段并用整串includes，没有中文城市/分类别名及英文词起始边界。新增12城/13个既有专科标签的检索词，不增加医院服务事实、不做症状到科室诊断；空格分词AND匹配、英文按词起始前缀、NFKC及弯引号归一。中文上海8、儿科5、ENT/耳鼻喉各3、Shanghai ENT1、上海 儿科2、Xi’an1，保持城市/专科筛选交集及reset。占位提示组合检索方式。npm test退出0（/tmp/careatlas-search-final-tests.log），新增实际逻辑/DOM回归涵盖全角ENT、排除patient误中、未知组合、过滤及重置。来源记录未变，v59核实回执仍valid；不刷新核实日期。

### v61部署与真实中英文搜索验收
commit4aef308a9275a611b3995d28e295c7729d4a11a3，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_e3fb6eb343f48191a4991fdfac31e6f6，deployment appgdep_6aff82ac8c588191af1a316a04690c59 succeeded，env revision0/public保持。线上实际Chromium用搜索框输入上海=>8、儿科=>5、耳鼻喉=>3、ENT=>3、Shanghai ENT=>1、上海 儿科=>2、Xi’an=>1；儿科+Beijing交集1，Reset返回30。400px文档385无横溢出，证据.local-demo/evidence/search-browser-v61.json。桌面1200px重查上海 儿科=>2，文档1185，无横溢出。此为真实公开检索交互，非医疗分诊/接诊或质量证明；未改任何医院来源/价格/核实日期，未绕过登录、联系医院或开启收费。

### 托管登录替代入口排查及完整路径阻断
本轮只读AppleScript枚举Google Chrome中匹配Search Console/本站的标签，不读取其他标签内容或Cookie/密码；匹配窗口仍是现有受控窗口，Search Console只有介绍页，未找到可沿用管理会话。9222无监听；工具目录亦无Search Console管理API。受控浏览器重新GET demo/orders与access/information均401/no-store，未尝试任何写入、伪造身份、读取Cookie或改变权限。重新从原站/signin-with-chatgpt?return_to=%2Fdemo.html导航至官方auth.openai.com/log-in，最新快照page-2026-11-19T23-17-57-946Z.yml，待用户本人登录。会话阻断在v60整体审计、v61执行期间及本轮持续存在；真实订单/权限/支付验收不能由继续增加公开记录替代。Dodo对外准入询问与榜单处理选择仍待原先请求的答复，未默认授权。网站保持v61，本轮无发布/生产数据或凭据变更；公开信息仍PARTIAL，完整用户路径处于等待必要登录/决策的阻断状态。

### 用户批准榜单外链替代：变更与本地证据
用户明确无授权并选择官方外链。先将既有dirty文档diff及变更前30院运行数据备份到ignored .local-demo/backups/ranking-link-20261120，不覆盖旧成果。物理移除public/app.js中的14院15条名次数据及所有rank-only科室映射，保留医院中文名称；天坛主来源改用已核对的普通预约指南，采用该指南原核对日期，不伪造新核查。Sysucc/EENT/ZOC/深圳三院分类用其独立官方服务来源，其他既有独立分类保留；无法由独立来源支持的榜单分类撤下。首页、详情、对比、研究表和测试样本改官方首页外链，不自动抓取榜单。旧订单报告生成不再读取specialties，旧天坛榜单主来源输出改外链说明；原数据库/本地快照/旧下载不写改、不回收。新增构建门禁拒绝specialties/rank，完整npm test退出0（/tmp/careatlas-rank-removal-final-tests.log），新增测试扫描公开脚本/manifest/30院页以及旧快照新报告无名次。独立对照备份：30院名称、城市、价格、feeItems、contactInfo、bookingInfo、insuranceInfo全部相同。来源维护回执rebase移除15项、重置天坛main1项，其余172保留，共173项172pending/1历史match；旧回执只在ignored本地保存。仅此项授权落实，支付/登录/Google收录仍未打通。

### v62上线去名次与对比外链补充
原项目commit908aaf858c70e8363aca4262988565274f3b316f，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_eea2b4f5f3c48191a767950e1892ee37，deployment appgdep_6aff8d0443f481919ebcf835090c2b60 succeeded/env0/public保持。当前浏览器只剩空标签，未恢复旧认证；正常导航原站后逐一读取app.js、source-manifest和sitemap36页共38响应，全部200，无reputation#、specialty reputation、news2023-1、rank字段，证据.local-demo/evidence/ranking-link-v62.json。9个独立服务分类存在。发现对比区标题仍写历史背景且外链仅文本，补成当前服务类别/外链标题及可点击官方地址；npm test再次退出0（/tmp/careatlas-ranking-link-comparison-tests.log），待后续部署和实际下载验证。

### v63最终部署及真实外链/文件验证
commit452a857d430d3eac2eeb207b73a5dd85f2ff6afc，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_55557e6851148191a762b5c6c4d45dcf，deployment appgdep_6aff8f61a214819197818ed5f9424f9e succeeded，env0/public保持。首次包装凭证过期失败，HEAD未变，更新同项目短期凭证后完成，未泄露或文件保存凭证。最终线上普通Chromium再扫描app.js、manifest及sitemap36页共38响应，全部200无旧名次/榜单专属URL/数值rank字段，证据.local-demo/evidence/ranking-link-v63.json。实际打开原有2院收藏对比，2条可点击官方查询链接，无名次；点击下载实际得到.playwright-cli/china-medical-research-worksheet-2.txt，读取确认官方首页外链、复旦儿科/眼耳鼻喉两个医院名称及其官方邮箱保留，无排名数据。400px文档385、dialog client/scroll均330，无横溢出。本地旧快照新报告省略名次通过回归；真实登录账号交付未测试，不写改生产快照。此项用户决定已完成，登录业务/支付准入/Google实际收录仍未证明。

### 轻量信息沟通方向：实际覆盖及信息前置（待部署）
用户明确以门诊/科室/预约/外国人材料/联系的轻量沟通为重点。本次源码实计30院12城，30附来源联系且有可点电话/邮箱，22 bookingInfo全部retrieved；8院无独立bookingInfo并不等于没有医院预约。9院58费用、9类独立服务类别；官方阅读不等于电话、外籍注册或现价验证。仅阅读大厂公开一手说明：JD开发者JoyDoctor商店 https://apps.apple.com/ae/app/joydoctor/id6798319788 ，蚂蚁 https://www.antgroup.com/en/news-media/press-releases/1751436000000 ，腾讯健康 https://healthcare.tencent.com/production/14 。借鉴入口/资料组织/下一步属于产品取舍，未安装登录完整实测竞品，未接其API或复制医疗AI/上传流程。医院页新增practical-info前置独立联系（号码用途/来源/原核对日）、预约/费用锚点，院区时段说明与外籍护照/儿童监护/手机SMS/语言材料问题可展开，明确只是确认问题而非统一材料要求。目录卡片直达该区。仅显示原有信息，不变医院记录、核实日期/访问权限/收款/外联。npm test退出0（/tmp/careatlas-lightweight-final-tests.log），30院渲染、来源/未知项/外籍问题语义、既有排名移除/价格/本地订单回归通过。

### v64轻量资料入口部署与实测
commit092d3acd08efd85e528cbe79e52f78ea0d58430d，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_7a2e8aca976c81918000dca36c54a73e，deployment appgdep_6aff9920ea008191b62a52ac7ac1009b succeeded/env0/public不变。真实Chromium从目录搜索“复旦大学附属儿科医院”得到1条，再点击Contact & visit preparation进入/hospitals/chfu#practical-info，3条官方邮件链接可见。展开外籍问题清单，400px文档385/practical346.5，1200px文档1185/practical781.5，无横溢出；文字明确问题清单非每院已确认材料要求。Huashan页实际显示预约渠道未独立记录，同时保留可点联系电话及材料问题入口。未点击拨号/发送邮件，未注册医院/支付/提交真实请求。本轮公开搜索site域名仍无结果，不升级为Google索引结论。当前可交付公开信息查询体验，收费/真实人工收件回复、外籍真实挂号、Google可见性与持续运营仍未完成。

## 2026-11-20 当前状态复查

- 本地npm test执行至最后ranking-policy检查，所有套件通过；日志/tmp/careatlas-recheck-tests.log。范围仍为单元、DOM模拟、本地Worker和临时SQLite，不含平台沙箱或真实付款。测试生成的时间戳已恢复为检查前值；未改运行代码或部署。
- 复用careatlas-access实际Chromium：导航首页正常；页面上下文fetch首页、sitemap.xml、robots.txt、access.html均200，订单和七天权限接口401。page.request直接请求403，与实际页面访问结果不同，不能推定普通用户或爬虫不可达。
- /privacy.html、/terms.html为404；现有methodology页面含来源/隐私说明，不等于完整付费条款、退款政策及售后责任齐备。
- site:域名检索未返回结果，实际Google收录仍NOT_PROVEN，未请求重新提交或修改权限。
- Dodo已回复但为AI客服，未获业务批准；详见PAYMENTS.md。GitHub私有备份仍按四项验收完成后执行，未上传。

## 2026-11-20 晚：商业预览及真实登录增量

- 用户批准仅预览/测试的USD5、168小时、无自动续费、退款审核原因及中国工作日2天首次回复目标；本人负责人工复核，既有Gmail可公开为客服。content/service-offer.json为配置源。新增5个服务/政策页面，销售关闭；经营者披露、专业审查、假日值守和实际客服收件/回复未完成。
- 最新npm test全部退出0，含service-pages及commerce-journey，日志/tmp/careatlas-commerce-preview-tests.log；后者串联临时SQLite、标准化合成付款、实际Worker受控资料出口、重复授权、168小时期限、账号隔离、重开库、退款状态与到期。没有Dodo网络调用、签名回调、真实资金或人工交付。
- 实际Chromium本地400/1200px：5个政策页200，无横向溢出；客服邮箱为用户已批准地址，无表单或自动发送。最终实例检查25条预约覆盖、测试页30个目录选项及复旦儿科名称正确。
- 逐条读取北大人民国际患者FAQ、前海泰康服务流程、上海市儿童医院预约指南后，新增独立bookingInfo，25条。只更新这些预约记录日期，未刷新其他联系方式或历史价格。其余5院仍无独立预约记录。无电话、注册或预约行为。
- 用户在受控窗口实际登录后，线上GET /api/demo/orders返回200。新建独有合成订单87dab11d-5ee5-43c0-8ef5-1596c626830b（request f132db5d-738c-449e-9143-8e0f2d092c48），201；重复创建200且同ID；模拟付款200，旧revision更新409，准备样例200。点击Receive test sample实际下载并读取.playwright-cli/TEST-ONLY-medical-information-sample.txt，开头明确TEST SAMPLE、非付费研究。模拟退款200，重新下载409；刷新后退款状态保留，最终可恢复归档revision5。原有订单未改。此证据仅为托管旧30天TEST ONLY流程，不能升级成七天收费、Dodo沙箱、真实退款或真实医院回复。线上新增1条归档测试记录，未删除。
- Google官方Search Console实际首页URL检查显示“网址已收录到Google”“网页已编入索引”；上次抓取2026-11-17 16:42:01、Googlebot智能手机版、抓取成功且允许索引，Google选择规范网址为所检查首页。概述聚合仍0并非首页URL实时状态；保存output/playwright/google-indexed-20261120.png及快照page-2026-11-20T12-54-43-339Z.yml。特定关键词可见、其他医院页收录及Bing仍未证明。
- 重新提交现有/sitemap.xml一次，Google提示“已成功提交站点地图”；表格提交日11月20日、读取仍11月19日、发现24。未冒称新36页全部被发现；未重复请求首页索引。

### v65 已保存发布及线上复查

源提交6b15e2402b0e84373dc9d97e9ae72a52ba78d64b，保存版本65，部署appgdep_6b0044cd587881919a2579479c19bd2d返回succeeded，env_set_revision=0；原项目/public权限不变，未启用付款、七天门禁或迁移生产库。实际匿名Chromium在400/1200px逐页访问offer/terms/privacy/refunds/support，10次均200、无横向溢出、SALES CLOSED、无表单/支付按钮；线上demo下拉30项且含复旦儿科。服务页面是预览条款，不代表平台准入或法律审查通过。Dodo后台跳至login/verify设备通行密钥验证，尚未取得后台商户状态；已请用户自行完成，未读取验证码或修改验证方式。

## 2026-11-20 Dodo回调核验准备（非平台沙箱）

上轮为实际进展，本轮继续补齐worker/dodo-provider.mjs；node tests/dodo-provider.mjs及npm test退出0，完整日志/tmp/careatlas-dodo-protocol-tests.log，持久副本.local-demo/evidence/dodo-protocol-tests-20261120.log。测试使用合成签名密钥及注入HTTP替身，没有网络调用，覆盖正文篡改/过期签名/多签名、测试开关、品牌/商品/账号/金额/税额/订阅异常、API失败、原始成功时间、不齐状态及退款/争议。测试断言该模块不在生成Worker中。线上仍v65，没有部署新付款路由；Dodo后台仍要求用户设备验证。

## 2026-11-20 Dodo登录后复核与专用订单原型

Dodo后台/home、/verification、/products实际读取：商户验证基础信息和产品信息表单未完成。测试模式明确横幅后只见原视频商品。本站TEST商品已填写并保存浏览器草稿，重开添加页名称和USD5保留，列表未新增商品；无新密钥、回调或付款。快照page-2026-11-20T13-23-42-334Z.yml。

node tests/information-orders.mjs退出0，临时磁盘SQLite验证重试ID稳定、跨账号隔离、并发占用仅一方成功、收银台绑定不可改、超时进入needs_review且不能盲重试、重新开库状态保留、原demo_orders夹具未改变。仅原型，未应用托管库，无API请求。完整回归见本轮后续日志。

### 独立沙箱配置与实际API增量

- 新TEST商品创建成功，原视频商品保留。专用最小权限测试API密钥已安全保存，未显示密钥。GET测试商品200，商品价格500分USD、非订阅及不含税等字段与草稿一致。Sites环境修订2已保存、尚未部署应用、TEST_ENABLED=false。
- 真实Dodo test API收银台创建成功，session cks_0NsMR6dC2ThgKJ19Qwn1q；receipt .local-demo/evidence/dodo-actual-checkout-20261120.json。仅创建会话，没有支付或退款；订单留在独立本地SQLite，未迁移托管库。
- 源码/public/dist及本任务浏览器/本地证据目录的真实格式dodo_test凭据扫描未发现匹配（只输出文件名，未输出值）。回调签名密钥尚未创建。
- 新dodo-checkout模块本地测试通过，HTTP替身验证商品/品牌/税前价、并发只创建一个会话、重试复用、网络结果不明不盲重建、目录价格变更和live模式拒绝。

## 2026-11-20 沙箱HTTP与权限命名空间回归

最新npm test退出0，完整日志/tmp/careatlas-sandbox-http-tests.log，副本.local-demo/evidence/sandbox-http-tests-20261120.log。新增HTTP工厂在真实临时SQLite上验证：禁用/匿名/账号/Origin/内容字段/体积限制、并发checkout、原文HMAC校验后经HTTP替身重读付款、独立168小时授权和到期边界、重复回调、数据库重开、pending/refunded撤权和旧成功事件不复活；默认正式权限表保持原夹具。付款ID绑定另测同单重试、不同付款替换拒绝、同付款跨单唯一约束和重开库。HTTP替身不是Dodo沙箱付款；主handler未挂入新工厂，也没有托管迁移或实际回调。

## v68候选：已授权追加迁移与关闭态界面

npm test全部退出0，日志/tmp/careatlas-sandbox-deploy-tests.log；覆盖生成迁移保留旧行/旧表定义、整个Worker默认关闭测试API、旧查询/模拟订单/下载回归。锁定dev依赖此前未安装，使用Sites installer安装package-lock已有版本，未改依赖声明/lock；安装器提示4个moderate开发依赖告警，未自动强制升级，不作为生产安全审计结论。

本地实际Chromium/payment-test.html在400/1200px无横向溢出，缺配置503时创建按钮禁用、不确认付款；登录链接指向Sites官方顶层流程。尚未测试实际托管新接口或真实Dodo付款。迁移前旧API读取200、2条记录，稳定字段SHA256为97a159d84138072a3f02f63e40b690b56b895aefd4012ad2e0aafaeece1e0281。数据库表名已通过原生只读overview核对。

## 2026-11-20 托管迁移与付款运行时复核

- v68 已部署，DB 现有两张旧表及 information_test_checkout_orders / information_test_access_events。迁移前后登录账号旧订单两行的稳定字段摘要一致：97a159d84138072a3f02f63e40b690b56b895aefd4012ad2e0aafaeece1e0281。未删除、覆盖旧订单。
- v68 环境修订3仅打开指定账号的 TEST 接口。新 CareAtlas TEST 回调 ep_3MNJT6NDC8dW906fckwVHZ3hVit 已启用，DUO 原商品、密钥及两条回调未修改。密钥仅安全运行时配置。
- 实际托管创建测试订单 2ce16451-175e-47d0-ad78-101dbe7a879c 返回503，订单 needs_review、无付款绑定、无权限。v69 新增只读 catalog-check 及枚举化服务端诊断；真实日志显示 catalog_read / transport。
- 已定位运行时不兼容：Cloudflare Workers 不支持 redirect:error，请求构造时即 TypeError；此前 Node HTTP替身通过未覆盖此差异。官方说明 https://developers.cloudflare.com/workers/runtime-apis/request/ 。修正商品/付款读取及收银台创建为 manual 并拒绝所有非2xx，避免授权头重定向外传。新302回归只验证不跟随外部地址。
- 修复后的托管商品读取、Dodo TEST付款回调、七天权限与退款撤权仍须实测；不能把已有临时SQLite/HMAC夹具称为平台支付完成。失败订单保留供复核，不以盲重试制造第二笔不明订单。

## v70 平台TEST付款与退款实测（2026-11-20）

- 修复后托管 catalog-check 200。失败前的订单2ce16451-175e-47d0-ad78-101dbe7a879c保留needs_review；经代码及Workers官方文档复核，redirect:error在目录读取发送前抛错，未创建provider会话。因此由操作员启动新的独立合成测试，未重置未知订单。
- 拒付订单14d2ab4d-5bee-424b-8b74-f5570ab20497、checkout cks_0NsMcSH0C0d308oqRp0Gc、payment pay_0NsMcxqbrnu2kYx2vSxIE：官方拒付测试卡4000000000000002，Dodo failed，payment.failed投递200，权限403，无付款绑定。失败会话再次打开仍跳转失败页，未可复用。
- 成功订单a98f911f-ae6e-4b84-b694-7c2acb1f9301、checkout cks_0NsMdqIGy1TVob4kBKDT5、payment pay_0NsMe20ldjFkDnAHRVn3v：官方4242测试卡，Dodo succeeded，payment.succeeded投递200；DB付费事件paid_at=2026-11-20T14:59:35.214Z，权限200、30院、到期2026-11-27T14:59:35.214Z，恰168小时。界面浏览器刷新可恢复付款绑定和服务器状态。
- 操作员从新CareAtlas端点仅重放该成功消息一次，投递200；DB仍一个paid事件，截止时间未变。
- 仅对上述成功TEST付款发起USD5全额测试退款；refund.succeeded投递200，DB新增refunded事件、保留原paid_at，权限403，不返回hospitals。未触碰DUO旧付款。
- 随后重放相同旧成功消息：权限未复活，但回调503，发现按通知ID保存的旧paid与重新读取的refunded冲突。候选修复以SHA256(通知ID+观察状态)保存独立幂等观察，保留旧记录，不更改Schema；新增同ID在退款后重放及再次重放不增行回归。修复后的平台复测尚待部署。
- 使用合成姓名、地址和保留域邮箱careatlas-test@example.com。仅TEST产品/密钥/域名，无真实资金，无医院外联。官方测试凭据来源 https://docs.dodopayments.com/miscellaneous/testing-process 。收银台仍显示DuoStage共享品牌，正式品牌需另行确认。

## v72 最终平台复测（2026-11-20 23:19 CST）

- 线上版本v72 / source ea5bc260af2cd75e0a0460ba64375381e9c66f95 / deployment appgdep_6b0063d585508191a52e1878a92d487f，原public权限保留，环境修订3仅TEST。实际catalog-check返回200及protocolRevision=observations-v1，确认受控浏览器运行新版。
- 退款后原成功消息在15:16 UTC及15:18 UTC各重放一次，Dodo投递列表两次均200。DB保留旧paid/refunded，并新增一个dodo_state_v1_状态观察；再次重放总行数稳定3，无重复膨胀；权限接口403、不返回医院资料。截图证据引用快照page-2026-11-20T15-19-24-246Z.yml（忽略目录）。v71阶段一次151ms的503没有完整原因日志，不能断言也由旧冲突导致；已保留阶段诊断，不用成功覆盖历史失败。
- 真实登录旧/demo/orders仍200，2行，稳定字段SHA256=97a159d84138072a3f02f63e40b690b56b895aefd4012ad2e0aafaeece1e0281，与迁移前相同。没有删除旧数据。
- 最新完整npm test退出0；包含Workers兼容重定向策略、302不跟随、相同通知在退款前后重放及观察幂等回归。日志/tmp/careatlas-webhook-observation-diagnostics-tests.log。测试夹具仍非平台付款；上述平台操作单独记证。
- 本轮结论：测试付款/拒付/168小时权限/重复通知/退款撤权/旧成功不复活链路已平台沙箱验证。完整商业闭环PARTIAL，真实商户审核、结算/正式品牌、人工咨询收件回复、漏通知对账/告警、退款失败补偿及目标用户真实设备验收未完成；不开放真实收费。GitHub私有备份的四项验收门槛尚未全通过。

## 客服邮箱自测（2026-11-20 23:22 CST）

用户明确授权一次合成咨询及同线程回复。连接账号与已公开客服一致，support.html实际返回200、mailto指向q413810884@gmail.com。咨询主题[TEST ONLY] 中国医疗指南咨询验收，测试编号CAREATLAS-SUPPORT-20261120-01；发送ID 1a1f98cd3c5ac120，回复ID 1a1f98d603cea1a7，同线程1a1f98cd3c5ac120。Gmail读取确认两封均有SENT/INBOX标签。合成问题仅含北京儿童医院预约/护照及监护材料/语言/费用来源，回复仅确认收件、列出待核实项，无临床意见、患者资料、真实预约或医院联系。证据只支持同邮箱自发自收及线程回复；不支持海外发件送达、不证明站内提交、不证明运营负责人真实人工履约。未再次向Dodo或其他外部人员发信。

## v73 支付异常只读对账（2026-11-20）

- 已部署source ff4227f1f9e6bdc6ad43ce0d37a6869517fb9677 / deployment appgdep_6b006851e7608191af2f61b8ed0d531a，保留public与TEST环境修订3，无新增Schema/密钥/订单/付款。
- 当前账号每单新增Review provider and saved access。回调与对账共用付款/商品/品牌/owner/checkout/金额校验；对账不写DB、不创建或恢复权限，返回最小状态及处理动作，不返回客户邮箱、地址或原始provider对象。DELIVERY-FLOW.md已有按结果分支的人工操作步骤，仍非自动对账/告警/补偿。
- 最新完整npm test退出0（/tmp/careatlas-payment-review-tests.log）；临时SQLite+HTTP替身覆盖缺成功回调仍拒绝访问、已授权一致、退款失败仍撤权并提示人工解决、退款一致，以及匿名/跨账号/跨Origin/多余字段/错单拒绝。退款失败并未由Dodo平台实际制造，不能标为平台验收。
- 受控登录真实浏览器点击并实际读取既有Dodo TEST付款：成功后已退款订单返回refund_reconciled；拒付订单输入其pay_引用返回payment_not_succeeded；将成功付款引用用于拒付订单被409拒绝且UI清除旧结果；needs_review订单返回checkout_needs_review。前后两张TEST表逐行JSON比较一致，订单3行/事件3行，无写入。
- 浏览器400x880视口无横向溢出（document scrollWidth385，innerWidth400），三个复核按钮可见；已恢复1200x900。返回页实际刷新后，地址栏只保留?returned=1，移除平台附带email/payment_id/status；这些跳转字段不参与授权。HTTP no-referrer已有，无改共享认证。
- 共用校验提取后的平台回归：Dodo于15:37 UTC重放同一旧payment.succeeded，投递200（page-2026-11-20T15-38-31-210Z.yml）；事件表仍3行且逐行与只读复核后相同，权限403/active=false/无医院数据。证明本次校验复用没有让已退款测试订单复活。

## v74候选：三院预约、材料与来源差异（2026-11-20）

- 华山：官网/mzdh/yygh.htm实际读取，补普通门诊官方渠道、实名/确认材料及预约服务免费≠挂号/诊察/治疗免费；旧时段说明不作为现行号源保证，护照/儿童监护/语言/海外短信均待对应渠道确认。国际中心介绍页面虽可由curl读取，但未据其历史介绍编造可用语言或现行费用。
- 中山：从官方主页→/jiuyi/→/guoji及/guoji/channel/5327.html实际获取。新官网明确国际部地址为医学院路123号21号楼6F–12F，与旧政府目录111号10B门不同；已切换当前院方来源并提示确认入口。新增院方预约邮箱customer.service@zs-hospital.sh.cn、国内400电话、周一至周六人工服务时间、护照/既往报告/商保直结卡清单。官网国际首页仅泛称多语种服务，具体语言/翻译费用、海外短信、儿童监护材料未确认。无邮件、电话或预约。
- 深圳三院：患者服务页跟随其JavaScript跳转读取post_699861预约说明、post_696811住院须知，二者注明2021-03-09发布、2026-11-20网页复核；预约页面给出公众号步骤及门诊电话，但不证明2026公告中的国际门诊已开放。住院说明仅证明押金补交/结算流程，无押金数额/治疗总价；国内医保规则不得当成外籍住院材料清单。
- 获取方式：web读取+curl替代读取；中山三个页面HTTP200且HTML含正式标题/栏目/联系方式，深圳栏目短HTML的200只是跳转，已跟到正文后才摘录。瑞金www官网返回403、rjvpn2超时；湘雅搜索易混入西苑医院，未采用第三方转载规则。两院仍无独立预约指南。
- 当前30院/12城，28条独立预约指南，费用仍9院58项。最新npm test退出0（/tmp/careatlas-hospital-booking-tests.log）；修正中山旧政府目录文案断言，新增当前地址/邮箱/材料和预约免费范围/旧住院指南边界检查。尚未发布、未做本候选线上验收；付款、应用唤起、排队和真实接诊均未因本次内容补全而验证。

## v74线上增量验收（2026-11-20 23:56 CST）

source de7ef72a641440b5824ba0007844d45a3ef100e1 / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_8dc5a61d47488191b3b8d51800388c68 / deployment appgdep_6b006d3200dc81918dfc901be997ed29 succeeded，环境修订3不变。真实浏览器中山页确认123号新地址、护照清单、mailto链接、旧目录差异及语言费用待核实；华山/深圳三院页200并显示独立来源和费用/服务范围边界。400x880视口scrollWidth385/innerWidth400，无横向溢出，已恢复1200x900。

旧匿名QA会话实际不存在，未当成仍运行；新建独立careatlas-public-qa无登录上下文实测：中山公开页及offer200，显示预约指南28/费用58，TEST订单API401。只证明当前受控桌面网络与匿名浏览器可访问，未证明目标国家网络、原生手机、外国人完成医院预约或付款。没有新增订单或数据库写入；原登录浏览器保留。接诊、语言具体排班、瑞金/湘雅独立预约、各院完整收费、真实支付及人工交付验收仍未完成。

## v75候选：用户授权的疾病优先入口（2026-11-21 CST）

用户要求将主流程改为先疾病再医院。首页改为疾病/既有诊断名称→确认相关科室及成人/儿童服务→候选医院及匹配理由→预约/费用/联系方式；原城市/医院目录作为显式辅助入口。首批10个中英文主题，精确别名匹配，未知/否定/多病情文本不猜测。仅按既有独立服务类别匹配，不提供诊断、病情推断、治疗决策或临床优劣排名；不能把科室匹配称为该院已确认治疗某病。

科室导航原始来源：NCI finding-cancer-care；NEI cataracts / finding-eye-doctor；NIDCD who-can-i-turn-help-my-hearing-loss；NIAMS rheumatoid-arthritis/diagnosis-treatment-and-steps-to-take。2026-11-20 UTC读取，只用于大类科室导航，不用于证明中国医院接诊/强弱。topic元数据、范围及复核日期进入source-manifest；发布检查拒绝未审来源、未来日期、歧义别名和目录外科室。超过7天显示过期复核提示。

完整npm test退出0（/tmp/careatlas-condition-tests.log），包括新主题发布检查、否定/混合/未知输入不匹配、必须确认科室/成人儿童、城市交集/重置保留当前疾病、返回全目录和原收藏/对比/草稿/支付边界回归。儿童要求存在Pediatrics类别，不用任意小儿外科标签推断其他儿童专病可接诊。

实际本地Chromium：初始医院结果隐藏；输入白内障→确认眼科/成人→3条带理由医院卡；切儿童为0并解释目录不完整；更改输入立即隐藏旧结果；no lung cancer不强行匹配；直接浏览清除输入并恢复30条。全过程resource条目数3→3，URL无输入、local/sessionStorage无condition/diagnosis键；代码无输入上传/存储/查询参数/下载。仅证明当前交互无新网络请求，不泛化为设备或第三方扩展隐私审计。400x880无横向溢出（385/400）。输入无表单name，pagehide清除输入和匹配，返回页需重新确认。

这些是合成主题演练，不是病人诊断或真实病例推荐；10个主题不是完整疾病库。正式收费未启用、没有新增患者数据/医院联系/支付。付费关闭态首页的未来整合及临床审核仍须单独验收；尚未部署本候选。

v75已部署（source527a5442ec9409a16af6038875f48591891b4a53，deployment appgdep_6b00718d2d8c8191bda5f5ca8bd877a1）。初次线上导航观察到旧HTML与新脚本混用，condition控件缺失；随后cache:no-store读/、/index.html、/?verify=v75均返回新HTML，无法仅凭此判定是浏览器缓存还是发布传播。已补新资源查询版本与新脚本兼容旧HTML的初始化保护；没有修改认证、路由或支付开关。新增旧DOM兼容回归；修复候选的完整npm test退出0。最终线上交互仍待后续复测，不能把v75原生部署成功等同用户流程已通过。

## v76 疾病优先线上验收（2026-11-21 00:19 CST）

source58de054264642a554f72e1135e3ad51d0f20099f / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_4b4c89a9ff508191ab59360098089b32 / deployment appgdep_6b00726fed188191b50bba37042b02e3 succeeded。保留public及TEST环境修订3，不新增Schema/凭据/订单/真实收款。

受控匿名Chromium实际线上步骤：普通reload显示疾病入口；肺癌→确认Oncology/adult→3条科室匹配卡及3条匹配理由；URL仍根路径，资源只有style/app无疾病请求，local/sessionStorage共0条。点击第一条中山大学肿瘤防治中心/practical-info，医院详情有booking、fee-evidence及8个电话/邮箱链接；这不证明电话接通或接诊肺癌。400x880根页面及详情页scrollWidth385，无横向溢出。返回主页input空且医院结果隐藏，恢复1200x900。CLI无back命令的首次尝试未执行；改为真实page.goBack后才取得清空证据。

最新完整npm test退出0；旧DOM加载新版脚本兼容、原目录筛选/收藏/对比/草稿、支付/退款隔离用例均通过。疾病输入仅用于信息导航，未上传/储存；个体诊断、疾病阶段/方案/医院临床推荐、所有疾病/儿科专病覆盖、目标海外真实网络及最终人工验收未完成。没有医院外联；现有支付沙箱结果不升级为真实商业闭环。

## v77候选：审核披露与统一服务入口（2026-11-21）

- 只读复核Dodo/verification：仍为账户类型未选、Continue禁用，未选择主体/提交PIF/KYC/结算资料。原准入邮件线程仍仅原询问和AI答复，无人工批准。PAYMENTS.md已据当前官方验证流程/商户政策/国家名单更新本地PIF草稿及待授权补充邮件，披露疾病导航和未开放人工对接，不淡化业务边界。
- 新worker/service-navigation.mjs统一五个预览服务入口；用于生成的静态HTML及30院动态页，不更改鉴权/路由/Schema/支付配置。隐私页补疾病名称/成人儿童选择仅浏览器内处理、离页清空、不写URL/下载/存储/上传，以及浏览器扩展/截图不由本功能控制。更新过时“沙箱未验证”公开缺口文字为仍需正式商业验收。
- 构建自动按app/style内容哈希生成?v=资源地址，应用于HTML及动态医院页，避免人工固定版本在后续部署中漂移。不是修改缓存权限或加入第三方脚本。
- 最新完整npm test退出0（/tmp/careatlas-policy-navigation-tests.log）；对sitemap36个公开页面逐一验证五链接及版本样式，五个政策页面在普通/付费关闭态仍可达。原疾病导航、医院/费用和TEST支付回归通过。候选尚未部署/浏览器验收，不能称正式审核或收费完成。

## v77线上审核披露复核（2026-11-21 00:39 CST）

source95cf2d31d3a5d84707c3671514db2571e717d9ba / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_d47f204629408191ba63aa4b0ad405f9 / deployment appgdep_6b007714e4ec81918fd8d40da5d2d946 succeeded，TEST环境修订3不变。

新建匿名careatlas-policy-qa：初次导航见旧医院HTML（五链接空、无资源版本），不可当作通过；随后no-store读取及reload取得新版。最初浏览器检查错误地从空链接列表推导every而形成无意义成功，已丢弃该结果；改用固定五个期望链接、强制渲染数量=5、sitemap数量=36重新实际检查。最终五政策页全部200，隐私页有浏览器内疾病处理披露；分批逐页读36个公开内容页，五链接缺失/非200失败列表为空。400x880渲染五链接高度均至少40px，scrollWidth385。此前完整自动测试使用固定五路径及36页断言，不依赖空列表。

Dodo后台/verification仍主体未选/Continue禁用，只读无配置变更；邮件线程仍无人工批准。当前官方国别表包含China，支付与结算、产品类别仍须各自审核。PAYMENTS.md有可审阅PIF字段草稿及补充邮件，未发送。已向用户申请仅追加一封原线程人工预审询问的授权；此前单次初始外联授权不能自动复用。没有提交正式表单、身份/银行资料或真实收费。

## v78候选：后端新付款请求保护（2026-11-21）

- 发现原HTML按钮禁用不能约束直接checkout API。现对新requestId检查当前账号有效权限及created/creating/needs_review/未绑定付款的ready订单；409返回明确原因，先于新订单/支付商调用。同一已保存会话请求可重读复用；仅created且还无会话的旧请求在账号已有有效权限时也不得启动新provider请求。
- 防不同requestId并发：现有测试订单表INSERT SELECT加入同账号未确认会话NOT EXISTS条件，单次SQLite写入判定；拒绝时返回409并保留原记录。未新增列/表/迁移/密钥，不使用浏览器时间或回跳状态作支付依据。
- 最新完整npm test退出0（/tmp/careatlas-checkout-guard-tests.log）。临时SQLite+HTTP替身实测两个不同键并发→一个200/一个409、仅一个catalog GET及一个checkout POST、仅一新订单；获胜请求重试不再调用provider。有效权限及已知未确认订单的新请求拒绝后，行数/provider调用数均不变。保留退款/迟到通知/旧数据回归。最初并发夹具错误复用旧cks_导致唯一约束失败，已为独立测试分配独立session ID，未放宽产品唯一约束。
- 静态JS/CSS统一按内容哈希引用，包括payment-test.js，避免新服务端拒绝原因被旧缓存脚本掩盖；新增构建结果断言。尚未部署或完成托管API检查。
- 边界：不取消已经发出的支付链接，不保证旧链接同时付款不会发生重复支付；正式退款/对账及过期会话关闭仍待验收。未确认测试会话可能保守阻止新买单，需要人工查证并建立经授权的结果解决机制，不自动释放unknown。不能把这一修复称为所有防重付场景已闭环。

## v78托管付款请求保护验收（2026-11-21 00:56 CST）

source ef1b94f0280c34ddccb39592bb62e3196387f4c2 / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_198b4ccd6f8c81918b06ecfdb5d88614 / deployment appgdep_6b007b61dd9c819185fff609cb32e52f succeeded，public及TEST环境修订3保持。

真实登录浏览器直接POST /api/information-test/checkouts：已有needs_review的账号，两条不同合成requestId并发均409 checkout_requires_review；原退款订单相同requestId重试200 reused=true、原checkout_ready会话。首次run-code未返回console结果，不作成功证据；随后eval明确取得以上响应。没有打开支付链接或提交付款。两次检查间两张TEST表均3行，完整分页无截断、所有行逐字段与测试前一致。没有新增订单或权限事件。

这验证已知未决订单拦截和旧会话复用，不证明干净账号在D1上并发创建或有有效权限账号的实际托管行为；后两者目前仅临时SQLite/HTTP替身测试。旧链接取消、人工解决未知会话、正式商户批准、真实支付和海外用户交付仍未完成。

## v79候选：瑞金官方行政信息补充（2026-11-21）

当前读取上海市政府瑞金医院专页（来源署上海市卫健委）：https://english.shanghai.gov.cn/en-FindaHospital/20241014/c1033495f786489db7adbad3a62c3ecf.html ，电话/邮箱/英语服务/楼层与电话时段逐项比对。新增vip@rjh.com.cn可点击邮箱，保留+86 21 64678970；区分电话08:00–11:30/13:30–16:30与服务08:00–17:00，均周一至周六中国时间。更新独立contactInfo复核日期，不刷新原价格/预约/主记录日期，不把网页路径中的日期当明确发布日期。目录所述英语服务不等于每名医生/免费翻译/实际可预约。护照、监护材料、海外号码、语言费用仍未知；无外联。预约覆盖数仍28/30，不用联系页冒充新增预约指南。

最新完整npm test退出0（/tmp/careatlas-ruijin-contact-tests.log）。首轮测试将独立联系日期误断言为主记录Reviewed日期而失败，修正为实际联系Read日期及邮箱/适用限制检查，未改写其他来源日期。所有既有目录、疾病导航、草稿和TEST支付回归通过。尚未部署/现网验收。湘雅搜索找到媒体说明，尚未取得独立院方预约指引，未收录媒体步骤为院方事实。

### v79现网复核

source19ffd1a325c5ce859f8ab1d5a8022660041b290a / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_c6efafce45b081919cab9d64bcd621bd / deployment appgdep_6b007cd6aca88191b675ca86efe8ad06 succeeded，public/环境修订3不变。已登录浏览器瑞金详情初次导航/刷新仍旧；同源default/no-cache/no-store fetch均取得新HTML、Cache-Control:no-store、无Age/ETag、无service worker控制。临时CDP禁缓存重载后新DOM出现，断开CDP再普通reload仍有新邮箱、联系Read日期、英语限制且预约未核实说明保留。只能确认这些观测，尚不能区分发布传播与既有浏览器缓存，不声称所有海外设备已刷新。未改变缓存配置、认证、数据表或支付开关。无外联/新订单。

## v80候选：扩大疾病优先导航（2026-11-21）

当前逐页读取NHS sinusitis、NIDCD tinnitus、NIAMS osteoarthritis care team、NHLBI heart-failure/diagnosis。新增慢性鼻窦炎、耳鸣、骨关节炎、心力衰竭精确中英文别名，14主题；骨关节炎明确风湿/骨科选择，保留其他团队成员及不意味着手术的范围。鼻窦炎仅慢性主题，说明初级医疗评估后按需转ENT；不将耳痛、胸痛、膝痛等症状推断疾病，不推断适航/紧急度/治疗或中国医院接诊。相关source及复核日期进入原manifest。新增两个已读取来源域名NHS/NHLBI，其他未审来源仍拒绝。

完整npm test退出0（/tmp/careatlas-expanded-conditions-tests.log）；DOM替身覆盖新主题及骨关节炎切换科室，否定/混合/未知症状不匹配，原付款隔离回归通过。首个编辑脚本用分号定位JSON错误，未写入源文件；改用JSON解码器边界后执行，未把原基线测试当新增功能测试。尚未部署或真实浏览器验收，不宣称临床审核或完整疾病库。无Schema/凭据/外发/真实收费变更。

### v80现网疾病导航验收

source2ba847f310c58f88dd6850e2e6260292dc800c75 / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_dbb714d60ec08191968e8e7d3464063f / deployment appgdep_6b007dfa31488191bfec1894cd2aa104 succeeded，public/TEST环境修订3不变。新匿名Chromiumcareatlas-condition80-qa真实操作输入/选择/按钮：慢性鼻窦炎ENT成人3条、心力衰竭心脏科成人2条、耳鸣ENT成人3条、骨关节炎风湿1条/骨科1条；每次显示原始来源范围，初级医疗与其他团队、不必手术等限制保留。不是5次实际患者推荐。

400x880儿童慢性鼻窦炎ENT匹配0，明确本目录无记录不等于无治疗；scrollWidth385。输入chest pain后确认区/结果区均隐藏、不猜诊断；URL根路径、localStorage/sessionStorage均空。会话已关闭，原用户登录会话未关闭。未新增病例、医院外联或付款。

## v81候选：付费权限首页恢复疾病主流程（2026-11-21）

发现INFORMATION_PAYWALL隔离开启时根路径无条件返回售前页，有效账号也无法进入已经实现的疾病主流程。现只对平台提供owner、原既有accessPolicy/ACCESS_STORE验证有效后返回原首页资产；个人权限HTML为no-store/noindex。匿名/未购买/过期/退款仍售前页，存储不可用503，不用客户端付款状态或TEST表冒充正式授权。access页成功验证后出现疾病主入口，开始重查/到期/失败时隐藏。未修改认证方式、表结构或现网门禁配置。

完整npm test退出0（/tmp/careatlas-paid-entry-tests.log），含根路径及index.html有效/跨账号/匿名/过期/退款/存储异常。临时localhost4189内存SQLite，合成LOCAL-PAID-ENTRY和fixture-payment，不联网支付、不写原.local-demo或托管DB：实际Chromium检查access→有效→疾病入口→白内障/成人/眼科→3条；医院eent、记录提纲、manifest和app.js均200。内存插入fixture退款后根页无conditionInput/售前页；app.js、医院、提纲、access API均403。未执行真实文件下载，仅读取下载接口内容。临时浏览器和服务器均关闭，内存数据消失。

候选尚未部署。正式information_access_events表、真实支付/正式账号、线上付费门禁、海外用户验收仍未完成；此证据仅本地合成支付事件+真实浏览器，不是Dodo支付或生产商业闭环。已打开页/已下载数据不能因退款追回。

### v81发布及免费预览回归

source141c5ea4a339df8a7b8dc692cc51191c724375c3 / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_9c66ffc74d6c819195094d28931dc275 / deployment appgdep_6b007f5db5048191a9354ff18f343c1d succeeded，public/TEST环境修订3保持。新匿名浏览器主页conditionInput存在、目录初始隐藏、Payments are not enabled仍显示；TEST订单API401。没有启用INFORMATION_PAYWALL、正式权限DB、真实商品或新增凭据。现网只验免费预览回归，付费分支证据仍仅上述本地隔离测试。临时会话关闭。

## v82候选：已打开付费页面的权限生命周期（2026-11-21）

在v81隔离模式发现主目录脚本载入后无到期/退款复核。新增最小GET /api/access/status：仍用平台owner及原正式权限存储/策略，无医院或健康输入响应，返回权限和服务器时间。仅通过门禁的HTML注入带内容哈希的access-guard；免费预览不注入。初始化/回页复核、服务器时间剩余期限定时关闭、最长60秒轮询；401/403/503/网络异常关闭当前页面操作并保留恢复链接，不提示再次付款。没有改变身份认证、schema、支付来源或真实收费开关。

完整npm test退出0（/tmp/careatlas-access-lifecycle-tests.log），status匿名401/跨账号403/退款403/POST405、无医院载荷/no-store和免费HTML无注入回归通过。临时localhost4189内存SQLite+真实Chromium：合成有效权限→白内障/眼科成人3条；内存退款并触发回页事件→输入与卡片移除、/access.html恢复入口。另一合成7秒剩余权限，实际医院详情从Plan your visit出现到真实计时后移除并显示到期。模拟status503后回页，主目录清除并显示重查失败。浏览器和服务器关闭、内存数据消失。仅服务/定时/浏览器验证，无真实支付或生产撤权。

边界：不会追回已获取的数据；轮询并非即时退款推送；用户禁用/修改JS不构成内容DRM，服务端新请求门禁独立有效。长时间系统休眠/浏览器计时限制及目标海外设备未验；正式权限表/门禁未启用。候选尚未部署。

### v82发布与预览回归

sourcef015eb6d36d4adc847c1d767b1979b8e2913461d / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_7948b40ddbc48191b1d2fb2cb4e0970e / deployment appgdep_6b0080b4981c819189ff152defbca66c succeeded，public/TEST环境修订3不变。新匿名浏览器根页疾病入口存在且不注入guard，Payments are not enabled保持；GET status401、guard静态脚本200。不把免费预览回归视作生产付费生命周期验收。临时浏览器关闭，无数据库/凭据/支付配置变化。

## v83候选：只读会话查找付款引用（2026-11-21）

当前查Dodo官方TypeScript checkout-sessions.ts：retrieve为GET /checkouts/{id}，仅返回付款编号/状态/客户字段，没有凭此取消会话的接口。Context7官方docs同样要求后台完整核验付款，不能信任SDK/UI状态。新增inspectInformationDodoCheckout只读保存的TEST会话，先核对TEST商品/品牌/环境；只投影session/payment ID，不输出客户邮箱姓名。review缺少付款编号时可查会话后复用原付款全校验，不创建/写回付款、会话或权限。payment_id=null明确不证明取消/无扣款/链接失效，继续禁止盲目新建。无会话ID的needs_review仍人工复核，不伪造结案。

完整npm test退出0（/tmp/careatlas-session-review-tests.log）。本地HTTP/SQLite夹具：自动发现付款但缺回调→success_callback_missing且不授予权限；空付款引用→checkout_payment_unavailable；错会话409、provider403→503，DB不变、客户字段不外露。首轮错会话错误文字被原通用provider response规则归为503，已拆开无效响应与会话不匹配后全量重跑。尚未部署/真实Dodo GET验收；不增加API密钥权限、不改schema或凭据。

### v83既有Dodo TEST会话只读验收

sourceccb9ede7ef25e583e89a06e179fb399f62511c8d / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_283d691f05008191aede3cc1a0310b6f / deployment appgdep_6b0081f3f5988191b79a7252fdc0d0e5 succeeded，public/TEST环境修订3保持。真实登录浏览器POST review，仅orderId=14d2ab4d-5bee-424b-8b74-f5570ab20497，不传paymentId，200/payment_not_succeeded/provider.failed，自动找到原pay_0NsMcxqbrnu2kYx2vSxIE；writesPerformed=false。证明当前TEST密钥可读既有会话，不需要新增权限。原2ce16451-175e-47d0-ad78-101dbe7a879c无会话仍checkout_needs_review，保持保守边界。两张TEST表前后均3行、无截断、所有字段相同。没有新session、付款、退款或事件；不是正式支付/人工结案成功。

## v84候选：北京儿童医院原站证据与四项交付稿（2026-11-21）

实际curlGET读取www.bch.com.cn/Html/Hospitals/Departments/Index56.html：国际部综合服务台59616263（08:00–17:00）、南礼士路56号综合楼、含ENT门诊及住院；页脚总联系59612345。web工具同URL403、curl实际正文200，未借第三方镜像当原站。替换先前政府地图一般联系为独立医院国际部/页脚联系，保留角色限制；主来源改院方页、独立日期更新且无明确发布日期不猜造。按该页给BCH增加ENT类别；只是儿童/ENT类别交集，不证明特定疾病接诊。

原站/Html/News/Articles/6737.html读取到普通门诊实名建码、APP/微信/支付宝/114、短信/报到及原渠道取消；页面头2024-03-28、正文末2026/5/13不同，不能假定所有规则现时有效。建码材料6735及价格135目录实际HTTP418，未填护照清单或收费金额；英语/翻译及具体费用仍未知。更新bookingInfo范围，不增加预约覆盖数或费用数。

现有本地liaison-review工具新增partial状态，要求与answered同样有来源/复核日；unavailable不冒充无服务。完整npm test退出0（/tmp/careatlas-bch-delivery-tests.log），首轮旧一般号码断言失败后按新独立联系证据更新；ENT目录/中文搜索数变4，儿童慢性鼻窦炎匹配BCH1条。partial无来源拒绝、既有快照/未付款/退款/独占输出保护回归通过。

用真实读取的官方公开行政信息、合成请求完成.local-demo/bch-four-areas-review-20261121.json及delivery.txt：2项partial（注册/预约）、2项unavailable（语言/费用），明确未联系人、未付款、未发送、待负责人审核，不将四项写为完成。该输出未绑定订单、不证明收款交付。无病历/身份资料、邮箱外发或schema变化。尚未部署/现网验证。

### v84现网及交付稿边界

sourcea0a4e245690bbe7338ffa6ab3ec5a6b75dec3980 / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_1cd93f61ab008191982bf34affed722d / deployment appgdep_6b0083bee84c8191b4697ee7e22a9ee5 succeeded，public/TEST环境修订3不变。新匿名Chromium400x880：慢性鼻窦炎→ENT/child→BCH1条及病种接诊未核实说明；进入BCH详情国际直线tel:+861059616263、原站source、护照/海外SMS未知及No verified price available均存在。根/详情scrollWidth385。未点击拨号或打开医院预约系统。临时会话关闭。

该浏览器日志另有inline script被现有CSP阻止及favicon404；未放宽CSP。当前疾病/详情交互确已运行，内联脚本的来源/用途尚未定因，不能把本次称无控制台错误。独立研究交付稿只在.local-demo，未发送、未发布、待用户人工审核；此前同邮箱自测仍不升级为该研究稿实际送达。

## v84之后的维护工具补缺（未发网站新版，2026-11-21）

普通匿名Chromium实际打开北京儿童医院6735建码材料和135价格目录，两者均403；与上轮curl418共同说明当前访问路径不可读，不据第三方词条补材料/价格。已关闭临时浏览器，未注册/预约/电话外联。Gmail只读原线程1a1f688d0abbe764，仍仅原发信及AI回复，无人工批准，无新发送。

发现原source-review CLI漏掉conditionTopics，现将14主题原始别名/科室/来源/范围/日期全部纳入同一reviewTargets、来源分组、指纹校验和rebase。默认只读队列也列超7天的疾病导航，不改网页日期或自动审批。目标总195，独立URL94；不是完整来源复核或工时估算。针对source-review-workflow和condition-navigation测试均退出0，涵盖别名变化使回执失效、重整保留未变证据/重置变更项、CLI确有14主题及防覆盖；仅本地工具变化，不需改部署、DB或认证。

实际把原v59回执安全重整到.local-demo/source-review-v84-navigation-rebased.json：164项沿用、9项重置、22项新增、15项已移除，valid=true；194pending/1历史matches_claim，旧33秒证据是历史记录，绝非本次工时或195项均未核实。原回执未覆盖、所有日期未刷新；14主题进入清单本身不等于已重新核实。

## v85候选：区分结账前检查失败与未知支付结果（2026-11-21）

根因：商品目录GET/金额校验失败时尚未发POST /checkouts，却与POST超时一起requireReview，制造不必要的未决订单。现仅createInformationDodoCheckout内部确认尚未POST的preflight错误带内部标记；拥有原claim且仍checkout_creating/无checkout/payment绑定时原子回到created。只允许原requestId重试，不释放不同新请求；provider POST/响应/保存结果不明仍needs_review。旧needs_review无自动重置。原状态集合/表结构未改，无凭据/商品配置变化。

TEST列表向原账号返回原requestId，created订单新增Resume this saved TEST request，可在浏览器丢失sessionStorage后恢复同一请求；不会给其他账号展示或创建新键。服务端503 checkout_not_attempted明确说明是结账前失败，其他错误仍保守。

完整npm test退出0（/tmp/careatlas-preflight-recovery-tests.log）：临时SQLite+HTTP替身覆盖catalog价格不符/GET超时0 POST、安全同键恢复1订单1POST、不同键拒绝、已ready/未知订单不可release。HTTP路线初次测试发现通用503遮掉安全重试原因，新增固定错误码/文案后重跑。

localhost4190+内存SQLite+真实Chromium进一步验证：故意模拟catalog590与商品500不符→503、reads1/posts0、原订单created；清sessionStorage/reload后仍有Resume；修正夹具500→点击Resume→相同order/requestId、reads2/posts1、checkout_ready。模拟链接未打开，无Dodo请求/付款；临时server初版括号错误未启动，修正后才测试。fixture server及浏览器均关闭，内存数据消失；没有改原.local-demo或托管库。尚未部署/托管验证preflight失败分支，不能把本地模拟说成真实Dodo故障恢复。

### v85发布与旧异常保护回归

source5ec8f40b35c53e000659cf2e5f307c436b0868f7 / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_d90d1987a50c81919e31e7e368c10c4c / deployment appgdep_6b0086a251608191b6a8593aa32578d9 succeeded，public/TEST环境修订3保持。真实登录浏览器GET TEST orders200含原账号requestId；POST原2ce16451-175e-47d0-ad78-101dbe7a879c原请求仍409/needs_review/reviewRequired，未误重置或发起新会话。两张TEST表前后各3行、无截断且所有字段相同。没有修改商品/环境制造真实preflight故障，故修复分支仍仅上述隔离验证，不冒充托管故障恢复成功。

## 商业关键路径授权审计（2026-11-21 01:47 CST）

原生get_site读当前public/v85/active；实际Dodo /verification快照仍TEST/DuoStage，Individual/Entity都未选、Continue禁用。只读，无提交或选择。content/service-offer.json仍liveSalesApproved=false、preview-and-test-only；现有沙箱/隔离证据不能据此跨越正式准入。已请求一次更新后的原线程人工补充询问授权，PAYMENTS.md为具体可审阅稿；未执行发送。额外外发确认源于用户明确边界，而非技能新增审批。

本轮仅审计与决策收敛，无产品实现进展，不发布新版、不运行无关全量测试。执行证据核查收据为escalate并验证accepted；它仅确认记录结构，不表示商户批准、业务完成或自动定时任务。证据.local-demo/evidence/commercial-authority-audit-20261121.json；未来检查时间只是该本地收据字段，未创建后台定时任务。

## 获授权追加一次人工准入询问（2026-11-21）

先读取PAYMENTS.md现成草稿，Gmail profile确认为已公开客服账号，原线程仍只有初始询问及AI答复，未有重复补充。按用户本次明确授权，以reply_message_id=1a1f68a86818c859追加至compliance@dodopayments.com，subject保持原线程。send返回message1a1fba65610cead9/thread1a1f688d0abbe764/SENT；重新读取原线程找到第三封，To/Subject/SENT符合，授权正文为消息前缀。初次整封HTML比较false，实际读取发现Gmail自动附原AI答复引文，非授权正文变更，未重复发送。

仅包含网站/大陆个人/30院14主题/USD5与168小时仅测试/未开放人工对接/准入品牌结算询问，无证件/银行卡/凭据或附件。未提交正式表单、开启收费或修改DUO。此证据只证明发件箱存在，不证明收件/人工阅读或批准。此次单封追加授权已用完。

## v86候选：账号入口与审核资料一致性（2026-11-21）

Gmail只读原线程新增1a1fba6eaf454db7（2026-11-21 09:09:39 CST），仅表示转交团队处理，无具体人工准入判断/批准；未再发信或提交表单。更新PAYMENTS顶部及PIF草稿漏改的10主题为14，并如实写当前ChatGPT账号依赖。

发现access页收到401后只有“登录”文案而无直接入口，售前offer也未具体说明账号体系。新增既有平台/signin-with-chatgpt?return_to=%2Faccess.html链接及同一账号说明；401提示指向该入口，不让用户重付。明确地区、移动登录/恢复及无账号访问尚未商业验收。不改认证实现、owner来源、路由基础设施、访问权限、DB/凭据/支付开关。

最新完整npm test退出0（/tmp/careatlas-account-entry-tests.log），包含生成页面的准确登录返回路径、售前披露和既有权限/退款/隔离回归。候选尚未部署/匿名浏览器实际登录跳转验证，不声称恢复链路或无ChatGPT账号购买已可用。

### v86现网账号入口验收

sourcef2d01518d903fd3ebee5d0d8ad4bbeeec05dbf88 / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_024bc07a0604819197dd7339edea9934 / deployment appgdep_6b00f0ee66288191a4feef4bb42bf552 succeeded，public/TEST环境修订3保持。新匿名careatlas-account86-qa：access页有登录入口；Check my access收到401后显示具体登录/不要重付说明，医院展示0条；五政策页fetch均200/Sales closed，offer包含同一ChatGPT账号限制，support邮箱匹配。实际点击Sign in with ChatGPT到https://auth.openai.com/log-in（OpenAI登录页），未填写账户或提交。此证明真实登录跳转，不证明完成登录、回跳、跨设备恢复、付费授权或特定海外地区可用。临时会话关闭，既有careatlas-access及Huda会话未关闭。没有DB/凭据/支付或商户资料变更。

## v87候选：北京普通门诊/住院诊查官方区域证据（2026-11-21）

读取京医保发〔2025〕23号通知（官方元数据发布2026-01-23、正文原写6月27日起）及2026-06-24后续官方解读（明确两通知同于7月11日起）。下载其393页PDF，只按检索定位读取页114/118（印刷117/121），pdftoppm截图逐列核对；没有读完整PDF。普通门诊AAAA0005三级基础50，副主任JSX01加10/主任JSX02加30/知名专家JSX03加50；显示算术上限50/60/80/100。AAAA0011住院诊查为三级100/二级60/一级50每天，明确不是床位费。

官网通知说明最高指导价、下浮不限及市场调节价项目另行定价；不展示医保自付列，不给海外访客自动套报销。methodology新增区域指南及3个独立来源元数据，首页/北京院页可达。与医院feeItems隔离，仍9院58项，BCH具体费用仍0；不把地区上限当国际/特需/专家实际排班报价，适用性须院方确认。资料表有效期/执行日期/来源复核分别说明，不新建医院价目。

完整npm test退出0（/tmp/careatlas-beijing-regional-fees-tests.log），新增代码/基数与加收/执行时间边界、北京详情链接及费用计数不膨胀检查；既有支付/权限/目录回归通过。截图证据.local-demo/evidence/beijing-fees-{outpatient,inpatient}-20261121.png。候选尚未部署/线上窄屏验收，不称完整收费或真实报价。无DB/外发/支付/权限配置变化。

### v87现网区域费用说明验收

sourcef090b8c0233a2ba4866faa2d0fcd240bcf7e1ff2 / saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_9892c3a26a38819194c9d9b10fa68c4d / deployment appgdep_6b00f2ac2a94819198c3709c40931a29 succeeded，public/TEST环境修订3保持。新匿名浏览器1200/400px表格均逐行50+0=50、50+10=60、50+30=80、50+50=100，三个引用及“非医院报价/非床位”说明存在；documentWidth1185/385，不溢出。BCH仍No verified price available，实际点击北京普通诊查说明链接到目标anchor并显示标题。没有拨号/预约/付款，临时会话关闭。

既有BCH四项交付稿保留，另生成regional-v2 review及delivery：费用partial只加区域参考，保留具体医院/国际部金额未知、语言unavailable，其余证据日期未刷新。验证器通过且实际读取输出，不宣称已送达/人工签字。当前维护清单198声明/97URL，3个区域来源进入同一元数据/回执体系；生成文件在.local-demo，不外发。
# 2026-11-21：送审后纠错与售后入口，本地增量

v102私有备份已更新main b900e3593585ee420254374471f42081cf7d5867，137文件逐Git blob SHA1与当前受控快照一致，含Google抓取/37页地图证据、正式政策生成准备与购买提示衔接；上传前敏感文件/凭据检查通过，未含忽略目录。随后实际重新加载Dodo仍reviewing，身份Approved、产品/银行Recorded；真实准入、银行更正、LIVE配置、客户购买交付与结算均未通过。目标并非完成，不以反复预览发布代替外部审批和真实资金证据。

v102已发布：source dbf4352991c28952d3f6763b0be8da8c092657c7，deployment appgdep_6b026f8219708191873d174a45cdb2e8，public/env revision4保持。真实Ego现网/discovery.html白内障+成人显示准确Sales are not open yet、计划USD5/168h，CTA检查权限，页面医院链接0；/api/information/status503/sales_closed。无checkout写入、未启用门禁或收费；现网首页仍公开预览，不能把单独免费筛选页无名单扩大成全站已付费。正式政策分支代码随源保存，真实offer仍preview。

2026-11-22筛选→购买提示工程准备：discovery.js不再永久写死销售关闭；仅在有匹配coverage后读取固定/api/information/status，不发送病情/年龄/科室/预算，不创建checkout。服务端价格/期限/商品与购买资格核验，匿名引导既有平台登录、已有权限不促重购、未决订单引导复核、失败/畸形/错价保持不可确认。revision检查防止旧请求覆盖新筛选状态。本地函数/构建与全量回归通过（/tmp/careatlas-discovery-purchase-20261122.log），尚未浏览器或托管验收、未发布。当前真实收费仍关闭。

2026-11-22正式政策工程准备：新增scripts/live-service-pages.mjs，已有renderServicePages按mode分支；正式模式须完整审核元数据、公开披露授权、四类非空文案、客服及固定USD5/168h条款，否则构建拒绝。不自动填写法律/留存结论，不自动确认主体身份。合成审核夹具验证5页生成、价格/期限、缺项拒绝、HTML转义；当前真实offer仍preview/销售关闭且旧分支回归通过。npm test完整通过（/tmp/careatlas-live-policy-preparation-20261122.log）。没有实际政策审核通过、没有LIVE配置/收款或新增部署；只是消除“生成器永远只能预览”的工程阻碍。

2026-11-22真实Search Console：确认本站URL前缀属性；概述0点击和0索引报表上次更新11月16日，不能覆盖22日Google site查询已见首页的独立证据。conditions.html索引视图为Google未知/无抓取，实际网址测试12:17显示可编入索引，证明该次Google抓取成功；单次请求索引返回平台错误，未重复点击，不记成功。随后单次重交已有sitemap.xml，读取返回成功，提交/读取均11月22日、发现37页（旧36），新页排名/收录仍NOT_PROVEN。Dodo页面稳定加载后仍reviewing，产品/银行Recorded、个人Approved；无新凭据、收费或再次送审。

v101 SEO/候选功能已发布：source666b7fb9fc4afd3c37a8441add07421dfbd93288，deployment appgdep_6b0267128bb88191a54cb1698c9990dd，public/env revision4不变。真实Ego conditions.html200/index-follow，canonical正确，14主题/14来源链接；sitemap200含conditions；LIVE status503/sales_closed。直接Node HTTP请求被托管Cloudflare403，而真实浏览器200，爬虫具体待遇INCONCLUSIVE，不能声称Google已被放行或封锁。新页索引/曝光/排名NOT_PROVEN，后续应在Search Console查看抓取结果，不反复请求索引或绕过挑战。

2026-11-22 SEO候选：Google实际site:本站域名查询能返回首页，标题仍旧；品牌词与“中国医疗”当前可见结果未见本站，不代表所有地区排名。新增公开conditions.html，使用既有14主题的科室/原始来源/复核日期及范围说明，不泄露具体医院名单或付费费用，付费模式下仍200/index-follow；加入首页与sitemap（37页）。首页标题保留品牌并说明Hospitals in China，免费筛选页补canonical与description。Google明确不保证排名、不使用keywords meta作为排名方式；未堆词、未向爬虫单独泄露付费内容。npm test完整通过（/tmp/careatlas-search-entry-20261122.log），无真实收费或索引排名成功声明。

2026-11-22早期门禁/成本规划候选：npm test完整通过（/tmp/careatlas-budget-early-gate-20261122.log），公开landing及discovery脚本逐院名称无泄露，付费模式匿名/app.js与医院详情401。Ego隔离浏览器：白内障/成人可见权限说明且医院链接0，更改context清除旧提示，未知疾病不促购。现网未启用此付费模式。

预算实际浏览器用合成1000CNY：已填小计换算149.91USD，10%预留14.99USD，合计164.90USD；9个未知分类保持未知；旅行2天+停留5天=用户输入7天，不推断治疗/等待。实际Frankfurter参考汇率返回CNY/USD0.14991、date2026-11-22，仅证明这次读数；新请求需重新读取。数据接口只转发币种，不发病情/金额/身份。来源https://frankfurter.dev/；无SLA，不是银行结算价。校验过期/未来/负值/错币种/失败分支的本地替身测试通过。400px scrollWidth385；改变金额后旧换算失效。未完成真实购买/退款/海外设备验收、自动翻译或病种治疗报价，未发布。

2026-11-22首页视觉增量：导航、首屏文字、主按钮、信任说明、查询表单、医院卡片和费用卡片统一间距/圆角/背景与层级；仅CSS，不改内容、匹配、支付、数据库。完整npm test通过（/tmp/careatlas-ui-hermes-20261122.log），git diff --check通过；真实Ego1280px与400px截图已查看，400px scrollWidth385，白内障→成人眼科匹配及详情链接仍存在。预览/tmp/careatlas-home-refresh-desktop.png、/tmp/careatlas-home-refresh-mobile.png，最终视觉待用户验收，尚未发布。Hermes原生项目/看板已登记并CLI回读，不等于自动任务执行或桌面UI已经完整验收。

v100私有备份已更新：main提交19c0c21f283d2ccb412bcd44a8e40c219dc8dc8c，130文件，tree613dbc576a395e42342d98774519e3b4efbb81be。上传前扫描敏感文件/证件/卡号/凭据，远端整棵树逐文件Git blob SHA1与当前快照一致，仓库private；未包含忽略目录及旧历史。此后追加的研究与验收文字不在该快照内，运行源码已覆盖v100。

v100账号导出已部署（a59382f502d7eda3b58e44f14c264969975109cb；appgdep_6b01b75e0b708191a142fbc343b73ede；public/env revision4未变）。真实Ego同源fetch：credentials omit401、omit并伪造oai-authenticated-user-id仍401、当前登录会话200且正式订单0、登录会话query指定其他owner400；各响应no-store，隐私页下载链接存在。只证明当前托管账号与这些边界，不升级为海外所有账号、实际下载文件保存或完整隐私请求验收；没有数据删除、Schema变更或真实收费。

本地账号导出接入：handler新增GET /api/privacy/export，经现有平台身份读取正式命名空间；拒绝query账号选择、匿名401、非GET405、无DB/查询失败503，附件JSON/no-store。隐私页新增下载入口及平台/Dodo/Gmail/历史TEST记录不在范围内的说明。构建产物+临时SQLite两账号隔离测试通过，未改变原支付和查询路径；npm test完整通过（/tmp/careatlas-account-export-route-20261121.log）。尚未部署或托管账号验收，不执行删除、不改Schema/环境/收费。

隐私工程准备：worker/information-privacy.mjs新增按已核实账号读取网站订单/权限/退款恢复引用的只读导出函数，排除checkout URL、重试键和任意record_json。未挂托管接口，不接收浏览器自报账号、不删除记录。真实临时SQLite两账号测试验证隔离、空账号拒绝、命名空间拒绝、DB故障不冒充空结果及旧数据保留；已纳入npm test，完整回归通过（/tmp/careatlas-privacy-export-20261121.log）。这不是正式用户身份复核、完整资料导出或删除/留存验收，不涉及平台/Dodo/Gmail/备份的数据处理完成。

v99已实际发布（部署appgdep_6b01b502766c8191aa449a2cc0eff5da，source4b6497577d769be3406adb00900d5b7bce621f04，public，env revision4）。Ego现网400px检查四客服入口存在、scrollWidth385、SALES CLOSED；privacy.html200且新数据流说明存在；/api/information/status503/sales_closed。没有配置LIVE密钥、改Schema或启用收费。Dodo新邮件检索未见批准，不以旧未完成提醒作为最新审核状态。

GitHub私有快照备份已完成：q413810884-png/china-medical-guide，main提交2877320933dd6a0ec814d5777c37eae8b96989e8，tree d8133830afbd949faae9536b6aaf3dcb995253b6，与隔离副本本地Git tree一致，共128受控文件。已扫描当前快照，密钥格式命中仅为明确合成测试值；不携带旧Git历史、忽略目录、数据库、证件或银行资料。Git HTTPS推送返回Empty reply且远端空，确认终止后改用已认证gh REST上传整棵树并比较哈希后更新main，非force。Sites仍是主源码来源，未改canonical配置。备份是预上线状态，不证明正式合规、收费或商业闭环。

UI增量：客服四分类从长说明末尾移到标题下方；政策导航改为触控友好的链接区域，段落与标题宽度统一。实际Ego截图前/tmp/careatlas-support-before.png、后/tmp/careatlas-support-after.png、桌面/tmp/careatlas-support-desktop.png已查看。400px无横向溢出，四入口各58px高；1280px为两列，未见裁切。仍销售关闭，未发邮件。npm test完整通过（/tmp/careatlas-support-ui-20261121.log），git diff --check通过。最终审美待用户验收，尚未发布。

隐私说明增量已对照0006订单/权限/退款恢复Schema：明确账号关联记录类别、平台登录/日志、拟用Dodo、Gmail客服和医院外链的分别处理范围；明确商户证件不得进入网站仓库。没有填写未经核实的留存期限、跨境处理地点或法律结论。npm test完整通过，日志/tmp/careatlas-policy-dataflow-20261121.log；git diff --check通过。本段仍属本地待发布政策准备，不等于正式合规验收。

GitHub备份连接只读检查：gh已安装且当前账号有效，repo权限可用；尚未创建仓库或推送，未改变Sites canonical source。后续上传须先扫描待上传文件和历史，排除证件、银行资料、凭据及本地数据库。

后续工程增量：scripts/preview.mjs支持显式选择隔离本地数据库，并将初始化迁移置于同一事务。acceptance-20261121.sqlite成功启动；旧test.sqlite启动仍因未知旧Schema失败，但回滚提示准确，失败前后SHA256一致。未清理旧库，未改线上Schema。完整npm test再次通过，日志/tmp/careatlas-five-workstreams-20261121.log。

真实Ego本地浏览器走通白内障→成人Ophthalmology→匹配记录→复旦眼耳鼻喉医院详情，读取到tel入口与政府官方来源外链；400px viewport，scrollWidth385。未拨号、未发邮件、未代约，未证明官方预约实际接受外国证件或海外网络可达。正式政策/支付验收与GitHub私有备份仍未完成。

Dodo银行与产品Recorded、个人身份Approved、整体reviewing已实际浏览器读取；只读View Submission银行字段锁定。用户授权一次更正询问，message 1a1fe92894a7a9b2在原线程发送并回读SENT及正文。尚无更正或准入批准。

本地新增四类用户自行审阅发送的mailto草稿入口：访问故障、退款、来源纠错、隐私请求。不新增后台收件、删除执行或自动外发。完整npm test通过，日志/tmp/careatlas-support-readiness-20261121.log。真实Ego浏览器在400px读取四个分类及编码主题正确，页面scrollWidth385；仍SALES CLOSED。未点击邮件链接、未发送访客咨询、未证明外部邮件客户端或海外送达。

常规preview启动遇到既有SQLite表与迁移记录不一致，已停止，未删除旧库或改迁移；改用无DB、无身份的临时HTTP预览完成页面检查，服务器已停止。当前改动尚未发布；LIVE支付、正式隐私留存政策、完整海外验收、UI升级及GitHub私有备份仍未完成。


## 2026-11-22 正式接入准备的外部实测

Dodo LIVE商品创建和独立品牌绑定完成；专用最小权限密钥实际GET正式商品200，验证USD500、one_time_price、新brand_id、tax_exclusive、折扣0和PPP/随心付false。第一次401因显示文本提取混入相邻标签，纠正后同一密钥200；无需新建密钥。LIVE回调实际创建、保持Disabled，订阅13项payment/refund/dispute事件后重进详情确认13项计数。无付款会话创建/无付款/无退款/无正式数据库写入。

秘密配置修订8已保存、尚未部署。五项LIVE配置均秘密保存；LIVE_ENABLED/PAYWALL未启用，主品牌及原DUO商品/密钥未改。正式结算页银行Active、最低USD100、Bi-monthly，未改；这是后台配置证据，不是到账证据。

2026-11-22独立LIVE Payouts总览实读：PAYOUTS ACTIVATED，Payout Balance USD0.00，Incoming USD0.00，未达到USD100门槛，Next Payout为“-”，当前账期11月16—30日。此证据确认账户结算开关已激活，尚无已发起付款/银行到账；不把测试余额算入。


## 2026-11-22 收银台条款确认与权限提示

正式checkout请求加入feature_flags.require_terms_acceptance=true。依据当日读取Dodo官方 https://docs.dodopayments.com/features/terms-consent ：必须先配置独立品牌的政策链接，收银台才可建立；付款前由用户手动勾选，平台保存接受时间及链接版本。品牌政策尚未配置，未真实创建收银台、未证明平台接受参数。源码Git保留政策文本历史，平台保存链接不等于保存原文；上线须先完成真实政策配置与隐私披露。

修复access.js的403提示，不再把权限未确认一律解释为“销售未开放”，提示先查原订单且不要重复付款。npm test最新退出0，日志/tmp/careatlas-live-consent-20261122.log，证据层为本地SQLite、HTTP替身和DOM模拟；不代表真实付款、退款或到账。未改Schema、凭据或收费开关。

v103关闭态部署成功：source da45dc02e5d190bce2d6b4ad4464b417b44fff16；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_c5cc864166248191bc2e0e4e7e05c407；deployment appgdep_6b02fb5de770819197a859517391a308；public保持，环境revision8应用。未设置LIVE_ENABLED/MERCHANT_APPROVED/PAYWALL，offer仍preview/liveSalesApproved=false。原生部署成功是发布证据，不代表浏览器付款或真实退款验证。


## 2026-11-23 已授权商业闭环实施：当前证据

现有dirty文档保留。新增语言帮助页及首页/疾病入口链接；英文为主，指引浏览器翻译，不新增外部翻译请求或把币种当语言。隔离匿名付费模式下真实Ego浏览器打开语言页200，400px viewport/385px scrollWidth；疾病cataract→Ophthalmology→adult可显示覆盖，无医院结果。

付费模式sitemap只提交/、/conditions.html、/language.html，隔离真实浏览器fetch及Worker测试确认这三页匿名200/index follow，不含受限医院、费用与资料页；免费预览仍提交全部可读页面。收费页拒绝访问提示不再误称销售始终关闭。

purchase.js收到returned=1只进行最多6次服务端状态重查（5秒间隔）；成功后调用一次真实权限读取按钮，不依据status/payment_id自报，不创建付款请求。DOM测试验证延迟成功、超限停止、重复回页不重复开单；真实Dodo回款/回调仍NOT_PROVEN。

上海市儿童医院三份官方来源在本次读取：特诊部联系/语言、预约说明和费用表。费用公示现标2026-11-20发布，12项选录价格逐项匹配；浏览器另核对单人间1200、内科住院诊查1000、一级护理700和不含雾化器10元项目。更新费用发布日期及checked=2026-11-23，接诊材料/海外手机号仍未核实，不刷新其他医院日期。普通/特需与加收仍分开，未新增或猜测病种总价。历史测试夹具同步修正：历史日期封顶也处理publication，过期测试按最新核查日期后8天推算，避免资料更新被硬编码旧日期误报。

用户同意四国英语首发、公开法定姓名及24个月订单/权限审计与90天结案客服规则；content/live-policy-draft.json保存具体草稿与决定。新增纯留存调度器，覆盖24日历月、闰日、最后退款/争议解决时间、90天和未知/待处理/法定留存阻断；只计算计划，不执行线上或Gmail删除、不宣称平台/备份已清除。无Schema修改。

npm test最新退出0：/tmp/careatlas-implementation-acceptance-20261123.log。本地SQLite/HTTP替身/DOM层通过；真实收费仍关闭。

Google实际浏览器site:本站域名查询可见首页一条，标题仍为旧的China Medical Information & Liaison；当前个性化/地区会话，不证明四国排名、非品牌词排名或流量。未提交重复索引请求。


v104已部署成功：source bfa63e6f72d943ed9fae9015ca554a323330c5bf，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_8c10cbcfa564819187edaa739a48b064，deployment appgdep_6b039bcdd81881919c5d8b1c2482f3d2，public/env revision8保持。真实浏览器线上语言页可访问，正式status返回sales_closed，现免费模式sitemap38页。

Google Search Console 2026-11-23实际核查：conditions.html仍“Google无法识别此网址/未收录”，单页索引请求一次失败，弹窗“提交您的索引编制请求时出现了问题”，不认定为配额或已提交。随后重新提交已有sitemap.xml一次成功，回读上次读取2026-11-23、成功、38页。站点地图发现数不是收录数；关键词排名/四国自然搜索点击未证明。


## 2026-11-23 信息售卖边界落实

现有30家医院详情增加统一栏目导航：时间参考、费用、官方挂号说明、APP/公众号入口、材料、语言及官方电话；展示“只提供信息，用户自行联系/预约”，不新增患者接收、医院外联或跟进服务。首页与免费疾病入口采用“考虑来中国就医，先查医院选择、费用依据和就诊准备，再决定是否出发”的表达。原搜索、收藏、对比、费用与电话信息保留。

新增6条独立结构化信息参考，分别属于北大国际（提前3—5工作日申请、表单字段、中英预约渠道）和上海市儿童医院（shchildren1公众号名称、绑卡/初复诊步骤、特诊部语言）。2026-11-23读取原医院官方页面，保留各自范围与日期；不据此刷新其他旧记录，不把申请提前量等同门诊/治疗等待，不把表单字段当完整证件清单。公众号按钮打开官方说明页，不宣称实际启动小程序。无统一全国等待期、疗程或总价。

信息参考接入现有内容审计、source-manifest和来源复核指纹；非法URL、未来日期、缺范围和不支持类别阻止发布，内容改动使其独立复核指纹变化。新增测试覆盖30院栏目、未知时间不编造数字、HTML转义、来源接入及收据失效。npm test完整退出0：/tmp/careatlas-information-product-final-20261123.log，证据为本地Worker/SQLite/DOM测试。

Ego隔离本地浏览器：上海儿童医院语言锚点点击成功；读取3个tel入口和官方公众号说明；400px viewport/385px scrollWidth。北大国际页面可读3—5工作日申请建议及表单范围。未拨号、未向医院发送信息、未提交挂号；真实小程序打开/海外手机/预约排队NOT_RUN。未改DB Schema、生产数据、环境凭据或收费开关。


v105部署成功：source 27e754f43c509913904dfdffad0099b5be3954c8；saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_cd40953ea47c8191ba31781705587a4c；deployment appgdep_6b03d42b61f48191b8279a8429e12015；public/env revision8保持。Ego线上北大国际页面六栏目、信息查询边界及提前申请建议可读；同源读取上海儿童页确认公众号名称/语言说明/只打开官方指南的说明存在。线上status仍sales_closed。没有把所有30院资料齐备、个人疗程/总价、真实小程序启动或商业收款标记完成。


## 2026-11-23 正式政策与受限LIVE验收准备

按已批准价格、法定姓名公开及留存目标，将服务/隐私/退款/客服政策从旧草稿改为运营政策；明确只卖信息、Dodo MoR、实际30院/12城/28挂号指引/9院58费用项覆盖，保留法定权利，不承诺已自动删除/供应商全部擦除。operational content review不等于律师或监管认证。source offer设为live/acceptance准备，runtime LIVE开关在发布前仍未设置，不等于开放公众销售。

新增购买rollout门禁：默认/closed/未知值禁止新购买；acceptance仅允许平台传入的已登录账号邮箱匹配指定验收账号；public必须显式设置。只限制status/checkouts，不停用已有付费交付、退款或验签回调。该门禁复用原平台身份，不新增登录系统；托管防伪边界需另行实测。

npm test退出0：/tmp/careatlas-live-acceptance-ready-20261123.log。临时SQLite验证非指定账号关闭、指定账号状态可读、暂停新购买不撤销已付款访问；Ego本地条款/隐私页核实姓名、范围、受限销售提示、Dodo条款链接、24个月规则和账号导出入口。未新建Schema，未删除线上数据/Gmail，未发起真实支付。托管DB基线：LIVE三表0行；TEST订单3/事件3/恢复0，demo2/删除回执0。demo有1个大字段被原生工具截断，不能声称其全量字节摘要已核对。


v106运营政策已发布；source2922556c3b68cf1f0a35001c4536efe019f3f032，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_b9a8dd2c898c81918b333725b6c4df01。env revision9启用LIVE底层/商户批准/付费门禁，rollout=acceptance且只允许既有验收邮箱，公众新购买仍关闭；deployment appgdep_6b03e66563dc8191907238bd1336a630成功。Dodo本站品牌三个政策链接已保存并重读，正式商品API200/500USD分/one-time/独立brand已核对；专用LIVE回调已启用，仍13事件。没有修改DUO主品牌/商品/密钥。

真实托管status：验收账号200、允许准备checkout、当前无权限；匿名503sales_closed、omit凭据加伪造平台身份头仍503。页面visibility触发重复核验导致购买按钮不稳定，创建尝试未产生订单；最新GET orders仍0。修复为single-flight核验；新增8次同时回页只读一次status、零POST的测试。完整npm test通过：/tmp/careatlas-live-acceptance-refresh-20261123.log。尚无LIVE收银台创建、付款、退款、银行到账证据，不能将账号识别/配置启用升级为完成。


v107已部署：source1c99ea2efd8aa25faaaeebcda49d454a438ff8b3，saved appgprj_6afa3f1f58648191b7d60b8676cfa244~appgver_b580d23ffd748191aa6481343f56a0fd，deployment appgdep_6b03e828925481919fa974269aab1a0b，env9/public保持。普通购买仍受acceptance邮箱限制。

真实托管创建1条未付款LIVE订单cfec733c-8c96-4dac-baf5-765dfb29fb16，checkout cks_0NsYTnZdO18ZIhFa22KWJ，state checkout_ready/payment_id null；无支付或权限事件。Ego高层点击仍受焦点/核验时序影响；最终在页面内等待真实按钮enabled且确认框checked后调用原按钮DOM click，未强制启用、未直接绕过页面POST、未生成第二请求。单次创建后显示Checkout saved。重载仍只有这1单、canCreateCheckout=false/原会话可继续；访问403/匿名医院401，unsigned webhook503未授权事件。

正式Dodo收银台实际打开：独立China Medical Guide品牌、一次性USD5、三个本站政策链接和未勾选的必填条款框。未填写姓名/账单/卡片，不勾选支付平台条款，不点继续付款。页面默认国家Japan来自页面状态，不能当用户实际账单国家；最终税费须由付款人真实账单资料确认。GET正式checkout返回200/同一id/payment_id与payment_status null；该接口只返回id/payment状态/customer字段/created_at，不返回metadata，不能把缺metadata判为订单错配。

托管表回读：LIVE订单从0变1，LIVE权限/恢复仍0；TEST订单3/事件3/恢复0、demo2/删除0的投影行与基线一致。demo大字段仍截断，不能升级为全量字节一致。没有实际扣款、退款、七天付费交付或银行到账证据，等待真实资金操作授权/付款人操作。

2026-11-23付费门禁启用后，当前公开sitemap仅/、/conditions.html、/language.html。Google Search Console再次提交同一sitemap成功，实际读取3页；此前38页为免费预览历史值，减少是排除受限页面，不是已收录/排名变化的证据。


2026-11-24 运营巡检与行政资料补充（待本轮部署后回填）：
- 已创建并读回Sites关联的每日09:00 Asia/Shanghai只读任务 Automation_c07c0fc5b03c8191bdf669887789b928，首次计划2026-11-25 09:00；自动执行/交付 NOT_RUN。今天手动读取正式三表：1个checkout_ready、无payment_id；access_events/recoveries均0。未把TEST/demo计收入，无真实新交易。
- Google真实控制台：重新提交/sitemap.xml成功，上次读取2026-11-24，已发现6页（此前3页）；首页独立网址检查显示已收录。汇总索引报表仍显示0，不能用报表滞后否定独立检查，也不能据此保证关键词排名。搜索点击汇总0、显示数据截至2026-11-22。Bing后台页面本次空白，收录/登录状态 INCONCLUSIVE；Sites原生UV/PV本次未取得。
- 本轮实际读取协和官方45221挂号指南、中肿英文index_24/index_79、上海政府瑞金英/法文目录。只更新协和预约/联系方式、中肿预约/联系方式/主说明、瑞金联系方式复核日期；协和历史900元咨询、中肿6项费用及其他医院日期全部保留。增加协和护照建档/官方App路径与中肿签到时间/文书翻译共4条独立informationReferences。瑞金不同语种住院楼层冲突仍保留；法文页显示2027年11月更新（晚于本次2026-11-24），明确标记日期疑点。不推断排队/治疗周期或治疗总价。未拨号、未发送邮件、未提交预约。
- 离线当前维护队列51项，其中15项含overdue标识；队列还含无总价、无已核实价格等，不应统称51项过期。未批量刷新日期。
- 用户已明确授权新增information_daily_metrics及上线通用按钮日计数/仅经营者报表。原提案proposals/operations-daily-metrics.sql留作审核记录；实际采用Drizzle生成0007_first_sharon_ventura.sql，只有新增一张空表，旧迁移不变。本地真实SQLite验证原8表Schema/既有合成删除回执不变、失败事务回滚、固定维度/次数上限/异源和额外字段拒绝；浏览器JS模拟验证payload无疾病等字段，GPC/DNT/默认关闭、汇总鉴权和缺表503。此层为本地测试，托管身份/真实浏览器写读另验。
- 统计只计coverage_check/access_open/checkout_prepare，日期北京时间、discovery/access页面类、固定utm_source类别及次数。不存用户、疾病、年龄、科室、医院、IP、完整URL/Referrer，不新增Cookie/存储/指纹。仅当前页面标签，不称跨页归因、UV、成交/净收入。重复操作、机器人和验收流量可包含在计数中。平台技术日志另外处理。匿名指标不用于收费或权限。

本轮托管验收结果（2026-11-24）：
- v114 / 69066fc1ca4c10ab391d9079c5b67714bea6cca8，saved appgver_00c6a8997d388191b351cd96a72b7e04，deployment appgdep_6b05656427a0819189d4c361af539dd6 succeeded，env revision12。追加0007迁移实际完成，native DB overview为9表，统计表初读0行；正式订单/权限/恢复三表与迁移前完整只读快照逐项相同（1/0/0）。未删除或改写旧订单，没有新checkout、付款或退款。其他5张旧表未逐行前后对照，不声称完整业务数据验收。
- npm test最新退出0：/tmp/careatlas-ops-enabled-tests-20261124.log；随后经营者页面加登录链接及政策版本/日期更新，重新构建、service-pages与operations-metrics定向回归通过。git diff --check通过。新增运营路由复用平台可信身份，不更改既有auth、LIVE交付/退款逻辑或付费资料路由。
- 正式Ego经营者report200、config enabled=true；匿名report401，匿名自填oai身份/经营者邮箱头仍401；匿名app.js401，已登录但未付款access403；orders200仍唯一checkout_ready/no payment。额外携带合成condition字段的metrics请求400，未存入统计。
- 真实网页用合成cataract/adult走覆盖按钮；实际发出的统计payload精确为{event:coverage_check,page:discovery,channel:other}，不含疾病/年龄/科室。经营者HTTP报表及native D1读回均有该汇总。另有access_open/direct计数；验收/平台抓取可能被计入，不冒充自然流量/客户。没有点击创建checkout。展示独立访客数的原生Sites统计本次仍未取得。
- 新部署初期operations-report.js首次加载404，单独请求/带版本hash请求随后均200；同页reload后报表完成，分类为发布传播期间的暂态资产请求，未作无依据代码补丁。需要后续巡检观察是否再现。真实当前报表页面可用，空数据/错误/非经营者有明确状态。
- Google首页再次请求编入索引遇“超出了配额”，已停止重复提交；原先已收录状态仍成立，站点地图本轮成功发现6页。新日期并不保证配额已经恢复。
- 每日巡检已保存且启用，首次自动运行仍NOT_RUN；不等同本轮持续开发或已验证无人值守数据取得。完整真实独立客户付款→交付→净结算→银行到账仍NOT_PROVEN。来源缺项、未验证排期及各疾病治疗总价不靠统一估值填补。
