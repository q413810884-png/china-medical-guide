# QA and source audit
Audit: 2026-11-15 UTC. This is a review date, not a publication date.

## Passed
- JavaScript syntax validation.
- DOM-mock behavior checks: 6-record render, city and text filters, zero-result state, reset, save/remove repeated, source detail scope, close/reopen, empty shortlist, disabled-payment explanation, liaison draft form and privacy warning.
- PUMCH official schedule retrieved: Dr Zhang Taiping, General Surgery, West Campus international service, 2026-11-17, consultation fee 900 CNY. This remains a dated example; not availability or general treatment pricing.
- Shanghai government directory retrieved: Huashan 8F Building 1 No12 Middle Wulumuqi Rd; Zhongshan 10B Gate No111 Yixueyuan Rd; Ruijin No197 Ruijin Rd Number Two. No verified treatment totals.
- SYSUCC official international guide retrieved: medical documents Chinese-only and hospital does not provide their translation. No verified treatment totals.
- HKU Shenzhen official ordinary/international tariff directories identified in indexed official results. Direct retrieval timed out; this limit is now disclosed. No item prices or totals asserted.

## Fixed
- Beijing decorative map status no longer says Research queue despite containing a record.
- Source review date now explicitly distinguished from source publication date.
- Shenzhen direct-fetch limitation disclosed.
- Test runner now works regardless of calling directory.
- Specific consultation dated-example label is prominent.

## Not run
- No CUA/browser tool currently available in this thread. Sites managed guidance forbids substituting an ad-hoc browser or installing one. No desktop/mobile rendered screenshots, real-browser interaction or download end-to-end tests were run.
- CSS has mobile breakpoints, but responsive code presence is not visual verification.
- No real checkout, payment, refund, email or hospital outreach flow exists.
