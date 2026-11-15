# CareAtlas China
Owner-private working prototype. Working name not trademark/domain cleared.

## Run
Serve dist with any static server. No dependencies. Browser localStorage stores shortlist only; no patient data or accounts.

## Implemented
Responsive English directory, city and text filters, six cited records, source detail dialogs, local shortlist, TXT comparison worksheet download, planning guide, proposed product contents. Explicit no-payments state and noindex.

## Not implemented / launch blockers
Live checkout, signed webhook processing, server-side entitlements, purchased report storage/delivery, refunds, tax invoices, customer support identity, legal review, public SEO indexing, custom domain, automated weekly updates. Never enable payment for a static client-side content lock.

## Data governance
Each record has source URL, check date, scope and unknown-price handling. Current records based on official hospital/government sources checked by research agent on 2026-11-15. A single appointment price is not a hospital-wide or disease-treatment price. Source publication date unknown. Never auto-publish changed fees or visa requirements without review. Full source evidence and line-item price coverage remain a launch review requirement.

## Commercial implementation plan
1. Owner approves merchant entity, audience, scope, one-time product prices and refunds.
2. Confirm payment processor explicitly permits this informational product and complete account verification. Keep health data out of checkout metadata.
3. Implement backend checkout session and signature-verified idempotent webhooks; only successful paid events issue server-held entitlements.
4. Authenticated report access, transaction email, receipt and refund revocation.
5. Test duplicate events, failure/cancel, delayed payment, repeat download, refunds, and unauthorized access. Sandbox is not proof of live payments.
6. Public launch only after content, privacy, medical-information boundaries and payment acceptance are reviewed.
