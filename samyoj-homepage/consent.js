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
  var STORAGE_KEY = "samyoj-consent-v2";

  function hasChoice() {
    if (window.samyojConsent) return !!window.samyojConsent.get();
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
      "#samyoj-consent{position:fixed;z-index:2147483000;right:16px;bottom:16px;",
      "max-width:min(340px,calc(100vw - 32px));box-sizing:border-box;",
      "background:#0b1528;color:#e8edf7;",
      "font:12.5px/1.5 Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;",
      "padding:11px 13px;border-radius:11px;box-shadow:0 8px 28px rgba(15,23,42,.22);",
      "display:flex;flex-direction:column;gap:9px;animation:sc-rise .22s ease-out}",
      "@keyframes sc-rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}",
      "#samyoj-consent[hidden]{display:none}",
      "#samyoj-consent p{margin:0;color:#c7d2e4;font-size:12.5px;line-height:1.45}",
      "#samyoj-consent a{color:#a5b4fc;text-decoration:underline}",
      "#samyoj-consent .sc-actions{display:flex;gap:7px;justify-content:flex-end}",
      "#samyoj-consent button{font:inherit;font-size:12px;font-weight:700;cursor:pointer;",
      "border-radius:7px;padding:6px 13px;border:1px solid transparent;",
      "transition:background .15s,border-color .15s}",
      "#samyoj-consent .sc-accept{background:#4b2eeb;color:#fff}",
      "#samyoj-consent .sc-accept:hover{background:#3b22c7}",
      "#samyoj-consent .sc-decline{background:transparent;color:#c7d2e4;border-color:#3d4a63}",
      "#samyoj-consent .sc-decline:hover{border-color:#c7d2e4}",
      "#samyoj-consent button:focus-visible{outline:2px solid #a5b4fc;outline-offset:2px}",
      "@media(max-width:600px){#samyoj-consent{left:12px;right:12px;bottom:12px;",
      "max-width:none;padding:11px 12px}}",
      "@media(prefers-reduced-motion:reduce){#samyoj-consent{animation:none}",
      "#samyoj-consent button{transition:none}}"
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
      '<p>We use Google Analytics for website usage and successful app signups. ' +
      'Your choice applies across Samyoj. Nothing is measured until you accept. ' +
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

  function bindSettings() {
    var buttons = document.querySelectorAll("[data-samyoj-consent]");
    var status = document.getElementById("samyoj-consent-status");
    function updateStatus() {
      if (!status || !window.samyojConsent) return;
      var choice = window.samyojConsent.get();
      status.textContent = choice === "granted" ? "Analytics is enabled." :
        choice === "denied" ? "Analytics is disabled." : "Analytics is disabled until you choose.";
    }
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener("click", function () {
        if (!window.samyojConsent) return;
        if (button.getAttribute("data-samyoj-consent") === "granted") window.samyojConsent.grant();
        else window.samyojConsent.deny();
        updateStatus();
      });
    });
    updateStatus();
  }

  function init() {
    bindSettings();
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
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
