/**
 * Consent-gated GA4 for the marketing site. No Google tag is loaded until
 * analytics consent is granted. Advertising consent is never inferred.
 */
(function () {
  var MEASUREMENT_ID = "G-T8L8R0JP32";
  var STORAGE_KEY = "samyoj-consent-v1";
  var loaded = false;
  var pageViewSent = false;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  window["ga-disable-" + MEASUREMENT_ID] = true;
  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    analytics_storage: "denied", functionality_storage: "granted", security_storage: "granted"
  });

  function sharedChoice() {
    try {
      var entry = document.cookie.split(";").map(function (s) { return s.trim(); })
        .find(function (s) { return s.indexOf("samyoj_consent_v1=") === 0; });
      var value = entry && entry.slice("samyoj_consent_v1=".length);
      return value === "granted" || value === "denied" ? value : null;
    } catch (e) { return null; }
  }

  function saveSharedChoice(choice) {
    if (choice !== "granted" && choice !== "denied") return;
    if (location.hostname !== "samyoj.com" && !location.hostname.endsWith(".samyoj.com")) return;
    document.cookie = "samyoj_consent_v1=" + choice +
      "; Path=/; Domain=samyoj.com; Max-Age=15552000; SameSite=Lax" +
      (location.protocol === "https:" ? "; Secure" : "");
  }

  function readChoice() {
    var shared = sharedChoice();
    if (shared) return shared;
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}").choice || null; }
    catch (e) { return null; }
  }

  function pageLocation() {
    // Retain standard campaign attribution without sending arbitrary query
    // parameters or fragments, which may contain personal information.
    var url = new URL(location.href);
    var clean = new URL(url.origin + url.pathname);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid"].forEach(function (key) {
      if (url.searchParams.has(key)) clean.searchParams.set(key, url.searchParams.get(key));
    });
    return clean.href;
  }

  function safeReferrer() {
    try {
      var ref = new URL(document.referrer);
      return ref.origin + ref.pathname;
    } catch (e) { return ""; }
  }

  function applyChoice(choice) {
    var granted = choice === "granted";
    window.__samyojAnalyticsAllowed = granted;
    window["ga-disable-" + MEASUREMENT_ID] = !granted;
    gtag("consent", "update", { analytics_storage: granted ? "granted" : "denied",
      ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    if (!granted) return;
    if (!loaded) {
      loaded = true;
      gtag("js", new Date());
      gtag("config", MEASUREMENT_ID, {
        send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false, cookie_domain: "auto",
        page_location: pageLocation(), page_referrer: safeReferrer()
      });
      var script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
      document.head.appendChild(script);
    }
    if (!pageViewSent) {
      pageViewSent = true;
      gtag("event", "page_view", { page_location: pageLocation(), page_path: location.pathname, page_title: document.title });
    }
  }

  function clearAnalyticsCookies() {
    var names = ["_ga", "_ga_" + MEASUREMENT_ID.replace("G-", "")];
    names.forEach(function (name) {
      [location.hostname, "." + location.hostname, ".samyoj.com"].forEach(function (domain) {
        document.cookie = name + "=; Max-Age=0; path=/; domain=" + domain + "; SameSite=Lax";
      });
      document.cookie = name + "=; Max-Age=0; path=/; SameSite=Lax";
    });
  }

  function saveChoice(choice) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice: choice, at: Date.now() })); } catch (e) {}
    saveSharedChoice(choice);
    applyChoice(choice);
    if (choice === "denied") clearAnalyticsCookies();
  }

  window.samyojConsent = {
    get: readChoice,
    grant: function () { saveChoice("granted"); },
    deny: function () { saveChoice("denied"); }
  };
  var initialChoice = readChoice();
  if (initialChoice && !sharedChoice()) saveSharedChoice(initialChoice);
  applyChoice(initialChoice);

  var allowedEvents = {
    cta_start_trial: true, cta_book_demo: true, cta_pricing: true,
    cta_contact: true, pricing_plan_select: true, billing_period_select: true,
    contact_whatsapp_handoff: true
  };
  var allowedPlans = ["launch", "instagram", "whatsapp", "multichannel"];
  var allowedPeriods = ["monthly", "quarterly", "annual"];
  function track(name, details) {
    if (!window.__samyojAnalyticsAllowed || !Object.prototype.hasOwnProperty.call(allowedEvents, name)) return;
    var params = { page_path: location.pathname, page_location: pageLocation() };
    details = details || {};
    if (allowedPlans.indexOf(details.plan) !== -1) params.plan = details.plan;
    if (allowedPeriods.indexOf(details.billing_period) !== -1) params.billing_period = details.billing_period;
    gtag("event", name, params);
  }
  window.samyojTrack = track;

  document.addEventListener("click", function (event) {
    if (!window.__samyojAnalyticsAllowed) return;
    var el = event.target && event.target.closest ? event.target.closest("a[href], button, [data-plan]") : null;
    if (!el) return;
    var plan = el.closest("[data-est-plan], .pricing-card[data-plan]");
    if (plan) track("pricing_plan_select", { plan: plan.getAttribute("data-est-plan") || plan.getAttribute("data-plan") });
    var period = el.closest("[data-billing]");
    if (period) track("billing_period_select", { billing_period: period.getAttribute("data-billing") });

    var href = el.getAttribute("href") || "";
    var label = (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    var url;
    try { url = href ? new URL(href, location.href) : null; } catch (e) { return; }
    var isTrialLabel = /^(start|try|create)\b.*(free|trial|account)/.test(label);
    var name = "";
    if (url && url.hostname === "calendly.com") name = "cta_book_demo";
    else if (isTrialLabel && (!url || url.hostname === "app.samyoj.com")) name = "cta_start_trial";
    else if (url && url.origin === location.origin && /\/pricing(?:\.html)?\/?$/.test(url.pathname)) name = "cta_pricing";
    else if (url && url.origin === location.origin && /\/contact(?:\.html)?\/?$/.test(url.pathname)) name = "cta_contact";
    if (name) track(name);
  }, true);

  document.addEventListener("change", function (event) {
    var el = event.target;
    if (el && el.id === "samyoj-est-plan") track("pricing_plan_select", { plan: el.value });
  });
})();
