/*!
 * samyoj-magic-bar.js — single source of truth for the announcement bar.
 *
 * Why this file exists: the bar used to be a ~2.7KB inline <script> copy-pasted
 * into 55 pages, in 10 slightly different versions. Three of those versions had
 * no short headline (so the text vanished on phones) and no drawer guard (so the
 * bar could sit on top of the mobile menu). One file, one behaviour.
 *
 * Usage:
 *   <script src="samyoj-magic-bar.js" data-variant="ai-agents"></script>
 *   <script src="../samyoj-magic-bar.js" data-variant="omnichannel"></script>
 *
 * data-variant picks the headline. Omit it and you get "ai-agents".
 * The CTA target is resolved from this script's own URL, so a page never has to
 * tell us how deep it sits in the tree.
 */
(function () {
  'use strict';

  var VARIANTS = {
    'ai-agents': {
      full: 'Smarter conversations start with <strong>AI Agents</strong>',
      short: 'Smarter chats with <strong>AI Agents</strong>'
    },
    'omnichannel': {
      full: 'Automate leads across <strong>WhatsApp, Instagram &amp; Facebook</strong>',
      // No separate short line existed for this headline, so the mobile view
      // shows the same words and lets CSS truncate them. Never invent copy here.
      short: 'Automate leads across <strong>WhatsApp, Instagram &amp; Facebook</strong>'
    },
    // Launch-day only (14 Dec 2026). The CTA points off-site, so this variant
    // carries its own absolute href and label instead of the default "features".
    'producthunt': {
      full: 'We\'re live on <strong>Product Hunt</strong> today',
      short: 'Live on <strong>Product Hunt</strong>',
      cta: 'https://www.producthunt.com/products/samyoj?launch=samyoj',
      ctaText: 'See the launch'
    }
  };

  var self = document.currentScript;
  var variantKey = (self && self.getAttribute('data-variant')) || 'ai-agents';
  var variant = VARIANTS[variantKey] || VARIANTS['ai-agents'];

  // Resolve the CTA against this script's own location so ../ never has to be
  // hand-maintained per page depth. A variant can override it with an absolute
  // href (the Product Hunt launch bar does).
  var ctaHref = variant.cta || 'features';
  if (!variant.cta && self && self.src) {
    try { ctaHref = new URL('features', self.src).href; } catch (e) { /* keep relative */ }
  }
  var ctaText = variant.ctaText || 'Explore';

  var SPARK =
    '<svg class="mb-spark" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M40 64C52 61 61 52 64 40C67 52 76 61 88 64C76 67 67 76 64 88C61 76 52 67 40 64Z" fill="currentColor"/>' +
    '<path d="M76 24C82 22 86 18 88 12C90 18 94 22 100 24C94 26 90 30 88 36C86 30 82 26 76 24Z" fill="currentColor"/>' +
    '<path d="M84 92C90 90 94 86 96 80C98 86 102 90 108 92C102 94 98 98 96 104C94 98 90 94 84 92Z" fill="currentColor"/>' +
    '</svg>';

  var CHAT =
    '<svg class="mb-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<path d="M7.5 18.2 4.2 20.5V7.2A2.7 2.7 0 0 1 6.9 4.5h10.2A2.7 2.7 0 0 1 19.8 7.2v8.3a2.7 2.7 0 0 1-2.7 2.7H7.5z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
    '<circle cx="9.2" cy="11.2" r="1.05" fill="currentColor"/>' +
    '<circle cx="12" cy="11.2" r="1.05" fill="currentColor"/>' +
    '<circle cx="14.8" cy="11.2" r="1.05" fill="currentColor"/>' +
    '</svg>';

  var ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 12h14M13 6l6 6-6 6"/>' +
    '</svg>';

  var MARKUP =
    '<div id="samyoj-magic-bar" role="region" aria-label="Announcement">' +
      '<div class="mb-inner">' +
        '<div class="mb-seg mb-seg-left"><span class="mb-pill">' + SPARK + 'NEW</span></div>' +
        '<span class="mb-divider" aria-hidden="true"></span>' +
        '<div class="mb-seg mb-seg-mid">' + CHAT +
          '<span class="mb-title">' +
            '<span class="mb-title-full">' + variant.full + '</span>' +
            '<span class="mb-title-short">' + variant.short + '</span>' +
          '</span>' +
        '</div>' +
        '<span class="mb-divider" aria-hidden="true"></span>' +
        '<a class="mb-cta" href="' + ctaHref + '"><span class="mb-cta-text">' + ctaText + '</span>' + ARROW + '</a>' +
      '</div>' +
    '</div>';

  function init() {
    if (document.getElementById('samyoj-magic-bar')) return;

    document.body.insertAdjacentHTML('afterbegin', MARKUP);
    var bar = document.getElementById('samyoj-magic-bar');
    if (!bar) return;

    // Feed the real height into Umso's native banner variable so the navbar and
    // page content shift down by exactly the space the bar occupies.
    function sync() {
      var h = bar.offsetHeight || 50;
      document.documentElement.style.setProperty('--um-banner-height', h + 'px');
      document.body.style.setProperty('--um-banner-height', h + 'px');
    }
    sync();
    if ('ResizeObserver' in window) { new ResizeObserver(sync).observe(bar); }
    window.addEventListener('resize', sync);
    window.addEventListener('load', sync);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(sync); }

    // Hide the bar whenever Umso's mobile menu drawer is open, so it can never
    // overlap the menu links. Umso toggles 'um-hidden' on .um-nav-drawer.
    var drawer = document.querySelector('.um-nav-drawer');
    if (drawer) {
      var update = function () {
        bar.classList.toggle('mb-menu-open', !drawer.classList.contains('um-hidden'));
      };
      update();
      new MutationObserver(update).observe(drawer, { attributes: true, attributeFilter: ['class'] });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
