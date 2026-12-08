# 当天真人核对：怎么数「今天到底有多少真人进站」

## 这份文档解决什么问题

运营每天要盯「今天有没有到 20 个真人」。但后台原本记的是「动作条数」——一个人打开三次页面就算三条。
把条数当人数，会把同一个人重复算多次，也会把搜索引擎的爬虫算进来。

本工具（`scripts/visitor-reconcile.mjs`）把当天的访问流水重新算一遍，输出一份可核对的答案：

- 今天有多少位**不同的真人**（同一个人来多次只算一个）
- 这些人是从哪个渠道来的（第一个触点算归属）
- 有多少是**自己访问**（已单独剔出，不占真人名额）
- 有多少是**机器人**（已单独剔出）
- 每小时累计到多少，方便盯进度

工具只做本地计算，不碰线上、不部署。线上接入要等另一张卡把采集开关打开。

---

## 怎么跑

```bash
# 1) 打印判定规则（不读任何数据）
node scripts/visitor-reconcile.mjs --explain

# 2) 用合成数据跑一遍完整核对（演示用，不是真实流量）
node scripts/visitor-reconcile.mjs --fixture --day 2026-11-28 --goal 20

# 3) 把合成数据落盘，再从文件读回来核对
node scripts/visitor-reconcile.mjs --dump-fixture .local-demo/fixture-2026-11-28 --day 2026-11-28
node scripts/visitor-reconcile.mjs --input .local-demo/fixture-2026-11-28/events.jsonl \
  --self-log .local-demo/fixture-2026-11-28/self-log.jsonl \
  --day 2026-11-28 --goal 20 \
  --json .local-demo/fixture-2026-11-28/result.json \
  --html .local-demo/fixture-2026-11-28/panel.html

# 4) 标记自己的访问签名（把你自己排除掉）
node scripts/visitor-reconcile.mjs --mark-self <签名> --note "李越自己看的"
```

可用参数：

| 参数 | 作用 |
| --- | --- |
| `--input <文件>` | 读真实（或本地落盘）的访问流水 |
| `--self-log <文件>` | 自己访问签名清单，缺省 `.local-demo/visitor-self-log.jsonl` |
| `--day YYYY-MM-DD` | 要核对哪一天，按上海时区（Asia/Shanghai）切天 |
| `--goal N` | 真人目标，默认 20 |
| `--json <文件>` | 额外导出机器可读结果 |
| `--html <文件>` | 额外导出可视化核对页 |
| `--fixture` | 用内置合成数据跑 |
| `--dump-fixture <目录>` | 把合成数据写到目录 |
| `--mark-self <签名>` | 把某个签名记进自己访问清单 |
| `--explain` | 打印判定规则和已知盲区 |

---

## 判定规则：怎么区分「真人」和「自己/机器人」

每条访问事件**只归一类**，按下面顺序判断，命中即停。四类相加必须等于当天事件总数（工具每次运行都自检这一点）。

### 第 1 条：先排机器人

浏览器标识（User-Agent，就是浏览器发来的一串自我介绍）缺失、写着 `unknown`，或者里面含
`bot`、`crawler`、`spider`、`curl`、`python-requests`、`headless` 这类自动化特征 → 判为**机器人**，**排除，不计真人**。

### 第 2 条：再排自己

两种方式任一命中即算自己访问：

- 这条事件本身带 `self:true` 标记；
- 这条事件的**访客签名**出现在自己访问清单里。

→ 判为**自己访问**，**排除并单独标记**，不占真人名额。

> 签名 = 站点给每位访客生成的一个匿名代号，只用来判断「这两条访问是不是同一个人」，不存姓名、不存联系方式。

### 第 3 条：再排隐私退出

访客开了「全球隐私控制」（GPC）或「不要跟踪」（DNT）→ 判为**隐私退出**，**排除，但单列上报**（不静默丢掉，能看出这类流量规模）。

### 第 4 条：剩下的才算真人候选

前三条都没命中、并且**带访客签名** → 判为**真人候选**。按签名去重后，同一个签名只算一个人，计入 20 人目标。

---

## 自己访问怎么保证不算进真人

这是本工具最关键、也最容易出错的一环，所以做成两步、并且可验证：

1. **事件自带标记**：收数时直接给这条事件打上「这是我自己的访问」标记。
2. **自己访问清单**：把签名写进一份单独的清单文件，工具读日志时按签名排除。

第 2 步的操作命令：

```bash
node scripts/visitor-reconcile.mjs --mark-self <签名> --note "说明"
```

实测效果（两条访问，其中一条签名 `owner-sig-abc` 是本人）：

| | 真人独立访客 | 自己访问 |
| --- | --- | --- |
| 标记前 | 2 位 | 0 条 |
| 标记后 | **1 位** | **1 条（已排除并标记）** |

> ⚠️ 签名必须和事件流水里的 `sig` 一致，写错就等于没标记。工具在写完后会提示这一点。

---

## 输出里有什么

命令行直接打印一份纯文本摘要；加 `--html` 还会生成一个核对页（`panel.html`），里面包含：

- **结论行**：真人独立访客 X 位 / 目标 20 位 —— 达标或还差几位
- **朴素口径对照**：如果把所有事件都当人，会得到多少，比真实人数多多少
- **分类拆分**：真人 / 机器人 / 自己访问 / 隐私退出，各多少访客、多少事件
- **渠道拆分**：真人独立访客按当天**第一次真人访问**的来源归类（用首触点归因，保证同一个人在表里归属稳定，不会今天算 Google、明天算 direct）
- **逐小时累计**：24 个小时的累计人数曲线，用来盯当天进度
- **数据来源标注**：本地访客事件日志 / 合成数据（SYNTHETIC）

> 合成数据目录里会带一个 `SYNTHETIC` 标记文件。工具读到它就会把输出重新标成「合成数据 — 演示用，不是真实流量」，避免演示数据被误当成真实流量。

---

## 已知盲区（必须知道）

1. **「真人候选」是上界估计**，不等于已验证真人，更不等于客户、订单或付款。
2. **签名能区分人，不能证明是人**：故意伪装的人类访客和高明的机器人，分不出来。
3. **没带签名的人类事件不计入独立访客数**，只单独上报——因为无法证明是不同的人，宁可少算也不重复计数。
4. **没被标记的自己访问无法被识别**，会落进真人候选。这是本工具最大的盲区，所以必须配合自己访问清单。
5. **生产表 `information_daily_metrics` 只有聚合计数，没有访客签名**，主键是 (day, event, page, channel)，只有一个 count。它永远只能回答「动作条数」，回答不了「有多少个不同的人」。要拿人数必须有带匿名签名的原始事件流水。

---

## 合成数据的正确性验证

`tests/visitor-reconcile.mjs` 用固定的合成数据断言 11 条性质，全部通过：

```
PASS: totals — 38 events split into human 26 / bot 6 / self 4 / optout 2, nothing lost
PASS: naive event count 38 would overstate the 20 real visitors by 18
PASS: repeat visits deduped — 10 events from 5 returning visitors count as 5 people
PASS: channels attributed by first touch — google 8, bing 4, direct 3, youtube 2, reddit 1, tiktok 1, other 1
PASS: hourly cumulative curve — 2 at 06:00 rising to 20 at 21:00, monotonic
PASS: self-visit log — without it the owner's own visit inflates the count from 20 to 21
PASS: unsignatured human event is reported but never counted as a person
PASS: classification rules — bot / self / optout / human each fire on their own trigger
PASS: day and hour boundaries use Asia/Shanghai, matching metricDay()
PASS: events are bucketed into exactly one day
PASS: rules and known limits are carried in the output

ALL PASS — visitor reconciliation is correct on the synthetic day.
```

跑法：`node tests/visitor-reconcile.mjs`（也已挂进项目的 `npm test` 管线末尾）。

---

## 线上怎么接（不在本工具范围内）

采集开关默认关闭，开关怎么开、`0007` 数据迁移怎么做由另一张卡负责。这张卡交付后，线上读数按下面走：

- 报告接口要求可信登录身份，且必须与 `OPERATIONS_OWNER_EMAIL` 精确匹配，否则 403；匿名请求 401。
- 站点托管在 OpenAI Sites，`project_id = appgprj_6afa3f1f58648191b7d60b8676cfa244`。
- 采集端需要额外记两样东西，本工具才有意义：
  1. **匿名访客签名**（用于去重，不落库、可轮换）；
  2. **自己访问的标记或签名清单**（用于把自己剔出）。

这两样没到位之前，线上只能给出「动作条数」，给不出「真人人数」。

---

## 附：接数据时需要的字段对照

| 字段 | 含义 | 必需 |
| --- | --- | --- |
| `ts` | 事件发生时间（ISO 8601，带时区） | 是 |
| `sig` | 匿名访客签名，同一个人同一段时间内保持一致 | 是（真人计数必需） |
| `ua` | 浏览器标识，用于识别机器人 | 否（缺失按机器人处理） |
| `page` | 页面（`discovery` / `access`） | 否 |
| `event` | 事件（`coverage_check` / `access_open` / `checkout_prepare`） | 否 |
| `channel` | 渠道来源（`direct`/`google`/`bing`/`youtube`/`tiktok`/`instagram`/`facebook`/`reddit`/`other`） | 否（缺省 `other`） |
| `self` | `true` 表示这条是自己访问 | 否 |
| `gpc` / `dnt` | 访客的隐私退出信号 | 否 |

每行一条 JSON，文件用 JSONL 格式（每行一个 JSON 对象）。
