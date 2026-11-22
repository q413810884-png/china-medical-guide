# Launch readiness — partial, updated 2026-11-21

## 用户最新范围：轻量付费信息平台

首发只提供中国医疗信息查询；不销售医院对接、代约或人工报告，不新增医院外联。交付是168小时全站查询，不把逐家电话/医院回复作为上线前提。公开来源、适用范围、日期、缺项与过期标识仍需准确；真实收款的商户资格、访问、退款及售后验收仍不能省略。以下旧“人工交付/对接”关卡不是当前首发要求。

## 当前判断（2026-11-21，优先于历史快照）

最新v102（2026-11-22）：购买衔接依据服务端状态，关闭/故障/已购/未决订单各有保护；正式政策可在完整审核配置后生成，当前未批准。现网免费筛选页实际核实Sales closed，LIVE接口503，public/env revision4未变，真实收费未启用。首页仍免费预览，当前不存在真实付费商业闭环。

2026-11-22搜索获客进展：Google实际网址测试确认新conditions页可编入索引；单页请求索引出错未成功，但站点地图重新提交成功，Google已读取37页。旧概述0点击/0索引报告数据截至11月16日，不能当今天实时状态。新页真实排名/访客搜索点击仍待验证。Dodo稳定状态仍审核中，正式收款与实际结算未通过。

2026-11-22待上线候选：已本地实现免费疾病/成人儿童/科室覆盖确认→权限说明，服务端门禁保护具体医院资料；免费脚本仅科室可用性布尔值，不含医院名称、电话或费用。预算新增参考汇率、可调10%预留和用户输入旅行/停留天数，未知项目不当零。门禁仅在原付费模式启用时作用，当前现网仍免费预览，未启用真实收费。Dodo批准、收款信息更正、正式主体/留存政策与真实付款退款结算仍未通过，五项整体PARTIAL，不能宣称已全部落实。

最新v100已发布：source a59382f502d7eda3b58e44f14c264969975109cb，deployment appgdep_6b01b75e0b708191a142fbc343b73ede，public/env revision4不变。隐私页可下载本站账号正式记录；托管当前账号200/0订单、匿名401、匿名伪造平台身份头401、query账号选择400，响应no-store。导出不删除数据，不包含平台/Dodo/Gmail/历史TEST全部记录，不证明完整隐私请求或真实商业验收。

上一公开版本v99（已由v100替代）：源码4b6497577d769be3406adb00900d5b7bce621f04，部署appgdep_6b01b502766c8191aa449a2cc0eff5da成功，环境revision4未变、public未变。新增四类客服草稿入口、隐私数据流说明及政策/客服阅读UI。线上真实浏览器400px核实四入口、无横向溢出；隐私页200且新说明存在；正式支付status503/sales_closed。当前GitHub私有快照备份已完成，但正式政策留存/删除、Dodo审核与更正结果、真实付款退款结算和海外验收仍未完成。

最新后台复核：用户授权填报并提交后，Dodo显示“We're reviewing your details”；Product Information与Bank Verification为Recorded，Personal Information为Approved。此前社交链接阻止送审的状态已被本次实际提交替代；尚无商户准入或结算批准。真实收费继续关闭。提交的银行所在地字段曾沿用证载居住地，与用户所述开户支行城市不同，含义及更正路径需核实；第三方CNAPS与姓名拼音也不等于银行已确认。不得将任何证件、卡号、完整住址写入仓库或验收日志。

## 历史快照（v98及更早，不作为当前阻碍或备份状态）

网站当前已至v98；0006三张正式空表与关闭态接口经用户授权部署，环境revision4，未启用真实收费。购买、权限、退款失败恢复、到期复购、访问页面统一的代码和本地合成路径已有证据；正式订单表仍空，托管LIVE资金/恢复/真实客户交付未验证，不能标为商业闭环完成。详细最新版本及证据见QA.md，准入记录见PAYMENTS.md。

关键外部阻碍仍是Dodo社媒留空阻止正式送审、人工受理/豁免无回复及后续身份/结算。用户不提供社媒/公司资料的决定不变，没有追加发送。经营者公开披露、正式政策/隐私处理与激活验收仍待落实。GitHub私有备份的四项验收门槛尚未达到，不能用本地支付测试替代。

内容方面30院/12城市、28预约guide、9院58费用项；v95已新增上海儿童分院区门诊/住院联系方式与语言原站证据、北京地区预约材料说明，纠正瑞金已发邮件记录。上海儿童公开核实邮件已按用户单次授权发送（1a1fc8a4ab9778ec），尚无回复；BCH费用/外国儿童具体监护材料仍未知、官网重取403；四项整体仍PARTIAL。

## 历史验收状态（v91，以下不代表当前版本）

用户已授权一次正式产品审核提交，但Dodo社媒留空被“必须是有效 URL”校验拦截，仍草稿/0/3，未送审成功；按授权边界停在校验处。用户不提供社媒、不使用公司资料，不能伪造链接或绕过表单。用户随后明确授权一次人工受理/字段豁免询问，已发送至原compliance线程（message 1a1fc2f9b247e1d1），重读SENT确认，此刻无新人工答复。开启收费的关键外部阻碍是正式产品审核未送达/通过及后续个人身份与银行验证，不能把草稿、邮件或TEST通过说成商业闭环。

v91已部署：用户正式采用USD5/168小时/不续费及税费付款前展示，网站按已批准拟首发方案显示，仍保留preview/liveSalesApproved=false/销售关闭。完整npm test通过；匿名五政策页200，400px均385/385无横向溢出，offer价格/税费及退款剩余期限规则已实际读取，无checkout链接。没有真实收费或正式商品创建。

用户不提供审核用社交主页、不使用公司资料。Dodo个人业务类型及产品草稿已从后台正常GET响应核实持久保存；草稿社媒为[""]，描述如实说明不提供，未伪造链接。刷新显示主体选择并不证明后台丢失，前端根因未定。尚未正式提交产品审核，0/3；现正请求一次具体送审授权，未代填KYC/银行。平台准入、正式结算/公开经营者披露、正向托管失败退款恢复和真实客户完整购买验收仍未通过。

v90已按明确授权部署0005 TEST迁移并开启独立恢复开关（环境revision4）。托管新审计表0行，两张TEST表旧3订单/3事件旧列逐项不变，旧refund_id均NULL；demo旧2行可读取投影一致，但其中一条长快照被管理工具截断，完整blob逐字比对NOT_PROVEN。真实登录账号订单200/开关true；实际点击原已成功退款订单恢复→409/writesPerformed=false，访问仍403/不返回医院资料；匿名订单/恢复401。退款失败后恢复的正向链路仅在本地HTTP/SQLite/Chromium验证，真实Dodo失败退款及托管正向恢复仍NOT_PROVEN。网站继续免费预览，真实收费关闭。

Dodo产品准备已继续：依用户确定的个人主体进入验证，页面提示业务类型更新成功，整体仍0/3。已填写网站、业务范围、即时访问、人工维护与医疗内容披露、API/SEO/Beta等；未勾准确性确认、未点保存草稿或保存并继续。正式价格及审核用公开社交链接待用户答复，身份与银行验证仍锁定。人工准入线程仍无具体批准，不能宣称正式开户完成。

v89补北京儿童医院的北京市政府英语服务列示及独立原文链接，明确不能保证具体医生/翻译安排与价格。匿名现网200、1200px/400px无横向溢出，国际部联系入口、费用未知提示保留；完整自动测试通过。合成资料交付v3语言改partial，四项仍未全部确认。用户授权的一次瑞金公开资料核实邮件已发送并重读SENT确认；message/thread 1a1fbc598b2d0501，不证明收件/答复，未获追发授权。Dodo仍只有转交团队确认，收费关闭。

v88已发布：瑞金补上海市政府法文目录列示的五种语言及与旧英文目录住院楼层的冲突；保留两来源并要求确认病区，不等于翻译预约、材料或费用已核实。匿名现网200、400px及1200px无横向溢出，电话/邮箱原入口保留。独立预约仍28/30。09:30 Search Console说明页未收录，实际抓取可索引，申请提交返回错误；没有成功提交确认。完整资料及真实商业闭环仍PARTIAL。

v87补北京普通公立门诊职级与住院诊查官方区域规则，不按医院报价计数。首页/北京医院详情→说明页、桌面/400px表格及三个来源通过。BCH交付稿v2费用改partial，只增加地区参考，具体国际部/医生/住院总价仍未知；语言仍unavailable。真实收费和原四项完整验收未因此完成。

v86补权限页ChatGPT登录链接及售前账号要求，匿名实际点击到官方登录页；五政策页200且Sales closed。只验证跳转，不升级为海外普通账号登录/恢复或真实购买完成。Dodo新增转交团队确认（1a1fba6eaf454db7），尚无具体人工资格判断/批准；不再重复外发。

用户已授权追加一次人工准入邮件，并已发送至Dodo原线程；message 1a1fba65610cead9、重读SENT及授权正文通过。该外发授权阻碍已解除并用完；人工准入答复、商户审核、结算及真实销售仍未完成。未发布新网站或开启收费。

当前商业关键路径（以下01:47为授权前快照，追加邮件现已发送）：Sites仍public/v85；Dodo验证页仍TEST、主体未选、Continue禁用，正式准入/商户验证未完成。USD5/168小时只获预览测试批准，不能由工程测试升级为真实销售。原一次初始准入外发授权已用；更新为14主题的人工补充邮件已在PAYMENTS.md备妥，本轮重新呈现尚未确认的具体授权，未发送。没有因该决策点暂停总目标或把它标为完成；真实收费、正式主体申请及医院外联仍各有权限边界。后续先推进准入/必要授权及四项资料验收，避免用新增小版本替代商业关键路径。


v85修复目录检查失败被误归未知支付的根因，原请求可安全恢复；本地浏览器/SQLite/HTTP替身通过。托管旧needs_review保留、表数据不变。未在真实Dodo环境故意制造商品错误，未声明该分支托管验收；正式收费仍关闭。

v84补BCH原站国际部与普通门诊指南，儿童ENT目录匹配不再为空；400px匿名查询→详情已验。四项实际查证合成交付稿2项partial/2项unavailable，未达全部资料验收；GitHub私有备份前置门槛不因此通过。

v83已实际验证原Dodo拒付会话自动只读查到付款编号、完整核验为failed；DB无写入。无会话ID的异常仍待人工证据，不能认为全部未决支付已解决。

v82补已打开付费HTML的期限及退款状态复核；本地浏览器定时到期/回页退款/服务失败关闭已验。最长60秒轮询不是即时推送，也不是下载数据追回机制。正式收费仍关闭。

v81修复有效权限账号在隔离付费模式下首页无法进入疾病查询的缺口。本地内存SQLite合成支付事件+真实浏览器通过；现网免费预览未改，匿名订单接口401。生产权限表/门禁/正式收费仍未启用，需要正式审核及上线授权，不把TEST权限并入正式库。

v80疾病导航14主题，补ENT/心脏/骨关节炎多个科室选择；匿名现网5条成人路径及儿童无匹配说明通过，400px无横向溢出。不是临床推荐或个体诊疗，不改变真实收费关闭状态。

v79补瑞金国际服务政府来源邮箱、英语服务及楼层/时段；实际联系入口渲染已验。v78新增测试订单API未决/有效权限保护，既有账号并发新请求409、旧请求200复用，TEST表逐行无变化。尚不解决旧付款链接取消、人工关闭未决会话或真实商业验收。

v77已统一公开服务入口并更新疾病导航隐私说明，36个公开内容页与五政策页线上读取通过。当前Dodo国家名单包含China但并不证明本业务获批；人工/医疗/健康/预上线限制需整站人工判断，已准备如实披露的补充邮件，授权尚待答复。PIF/KYC、正式品牌/结算及真实商业验收未完成。

v76落实疾病优先主流程，首批10个有来源的大类科室导航主题；实际浏览器完成肺癌→成人肿瘤科→3个科室匹配医院→医院预约/费用/联系页。不是病例适配、诊断或质量排名，更多疾病与儿童专病仍未覆盖。输入不入URL/存储，返回清除匹配。收费及完整商业验收仍PARTIAL，未因此触发GitHub四项验收门槛。

v74已部署三院官方预约增量及中山联系/材料纠正。独立预约指南28/30；瑞金与湘雅仍未确认。当前费用9院58项，并非完整收费库。实际未登录浏览器可读公开医院页及offer；测试订单API401。四项完整用户验收与真实商业闭环仍PARTIAL。

2026-11-20 v73新增受限TEST订单只读对账入口与人工处理分支，已用既有Dodo退款/拒付交易及错单实际验证，DB前后保持不变。缺回调/退款失败分支已有本地测试与人工重放指引，自动对账、告警和真实补偿未完成。客服邮箱同邮箱收发自测已通过，海外送达与负责人真实履约仍待验收。

- 已完成托管追加两张TEST表，旧订单稳定字段摘要未变。
- 已实测Dodo TEST拒付→无权限；成功→168小时/30院；重复回调→不续期；全额测试退款→撤权；退款后旧成功重放→200/不复活。仅合成账号资料及TEST资金。
- 完整商业闭环仍PARTIAL：正式商户准入与大陆个人结算、品牌/运营主体披露、人工咨询收件回复、退款失败补偿、漏回调对账、海外真实设备/目标用户验收未完成。GitHub私有备份约定的四项验收门槛尚未全部通过，未上传。
- 网站继续公开免费预览，真实支付门禁未启用。最新故障、部署和证据详见QA.md。

## v65历史状态

2026-11-20用户确认：四项验收完成后，将源码备份至GitHub私有仓库。该授权不改变Sites主源码/部署来源；四项尚未通过，当前未创建或上传GitHub仓库。连接的GitHub账号只读检索未找到名含careatlas的仓库，不等于不存在其他名称的项目。

完整业务验收仍PARTIAL：受控登录已恢复，旧测试订单托管写读及下载/模拟退款路径已验证；Dodo已回AI客服说明但未正式批准；榜单已按用户决定改为官方外链（最新部署证据见QA）。原站v65保持公开预览；下列公开功能和资料范围仍是PARTIAL，不能标为商业闭环完成。最新替代入口排查见QA。

- 原Sites项目保持公开免费预览，最新v65已部署；未启用真实支付、付费门禁或医院外联。当前源码及证据以QA.md对应版本为准。
- 线上v65实计30院、12城市、30院独立联系记录、25院预约指引（渠道说明已读取，外籍实际挂号未验证）、9院58条费用证据、17条行政指南来源。这些是资料覆盖数，不是确认接诊/电话接通/当前有效报价数。
- 已有城市/专科/中文搜索、收藏证据对比与下载、未发送请求草稿、官方联系跳转、七天权限本地路径、报价输入预算、50国单方面免签期限查询、57国/65口岸过境清单及61国海南名单。名单匹配不构成入境许可；预算是输入算术，不是治疗估价。
- 完整回归最近通过；本地/线上真实Chromium证据分别记录，不能合并称商业闭环。真实账号下旧TEST ONLY托管订单写读已证实，支付商沙箱、七天托管购买、真实收费/退款/送达仍未证明。
- Google首页实际收录已验证；特定关键词可见仍NOT_PROVEN。2026-11-20晚受控登录恢复，首页URL检查显示已收录；站点地图重提交显示成功，但发现数仍24，其他页面收录/关键词排名未知。托管测试订单已完成写读及模拟流程；七天付款权限没有托管证据。早先401属于登录恢复前。
- Dodo本业务准入/大陆个人结算及价格/退款/运营责任仍待落实；一次准入询问已获授权发送，发件箱读取验证见PAYMENTS.md。不得借用DUO视频商品替代本业务准入，不得自动联系外部。
- 35项原需求仍未全部覆盖：其他目标城市/新增国际部、完整临床科室/价格、乐城、JoyDoctor App逐项实测、实时号源/小程序唤起、跨境随访与完整运营仍有缺口。当前整体PARTIAL，不能交付为“已收费并完整打通”。

## 历史收费产品缺口复查（2026-11-16快照，已被顶部当前状态更新）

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

## 历史能力快照（以下旧数量和索引配置不代表当前版本）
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

## 2026-11-17 Google 实际站长操作

从浏览器临时下载目录找到原始53字节文件（随机UUID文件名），不再要求用户重复传文件。已加入原始 googlea904a654921ce9e6.html 并通过八套回归，v17部署成功，源提交 b7191e321c1adf9208f0ea2328fa78952bdd0f98。普通浏览器读取验证文件内容正确。

实际进入已登录Google的医疗指南资源后台，并提交 /sitemap.xml。Google显示“已成功提交站点地图”，随后表格显示状态“成功”、已发现网页24。首页URL检查显示尚未收录，已触发“请求编入索引”，提交结果另行核验。站点地图读取成功不代表24页均收录。不修改CuePilot站点或资源，使用现有浏览器医疗指南专属标签定位操作。

Google站点地图后续状态已实读：成功，24个网页，读取日2026-11-17。首页“请求编入索引”返回“提交您的索引编制请求时出现了问题。请稍后重试。”没有成功入队证据；不能归因于本站代码或平台拦截。正在另行进行实际URL测试。此前用户截图里的随机下载文件位于浏览器临时 artifacts 目录；仅查 Downloads 和 google*.html 会漏检，后续先检查浏览器下载实际位置再要求用户传文件。

最终实测：2026-11-17 16:07（Asia/Shanghai），Google“测试实际版本”显示“网址可编入 Google 索引”“网页可以编入索引”。再次请求首页索引后明确返回“超出了配额”“今天已经超出了每日配额，请明天再尝试”。停止重复提交；未建立定时任务。Google已读地图24页，首页可索引，但实际收录与排名仍未证明，Bing未完成。

## 2026-11-19 Google 一次性复查

## 2026-11-20 v18 已发布

v20后Google复核：当前可操作Chromium打开本站Search Console资源地址后跳转/search-console/about，未取得已登录管理会话。没有再次提交索引；此前Google搜索429不能证明是否收录。当前Google验收需要恢复该资源的实际登录会话，不能用Sites身份、所有者服务令牌或普通浏览器打开本站来替代。

Sites 保存版本18，源码123ce68a6a4c92a3d96742a608a3e3ee6d648e94，部署appgdep_6aff4a25fc5881919b717e8b585d349e返回succeeded。保留public权限及env_set_revision=0，未开付费开关或迁移权限库。真实Chromium打开线上/hainan.html成功，快照page-2026-11-19T19-13-49-274Z.yml。发布前npm test与test:access通过。本次发布不证明Google收录、托管登录付款、真实支付或医院业务闭环。

## 2026-11-20 原始35项逐项验收（v60当前审计）

原清单标题称32项，实际编号至35，保留全部范围。本表替换旧v47快照；旧执行证据保留于QA及版本历史。当前源码实计30院12城、30条独立联系、22条预约指南、5院保险字段、9院58条费用、17指南。预约旧统计23已纠正；资料数量不证明接诊、现价、直付或可售。

| 项 | 需求 | 当前证据与未完成范围 |
|---|---|---|
| 1 | 医院总量 | PARTIAL：30条有来源资料；全国850家/57城统计及完整名录未证明。 |
| 2 | 城市 | PARTIAL：北上广深、成都、武汉、天津、长沙、重庆、南京、南通、西安共12城；不证明每城完整专科覆盖。 |
| 3 | 新国际部 | PARTIAL：南通官方试点公告、天津/武汉/重庆资料等；江苏四院、广东25家及其他地区未逐院核完，南京国际公告仍未完整读取。 |
| 4 | 各院国际科室表 | PARTIAL：服务类别和部分国际科室描述；普通科室目录、旧介绍不作为当前完整国际开诊表。 |
| 5 | 专科声誉 | PARTIAL：按用户明确选择移除14院15条名次数据，改官方外链查询；仅保留有独立医院/政府来源的服务分类。未取得榜单引用授权，也不提供质量评分。 |
| 6 | 民营/国际医院 | PARTIAL：嘉会、和睦家、北大国际、西安高新等；外籍患者数量/占比未逐条核实，不用作获客承诺。 |
| 7 | 乐城 | PARTIAL：海南页4类官方规则；具体机构、库存、临床适用和价目未核实，不发布607等数量为事实。 |
| 8 | 中医细分 | PARTIAL：嘉会历史针灸收费示例；推拿、膏方、艾灸跨院项目库未补齐，项目不定位为仅中医。 |
| 9 | 儿科/耳鼻喉 | PARTIAL：分类筛选、收藏及证据对比可用；不是当前专家/完整治疗价格横比。普通专科不等于国际部可预约。 |
| 10 | 地址/接诊时间 | PARTIAL：30条独立联系来源，部分院区号码/时段；未逐院电话核实，未确认全科室/语言/节假日安排。 |
| 11 | 定价规则 | PARTIAL：区分普通/特需/国际，南通官方公告明确其独立服务自费/商保；不推广为全国统一规则。 |
| 12 | 项目价格 | PARTIAL：9院58个选定单价，有来源、范围及日期字段；包含历史/未定生效日期，不是全量现价。 |
| 13 | 手术总价 | NOT_PROVEN：搭桥/支架美元总价未取得逐项官方完整报价，不发布为本项目报价。 |
| 14 | 药价/CAR-T | NOT_PROVEN：99万元、只有中国有、中美价格比未证明，不录入为治疗/费用结论。 |
| 15 | CT/MR/PET-CT | PARTIAL：南通6个官方全院影像单价及嘉会历史示例；非国际报价、完整检查账或项目可预约证明。 |
| 16 | 住院/床位 | PARTIAL：港大等床位、住院诊查、护理分别列项；空床、个案适用、当前费用及完整住院账未知。 |
| 17 | 自费/保险差价 | NOT_PROVEN：5院保险字段不证明同项目价差、个人承保或可直付。 |
| 18 | 总预算 | PARTIAL：报价输入算术/币种/押金分离通过本地测试，页面线上可访问；不替用户估算临床或旅费，不自动换汇。 |
| 19 | 过境国家清单 | PARTIAL：57国、65口岸及24地区表；另有独立50国单免查询，不能混用不同政策。 |
| 20 | 就医目的适用 | PARTIAL：按具体政策标注医疗/陪护范围及须确认项；不由国籍匹配批准个案入境，不建议伪装旅游目的。 |
| 21 | S2就医 | PARTIAL：具体使领馆官方材料指引；非全球统一材料表、签证批准或独立医疗签证结论。 |
| 22 | 医疗居留 | PARTIAL：NIA特定条件提示；不是自动S2转换、保证一年或医院批准延期，个案未办理。 |
| 23 | 海南免签 | PARTIAL：61国查询及区域/目的范围有官方依据；个案入境和临床服务可用性未证明。 |
| 24 | 陪护签证 | PARTIAL：特定申请地材料要求和陪护待确认提示；不推广全球，不替家属判定资格。 |
| 25 | 口岸/区域 | PARTIAL：65口岸/24地区逐行表及查询有测试；不构成全中国自由活动或服务运行保证。 |
| 26 | 预约入口 | PARTIAL：源码实计22条指南，官网、小程序/APP说明、部分直达网页；注册、真实号源、排号、预约成功均未验证。 |
| 27 | 外籍注册 | PARTIAL：南京普通路径护照说明、华西图示、中肿国内号码限制等；全院海外SMS、护照/儿童监护路径未实测。 |
| 28 | 翻译规范 | PARTIAL：按医院来源限定材料要求；无“全部须盖章/自译都拒绝”证据，不提供统一法律结论或翻译承诺。 |
| 29 | 病历摘要 | PARTIAL：离线空白提纲及材料准备页；无上传功能，不替医生总结病历、不保证接收或译文合格。 |
| 30 | 多语服务 | NOT_PROVEN：实际语言、收费、时段仍缺跨院核实；医院自述不等于实际可用译员。 |
| 31 | 医院支付 | PARTIAL：国务院一般说明及医院具体来源；外卡、实名、限额、现场支付没有实测，增长74%未证明。 |
| 32 | 商保直付 | PARTIAL：5院字段及保险商官方网络/名单类型指引；无个人担保、真实结算或行业不足三成结论。 |
| 33 | 疗程/停留 | PARTIAL：行政问题、预算、延长停留提示；治疗时长、出院、适航由临床团队判断，无个案计划。 |
| 34 | 交通/住宿 | PARTIAL：院址、少量官方交通起点及协调服务描述；无跨城机场路线/住宿实时可用性或预订服务。 |
| 35 | 回国复查 | PARTIAL：嘉会医院自述路径、可选择的随访/收费/交接问题及真实未发送草稿下载；未安排或交付跨境随访。 |

### 商业与完整用户路径的独立门槛

- 七天访问：本地合成支付事件、退款撤权、SQLite重启和可选服务端资料门禁通过；真实托管账号业务读写、支付商事件NOT_RUN。DB绑定/既有表列名只读存在性已补证，不等于订单路径通过。默认仍公开免费预览。
- 托管订单：v60本次浏览器重查两个接口均401/no-store；tab8仍为OpenAI登录页，tab6为Search Console介绍页。本轮未创建订单；托管表曾读取到1条既有测试记录，不能据此证明业务正确。待受控窗口真实登录，不能伪造身份绕过。
- Google：v60本次浏览器逐页36个地图URL均200、单一self-canonical/description/h1、唯一title及无noindex，证据.local-demo/evidence/public-crawl-v60.json。普通curl曾遇Cloudflare403，不能据此推断Google爬虫状态；实际索引/关键词搜索NOT_PROVEN，最终提交入队未证实。不能保证收录时间/排名。
- 收款：大陆个人、7天全站、售价未定。Dodo准入、结算路线、独立商品/沙箱、真实退款/收据/客服均未完成；一次外发准入询问已获授权并发送，等待平台回复。
- 维护：有逐项来源指纹、7天队列、离线回执与局部实际核查；没有已承诺并持续执行的运营负责人、维护预算/时限。重新构建不是重新核查。
- 竞品：JoyDoctor商店描述已读，未安装/登录逐项实测。报道未提不等于没有；免费安装不等于业务无收费。
- 法律/隐私：服务边界提示有实现，目标市场、经营/税务、内容权利、退款与数据保留需专业确认；未作法律结论。

**下一步顺序：**先完成已请求的受控窗口登录后托管读写；同时可独立继续官方科室/价格/城市证据补齐。涉及外联、平台申请或销售必须有对应授权；最终定价、售后与运营责任需用户决定。上述任何单项通过均不把整体标记完成。

2026-11-20 深圳儿童联系证据重查：政府桌面 post_9384153、移动 mpost_9384153、医院 www.szkid.com.cn、政府英文 municipal 目录均取回超时。官方检索摘要出现总机83936101，但尚无本次完整页面读取证据，不提升为 verified contact，不更新时间戳，不采用第三方科室电话。招聘/接访等官方号码用途不符，未充作预约电话。保持该院联系与预约待核实；本次失败属于来源读取，不归因于本站代码。

本地付费模式浏览器增量：LOCAL_INFORMATION_PAYWALL=1、4176、合成身份。首页覆盖清单正常；已退款时医院详情403且有权限检查入口。创建独立 browser-second 合成交易后，权限页显示21家，中文搜索“深圳市儿童医院”仅1条，点击详情成功，再点击 Next steps 成功进入 journey.html。深圳儿童详情在400 CSS px下 documentWidth=385、viewport=400，无横向溢出。原 LOCAL 退款事件未删除，新交易保留。该证据不覆盖真实支付、托管身份或原生手机。

2026-11-20 01:09（Asia/Shanghai）重新核查：搜索工具对 site: 域名及精确站点名均无结果；独立 Chromium 直接访问 Google 搜索触发 HTTP 429 /sorry，未绕过，因此 Google 当前收录结论仍 INCONCLUSIVE。相同浏览器直接打开线上首页成功，标题为 China Medical Information & Liaison，快照 `.playwright-cli/page-2026-11-19T17-09-39-128Z.yml`；工具抓取失败不能推导为普通浏览器访问失败。没有再次申请索引或部署。

2026-11-20 本地 Chromium 权限页面实测：4174 预览通过合成身份与本地磁盘库，初始无权限；运行 `node scripts/access-fixture.mjs paid` 后点击 Check my access 展示医院资料/来源/联系方式及到期时间，随后 `refunded` 再检查则清空资料并拒绝访问。两条 LOCAL-ACCESS 合成事件保留在 .local-demo/test.sqlite，无支付平台调用。4175 用 LOCAL_ACCESS_ANONYMOUS=1 启动，点击检查返回未接收登录身份提示。页面/接口局部路径已有真实浏览器证据；公开 app.js、目录与详情仍包含资料，尚非全站付费墙。新增到期清空/切回重检逻辑目前只有模拟测试证据。无线上部署。

七天权限本地增量（2026-11-20）：规则、独立 SQL 事件表及读取适配器已纳入构建。`npm test` 包含规则、接口、磁盘 SQLite 与构建产物联合测试：有效合成付款可经生成 Worker 取得 21 条资料；同笔退款写入后关闭/重开数据库，接口返回 403；未配置独立 INFORMATION_ACCESS_DB 返回 503。全部测试退出 0。未部署/迁移线上数据库，未接支付回调或付费页面，公开资料仍可读取，不能称为完整付费墙或真实购买闭环。

2026-11-20 本地回归：在原 `.sites-checkout` 运行最新 `npm test`，退出码 0；覆盖内容门禁、21 家医院渲染、模拟订单/退款、临时 SQLite 持久化、报告和人工核实工作表。构建按当前日期刷新来源清单，协和的日期相关费用进入历史价格队列；这不是重新核实来源。生成文件变化为 `content/source-manifest.json` 与 `dist/server/index.js`，未部署。托管登录订单、七天全站购买权限、支付商沙箱和真实收款仍未验证或未实现。

22:27（Asia/Shanghai）在已登录的医疗指南 Search Console 资源中复查首页。Google 索引记录仍显示“网址尚未收录到 Google”；同次“测试实际版本”显示“网址可编入 Google 索引”“网页可以编入索引”。22:29 仅触发一次“请求编入索引”，界面随后暴露“再次提交请求”状态；浏览器被本机另一任务切走，未取得最终入队确认弹窗，因此请求结果记为 PARTIAL，而非成功收录。当前可确认的是页面技术上可索引；实际收录、关键词排名及搜索结果可见性仍为 NOT_PROVEN，不重复提交。


### 当前部署补充：v21（2026-11-20）
两篇公开指南preparation/hainan已修复noindex并加入地图，线上真实响应核验通过，地图现26URL。Google先前发现24页为历史记录，尚未在已登录Search Console中核验新地图读取数。当前受控会话无Search Console管理登录，提交重试NOT_RUN；Google实际收录NOT_PROVEN。部署与测试详情见QA.md v21记录。原有早期“尚未授权索引”的描述已被后续用户公开发布授权取代；真实支付、外联仍未授权。


### 华西图片预约指引复核（2026-11-20）
官网96243预约页链接的四张2026/05/28图片已下载至/tmp/careatlas-wch-evidence并逐张视觉读取。内容含英文系统语言、华医通国内应用商店、邮箱验证码注册、护照电子健康卡及登记号、国际中心预约电话028-85422408和邮箱。官方支持FAQ仍称新App准备中，与具体图片指引不同；展示差异，不将图示当实际注册成功。Google Play当前可用性、境外手机号、监护人、App/预约实际路径NOT_RUN。未安装App、提交身份信息或联系医院。

## 榜单外链决定（2026-11-20，已实施）

当前官方fdygs.q-health.cn首页及homePage.aspx均声明转载/引用榜单内容数据需研究所书面同意；项目文件未找到授权记录，不作法律效力结论。官方入口本次最高列2023；这不证明没有其他更新版本。变更前14院15条specialties含该榜名次，天坛主来源亦是榜单；public/app.js、服务端医院页、对比下载、测试样本会复制相关内容。

用户明确回复“没有授权，改官方外链查询”。已在v63公开脚本、Worker医院页、对比/新下载及旧订单新报告中移除名次，提供官方首页外链；科室筛选保留独立来源支持的9类。30院、费用和联系方式保留，榜单专属分类撤下；构建门禁拒绝排名字段。实际线上38响应和下载文件均通过验证，见QA。未联系权利人、未改变生产订单；已有下载及私有版本历史保留，不能自动召回。付费信息使用范围及既往发布处理仍需专业确认。

托管前置补证（v53）：Sites只读概览确认DB及demo_orders/deleted_test_requests实际存在、结果无省略；不证明完整Schema或登录业务。未读取订单行/未迁移；本次受控浏览器接口仍401，七天事件表未在DB概览中出现。

托管列名补证：原生只读工具确认订单10列、删除回执3列与迁移列名一致。最小页已返回1条既有测试行，未展示/保存其单元格，未判明来源。不能声称线上没有测试记录，也不能据此声称当前真实账号流程已通；本轮未写入。类型/约束/索引及登录路径仍待验证。
