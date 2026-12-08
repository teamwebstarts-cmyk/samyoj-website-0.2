# OpenSEO Blog Batch 02 — Industry Workflow Cluster

**Branch:** `seo/openseo-blog-batch-01`  
**Prepared:** 7 December 2026  
**Scope:** Five new industry-specific problem-solving articles with reusable SVG diagrams and interactive workflow planners.

## Why this batch

OpenSEO project context says Samyoj's immediate goal is qualified organic clicks and customer conversations, not vanity traffic. The current blog already covers generic WhatsApp CRM, API setup, pricing, inbox, broadcasts, lead response time and Shopify automation. Batch 02 therefore avoids overlapping those broad pages and targets five narrower industry workflows that map directly to the Industries page:

1. Real estate lead qualification and site-visit booking
2. Education admission enquiry and counselling follow-up
3. Clinic appointment booking and reminders
4. Recruitment screening and interview scheduling
5. Travel enquiry qualification, quote follow-up and booking handoff

OpenSEO keyword research and live SERP calls were attempted on 7 December 2026 but returned `INSUFFICIENT_CREDITS`. The connected Search Console suggested the broader seeds `whatsapp provider`, `whatsapp api company`, `whatsapp crm`, `whatsapp automation`, `ai chatbots` and `whatsapp inbox`. The chosen long-tail keywords are therefore intent-led hypotheses that must be validated when credits are restored. No search-volume or keyword-difficulty numbers are invented.

## Business facts used

- Samyoj connects WhatsApp, Instagram and Facebook conversations to a team inbox and CRM.
- It supports AI-assisted replies, lead qualification, routing, follow-ups, broadcasts, workflows and appointment-oriented flows.
- Product wording: **Meta Tech Provider using official Meta Cloud APIs**, not BSP unless Meta's directory independently confirms it.
- Current live pricing is not placed in these evergreen industry articles. CTAs link to `/pricing`, preventing stale price claims from spreading through content.
- No customer result, conversion rate or performance statistic is claimed without a source.

## Keyword and URL map

| # | Primary keyword hypothesis | Secondary terms | Search intent | Target URL |
|---:|---|---|---|---|
| 1 | WhatsApp CRM for real estate | real estate lead qualification WhatsApp; property site visit booking; WhatsApp follow up for property leads | Commercial investigation + workflow | `/blog/whatsapp-crm-real-estate-lead-follow-up` |
| 2 | WhatsApp automation for education admissions | admission enquiry automation; student counselling follow up; WhatsApp chatbot for coaching institute | Commercial investigation + workflow | `/blog/whatsapp-automation-education-admissions` |
| 3 | WhatsApp appointment booking for clinics | clinic WhatsApp automation; patient appointment reminders; healthcare WhatsApp workflow | Problem-solving + commercial | `/blog/whatsapp-appointment-booking-clinics` |
| 4 | WhatsApp recruitment automation | candidate screening WhatsApp; interview scheduling automation; recruitment chatbot workflow | Problem-solving + commercial | `/blog/whatsapp-recruitment-automation` |
| 5 | WhatsApp automation for travel agencies | travel enquiry automation; WhatsApp quotation follow up; travel lead management CRM | Commercial investigation + workflow | `/blog/whatsapp-automation-travel-agencies` |

## Cannibalisation controls

- Do not target the broad keyword `WhatsApp automation` as the primary term; `/blog/whatsapp-automation-examples` already exists.
- Do not make Blog 1 a generic CRM definition page; `/blog/what-is-whatsapp-crm` and `/blog/whatsapp-crm-small-teams-india-guide` already own that intent.
- Do not turn Blog 2 into a generic chatbot explainer; `/blog/ai-agents-in-whatsapp` and Batch 01's chatbot page cover the category.
- Do not repeat the generic lead-response-time article. Each post uses an industry-specific lifecycle, fields and handoff rules.
- Do not repeat Shopify/COD content in this batch; `/blog/whatsapp-crm-for-shopify-ecommerce-automation` already covers that use case.

## Shared UX system

All five pages use `samyoj-blog-batch02.css` and include:

- Responsive two-column hero with an original inline SVG illustration
- Search-intent answer in the first paragraph
- Sticky desktop contents card; collapsible/mobile-safe article layout
- Industry workflow diagram and stage-by-stage guidance
- Interactive workflow planner with accessible buttons and result panel
- Copy-ready message examples with visible variables
- Decision tables, implementation checklist, FAQ accordion
- Related internal links and an evergreen CTA to Features, Industries or Pricing
- BlogPosting, BreadcrumbList and FAQPage structured data
- `prefers-reduced-motion`, keyboard focus states, minimum 44px controls and no external JS

## Content standards

1. Reader first: open with a real operational failure, not Samyoj product copy.
2. Direct answer in the first 100 words.
3. Human examples are explicitly labelled hypothetical unless a named customer approves publication.
4. Health and education articles avoid legal, medical or regulatory guarantees.
5. Automation always includes a human handoff path.
6. Every CTA is contextual. Product promotion stays below the useful answer.
7. Titles target roughly 50–62 characters and descriptions roughly 145–160 characters.
8. Clean canonical URLs, no `.html` in visible internal links.

## Per-post interactive elements

| Article | SVG story | Interactive element |
|---|---|---|
| Real estate | Lead-to-site-visit pipeline | Lead routing planner based on budget, city and timeline |
| Education | Enquiry-to-enrolment timeline | Admission follow-up sequence builder |
| Clinics | Appointment lifecycle | Reminder timing planner with privacy-safe data checklist |
| Recruitment | Candidate funnel | Screening workflow builder and handoff recommendation |
| Travel | Enquiry-to-booking journey | Quote follow-up planner by trip urgency and traveller type |

## QA and publishing acceptance criteria

- [ ] Exact primary keyword appears naturally in title, H1, intro, one H2 and meta description.
- [ ] One H1; logical H2/H3 order.
- [ ] Canonical points to the clean production URL.
- [ ] OG title, description and article-specific SVG card are present.
- [ ] BlogPosting, BreadcrumbList and visible FAQ schema match page content.
- [ ] Interactive planner works with keyboard and has a no-JavaScript explanation.
- [ ] No invented customer outcome, unsupported statistic or regulatory promise.
- [ ] At least three internal links: Industries, Features/Pricing and one related guide.
- [ ] Blog index card added and sitemap entry added before merge.
- [ ] Preview tested at 360px, 768px and desktop.
- [ ] OpenSEO volumes/KD added to this plan when credits are restored.

## Measurement

Track each URL separately in Search Console and analytics:

- Impressions and non-brand queries
- CTR and average position
- Planner interactions
- Clicks to `/features`, `/industries`, `/pricing` and the trial URL
- Assisted trial/customer-conversation events

Review after 28 and 56 days. Improve titles and introductions on pages receiving impressions but no clicks; expand FAQs from real Search Console queries rather than publishing another overlapping URL.
