/* ══════════════════════════════════════════════════════════════════════
   Flowwren — Automation Cost Calculator engine
   Pricing verified 27 Dec 2026 against vendor pricing pages:
     - Zapier Professional / Team task tiers (zapier.com/pricing)
     - Make Free / Core credit tiers (make.com/en/pricing)
     - n8n Cloud Starter / Pro (n8n.io/pricing)
     - n8n Community Edition + Hetzner CX23 VPS €5.49/mo net (Nov 2026 list)
   Pure client-side math. No network calls, no storage.
   Exposes window.FlowwrenCalc = { PRICING, FX_DEFAULT, compute, money }
   ══════════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var FX_DEFAULT = 1.07; // €1 = $1.07 — xe.com mid-market, 27 Dec 2026 (rounded, editable in the UI)

  var PRICING = {
    verified: '2026-12-27',
    zapier: {
      label: 'Zapier Professional',
      unit: 'tasks',
      annual: [[750, 19.99], [2000, 49], [5000, 89], [10000, 129], [50000, 289]],
      monthly: [[750, 29.99], [2000, 73.5], [5000, 133.5], [10000, 193.5], [50000, 433.5]]
    },
    make: {
      label: 'Make.com',
      unit: 'credits',
      annual: [[10000, 12], [20000, 21], [40000, 38], [80000, 72], [150000, 129]],
      monthly: [[10000, 16], [20000, 28], [40000, 51], [80000, 97], [150000, 175]]
    },
    n8nCloud: {
      label: 'n8n Cloud',
      unit: 'executions',
      annual: [[2500, 20], [10000, 50]],
      monthly: [[2500, 24], [10000, 60]]
    },
    n8nPlans: { 2500: 'Starter', 10000: 'Pro' },
    selfHostedEur: 5.49
  };

  var LIMITS = { runsMin: 100, runsMax: 50000, actionsMin: 1, actionsMax: 15 };
  var AI_EXTRA = { zapierTasks: 3, makeCredits: 1 };

  function clampInt(value, min, max) {
    var n = Math.round(Number(value));
    if (!isFinite(n)) n = min;
    return Math.min(max, Math.max(min, n));
  }

  function pickTier(tiers, units) {
    for (var i = 0; i < tiers.length; i++) {
      if (units <= tiers[i][0]) {
        return { price: tiers[i][1], tier: tiers[i][0], est: false };
      }
    }
    var top = tiers[tiers.length - 1];
    return { price: top[1] * units / top[0], tier: top[0], est: true };
  }

  function toUsd(amount, currency, fx) {
    return currency === 'EUR' ? amount * fx : amount;
  }

  /**
   * @param {object} raw {runs, actions, ai, selfHost, billing, fx}
   * @returns {object} full estimate (native currency + USD equivalents + savings)
   */
  function compute(raw) {
    var runs = clampInt(raw.runs, LIMITS.runsMin, LIMITS.runsMax);
    var actions = clampInt(raw.actions, LIMITS.actionsMin, LIMITS.actionsMax);
    var ai = !!raw.ai;
    var selfHost = !!raw.selfHost;
    var billing = raw.billing === 'monthly' ? 'monthly' : 'annual';
    var fx = Number(raw.fx);
    if (!isFinite(fx) || fx <= 0) fx = FX_DEFAULT;
    fx = Math.min(10, Math.max(0.1, fx));

    /* ---- Zapier: tasks = actions per run (trigger 0), AI step +3 tasks ---- */
    var zTasks = runs * (actions + (ai ? AI_EXTRA.zapierTasks : 0));
    var zapier;
    if (actions <= 1 && !ai && zTasks <= 100) {
      zapier = {
        key: 'zapier', label: 'Zapier', currency: 'USD', units: zTasks, unitLabel: 'tasks',
        plan: 'Zapier Free', monthly: 0, est: false, free: true
      };
    } else {
      var zt = pickTier(PRICING.zapier[billing], zTasks);
      zapier = {
        key: 'zapier', label: 'Zapier Professional', currency: 'USD', units: zTasks, unitLabel: 'tasks',
        plan: zt.est ? 'Zapier Professional (est. above 50,000 tasks)' : 'Zapier Professional · ' + zt.tier.toLocaleString('en-US') + '-task tier',
        monthly: zt.price, est: zt.est, free: false
      };
    }

    /* ---- Make: credits = actions + 1 trigger, AI step +1 credit ---- */
    var mCredits = runs * (actions + 1 + (ai ? AI_EXTRA.makeCredits : 0));
    var make;
    if (mCredits <= 1000) {
      make = {
        key: 'make', label: 'Make.com', currency: 'USD', units: mCredits, unitLabel: 'credits',
        plan: 'Make Free (1,000 credits, 2 active scenarios)', monthly: 0, est: false, free: true
      };
    } else {
      var mt = pickTier(PRICING.make[billing], mCredits);
      make = {
        key: 'make', label: 'Make.com', currency: 'USD', units: mCredits, unitLabel: 'credits',
        plan: mt.est ? 'Make Core (est. above 150,000 credits)' : 'Make Core · ' + mt.tier.toLocaleString('en-US') + '-credit tier',
        monthly: mt.price, est: mt.est, free: false
      };
    }

    /* ---- n8n Cloud: 1 execution per run, whatever the step count ---- */
    var nt = pickTier(PRICING.n8nCloud[billing], runs);
    var n8nCloud = {
      key: 'n8n-cloud', label: 'n8n Cloud', currency: 'EUR', units: runs, unitLabel: 'executions',
      plan: nt.est
        ? 'n8n Cloud (est. — above 10,000 runs n8n quotes Pro-2 / Enterprise)'
        : 'n8n Cloud ' + (PRICING.n8nPlans[nt.tier] || 'Pro') + ' · ' + nt.tier.toLocaleString('en-US') + ' executions',
      monthly: nt.price, est: nt.est, free: false
    };

    /* ---- n8n self-hosted: €0 software + VPS ---- */
    var selfHosted = {
      key: 'n8n-self', label: 'n8n Self-hosted', currency: 'EUR', units: runs, unitLabel: 'executions',
      plan: 'n8n Community Edition + Hetzner CX23 VPS',
      monthly: PRICING.selfHostedEur, est: false, free: false, visible: selfHost
    };

    var all = [zapier, make, n8nCloud, selfHosted];
    all.forEach(function (o) {
      if (o.visible === undefined) o.visible = true;
      o.monthlyUsd = toUsd(o.monthly, o.currency, fx);
      o.annual = o.monthly * 12;
      o.annualUsd = o.monthlyUsd * 12;
      o.perRunCents = runs > 0 ? (o.monthlyUsd * 100 / runs) : 0;
    });

    var visible = all.filter(function (o) { return o.visible; });
    var maxUsd = 0, minUsd = Infinity, cheapest = null, most = null;
    visible.forEach(function (o) {
      if (o.monthlyUsd > maxUsd) { maxUsd = o.monthlyUsd; most = o; }
      if (o.monthlyUsd < minUsd) { minUsd = o.monthlyUsd; cheapest = o; }
    });

    var hosted = visible.filter(function (o) { return o.key !== 'n8n-self'; });
    var cheapestHosted = hosted.reduce(function (a, b) { return b.monthlyUsd < a.monthlyUsd ? b : a; }, hosted[0]);
    var mostHosted = hosted.reduce(function (a, b) { return b.monthlyUsd > a.monthlyUsd ? b : a; }, hosted[0]);

    var maxSavingsAnnual = (maxUsd - minUsd) * 12;
    var maxSavingsPct = maxUsd > 0 ? (1 - minUsd / maxUsd) : 0;
    var hostedSavingsAnnual = (mostHosted.monthlyUsd - cheapestHosted.monthlyUsd) * 12;
    var hostedSavingsPct = mostHosted.monthlyUsd > 0 ? (1 - cheapestHosted.monthlyUsd / mostHosted.monthlyUsd) : 0;

    return {
      params: { runs: runs, actions: actions, ai: ai, selfHost: selfHost, billing: billing, fx: fx },
      options: all,
      visible: visible,
      maxUsd: maxUsd,
      minUsd: minUsd,
      cheapest: cheapest,
      most: most,
      maxSavingsAnnual: maxSavingsAnnual,
      maxSavingsPct: maxSavingsPct,
      cheapestHosted: cheapestHosted,
      mostHosted: mostHosted,
      hostedSavingsAnnual: hostedSavingsAnnual,
      hostedSavingsPct: hostedSavingsPct
    };
  }

  function fmtInt(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function money(currency, value) {
    var sym = currency === 'EUR' ? '\u20AC' : '$';
    var rounded = Math.round(value * 100) / 100;
    if (Math.abs(rounded - Math.round(rounded)) < 0.005) return sym + fmtInt(rounded);
    return sym + rounded.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  root.FlowwrenCalc = {
    PRICING: PRICING,
    LIMITS: LIMITS,
    AI_EXTRA: AI_EXTRA,
    FX_DEFAULT: FX_DEFAULT,
    compute: compute,
    money: money,
    fmtInt: fmtInt
  };

  /* ══════════════════════ UI wiring (only when the calculator DOM exists) ══════════════════════ */
  if (typeof document === 'undefined') return;

  function initCalculatorUI() {
    var form = document.getElementById('calc-form');
    if (!form) return;

    var runsRange = document.getElementById('runs-range');
    var runsInput = document.getElementById('runs-input');
    var actionsRange = document.getElementById('actions-range');
    var actionsInput = document.getElementById('actions-input');
    var aiCheck = document.getElementById('ai-toggle');
    var selfHostToggle = document.getElementById('selfhost-toggle');
    var fxInput = document.getElementById('fx-input');
    var billingBtns = Array.prototype.slice.call(document.querySelectorAll('[data-billing]'));
    var presetBtns = Array.prototype.slice.call(document.querySelectorAll('[data-preset]'));
    var rows = {};
    Array.prototype.slice.call(document.querySelectorAll('.bar-item[data-tool]')).forEach(function (el) {
      rows[el.getAttribute('data-tool')] = el;
    });

    var state = {
      runs: runsInput ? Number(runsInput.value) || 1000 : 1000,
      actions: actionsInput ? Number(actionsInput.value) || 4 : 4,
      ai: !!(aiCheck && aiCheck.checked),
      selfHost: selfHostToggle ? !!selfHostToggle.checked : true,
      billing: 'annual',
      fx: fxInput && Number(fxInput.value) ? Number(fxInput.value) : FX_DEFAULT
    };

    function out(row, name) { return row ? row.querySelector('[data-out="' + name + '"]') : null; }

    function setBar(row, option, maxUsd, isCheapest, isMost) {
      out(row, 'plan').textContent = option.plan;
      out(row, 'units').textContent = option.unitLabel === 'executions' && option.key === 'n8n-self'
        ? '1 execution per run, no cap'
        : fmtInt(option.units) + ' ' + option.unitLabel + '/mo';
      var priceEl = out(row, 'price');
      if (option.currency === 'EUR') {
        priceEl.textContent = money('EUR', option.monthly) + '/mo · ' + money('EUR', option.annual) + '/yr';
        priceEl.title = 'About ' + money('USD', option.monthlyUsd) + '/mo at the €1 = $' + state.fx.toFixed(2) + ' assumption';
      } else {
        priceEl.textContent = money('USD', option.monthly) + '/mo · ' + money('USD', option.annual) + '/yr';
      }
      var usdEl = out(row, 'usd');
      if (usdEl) {
        usdEl.textContent = option.currency === 'EUR'
          ? '≈ ' + money('USD', option.monthlyUsd) + '/mo in USD'
          : 'billed in USD';
      }
      var pct = maxUsd > 0 ? Math.max(2, (option.monthlyUsd / maxUsd) * 100) : 2;
      out(row, 'fill').style.width = pct.toFixed(1) + '%';

      var badges = [];
      if (isCheapest) badges.push('<span class="badge best">Cheapest</span>');
      if (isMost && !isCheapest) badges.push('<span class="badge top">Most expensive</span>');
      if (option.free) badges.push('<span class="badge free">Free plan</span>');
      if (option.est) badges.push('<span class="badge est">Est. — above verified tiers</span>');
      out(row, 'badges').innerHTML = badges.join(' ');

      row.classList.toggle('is-cheapest', !!isCheapest);
      row.classList.toggle('is-most', !!isMost && !isCheapest);
      row.classList.toggle('is-hidden', !option.visible);
    }

    function render() {
      var res = compute(state);
      var p = res.params;

      // keep the paired controls in sync
      if (runsRange) runsRange.value = p.runs;
      if (runsInput && Number(runsInput.value) !== p.runs) runsInput.value = p.runs;
      if (actionsRange) actionsRange.value = p.actions;
      if (actionsInput && Number(actionsInput.value) !== p.actions) actionsInput.value = p.actions;
      presetBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', Number(b.getAttribute('data-preset')) === p.runs ? 'true' : 'false');
      });
      billingBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-billing') === p.billing ? 'true' : 'false');
      });

      res.options.forEach(function (o) { o.visible = (o.key === 'n8n-self') ? p.selfHost : true; });
      // recompute visibility-sensitive summary on the filtered set
      var vis = res.options.filter(function (o) { return o.visible; });
      var maxUsd = 0, most = vis[0], cheapest = vis[0];
      vis.forEach(function (o) {
        if (o.monthlyUsd > maxUsd) { maxUsd = o.monthlyUsd; most = o; }
        if (o.monthlyUsd < cheapest.monthlyUsd) cheapest = o;
      });
      var hosted = vis.filter(function (o) { return o.key !== 'n8n-self'; });
      var ch = hosted.reduce(function (a, b) { return b.monthlyUsd < a.monthlyUsd ? b : a; }, hosted[0]);
      var mh = hosted.reduce(function (a, b) { return b.monthlyUsd > a.monthlyUsd ? b : a; }, hosted[0]);

      Object.keys(rows).forEach(function (key) {
        var opt = res.options.filter(function (o) { return o.key === key; })[0];
        if (!opt) return;
        opt.visible = (key === 'n8n-self') ? p.selfHost : true;
        setBar(rows[key], opt, maxUsd, opt === cheapest, opt === most && opt !== cheapest);
      });

      // savings card (in USD-equivalent, computed from the visible set)
      var savingsAnnual = (most.monthlyUsd - cheapest.monthlyUsd) * 12;
      var savingsPct = most.monthlyUsd > 0 ? (1 - cheapest.monthlyUsd / most.monthlyUsd) : 0;
      var maxEl = document.getElementById('savings-value');
      var detailEl = document.getElementById('savings-detail');
      var subEl = document.getElementById('savings-sub');
      var mixEl = document.getElementById('calc-mix');

      if (maxEl) maxEl.textContent = money('USD', Math.round(savingsAnnual));
      if (detailEl) {
        detailEl.textContent = 'Save up to ' + Math.floor(savingsPct * 100) + '%: ' + cheapestLabel(cheapest) +
          ' costs ' + money(cheapest.currency, cheapest.monthly) + '/mo vs ' + most.label + ' at ' +
          money(most.currency, most.monthly) + '/mo — for ' + fmtInt(p.runs) + ' runs × ' + p.actions +
          ' action' + (p.actions === 1 ? '' : 's') + (p.ai ? ' + 1 AI step' : '') + ' (' + (p.billing === 'annual' ? 'annual billing' : 'monthly billing') + ').';
      }
      if (subEl) {
        var hSave = (mh.monthlyUsd - ch.monthlyUsd) * 12;
        var hPct = mh.monthlyUsd > 0 ? Math.floor((1 - ch.monthlyUsd / mh.monthlyUsd) * 100) : 0;
        subEl.innerHTML = '<span>Cheapest hosted option: <b>' + cheapestHostedLabel(ch) + ' — ' +
          money(ch.currency, ch.monthly) + '/mo</b>' + (hSave > 0 ? ' (saves ' + money('USD', hSave) + '/yr vs ' + mh.label + ', ' + hPct + '% less)' : '') + '</span>' +
          '<span>EUR→USD: <b>€1 = $' + p.fx.toFixed(2) + '</b> (assumption, not a live quote)</span>';
      }
      if (mixEl) {
        mixEl.textContent = fmtInt(p.runs) + ' runs/mo × ' + p.actions + ' action' + (p.actions === 1 ? '' : 's') +
          (p.ai ? ' + 1 AI step' : '') + ' → ' + fmtInt(res.options[0].units) + ' Zapier tasks, ' +
          fmtInt(res.options[1].units) + ' Make credits, ' + fmtInt(p.runs) + ' n8n executions';
      }
    }

    function cheapestLabel(o) {
      if (o.key === 'n8n-self') return 'n8n self-hosted (€5.49/mo VPS)';
      return o.plan.replace(/ · .*$/, '');
    }
    function cheapestHostedLabel(o) {
      return o.plan.replace(/ · .*$/, '');
    }

    function setRuns(v) { state.runs = clampInt(v, LIMITS.runsMin, LIMITS.runsMax); render(); }
    function setActions(v) { state.actions = clampInt(v, LIMITS.actionsMin, LIMITS.actionsMax); render(); }

    runsRange && runsRange.addEventListener('input', function () { setRuns(runsRange.value); });
    runsInput && runsInput.addEventListener('input', function () { setRuns(runsInput.value); });
    runsInput && runsInput.addEventListener('blur', function () { runsInput.value = state.runs; });
    actionsRange && actionsRange.addEventListener('input', function () { setActions(actionsRange.value); });
    actionsInput && actionsInput.addEventListener('input', function () { setActions(actionsInput.value); });
    actionsInput && actionsInput.addEventListener('blur', function () { actionsInput.value = state.actions; });
    aiCheck && aiCheck.addEventListener('change', function () { state.ai = aiCheck.checked; render(); });
    selfHostToggle && selfHostToggle.addEventListener('change', function () { state.selfHost = selfHostToggle.checked; render(); });
    fxInput && fxInput.addEventListener('input', function () {
      var v = Number(fxInput.value);
      state.fx = (isFinite(v) && v > 0) ? v : FX_DEFAULT;
      render();
    });
    fxInput && fxInput.addEventListener('blur', function () { fxInput.value = state.fx; });

    billingBtns.forEach(function (b) {
      b.addEventListener('click', function () { state.billing = b.getAttribute('data-billing'); render(); });
    });
    presetBtns.forEach(function (b) {
      b.addEventListener('click', function () { setRuns(b.getAttribute('data-preset')); });
    });

    render();
    root.FlowwrenCalc._state = state;
    root.FlowwrenCalc._render = render;
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  ready(initCalculatorUI);
})(typeof window !== 'undefined' ? window : this);
