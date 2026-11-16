# 中国医疗信息与对接 · China Medical Information & Liaison
Owner-private working prototype; working name is not trademark/domain cleared.

## Source and build
Edit `public/` for the directory and clearly labeled test UI, `worker/handler.mjs` for the server. Run `node scripts/build-worker.mjs` to embed assets in the Worker. `.openai/hosting.json` preserves the existing project and declares D1 `DB`. `dist/server/index.js` is generated; do not edit it. Do not use the old static dist root as the current app.

## Implemented
12 official-source-backed hospital records; search/city filters; source dialogs; local shortlist and worksheet download; unsent administrative liaison draft. Dated fees become historical after service date; old reviews are marked overdue, not automatically refreshed.
Private `/demo.html` has authenticated TEST ONLY orders with a fixed USD 5 fixture, simulated payment/refund, sample report response and D1 persistence. No payment provider is connected. No hospital is contacted. No patient data/free-text fields are accepted. Users may explicitly confirm per-order deletion; sample access expires after 30 days. Minimal pseudonymous deletion receipts have a 90-day expiry target, with automatic physical cleanup still disabled. This is not a PayPal sandbox integration or purchased research delivery.

## Verification
Run `node tests/smoke.cjs`, `node tests/order-domain.cjs`, `node tests/server-demo.mjs`, `node tests/sample-report.mjs`, `node tests/demo-ui.cjs`, and `node tests/pages.mjs`. Directory has actual desktop and 400-CSS-pixel browser checks. Local-development server demo has a real-browser full cycle using a clearly labeled synthetic identity and local SQLite, including actual sample download and reload persistence. Hosted D1 schema exists but cloud-browser signed-in test workflow is blocked on owner authentication; no hosted test orders have yet been created. Read QA.md for exact verification boundaries.

## Launch blockers
Real merchant identity/provider approval, payment integration and signed webhooks, legal/privacy review, approved sale scope/prices/refunds, purchased-report quality assurance, receipts/support, public SEO/domain and weekly source-refresh activation. Do not equate the test workflow with live commercial readiness.

## Editorial publication gate and weekly review preparation
Every `node scripts/build-worker.mjs` now runs `scripts/content-audit.mjs` before writing build output. Missing provenance, duplicate/unsafe IDs, malformed or future review dates, non-HTTPS/credential-bearing source URLs, unqualified prices, prices on unretrieved sources and unlabelled deposits block the build. This validates structure, not truth: a human must still open and verify the official evidence.
`node scripts/review-sources.mjs [previous-manifest.json]` prints a fresh offline review queue, and optional added/removed/changed-record comparison without fetching sources or changing dates. The generated `content/source-manifest.json` is tracked with each source commit and served at `/source-manifest.json` under the existing private Site policy. Its recursive deterministic SHA-256 fingerprints cover our hospital record snapshots, not source-page bytes. Recomputing/rebuilding is not source re-verification. Review overdue/unavailable/unknown-effective-date flags remain explicit rather than automatically approved. Run `node tests/content-audit.mjs` with the other six suites.
