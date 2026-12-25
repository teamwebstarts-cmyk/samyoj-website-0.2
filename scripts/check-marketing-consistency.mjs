import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'samyoj-homepage');
const read = (name) => fs.readFileSync(path.join(site, name), 'utf8');
const require = createRequire(import.meta.url);
const catalog = require(path.join(site, 'plan-catalog.js'));
const pricing = read('pricing.html');
const guide = read('blog/top-7-whatsapp-business-api-providers.html');

const cards = [...pricing.matchAll(/<div class="pricing-card[^"]*" data-plan="([^"]+)"/g)];
assert.equal(cards.length, Object.keys(catalog.plans).length, 'Each published plan needs a card');
for (const [index, match] of cards.entries()) {
  const plan = catalog.plans[match[1]];
  assert.ok(plan, 'Unknown plan card ' + match[1]);
  const card = pricing.slice(match.index, cards[index + 1]?.index ?? pricing.length);
  for (const [label, value] of [['Team seats', plan.seats], ['Contacts', plan.contacts], ['Workflows', plan.workflows], ['AI chat credits', plan.chatCredits]]) {
    const row = card.match(new RegExp('<span class="feat-label">' + label + '</span>\\s*<span class="feat-val[^"]*">([^<]+)'));
    assert.ok(row, match[1] + ' missing ' + label);
    assert.equal(Number(row[1].replace(/,/g, '').match(/\d+/)?.[0]), value, match[1] + ' ' + label);
  }
  if (plan.numbers) {
    const numbers = card.match(/<span class="feat-label">WhatsApp numbers<\/span>\s*<span class="feat-val[^"]*">(\d+)/);
    assert.equal(Number(numbers?.[1]), plan.numbers, match[1] + ' numbers');
  }
  for (const period of ['monthly', 'quarterly', 'annual']) {
    const price = card.match(new RegExp('data-' + period + '="₹([\\d,]+)"'));
    assert.equal(Number(price?.[1].replace(/,/g, '')), plan.prices[period], match[1] + ' ' + period);
  }
}
assert.match(pricing, /src="\/plan-catalog\.js/);
assert.match(guide, /src="\/plan-catalog\.js/);
for (const key of ['whatsapp', 'multichannel']) {
  assert.match(guide, new RegExp('<option value="' + key + '"'));
  assert.ok(guide.includes(catalog.plans[key].prices.monthly.toLocaleString('en-IN')));
}
assert.ok(!read('features.html').includes('90%+'), 'Unsupported open-rate claim returned');

const pages = ['index.html', 'features.html', 'pricing.html', 'contact.html',
  'blog/top-7-whatsapp-business-api-providers.html', 'legal/cookie-policy.html'];
for (const page of pages) {
  for (const script of read(page).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/i.test(script[1]) || /\btype\s*=\s*["'](?!text\/javascript|application\/javascript|module)/i.test(script[1])) continue;
    new vm.Script(script[2], { filename: page });
  }
}

const listeners = {};
const storage = new Map();
const scripts = [];
const document = {
  title: 'Pricing',
  referrer: 'https://example.com/from?email=private@example.com',
  cookie: '',
  head: { appendChild: (element) => scripts.push(element) },
  createElement: (tag) => ({ tag }),
  addEventListener: (name, callback) => { listeners[name] = callback; }
};
const location = new URL('https://samyoj.com/pricing?utm_source=search&email=private@example.com#secret');
const window = {};
const context = {
  window, document, location, URL, Date,
  localStorage: {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value)
  }
};
vm.runInNewContext(read('analytics.js'), context);
const events = () => window.dataLayer.map((entry) => Array.from(entry));
assert.equal(scripts.length, 0, 'No Google request before consent');
window.samyojTrack('cta_start_trial');
assert.equal(events().filter((e) => e[0] === 'event').length, 0);
window.samyojConsent.grant();
assert.equal(scripts.length, 1);
const config = events().find((e) => e[0] === 'config');
assert.equal(config[2].page_location, 'https://samyoj.com/pricing?utm_source=search');
assert.equal(config[2].page_referrer, 'https://example.com/from');
window.samyojConsent.grant();
assert.equal(scripts.length, 1);
const views = events().filter((e) => e[0] === 'event' && e[1] === 'page_view');
assert.equal(views.length, 1);
assert.equal(views[0][2].page_location, 'https://samyoj.com/pricing?utm_source=search');
window.samyojTrack('pricing_plan_select', { plan: 'whatsapp', email: 'private@example.com' });
window.samyojTrack('sign_up', { email: 'private@example.com' });
const last = events().at(-1);
assert.equal(last[1], 'pricing_plan_select');
assert.equal(last[2].plan, 'whatsapp');
assert.ok(!JSON.stringify(last).includes('private@example.com'));
window.samyojConsent.deny();
const count = events().length;
window.samyojTrack('cta_start_trial');
assert.equal(events().length, count, 'No events after withdrawal');
assert.equal(window['ga-disable-G-T8L8R0JP32'], true);
// Exercise the comparison calculator with the same inputs shown in the guide.
const guideScript = guide.match(/<script id="whatsapp-provider-interactions">([\s\S]*?)<\/script>/)?.[1];
assert.ok(guideScript, 'Comparison calculator script missing');
const fields = new Map();
function field(id) {
  if (!fields.has(id)) fields.set(id, { value: '', textContent: '', addEventListener() {} });
  return fields.get(id);
}
Object.entries({ 'samyoj-est-plan': 'whatsapp', 'est-marketing': '500',
  'est-utility': '1000', 'est-auth': '500', 'est-service': '1500' })
  .forEach(([id, value]) => { field(id).value = value; });
const guideDocument = {
  documentElement: { classList: { add() {} } },
  getElementById: field, querySelectorAll: () => [], querySelector: () => null
};
const guideWindow = { SamyojPlans: catalog };
vm.runInNewContext(guideScript, { document: guideDocument, window: guideWindow, Intl });
const currency = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2
}).format(value);
assert.equal(field('est-total').textContent, currency(1575.55));
field('samyoj-est-plan').value = 'multichannel';
vm.runInNewContext(guideScript, { document: guideDocument, window: guideWindow, Intl });
assert.equal(field('est-total').textContent, currency(2390.55));
console.log('Marketing consistency, calculators, inline scripts and consent checks passed.');
