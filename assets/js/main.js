/* Progressive enhancement: content and navigation remain available without JavaScript. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.primary-nav');
  if (header && toggle && nav) {
    toggle.hidden = false;
    function closeMenu(restoreFocus) {
      header.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus) toggle.focus();
    }
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      header.classList.toggle('nav-open', open);
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) closeMenu(true);
    });
    document.addEventListener('click', function (event) {
      if (!header.contains(event.target)) closeMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 920) closeMenu(false);
    });
  }
  var printButton = document.querySelector('[data-print-profile]');
  if (printButton) {
    printButton.hidden = false;
    printButton.addEventListener('click', function () { window.print(); });
  }
  document.querySelectorAll('[data-catalog]').forEach(function (catalog) {
    var form = catalog.querySelector('[data-catalog-filters]');
    var entries = Array.from(catalog.querySelectorAll('[data-record]'));
    if (!form || !entries.length) return;
    var search = form.querySelector('[data-filter-search]');
    var year = form.querySelector('[data-filter-year]');
    var type = form.querySelector('[data-filter-type]');
    var topic = form.querySelector('[data-filter-topic]');
    var status = catalog.querySelector('[data-result-count]');
    var statusWrap = catalog.querySelector('[data-catalog-status]');
    var empty = catalog.querySelector('[data-catalog-empty]');
    var typeLabels = {journal: 'Journal article', conference: 'Conference paper', talk: 'Talk', poster: 'Research poster', training: 'Training', thesis: 'Thesis'};
    function clean(text) {
      return (text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    }
    var indexed = entries.map(function (entry) {
      return {node: entry, text: clean(entry.textContent), year: entry.dataset.recordYear || '', type: entry.dataset.recordType || '', topics: (entry.dataset.recordTopics || '').split('|').filter(Boolean)};
    });
    function addOptions(select, values, labelMap, descending) {
      var sorted = Array.from(new Set(values.filter(Boolean))).sort(function (a, b) {
        return descending ? Number(b) - Number(a) : a.localeCompare(b);
      });
      sorted.forEach(function (value) {
        var option = document.createElement('option');
        option.value = value;
        option.textContent = labelMap && labelMap[value] ? labelMap[value] : value;
        select.appendChild(option);
      });
    }
    addOptions(year, indexed.map(function (entry) { return entry.year; }), null, true);
    addOptions(type, indexed.map(function (entry) { return entry.type; }), typeLabels, false);
    addOptions(topic, indexed.reduce(function (all, entry) { return all.concat(entry.topics); }, []), null, false);
    var params = new URLSearchParams(window.location.search);
    search.value = params.get('q') || '';
    [ ['year', year], ['type', type], ['topic', topic] ].forEach(function (item) {
      var value = params.get(item[0]);
      if (value && Array.from(item[1].options).some(function (option) { return option.value === value; })) item[1].value = value;
    });
    function update(writeUrl) {
      var words = clean(search.value).split(/\s+/).filter(Boolean);
      var visible = 0;
      indexed.forEach(function (entry) {
        var matches = words.every(function (word) { return entry.text.indexOf(word) !== -1; }) && (!year.value || entry.year === year.value) && (!type.value || entry.type === type.value) && (!topic.value || entry.topics.indexOf(topic.value) !== -1);
        entry.node.hidden = !matches;
        if (matches) visible += 1;
      });
      status.textContent = visible + ' of ' + indexed.length + ' entries';
      empty.hidden = visible !== 0;
      if (writeUrl && window.history.replaceState) {
        var url = new URL(window.location.href);
        [ ['q', search.value.trim()], ['year', year.value], ['type', type.value], ['topic', topic.value] ].forEach(function (item) {
          if (item[1]) url.searchParams.set(item[0], item[1]); else url.searchParams.delete(item[0]);
        });
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    }
    form.addEventListener('submit', function (event) { event.preventDefault(); update(true); });
    form.addEventListener('input', function () { update(true); });
    form.addEventListener('change', function () { update(true); });
    form.addEventListener('reset', function () { window.setTimeout(function () { update(true); }, 0); });
    form.hidden = false;
    statusWrap.hidden = false;
    update(false);
  });
}());
