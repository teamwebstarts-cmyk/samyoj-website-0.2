# Marketing measurement and release checklist

## Published website

- The marketing site uses GA4 measurement ID `G-T8L8R0JP32`.
- The connected Search Console domain property is `sc-domain:samyoj.com`. The existing sitemap is https://samyoj.com/sitemap.xml.
- Analytics is off until the visitor accepts. Visitors can change their choice at /legal/cookie-policy. Advertising consent stays denied.
- The marketing site sends one manual `page_view` per document after consent, plus `cta_start_trial`, `cta_book_demo`, `cta_pricing`, `cta_contact`, `pricing_plan_select`, `billing_period_select` and `contact_whatsapp_handoff` when applicable.
- CTA clicks and WhatsApp handoffs are intent signals. They do not establish a completed signup or a received lead.
- The tag receives the page path and a URL with only standard campaign parameters retained. Do not send names, email addresses, phone numbers, message text or account IDs.

## GA4 configuration and verification

1. In the web stream settings, review Enhanced Measurement. Disable automatic outbound click and form collection if URLs or forms may include personal data. Review other automatic events for the same risk.
2. In DebugView, verify that declining produces no marketing requests, accepting produces one page view, and changing the choice to disabled stops further events. Exercise pricing controls, trial and demo links, and the contact handoff.
3. Use `sign_up` only after the app confirms account creation. Use `generate_lead` only after a demo request is actually accepted by the receiving system. Configure these as key events in GA4 once the corresponding integrations are verified. Do not mark login or button clicks as completed conversions.
4. If the app uses the same GA4 stream, implement consent in the app and verify cookie scope and session continuity across samyoj.com and app.samyoj.com. Exclude authenticated content and personal data. Test the real signup flow in DebugView before relying on conversion reports.

## Search Console

1. Confirm the domain property remains verified and the existing sitemap is processed. No new DNS verification is needed for an already verified domain property.
2. Inspect the homepage, /features, /pricing and /blog/top-7-whatsapp-business-api-providers after release. Check canonical selection, indexing eligibility and rendered content.
3. Monitor clicks, impressions, CTR and average position by page and query. Search Console reporting has a delay. Compare equivalent date ranges after enough data accumulates.

## Commercial review before release

The marketing catalog in `samyoj-homepage/plan-catalog.js` mirrors the existing public pricing page. The separate app repository contains different plan names and prices. Confirm which billing configuration serves production and reconcile the approved prices, limits, tax treatment and trial terms before publishing commercial changes. This repository does not modify billing or entitlements.

Run `npm run check:marketing` for consistency and consent tests. Run `npm run check` in the full repository before merging. Verify the calculators in a preview and again on the production site after release.
