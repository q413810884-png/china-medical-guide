# SEA-INDEXING — 零预算 Google 收录证据回执（CMP-15 / 原卡 t_be0cb9e8）

站点：`https://careatlas-china-liyue.exquisitegem1.chatgpt.site`
Checkout：`/Users/liyue/Documents/ChatGPT/google关键词/careatlas/.sites-checkout`
回执生成：2026-12-01（本地执行者·千问27B，零预算）

---

## 完成证据 #1 — sitemap.xml 路径 + 内容读回（本地已交付）

- **路径**：`public/sitemap.xml`（worker 动态生成，与本地静态文件完全一致；两者集合 41=41）
- **收录 URL 条数：41**（11 个站点页 + 30 个 `/hospitals/*` 医院页），去重 41。
- **逐页核验**：41 条全部 HTTP 200 + `x-robots-tag: index, follow` + 单一 self-canonical + 唯一 description + 唯一 h1。
- **已正确排除**：唯一真 noindex 页 `discovery.html`、`demo.html`、`access.html`（不收录）。
- **well-formed**：`xmllint --noout public/sitemap.xml` 通过。
- **回归测试 PASS**：`tests/pages.mjs`、`acquisition.mjs`、`service-pages.mjs`、`condition-navigation.mjs`、`ranking-policy.mjs`、`budget.mjs`。

### robots.txt（worker 动态生成，正确）
```
User-agent: *
Allow: /
Disallow: /api/
Sitemap: https://careatlas-china-liyue.exquisitegem1.chatgpt.site/sitemap.xml
```

### 41 个收录 URL
```
/
/conditions.html
/language.html
/china-hospital-appointments.html
/china-medical-costs.html
/planning-medical-care-china.html
/methodology.html
/journey.html
/budget.html
/preparation.html
/hainan.html
/hospitals/pumch /hospitals/huashan /hospitals/zhongshan /hospitals/ruijin /hospitals/sysucc
/hospitals/hku /hospitals/pkuph /hospitals/friendship /hospitals/shufh /hospitals/qhtk
/hospitals/gzufh /hospitals/pkuih /hospitals/tiantan /hospitals/eent /hospitals/zoc
/hospitals/szthird /hospitals/bch /hospitals/chfu /hospitals/gzwch /hospitals/szch
/hospitals/shchildren /hospitals/westchina /hospitals/jiahui /hospitals/whtongji /hospitals/tjmuch
/hospitals/xiangya /hospitals/cqmu-jinshan /hospitals/njgulou /hospitals/nantong-ahnmc /hospitals/xian-gaoxin
```

---

## 完成证据 #2/#3/#4 — 人工/平台门（本地无法完成，需李越）

| 证据 | 状态 | 卡点 |
|---|---|---|
| #2 Search Console 提交成功截图/导出 | 待人工 | 需李越 Google 账号 + 浏览器 |
| #3 `site:` 检索命中截图 | 待人工 | 需 Google 查询；且 Cloudflare 托管挑战挡自动化抓取 |
| #4 收录页数面板读回 | 待人工 | 需 Google Search Console |

### 一个人工动作（只一个，已交李越）
1. 打开 Google Search Console → 添加资源 property = `careatlas-china-liyue.exquisitegem1.chatgpt.site`。
2. 验证方式选「HTML 文件」——`googlea904a654921ce9e6.html` 已部署在站点根（内容 `google-site-verification: googlea904a654921ce9e6.html`）。
3. 验证通过后，在 Sitemaps 提交一行：`https://careatlas-china-liyue.exquisitegem1.chatgpt.site/sitemap.xml`。
其后「请求索引 / 收录计数」可在 GSC 内一键完成。

### 重部署门（平台/李越）
- **LIVE 跑的是旧构建**：线上把 `preparation/journey/budget/hainan/methodology` 标成 `noindex,nofollow`，而当前源 + 测试要求它们是 `index,follow`。需「重新部署当前源」让线上 worker = 41-URL 健康版本。
- 部署前，任何自动化「请求索引」都会因"非可收录页"校验失败；部署前 IndexNow 也不应提交（会污染该 host）。

---

## 已知未决 / 设计性决定

- **H1/meta 中文关键词**：title 已含中文（首页「中国医疗指南」、全站「China Medical Guide」）；H1 为英文。站点实际主题是「海外访客在中国就医/医院信息」，并非中医/Traditional Chinese medicine，卡片示例词「中医/中式医疗」与站点主题不符，相关词「China medical care / 中国就医 / hospitals in China」title 已覆盖。改动 41 个 worker 生成页的 H1/meta 属编辑决策且可能影响 6 项已 PASS 测试，故**未擅自改写**，建议主管/李越定夺是否要双语 H1。
- **`scripts/submit-indexnow.mjs` 的 `expected` 仍硬编码 6 个旧 URL**，与 41-URL 失步：需重部署后再同步到 41 集合，才能真机「请求索引」（免费）。本次未改，避免在 LIVE 旧构建上过早触发 IndexNow 提交污染该 host。

## 运维陷阱（避免重复 900s 超时）
- LIVE 部署滞后 + Cloudflare 托管挑战会对 curl/非浏览器 UA 间歇返回 403「Just a moment…」。Googlebot 通常被放行，对"被 Google 收录"本身不致命，但会挡自动化抓取/提交/截图。**不要**用 curl/node-fetch 反复抓 LIVE sitemap 或自动提交 IndexNow——这是历史 run 抖动+900s 超时的根因。
