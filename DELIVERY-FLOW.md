# Delivery workflow: implementation and launch boundaries

## Implemented now (private preview)
1. Search cited hospital records. Unknown costs stay unknown; dated fees expire into historical examples.
2. Save a browser-local shortlist and download a research worksheet with source links and price scope.
3. Select only a known hospital and allowlisted administrative questions. There are no medical free-text or upload fields.
4. Validate selection, show unsent draft for review, then download. Starting over returns to a fresh form.
5. Draft explicitly states no order, no payment, no hospital contact and no guaranteed response/appointment.
6. Source reviews older than 7 days show overdue. This is computed staleness, not an automated source refresh.

## Required before actual paid service
- Owner-approved seller identity, jurisdiction, support channel, service scope, price, turnaround, refund/cancel terms.
- Written processor eligibility for informational service and liaison scope; completed merchant verification.
- Backend checkout, signature-verified/idempotent event processing, server-side payment status and entitlements.
- Request ID and consent trail; collect minimum necessary contact details only after privacy review. Health data must not enter payment metadata or generic analytics.
- Owner-approved hospital contact procedure and case-specific consent before any personal medical information transmission.
- Delivery artifact: answered items, evidence/source dates, unavailable items, direct hospital statements vs editorial explanation, limitations and next steps.
- Access expiry and deletion policy, refund/revocation behavior, customer notifications, dispute and undeliverable handling.
- End-to-end tests: cancel, decline, delayed event, duplicate event, out-of-order event, refund, unauthorized report access and failed delivery.

These requirements are a development checklist, not completed integrations or final legal terms.
