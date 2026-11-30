# Google 收录与自然流量核验报告（careatlas）

核验时间：2026-11-28 21:00–21:30（北京时间）
核验人：@default，看板卡 t_a767a67d
站点：https://careatlas-china-liyue.exquisitegem1.chatgpt.site
工作目录：`/Users/liyue/Documents/ChatGPT/google关键词/careatlas/.sites-checkout`

本卡只做核验与结论，不改站点代码、不部署、不动生产库。

---

## 一、结论先说

**1. Google 侧的真实收录清单，本机查不到——这是环境限制，不是"没查"。**
Google 对本机直接断连（`ERR_CONNECTION_CLOSED`），站点自己的 Cloudflare 也对本机 IP 返回 403。所以「site: 查询」和「Search Console 当前数字」两项**未完成**，证据在第三节。

**2. 站点端本身没有技术性收录障碍。** 用当前代码重新构建、在本地跑真实 Worker，逐个实测 41 条 sitemap 地址：**全部 HTTP 200 + `index, follow`**。robots.txt、canonical、首页标题与中文关键词 meta 全部就位。

**3. 真正卡住自然流量的是三件具体的事，都能今天动手：**

| # | 问题 | 证据 |
|---|---|---|
| A | **站内链接断了**：首页和 30 个医院页都没有任何链接指向 3 个新指南页，这 3 页只能靠 sitemap 被发现 | 实测服务中 HTML 命中 0 次 |
| B | **推送脚本已失效**：`scripts/submit-indexnow.mjs` 只认 6 个地址，站点地图已变 41 个，脚本直接报错退出 | 实跑报错原文见第四节 |
| C | **站点有一层 Cloudflare 拦截**：终端和真实浏览器都被 403，**真实 Chrome 也被挡** | Ray ID `a61958f408ea2f0f` |

**4. 关于「今天至少 5 个自然访客」——诚实结论：靠纯自然搜索今天做不到。**
理由见第六节（竞争格局 + 全部社媒仍是草稿 + 计数开关未开）。今天唯一能在几小时内带来真实访客的办法是**发一条已经写好的社媒文案**，这属于"对外发送"，需要你拍板。

---

## 二、能核实的部分：站点当前对 Google 声明了什么

### 2.1 当前代码构建出的站点地图 = 41 条（实测）

- 取证方式：`node scripts/build-worker.mjs` 重新构建（`dist/server/index.js`，21:23），本地预览起在 `127.0.0.1:4180`（独立库名 `verify_a767a67d.sqlite`），逐个 HTTP 实测。
- 条数：`grep -o '<loc>' | wc -l` → **41**
- 组成：**11 条内容页 + 30 条医院档案页**

内容页 11 条：`/`、`/conditions.html`、`/language.html`、`/china-hospital-appointments.html`、`/china-medical-costs.html`、`/planning-medical-care-china.html`、`/methodology.html`、`/journey.html`、`/budget.html`、`/preparation.html`、`/hainan.html`

医院档案页 30 条：`/hospitals/pumch`、`/huashan`、`/zhongshan`、`/ruijin`、`/sysucc`、`/hku`、`/pkuph`、`/friendship`、`/shufh`、`/qhtk`、`/gzufh`、`/pkuih`、`/tiantan`、`/eent`、`/zoc`、`/szthird`、`/bch`、`/chfu`、`/gzwch`、`/szch`、`/shchildren`、`/westchina`、`/jiahui`、`/whtongji`、`/tjmuch`、`/xiangya`、`/cqmu-jinshan`、`/njgulou`、`/nantong-ahnmc`、`/xian-gaoxin`

### 2.2 逐个 URL 的实测结果（本地，当前构建）

```
/                                      HTTP=200  x-robots-tag=index, follow
/china-hospital-appointments.html      HTTP=200  x-robots-tag=index, follow
/china-medical-costs.html              HTTP=200  x-robots-tag=index, follow
/planning-medical-care-china.html      HTTP=200  x-robots-tag=index, follow
/conditions.html                       HTTP=200  x-robots-tag=index, follow
/language.html                         HTTP=200  x-robots-tag=index, follow
/methodology.html                      HTTP=200  x-robots-tag=index, follow
/journey.html                          HTTP=200  x-robots-tag=index, follow
/budget.html                           HTTP=200  x-robots-tag=index, follow
/preparation.html                      HTTP=200  x-robots-tag=index, follow
/hainan.html                           HTTP=200  x-robots-tag=index, follow
/hospitals/pumch                       HTTP=200  x-robots-tag=index, follow
/hospitals/xiangya                     HTTP=200  x-robots-tag=index, follow
/sitemap.xml                           HTTP=200  x-robots-tag=index, follow
/robots.txt                            HTTP=200  x-robots-tag=noindex, nofollow
```

> 注：早先 4173 端口上有个跑了 12 小时 44 分的旧进程在服务旧构建，所以上面这轮全部在 4180 重新构建后复测过。

### 2.3 robots.txt 原文（实测返回）

```
User-agent: *
Allow: /
Disallow: /api/
Sitemap: https://careatlas-china-liyue.exquisitegem1.chatgpt.site/sitemap.xml
```

### 2.4 首页标题 / 描述 / canonical（`public/index.html` 实测）

- 标题：`China Medical Guide | 中国医疗指南 — Hospitals in China`
- 描述：`China Medical Guide / 中国医疗指南：official hospital information, treatment costs and travel preparation for medical care in China — cataract, cancer, ENT and cardiac care · 中国医院就医信息、医疗费用与就诊准备。`
- canonical：`https://careatlas-china-liyue.exquisitegem1.chatgpt.site/`
- robots meta：`index,follow`

### 2.5 已知被 Google 收录的情况（本地记录原文，来自 `ACQUISITION.md`）

- 第 25 行：「Google：先前真实 Search Console 已确认首页收录，站点搜索能看到旧标题；当日首页更新请求明确配额已满。本轮不得盲目重复该失败，也不声称所有关键词能搜到。新站点地图发布后需观察 Google 重新读取；**没有自然点击/购买证据**。」
- 第 36 行：「六个免费URL已实际发送一次IndexNow通知，HTTP202：已收到，密钥验证pending；不证明收录/排名。」

**即：目前只确认「首页已收录」，其余 40 条状态未知，且至今没有任何自然点击证据。**

---

## 三、任务要求的核验项，逐项交代

### 3.1 「用真实浏览器访问 Google 搜索做 site: 查询」→ **未完成（环境限制）**

| 尝试 | 方式 | 结果 |
|---|---|---|
| 1 | 真实浏览器 goto google.com | `chrome-error://chromewebdata/`，标题 `🐴 www.google.com`，正文「www.google.com 意外终止了连接」`ERR_CONNECTION_CLOSED` |
| 2 | 真实浏览器 goto DDG HTML 端点 | `Page.navigate timed out after 5s waiting for the daemon` |
| 3 | 真实浏览器 goto（带 JS 取结果） | `Page.navigate timed out after 5s waiting for the daemon` |
| 4 | `ensure_real_tab()` + `new_tab()` google.com | 同 1，`ERR_CONNECTION_CLOSED`，截图路径见下 |

截图路径：`/Users/liyue/.config/browser-harness/tmp/p-409c4614acd1/shot.png`
浏览器工作区：`/Users/liyue/.hermes/cache/browser-use/workspace/24219e3f-0240-4b53-b6d7-29c183c358ba`

**判定**：Google 对本机出口 IP 直接断连，不是 bot 验证页，是连接被掐。这台机器拿不到 Google 的搜索结果页。

**替代证据（换搜索引擎，非 Google，仅作参考）**：用 Hermes 的搜索后端（exa）查本站域名，**返回 0 条本站结果**；查目标词 `hospital appointment China foreigners official booking guide`，**返回 0 条本站结果**，前 10 条全是政府与使馆官网（beijing.gov.cn、shanghai.gov.cn、gov.uk、协和医院官网等）。这条不能证明 Google 的收录状态，但说明本站在一个真实网络索引里几乎不存在。

### 3.2 「打开 Search Console 读取网址检查与索引报告的真实数字」→ **未完成（登录墙 + 网络墙）**

- 需要 Google 账号登录，且本机连不上 google.com（见 3.1），无法进入。
- 账号密码绝不代填、绝不外传。
- 本地能找到的 GSC 数字只有 `ACQUISITION.md` 里 11-23 / 11-24 的历史记录（见 2.5），**今天没有任何新数字**。

**你可以自己 5 分钟看完的清单（在 GSC 里对着抄数字即可）：**

| 报告 | 网址 | 看什么 | 怎么判断"报表滞后"vs"真未收录" |
|---|---|---|---|
| 网址检查 | `https://search.google.com/search-console?resource_id=...` 搜具体 URL | "Google 已索引的网址"里能搜到哪个 URL | 搜得到=已收录；搜不到=未收录（这是即时判断，不滞后） |
| 网页索引 | 左侧「索引」→「网页」 | 有效网页数、已排除的网页数 | 这是 GSC 自己的抽样计数，**会滞后几天**；判断单个页面以网址检查为准 |
| 站点地图 | 左侧「索引」→「站点地图」 | sitemap.xml 的"已发现网址数"与最后读取日期 | 11-24 提交时"发现 6 页"，而站点地图实际 41 条 → 说明 Google 当时只处理了 6 条，**发现数不等于收录数** |
| 抓取统计 | 左侧「抓取」 | Googlebot 的抓取请求数、响应码 | **这是本次最关键的一项**：若 Googlebot 请求数在涨、但响应码是 403/5xx，说明 Cloudflare 正在挡爬虫（见问题 C） |

**区分滞后与真未收录的判据**：网址检查能搜到=真收录；搜不到=真未收录。报告页数字只用来判断趋势。

### 3.3 「不改代码的前提下，今天还能做什么」→ 见第六节

---

## 四、问题 A：站内链接断裂（最高性价比的修复）

**实测证据**：

```
$ curl .../ | grep -oE 'china-hospital-appointments|china-medical-costs|planning-medical-care-china' | sort | uniq -c
(空)
$ curl .../hospitals/pumch | grep 同上
(空)
```

对 `public/` 和 `worker/` 全目录扫描三个指南路径，**命中 0 个文件**。也就是说：

- 首页**没有**链接到 `/china-hospital-appointments.html`、`/china-medical-costs.html`、`/planning-medical-care-china.html`
- 30 个医院档案页**也没有**链接到它们
- 首页静态 HTML 里**没有任何** `/hospitals/` 链接（医院列表由 `public/app.js` 客户端渲染）
- 三个指南页**自己**倒是互链了，也链回了首页和 `/language.html`

**为什么这是真问题**：那 3 页是专门为「在中国怎么预约医院」「中国医疗费用」「计划来中国看病」这类词写的落地页——正是有人会搜的词。但首页是**唯一确认被 Google 收录**的页面，而这 3 页从首页拿不到任何链接权重，只能靠站点地图被发现，等于"孤儿页"。Google 抓孤儿页的频率低、给它的排名低。

**另外两处要一起看的**（同属站内链接）：
- 首页不链接 30 个医院档案页 → 30 页也全是孤儿页
- 首页不链接 `/budget.html`、`/preparation.html`、`/hainan.html` → 这 3 页同样没人链

**修法（属于代码改动，本卡不做，另开卡）**：首页加一块"三篇指南 + 医院目录"入口；医院档案页底部加"相关指南"三条链接。

---

## 五、问题 B：IndexNow 推送脚本已经跑不动了

**实跑原文**（用真实脚本 `scripts/submit-indexnow.mjs`，把取数指向本地预览，不碰生产）：

```
THREW: Sitemap contains unexpected, duplicate or paid URLs
sitemap URL count = 41
script expected count = 6 ["/","/conditions.html","/language.html","/china-hospital-appointments.html","/china-medical-costs.html","/planning-medical-care-china.html"]
length mismatch triggers throw? -> true
sitemap URLs NOT in expected (would also fail) = 35
```

**原因**：脚本第 6 行把"应该有的地址"写死成 6 个，第 12–14 行要求站点地图条数必须**正好等于**这个列表、每条都得在列表里。但站点地图现在是 41 条（新增了 methodology / journey / budget / preparation / hainan 和 30 个医院页），于是**一条都发不出去**，脚本第一道校验就退出。

**还有两个必须知道的事实**：
1. `ACQUISITION.md` 第 11 行原文：「**IndexNow不向Google提交**。」IndexNow 只通知 Bing / Yandex 等，**Google 完全不收**。所以就算脚本修好，它对 Google 收录毫无帮助，只对 Bing 有用。
2. `ACQUISITION.md` 第 36 行：上次那 6 条的通知返回 HTTP 202，含义是「已收到，密钥验证中」——**至今没验证通过**，等于连 Bing 那边也没生效。

**修法（另开卡）**：把 `expected` 改成从站点地图实际内容推导（或把 30 个医院页一并纳入白名单），并保留"拒绝付费页/重复/越界 URL"的保护；同时验证 `indexnow-key.txt` 的验证状态。

---

## 六、问题 C：Cloudflare 拦截层，以及"今天 5 个自然访客"的现实

### 6.1 Cloudflare 拦截

终端 `curl` 与**真实浏览器**访问站点，均返回：

```
Sorry, you have been blocked
You are unable to access chatgpt.site
Ray ID: a61958f408ea2f0f
```

`ACQUISITION.md` 第 36 行早就记着：「终端预检仍遭Cloudflare403，不能把非浏览器访问等同人类浏览器或验证过的搜索爬虫。」

**本次新增的事实**：真实 Chrome 也被挡（不只是脚本）。说明拦截规则对「来自这台机器的访问」生效，范围比原先判断的更宽。

**必须查清的一件事**：这条规则是否也拦 Googlebot。默认 Cloudflare 放行 Googlebot，但如果这里配的是"拦机房 IP"或"拦特定地区"的规则，**Googlebot 也可能进不来**——那 Google 就永远抓不到新页面，所有收录动作都是白做。

**查法**：GSC 左侧「抓取」→ 看 Googlebot 的请求数和响应码；或 Cloudflare 后台看 Security 事件里有没有 Googlebot 的 403 记录。

### 6.2 「今天 5 个自然访客」的诚实评估：靠纯自然搜索做不到

三条证据：

**① 竞争位置不现实。** 目标词 `hospital appointment China foreigners` 现有前 10 名全是政府与使馆官网（北京市政府英文网、上海市政府英文网、chinadaily、gov.uk、协和医院官网）。同一细分里还有一个已成型的对手站 `chinacareatlas.com`（Nine Hundred Mounts LLC 运营，做 400+ 三甲医院对比、费用、指南，还有 /about、/how-we-research、勘误日志，内容形态和本站几乎一模一样，主域名权重远高于本站的 `...exquisitegem1.chatgpt.site`）。新站在这类词上今天拿不到位置。

**② 一条外部分发渠道都还没开。** `content/acquisition-campaigns.json` 里 5 条社媒计划状态全是 `DRAFT_NOT_PUBLISHED`，账号字段是 `NOT_SELECTED`。也就是说本站目前**没有任何**对外流量入口。

**③ 连"今天来了几个真人"都还数不出来。** 生产开关 `OPERATIONS_METRICS_ENABLED` 未开启（代码判定必须是字符串 `'true'`），所以今天即使真有人进来，运营接口也是"未取得"，不是 0。开关步骤见 `proposals/operations-metrics-enable-runbook.md`（上一张卡 t_06a8717d 已写好，含给 Codex 侧的一行部署清单）。

**另外一个容易踩的坑**：`worker/visitor-signature.mjs` 第 54 行的机器人识别规则里**包含 `googlebot`**。也就是说 Googlebot 的抓取访问会被算作"机器人"直接排除——**别以为爬虫访问量就是访客量**，它永远不会进那个数字。

---

## 七、今天可执行的动作清单（按性价比排序）

| 序 | 动作 | 谁做 | 多久 | 为什么有效 | 证据 |
|---|---|---|---|---|---|
| 1 | **发 1 条已写好的社媒文案**（含 3 个指南页链接） | **需要你拍板**（对外发送） | 30 分钟 | 这是今天唯一能带来真实访客的路径；自然搜索今天拿不到 | 5 条草稿已写好，状态 `DRAFT_NOT_PUBLISHED` |
| 2 | **给首页加「三篇指南 + 医院目录」入口，给医院页加「相关指南」链接** | 派 Claude Code 写码（另开卡） | 约 1 小时 | 让 3 个落地页不再是无链接的孤儿页；首页是唯一被收录的页面，权重要从这里流出去 | 实测：首页与医院页命中 0 链接 |
| 3 | **修 `submit-indexnow.mjs` 的 6→41，并确认密钥验证是否通过** | 派 Claude Code 写码（另开卡） | 约 30 分钟 | 让 Bing 侧能重新收到更新通知（注意：**对 Google 无效**） | 实跑报错 `Sitemap contains unexpected, duplicate or paid URLs` |
| 4 | **GSC 看「抓取」报告 + Cloudflare 查 Googlebot 是否被拦** | 你 | 5 分钟 | 如果 Googlebot 被拦，其他所有事都白做；这是最高优先级的**排查** | Cloudflare 403，Ray `a61958f408ea2f0f` |
| 5 | **开启 `OPERATIONS_METRICS_ENABLED=true` + 应用 0007 迁移（Codex 侧部署）** | 你 + Codex 侧 | 20 分钟 | 否则今天无法用数字核对访客 | runbook：`proposals/operations-metrics-enable-runbook.md` |
| 6 | 观察 Google 重抓站点地图（每天看一次「抓取」与「站点地图」） | 你 | 每天 1 分钟 | 确认新页面被发现 | 11-24 提交时"发现 6 页"，实为 41 条，说明 Google 只处理了一部分 |

**不算动作的两件事**（避免白费力气）：
- 反复点「请求编入索引」——已知撞配额（`ACQUISITION.md` 第 25 行原文记录），本卡一次都没点。
- 等自然排名——今天不可能出结果，先做 1、2、4、5。

---

## 八、发现的问题清单（需要修，但不在本卡范围）

1. **文档与实况不一致**：`ACQUISITION.md` v111 第 7 行写「站点地图只列 6 个免费公开规范 URL」，**实际是 41 条**（11 内容 + 30 医院）。文档需更正，否则后续判断会一直以 6 为准。
2. **`submit-indexnow.mjs` 与站点地图脱节**（见第五节）。
3. **站内链接断裂**（见第四节）。
4. **`style.css` 的构建标记是旧的**（`?build=condition-entry-1`），说明静态资源缓存标记没跟着更新，改样式时注意缓存。
5. **Cloudflare 拦截规则是否覆盖 Googlebot，未知**（最高风险，见 6.1）。

---

## 九、本卡未做的事（明确声明）

- 没有点过 GSC「请求编入索引」。
- 没有修改站点代码、没有部署、没有碰生产库或凭据。
- 没有伪造任何搜索结果、没有伪装用户身份、没有欺骗 Google 的手段。
- 没有在 GSC 里做任何影响其他站点的操作。
- Google 侧的 `site:` 查询与 GSC 当前数字：**未完成**（环境限制，证据见第三节）。
