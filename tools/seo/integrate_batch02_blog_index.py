#!/usr/bin/env python3
"""Safely integrate Batch 02 industry workflow guides into samyoj-homepage/blog.html.

Run from the repository root after the SEO branch has been updated with the latest
main blog.html:

    python3 tools/seo/integrate_batch02_blog_index.py

The script is idempotent: running it twice should not duplicate the section,
CSS/JS links, or ItemList entries. It also works with the minified JSON-LD
currently used by the main blog page.
"""
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[2]
BLOG = ROOT / "samyoj-homepage" / "blog.html"
CSS = ROOT / "samyoj-homepage" / "samyoj-blog-integrated.css"

BLOGS = [
    {
        "title": "WhatsApp CRM for Real Estate: From Enquiry to Site Visit",
        "slug": "whatsapp-crm-real-estate-lead-follow-up",
        "kicker": "Real estate · 11 min",
        "desc": "Qualify budget and location, assign one owner and move serious buyers toward a site visit without repetitive chasing.",
        "img": "/images/blog/real-estate-workflow.svg",
        "alt": "Property enquiry moving through qualification, agent assignment and a booked site visit",
        "topics": "sales lead-management real-estate",
        "cta": "Read the playbook",
        "featured": True,
    },
    {
        "title": "WhatsApp Automation for Education Admissions",
        "slug": "whatsapp-automation-education-admissions",
        "kicker": "Education · 10 min",
        "desc": "Separate student and parent questions, collect the right details and give counsellors a clean follow-up path.",
        "img": "/images/blog/education-admissions-workflow.svg",
        "alt": "Admission enquiry moving through course qualification, counsellor assignment and counselling booking",
        "topics": "sales people education admissions",
        "cta": "Build the admissions flow",
    },
    {
        "title": "WhatsApp Appointment Booking for Clinics",
        "slug": "whatsapp-appointment-booking-clinics",
        "kicker": "Clinics · 10 min",
        "desc": "Route booking requests, offer sensible reminder paths and keep sensitive medical conversations with trained staff.",
        "img": "/images/blog/clinic-appointment-workflow.svg",
        "alt": "Clinic patient selecting a service, booking an appointment slot and receiving a reminder",
        "topics": "service healthcare clinics appointments",
        "cta": "Plan the appointment journey",
    },
    {
        "title": "WhatsApp Recruitment Automation Without Losing the Human Touch",
        "slug": "whatsapp-recruitment-automation",
        "kicker": "Recruitment · 10 min",
        "desc": "Screen the basics, capture consent, schedule interviews and make recruiter handoffs explicit.",
        "img": "/images/blog/recruitment-workflow.svg",
        "alt": "Candidate moving through initial screening, recruiter review and interview scheduling",
        "topics": "people service recruitment hiring",
        "cta": "See the hiring workflow",
    },
    {
        "title": "WhatsApp Automation for Travel Agencies",
        "slug": "whatsapp-automation-travel-agencies",
        "kicker": "Travel · 10 min",
        "desc": "Turn vague trip enquiries into a usable brief, a tailored quote and a timed agent follow-up.",
        "img": "/images/blog/travel-agency-workflow.svg",
        "alt": "Travel enquiry converted into a qualified brief, tailored quote and agent follow-up",
        "topics": "sales service travel quotes",
        "cta": "Create the quote workflow",
    },
]


def card(item: dict) -> str:
    classes = "syi-card syi-card-featured" if item.get("featured") else "syi-card"
    return f'''          <article class="{classes}" data-guide-card data-topics="{item['topics']}">
            <a class="syi-media" href="/blog/{item['slug']}" aria-label="Read {item['title']}">
              <img src="{item['img']}" alt="{item['alt']}" width="720" height="520" loading="lazy" decoding="async">
            </a>
            <div class="syi-body">
              <span class="syi-kicker">{item['kicker']}</span>
              <h3><a href="/blog/{item['slug']}">{item['title']}</a></h3>
              <p>{item['desc']}</p>
              <a class="syi-read" href="/blog/{item['slug']}">{item['cta']} <span aria-hidden="true">→</span></a>
            </div>
          </article>'''


def industry_block() -> str:
    cards = "\n\n".join(card(item) for item in BLOGS)
    return f'''
    <!-- Industry workflow guides: focused, practical playbooks for five service sectors. -->
    <section class="syi-section blog-animate" id="industry-workflow-guides" data-guide-discovery aria-labelledby="industry-workflow-title">
      <div class="syi-wrap">
        <div class="syi-head">
          <div>
            <span class="syi-eyebrow">New industry playbooks</span>
            <h2 id="industry-workflow-title">Turn everyday enquiries into clear next steps</h2>
            <p>Pick an industry to see a practical WhatsApp workflow, message examples, handoff rules and an interactive planner. These guides are written for the real gaps that make leads go cold.</p>
          </div>
          <a class="syi-all" href="/blog-industry-workflows">Explore the complete collection <span aria-hidden="true">→</span></a>
        </div>

        <nav class="syi-topic-nav" aria-label="Blog guide shortcuts">
          <a href="#latest-articles">All guides</a>
          <a href="#industry-workflow-guides" aria-current="true">Industry workflows</a>
          <a href="/blog/whatsapp-crm-pricing-india-breakdown-2026">API &amp; pricing</a>
          <a href="/blog/whatsapp-lead-follow-up-system-india">Lead management</a>
          <a href="/blog/no-code-whatsapp-chatbot-first-flows">Automation</a>
          <a href="/blog/whatsapp-business-api-messages-not-delivered">Troubleshooting</a>
        </nav>

        <div class="syi-tools" role="search" aria-label="Search industry workflow guides">
          <label class="syi-search">
            <span class="syi-sr-only">Search industry workflow guides</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.6-3.6"></path></svg>
            <input type="search" data-guide-search placeholder="Search real estate, admissions, clinics…" autocomplete="off">
          </label>
          <div class="syi-filters" aria-label="Filter by industry">
            <button class="syi-filter" type="button" data-guide-filter="all" aria-pressed="true">All</button>
            <button class="syi-filter" type="button" data-guide-filter="sales" aria-pressed="false">Sales</button>
            <button class="syi-filter" type="button" data-guide-filter="service" aria-pressed="false">Service</button>
            <button class="syi-filter" type="button" data-guide-filter="people" aria-pressed="false">People</button>
          </div>
          <p class="syi-count" data-guide-count aria-live="polite">5 guides shown</p>
        </div>

        <div class="syi-grid">
{cards}
        </div>
        <div class="syi-empty" data-guide-empty role="status"><strong>No guide matches that search.</strong><span> Try a broader phrase or choose “All”.</span></div>
      </div>
    </section>

'''


def add_assets(html: str) -> str:
    css_link = '  <link rel="stylesheet" href="samyoj-blog-integrated.css?v=3">'
    if css_link not in html:
        marker = '  <link rel="stylesheet" href="samyoj-blog-all.css?v=2">'
        if marker not in html:
            raise SystemExit("Could not find blog stylesheet marker")
        html = html.replace(marker, marker + "\n" + css_link, 1)

    if 'id="industry-workflow-guides"' not in html:
        marker = '    <div class="blog-main-layout">'
        if marker not in html:
            raise SystemExit("Could not find blog main-layout marker")
        html = html.replace(marker, industry_block() + marker, 1)

    js_link = '  <script defer src="samyoj-blog-integrated.js?v=3"></script>'
    if js_link not in html:
        if "</body>" not in html:
            raise SystemExit("Could not find closing body")
        html = html.replace("</body>", js_link + "\n</body>", 1)
    return html


def update_json_ld(html: str) -> str:
    script_re = re.compile(r'(<script\s+type=["\']application/ld\+json["\']>)(.*?)(</script>)', re.S)
    match = script_re.search(html)
    if not match:
        raise SystemExit("Could not find JSON-LD script")

    prefix, raw_json, suffix = match.groups()
    data = json.loads(raw_json)
    graph = data.get("@graph", [])
    item_list = None
    for node in graph:
        node_type = node.get("@type")
        if node_type == "ItemList" or node.get("@id") == "https://samyoj.com/blog#articles":
            item_list = node
            break
    if item_list is None:
        raise SystemExit("Could not find ItemList node in JSON-LD")

    rows = item_list.setdefault("itemListElement", [])
    existing_urls = {row.get("url") for row in rows if isinstance(row, dict)}
    next_position = max([int(row.get("position", 0)) for row in rows if isinstance(row, dict)] or [0]) + 1
    added = 0
    for item in BLOGS:
        url = f"https://samyoj.com/blog/{item['slug']}"
        if url in existing_urls:
            continue
        rows.append({"@type": "ListItem", "position": next_position, "name": item["title"], "url": url})
        next_position += 1
        added += 1

    if added:
        item_list["numberOfItems"] = len(rows)
    else:
        item_list["numberOfItems"] = len(rows)

    new_json = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return html[:match.start()] + prefix + new_json + suffix + html[match.end():]


def update_css() -> None:
    if not CSS.exists():
        return
    css = CSS.read_text(encoding="utf-8")
    if "/* Batch 02 main blog index additions */" in css:
        return
    css += '''

/* Batch 02 main blog index additions */
.syi-topic-nav{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 18px}
.syi-topic-nav a{display:inline-flex;min-height:40px;align-items:center;padding:8px 12px;border:1px solid var(--syi-line);border-radius:999px;background:#fff;color:#445066;font-size:.88rem;font-weight:800;text-decoration:none}
.syi-topic-nav a:hover,.syi-topic-nav a:focus-visible,.syi-topic-nav a[aria-current="true"]{border-color:#cfc7ff;background:var(--syi-wash);color:var(--syi-brand-dark)}
.syi-tools{display:grid;grid-template-columns:minmax(240px,1fr) auto;gap:14px;align-items:center;margin:0 0 18px;padding:16px;border:1px solid var(--syi-line);border-radius:20px;background:#fff;box-shadow:0 12px 32px rgba(25,31,56,.06)}
.syi-tools .syi-count{grid-column:1/-1;margin:-4px 0 0}.syi-sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.syi-card h3 a{color:inherit;text-decoration:none}.syi-card h3 a:hover{color:var(--syi-brand-dark)}.syi-read{display:inline-flex;align-items:center;gap:6px;margin-top:auto;color:var(--syi-brand-dark);font-weight:850;text-decoration:none}.syi-read:hover{text-decoration:underline}.syi-card .syi-body{min-height:250px}.syi-card-featured{border-color:#cbc2ff}
@media(max-width:700px){.syi-tools{grid-template-columns:1fr}.syi-topic-nav{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.syi-topic-nav a{flex:0 0 auto}.syi-card .syi-body{min-height:0}}
'''
    CSS.write_text(css, encoding="utf-8")


def validate() -> None:
    html = BLOG.read_text(encoding="utf-8")
    failures = []
    checks = {
        "industry section once": html.count('id="industry-workflow-guides"') == 1,
        "five cards": html.count("data-guide-card") == 5,
        "css linked": "samyoj-blog-integrated.css?v=3" in html,
        "js linked": "samyoj-blog-integrated.js?v=3" in html,
        "batch01 retained": "whatsapp-service-conversation-charges-oct-2026" in html,
        "batch02 retained": "whatsapp-automation-travel-agencies" in html,
        "stale pricing absent": "₹899" not in html and "200 AI credits" not in html,
    }
    match = re.search(r'<script\s+type=["\']application/ld\+json["\']>(.*?)</script>', html, re.S)
    if match:
        data = json.loads(match.group(1))
        item_list = next((node for node in data.get("@graph", []) if node.get("@type") == "ItemList" or node.get("@id") == "https://samyoj.com/blog#articles"), None)
        checks["itemlist count is 50"] = bool(item_list and item_list.get("numberOfItems") == 50 and len(item_list.get("itemListElement", [])) == 50)
        for item in BLOGS:
            checks[f"schema has {item['slug']}"] = bool(item_list and any(row.get("url") == f"https://samyoj.com/blog/{item['slug']}" for row in item_list.get("itemListElement", [])))
    else:
        checks["jsonld found"] = False
    for name, ok in checks.items():
        if not ok:
            failures.append(name)
    if failures:
        raise SystemExit("Validation failed: " + ", ".join(failures))


def main() -> int:
    if not BLOG.exists():
        raise SystemExit(f"Missing {BLOG}")
    html = BLOG.read_text(encoding="utf-8")
    html = add_assets(html)
    html = update_json_ld(html)
    BLOG.write_text(html, encoding="utf-8")
    update_css()
    validate()
    print("Batch 02 industry workflow block integrated into samyoj-homepage/blog.html")
    return 0


if __name__ == "__main__":
    sys.exit(main())
