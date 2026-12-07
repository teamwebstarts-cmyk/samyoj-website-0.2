# Batch 02 QA Manifest

Branch: `seo/openseo-blog-batch-01`  
Prepared: 7 December 2026

## OpenSEO alignment

- Project: Samyoj (`samyoj.com`)
- GSC and GA are connected in OpenSEO.
- Current priority is qualified organic clicks and trial/contact actions, not vanity traffic.
- OpenSEO currently suggests seeds around `whatsapp provider`, `whatsapp api company`, `whatsapp crm`, `whatsapp automation`, `whatsapp marketing`, `conversational sales` and `whatsapp inbox`.
- Fresh volume/KD research could not run because the workspace returned `INSUFFICIENT_CREDITS`. No volume or difficulty numbers were invented.
- Batch 02 therefore uses high-intent industry modifiers to reduce direct cannibalisation with the existing broad WhatsApp CRM and automation content.

## Published-ready paths

| Article | Primary query hypothesis | Interactive module | SVG |
|---|---|---|---|
| `/blog/whatsapp-crm-real-estate-lead-follow-up` | WhatsApp CRM for real estate | Qualification/routing planner | `images/blog/real-estate-workflow.svg` |
| `/blog/whatsapp-automation-education-admissions` | WhatsApp automation for education admissions | Admissions planner | `images/blog/education-admissions-workflow.svg` |
| `/blog/whatsapp-appointment-booking-clinics` | WhatsApp appointment booking for clinics | Appointment-path planner | `images/blog/clinic-appointment-workflow.svg` |
| `/blog/whatsapp-recruitment-automation` | WhatsApp recruitment automation | Screening planner | `images/blog/recruitment-workflow.svg` |
| `/blog/whatsapp-automation-travel-agencies` | WhatsApp automation for travel agencies | Quote/follow-up planner | `images/blog/travel-agency-workflow.svg` |

## Discovery integration

- Main sitemap contains all five canonical URLs.
- `/blog-industry-workflows` is a new indexable collection page linking all five posts.
- The collection page includes CollectionPage + ItemList schema.
- Vercel clean-URL rewrite and `.html` redirect exist for the new collection page.
- Blog pages already link to clean internal URLs and load `/analytics.js`.

## Content and UX checks completed

- Unique title, meta description and canonical on every post.
- `index, follow, max-image-preview:large` on every post.
- BlogPosting + BreadcrumbList + visible FAQ/FAQPage schema.
- Original SVG hero artwork with title and description for accessibility.
- Responsive shared stylesheet, 44px controls, focus-visible states, reduced-motion and print styles.
- One useful interactive planner per post.
- No product price, AI-credit limit, ROI statistic or fabricated customer result in Batch 02.
- Healthcare and hiring guides include human handoff and decision-boundary language.
- Every post links to Features, Industries, Pricing, the batch hub and related content.

## Required preview checks before merge

1. Open `/blog-industry-workflows` at 360px, 768px and 1440px.
2. Open all five posts and click every planner control.
3. Confirm the result region updates without console errors.
4. Confirm SVG text remains readable on a 360px viewport.
5. Validate JSON-LD on all six pages.
6. Confirm clean URL returns 200 and `.html` returns one 308/301 hop to the clean URL.
7. Confirm `/sitemap.xml` is valid and lists each URL once.
8. Check trial clicks create GA4 `cta_start_trial` events.

## Merge decision

Batch 02 content and repository integration are ready for preview review. Do not merge the entire PR until Batch 01's older pricing/product claims and PR description are reconciled with the current source of truth.
