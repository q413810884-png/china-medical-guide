# 搜索与多渠道获客

目标：让海外用户从真实需求搜索进入免费指南，确认资料覆盖后购买USD5/168小时查询权限；不销售医疗对接。不能把网址提交、收录、关键词曝光、点击、订单、成功付款和银行结算混为一项完成。

## 12 月 4 日获客改版候选

当前 Search Console 已结算窗口为 11 月 16 日至 12 月 1 日，共 8 次展示、0 次点击、无可用查询明细。Google 保留的首页标题还是旧版。先验新版公开指南的收录与查询，再按每篇指南的展示、点击和站内覆盖查询判断增量。搜索指标用 Search Console；已发布的视频观看数和站内来源动作分别记录。

| 搜索主题 | 首批覆盖的查询假设 | 承接 |
| --- | --- | --- |
| 官方预约 | book a hospital appointment in China with a foreign passport · China hospital appointment without a Chinese phone number · China hospital WeChat appointment | 预约指南回答护照、海外手机号不支持时向哪个官方窗口核实 |
| 费用与保险 | China hospital consultation fees · China hospital direct billing · foreign health insurance in China hospitals · China hospital admission deposit | 费用指南帮助比较直付、报销资料、押金和账单 |
| 英文就诊 | English-speaking hospitals in Beijing and Shanghai · hospital interpreter in China · English medical records in China | 英文就诊指南列出北京、上海官方目录及挂号、问诊、文件和随访的核对问题 |
| 行前准备 | China hospital waiting time · documents for a hospital visit in China | 行前指南解释预约窗口、检查、治疗和返程计划的区别 |

按一个用户问题制作一条短内容。开头直接给出问题，中段展示两三项可操作核对，结尾指向对应免费指南。品牌及首页关键词保留 China Medical Guide、中国医疗指南、China hospital guide for international visitors。四篇指南分别承接护照预约、费用和保险、等待与行程、英语问诊四类长尾搜索。

- YouTube Shorts、TikTok 英文稿问「Can you book a hospital in China with an overseas phone number?」画面依次展示 Passport / Overseas number / Official booking desk。旁白为「Check whether the hospital’s booking channel accepts your passport and number. If it doesn’t, ask the hospital’s official appointment desk about alternatives for that campus. Confirm the appointment before booking travel.」落到预约指南，分别用现有 YouTube、TikTok 渠道标签。
- Instagram 轮播标题为「Direct billing or pay and claim later?」四张卡写「Ask your insurer about the exact clinic」「Confirm authorization and what you pay」「Keep the itemized bill and receipt」「Track deposits separately」。落到费用指南，用现有 Instagram 渠道标签。
- 优酷中文宣传稿为「在中国看病，挂号有英文界面，问诊也能用英文吗？」画面按「挂号、问诊、口译、书面文件」展开，每一步提示向对应院区确认。优酷观看作为宣传数据记录。已有允许推广链接的 Facebook 或 Reddit 帖可复用同题文字，并明示来源方身份。

内容稿均为候选。渠道使用已获准的账号和具体素材，按各自发布边界执行。费用为零。验收时分开记录平台曝光、网站点击、覆盖查询、去重外部访客和实际付款。

## 11 月 23 日已发布基线

- 免费可索引页面从3个扩到6个：保留首页、conditions、language；新增预约、费用组成、时间与行程准备三个有独立用途的指南，不批量生成同义关键词页。
- content/acquisition-guides.json为新指南内容与来源。源网页核查日2026-11-23，7天复核窗口；责任人为经营者李越。正文是编辑清单，官方例子保留北京/上海/学生等适用范围；不把指南核查当医院资料刷新。
- 首页及各免费指南互链、独立title/description/canonical、Open Graph/Twitter文字预览、Article微数据。没有伪造评价、医疗资质或搜索富结果承诺，付费资料不对机器人放行。
- 站点地图只列6个免费公开规范URL。IndexNow密钥经用户明确授权，放Sites secret，不进源码或聊天；/indexnow-key.txt为公开所有权核验入口，不能列入站点地图。
- scripts/submit-indexnow.mjs默认DRY_RUN；只有--submit会发送6个已核对的免费URL，提交前检查实际200/index-follow。HTTP200仅证明收到，202仅证明待验证，均不证明收录或排名。IndexNow不向Google提交。
- content/acquisition-campaigns.json有YouTube、TikTok、Instagram、Facebook、Reddit五份英文渠道稿和带渠道标记的落地页链接。全部DRAFT_NOT_PUBLISHED/未选账号，未发布、未投广告、未发送私信；链接标签不等于已做转化统计。

## 搜索意图与承接

| 用户问题/关联词方向 | 承接页 | 信息边界 |
| --- | --- | --- |
| hospital appointment China foreigners / passport / WeChat | /china-hospital-appointments.html | 官方路径与材料问题清单；不保证护照注册或号源 |
| medical treatment cost China / inpatient fees / medical travel budget | /china-medical-costs.html | 费用类别与比较方法；具体目录收费证据需权限，不提供病种总价承诺 |
| medical care China foreigners / waiting time / travel preparation | /planning-medical-care-china.html | 区分预约、检查、治疗、恢复；不生成全国排期或个人疗程 |
| English-speaking hospital services China / hospital interpreter / English medical records | /english-speaking-hospital-services-china.html | 北京和上海官方目录、预约时的四类确认问题及中英文询问范例 |
| cataract / ENT / cancer / children department research | /conditions.html → 首页覆盖确认 | 14主题有限导航，不作诊断或适应证判断 |

## 当前证据与待办

- Google：先前真实Search Console已确认首页收录，站点搜索能看到旧标题；当日首页更新请求明确配额已满。本轮不得盲目重复该失败，也不声称所有关键词能搜到。新站点地图发布后需观察Google重新读取；没有自然点击/购买证据。
- Bing：当前浏览器停在账号登录选择，已交给用户登录。用户已批准IndexNow创建与公开网址提交，故该通知渠道可以独立于Bing后台登录继续实施。实际提交响应及已发布版本记在QA.md，不把准备代码当已提交。
- 社交：先选一个愿意公开使用的账号、确认本文件指向的具体稿件，再逐个平台发布与记录URL。不得冒充患者、医院或推荐医生，不用收益/疗效/更快更便宜等未经证实承诺。
- 每周查看搜索曝光/点击、免费指南入口及实际成功订单；逐项记录真实来源，未设置归因的订单保留unknown。当前未安装广告或第三方分析脚本。

## 验证与复用

npm test包含actual Worker免费页面/付费边界回归及IndexNow合成传输测试。正式通知命令：node scripts/submit-indexnow.mjs --submit；默认不带参数只读检查。不得输出所有权key或把API测试响应写成真实流量。

## 2026-11-23 发布与提交回执

v111已发布，public权限与真实购买配置保持，环境revision11只增加经授权的IndexNow验证值。六个免费URL已实际发送一次IndexNow通知，HTTP202：已收到，密钥验证pending；不证明收录/排名。终端预检仍遭Cloudflare403，不能把非浏览器访问等同人类浏览器或验证过的搜索爬虫。Bing账号登录及新版视觉QA仍待该浏览器归还控制后继续；不因此暂停已可执行的内容/代码/提交。

需要用户拍板的社交动作只有具体账号和逐条发布稿；当前五份稿件全部未发布。后续先选一条渠道做真实发布，再用实际帖子URL、落地访问、有效订单评估，不能以文案份数代替获客。

## 待审核的具体渠道稿（未发布）

以下YouTube/TikTok为脚本，尚未生成视频；Instagram为轮播文字，尚未生成图片；Facebook/Reddit为文字稿。不能把文案准备当成素材发布或获客。

### YouTube

Planning medical care in China? Research time and costs before flights

1. Could you be seen sooner in China? Start with evidence, not a travel promise.
2. Check the department, adult or child service and the official booking route.
3. A consultation fee is not the whole bill. Separate tests, inpatient items, deposits and travel.
4. A booking window is not a treatment schedule. Ask the hospital about your own arrangements.
5. China Medical Guide is an independent information directory. Read the free planning guide, then check coverage before buying USD 5 for 168 hours. No automatic renewal; applicable taxes are shown before payment. You contact hospitals yourself.

Research before you travel. Our free guide explains appointment, cost and timing questions; the paid directory provides published hospital records and available source evidence. We do not diagnose, book appointments or coordinate care. Missing information remains unknown.

落地链接：https://careatlas-china-liyue.exquisitegem1.chatgpt.site/planning-medical-care-china.html?utm_source=youtube&utm_medium=organic_social&utm_campaign=research_guides

### TikTok

China medical travel: three things to check first

1. Time: separate an appointment window from investigations, treatment and recovery.
2. Money: separate a published consultation fee from the complete trip budget.
3. Access: check documents, language and the hospital’s own booking channel.
4. We sell organised information, not hospital bookings. Start with the free guide and check directory coverage before purchase.

Independent China Medical Guide. USD 5 / 168 hours, no renewal, plus applicable checkout taxes. No appointment or treatment guarantee. Free planning checklist at the linked guide, where external links are supported by your account.

落地链接：https://careatlas-china-liyue.exquisitegem1.chatgpt.site/planning-medical-care-china.html?utm_source=tiktok&utm_medium=organic_social&utm_campaign=research_guides

### Instagram

Before medical travel to China: a better research checklist

1. Could you be seen sooner? Separate an appointment window from a personal treatment schedule.
2. What will it cost? A consultation fee, inpatient deposit and final bill are different amounts.
3. How will you book? Check the official channel, documents and adult or child service.
4. What language is available? Confirm the actual service and any interpreter charge.
5. Read our free guide. Check information coverage before purchasing seven-day access. Independent information only; you contact the hospital yourself.

Save this planning checklist. China Medical Guide organises publicly sourced hospital information; it does not provide care or bookings. The paid directory costs USD 5 for 168 hours, without renewal, plus applicable checkout taxes. Complete prices and waiting times are not available for every record.

落地链接：https://careatlas-china-liyue.exquisitegem1.chatgpt.site/china-medical-costs.html?utm_source=instagram&utm_medium=organic_social&utm_campaign=research_guides

### Facebook

Researching a hospital appointment in China with an overseas passport?

Check the official campus and department, whether the booking channel supports your document and mobile number, and any first-visit or guardian instructions. Language availability must be checked separately. We maintain China Medical Guide, an independent paid information directory; we do not reserve appointments or contact hospitals. This free guide explains the research steps and links the official local sources. Hospital records are available through USD 5 / 168-hour access, with no renewal and applicable taxes shown at checkout. Read coverage and unknowns before buying.

落地链接：https://careatlas-china-liyue.exquisitegem1.chatgpt.site/china-hospital-appointments.html?utm_source=facebook&utm_medium=organic_social&utm_campaign=research_guides

### Reddit

A checklist for researching hospital fees in China without confusing an item price with a full budget

Disclosure: I maintain China Medical Guide, an independent paid information directory. This is our free planning guide, not a patient story or a clinical recommendation. For each fee, record the clinic category, campus, unit, date and exclusions. Keep consultation, tests, inpatient items and travel separate. A deposit is not the final bill. Keep unknown amounts as unknown, and ask the official hospital contact about the actual scope. The guide links its local government sources; it does not establish a national price or waiting time. If commercial links are not permitted here, do not post this draft. Paid directory access is USD 5 / 168 hours, without renewal, plus applicable checkout taxes. We do not book or coordinate care.

落地链接：https://careatlas-china-liyue.exquisitegem1.chatgpt.site/china-medical-costs.html?utm_source=reddit&utm_medium=organic_social&utm_campaign=research_guides

## Beijing city-intent guide candidate

The standalone Beijing guide addresses the English Jingtong entry, passport and mobile verification, a published hospital contact when online registration fails, and the details to save before travelling. It uses two Beijing municipal sources reviewed on 2026-12-04. The first-visit questions are editorial prompts for the hospital. No care, slot or language is guaranteed. Track the exact page and actual search terms in Search Console after publication. This candidate has no production, indexing or traffic evidence.

## 2026-12-07 海外搜索基线及第一轮验证

本次用已登录的 Search Console 只读查看该站网页搜索效果。2026-11-28 至 12-04 是报告当时最新的完整七天。全站展示 5、点击 0、CTR 0%；网页明细全部为首页，国家/地区明细全部为美国。热门查询无可见行。扩大到报告可见的 11-16 至 12-04，共 8 次展示、0 点击。12-06 的 YouTube 回执已记录频道首链及两条引导评论，本次不重复发布。

候选在首页首屏直达免费预约和费用指南。两页均提供可展开的双语窗口问句，预约页直达北京与上海的护照指南。收费内容、医院清单及支付条件沿用原候选。来源复核日期与本次编辑日期分开。

首次商业观察以获准发布后的第一个完整七天为窗口，待 GSC 数据完整后按同一资源、网页搜索、相同地域口径汇总。先看中国大陆以外的自然曝光是否超过 5 次，是否获得至少 1 次海外点击且 CTR 大于 0%，再看浏览指南、检查覆盖、打开解锁及服务端付款。同步单列美国以便与本期对照。微小样本仅作为初步信号。展示和点击来自 GSC；站内日签名与支付台账不能识别某一位搜索者及其需求。数据不足时记录实际值和观察窗口，再决定是否改标题、内容或渠道。
