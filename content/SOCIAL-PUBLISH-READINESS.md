# 社交渠道发布就绪清单（Social Publish Readiness）

- 日期：2026-11-28
- 范围：YouTube / TikTok / Instagram / Facebook / Reddit 共 5 份英文渠道稿
- 状态：**内容与素材已就绪；尚未发布；每个账号都未选择、未登录**
- 产品边界：独立信息目录；不做医疗对接、诊断、预约或代办；读者自行联系医院。

---

## 一、合规过检结论：5 份全部通过

对照红线（不冒充患者/医院/医生；不用“更快/更便宜/保证疗效”等未证实承诺；不伪造评价/资质/用户/流量；仅信息、不做对接/诊断/预约/代办）：

| 渠道 | 状态 | 合规结论 | 本轮改动 |
|---|---|---|---|
| YouTube | DRAFT_NOT_PUBLISHED | **通过** | 上轮已删脚本里“Could you be seen sooner”（暗示“更快”），本轮无需再改 |
| TikTok | DRAFT_NOT_PUBLISHED | **通过** | 无 |
| Instagram | DRAFT_NOT_PUBLISHED | **通过** | 上轮已删轮播第 1 页“Could you be seen sooner”，本轮无需再改 |
| Facebook | DRAFT_NOT_PUBLISHED | **通过** | 无 |
| Reddit | DRAFT_NOT_PUBLISHED | **通过（带自身条件）** | 无；稿件自带“若该版块不允许商业链接，则不发此稿”的硬条件 |

- 全量风险词扫描（sooner / faster / cheaper / best / guarantee / promising / clinically / 疗效 / 救 / 省钱 等）：当前仅剩“否定式/免责声明”语境里的命中（“not a travel promise”“No appointment or treatment guarantee”“does not provide care or bookings”“you contact hospitals yourself”），**均为合规表述**。
- 唯一“省钱”字样是 Instagram/TikTok 的“Save this planning checklist”——这是“收藏/存下来”的动作，不是“省钱”，非红线。
- **未伪造任何评价、资质、用户、流量、点赞/播放数据；未生成任何截图或假账号。**

稿件原文与改动位置：
- `content/acquisition-campaigns.json`（5 份草稿 + 各自落地链接）
- `ACQUISITION.md`（同 5 份草稿的人类可读版）

---

## 二、发布素材清单（每渠道：标题 / 话题标签 / 落地页 / 账号类型 / 封面）

机读版：`content/social-publish-pack.json`（已生成、JSON 合法）。

| 渠道 | 标题 | 话题标签 | 落地页（带 utm） | 封面素材 | 账号类型 / 门槛 |
|---|---|---|---|---|---|
| YouTube | Planning medical care in China? Research time and costs before flights | #ChinaHealthcare #MedicalTravelChina #PlanYourCare #PatientAdvocacy | …/planning-medical-care-china.html?utm_source=youtube… | `social-assets/youtube-cover.svg`（1280×720，已生成） | YouTube 频道；简介可放链接，无粉丝门槛 |
| TikTok | China medical travel: three things to check first | #ChinaHealthcare #MedicalTravelChina #KnowBeforeYouGo #Planning | …/planning-medical-care-china.html?utm_source=tiktok… | `social-assets/tiktok-cover.svg`（1080×1920，已生成） | 个人/企业号；**简介可点链接需企业号或 ≥1000 粉** |
| Instagram | Before medical travel to China: a better research checklist | #ChinaHealthcare #MedicalTravelChina #PlanAhead #ExpatHealth | …/planning-medical-care-china.html?utm_source=instagram… | `social-assets/instagram-cover.svg`（1080×1350 第 1 页，已生成；第 2-5 页按草稿 5 段文字逐页导出） | 个人/创作者/企业号；**可点链接仅在简介或 Story 贴纸** |
| Facebook | Researching a hospital appointment in China with an overseas passport? | #ChinaHealthcare #ExpatHealth | …/china-hospital-appointments.html?utm_source=facebook… | `social-assets/facebook-card.svg`（1200×630 可选，已生成） | 个人号或页面；帖子可放链接，无门槛 |
| Reddit | A checklist for researching hospital fees in China without confusing an item price with a full budget | 无（Reddit 多数版块禁用话题标签，不用即合规） | …/china-medical-costs.html?utm_source=reddit… | 无（纯文字+链接） | 真实老号、足够 karma；**平台风险最高**，见下 |

- 4 张封面已本地生成、XML 合法、无伪造数据；上传前导出为 PNG 即可。
- 视频本体（TikTok/YouTube 短视频）与 Instagram 5 页逐页图，需李越或剪辑方制作；封面/标题/文案/话题标签已备齐。

---

## 三、登录态结论（只查存在性，未读取/导出任何凭据值）

| 渠道 | 登录态 | 判断依据（仅存在性） |
|---|---|---|
| YouTube | **不可用 / 未登录** | 环境变量、`~/.hermes/.env`、浏览器库、本机浏览器 profile 均无 YouTube 凭据/会话 |
| TikTok | **不可用 / 未登录** | 同上，无任何 TikTok 凭据/会话 |
| Instagram | **不可用 / 未登录** | 同上，无任何 Instagram 凭据/会话 |
| Facebook | **不可用 / 未登录** | 同上，无任何 Facebook 凭据/会话 |
| Reddit | **用户登录：不可用 / 未验证** | 仅发现一个**应用级**凭据 `REDDIT_CLIENT_ID` / `REDDIT_CLIENT_SECRET`（在 Hermes 配置里）；这是“应用密钥”，**不是某个已登录用户会话，不能凭它发帖子**；浏览器库为空 |
| 浏览器登录库 | **空** | `browser_vault` 列举结果为 `items: []`，无任何已保存登录 |

**结论：5 个渠道都没有“可用、已登录、可发贴”的账号。** 5 份草稿的 `publicationRequires` 均为“需用户批准具体账号、内容与对外发布，并先核对当前平台/版块规则”。

---

## 四、所以现在是“只差李越一句话”的状态——但要分清两类

**已经做完（可直接进行）：**
- 5 份稿件全部过合规检查，无需再改正文。
- 每渠道素材清单齐备（标题、话题标签、落地页、账号类型、封面），机读版在 `content/social-publish-pack.json`。
- 4 张封面已本地生成。
- 登录态结论明确。

**需李越拍板（属“对外发送”，须当次确认；我不自动发）：**
1. 为每个渠道**选一个账号并授权**用于本次发布（5 个账号目前都未选择）。
2. TikTok / Instagram：确认所选账号**能露出落地链接**（企业/创作者号或满足粉丝门槛），否则把链接放进简介或改用 Story 链接。
3. Reddit：**选一个允许“已披露商业链接”的版块**，否则跳过（风险最高；应用密钥不等于可发）。
4. 每条帖子的**最终逐条批准**（publicationRequires），发前再核一次该平台当下规则。
5. 制作 TikTok/YouTube 短视频本体、导出 Instagram 5 页 PNG（封面已给）。

**一个必须如实交代的缺口：** 6 个免费落地页的“线上可达性”我**无法在本机确认**——边缘节点对自动化请求统一返回 **HTTP 403**（连首页也是 403），这是已知的 Cloudflare 对脚本 UA 的拦截，**403 不代表页面 404**。请在真实浏览器或部署侧确认这 6 个页能正常打开后再发，避免把观众导向打不开的链接。

---

## 五、我没有做的事（守禁区）

- 未向任何社交平台真正发布；未发私信、未加关注、未点赞/互动。
- 未伪造截图、账号或发布记录。
- 未碰真实收款与商户审核。
- 未读取/导出任何 cookie 或凭据值（登录态只查存在性）。
- 未改 5 份稿件正文（仅上轮已删两处“更快”暗示；本轮判定正文已合规，不再动）。
