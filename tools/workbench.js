/* Flowwren — Email Scripts Workbench
   Live variable substitution, tone switch, 1-click copy, and a localStorage checklist.
   No network calls. No tracking. Only the checklist tick state is stored (browser only). */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* ---------- 1. Live variable substitution ---------- */
  function initScripts() {
    var inputs = Array.prototype.slice.call(document.querySelectorAll('[data-var]'));
    var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-field]'));
    if (!inputs.length || !nodes.length) return;

    var fields = nodes.map(function (el) {
      return { el: el, tpl: el.textContent };
    });

    function currentVars() {
      var vars = {};
      inputs.forEach(function (inp) {
        vars[inp.getAttribute('data-var')] = inp.value.trim();
      });
      return vars;
    }

    function substitute(text, vars) {
      return String(text).replace(/\{([A-Za-z]+)\}/g, function (match, key) {
        if (Object.prototype.hasOwnProperty.call(vars, key) && vars[key]) return vars[key];
        return match; // leave the placeholder visible when a field is empty
      });
    }

    function renderAll() {
      var vars = currentVars();
      fields.forEach(function (f) {
        f.el.textContent = substitute(f.tpl, vars);
      });
    }

    inputs.forEach(function (inp) { inp.addEventListener('input', renderAll); });
    renderAll();

    window.FlowwrenWorkbench = {
      renderAll: renderAll,
      substitute: substitute,
      currentVars: currentVars
    };
  }

  /* ---------- 2. Invoice tone switch (Friendly / Firm) ---------- */
  function initTone() {
    var btns = Array.prototype.slice.call(document.querySelectorAll('[data-tone-btn]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.script-card[data-tone]'));
    if (!btns.length || !cards.length) return;

    function apply(tone) {
      btns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-tone-btn') === tone ? 'true' : 'false');
      });
      cards.forEach(function (c) {
        var match = c.getAttribute('data-tone') === tone;
        c.hidden = !match;
      });
    }

    btns.forEach(function (b) {
      b.addEventListener('click', function () { apply(b.getAttribute('data-tone-btn')); });
    });
    apply('friendly');
  }

  /* ---------- 3. One-click copy on every script ---------- */
  function initCopy() {
    var btns = Array.prototype.slice.call(document.querySelectorAll('.copy-script-btn'));
    if (!btns.length) return;

    function fallbackCopy(text, done) {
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

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.script-card');
        if (!card) return;
        var kind = btn.getAttribute('data-copy-kind');
        var fieldEl = card.querySelector('[data-field="' + kind + '"]');
        if (!fieldEl) return;
        var text = fieldEl.textContent;

        function done() {
          if (!btn.getAttribute('data-label')) btn.setAttribute('data-label', btn.textContent);
          btn.textContent = 'Copied ✓';
          btn.classList.add('is-copied');
          window.clearTimeout(btn._copyTimer);
          btn._copyTimer = window.setTimeout(function () {
            btn.textContent = btn.getAttribute('data-label');
            btn.classList.remove('is-copied');
          }, 1600);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
        } else {
          fallbackCopy(text, done);
        }
      });
    });
  }

  /* ---------- 4. "5-Minute Workflow Setup" checklist (localStorage) ---------- */
  var CHECKLIST_KEY = 'flowwren-workbench-checklist';

  function initChecklist() {
    var list = document.getElementById('checklist-list');
    if (!list) return;

    var boxes = Array.prototype.slice.call(list.querySelectorAll('input[type="checkbox"][data-step]'));
    var progressEl = document.getElementById('checklist-progress');
    var fillEl = document.getElementById('checklist-fill');
    var doneEl = document.getElementById('checklist-done');
    var resetBtn = document.getElementById('checklist-reset');

    function load() {
      try {
        var raw = localStorage.getItem(CHECKLIST_KEY);
        var arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    }

    function save(ids) {
      try { localStorage.setItem(CHECKLIST_KEY, JSON.stringify(ids)); } catch (e) {}
    }

    function update() {
      var checked = boxes.filter(function (b) { return b.checked; });
      var count = checked.length;
      var total = boxes.length;
      if (progressEl) progressEl.textContent = count + ' of ' + total + ' done' + (count === total && total > 0 ? ' — your workflow is ready' : '');
      if (fillEl) fillEl.style.width = (total ? (count / total) * 100 : 0) + '%';
      if (doneEl) doneEl.hidden = !(count === total && total > 0);
      save(checked.map(function (b) { return b.getAttribute('data-step'); }));
    }

    var saved = load();
    boxes.forEach(function (b) {
      b.checked = saved.indexOf(b.getAttribute('data-step')) !== -1;
    });
    boxes.forEach(function (b) { b.addEventListener('change', update); });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        boxes.forEach(function (b) { b.checked = false; });
        try { localStorage.removeItem(CHECKLIST_KEY); } catch (e) {}
        update();
      });
    }

    update();
  }

  ready(function () {
    initScripts();
    initTone();
    initCopy();
    initChecklist();
  });
})();
