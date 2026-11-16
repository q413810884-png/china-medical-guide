# 中国医疗信息与对接 · China Medical Information & Liaison
Working prototype. Sites access was public when checked on 2026-11-16. Working name is not trademark/domain cleared.

## Source and build
Edit `public/` for the directory and clearly labeled test UI, `worker/handler.mjs` for the server. Run `node scripts/build-worker.mjs` to embed assets in the Worker. `.openai/hosting.json` preserves the existing project and declares D1 `DB`. `dist/server/index.js` is generated; do not edit it. Do not use the old static dist root as the current app.

## Implemented
12 official-source-backed hospital records; search/city filters; source dialogs; local shortlist and worksheet download; unsent administrative liaison draft. Dated fees become historical after service date; old reviews are marked overdue, not automatically refreshed.
The `/demo.html` page has authenticated TEST ONLY orders with a fixed USD 5 fixture, simulated payment/refund, sample report response and D1 persistence. No payment provider is connected. No hospital is contacted. No patient data/free-text fields are accepted. Users may explicitly confirm per-order deletion; sample access expires after 30 days. Minimal pseudonymous deletion receipts have a 90-day expiry target, with automatic physical cleanup still disabled. This is not a PayPal sandbox integration or purchased research delivery.

## Verification
Run `node tests/smoke.cjs`, `node tests/order-domain.cjs`, `node tests/server-demo.mjs`, `node tests/sample-report.mjs`, `node tests/demo-ui.cjs`, and `node tests/pages.mjs`. Directory has actual desktop and 400-CSS-pixel browser checks. Local-development server demo has a real-browser full cycle using a clearly labeled synthetic identity and local SQLite, including actual sample download and reload persistence. Hosted D1 schema exists but cloud-browser signed-in test workflow is blocked on owner authentication; no hosted test orders have yet been created. Read QA.md for exact verification boundaries.

## Launch blockers
Real merchant identity/provider approval, payment integration and signed webhooks, legal/privacy review, approved sale scope/prices/refunds, purchased-report quality assurance, receipts/support, public SEO/domain and weekly source-refresh activation. Do not equate the test workflow with live commercial readiness.

## Editorial publication gate and weekly review preparation
Every `node scripts/build-worker.mjs` now runs `scripts/content-audit.mjs` before writing build output. Missing provenance, duplicate/unsafe IDs, malformed or future review dates, non-HTTPS/credential-bearing source URLs, unqualified prices, prices on unretrieved sources and unlabelled deposits block the build. This validates structure, not truth: a human must still open and verify the official evidence.
`node scripts/review-sources.mjs [previous-manifest.json]` prints a fresh offline review queue, and optional added/removed/changed-record comparison without fetching sources or changing dates. The generated `content/source-manifest.json` is tracked with each source commit and served at `/source-manifest.json` with the existing noindex header. Its recursive deterministic SHA-256 fingerprints cover hospital snapshots and editorial guide metadata. External webpages and editorial prose are outside the fingerprint scope. Recomputing/rebuilding is not source re-verification. Review overdue/unavailable/unknown-effective-date flags remain explicit rather than automatically approved. Run `node tests/content-audit.mjs` with the other six suites.

### Operator source review

Run `node scripts/review-sources.mjs` to refresh the offline queue without changing any recorded review dates. Start with unresolved sources, overdue reviews and historical prices. Use the manifest's source and scope to check the official page. Record a new UTC review date only after reading the source and comparing the displayed claim with it. Record missing/conflicting evidence explicitly and leave case-specific appointment or visa eligibility pending. Review the hospital fee and separate appointment source independently.

Edit hospital records in `public/app.js` and guide metadata in `content/guides.json`. Guide prose is in `public/methodology.html`. Run the build and all eight test files before handing over the local result. Compare the queue with the prior manifest using the optional filename argument. A human operator must own recurring review and approve changes. No scheduled refresh runs today.

### 本地验收

在此 checkout 下使用 Node 22 运行 `node scripts/build-worker.mjs`，运行 `npm test` 执行构建及八套自动测试。预览运行 `npm run dev`，在浏览器打开 `http://127.0.0.1:4173/`。

1. 从目录打开上海预约和签证指引，对照官方链接、核实日期、复核期限和适用限制；打开 `/source-manifest.json`，核对 12 条医院记录及两条指引。
2. 将浏览器调整为约 400 CSS px。选择医院及行政问题，预览并下载请求草稿；确认每条所选问题都有待核实状态、答案、证据、日期及剩余疑问字段。用合成内容填写操作员工作表即可演练人工交付；草稿和工作表均留在本地。
3. 打开 `/demo.html`，创建合成测试订单，模拟付款、生成并下载样本，刷新检查持久化，模拟退款后检查下载入口撤回。测试数据保存在此 checkout 的 .local-demo 中。

4. 按 DELIVERY-FLOW.md 运行本地操作员 create/render 命令。对照已生成的 .local-demo/acceptance-delivery.txt，检查已答复和无法确认事项、证据及限制。
