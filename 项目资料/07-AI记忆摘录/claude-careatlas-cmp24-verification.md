---
name: careatlas-cmp24-verification
description: "Careatlas site (careatlas-china-liyue.exquisitegem1.chatgpt.site) verification findings — which pages are open vs access-gated online, China egress 403, and the sitemap/robots mismatch."
metadata:
  node_type: memory
  type: project
  originSessionId: 33323f24-bf04-48b3-a8c4-c789f5ea63e0
  modified: 2026-12-01T18:41:31.318Z
---

CMP-24 verification of the careatlas OpenAI-Sites site, done from a non-China egress (Frankfurt DE via proxy 127.0.0.1:7890) with real headless Chrome + local preview (node scripts/preview.mjs, :4321). Evidence on disk: `.sites-checkout/output/sites-check-cmp24/` (CMP24-核验报告.md + raw/).

Findings:
- **6 content/landing pages OPEN online** (HTTP 200, full content, Chinese present, CTA "Check your condition and adult/child coverage"): `/`, `/conditions.html`, `/language.html`, `/china-hospital-appointments.html`, `/china-medical-costs.html`, `/planning-medical-care-china.html`.
- **Hospital archive pages `/hospitals/*` (30 in sitemap) are access-gated online**: unauthenticated fetch returns a "Sign in to access information / Check your seven-day access" gate (→ /access.html, which is `noindex,nofollow`); full content only shows in the local no-paywall preview. So 30 hospital URLs are sitemap-listed but serve a noindex gate to non-authenticated crawlers = **sitemap/robots mismatch** (separate card).
- **China mainland egress** (Shanghai CN 114.92.121.52): all paths **HTTP 403 + `cf-mitigated: challenge`** ("Just a moment"). This is a Cloudflare block, NOT the site being down — non-China egress returns 200. Do not conclude "site offline" from the CN 403.
- Googlebot: `x-robots-tag: index, follow` on home; `/robots.txt` = Allow / except Disallow /api/ + Sitemap declared. Content pages crawlable.
- Open items (out of scope per task禁区, flagged not fixed): per-hospital online content needs a "seven-day access" account (touching credentials = forbidden); sitemap/robots mismatch → separate card.
- See [[bash-shell-path-quirk]] for the fetch method (headless Chrome, not raw curl).
