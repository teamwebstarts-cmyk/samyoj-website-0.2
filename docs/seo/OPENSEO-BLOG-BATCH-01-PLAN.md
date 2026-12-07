# OpenSEO Blog Batch 01 — Master Plan (Dec 2026)

> **Branch:** `seo/openseo-blog-batch-01`
> **Owner:** Samyoj marketing + SEO
> **Scope:** 5 new blog articles, aligned with OpenSEO project `samyoj.com/index.html`
> **Goal (next 6 weeks):** More qualified organic clicks on existing page-1 blog URLs AND five new URLs capturing fresh, high-intent long-tail queries that no existing Samyoj page targets.

---

## 1. OpenSEO context (as of 12 Nov 2026)

Snapshot pulled from the connected OpenSEO project for samyoj.com:

| Area | State |
|---|---|
| Search Console | Connected (`sc-domain:samyoj.com`) |
| GA4 | Connected (`samyoj`) |
| Reports | Site Audit (12 Nov), Competitive Landscape (12 Nov), AI Visibility Audit (12 Nov) |
| Brand query `samyoj` | Ranking ~#1 — protect, do not retitle |
| `top-7-whatsapp-business-api-providers` | ~1,624 impressions, 0 clicks, ~pos 70 — DO NOT create a second CRM/providers URL |
| `how-to-set-up-click-to-whatsapp-ads` | Page 1, 0 clicks — snippet aligned locally, needs deploy |
| `meta-whatsapp-api-pricing-2026-guide` | Page 1, 0 clicks Aug–Nov |
| `whatsapp-marketing-2026-trends` | Page 1, almost no clicks |
| AI Visibility (ChatGPT, India) | Samyoj named in **0 of 15** answers; competitors AiSensy / Interakt / Gallabox appear instead |

### Hard constraints from OpenSEO project memory

- Prices only from live pricing page: **Launch 14-day trial**, **WhatsApp ₹899/month**, **Multi-channel ₹1,499/month**, **5 team members** on paid plans, **200 AI credits/month**
- Positioning: **Meta Tech Provider on the official WhatsApp Cloud API**, NOT a Meta Business Solution Provider
- Message charges billed by Meta **at actuals, no Samyoj markup**
- Do NOT claim: separate uptime %, green-tick guarantee, unlimited seats, "Official BSP", "Official Meta Partner", unverified customer metrics, no `3x` / `90%` claims
- No invented customer results. **EdTechLab is not a published case study.**
- Writing: plain English, India-first, no "In today's fast-paced world" openers
- Trial CTA target: `https://app.samyoj.com/`

---

## 2. Why batch 01 is 5 NEW URLs, not rewrites

Existing high-potential pages (pricing guide, providers list, click-to-WhatsApp setup, marketing trends) are already on page 1 but earning zero clicks. That is a **snippet + CTR** problem, not a "we need more content" problem — those are addressed in a separate `seo/gtm-oct2026` branch.

Batch 01 opens 5 new, fresh long-tail URLs on topics **not** covered on samyoj.com today:

| # | Slug | Angle no existing URL covers |
|---|---|---|
| 1 | `whatsapp-service-conversation-charges-oct-2026` | The 1 Oct 2026 service-message billing change; current pricing guide predates it |
| 2 | `whatsapp-messaging-limit-tiers-india` | The 250 → unlimited tier ladder + verification |
| 3 | `whatsapp-business-app-vs-cloud-api-coexistence` | The 256-contact App wall + Coexistence path |
| 4 | `whatsapp-lead-follow-up-system-india` | "Leads going cold on WhatsApp" problem system |
| 5 | `no-code-whatsapp-chatbot-first-flows` | "Which flows do I automate first" angle vs the generic `ai-agents-in-whatsapp` explainer |

Each new slug is single-intent, long-tail, and has a clear internal path to `/pricing` or `app.samyoj.com`.

---

## 3. Keyword map

| # | Primary keyword | Secondary / cluster | Intent | Internal links out |
|---|---|---|---|---|
| 1 | whatsapp service conversation charges 2026 | whatsapp 1000 free service messages, meta per message pricing india | Informational → commercial | `/blog/meta-whatsapp-api-pricing-2026-guide`, `/pricing` |
| 2 | whatsapp messaging limit | whatsapp tier limit upgrade, whatsapp business verification india | Problem → informational | `/blog/whatsapp-business-api-onboarding-india-checklist`, `/pricing` |
| 3 | whatsapp business app vs api | whatsapp broadcast limit 256, whatsapp coexistence | Decision | `/blog/whatsapp-api-no-code-setup-india-guide`, `/pricing` |
| 4 | whatsapp lead follow up system | whatsapp lead response time, missed whatsapp leads | Commercial | `/blog/measure-lead-response-time-crm`, `/blog/missed-leads-across-social-inboxes`, `/pricing` |
| 5 | no code whatsapp chatbot | what to automate on whatsapp first, whatsapp chatbot flows | Commercial investigation | `/blog/ai-agents-in-whatsapp`, `/blog/whatsapp-automation-examples`, `/pricing` |

Keyword volumes are intentionally not quoted — OpenSEO's `research_keywords` returned INSUFFICIENT_CREDITS at the time this plan was committed, so volumes are to be re-pulled before each post is iterated on. The primary keywords were chosen on intent + existing content gap, not on assumed volume.

---

## 4. Humanisation & UI/UX rules for every batch-01 post

Every file in this batch must:

1. Open with the actual problem the reader is in, in 2–3 sentences. No "in the fast-paced world of" openers.
2. Follow the existing `blog/blog-template.html` visual system — same shell, nav, footer, breadcrumbs, author card, TOC box, prose, CTA banner — but with an **inline SVG hero** (not a PNG) so there is no image dependency and the file renders fast.
3. Use `canonical` to `https://samyoj.com/blog/<slug>` and `robots: index, follow` (the template default is noindex — override it per-post).
4. Include `BlogPosting` + `BreadcrumbList` JSON-LD.
5. State India context (₹, GST-style examples, Indian SMB examples) without fake customer names or metrics.
6. Reference Samyoj as a **Meta Tech Provider on the official WhatsApp Cloud API**, never "BSP".
7. Quote prices only as they appear on the live `/pricing` page: ₹899 WhatsApp, ₹1,499 Multi-channel, 5 teammates, 200 AI credits, 14-day Launch trial.
8. End with one single CTA (trial on `app.samyoj.com` OR `/pricing`), not a list of CTAs.

---

## 5. Agent / sub-agent workflow for this branch

Repo already has `.agents/`, `.kilo/`, `.cursor/` folders — this batch slots in without a new infra.

| Role | Writes to | Human gate |
|---|---|---|
| Orchestrator | `docs/seo/OPENSEO-BLOG-BATCH-01-PLAN.md` (this file), PR description | Product owner approves batch scope |
| Keyword sub-agent | Updates this file's §3 after re-pulling from OpenSEO | SEO lead signs volumes off |
| Writer sub-agent | `samyoj-homepage/blog/<slug>.html` | — |
| Humaniser sub-agent | Revised draft inside the same file (voice, Indian examples, `plain English` check, no banned words) | Founder / sales inserts a real anecdote where [SAMYOJ ANECDOTE] placeholder sits |
| Technical QA | `samyoj-homepage/_redirects`, `samyoj-homepage/sitemap.xml` | Dev verifies clean URL serves, JSON-LD validates |

---

## 6. Technical SEO deliverables shipped on this branch

- [x] 5 new `*.html` files in `samyoj-homepage/blog/`
- [x] 5 new entries in `samyoj-homepage/_redirects` so clean URLs work (`/blog/<slug>` → `/blog/<slug>.html 200`)
- [x] 5 new `<url>` entries appended to `samyoj-homepage/sitemap.xml`
- [x] Inline SVG hero per post (no PNG dependency; smaller, crisp on any screen)
- [x] `BlogPosting` + `BreadcrumbList` JSON-LD per post
- [x] `robots: index, follow` on new posts (template default is `noindex, nofollow` and must be overridden)

---

## 7. Backlink / off-page roadmap (parallel to this batch)

This branch only publishes content. Off-page work runs in parallel on a separate kanban, tracked outside the repo. Summary of the Google-safe tactics the team is running (0 paid links, 0 PBN, 0 comment spam):

### Tier 1 — Free foundation (do first, 0 cost)

| Target | Why |
|---|---|
| G2, Capterra, Capterra India, GetApp, Software Advice | Buyer-intent directory links + review traffic |
| Techjockey, SoftwareSuggest, AlternativeTo | India SMB software discovery |
| Google Business Profile, Bing Places, JustDial, IndiaMART | Entity / local signals |
| Crunchbase, LinkedIn Company Page, AngelList/Wellfound | Firmographic / brand footprint |
| Product Hunt launch | One concentrated launch day, not drip posting |

### Tier 2 — Earned (ongoing)

- **Linkable tool 1:** `/tools/whatsapp-cost-calculator` — Meta per-message rates dated and linked to Meta's pricing page
- **Linkable tool 2:** WhatsApp message template library, grouped by India vertical (real estate, education, clinic, D2C)
- **Broken-link outreach:** target dead links on competitor and marketing blogs covering WhatsApp API topics
- **Resource-page outreach:** "best tools for Indian SMBs" pages where Samyoj is genuinely a fit
- **Guest articles:** 2–3 per quarter max, each on a publication with real editorial standards, one contextual brand link
- **Expert quotes / digital PR:** respond to journalist requests (Qwoted, HARO-style lists, LinkedIn `#journorequest`) on the Oct 2026 Meta billing change — this is the biggest, freshest news angle Samyoj can own

### Tier 3 — Partnerships

- Integration listings as each integration ships (Shopify, Zoho Marketplace, Razorpay, Zapier/Make/Pabbly, Google Workspace)
- Agency / reseller partner program with a `/partners` page — partners link back naturally
- Co-marketing with complementary (non-competing) SaaS — accounting, payments, e-commerce platforms
- Customer case studies — each gets shared by the customer themselves

### What NOT to do

- No paid guest-post packages, no "1,000 backlinks for ₹X" services, no PBNs, no comment / forum signature spam
- No exact-match anchor over-use (keep brand + URL + partial-match as the majority)
- No fake reviews on G2 / Capterra
- `rel="sponsored"` on any paid or affiliate link; `rel="ugc"` on user-generated

### Targets (operating, not promises)

| Horizon | Metric | Target |
|---|---|---|
| Day 30 | Review-site listings live | 6 |
| Day 30 | Honest customer reviews on G2 / Capterra | 5 |
| Day 60 | New referring domains (Search Console) | +15 |
| Day 60 | Posts in this batch indexed in GSC | 5 / 5 |
| Day 90 | Posts in this batch with impressions > 0 | 5 / 5 |
| Day 90 | Posts in this batch with at least 1 ranking keyword in top 20 | 3 / 5 |
| Day 90 | ChatGPT India mention of Samyoj in tracked AI Visibility set | > 0 of 15 (current baseline: 0) |

---

## 8. Measurement

Primary metric for this batch: **total impressions on the 5 new URLs in Search Console**, measured weekly from publish day.

Secondary:
- CTR on each of the 5 new URLs
- Clicks from each new URL to `/pricing` and `app.samyoj.com` (GA4 event)
- Any ranking keyword reaching top 20

Data refreshes weekly by the team; monthly snapshots saved to OpenSEO as a `seo-audit` report comment.

---

## 9. Files in this batch

| File | Purpose |
|---|---|
| `docs/seo/OPENSEO-BLOG-BATCH-01-PLAN.md` | This plan (source of truth for the batch) |
| `samyoj-homepage/blog/whatsapp-service-conversation-charges-oct-2026.html` | Blog 1 |
| `samyoj-homepage/blog/whatsapp-messaging-limit-tiers-india.html` | Blog 2 |
| `samyoj-homepage/blog/whatsapp-business-app-vs-cloud-api-coexistence.html` | Blog 3 |
| `samyoj-homepage/blog/whatsapp-lead-follow-up-system-india.html` | Blog 4 |
| `samyoj-homepage/blog/no-code-whatsapp-chatbot-first-flows.html` | Blog 5 |
| `samyoj-homepage/_redirects` | 5 new clean-URL rewrites appended |
| `samyoj-homepage/sitemap.xml` | 5 new `<url>` entries appended |

---

## 10. Ship checklist for each post (reviewer uses this)

- [ ] Primary keyword in title, H1, first 100 words, one H2
- [ ] Meta description ≤ 155 chars, includes keyword + benefit
- [ ] `canonical` to `https://samyoj.com/blog/<slug>`
- [ ] `robots` meta is `index, follow` (NOT template default)
- [ ] OG + Twitter meta with real title / description
- [ ] `BlogPosting` + `BreadcrumbList` JSON-LD valid
- [ ] Inline SVG hero present (no PNG dependency)
- [ ] 3+ internal links (1 to a money page, 2 to sibling blogs)
- [ ] One CTA, pointing to `app.samyoj.com` or `/pricing`
- [ ] Prices quoted = ₹899 / ₹1,499 (NOT ₹799, NOT ₹999)
- [ ] "Meta Tech Provider" wording, NOT "BSP" / "Official Meta Partner"
- [ ] No invented customer names / results / "90%" / "3x" claims
- [ ] Clean-URL rewrite added to `_redirects`
- [ ] `sitemap.xml` entry added with today's `<lastmod>`
