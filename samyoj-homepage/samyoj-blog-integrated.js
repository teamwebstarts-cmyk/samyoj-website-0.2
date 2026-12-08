/* Progressive enhancement for Samyoj blog discovery blocks. */
(function () {
  function initDiscovery(root) {
    var cards = Array.prototype.slice.call(root.querySelectorAll('[data-guide-card]'));
    var search = root.querySelector('[data-guide-search]');
    var filters = Array.prototype.slice.call(root.querySelectorAll('[data-guide-filter]'));
    var count = root.querySelector('[data-guide-count]');
    var empty = root.querySelector('[data-guide-empty]');
    if (!cards.length) return;

    var active = 'all';
    function normalise(value) {
      return (value || '').toLowerCase().replace(/\s+/g, ' ').trim();
    }
    function apply() {
      var query = normalise(search && search.value);
      var shown = 0;
      cards.forEach(function (card) {
        var topics = normalise(card.getAttribute('data-topics'));
        var text = normalise(card.textContent);
        var topicMatch = active === 'all' || topics.split(' ').indexOf(active) !== -1;
        var searchMatch = !query || text.indexOf(query) !== -1 || topics.indexOf(query) !== -1;
        var visible = topicMatch && searchMatch;
        card.hidden = !visible;
        if (visible) shown += 1;
      });
      if (count) count.textContent = shown + (shown === 1 ? ' guide shown' : ' guides shown');
      if (empty) empty.classList.toggle('is-visible', shown === 0);
    }
    filters.forEach(function (button) {
      button.addEventListener('click', function () {
        active = button.getAttribute('data-guide-filter') || 'all';
        filters.forEach(function (item) { item.setAttribute('aria-pressed', item === button ? 'true' : 'false'); });
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    apply();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-guide-discovery]'), initDiscovery);

  var menu = document.querySelector('[data-syi-menu]');
  var links = document.querySelector('[data-syi-nav-links]');
  if (menu && links) {
    menu.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    });
    links.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        links.classList.remove('is-open');
        menu.setAttribute('aria-expanded', 'false');
        menu.setAttribute('aria-label', 'Open navigation menu');
      }
    });
  }
})();