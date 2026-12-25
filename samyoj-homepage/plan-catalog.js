/**
 * Published marketing plan data. Keep in sync with approved billing terms.
 * Used by the pricing and provider-guide estimators. Static HTML remains
 * readable without JavaScript; scripts/check-marketing-consistency.mjs
 * checks the key published limits against this catalog.
 */
(function (root, factory) {
  var catalog = factory();
  if (typeof module === 'object' && module.exports) module.exports = catalog;
  if (root) root.SamyojPlans = catalog;
})(typeof window !== 'undefined' ? window : null, function () {
  return {
    plans: {
      launch: { label: 'Launch (Trial)', prices: { monthly: 0, quarterly: 0, annual: 0 }, contacts: 100, numbers: 1, seats: 1, workflows: 1, chatCredits: 25 },
      instagram: { label: 'Instagram', prices: { monthly: 699, quarterly: 664, annual: 559 }, contacts: 5000, numbers: 0, seats: 3, workflows: 5, chatCredits: 300 },
      whatsapp: { label: 'WhatsApp', prices: { monthly: 799, quarterly: 759, annual: 639 }, contacts: 10000, numbers: 3, seats: 5, workflows: 5, chatCredits: 500 },
      multichannel: { label: 'Multi-channel', prices: { monthly: 1499, quarterly: 1424, annual: 1199 }, contacts: 10000, numbers: 5, seats: 5, workflows: 10, chatCredits: 1500 }
    },
    // India reference rates shown on the public pricing page, before GST.
    metaIndia: { marketing: 0.8631, utility: 0.1150, authentication: 0.1150, service: 0.1150, freeServicePerNumber: 1000 }
  };
});
