/**
 * Samyoj Analytics (GA4 via gtag.js) with GDPR consent gating
 * ----------------------------------------------------------
 * Loads asynchronously; never blocks rendering.
 *
 * Consent model (Google Consent Mode v2):
 *   - Default state is `denied` for analytics_storage, ad_storage,
 *     ad_user_data and ad_personalization. Nothing is stored and no
 *     measurement is sent until the visitor opts in.
 *   - The banner shipped by `consent.js` calls
 *     `window.samyojConsent.grant()` or `.deny()`.
 *   - The choice persists in localStorage under `samyoj-consent-v1`.
 *
 * Why this exists: the site previously fired gtag("config") immediately on
 * every page load with no consent gate, while features.html advertised
 * "GDPR Ready". Under GDPR/ePrivacy, analytics cookies need consent in the EU.
 * Consent Mode keeps the tag present but suppresses storage and measurement
 * until the visitor agrees.
 *
 * Included by every page: <script defer src="/analytics.js"></script>
 */
(function () {
  var MEASUREMENT_ID = "G-T8L8R0JP32";
  if (/^G-XXXXXXXXXX$/.test(MEASUREMENT_ID)) return; // not configured

  var STORAGE_KEY = "samyoj-consent-v1";

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;

  // Consent Mode v2 defaults. Must run before gtag("config").
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
    wait_for_update: 500
  });

  gtag("js", new Date());

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
  document.head.appendChild(s);

  // Config with storage denied by default: the tag loads but writes no cookies
  // and sends no measurement events until consent is granted below.
  gtag("config", MEASUREMENT_ID, {
    anonymize_ip: true,
    send_page_view: false
  });

  function readChoice() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw).choice || null;
    } catch (e) { return null; }
  }

  function applyChoice(choice) {
    var granted = choice === "granted";
    gtag("consent", "update", {
      ad_storage: granted ? "granted" : "denied",
      ad_user_data: granted ? "granted" : "denied",
      ad_personalization: granted ? "granted" : "denied",
      analytics_storage: granted ? "granted" : "denied"
    });
    if (granted) {
      // Only now send the page view that was held back.
      gtag("event", "page_view", {
        page_path: location.pathname + location.search,
        page_location: location.href,
        page_title: document.title
      });
    }
    window.__samyojAnalyticsAllowed = granted;
  }

  var stored = readChoice();
  if (stored) applyChoice(stored);
  else window.__samyojAnalyticsAllowed = false;

  // Public API used by consent.js
  window.samyojConsent = {
    get: function () { return readChoice(); },
    grant: function () {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice: "granted", at: Date.now() })); } catch (e) {}
      applyChoice("granted");
    },
    deny: function () {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice: "denied", at: Date.now() })); } catch (e) {}
      applyChoice("denied");
    }
  };

  // CTA click tracking. Gated on consent so no events leave the browser until
  // the visitor agrees.
  document.addEventListener("click", function (event) {
    if (!window.__samyojAnalyticsAllowed) return;
    var el = event.target && event.target.closest ? event.target.closest("a[href], button") : null;
    if (!el) return;
    var href = el.tagName === "A" ? (el.getAttribute("href") || "") : "";
    var label = (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    var name = "";
    if (/calendly\.com/i.test(href)) name = "cta_book_demo";
    else if (/app\.samyoj\.com/i.test(href)) name = "cta_start_trial";
    else if (/(?:^|\/)pricing(?:\.html)?(?:$|[?#])/i.test(href)) name = "cta_pricing";
    else if (/(?:^|\/)contact(?:\.html)?(?:$|[?#])/i.test(href)) name = "cta_contact";
    else if (el.tagName === "BUTTON" && /start for free|start free|free trial|start 14-day/.test(label)) name = "cta_start_trial";
    if (!name) return;
    gtag("event", name, {
      link_url: el.tagName === "A" ? el.href : "https://app.samyoj.com/",
      page_path: location.pathname,
      link_text: label.slice(0, 80)
    });
  }, true);
})();
