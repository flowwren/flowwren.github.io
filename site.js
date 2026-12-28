/* Flowwren — site.js (no dependencies, no tracking, no network calls) */
(function () {
  'use strict';

  var CFG = window.FLOWWREN || { partners: {} };

  /* ---------- 1. Partner links from config.js ---------- */
  function applyPartnerLinks() {
    var nodes = document.querySelectorAll('[data-aff]');
    nodes.forEach(function (el) {
      var key = el.getAttribute('data-aff');
      var p = CFG.partners && CFG.partners[key];
      if (!p || !p.url) return;
      el.setAttribute('href', p.url);
      el.setAttribute('target', '_blank');
      if (p.affiliate) {
        el.setAttribute('rel', 'sponsored nofollow noopener');
        if (!el.querySelector('.aff-tag')) {
          var tag = document.createElement('span');
          tag.className = 'aff-tag';
          tag.textContent = 'Affiliate';
          el.insertAdjacentElement('afterend', tag);
        }
      } else {
        el.setAttribute('rel', 'noopener');
      }
    });
  }

  /* ---------- 2. Contact / repo links ---------- */
  function applySiteLinks() {
    document.querySelectorAll('[data-contact-link]').forEach(function (el) {
      if (CFG.contactUrl) {
        el.setAttribute('href', CFG.contactUrl);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      }
    });
    document.querySelectorAll('[data-repo-link]').forEach(function (el) {
      if (CFG.repoUrl) {
        el.setAttribute('href', CFG.repoUrl);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      }
    });
  }

  /* ---------- 3. Theme toggle ---------- */
  function initTheme() {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    function label() {
      var dark = document.documentElement.dataset.theme === 'dark';
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
    }
    label();
    btn.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('flowwren-theme', next); } catch (e) {}
      label();
    });
  }

  /* ---------- 4. Mobile nav ---------- */
  function initNav() {
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 5. Category filter (home) ---------- */
  function initFilter() {
    var bar = document.querySelector('.filter-bar');
    if (!bar) return;
    var buttons = Array.prototype.slice.call(bar.querySelectorAll('[data-filter]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.post-card[data-cat]'));
    var count = document.querySelector('.filter-count');
    var empty = document.querySelector('.empty-state');
    var categories = { all: 'All', workflows: 'Workflows', comparisons: 'Comparisons', alternatives: 'Alternatives' };

    function show(cat) {
      var shown = 0;
      cards.forEach(function (card) {
        var hit = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.classList.toggle('is-hidden', !hit);
        if (hit) shown++;
      });
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-filter') === cat ? 'true' : 'false');
      });
      if (count) count.textContent = shown + ' of ' + cards.length + ' guides' + (cat === 'all' ? '' : ' · ' + (categories[cat] || cat));
      if (empty) empty.classList.toggle('is-visible', shown === 0);
      if (history.replaceState) {
        try { history.replaceState(null, '', cat === 'all' ? location.pathname + location.search : '#' + cat); } catch (e) {}
      }
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-filter')); });
    });

    function fromHash() {
      var h = (location.hash || '').replace('#', '');
      show(['workflows', 'comparisons', 'alternatives'].indexOf(h) !== -1 ? h : 'all');
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  /* ---------- 6. Reading progress (article pages) ---------- */
  function initProgress() {
    var bar = document.querySelector('.progress-bar');
    var prose = document.querySelector('.prose');
    if (!bar || !prose) return;
    function update() {
      var rect = prose.getBoundingClientRect();
      var total = rect.height - window.innerHeight + 220;
      var scrolled = Math.min(Math.max(-rect.top + 160, 0), Math.max(total, 1));
      bar.style.width = Math.round((scrolled / Math.max(total, 1)) * 100) + '%';
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  /* ---------- 7. Copy buttons ---------- */
  function initCopy() {
    document.querySelectorAll('.code-block').forEach(function (block) {
      var btn = block.querySelector('.copy-btn');
      var code = block.querySelector('code');
      if (!btn || !code) return;
      btn.addEventListener('click', function () {
        var text = code.innerText;
        function done() {
          var old = btn.textContent;
          btn.textContent = 'Copied ✓';
          setTimeout(function () { btn.textContent = old; }, 1600);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
        } else {
          fallback(text, done);
        }
      });
    });
    function fallback(text, done) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  /* ---------- 8. Footer year ---------- */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    applyPartnerLinks();
    applySiteLinks();
    initTheme();
    initNav();
    initFilter();
    initProgress();
    initCopy();
    initYear();
  });
})();
