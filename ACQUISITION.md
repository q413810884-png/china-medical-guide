# 搜索与多渠道获客

目标：让海外用户从真实需求搜索进入免费指南，确认资料覆盖后购买USD5/168小时查询权限；不销售医疗对接。不能把网址提交、收录、关键词曝光、点击、订单、成功付款和银行结算混为一项完成。

## 本轮落实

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
| cataract / ENT / cancer / children department research | /conditions.html → 首页覆盖确认 | 14主题有限导航，不作诊断或适应证判断 |

## 当前证据与待办

- Google：先前真实Search Console已确认首页收录，站点搜索能看到旧标题；当日首页更新请求明确配额已满。本轮不得盲目重复该失败，也不声称所有关键词能搜到。新站点地图发布后需观察Google重新读取；没有自然点击/购买证据。
- Bing：当前浏览器停在账号登录选择，已交给用户登录。用户已批准IndexNow创建与公开网址提交，故该通知渠道可以独立于Bing后台登录继续实施。实际提交响应及已发布版本记在QA.md，不把准备代码当已提交。
- 社交：先选一个愿意公开使用的账号、确认本文件指向的具体稿件，再逐个平台发布与记录URL。不得冒充患者、医院或推荐医生，不用收益/疗效/更快更便宜等未经证实承诺。
- 每周查看搜索曝光/点击、免费指南入口及实际成功订单；逐项记录真实来源，未设置归因的订单保留unknown。当前未安装广告或第三方分析脚本。

## 验证与复用

npm test包含actual Worker免费页面/付费边界回归及IndexNow合成传输测试。正式通知命令：node scripts/submit-indexnow.mjs --submit；默认不带参数只读检查。不得输出所有权key或把API测试响应写成真实流量。
