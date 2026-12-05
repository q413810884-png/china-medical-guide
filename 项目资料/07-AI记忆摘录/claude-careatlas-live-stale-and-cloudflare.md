---
name: careatlas-live-stale-and-cloudflare
description: careatlas 站点运维陷阱——LIVE 旧构建 + Cloudflare 托管挑战挡自动化抓取，是 CMP-15 反复 900s 超时的根因
metadata:
  node_type: memory
  type: project
  originSessionId: 00b0f423-af39-4894-8cdf-2dbf5f32f909
  modified: 2026-12-01T14:42:50.917Z
---

careatlas 医疗指南站点（`careatlas-china-liyue.exquisitegem1.chatgpt.site`，checkout 在
`/Users/liyue/Documents/ChatGPT/google关键词/careatlas/.sites-checkout`）有两个反复导致 run 超时的运维事实：

1. **LIVE 是旧构建**：线上 worker 把 `preparation/journey/budget/hainan/methodology` 等页标成 `noindex,nofollow`，
   但当前源 + 测试（`tests/pages.mjs`）要求它们是 `index,follow`。修复只能靠「重新部署当前源」，本地改 `public/sitemap.xml`
   对 LIVE 无即时效果（worker 动态生成 `/sitemap.xml` 与 `/robots.txt`）。
2. **Cloudflare 托管挑战**：`/sitemap.xml`、`/indexnow-key.txt` 等对 curl / 非浏览器 UA 间歇返回
   「Just a moment…」挑战页（403）。这挡住了自动化抓取、IndexNow 提交、site: 截图。Googlebot 通常被放行，
   对「被 Google 收录」本身不致命。

**How to apply:** 处理该站点收录/索引任务时，**不要**用 curl/node-fetch 反复抓 LIVE sitemap 或做 IndexNow 自动化提交
（会卡在挑战 → 900s 超时，已发生过多次）。正确路径：以本地 worker（`dist/server/index.js`，测试用空 env 即可）生成的
sitemap 为权威（41 URL：11 站点页 + 30 `/hospitals/*`，全部 index,follow），把人工/平台门交出去——
(a) 重部署当前源；(b) 李越在 Google Search Console 用 `googlea904a654921ce9e6.html` 验证属性并提交 sitemap。
另：`scripts/submit-indexnow.mjs` 的 `expected` 仍硬编码 6 个旧 URL，需同步到 41 集合才能真机「请求索引」。
详见 [[cmp15-seo-indexing-handoff]]。
