/**
 * Samyoj cookie consent banner
 * ----------------------------
 * Renders a small bar on first visit, stores the choice, and calls
 * window.samyojConsent.grant() / .deny() so analytics.js can update Google
 * Consent Mode.
 *
 * Deliberately dependency-free and ~2 KB. Styles are injected once so no page
 * needs a new <link> tag.
 *
 * Included by every page: <script defer src="/consent.js"></script>
 */
(function () {
  var STORAGE_KEY = "samyoj-consent-v1";

  function hasChoice() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      return parsed && (parsed.choice === "granted" || parsed.choice === "denied");
    } catch (e) { return false; }
  }

  function injectStyles() {
    if (document.getElementById("samyoj-consent-style")) return;
    var css = [
      "#samyoj-consent{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;",
      "background:#0b1528;color:#e8edf7;font:14px/1.5 Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;",
      "padding:16px 20px;box-shadow:0 -4px 24px rgba(0,0,0,.28);",
      "display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap}",
      "#samyoj-consent[hidden]{display:none}",
      "#samyoj-consent p{margin:0;max-width:640px;color:#c7d2e4}",
      "#samyoj-consent a{color:#a5b4fc;text-decoration:underline}",
      "#samyoj-consent .sc-actions{display:flex;gap:10px;flex-shrink:0}",
      "#samyoj-consent button{font:inherit;font-weight:700;cursor:pointer;border-radius:8px;",
      "padding:9px 18px;border:1.5px solid transparent;transition:background .15s,border-color .15s}",
      "#samyoj-consent .sc-accept{background:#4b2eeb;color:#fff}",
      "#samyoj-consent .sc-accept:hover{background:#3b22c7}",
      "#samyoj-consent .sc-decline{background:transparent;color:#c7d2e4;border-color:#3d4a63}",
      "#samyoj-consent .sc-decline:hover{border-color:#c7d2e4}",
      "#samyoj-consent button:focus-visible{outline:2px solid #a5b4fc;outline-offset:2px}",
      "@media(max-width:600px){#samyoj-consent{padding:14px 16px;gap:12px}",
      "#samyoj-consent .sc-actions{width:100%}#samyoj-consent button{flex:1}}",
      "@media(prefers-reduced-motion:reduce){#samyoj-consent button{transition:none}}"
    ].join("");
    var style = document.createElement("style");
    style.id = "samyoj-consent-style";
    style.textContent = css;
    document.head.appendChild(style);
  }

  function build() {
    var bar = document.createElement("div");
    bar.id = "samyoj-consent";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Cookie consent");
    bar.innerHTML =
      '<p>We use Google Analytics to understand how the site is used. ' +
      'Nothing is measured until you accept. ' +
      '<a href="/legal/cookie-policy">Cookie policy</a></p>' +
      '<div class="sc-actions">' +
      '<button type="button" class="sc-decline">Decline</button>' +
      '<button type="button" class="sc-accept">Accept</button>' +
      "</div>";
    return bar;
  }

  function finish(bar, choice) {
    if (window.samyojConsent) {
      if (choice === "granted") window.samyojConsent.grant();
      else window.samyojConsent.deny();
    }
    bar.hidden = true;
    bar.remove();
  }

  function init() {
    if (hasChoice()) return; // respect a previous decision, no banner
    injectStyles();
    var bar = build();
    document.body.appendChild(bar);

    bar.querySelector(".sc-accept").addEventListener("click", function () {
      finish(bar, "granted");
    });
    bar.querySelector(".sc-decline").addEventListener("click", function () {
      finish(bar, "denied");
    });

    // Move focus to the bar so keyboard users are not stranded behind it.
    var first = bar.querySelector(".sc-accept");
    if (first) first.focus({ preventScroll: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
