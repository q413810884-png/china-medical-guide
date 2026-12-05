# careatlas 线上现状清单（海外只读通道核验）

核验时间：2026-11-29 08:21 CST  |  通道：api.allorigins.win/get（非大陆出口，绕开本机 Cloudflare 403）
域名：https://careatlas-china-liyue.exquisitegem1.chatgpt.site
性质：只读核验，未改任何线上配置 / 凭据 / 源码。

## 一、结论速览
- 站点【可达】：海外通道下免费页全部 HTTP 200，付费门禁页全部 HTTP 401（返回「Information access」门禁页）。
- 可索引面：sitemap.xml 仅含 6 条 URL（全部 200、index,follow）；30 家医院详情页 + 6 个信息页全部 401 门禁，且不在 sitemap。
- robots.txt：`Allow: /` + `Disallow: /api/`。/hospitals/【未被 Disallow，按 robots 是允许爬取的】，但页面 401 门禁且不在 sitemap。
- /api/operations/config 返回 {"enabled":true} → 运营计数【已启用】。
- /indexnow-key.txt 返回 200、32 字节、合法 32 位十六进制 → IndexNow 校验文件【已部署、格式合法】（值未打印）。
- 计数：免费 20 个 URL、门禁 37 个 URL（6 信息页 + /hospitals/ 裸路径 + 30 医院页）。

## 二、robots.txt（线上原文，HTTP 200，117 字节）
```
User-agent: *
Allow: /
Disallow: /api/
Sitemap: https://careatlas-china-liyue.exquisitegem1.chatgpt.site/sitemap.xml
```
**/hospitals/ 是否被 Allow：是。** robots 只有 `Disallow: /api/`，没有任何 `Disallow: /hospitals/`，配合 `Allow: /`，所以 /hospitals/ 在 robots 层面【允许爬虫访问】。但注意：这些页面实际返回 401 门禁（见下），且未列入 sitemap.xml。

## 三、/api/operations/config（运营配置开关）
线上返回（HTTP 200，16 字节）：`{"enabled":true}` → **运营计数已启用**。

## 四、/indexnow-key.txt（IndexNow 校验文件，仅校验格式，值未打印）
线上返回 HTTP 200、content-length 32、`text/plain`，内容为合法 32 位十六进制 → **校验文件已部署、格式合法**（key 值未读取/未打印，符合禁区）。
（源码侧：key 由运行时环境变量 `env.INDEXNOW_VERIFICATION_KEY` 提供，源码与 .env 中无 32-hex 字面值。）

## 五、sitemap.xml（线上原文，HTTP 200，697 字节）— 仅 6 条
```

URL 列表（6 条）：
  - /  →  HTTP 200
  - /conditions.html  →  HTTP 200
  - /language.html  →  HTTP 200
  - /china-hospital-appointments.html  →  HTTP 200
  - /china-medical-costs.html  →  HTTP 200
  - /planning-medical-care-china.html  →  HTTP 200
```
**注意：sitemap 只有 6 条，不含任何 /hospitals/* 页。** 源码 build-worker 理论上会写入更多（acquisitionAssets + 30 医院），说明【线上部署的是较旧/较小的构建】，与当前源码不一致。

## 六、逐页核验（海外通道实取 HTTP 码）

### 6.1 免费页（HTTP 200，可被访问；indexable 与否见 meta-robots）
| URL | HTTP | title | canonical | meta-robots |
|---|---|---|---|---|
| / | 200 | China Medical Guide | Hospitals, appointments and cost resea | / | (无→默认 index,follow) |
| /access.html | 200 | Your information access · China Medical Guide | — | noindex,nofollow |
| /api/operations/config | 200 |  | — | (无→默认 index,follow) |
| /china-hospital-appointments.html | 200 | Hospital appointments in China for foreigners: official chan | /china-hospital-appointments.html | index,follow |
| /china-medical-costs.html | 200 | Medical treatment costs in China: consultation fees, deposit | /china-medical-costs.html | index,follow |
| /conditions.html | 200 | China hospital information by condition: departments and vis | /conditions.html | index,follow |
| /discovery.html | 200 | China Medical Guide | Hospitals, appointments and cost resea | / | (无→默认 index,follow) |
| /googlea904a654921ce9e6.html | 200 |  | — | (无→默认 index,follow) |
| /index.html | 200 | China Medical Guide | Hospitals, appointments and cost resea | / | (无→默认 index,follow) |
| /language.html | 200 | Language and currency help | China Medical Guide | /language.html | index,follow |
| /offer.html | 200 | Seven-day information access · China Medical Guide | — | noindex,nofollow |
| /operations.html | 200 | 运营计数 · 中国医疗指南 | — | noindex,nofollow |
| /payment-test.html | 200 | Restricted payment sandbox · China Medical Guide | — | noindex,nofollow |
| /planning-medical-care-china.html | 200 | Planning medical care in China: waiting-time questions and t | /planning-medical-care-china.html | index,follow |
| /privacy.html | 200 | Privacy and data use · China Medical Guide | — | noindex,nofollow |
| /refunds.html | 200 | Refunds and cancellations · China Medical Guide | — | noindex,nofollow |
| /robots.txt | 200 |  | — | (无→默认 index,follow) |
| /sitemap.xml | 200 |  | — | (无→默认 index,follow) |
| /support.html | 200 | Support and information corrections · China Medical Guide | — | noindex,nofollow |
| /terms.html | 200 | Service terms · China Medical Guide | — | noindex,nofollow |

### 6.2 付费门禁页（HTTP 401，返回「Information access」门禁页）
| URL | HTTP | 说明 |
|---|---|---|
| /budget.html | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /demo.html | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hainan.html | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/ | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/bch | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/chfu | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/cqmu-jinshan | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/eent | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/friendship | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/gzufh | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/gzwch | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/hku | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/huashan | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/jiahui | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/nantong-ahnmc | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/njgulou | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/pkuih | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/pkuph | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/pumch | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/qhtk | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/ruijin | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/shchildren | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/shufh | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/sysucc | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/szch | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/szthird | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/tiantan | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/tjmuch | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/westchina | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/whtongji | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/xian-gaoxin | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/xiangya | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/zhongshan | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /hospitals/zoc | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /journey.html | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /methodology.html | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |
| /preparation.html | 401 | 返回门禁页「Sign in to access information」，链接 /access.html |

门禁页原文（401，1537 字节，所有门禁页一致）：
```
<title>Information access</title><main><h1>Information access</h1>
<p>Sign in to access information</p>
<p><a href="/access.html">Check your seven-day access</a></p>
<p>Check current purchase availability and your saved order before paying. ...</p></main>
```
**门禁页无 `<meta name="robots">`（无 noindex）**：意味着 Google 可能把 401 门禁页的「Information access」壳页爬进索引（潜在风险，不在本次核验范围，仅记录）。

## 七、可索引面总结
- **可被 Google 正常索引（200 + index/follow + 在 sitemap）**：`/`、`/conditions.html`、`/language.html`、`/china-hospital-appointments.html`、`/china-medical-costs.html`、`/planning-medical-care-china.html`（共 6 条）。
- **可访问但 noindex（200 + noindex,nofollow，不索引）**：/access、/offer、/payment-test、/operations、/privacy、/terms、/refunds、/support。
- **门禁 401、不在 sitemap**：6 个信息页（/demo、/methodology、/journey、/budget、/preparation、/hainan）+ /hospitals/ 裸路径 + 30 家医院详情页。
- **/hospitals/ 在 robots 允许爬取，但页面 401 门禁 + 不在 sitemap**：Google 可爬但拿到的是门禁壳页。

## 八、关键发现与风险
1. **站点完全可达**：本机之前看到的 403（Ray a61958f408ea2f0f）是【Cloudflare 按大陆 IP 拦截】，并非站点本身不可达；海外通道下免费页 200、门禁页 401，行为正常。
2. **可索引面很窄**：sitemap 只有 6 条，30 家医院页既不在 sitemap、又被 401 门禁，等于对 Google 不可见。若目标是让医院页被自然搜索收录，当前构建【不满足】。
3. **线上构建 ≠ 当前源码**：源码 build-worker 会生成含 acquisitionAssets + 30 医院的大 sitemap，线上只有 6 条 → 线上跑的是旧/小构建，需重新部署最新构建。
4. **门禁页无 noindex**：401 门禁壳页可能被索引入库为「Information access」空页，建议门禁页加 `<meta name="robots" content="noindex">`（不在本次范围）。
5. **运营计数已启用**：/api/operations/config = enabled:true。

## 九、命令原文与证据
- 通道：`curl -s 'https://api.allorigins.win/get?url=' + urlencode(https://careatlas-china-liyue.exquisitegem1.chatgpt.site/<path>)`
- 逐页探测脚本：`/Users/liyue/.hermes/cache/scratch/live_probe.py`（共取 57 个 URL）
- 原始结果 JSON：`/Users/liyue/.hermes/cache/scratch/careatlas_live_probe_20261129.json`
- 探测日志：`/Users/liyue/.hermes/cache/scratch/live_probe.log`
- IndexNow 校验脚本：`/Users/liyue/.hermes/cache/scratch/indexnow_check.py`

> 禁区遵守：未修改/部署任何 Sites/Cloudflare 配置；未删除/重建任何资源；IndexNow key 仅校验格式、未打印值；未改主源码目录文件。