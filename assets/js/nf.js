/* nf.js · Nova Farms reforge interactions. Loaded after Carl's site.js (both deferred); no dependencies.
   Store sync (quick bar, Shop mega menu, "make this my store"), deals tabs and ticket rotation, the motion system
   (H2 word splits, image reveals, staggered rises), Learn filter, glossary filter, locations directory (filters,
   map sync, distance), Visit mega map sync, site search, article progress and table of contents, light parallax.
   Every module is progressive: the HTML already links everywhere it needs to without this file. */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  w.NFX = 1;
  var NF = w.NF || { stores: [] }, BASE = NF.base || '/';
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var LS = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var byId = function (id) { for (var i = 0; i < NF.stores.length; i++) if (NF.stores[i].id === id) return NF.stores[i]; return null; };
  var url = function (p) { return p && p.charAt(0) === '/' && p.charAt(1) !== '/' ? BASE + p.slice(1) : p; };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var raf = w.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  function run(name, fn) { try { fn(); } catch (e) { html.classList.remove('nfm'); if (w.console) console.warn('nf.js ' + name, e); } }

  /* ---------- store hours (America/New_York, same rules as site.js) ---------- */
  function nyNow() {
    var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return { day: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(o.weekday.slice(0, 3).toLowerCase()), min: (+o.hour % 24) * 60 + (+o.minute) };
  }
  function fmt(m) { var h = Math.floor(m / 60) % 24, mm = m % 60, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ap; }
  function openState(s) {
    if (!s || !s.hours) return null;
    var now = nyNow(), days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], t = s.hours[days[now.day]];
    if (t && now.min >= t[0] && now.min < t[1]) return { open: true, text: 'Open now · till ' + fmt(t[1]) };
    if (t && now.min < t[0]) return { open: false, text: 'Closed · opens ' + fmt(t[0]) };
    var nx = s.hours[days[(now.day + 1) % 7]];
    return { open: false, text: 'Closed · opens ' + (nx ? fmt(nx[0]) : '') + ' tomorrow' };
  }

  /* ---------- the chosen store: localStorage "nf:store", shared with site.js ---------- */
  var cur = function () { return byId(LS.get('nf:store')); };
  var storeTarget = function (s, cat) { return (cat && s.cats && s.cats[cat]) || s.menu; };
  /** the same writes site.js applyStore() makes, for a store chosen from this file */
  function mirrorCarl(s) {
    $$('[data-store-name]').forEach(function (el) { el.textContent = s ? s.name + ', ' + s.state : 'Choose a store'; });
    $$('[data-store-meta]').forEach(function (el) { el.textContent = s ? s.type + ' · change' : 'Six stores · MA CT NJ ME'; });
    $$('[data-choose]').forEach(function (b) { b.setAttribute('aria-pressed', s && b.getAttribute('data-choose') === s.id ? 'true' : 'false'); });
    if (s) $$('a[data-pick]').forEach(function (a) { a.href = storeTarget(s, a.getAttribute('data-cat')); a.rel = 'noopener'; });
  }
  var QB0 = null, CHIP0 = '<span class="qb__lg">Pick a store</span><span class="qb__sh" aria-hidden="true">Store</span>';
  function badge(a, n) {
    var b = $('b', a);
    if (!n) { if (b) b.parentNode.removeChild(b); return; }
    if (!b) { b = d.createElement('b'); a.appendChild(b); }
    b.textContent = n;
  }
  function syncQb(s) {
    var qb = $('[data-qb]'); if (!qb) return;
    var st = s && openState(s);
    var dirs = $('[data-qb-dirs]', qb), call = $('[data-qb-call]', qb), deals = $('[data-qb-deals]', qb);
    if (!QB0) QB0 = { dirs: dirs.getAttribute('href'), call: call.getAttribute('href'), deals: deals.getAttribute('href') };
    $$('[data-qb-name]', qb).forEach(function (el) { el.textContent = s ? s.name + ', ' + s.state : 'Nova Farms'; });
    $$('[data-qb-status]', qb).forEach(function (el) { el.textContent = s ? (st ? st.text : s.type) : 'Six stores · MA CT NJ ME'; });
    $$('[data-qb-chip]', qb).forEach(function (el) { el.innerHTML = s ? esc(s.name) : CHIP0; });
    $$('[data-qb-dot]', qb).forEach(function (el) { el.setAttribute('data-open', st && st.open ? '1' : '0'); });
    var dl = $('[data-qb-dirs-l]', qb), deL = $('[data-qb-deals-l]', qb), deS = $('[data-qb-deals-s]', qb);
    if (s) {
      dirs.href = s.dirs; dirs.target = '_blank'; dirs.rel = 'noopener'; dl.textContent = 'Directions';
      call.href = 'tel:' + s.tel; call.setAttribute('aria-label', 'Call Nova Farms ' + s.name + ' at ' + s.phone);
      deals.href = url(s.page) + '#deals'; deL.textContent = 'Deals'; if (deS) deS.textContent = 'Deals'; badge(deals, s.deals.length);
    } else {
      dirs.href = QB0.dirs; dirs.removeAttribute('target'); dl.textContent = 'Find a store';
      call.href = QB0.call; call.removeAttribute('aria-label');
      deals.href = QB0.deals; deL.textContent = 'Rewards'; if (deS) deS.textContent = 'VIP'; badge(deals, 0);
    }
  }
  function syncMx(s) {
    var st = s && openState(s);
    $$('[data-mx-open]').forEach(function (el) { el.textContent = s ? (st ? st.text : s.type) : 'Six stores · MA CT NJ ME'; el.setAttribute('data-open', st && st.open ? '1' : '0'); });
    $$('[data-mx-deals]').forEach(function (box) {
      if (box.nfDef == null) box.nfDef = box.innerHTML;
      if (!s) { box.innerHTML = box.nfDef; return; }
      var li = s.deals.slice(0, 3).map(function (x) { return '<li><a href="' + esc(x.h) + '" rel="noopener"><small>' + esc(x.k) + '</small><b>' + esc(x.t) + '</b></a></li>'; }).join('');
      box.innerHTML = '<p class="mx__h">Today’s deals at ' + esc(s.name) + '</p>' +
        (li ? '<ul>' + li + '</ul>' : '<p class="mx__none">No posted deals at ' + esc(s.name) + ' right now. The live menu always has today’s prices.</p>') +
        '<p class="mx__more"><a class="tl" href="' + esc(url(s.page)) + '#deals">' + (s.deals.length > 3 ? 'All ' + s.deals.length + ' deals' : esc(s.name) + ' store page') + '</a></p>';
    });
  }
  function syncMine(s) {
    $$('[data-mystore]').forEach(function (b) {
      var on = !!s && b.getAttribute('data-mystore') === s.id, l = $('[data-mystore-l]', b);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (l) l.textContent = on ? 'Your store' : 'Make this my store';
    });
    $$('.sh-st[data-store], .cs-rows li[data-store]').forEach(function (li) { li.classList.toggle('mine', !!s && li.getAttribute('data-store') === s.id); });
  }
  function syncDealTabs(s) {
    if (!s) return;
    $$('[data-dl]').forEach(function (dl) { if (!dl.nfTouched && dl.nfShow && $('[data-dl-tab="' + s.id + '"]', dl)) dl.nfShow(s.id); });
  }
  function syncChg(s) {
    $$('[data-chg]').forEach(function (el) { if (el.nfChg0 == null) el.nfChg0 = el.textContent; el.textContent = s ? el.getAttribute('data-chg') : el.nfChg0; });
  }
  function sync() { var s = cur(); syncQb(s); syncMx(s); syncMine(s); syncDealTabs(s); syncChg(s); }
  function initStore() {
    d.addEventListener('click', function (e) {
      var m = e.target.closest('[data-mystore]');
      if (m) {
        if (m.getAttribute('aria-pressed') === 'true') return;
        LS.set('nf:store', m.getAttribute('data-mystore')); mirrorCarl(cur()); sync(); return;
      }
      if (e.target.closest('[data-choose]')) setTimeout(sync, 0);   // site.js has stored the choice by now
    });
    w.addEventListener('storage', function (e) { if (e.key === 'nf:store') { mirrorCarl(cur()); sync(); } });
    setInterval(function () { var s = cur(); if (s) { syncQb(s); syncMx(s); } }, 60000);
    sync();
  }

  /* ---------- deals: store tabs + tickets that take turns ---------- */
  function initDeals() {
    $$('[data-dl]').forEach(function (dl) {
      var tabs = $$('[data-dl-tab]', dl), panels = $$('[data-dl-panel]', dl);
      var why = { hover: false, focus: false, off: true };
      function paused() { var p = why.hover || why.focus || why.off; if (p) dl.setAttribute('data-paused', ''); else dl.removeAttribute('data-paused'); }
      function tickets() { var p = panels.filter(function (x) { return !x.hidden; })[0]; return p ? $$('.tk', p) : []; }
      function reset() { tickets().forEach(function (t, k) { if (k === 0) t.setAttribute('data-on', ''); else t.removeAttribute('data-on'); }); }
      function step() {
        var tk = tickets(); if (tk.length < 2) return;
        var i = 0; tk.forEach(function (t, k) { if (t.hasAttribute('data-on')) i = k; t.removeAttribute('data-on'); });
        var nx = tk[(i + 1) % tk.length]; void nx.offsetWidth; nx.setAttribute('data-on', '');
      }
      function show(id, focus) {
        tabs.forEach(function (t) { var on = t.getAttribute('data-dl-tab') === id; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
        panels.forEach(function (p) { p.hidden = p.getAttribute('data-dl-panel') !== id; });
        reset();
      }
      if (tabs.length) {
        dl.nfShow = show;
        tabs.forEach(function (t, i) {
          t.addEventListener('click', function () { dl.nfTouched = true; show(t.getAttribute('data-dl-tab')); });
          t.addEventListener('keydown', function (e) {
            var n = tabs.length, k = e.key, j = k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
            if (j < 0) return; e.preventDefault(); dl.nfTouched = true; show(tabs[j].getAttribute('data-dl-tab'), true);
          });
        });
        show(tabs[0].getAttribute('data-dl-tab'));
      }
      if (RM) { dl.setAttribute('data-static', ''); return; }
      dl.style.setProperty('--dl-t', '4.5s');
      dl.addEventListener('animationend', function (e) { if (e.animationName === 'tkbar') step(); });
      dl.addEventListener('mouseenter', function () { why.hover = true; paused(); });
      dl.addEventListener('mouseleave', function () { why.hover = false; paused(); });
      dl.addEventListener('focusin', function () { why.focus = true; paused(); });
      dl.addEventListener('focusout', function (e) { if (!dl.contains(e.relatedTarget)) { why.focus = false; paused(); } });
      if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { why.off = !es[0].isIntersecting; paused(); }).observe(dl);
      else { why.off = false; }
      paused();
    });
  }

  /* ---------- motion: H2 horizon words, image shutters, star apertures, staggered rises ---------- */
  // only selectors that some template still renders (pruned 2026-12-10). Post-card covers (.pc__i) reveal through the
  // crop-row wipe like Learn's own cards, not the lime shutter.
  var RX = '.sc__i';
  var CW = '.pc__i';
  var AP = '.ar-cover__f';
  var UP = '.br-strip>li,.sh-stores>li,.cs-rows>li,.sm-grp';
  var WATCH = '.fx-hz,.rx,.ap,.up,.cw,.dl__list,.cr,.ab-creed';
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.textContent.split(/(\s+)/), frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
            var o = d.createElement('span'), inn = d.createElement('span');
            o.className = 'hz-w'; inn.textContent = p; inn.style.setProperty('--i', i++); o.appendChild(inn); frag.appendChild(o);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR' && c.tagName.toLowerCase() !== 'svg') walk(c);
      });
    })(el);
  }
  function initMotion() {
    $$('.fx-hz').forEach(splitWords);
    $$(RX).forEach(function (el) { el.classList.add('rx'); });
    $$(CW).forEach(function (el) { el.classList.add('cw'); });
    $$(AP).forEach(function (el) { el.classList.add('ap'); });
    $$(UP).forEach(function (el) {
      el.classList.add('up');
      if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', Math.min(Array.prototype.indexOf.call(el.parentNode.children, el), 7));
    });
    var els = $$(WATCH);
    function show(el) {
      el.classList.add('in');
      if (el.classList.contains('fx-hz') || el.classList.contains('ap') || el.classList.contains('cw')) setTimeout(function () { el.classList.add('done'); }, 1700);
    }
    if (RM || !html.classList.contains('nfm') || !('IntersectionObserver' in w)) { els.forEach(function (el) { el.classList.add('in', 'done'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } });
    // fire when the top edge passes 92% of the viewport (threshold 0): a ratio threshold never fires for an element
    // taller than about 8 viewports, which then stayed hidden until the settle sweep
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    els.forEach(function (el) { io.observe(el); });
    // settle sweep: anything on screen when scrolling stops is shown, even if the observer's margin never let it in
    var t = null;
    function sweep() {
      var vh = w.innerHeight;
      els.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var r = el.getBoundingClientRect();
        if (r.width && r.top < vh && r.bottom > 0) { io.unobserve(el); show(el); }
      });
    }
    w.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(sweep, 180); }, { passive: true });
    setTimeout(sweep, 1500);
  }

  /* ---------- sticky quick bar: after the hero, hidden over the footer and under any open overlay ---------- */
  function initQb() {
    var qb = $('[data-qb]'); if (!qb) return;
    var ft = $('footer.ft'), ftIn = false, ticking = false, hero = $('main > *');
    function thr() {
      var vh = w.innerHeight, base = Math.min(vh * 0.6, 520);
      if (!hero) return base;
      var b = hero.getBoundingClientRect().bottom + w.scrollY;
      return Math.max(base, Math.min(b - vh * 0.45, vh * 1.4));
    }
    function overlay() { return !!$('.sp.open, .srch.open, .dr.open, .gate.show') || html.style.overflow === 'hidden'; }
    /* The bar goes on every page, short ones too (owner rule), and never covers the footer: it hides as soon as the
       footer's top edge reaches the bar (lead ruling C3b; it used to wait until the footer filled half the
       screen and sat on the footer headline for 400 to 480px of scroll). On a short page the show threshold drops to a
       third of the scrollable distance, and the bar still gets 160px of scroll before the footer reaches it. */
    function lim(vh) {
      var cs = w.getComputedStyle(qb), b = parseFloat(cs.bottom) || 14;
      return vh - b; /* the bar's bottom edge: the moment the footer rises into the bar, the bar goes */
    }
    function upd() {
      ticking = false;
      var vh = w.innerHeight, max = d.documentElement.scrollHeight - vh, ftTop = ft ? ft.getBoundingClientRect().top : 1e9, L = lim(vh);
      ftIn = ftTop < L;
      var t = Math.min(thr(), Math.max(120, max * 0.33), Math.max(120, ftTop + w.scrollY - L - 160));
      var on = w.scrollY > t && !ftIn && !overlay();
      qb.classList.toggle('on', on); html.classList.toggle('qb-on', on);
    }
    w.NFQB = upd; /* nf-core.js refreshes the bar before it returns focus to a bar button after an overlay closes */
    w.addEventListener('scroll', function () { if (!ticking) { ticking = true; raf(upd); } }, { passive: true });
    w.addEventListener('resize', upd);
    d.addEventListener('click', function () { setTimeout(upd, 60); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setTimeout(upd, 60); });
    upd();
  }

  /* ---------- Learn: stream rail, topic select, show more ---------- */
  function initLearn() {
    var box = $('[data-lf]'), grid = $('[data-lgrid]'); if (!box || !grid) return;
    var btns = $$('[data-lf-stream]', box), sel = $('[data-lf-topic]', box), count = $('[data-lf-count]', box), more = $('[data-lf-more]'), rail = $('.lf__rail', box);
    var cards = $$('.pc', grid), PAGE = 12, shown = PAGE, stream = '', topic = '';
    function groupOf(opt) { return opt && opt.parentNode && opt.parentNode.getAttribute ? opt.parentNode.getAttribute('data-stream') : null; }
    function moveBar() {
      var b = btns.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })[0];
      if (!b || !rail) return;
      rail.style.setProperty('--bx', b.offsetLeft + 'px'); rail.style.setProperty('--bw', b.offsetWidth + 'px');
    }
    function apply() {
      var match = cards.filter(function (c) { return (!stream || c.getAttribute('data-stream') === stream) && (!topic || c.getAttribute('data-topic') === topic); });
      cards.forEach(function (c) { c.hidden = true; });
      match.forEach(function (c, k) { c.hidden = k >= shown; });
      var n = Math.min(shown, match.length);
      count.textContent = match.length ? 'Showing ' + n + ' of ' + match.length + (match.length === 1 ? ' article' : ' articles') : 'No articles match. Try another topic.';
      if (more) more.hidden = match.length <= shown;
      $$('optgroup', sel).forEach(function (g) { var off = !!stream && g.getAttribute('data-stream') !== stream; g.hidden = off; g.disabled = off; });
      moveBar();
      return match;
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        stream = b.getAttribute('data-lf-stream');
        if (topic && stream && groupOf(sel.options[sel.selectedIndex]) !== stream) { topic = ''; sel.value = ''; }
        shown = PAGE; apply();
      });
    });
    sel.addEventListener('change', function () {
      topic = sel.value;
      var g = groupOf(sel.options[sel.selectedIndex]);
      if (topic && stream && g !== stream) { stream = ''; btns.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-lf-stream') === '' ? 'true' : 'false'); }); }
      shown = PAGE; apply();
    });
    if (more) more.addEventListener('click', function () {
      var first = shown; shown += PAGE;
      var match = apply(), nx = match[first];
      if (nx) nx.focus({ preventScroll: true });
    });
    w.addEventListener('resize', moveBar);
    apply(); box.classList.add('lf--on');
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(moveBar);
  }

  /* ---------- glossary filter ---------- */
  function initGlossary() {
    var f = $('[data-gl-filter]'), list = $('[data-gl-list]'); if (!f || !list) return;
    var terms = $$('[data-gl]', list), groups = $$('.gl-l', list), count = $('[data-gl-count]'), none = $('[data-gl-none]'), az = $$('.gl-az a');
    function apply() {
      var q = f.value.trim().toLowerCase(), n = 0;
      terms.forEach(function (t) { var on = !q || t.getAttribute('data-gl').indexOf(q) >= 0; t.hidden = !on; if (on) n++; });
      groups.forEach(function (g) { g.hidden = !$$('[data-gl]', g).some(function (t) { return !t.hidden; }); });
      az.forEach(function (a) {
        var g = d.getElementById(a.getAttribute('href').slice(1)), off = !!(g && g.hidden);
        a.classList.toggle('off', off);
        if (off) { a.setAttribute('aria-disabled', 'true'); a.tabIndex = -1; } else { a.removeAttribute('aria-disabled'); a.removeAttribute('tabindex'); }
      });
      if (count) count.textContent = q ? n + (n === 1 ? ' term matches “' : ' terms match “') + f.value.trim() + '”' : terms.length + ' terms';
      if (none) none.hidden = n > 0;
    }
    f.addEventListener('input', apply); apply();
  }

  /* ---------- locations directory: state rail, switches, map sync, distance ---------- */
  function miles(a, b, c, e) {
    var R = 3958.8, r = Math.PI / 180, dLa = (c - a) * r, dLo = (e - b) * r;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function initDirectory() {
    var box = $('[data-lc]'), list = $('[data-lc-list]'); if (!box || !list) return;
    var stBtns = $$('[data-lc-state]', box), fOpen = $('[data-lc-open]', box), fDt = $('[data-lc-dt]', box), fMed = $('[data-lc-med]', box), near = $('[data-lc-near]', box), count = $('[data-lc-count]', box);
    var cards = $$('.sc[data-store]', list), groups = $$('[data-lst]', list), none = $('[data-lc-none]', list), pins = $$('[data-lpin]');
    var state = '', dist = null;
    function apply() {
      var n = 0, ids = {};
      cards.forEach(function (c) {
        var s = byId(c.getAttribute('data-store')), o = openState(s);
        var on = (!state || c.getAttribute('data-state') === state) && (!fOpen.checked || (o && o.open)) && (!fDt.checked || c.getAttribute('data-dt') === '1') && (!fMed.checked || c.getAttribute('data-med') === '1');
        c.hidden = !on; if (on) { n++; ids[c.getAttribute('data-store')] = 1; }
      });
      groups.forEach(function (g) { g.hidden = !$$('.sc', g).some(function (c) { return !c.hidden; }); });
      pins.forEach(function (p) { p.classList.toggle('off', !ids[p.getAttribute('data-lpin')]); });
      if (none) none.hidden = n > 0;
      count.textContent = (n === cards.length ? 'Showing all ' + n + ' stores' : n ? 'Showing ' + n + ' of ' + cards.length + ' stores' : 'No stores match those filters') + (dist && n ? ', nearest first' : '');
    }
    function hi(id, on) {
      pins.forEach(function (p) { if (p.getAttribute('data-lpin') === id) p.classList.toggle('on', on); });
      cards.forEach(function (c) { if (c.getAttribute('data-store') === id) c.classList.toggle('on', on); });
    }
    cards.forEach(function (c) {
      var id = c.getAttribute('data-store');
      c.addEventListener('mouseenter', function () { hi(id, true); }); c.addEventListener('mouseleave', function () { hi(id, false); });
      c.addEventListener('focusin', function () { hi(id, true); }); c.addEventListener('focusout', function () { hi(id, false); });
    });
    pins.forEach(function (p) {
      var id = p.getAttribute('data-lpin');
      p.addEventListener('mouseenter', function () { hi(id, true); }); p.addEventListener('mouseleave', function () { hi(id, false); });
      p.addEventListener('focus', function () { hi(id, true); }); p.addEventListener('blur', function () { hi(id, false); });
      p.addEventListener('click', function (e) {
        var c = cards.filter(function (x) { return x.getAttribute('data-store') === id; })[0];
        if (!c || c.hidden) return;                       // filtered out: the pin still opens the store page
        e.preventDefault();
        c.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
        var a = $('.sc__n a', c); if (a) a.focus({ preventScroll: true });
        hi(id, true); setTimeout(function () { hi(id, false); }, 1800);
      });
    });
    stBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state = b.getAttribute('data-lc-state');
        stBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        apply();
      });
    });
    [fOpen, fDt, fMed].forEach(function (x) { if (x) x.addEventListener('change', apply); });
    var reset = $('[data-lc-reset]', list);
    if (reset) reset.addEventListener('click', function () {
      state = ''; stBtns.forEach(function (x, k) { x.setAttribute('aria-pressed', k === 0 ? 'true' : 'false'); });
      fOpen.checked = fDt.checked = fMed.checked = false; apply();
    });
    if (near) near.addEventListener('click', function () {
      if (!navigator.geolocation) { count.textContent = 'This browser cannot share a location. Stores are listed by state.'; return; }
      near.setAttribute('aria-busy', 'true');
      navigator.geolocation.getCurrentPosition(function (pos) {
        near.removeAttribute('aria-busy'); near.classList.add('on');
        var la = pos.coords.latitude, lo = pos.coords.longitude; dist = {};
        NF.stores.forEach(function (s) { if (s.lat != null && s.lng != null) dist[s.id] = miles(la, lo, s.lat, s.lng); });
        var dOf = function (c) { var v = dist[c.getAttribute('data-store')]; return v == null ? 1e9 : v; };
        groups.forEach(function (g) { var wrap = $('.lc-cards', g); $$('.sc', wrap).sort(function (a, b) { return dOf(a) - dOf(b); }).forEach(function (c) { wrap.appendChild(c); }); });
        groups.slice().sort(function (a, b) { return Math.min.apply(null, $$('.sc', a).map(dOf)) - Math.min.apply(null, $$('.sc', b).map(dOf)); })
          .forEach(function (g) { list.insertBefore(g, none || null); });
        cards.forEach(function (c) {
          var m = dist[c.getAttribute('data-store')]; if (m == null) return;
          var p = $('.sc__d', c);
          if (!p) { p = d.createElement('p'); p.className = 'sc__d'; $('.sc__b', c).insertBefore(p, $('.sc__x', c)); }
          p.textContent = 'About ' + Math.max(1, Math.round(m)) + (Math.round(m) === 1 ? ' mile' : ' miles') + ' away, straight line';
        });
        apply();
      }, function () {
        near.removeAttribute('aria-busy');
        count.textContent = 'Location was not shared, so stores stay listed by state.';
      }, { timeout: 10000, maximumAge: 600000 });
    });
    apply();
  }

  /* ---------- Visit mega menu: store list and map pins light up together ---------- */
  function initMxVisit() {
    $$('.mx--visit').forEach(function (m) {
      function link(id, on) {
        $$('[data-mpin="' + id + '"]', m).forEach(function (p) { p.classList.toggle('on', on); });
        var nm = $('.nm', m); if (nm) nm.classList.toggle('has-on', on);
        var s = byId(id), st = s && s.state.toLowerCase();
        $$('path[data-st]', m).forEach(function (p) { p.classList.toggle('on', !!(on && st && p.getAttribute('data-st') === st)); });
        $$('.mx-st li[data-store="' + id + '"]', m).forEach(function (li) { li.classList.toggle('on', on); });
      }
      $$('.mx-st li[data-store], .nm-pin[data-mpin]', m).forEach(function (el) {
        var id = el.getAttribute('data-store') || el.getAttribute('data-mpin');
        el.addEventListener('mouseenter', function () { link(id, true); }); el.addEventListener('mouseleave', function () { link(id, false); });
        el.addEventListener('focusin', function () { link(id, true); }); el.addEventListener('focusout', function () { link(id, false); });
      });
    });
  }

  /* ---------- site search over assets/search.json ---------- */
  function initSearch() {
    var form = $('[data-sr-form]'); if (!form) return;
    var q = $('[data-sr-q]', form), out = $('[data-sr-results]'), count = $('[data-sr-count]'), start = $('[data-sr-start]');
    var idx = null, waiting = [], t = null;
    function load(cb) {
      if (idx) return cb();
      waiting.push(cb); if (waiting.length > 1) return;
      fetch(BASE + 'assets/search.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { idx = j; var q2 = waiting; waiting = []; q2.forEach(function (f) { f(); }); })
        .catch(function () { waiting = []; count.textContent = 'Search could not load. The site map lists every page.'; });
    }
    function low(s) { return String(s || '').toLowerCase(); }
    function mark(text, terms) {
      var src = String(text || ''), lw = src.toLowerCase(), hits = [];
      terms.forEach(function (w0) { if (w0.length < 2) return; var i = lw.indexOf(w0); while (i >= 0) { hits.push([i, i + w0.length]); i = lw.indexOf(w0, i + w0.length); } });
      hits.sort(function (a, b) { return a[0] - b[0]; });
      var outS = '', p = 0;
      hits.forEach(function (h) { if (h[0] < p) return; outS += esc(src.slice(p, h[0])) + '<mark>' + esc(src.slice(h[0], h[1])) + '</mark>'; p = h[1]; });
      return outS + esc(src.slice(p));
    }
    function go() {
      var v = q.value.trim(), terms = low(v).split(/\s+/).filter(Boolean);
      try { history.replaceState(null, '', v ? '?q=' + encodeURIComponent(v) : location.pathname); } catch (e) {}
      if (!terms.length) { out.innerHTML = ''; if (start) start.hidden = false; count.textContent = 'Type a word above: a store, a town, a product or a topic.'; return; }
      load(function () {
        var res = idx.map(function (it) {
          var tt = low(it.t), kk = low(it.k), xx = low((it.d || '') + ' ' + (it.x || '')), sc = 0;
          for (var i = 0; i < terms.length; i++) {
            var w0 = terms[i], s = 0;
            if (tt.indexOf(w0) >= 0) s += 10; if (kk.indexOf(w0) >= 0) s += 4; if (xx.indexOf(w0) >= 0) s += 1;
            if (!s) return null; sc += s;
          }
          return { it: it, sc: sc };
        }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc; });
        var top = res.slice(0, 40);
        if (start) start.hidden = true;
        count.textContent = res.length ? res.length + (res.length === 1 ? ' result' : ' results') + ' for “' + v + '”' + (res.length > 40 ? ', top 40 shown' : '') : 'Nothing found for “' + v + '”. Try a store, a town or a product type.';
        // index paths have no leading slash ("shop/edibles/"): root them, or they resolve under /search/ (404)
        out.innerHTML = top.map(function (r) { var it = r.it; return '<li class="sr-r"><a href="' + esc(url('/' + it.u)) + '"><span class="sr-r__k">' + esc(it.k) + '</span><b>' + mark(it.t, terms) + '</b><span>' + mark(it.d, terms) + '</span></a></li>'; }).join('');
      });
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); go(); });
    q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(go, 160); });
    var q0 = null; try { q0 = new URLSearchParams(location.search).get('q'); } catch (e) {}
    if (q0) { q.value = q0; go(); }
  }

  /* ---------- articles: reading progress + table of contents ---------- */
  function initArticle() {
    var prog = $('[data-prog]'), prose = $('.ar-prose');
    if (prog && prose) {
      var tick = false;
      var upd = function () {
        tick = false;
        var r = prose.getBoundingClientRect(), vh = w.innerHeight;
        var p = Math.min(1, Math.max(0, (vh * 0.25 - r.top) / Math.max(1, r.height - vh * 0.5)));
        prog.style.setProperty('--p', p.toFixed(4));
      };
      w.addEventListener('scroll', function () { if (!tick) { tick = true; raf(upd); } }, { passive: true });
      upd();
    }
    var toc = $('.ar-toc__d');
    if (toc && w.matchMedia('(max-width: 56.1875rem)').matches) toc.open = false;
    var links = $$('.ar-toc__d a');
    if (links.length && 'IntersectionObserver' in w) {
      var map = {}; links.forEach(function (a) { map[decodeURIComponent(a.getAttribute('href').slice(1))] = a; });
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting || !map[e.target.id]) return;
          links.forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
          map[e.target.id].classList.add('on'); map[e.target.id].setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '0px 0px -70% 0px' });
      $$('.ar-prose h2[id]').forEach(function (h) { io.observe(h); });
    }
  }

  /* ---------- hours tables: today's row ---------- */
  function initHours() {
    var day = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][nyNow().day];
    $$('.hrs tr[data-day]').forEach(function (tr) { tr.classList.toggle('today', tr.getAttribute('data-day') === day); });
  }

  /* ---------- Canva flyers: each frame waits in its <noscript> until the reader is within 600px ---------- */
  function initEmbeds() {
    var boxes = $$('[data-later]');
    if (!boxes.length) return;
    var put = function (el) {
      var ns = $('noscript', el);
      if (!ns || el.getAttribute('data-done')) return;
      el.setAttribute('data-done', '1');
      el.insertAdjacentHTML('beforeend', ns.textContent);
    };
    if (!('IntersectionObserver' in w)) { boxes.forEach(put); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { put(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '600px 0px' });
    boxes.forEach(function (b) { io.observe(b); });
  }

  /* ---------- light parallax: gulls, the creed farmer, the canopy peek, editorial and Our Story heroes ---------- */
  function initParallax() {
    if (RM) return;
    var gulls = $$('.gulls .gull'), cr = $('.cr__stage'), peek = $('.peek'), arBg = $('.ar-hero__bg'), abBg = $('.ab-hero__bg');
    if (!gulls.length && !cr && !peek && !arBg && !abBg) return;
    var tick = false;
    function f() {
      tick = false;
      var y = w.scrollY, vh = w.innerHeight;
      if (y < vh * 1.3) gulls.forEach(function (g, k) { g.style.setProperty('--gy', (-y * (0.16 + (k % 3) * 0.09)).toFixed(1) + 'px'); });
      if (cr) {
        var r = cr.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) {
          var p = Math.min(1, Math.max(0, 1 - r.top / vh));
          cr.style.setProperty('--crs', (1.12 - 0.1 * p).toFixed(4));
          cr.style.setProperty('--cry', ((1 - p) * 40).toFixed(1) + 'px');
        }
      }
      if (peek) {
        var q = peek.getBoundingClientRect();
        if (q.bottom > 0 && q.top < vh) peek.style.setProperty('--pky', (Math.max(0, Math.min(1, (q.top - vh * 0.2) / vh)) * 60).toFixed(1) + 'px');
      }
      if (arBg && y < vh) arBg.style.setProperty('--ars', (1.08 - Math.min(1, y / vh) * 0.08).toFixed(4));
      if (abBg && y < vh) abBg.style.setProperty('--aby', (y * 0.3).toFixed(1) + 'px');
    }
    w.addEventListener('scroll', function () { if (!tick) { tick = true; raf(f); } }, { passive: true });
    f();
  }

  w.NFU = { miles: miles, byId: byId, cur: cur, openState: openState, RM: RM };
  run('deals', initDeals);
  run('store', initStore);
  run('motion', initMotion);
  run('quickbar', initQb);
  run('learn', initLearn);
  run('glossary', initGlossary);
  run('directory', initDirectory);
  run('visit-mega', initMxVisit);
  run('search', initSearch);
  run('article', initArticle);
  run('hours', initHours);
  run('embeds', initEmbeds);
  run('parallax', initParallax);
})();

;
/* nf-core.js · Nova Farms core interactions, after nf.js. No dependencies; every part is progressive (the HTML works
   without it) and honours prefers-reduced-motion.
   - drawer: accordion rows (one open at a time, height animation), the current section open, the current page marked
   - focus return without a scroll jump: header, quick bar and hero openers refocus with preventScroll
   - store picker: the night map tilts towards the pointer; a store row lights its pin, its state and its beam and the
     map eases towards it; the chosen store keeps its pin lit; "Use my location" sorts the stores by distance
   - search overlay: focus goes back to the button that opened it
   - tilt and glare (.tg / [data-tg]): at most 6deg towards a fine pointer, a soft sheen; never on touch */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var U = w.NFU || {};
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  function run(name, fn) { try { fn(); } catch (e) { if (w.console) console.warn('nf-core ' + name, e); } }
  var raf = w.requestAnimationFrame || function (f) { return setTimeout(f, 16); };

  /* ---------- focus return without a scroll jump (scroll-padding + fixed controls moved the page before) ---------- */
  function calmFocus(el) {
    if (!el || el.nfCalm) return;
    el.nfCalm = 1;
    el.focus = function () { try { HTMLElement.prototype.focus.call(this, { preventScroll: true }); } catch (e) { HTMLElement.prototype.focus.call(this); } };
  }
  function initCalm() {
    $$('[data-burger],[data-search-open],[data-storechip]').forEach(calmFocus);
    d.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-pick],[data-burger],[data-search-open]'); if (t) calmFocus(t); }, true);
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var t = d.activeElement; if (t && t.matches && t.matches('[data-pick],[data-burger],[data-search-open]')) calmFocus(t); } }, true);
  }

  /* ---------- mega menus: Esc closes (site.js) and focus goes back to the menu button, not the page ---------- */
  function initMegaEsc() {
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var b = $('.nav__a[aria-expanded="true"]'); if (!b) return;
      var m = d.getElementById(b.getAttribute('aria-controls')), a = d.activeElement;
      if (a === b || (m && m.contains(a))) setTimeout(function () { b.focus({ preventScroll: true }); }, 0);
    }, true);
  }

  /* ---------- drawer ---------- */
  function initDrawer() {
    var dr = $('[data-drawer]'); if (!dr) return;
    var acc = $('[data-dr-acc]', dr), sc = $('.dr__sc', dr);
    var here = location.pathname.replace(/index\.html$/, '');
    $$('a[href]', dr).forEach(function (a) {
      var p; try { p = new URL(a.href, location.href); } catch (e) { return; }
      if (p.origin === location.origin && p.pathname.replace(/index\.html$/, '') === here && !p.hash) a.setAttribute('aria-current', 'page');
    });
    if (!acc) return;
    var rows = $$('.dr__row', acc);
    dr.classList.add('dr--acc');
    function set(b, on) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); }
    function reveal(b) {
      if (!sc) return;
      setTimeout(function () {
        var grp = b.parentNode, r = grp.getBoundingClientRect(), s = sc.getBoundingClientRect();
        if (r.bottom > s.bottom - 8) sc.scrollTo({ top: sc.scrollTop + Math.min(r.top - s.top - 8, r.bottom - s.bottom + 16), behavior: RM ? 'auto' : 'smooth' });
      }, RM ? 0 : 470);
    }
    rows.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-expanded') !== 'true';
        rows.forEach(function (x) { set(x, x === b ? on : false); });
        if (on) reveal(b);
      });
    });
    // the section the reader is in starts open, so its links and the current page are one glance away
    var cur = rows.filter(function (b) { return b.hasAttribute('data-current'); })[0];
    if (cur) set(cur, true);
    // reopen at the top each time
    new MutationObserver(function () { if (dr.classList.contains('open') && sc) sc.scrollTop = 0; }).observe(dr, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- store picker ----------
     revision 3b: photo tiles in one grid; a tile (hover or focus) lights its pin, its beam, its state, the legs of the
     dashed road trip that touch it and a soft spotlight, and the map eases towards it; a pin (click or tap) lights its
     tile, scrolls it into view and focuses it; the state buttons spotlight a state's tiles and pins; "Map" shows the
     map on tablets and phones; the stars drift against the pointer (parallax); "Use my location" sorts the tiles by
     straight-line distance and badges each with its miles. */
  function initPicker() {
    var sp = $('[data-picker]'); if (!sp) return;
    var map = $('[data-sp-map]', sp), pl = map && $('.nm__pl', map), side = $('.sp__map', sp), spot = $('[data-sp-spot]', sp);
    var list = $('[data-sp-list]', sp), grid = $('.sp__grid', sp);
    var rows = $$('[data-sp-row]', sp), pins = $$('[data-sp-pin]', sp), paths = map ? $$('path[data-st]', map) : [], legs = $$('.nm__rt line', sp);
    var stBtns = $$('[data-sp-stb]', sp), mapT = $('[data-sp-maptog]', sp);
    var pinOf = function (id) { return pins.filter(function (p) { return p.getAttribute('data-sp-pin') === id; })[0]; };
    var rowOf = function (id) { return rows.filter(function (r) { return r.getAttribute('data-sp-row') === id; })[0]; };
    var stOf = function (id) { var s = U.byId && U.byId(id); return s ? String(s.state).toLowerCase() : ''; };
    var xy = function (p) { return [parseFloat(p.style.getPropertyValue('--x')), parseFloat(p.style.getPropertyValue('--y'))]; };
    var lit = null, curSt = null;
    function ease(x, y, s) {
      if (!pl) return;
      if (x == null) { pl.style.removeProperty('--nfx'); pl.style.removeProperty('--nfy'); pl.style.removeProperty('--nfs'); return; }
      pl.style.setProperty('--nfx', ((50 - x) * 0.24).toFixed(2) + '%');
      pl.style.setProperty('--nfy', ((55 - y) * 0.2).toFixed(2) + '%');
      pl.style.setProperty('--nfs', s || '1.07');
    }
    function spotAt(x, y) { if (spot && x != null) { spot.style.setProperty('--sx', x + '%'); spot.style.setProperty('--sy', y + '%'); } }
    // a state lit from its button: its path, all of its pins, its tiles in front, the map eased to the pins' middle
    function lightState(st) {
      var mine = pins.filter(function (p) { return stOf(p.getAttribute('data-sp-pin')) === st; });
      pins.forEach(function (p) { p.classList.toggle('on', mine.indexOf(p) >= 0); });
      rows.forEach(function (r) { r.classList.remove('on'); });
      legs.forEach(function (l) { l.classList.remove('on'); });
      paths.forEach(function (p) { p.classList.toggle('on', !!st && p.getAttribute('data-st') === st); });
      if (map) map.classList.toggle('has-on', !!st && mine.length > 0);
      if (!mine.length) { ease(null); return; }
      var cx = 0, cy = 0; mine.forEach(function (p) { var c = xy(p); cx += c[0]; cy += c[1]; }); cx /= mine.length; cy /= mine.length;
      spotAt(cx, cy); ease(cx, cy, '1.05');
    }
    function light(id) {
      lit = id;
      if (!id && curSt) { lightState(curSt); return; }
      pins.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-sp-pin') === id); });
      rows.forEach(function (r) { r.classList.toggle('on', r.getAttribute('data-sp-row') === id); });
      legs.forEach(function (l) { l.classList.toggle('on', !!id && (' ' + l.getAttribute('data-rt') + ' ').indexOf(' ' + id + ' ') >= 0); });
      var st = id ? stOf(id) : '';
      paths.forEach(function (p) { p.classList.toggle('on', !!st && p.getAttribute('data-st') === st); });
      if (map) map.classList.toggle('has-on', !!id);
      var p = id && pinOf(id);
      if (p) { var c = xy(p); spotAt(c[0], c[1]); ease(c[0], c[1]); } else ease(null);
    }
    function sel() {
      var s = U.cur ? U.cur() : null;
      pins.forEach(function (p) { p.classList.toggle('sel', !!s && p.getAttribute('data-sp-pin') === s.id); });
    }
    // scroll the list (never the locked page) so a tile sits in view
    function reveal(el) {
      if (!list || !el) return;
      var r = el.getBoundingClientRect(), lr = list.getBoundingClientRect();
      if (r.top >= lr.top + 8 && r.bottom <= lr.bottom - 8) return;
      var dy = r.top - lr.top - Math.max(8, (lr.height - r.height) / 2);
      try { list.scrollBy({ top: dy, behavior: RM ? 'auto' : 'smooth' }); } catch (e) { list.scrollTop += dy; }
    }
    function ping(r) { if (!r || RM) return; r.classList.remove('ping'); void r.offsetWidth; r.classList.add('ping'); setTimeout(function () { r.classList.remove('ping'); }, 950); }
    function setSt(st) {
      curSt = st || null;
      stBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-sp-stb') === curSt ? 'true' : 'false'); });
      if (grid) grid.classList.toggle('has-st', !!curSt);
      $$('[data-sp-li]', sp).forEach(function (li) { li.classList.toggle('st-on', !!curSt && li.getAttribute('data-sp-st') === curSt); });
      if (curSt) lightState(curSt); else light(null);
    }
    // live status: the full form on the tiles ("Open now · till 11pm", "Opens 8am"), the pin labels too; the short
    // form ("Closed · opens 10am") stays wherever it must keep to one line (the Visit mega list)
    var ops = $$('[data-op-short]'), spOps = $$('[data-sp-op]', sp);
    function paintOps() {
      if (!U.openState || !U.byId) return;
      ops.forEach(function (el) {
        var st = U.openState(U.byId(el.getAttribute('data-op-short'))); if (!st) return;
        el.textContent = st.text.replace(/\s+tomorrow$/, '').replace(/\s*·\s*opens\s*$/, '');
        el.setAttribute('data-open', st.open ? '1' : '0');
      });
      spOps.forEach(function (el) {
        var st = U.openState(U.byId(el.getAttribute('data-sp-op'))); if (!st) return;
        el.textContent = st.open ? st.text : st.text.replace(/^Closed\s*·\s*opens\s*/, 'Opens ').replace(/\s+$/, '');
        el.setAttribute('data-open', st.open ? '1' : '0');
      });
    }
    paintOps(); setInterval(paintOps, 60000);
    rows.forEach(function (r) {
      var id = r.getAttribute('data-sp-row');
      r.addEventListener('mouseenter', function () { light(id); });
      r.addEventListener('mouseleave', function () { if (lit === id && d.activeElement !== r) light(null); });
      r.addEventListener('focus', function () { light(id); });
      r.addEventListener('blur', function () { if (lit === id) light(null); });
    });
    // a pin: hover lights it with its tile; a click or tap brings its tile into view, focused and flashing
    pins.forEach(function (p) {
      var id = p.getAttribute('data-sp-pin');
      p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') light(id); });
      p.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && lit === id && !(d.activeElement && d.activeElement.getAttribute('data-sp-row') === id)) light(null); });
      p.addEventListener('click', function () {
        var r = rowOf(id); if (!r) return;
        if (curSt && curSt !== stOf(id)) setSt(null);
        try { r.focus({ preventScroll: true }); } catch (e) { r.focus(); }
        light(id); reveal(r); ping(r);
      });
    });
    stBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var st = b.getAttribute('data-sp-stb'); setSt(curSt === st ? null : st);
        if (!curSt) return;
        var first = $('[data-sp-li][data-sp-st="' + curSt + '"]', sp); reveal(first);
        $$('[data-sp-li][data-sp-st="' + curSt + '"] [data-sp-row]', sp).forEach(ping);
      });
    });
    if (mapT) mapT.addEventListener('click', function () {
      var on = !sp.classList.contains('map-on'); sp.classList.toggle('map-on', on); mapT.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    // the map leans towards the pointer and the two star layers drift against it (fine pointers only)
    if (FINE && !RM && side && pl) {
      var tk = false, ev = null;
      side.addEventListener('pointermove', function (e) {
        ev = e; if (tk) return; tk = true;
        raf(function () {
          tk = false; var r = side.getBoundingClientRect();
          var px = Math.max(-0.5, Math.min(0.5, (ev.clientX - r.left) / r.width - 0.5)), py = Math.max(-0.5, Math.min(0.5, (ev.clientY - r.top) / r.height - 0.5));
          pl.style.setProperty('--nry', (px * 12).toFixed(2) + 'deg');
          pl.style.setProperty('--nrx', (16 - py * 10).toFixed(2) + 'deg');
          side.style.setProperty('--ppx', (px * 2).toFixed(3)); side.style.setProperty('--ppy', (py * 2).toFixed(3));
        });
      });
      side.addEventListener('pointerleave', function () { pl.style.removeProperty('--nry'); pl.style.removeProperty('--nrx'); side.style.removeProperty('--ppx'); side.style.removeProperty('--ppy'); });
    }
    new MutationObserver(function () {
      if (sp.classList.contains('open')) {
        if (curSt) setSt(null);
        sel(); paintOps(); var a = d.activeElement; light(a && a.getAttribute ? a.getAttribute('data-sp-row') : null);
        if (list && !(a && a.closest && a.closest('.sp__scroll'))) list.scrollTop = 0;
      }
    }).observe(sp, { attributes: true, attributeFilter: ['class'] });
    d.addEventListener('click', function (e) { if (e.target.closest('[data-choose]')) setTimeout(sel, 0); });
    sel();

    // "Use my location": sort the tiles by straight-line distance (same maths as the locations page), badge the miles
    var near = $('[data-sp-near]', sp), msg = $('[data-sp-msg]', sp);
    if (near && grid && U.miles) near.addEventListener('click', function () {
      if (!navigator.geolocation) { msg.textContent = 'This browser cannot share a location. Stores are listed by state.'; return; }
      near.setAttribute('aria-busy', 'true'); msg.textContent = 'Finding the stores nearest you';
      navigator.geolocation.getCurrentPosition(function (pos) {
        near.removeAttribute('aria-busy'); near.classList.add('on');
        var la = pos.coords.latitude, lo = pos.coords.longitude, dist = {};
        (w.NF.stores || []).forEach(function (s) { if (s.lat != null && s.lng != null) dist[s.id] = U.miles(la, lo, s.lat, s.lng); });
        var dOf = function (li) { var v = dist[li.getAttribute('data-sp-li')]; return v == null ? 1e9 : v; };
        $$('[data-sp-li]', grid).sort(function (a, b) { return dOf(a) - dOf(b); }).forEach(function (li, i) { li.style.setProperty('--r', i); grid.appendChild(li); });
        $$('[data-sp-li]', grid).forEach(function (li) {
          var m = dist[li.getAttribute('data-sp-li')], out = $('[data-sp-d]', li); if (m == null || !out) return;
          out.textContent = Math.max(1, Math.round(m)) + ' mi';
        });
        msg.textContent = 'Nearest first, by straight-line distance.';
        if (list) list.scrollTop = 0;
      }, function () {
        near.removeAttribute('aria-busy');
        msg.textContent = 'Location was not shared, so stores stay listed by state.';
      }, { timeout: 10000, maximumAge: 600000 });
    });
  }

  /* ---------- search overlay: focus returns to its opener ---------- */
  /* site.js closes any [data-close] click with drawer(false), which focuses the burger even when the drawer was never
     open (search close button at 390 left focus on the menu button). A burger holding focus while the drawer is shut
     counts as "focus was lost" here, so the real opener gets it back. */
  function lostFocus(box) {
    var a = d.activeElement, dr = $('[data-drawer]');
    return !a || a === d.body || a === html || box.contains(a) || (a.matches && a.matches('[data-burger]') && !(dr && dr.classList.contains('open')));
  }
  function initSearchBox() {
    var s = $('[data-search]'); if (!s) return;
    var opener = null;
    d.addEventListener('click', function (e) { var o = e.target.closest('[data-search-open]'); if (o) opener = o; }, true);
    new MutationObserver(function () {
      if (!s.classList.contains('open') && opener) {
        var o = opener; opener = null;
        if (o.offsetParent !== null && lostFocus(s)) o.focus({ preventScroll: true });
      }
    }).observe(s, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- store picker: focus returns to its opener, the quick bar's store button included ----------
     The quick bar is hidden while an overlay is open, so site.js's lastFocus.focus() lands on nothing (the body).
     Once the picker closes, refresh the bar (nf.js NFQB) so it is visible again, then refocus the opener. */
  function initPickerFocus() {
    var p = $('[data-picker]'); if (!p) return;
    var opener = null;
    function note(t) { if (t && !p.contains(t)) opener = t; }
    d.addEventListener('click', function (e) { note(e.target.closest && e.target.closest('[data-pick]')); }, true);
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var t = d.activeElement; if (t && t.matches && t.matches('[data-pick]')) note(t); } }, true);
    new MutationObserver(function () {
      if (p.classList.contains('open') || !opener) return;
      var o = opener; opener = null;
      if (!lostFocus(p)) return;
      if (o.closest('[data-qb]') && w.NFQB) w.NFQB();
      raf(function () { if (o.isConnected && o.getClientRects().length && lostFocus(p)) o.focus({ preventScroll: true }); });
    }).observe(p, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- search overlay: the top five matches while typing, from the same index as the search page ---------- */
  function initSuggest() {
    var s = $('[data-search]'); if (!s) return;
    var q = $('#srch-q', s), box = $('[data-srch-sug]', s), list = $('[data-srch-res]', s), all = $('[data-srch-all]', s), st = $('[data-srch-st]', s);
    if (!q || !box || !list || !w.fetch) return;
    var BASE = (w.NF && w.NF.base) || '/', idx = null, busy = false, t = null;
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    function load(cb) {
      if (idx) return cb();
      if (busy) return; busy = true;
      fetch(BASE + 'assets/search.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { idx = j; busy = false; cb(); })
        .catch(function () { busy = false; });
    }
    function mark(text, terms) {
      var src = String(text || ''), lw = src.toLowerCase(), hits = [], out = '', p = 0;
      terms.forEach(function (w0) { if (w0.length < 2) return; var i = lw.indexOf(w0); while (i >= 0) { hits.push([i, i + w0.length]); i = lw.indexOf(w0, i + w0.length); } });
      hits.sort(function (a, b) { return a[0] - b[0]; });
      hits.forEach(function (h) { if (h[0] < p) return; out += esc(src.slice(p, h[0])) + '<mark>' + esc(src.slice(h[0], h[1])) + '</mark>'; p = h[1]; });
      return out + esc(src.slice(p));
    }
    function clear() { box.hidden = true; s.classList.remove('has-sug'); list.innerHTML = ''; if (st) st.textContent = ''; }
    function show() {
      var v = q.value.trim(), terms = v.toLowerCase().split(/\s+/).filter(Boolean);
      if (v.length < 2) { clear(); return; }
      load(function () {
        if (q.value.trim() !== v) return;                     // a newer keystroke renders its own list
        var res = idx.map(function (it) {
          var tt = String(it.t || '').toLowerCase(), kk = String(it.k || '').toLowerCase(), xx = String((it.d || '') + ' ' + (it.x || '')).toLowerCase(), sc = 0;
          for (var i = 0; i < terms.length; i++) {
            var w0 = terms[i], v0 = 0;
            if (tt.indexOf(w0) >= 0) v0 += 10; if (kk.indexOf(w0) >= 0) v0 += 4; if (xx.indexOf(w0) >= 0) v0 += 1;
            if (!v0) return null; sc += v0;
          }
          return { it: it, sc: sc };
        }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc; });
        var top = res.slice(0, 5);
        list.innerHTML = top.length
          ? top.map(function (r) { return '<li><a href="' + esc(BASE + r.it.u) + '"><b>' + mark(r.it.t, terms) + '</b><span class="srch__k">' + esc(r.it.k) + '</span></a></li>'; }).join('')
          : '<li><p class="srch__none">Nothing found for “' + esc(v) + '”. Try a store, a town or a product type.</p></li>';
        if (all) { all.href = BASE + 'search/?q=' + encodeURIComponent(v); all.textContent = res.length > 5 ? 'See all ' + res.length + ' results' : 'Open the search page'; all.hidden = !res.length; }
        box.hidden = false; s.classList.add('has-sug');
        if (st) st.textContent = top.length ? top.length + (top.length === 1 ? ' suggestion' : ' suggestions') + ' below the search field' : 'No matches';
      });
    }
    q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(show, 120); });
    q.addEventListener('focus', function () { load(function () {}); }, { once: true });
    // arrow keys move between the field and the suggestions
    function links() { return $$('a', box).filter(function (a) { return !a.hidden; }); }
    q.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' && !box.hidden) { var l = links(); if (l[0]) { e.preventDefault(); l[0].focus(); } } });
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var l = links(), i = l.indexOf(d.activeElement); if (i < 0) return;
      e.preventDefault();
      if (e.key === 'ArrowUp' && i === 0) q.focus(); else if (l[i + (e.key === 'ArrowDown' ? 1 : -1)]) l[i + (e.key === 'ArrowDown' ? 1 : -1)].focus();
    });
  }

  /* ---------- tilt and glare ---------- */
  function initTilt() {
    if (RM || !FINE) return;
    $$('.mx-cat, .mx-card, [data-tg]').forEach(function (el) { el.classList.add('tg'); });
    var MAX = 6, act = null, ev = null, tk = false;
    function glare(el) {
      if (el.nfGl) return; el.nfGl = 1;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      var g = d.createElement('span'); g.className = 'tg__gl'; g.setAttribute('aria-hidden', 'true'); el.appendChild(g);
    }
    function off(el) { el.classList.remove('tg-on'); el.style.setProperty('--tgx', '0deg'); el.style.setProperty('--tgy', '0deg'); }
    function frame() {
      tk = false; if (!act || !ev) return;
      var r = act.getBoundingClientRect(); if (!r.width) return;
      var px = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), py = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
      act.style.setProperty('--tgy', ((px - 0.5) * 2 * MAX).toFixed(2) + 'deg');
      act.style.setProperty('--tgx', ((0.5 - py) * 2 * MAX * 0.8).toFixed(2) + 'deg');
      act.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      act.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    }
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var el = e.target.closest ? e.target.closest('.tg, [data-tg]') : null;
      if (el !== act) { if (act) off(act); act = el; if (el) { el.classList.add('tg'); glare(el); el.classList.add('tg-on'); } }
      ev = e; if (act && !tk) { tk = true; raf(frame); }
    }, { passive: true });
    d.addEventListener('pointerleave', function () { if (act) { off(act); act = null; } });
    w.addEventListener('blur', function () { if (act) { off(act); act = null; } });
  }

  run('calm', initCalm);
  run('mega', initMegaEsc);
  run('drawer', initDrawer);
  run('picker', initPicker);
  run('search', initSearchBox);
  run('pickerFocus', initPickerFocus);
  run('suggest', initSuggest);
  run('tilt', initTilt);
})();

;
/* nf-ext.js: links to the live Nova Farms store menus and to other sites open in a new tab (owner, 2026-12-10).
   The live store menu (novafarms.com/stores/...) answers "403 Forbidden" when it is opened inside a framed view, such
   as a phone preview tool; opened as its own page it is the same link the live site uses. The preview stays open
   behind it. One capturing listener covers static links and the ones the store picker writes at run time. */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (!/^https?:$/.test(u.protocol) || u.host === location.host) return;
    a.target = '_blank';
    var r = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
    if (r.indexOf('noopener') < 0) r.push('noopener');
    a.setAttribute('rel', r.join(' '));
  }, true);
})();

;
/* nf-fit.js: no headline ever breaks a word across lines (owner: no cut text).
   The brand display faces (HNE 93 Black, 73 Bold Extended) are very wide, so a long word such as "MASSACHUSETTS"
   or "CONCENTRATES" can be wider than its column at some widths, and the overflow-wrap safety net then splits it.
   For each headline in main, this measures its widest single word; if that word is wider than the headline's
   content box, the font size steps down just enough for it to fit. Re-runs after the fonts load and on resize. */
(function () {
  'use strict';
  var d = document, w = window;
  var SEL = 'main h1, main h2, main .h1, main .mega';

  function widest(el) {
    var max = 0, tw = d.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = d.createRange(), n, m, re, rs, sum, i;
    while ((n = tw.nextNode())) {
      re = /\S+/g;
      while ((m = re.exec(n.data))) {
        r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        rs = r.getClientRects(); sum = 0;
        for (i = 0; i < rs.length; i++) sum += rs[i].width;
        if (sum > max) max = sum;
      }
    }
    return max;
  }

  function fit() {
    var els = [].slice.call(d.querySelectorAll(SEL));
    els.forEach(function (el) { if (el.hasAttribute('data-fit')) { el.style.fontSize = ''; el.removeAttribute('data-fit'); } });
    els.forEach(function (el) {
      if (!el.offsetWidth) return;
      var cs = getComputedStyle(el);
      var box = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var word = widest(el);
      if (box > 0 && word > box + 1) {
        el.style.fontSize = (parseFloat(cs.fontSize) * box / word * 0.97).toFixed(2) + 'px';
        el.setAttribute('data-fit', '');
      }
    });
  }

  var t;
  function later() { clearTimeout(t); t = setTimeout(fit, 120); }
  try {
    fit();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
    w.addEventListener('load', fit);
    w.addEventListener('resize', later);
  } catch (e) { if (w.console) console.warn('nf-fit', e); }
})();

;
/* nf-gutter.js: no strip at the right edge while an overlay is open (owner rule R90, flagged on Botera).
   html keeps scrollbar-gutter: stable so nothing shifts. Carl's site.js locks the page for the drawer, store picker,
   search and age gate by setting html overflow to hidden. With classic scrollbars (Windows desktop) that hides the
   scrollbar and leaves its 15 to 17px gutter, which Chrome paints with one flat colour only, so it can never match a
   page with several bands behind the dimmed layer. So on those screens the scrollbar stays: the page behind is held
   still instead (wheel and keys outside the overlay's own scroll areas do nothing, and any other scroll snaps back).
   Phones and overlay-scrollbar browsers have no gutter, so they keep Carl's lock unchanged. */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  if (!('MutationObserver' in w)) return;
  var OPEN = '.sp.open, .srch.open, .dr.open, .gate.show';
  var holding = false, y0 = 0, gw = 0;
  // the gutter width, measured while the page is not locked (once locked, clientWidth no longer shows it)
  function measure() { if (html.style.overflow !== 'hidden') gw = w.innerWidth - html.clientWidth; }
  measure(); w.addEventListener('resize', measure);
  // the nearest scroll area under the pointer or focus; true only if it can still move in this direction
  function canScroll(el, dy) {
    for (; el && el !== d.body && el !== html; el = el.parentElement) {
      var oy = getComputedStyle(el).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        return dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      }
    }
    return false;
  }
  function onWheel(e) { if (!canScroll(e.target, e.deltaY)) e.preventDefault(); }
  var KEYS = { ' ': 1, PageUp: 1, PageDown: 1, Home: 1, End: 1, ArrowUp: 1, ArrowDown: 1 };
  function onKey(e) {
    if (!KEYS[e.key]) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return;
    if (!canScroll(t, e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Home' ? -1 : 1)) e.preventDefault();
  }
  function onScroll() { if (holding && w.scrollY !== y0) w.scrollTo(w.scrollX, y0); }
  function hold(on) {
    if (on === holding) return;
    holding = on;
    if (on) {
      y0 = w.scrollY;
      w.addEventListener('wheel', onWheel, { passive: false });
      w.addEventListener('keydown', onKey, true);
      w.addEventListener('scroll', onScroll, { passive: true });
    } else {
      w.removeEventListener('wheel', onWheel, { passive: false });
      w.removeEventListener('keydown', onKey, true);
      w.removeEventListener('scroll', onScroll, { passive: true });
    }
  }
  // Carl's lock() sets overflow hidden: where a gutter exists, undo it at once (before paint) and hold the page instead
  new MutationObserver(function () {
    if (html.style.overflow !== 'hidden') return;
    if (!(gw > 0)) return; // no gutter on this screen: keep Carl's lock
    html.style.overflow = '';
    hold(true);
  }).observe(html, { attributes: true, attributeFilter: ['style'] });
  // release when the last overlay closes
  function watch() {
    var els = d.querySelectorAll('.sp, .srch, .dr, .gate');
    if (!els.length) return;
    var mo = new MutationObserver(function () { if (holding && !d.querySelector(OPEN)) hold(false); });
    for (var i = 0; i < els.length; i++) mo.observe(els[i], { attributes: true, attributeFilter: ['class'] });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { measure(); watch(); }); else watch();
  w.addEventListener('load', measure);
})();

;
/* nf-home.js · Home, Shop hub and category page interactions (revision 3). Progressive: every part works as plain HTML
   without it, and every part honours prefers-reduced-motion.
   - Shop by Category: the list switches the stage (hover, focus or tap-free auto cycle while on screen and untouched)
   - rails: swipeable rows of deal cards get prev/next, an "n / total" counter and a progress line once they overflow
   - FAQ accordion: buttons with aria-expanded, one answer open at a time, height eased (CSS grid rows)
   - the Shop hub ring: the nine category objects turn on an orbit; drag (with inertia), wheel, buttons, keyboard focus
   - reveals for this file's own blocks, with a settle sweep so a fast fling never leaves anything hidden; the same
     sweep shows any of Carl's .rv / .split blocks that are on screen when the scroll stops */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var raf = w.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  function run(name, fn) { try { fn(); } catch (e) { html.classList.remove('nfm'); if (w.console) console.warn('nf-home ' + name, e); } }
  function seen(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.top < w.innerHeight && r.bottom > 0; }

  /* ---------- store status: one short line (R24) ----------
     nf.js and site.js write "Closed · opens 10am tomorrow"; the next opening needs no "tomorrow", and the short form
     is what lets every status in this file's rows and the hero strip stay on one line. Watched, because both scripts
     rewrite the line. Only this file's own rows are touched. */
  function initStatus() {
    var els = $$('.h-hero__bar [data-open-for],.fs [data-open-for],.sh-st [data-open-for],.cg-row [data-open-for],.dl__store [data-open-for]');
    function trim(el) { var t = el.textContent, s = t.replace(/\s+tomorrow\s*$/i, ''); if (s !== t) el.textContent = s; }
    els.forEach(function (el) {
      trim(el);
      if ('MutationObserver' in w) new MutationObserver(function () { trim(el); }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  /* ---------- rows that scroll sideways (the hero store strip, the deals store tabs): a fade on the trailing edge says
     "more this way" instead of a word cut at the edge; it goes once the last item is in view ---------- */
  function initEdges() {
    function edge(sc, host) {
      function upd() { var over = sc.scrollWidth > sc.clientWidth + 2; host.classList.toggle('over', over); host.classList.toggle('end', !over || sc.scrollLeft >= sc.scrollWidth - sc.clientWidth - 4); }
      sc.addEventListener('scroll', function () { raf(upd); }, { passive: true });
      if ('ResizeObserver' in w) new ResizeObserver(upd).observe(sc); else w.addEventListener('resize', upd);
      upd();
    }
    var bar = $('.h-hero__bar'), ul = bar && $('ul', bar);
    if (ul) edge(ul, bar);
    $$('.dl__tabs').forEach(function (t) { edge(t, t); });
  }

  /* ---------- reveals: this file's blocks, plus a settle sweep for Carl's ---------- */
  var REV = '.hc,.bw,.hub-cl,.cg-steps,.cbr,.cg-other,.hs__t,.hp__t,.fs';
  function initReveal() {
    var els = $$(REV);
    if (RM || !html.classList.contains('nfm') || !('IntersectionObserver' in w)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
    var t = null;
    function sweep() {
      els.forEach(function (el) { if (!el.classList.contains('in') && seen(el)) { io.unobserve(el); el.classList.add('in'); } });
      // Carl's reveals have no sweep of their own: whatever is on screen (or already scrolled past) is shown
      $$('.rv:not(.in),.split:not(.in)').forEach(function (el) { if (el.getBoundingClientRect().top < w.innerHeight) el.classList.add('in'); });
    }
    w.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(sweep, 180); }, { passive: true });
    setTimeout(sweep, 1400);
  }

  /* ---------- Shop by Category: the list drives the stage ---------- */
  function initCats() {
    $$('.hc').forEach(function (hc) {
      var links = $$('[data-hc]', hc), slides = $$('[data-hc-s]', hc), stage = $('[data-hc-stage]', hc);
      if (!links.length || !stage) return;
      var cur = 0, timer = null, hold = { hover: false, focus: false, off: true }, touched = false;
      function set(i) {
        if (i === cur) return; cur = i;
        links.forEach(function (a, j) { a.classList.toggle('on', j === i); });
        slides.forEach(function (s, j) { s.classList.toggle('on', j === i); });
      }
      function live() { return stage.offsetParent !== null; }
      function tick() { timer = null; if (!hold.hover && !hold.focus && !hold.off && !touched && live()) set((cur + 1) % links.length); plan(); }
      function plan() { clearTimeout(timer); timer = null; if (!RM && !touched) timer = setTimeout(tick, 3400); }
      links.forEach(function (a, i) {
        if (FINE) a.addEventListener('mouseenter', function () { touched = true; set(i); });
        a.addEventListener('focus', function () { touched = true; set(i); });
      });
      var g = $('.hc__g', hc) || hc;
      g.addEventListener('mouseenter', function () { hold.hover = true; });
      g.addEventListener('mouseleave', function () { hold.hover = false; });
      g.addEventListener('focusin', function () { hold.focus = true; });
      g.addEventListener('focusout', function (e) { if (!g.contains(e.relatedTarget)) hold.focus = false; });
      if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { hold.off = !es[0].isIntersecting; }, { threshold: 0.35 }).observe(stage);
      else hold.off = false;
      plan();
    });
  }

  /* ---------- rails: a row of cards that swipes, with controls once it overflows ---------- */
  function initRails() {
    $$('[data-rl]').forEach(function (rl) {
      var tr = $('[data-rl-track]', rl), ctl = $('[data-rl-ctl]', rl);
      if (!tr || !ctl) return;
      var items = Array.prototype.slice.call(tr.children), prev = $('[data-rl-prev]', rl), next = $('[data-rl-next]', rl);
      var num = $('[data-rl-i]', rl), bar = $('[data-rl-bar]', rl), queued = false, settle = null;
      function step() { return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : tr.clientWidth; }
      // a card only partly in view keeps its picture and hides its words; marked once the row has settled, so a swipe
      // never flickers the text of the cards it passes
      function peek() {
        var r = tr.getBoundingClientRect(), L = Math.max(r.left, 0) - 4, R = Math.min(r.right, d.documentElement.clientWidth) + 4;
        items.forEach(function (li) { var b = li.getBoundingClientRect(); li.classList.toggle('rl__x', b.left < L || b.right > R); });
      }
      function state() {
        queued = false;
        var over = tr.scrollWidth > tr.clientWidth + 2;
        ctl.hidden = !over; rl.classList.toggle('rl--on', over);
        clearTimeout(settle); settle = setTimeout(peek, 120);
        if (!over) return;
        var x = tr.scrollLeft, max = tr.scrollWidth - tr.clientWidth, base = items[0].offsetLeft, shown = 0;
        items.forEach(function (li) { if (li.offsetLeft - base + li.offsetWidth <= x + tr.clientWidth + 4) shown++; });
        if (num) num.textContent = Math.max(1, shown);
        if (bar) bar.style.setProperty('--p', Math.min(1, (x + tr.clientWidth) / tr.scrollWidth).toFixed(3));
        prev.setAttribute('aria-disabled', x <= 2 ? 'true' : 'false');
        next.setAttribute('aria-disabled', x >= max - 2 ? 'true' : 'false');
        rl.classList.toggle('rl--end', x >= max - 2);
      }
      function queue() { if (!queued) { queued = true; raf(state); } }
      function go(dir) {
        var n = Math.max(1, Math.floor((tr.clientWidth + 8) / step()));
        tr.scrollBy({ left: dir * n * step(), behavior: RM ? 'auto' : 'smooth' });
      }
      prev.addEventListener('click', function () { if (prev.getAttribute('aria-disabled') !== 'true') go(-1); });
      next.addEventListener('click', function () { if (next.getAttribute('aria-disabled') !== 'true') go(1); });
      tr.addEventListener('scroll', queue, { passive: true });
      if ('ResizeObserver' in w) new ResizeObserver(queue).observe(tr); else w.addEventListener('resize', queue);
      state();
    });
  }

  /* ---------- FAQ accordion: one open at a time ---------- */
  function initFaq() {
    $$('[data-fx]').forEach(function (fx) {
      var rows = $$('.fx__i', fx);
      function open(row, on) {
        row.classList.toggle('open', on);
        $('.fx__q button', row).setAttribute('aria-expanded', on ? 'true' : 'false');
      }
      rows.forEach(function (row, i) {
        open(row, i === 0);
        $('.fx__q button', row).addEventListener('click', function () {
          var on = !row.classList.contains('open');
          rows.forEach(function (r) { if (r !== row) open(r, false); });
          open(row, on);
        });
      });
      // the height animation only switches on after the first layout, so the page never animates on load
      raf(function () { raf(function () { fx.classList.add('fx--on'); }); });
    });
  }

  /* ---------- the Shop hub ring ---------- */
  function initRing() {
    var rg = $('[data-ring]'); if (!rg) return;
    var st = $('[data-ring-stage]', rg), items = $$('.rg__o', rg), n = items.length;
    if (!st || n < 3) return;
    var name = $('[data-ring-name]', rg), names = items.map(function (a) { return ($('.rg__n', a) || a).textContent; });
    var STEP = Math.PI * 2 / n, AUTO = RM ? 0 : Math.PI * 2 / 60; // one turn a minute
    var rot = 0, vel = 0, target = null, rx = 0, ry = 0, is = 0, front = -1, last = 0, running = false, narrow = false;
    var why = { hover: false, focus: false, off: false, drag: false, hidden: false };
    rg.classList.add('on');
    items.forEach(function (a) { a.setAttribute('draggable', 'false'); $$('img', a).forEach(function (im) { im.setAttribute('draggable', 'false'); }); });
    // phones (a stage under 480px): nine objects on one orbit pile up (QA R114), so the ring becomes a carousel. The
    // front object and its two neighbours show (the neighbours at 0.62 scale, overlapping the front by a few px at
    // most); the rest fade out behind as they turn away.
    var SIDE = Math.sin(STEP), CSIDE = Math.cos(STEP), CGONE = Math.cos(STEP * 1.75);
    // R1 (final round): wide screens space the nine objects evenly by distance along the orbit, not by angle, so two
    // neighbours are always about a ninth of the orbit apart on screen and the front and back rows never cross at the
    // ends (the even-angle orbit heaped them there: up to half of an object covered). ARC maps an arc fraction to an angle.
    var ARC = null, AM = 360;
    function arcTable() {
      var cum = [0], px = 0, py = ry, k, t, x, y;
      for (k = 1; k <= AM; k++) { t = k / AM * Math.PI * 2; x = rx * Math.sin(t); y = ry * Math.cos(t); cum.push(cum[k - 1] + Math.sqrt((x - px) * (x - px) + (y - py) * (y - py))); px = x; py = y; }
      ARC = cum.map(function (v) { return v / cum[AM]; });
    }
    function arcAngle(u) {
      u -= Math.floor(u);
      var lo = 0, hi = AM;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (ARC[mid] <= u) lo = mid; else hi = mid; }
      var f = (u - ARC[lo]) / ((ARC[hi] - ARC[lo]) || 1);
      return (lo + f) / AM * Math.PI * 2;
    }
    function measure() {
      var W = st.clientWidth, H = st.clientHeight;
      is = items[0].offsetWidth || 180;
      narrow = W < 480;
      if (narrow) {
        rx = Math.max(110, (W / 2 - 0.31 * is) / SIDE * 0.9);
        ry = Math.max(24, rx * 0.22);
      } else {
        // the side objects (about 0.7 scale) stay inside the stage, so nothing passes the page's wrap edge; the orbit
        // takes the stage's height, so the objects at its two ends stand clear of each other
        rx = Math.max(110, W / 2 - is * 0.44);
        ry = Math.max(40, Math.min(rx * 0.66, (H - is * 0.34 - 34) / 2));
        arcTable();
      }
      var top = Math.max(ry + is * 0.4, is - ry), bottom = ry + 26;
      st.style.setProperty('--orx', Math.min(rx, W / 2 - 6).toFixed(1) + 'px');
      st.style.setProperty('--ory', ry.toFixed(1) + 'px');
      st.style.setProperty('--cy', (H / 2 + (top - bottom) / 2).toFixed(1) + 'px');
      place();
    }
    function norm(a) { a %= Math.PI * 2; return a < -Math.PI ? a + Math.PI * 2 : a > Math.PI ? a - Math.PI * 2 : a; }
    function place() {
      var best = -2, bi = 0;
      items.forEach(function (a, i) {
        var t = narrow ? rot + i * STEP : arcAngle((rot + i * STEP) / (Math.PI * 2)), c = Math.cos(t), dep = (c + 1) / 2, s = 0.34 + 0.66 * dep, v = 1;
        if (narrow) {
          s = Math.max(0.4, 1 - (1 - c) / (1 - CSIDE) * 0.38);
          v = Math.max(0, Math.min(1, (c - CGONE) / (CSIDE - CGONE)));
        }
        var px = Math.sin(t);
        a.style.transform = 'translate(' + (px * rx).toFixed(1) + 'px,' + (c * ry).toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
        a.style.zIndex = String(Math.round(dep * 100));
        a.style.setProperty('--d', dep.toFixed(3));
        a.style.opacity = narrow ? v.toFixed(3) : '';
        a.style.visibility = narrow && v < 0.02 ? 'hidden' : '';
        if (c > best) { best = c; bi = i; }
      });
      if (bi !== front) {
        if (front > -1) items[front].classList.remove('front');
        front = bi; items[bi].classList.add('front');
        if (name) name.textContent = names[bi];
      }
    }
    function paused() { return why.hover || why.focus || why.drag; }
    function loop(now) {
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      if (why.drag) { /* the pointer sets rot directly */ }
      else if (target !== null) {
        var diff = norm(target - rot);
        if (Math.abs(diff) < 0.0015 || RM) { rot = target; target = null; vel = 0; }
        else rot += diff * Math.min(1, dt * 7);
      } else if (Math.abs(vel) > 0.02) {
        rot += vel * dt; vel *= Math.pow(0.12, dt); // inertia that settles in about a second
        if (Math.abs(vel) <= 0.02) snap(0);
      } else if (!paused()) rot -= AUTO * dt;
      place();
      if (why.off || why.hidden || (RM && target === null && !why.drag)) { running = false; last = 0; return; }
      raf(loop);
    }
    function wake() { if (!running && !why.off && !why.hidden) { running = true; last = 0; raf(loop); } }
    function snap(dir) { target = Math.round(rot / STEP) * STEP - dir * STEP; wake(); }
    function toFront(i) { var t = -i * STEP; target = rot + norm(t - rot); wake(); }

    $('[data-ring-prev]', rg).addEventListener('click', function () { target = null; vel = 0; snap(-1); });
    $('[data-ring-next]', rg).addEventListener('click', function () { target = null; vel = 0; snap(1); });
    items.forEach(function (a, i) { a.addEventListener('focus', function () { toFront(i); }); });
    rg.addEventListener('focusin', function () { why.focus = true; });
    rg.addEventListener('focusout', function (e) { if (!rg.contains(e.relatedTarget)) why.focus = false; });
    if (FINE) {
      st.addEventListener('mouseenter', function () { why.hover = true; });
      st.addEventListener('mouseleave', function () { why.hover = false; });
    }
    // drag: horizontal moves turn the ring; vertical moves stay with the page (touch-action: pan-y)
    var down = null, moved = false, suppress = false;
    st.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY, rot: rot, t: e.timeStamp, lx: e.clientX, lt: e.timeStamp, id: e.pointerId }; moved = false;
    });
    st.addEventListener('pointermove', function (e) {
      if (!down || e.pointerId !== down.id) return;
      var dx = e.clientX - down.x;
      if (!moved) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(e.clientY - down.y) > Math.abs(dx)) { down = null; return; }
        moved = true; why.drag = true; target = null; vel = 0; st.classList.add('drag');
        try { st.setPointerCapture(e.pointerId); } catch (x) { /* older engines */ }
        wake();
      }
      rot = down.rot + dx / rx;
      var dt = (e.timeStamp - down.lt) / 1000;
      if (dt > 0.008) { vel = ((e.clientX - down.lx) / rx) / dt; down.lx = e.clientX; down.lt = e.timeStamp; }
      place();
    });
    function end(e) {
      if (!down || (e && e.pointerId !== down.id)) return;
      if (moved) {
        suppress = true; setTimeout(function () { suppress = false; }, 60);
        why.drag = false; st.classList.remove('drag');
        if (RM || Math.abs(vel) < 0.3) { vel = 0; snap(0); } else { vel = Math.max(-9, Math.min(9, vel)); wake(); }
      }
      down = null; moved = false;
    }
    st.addEventListener('pointerup', end);
    st.addEventListener('pointercancel', end);
    st.addEventListener('click', function (e) { if (suppress) { e.preventDefault(); e.stopPropagation(); suppress = false; } }, true);
    st.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // wheel: a sideways scroll turns the ring (and is kept); an up or down scroll lends it a spin and still scrolls the page
    st.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); target = null; rot -= e.deltaX * 0.004; vel = 0; place(); clearTimeout(st.nfW); st.nfW = setTimeout(function () { snap(0); }, 160); }
      else if (!RM) { target = null; vel = Math.max(-4, Math.min(4, vel - e.deltaY * 0.004)); wake(); }
    }, { passive: false });
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { why.off = !es[0].isIntersecting; if (!why.off) wake(); }).observe(st);
    d.addEventListener('visibilitychange', function () { why.hidden = d.hidden; if (!why.hidden) wake(); });
    if ('ResizeObserver' in w) new ResizeObserver(measure).observe(st); else w.addEventListener('resize', measure);
    measure();
    wake();
  }

  /* ---------- auto-advance (R83): the deals rail and the Stars reviews move on their own every 5.6 s while on screen.
     They pause on hover (fine pointers), on keyboard focus (:focus-visible) inside, for 8 s after the visitor touches,
     scrolls or clicks them, while off screen and while the tab is hidden; reduced motion keeps them still. ---------- */
  function auto(host, step) {
    if (RM || !('IntersectionObserver' in w)) return;
    var hover = false, fv = false, on = false, quiet = 0;
    if (FINE) { host.addEventListener('mouseenter', function () { hover = true; }); host.addEventListener('mouseleave', function () { hover = false; quiet = Date.now() - 4000; }); }
    host.addEventListener('focusin', function (e) { try { fv = e.target.matches(':focus-visible'); } catch (x) { fv = false; } });
    host.addEventListener('focusout', function (e) { if (!host.contains(e.relatedTarget)) fv = false; });
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (t) { host.addEventListener(t, function () { quiet = Date.now(); }, { passive: true }); });
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; }, { threshold: 0.3 }).observe(host);
    setInterval(function () { if (on && !hover && !fv && !d.hidden && Date.now() - quiet > 8000) step(); }, 5600);
  }
  function nextIn(tr, sel) {
    var cards = $$(sel, tr); if (cards.length < 2) return false;
    var max = tr.scrollWidth - tr.clientWidth; if (max < 4) return false;
    if (tr.scrollLeft >= max - 4) { tr.scrollTo({ left: 0, behavior: 'smooth' }); return true; }
    var st = cards[1].offsetLeft - cards[0].offsetLeft || tr.clientWidth;
    tr.scrollBy({ left: st, behavior: 'smooth' });
    return true;
  }
  function initAuto() {
    $$('[data-dl]').forEach(function (dl) {
      auto(dl, function () {
        var tabs = $$('[data-dl-tab]', dl), cur = 0;
        tabs.forEach(function (t, i) { if (t.getAttribute('aria-selected') === 'true') cur = i; });
        var p = tabs.length ? d.getElementById(tabs[cur].getAttribute('aria-controls')) : $('[data-dl-panel]', dl), tr = p && $('[data-rl-track]', p);
        var max = tr ? tr.scrollWidth - tr.clientWidth : 0;
        if (tr && max > 4 && tr.scrollLeft < max - 4) { nextIn(tr, ':scope > li'); return; }
        // the last card is in view: the next store's deals. A visitor who has clicked a tab or chosen a store keeps that
        // store (nfShow never marks the module touched, so a later store choice still takes over in nf.js).
        var mine = null; try { mine = localStorage.getItem('nf:store'); } catch (x) { /* private mode */ }
        if (tabs.length > 1 && dl.nfShow && !dl.nfTouched && !mine) {
          var nx = tabs[(cur + 1) % tabs.length], np = d.getElementById(nx.getAttribute('aria-controls')), nt = np && $('[data-rl-track]', np);
          dl.nfShow(nx.getAttribute('data-dl-tab'));
          if (nt) nt.scrollLeft = 0;
          var strip = nx.parentNode; if (strip && strip.scrollWidth > strip.clientWidth + 2) strip.scrollTo({ left: Math.max(0, nx.offsetLeft - 20), behavior: 'smooth' });
        } else if (tr && max > 4) nextIn(tr, ':scope > li');
      });
    });
    $$('[data-rvw]').forEach(function (rv) { auto(rv.closest('section') || rv, function () { nextIn(rv, '.rvw__c'); }); });
  }

  /* ---------- rise masks release after the reveal (brief: .done, overflow visible), so a headline's soft shadow is never
     cut square at each word box (X1) ---------- */
  function initSplit() {
    $$('.split').forEach(function (el) {
      function done() { setTimeout(function () { el.classList.add('done'); }, RM ? 0 : 1500 + $$('.w', el).length * 70); }
      if (el.classList.contains('in')) return done();
      if (!('MutationObserver' in w)) return el.classList.add('done');
      var mo = new MutationObserver(function () { if (el.classList.contains('in')) { mo.disconnect(); done(); } });
      mo.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  }

  run('status', initStatus);
  run('auto', initAuto);
  run('split', initSplit);
  run('edges', initEdges);
  run('reveal', initReveal);
  run('cats', initCats);
  run('rails', initRails);
  run('faq', initFaq);
  run('ring', initRing);
})();

;
/* nf-join.js · Join our rewards (/joinloyalty/): the sign-up form.
   A design preview: it validates on the page, fills the progress rows, and on a valid submit shows the success state
   with the chosen store's existing sign-up link. It makes no request and stores nothing (no fetch, no storage, and the
   inputs carry no name attribute). Runs only when the form is on the page. No dependencies. */
(function () {
  'use strict';
  var d = document, w = window;
  var f = d.getElementById('jn-f');
  if (!f) return;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var el = function (id) { return d.getElementById('jn-' + id); };

  /* today and the latest birth date that is 21 or older, as YYYY-MM-DD in local time */
  var now = new Date();
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  el('dob').setAttribute('max', today);
  function age(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); if (!m) return NaN;
    var y = +m[1], mo = +m[2], da = +m[3];
    var dt = new Date(y, mo - 1, da);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== da) return NaN;
    var a = now.getFullYear() - y;
    if (now.getMonth() + 1 < mo || (now.getMonth() + 1 === mo && now.getDate() < da)) a--;
    return a;
  }
  var digits = function (v) { var s = String(v).replace(/\D/g, ''); return s.length === 11 && s.charAt(0) === '1' ? s.slice(1) : s; };

  /* each check returns '' when the answer is fine, or the message to show */
  var RULES = {
    first: function (v) { return v.trim() ? '' : 'Please enter your first name.'; },
    last: function (v) { return v.trim() ? '' : 'Please enter your last name.'; },
    dob: function (v) {
      if (!v) return 'Please enter your date of birth.';
      var a = age(v);
      if (isNaN(a) || a > 120) return 'Please enter a real date of birth.';
      if (a < 0) return 'That date is in the future. Please check it.';
      if (a < 21) return 'You need to be 21 or older to join Nova Loyal.';
      return '';
    },
    phone: function (v) {
      if (!v.trim()) return 'Please enter your mobile number.';
      return digits(v).length === 10 ? '' : 'Please enter a 10-digit mobile number, like (555) 555 0123.';
    },
    email: function (v) {
      if (!v.trim()) return 'Please enter your email.';
      return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(v.trim()) ? '' : 'Please enter an email like you@example.com.';
    },
    store: function (v) { return v ? '' : 'Please choose your store.'; },
    tc: function (v, input) { return input.checked ? '' : 'Please tick the box to agree before you join.'; }
  };
  var KEYS = ['first', 'last', 'dob', 'phone', 'email', 'store', 'tc'];
  var shown = {};

  function check(k, show) {
    var input = el(k), msg = RULES[k](input.value || '', input), box = $('[data-fld="' + k + '"]', f), err = el(k + '-err');
    if (show) shown[k] = true;
    var bad = !!msg && !!shown[k];
    box.classList.toggle('is-ok', !msg);
    box.classList.toggle('is-bad', bad);
    if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    err.textContent = bad ? msg : '';
    return !msg;
  }

  /* the progress rows: one row lights per finished field */
  var meter = $('[data-jn-meter]'), rows = meter ? meter.querySelectorAll('li') : [], bar = meter && $('.jn-meter__r', meter);
  var count = meter && $('[data-jn-count]', meter), note = meter && $('[data-jn-msg]', meter);
  var MSG = ['Fill in each field to light up a row.', 'Nice start.', 'Nice start.', 'Keep going.', 'Over halfway.', 'Almost there.', 'One more to go.', 'All set. Hit Join now.'];
  function meterUpd() {
    var n = 0;
    KEYS.forEach(function (k) { if (!RULES[k](el(k).value || '', el(k))) n++; });
    if (!meter) return n;
    for (var i = 0; i < rows.length; i++) rows[i].classList.toggle('on', i < n);
    count.textContent = n;
    bar.setAttribute('aria-valuenow', n);
    note.textContent = MSG[n];
    meter.classList.toggle('is-full', n === KEYS.length);
    return n;
  }

  KEYS.forEach(function (k) {
    var input = el(k);
    var live = function () { check(k, false); meterUpd(); };
    input.addEventListener('input', live);
    input.addEventListener('change', function () { check(k, k === 'store' || k === 'tc'); meterUpd(); });
    input.addEventListener('blur', function () { if (input.value || shown[k]) check(k, true); meterUpd(); });
  });
  /* phone: tidy the number into (555) 555 0123 once the reader leaves the field */
  el('phone').addEventListener('blur', function () {
    var s = digits(this.value);
    if (s.length === 10) { this.value = '(' + s.slice(0, 3) + ') ' + s.slice(3, 6) + ' ' + s.slice(6); check('phone', true); }
  });

  var done = el('done'), go = $('.jn-go', f);
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    KEYS.forEach(function (k) { if (!check(k, true) && !firstBad) firstBad = el(k); });
    meterUpd();
    if (firstBad) {
      firstBad.focus();
      if (!RM && go) { go.classList.remove('jn-shake'); void go.offsetWidth; go.classList.add('jn-shake'); }
      return;
    }
    var opt = el('store').options[el('store').selectedIndex];
    $('[data-jn-name]', done).textContent = ', ' + el('first').value.trim();
    $('[data-jn-store]', done).textContent = opt.textContent;
    var fin = $('[data-jn-finish]', done);
    if (opt.getAttribute('data-signup')) fin.setAttribute('href', opt.getAttribute('data-signup'));
    f.hidden = true;
    if (meter) meter.hidden = true;
    done.hidden = false;
    done.classList.remove('go');
    void done.offsetWidth;
    done.classList.add('go');
    el('done-h').focus({ preventScroll: true });
    var top = done.getBoundingClientRect().top;
    if (top < 80 || top > w.innerHeight * 0.6) w.scrollTo({ top: w.pageYOffset + top - 120, behavior: RM ? 'auto' : 'smooth' });
  });
  $('[data-jn-back]', done).addEventListener('click', function () {
    done.hidden = true; done.classList.remove('go');
    f.hidden = false;
    if (meter) meter.hidden = false;
    el('first').focus();
  });
  meterUpd();
})();

;
/* nf-learn-x.js · revision 3b for Learn (owner, 2026-12-10: "more engaging and interactive so people are immersed").
   - learn path: a reader ticks articles off on the article page ([data-lp-mark]); the list lives in localStorage on
     this device only (no network). Rings ([data-lp-ring]) fill per topic and series, cards ([data-slug]) show a Read
     check, and [data-lp-total] says how far the reader is. Without storage nothing of this shows (html.lpx is never set).
   - swipe rows ([data-lsw]): on phones the shelves scroll sideways; a thin bar under each row shows where you are.
   Nothing here hides content. No dependencies; reduced motion is respected in the CSS (rings and bars do not animate). */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement, KEY = 'nf-learn-read-v1';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  function run(name, fn) { try { fn(); } catch (e) { if (w.console) console.warn('nf-learn-x.js ' + name, e); } }

  /* ---------- learn path ---------- */
  var store = null;
  try { var t = '__nf'; w.localStorage.setItem(t, t); w.localStorage.removeItem(t); store = w.localStorage; } catch (e) { store = null; }
  function read() { try { var v = JSON.parse(store.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function save(list) { try { store.setItem(KEY, JSON.stringify(list)); } catch (e) { /* full or blocked: keep the page usable */ } }
  function paint() {
    var got = read(), has = function (s) { return got.indexOf(s) > -1; };
    $$('[data-lp-ring]').forEach(function (r) {
      var sl = (r.getAttribute('data-lp-slugs') || '').split(' ').filter(Boolean), n = sl.filter(has).length;
      r.style.setProperty('--p', sl.length ? Math.round(n / sl.length * 100) : 0);
      r.classList.toggle('is-done', !!sl.length && n === sl.length);
      var c = r.querySelector('[data-lp-n]'); if (c) c.textContent = n + '/' + sl.length;
      r.setAttribute('role', 'img'); r.setAttribute('aria-label', n + ' of ' + sl.length + ' read');
    });
    $$('[data-lp-total]').forEach(function (b) {
      var sl = (b.getAttribute('data-lp-slugs') || '').split(' ').filter(Boolean), n = sl.filter(has).length;
      b.textContent = n ? n + ' of ' + sl.length + ' read so far.' : '';
    });
    $$('.pc[data-slug], .ar-ser__dots a[data-slug]').forEach(function (c) { c.classList.toggle('is-read', has(c.getAttribute('data-slug'))); });
    $$('[data-lp-mark]').forEach(function (b) {
      var on = has(b.getAttribute('data-lp-mark')), l = b.querySelector('[data-lp-lbl]');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (l) l.textContent = on ? 'Read: tap to undo' : 'Mark as read';
    });
  }
  function initPath() {
    if (!store) return;
    html.classList.add('lpx');
    d.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-lp-mark]');
      if (b) {
        var s = b.getAttribute('data-lp-mark'), list = read(), at = list.indexOf(s);
        if (at > -1) list.splice(at, 1); else list.push(s);
        save(list); paint();
        b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
        return;
      }
      if (e.target.closest && e.target.closest('[data-lp-reset]')) { save([]); paint(); }
    });
    w.addEventListener('storage', function (e) { if (e.key === KEY) paint(); });
    w.addEventListener('pageshow', paint);
    paint();
  }

  /* ---------- swipe rows: a position bar under each sideways shelf (phones; CSS hides it elsewhere) ---------- */
  function initSwipe() {
    $$('[data-lsw]').forEach(function (row) {
      var bar = d.createElement('div'), th = d.createElement('i');
      bar.className = 'lsw'; bar.setAttribute('aria-hidden', 'true'); bar.appendChild(th);
      row.parentNode.insertBefore(bar, row.nextSibling);
      var q = false;
      function upd() {
        q = false;
        var max = row.scrollWidth - row.clientWidth;
        bar.classList.toggle('lsw--off', max < 4);
        var size = row.scrollWidth ? row.clientWidth / row.scrollWidth : 1;
        th.style.width = (size * 100).toFixed(2) + '%';
        th.style.transform = 'translateX(' + (max > 0 ? (row.scrollLeft / max) * ((1 - size) / size) * 100 : 0).toFixed(2) + '%)';
      }
      function later() { if (!q) { q = true; (w.requestAnimationFrame || setTimeout)(upd); } }
      /* snap to the row's own side padding (a % scroll-padding would resolve against the scroller, not the page) */
      function pad() { var l = getComputedStyle(row).paddingLeft; if (row.style.scrollPaddingInline !== l) { row.style.scrollPaddingInline = l; row.scrollLeft = 0; } }
      pad(); w.addEventListener('resize', pad);
      row.addEventListener('scroll', later, { passive: true });
      w.addEventListener('resize', later);
      upd();
    });
  }

  run('path', initPath);
  run('swipe', initSwipe);
})();

;
/* nf-learn.js · the Learn destination (hub, education and editorial streams, glossary, FAQs, state rules, articles).
   Runs after nf.js (reveals, library filter, glossary filter, article progress and contents) and nf-core.js (tilt and
   glare on [data-tg]). Here:
   - Start here ([data-lst]): the stage follows the row under the pointer or focus; on its own it moves on when the
     lime line under the active row fills (paused while hovered, focused or off screen; never with reduced motion)
   - topic bar ([data-ltb]): the tab for the section in view is marked and the lime line slides under it; on phones
     the tab row scrolls itself so the marked tab stays in sight
   - library ([data-lgrid]): whatever the filter leaves, the last row never holds a lone card (it widens into a
     horizontal card, or the last two share the row)
   - article cards from other templates get the same treatment as Learn's own: a cover of another shape sits whole
     over a blurred copy of itself, and the frame tilts
   - FAQ and state rule answers ease open and shut
   - glossary: the letter for the group in view is marked, and on phones the letter row keeps it in sight
   Nothing here hides content: every module is progressive and failures are contained. No dependencies. */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var raf = w.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  function run(name, fn) { try { fn(); } catch (e) { if (w.console) console.warn('nf-learn.js ' + name, e); } }
  function px(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function hh() { return px(getComputedStyle(html).getPropertyValue('--hh')) || 78; }
  /* where an anchor jump to el puts its top: the page's scroll padding plus el's own scroll margin */
  function landing(el) { return px(getComputedStyle(html).scrollPaddingTop) + (el ? px(getComputedStyle(el).scrollMarginTop) : 0); }
  function onScroll(fn) {
    var t = false;
    w.addEventListener('scroll', function () { if (!t) { t = true; raf(function () { t = false; fn(); }); } }, { passive: true });
    w.addEventListener('resize', fn);
  }
  /* scroll a horizontal strip just enough to show el, without moving the page */
  function reveal(strip, el, centre) {
    if (!strip || !el || strip.scrollWidth <= strip.clientWidth + 2) return;
    var s = strip.getBoundingClientRect(), r = el.getBoundingClientRect(), x = strip.scrollLeft, pad = Math.max(24, px(getComputedStyle(strip).scrollPaddingRight) + 8), to = null;
    if (centre) to = x + (r.left - s.left) - (s.width - r.width) / 2;
    else if (r.left < s.left + pad) to = x + (r.left - s.left) - pad;
    else if (r.right > s.right - pad * 2) to = x + (r.right - s.right) + pad * 2;
    if (to === null) return;
    try { strip.scrollTo({ left: Math.max(0, to), behavior: RM ? 'auto' : 'smooth' }); } catch (e) { strip.scrollLeft = Math.max(0, to); }
  }

  /* ---------- Start here: one cover on the stage, three guides beneath ---------- */
  function initStage() {
    var box = $('[data-lst]'); if (!box) return;
    var slides = $$('[data-lst-s]', box), rows = $$('[data-lst-r]', box), cur = 0;
    if (slides.length < 2 || slides.length !== rows.length) return;
    function go(k) {
      if (k === cur) return;
      var prev = slides[cur];
      slides.forEach(function (s, i) { s.classList.remove('was', 'go'); s.classList.toggle('on', i === k); });
      rows.forEach(function (r, i) { r.classList.toggle('on', i === k); });
      if (!RM) { prev.classList.add('was'); void slides[k].offsetWidth; slides[k].classList.add('go'); }
      cur = k;
    }
    slides.forEach(function (s) {
      s.addEventListener('animationend', function (e) {
        if (e.target !== s) return;
        s.classList.remove('go');
        slides.forEach(function (x) { if (x !== s) x.classList.remove('was'); });
      });
    });
    rows.forEach(function (r, i) {
      r.addEventListener('mouseenter', function () { go(i); });
      r.addEventListener('focus', function () { go(i); });
    });
    if (RM) return;
    // advance when the active row's line has filled; hovering, focusing or scrolling away pauses the line
    var hover = false, focus = false, seen = false;
    function upd() { if (hover || focus || !seen) box.setAttribute('data-paused', ''); else box.removeAttribute('data-paused'); }
    box.addEventListener('mouseenter', function () { hover = true; upd(); });
    box.addEventListener('mouseleave', function () { hover = false; upd(); });
    box.addEventListener('focusin', function () { focus = true; upd(); });
    box.addEventListener('focusout', function () { setTimeout(function () { focus = box.contains(d.activeElement); upd(); }, 0); });
    rows.forEach(function (r, i) {
      var bar = $('.lh-st__p', r); if (!bar) return;
      bar.addEventListener('animationend', function () { if (r.classList.contains('on')) go((i + 1) % rows.length); });
    });
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; upd(); }, { threshold: 0.35 }).observe(box);
    else seen = true;
    upd();
    box.setAttribute('data-auto', '');
  }

  /* ---------- topic bar: the section in view ---------- */
  function initTopicBar() {
    var bar = $('[data-ltb]'); if (!bar) return;
    var strip = $('.ltb__s', bar), line = $('.ltb__bar', bar), links = $$('.ltb__a', bar), on = null;
    var secs = links.map(function (a) { return d.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
    function place(a) {
      if (!line || !a) return;
      line.style.setProperty('--x', a.offsetLeft + 'px');
      line.style.setProperty('--w', a.offsetWidth + 'px');
    }
    function upd() {
      var thr = Math.max(hh() + bar.offsetHeight + 40, landing(secs[0]) + 30), k = -1, top = null;
      secs.forEach(function (s, i) {
        if (!s || !s.offsetParent) return;
        var t = Math.round(s.getBoundingClientRect().top);
        if (t > thr) return;
        if (top !== null && Math.abs(t - top) < 3) { if (location.hash === '#' + s.id) k = i; return; } // sections side by side: the first leads, unless its neighbour was the jump target
        k = i; top = t;
      });
      // the page's last section may never reach the line: once the end of the page is in sight, it is the one
      if (w.innerHeight + w.scrollY >= html.scrollHeight - 4) {
        for (var j = secs.length - 1; j >= 0; j--) { if (secs[j] && secs[j].getBoundingClientRect().top < w.innerHeight * 0.6) { if (j > k) k = j; break; } }
      }
      var a = k >= 0 ? links[k] : null;
      if (a !== on) {
        links.forEach(function (x) { x.classList.toggle('on', x === a); if (x === a) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
        on = a;
        if (a) reveal(strip, a, false);
        else if (strip && strip.scrollLeft) { try { strip.scrollTo({ left: 0, behavior: RM ? 'auto' : 'smooth' }); } catch (e) { strip.scrollLeft = 0; } }
      }
      bar.classList.toggle('has-on', !!a);
      place(a);
    }
    // a soft fade at the strip's right edge says there are more tabs, until the strip is scrolled to its end
    function edge() {
      if (!strip) return;
      bar.classList.toggle('ltb--ov', strip.scrollWidth > strip.clientWidth + 2);
      var end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4;
      bar.classList.toggle('ltb--end', end);
      bar.classList.toggle('ltb--mid', !end && strip.scrollLeft > 4);
    }
    // phones: arrows over the faded edges say the row scrolls (CSS shows them only while it overflows)
    if (strip && strip.parentNode) {
      [['pv', -1, 'M15 5l-7 7 7 7'], ['nx', 1, 'M9 5l7 7-7 7']].forEach(function (o) {
        var b = d.createElement('button');
        b.type = 'button'; b.className = 'ltb__ar ltb__ar--' + o[0]; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true');
        b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"><path d="' + o[2] + '"/></svg>';
        b.addEventListener('click', function () {
          var by = o[1] * Math.round(strip.clientWidth * 0.7);
          try { strip.scrollBy({ left: by, behavior: RM ? 'auto' : 'smooth' }); } catch (e) { strip.scrollLeft += by; }
        });
        strip.parentNode.appendChild(b);
      });
    }
    if (strip) strip.addEventListener('scroll', edge, { passive: true });
    w.addEventListener('resize', edge);
    onScroll(upd);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { upd(); edge(); });
    upd(); edge();
  }

  /* ---------- library: never a lone card on the last row ---------- */
  function initLibrary() {
    var grid = $('[data-lgrid]'); if (!grid) return;
    var cards = $$('.pc', grid), busy = false;
    function fix() {
      busy = true;
      var lc = Math.round(px(getComputedStyle(grid).getPropertyValue('--lc'))) || 3;
      var vis = cards.filter(function (c) { return !c.hidden; });
      cards.forEach(function (c) { c.classList.remove('pc--w', 'pc--h'); });
      var n = vis.length, rem = lc > 1 ? n % lc : 0;
      if (n && rem === 1) vis[n - 1].classList.add('pc--w');
      else if (n > 1 && lc === 3 && rem === 2) { vis[n - 1].classList.add('pc--h'); vis[n - 2].classList.add('pc--h'); }
      setTimeout(function () { busy = false; }, 0);
    }
    var q = false;
    function later() { if (busy || q) return; q = true; raf(function () { q = false; fix(); }); }
    if ('MutationObserver' in w) new MutationObserver(later).observe(grid, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    w.addEventListener('resize', later);
    fix();
  }

  /* ---------- article cards rendered by other templates (shop guides): same cover rule, same tilt ---------- */
  function initCards() {
    $$('.pc__i').forEach(function (f) {
      if (FINE && !RM && !f.hasAttribute('data-tg')) f.setAttribute('data-tg', '');
      if ($('.pc__bg', f)) return;
      var im = $('img', f); if (!im) return;
      function check() {
        if (!im.naturalWidth) return;
        var ar = im.naturalWidth / im.naturalHeight, fr = f.clientWidth / Math.max(1, f.clientHeight);
        if (Math.abs(ar - fr) <= 0.05 || $('.pc__bg', f)) return;
        var bg = im.cloneNode(false);
        bg.className = 'pc__bg'; bg.alt = ''; bg.setAttribute('aria-hidden', 'true'); bg.removeAttribute('fetchpriority');
        bg.setAttribute('sizes', '200px');
        im.classList.add('pc__fit');
        f.insertBefore(bg, im);
      }
      if (im.complete) check(); else im.addEventListener('load', check, { once: true });
    });
  }

  /* ---------- FAQ and state rule answers ease open and shut ---------- */
  function initAccordion() {
    if (RM) return;
    $$('.lacc details.faq__i').forEach(function (dt) {
      var sum = $('summary', dt), a = $('.faq__a', dt);
      if (!sum || !a || !dt.animate) return;
      var anim = null, closing = false;
      function done() { anim = null; closing = false; dt.classList.remove('anim'); }
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        var from = dt.offsetHeight, opening = closing || !dt.open;
        if (anim) { anim.cancel(); anim = null; }
        closing = false; dt.classList.add('anim');
        if (opening) {
          dt.open = true;
          anim = dt.animate([{ height: from + 'px' }, { height: dt.offsetHeight + 'px' }], { duration: 440, easing: 'cubic-bezier(.22,1,.36,1)' });
          a.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.22,1,.36,1)' });
          anim.onfinish = done;
        } else {
          closing = true;
          anim = dt.animate([{ height: from + 'px' }, { height: sum.offsetHeight + 'px' }], { duration: 320, easing: 'cubic-bezier(.4,0,.2,1)' });
          anim.onfinish = function () { dt.open = false; done(); };
        }
      });
    });
  }

  /* ---------- glossary: the letter in view ---------- */
  function initGlossaryNav() {
    var az = $('.gl-az'), list = $('[data-gl-list]'); if (!az || !list) return;
    var links = $$('a', az), on = null;
    var groups = links.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    function upd() {
      var pinned = getComputedStyle(az).position === 'sticky' ? az.offsetHeight : 0;
      var thr = Math.max(hh() + pinned + 60, landing(groups[0]) + 30), k = -1;
      groups.forEach(function (g, i) { if (g && !g.hidden && g.getBoundingClientRect().top <= thr) k = i; });
      var a = k >= 0 ? links[k] : null;
      if (a === on) return;
      links.forEach(function (x) { x.classList.toggle('on', x === a); if (x === a) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
      on = a;
      if (a) reveal(az, a, true);
      else if (az.scrollLeft) az.scrollLeft = 0;
    }
    onScroll(upd);
    upd();
  }

  run('stage', initStage);
  run('topic bar', initTopicBar);
  run('library', initLibrary);
  run('cards', initCards);
  run('accordion', initAccordion);
  run('glossary', initGlossaryNav);
})();

;
/* nf-misc.js · Our Story, Our Brands, Contact, Search, Site map, 404, blog listings and Carl's kept pages.
   "Rows & Waves" motion for these pages: crop-row wipes and text rises (.ms-cw, .ms-rv), tilt and glare (.ms-tilt),
   the brand stage on /brands/ ([data-bh]), phone snap rows with buttons and a counter ([data-ms-snap]), the blog grid
   that never leaves a short last row ([data-ms-grid]) and a light counter-parallax ([data-ms-par]).
   Every hidden state is keyed on html.nfm; if anything here fails, all of it is shown at once. No dependencies. */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var raf = w.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  /* .sm-grp: the site map's long link groups use core's rise, whose 12% visibility threshold left the tall ones blank on a
     1440 first screen; they rise here as soon as their top is on screen */
  var REV = '.ms-cw,.ms-rv,.sm-grp';
  function showAll() { $$(REV).forEach(function (el) { el.classList.add('in', 'done'); }); }
  function run(name, fn) { try { fn(); } catch (e) { showAll(); if (w.console) console.warn('nf-misc.js ' + name, e); } }
  function onScroll(fn) {
    var t = false;
    w.addEventListener('scroll', function () { if (!t) { t = true; raf(function () { t = false; fn(); }); } }, { passive: true });
    w.addEventListener('resize', fn);
  }

  /* ---------- reveals: wipe or rise once the top of an element is on screen (or has been flung past) ---------- */
  function initReveal() {
    var els = $$(REV);
    if (!els.length) return;
    if (RM || !html.classList.contains('nfm')) { showAll(); return; }
    function delay(el) { var m = /--d:\s*([\d.]+)s/.exec(el.getAttribute('style') || ''); return m ? +m[1] * 1000 : 0; }
    function show(el) {
      el.classList.add('in');
      var done = function () { el.classList.add('done'); };
      if (el.classList.contains('ms-cw')) {
        el.addEventListener('animationend', function h(e) { if (e.target === el && e.animationName === 'ms-crw') { el.removeEventListener('animationend', h); done(); } });
        setTimeout(done, 1400 + delay(el));
      } else setTimeout(done, 1200 + delay(el));
    }
    var pend = els.filter(function (el) { if (el.classList.contains('ms-cw--hero')) { show(el); return false; } return true; });
    function check() {
      if (!pend.length) return;
      var vh = w.innerHeight;
      pend = pend.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && (r.width || r.height)) { show(el); return false; }
        return true;
      });
    }
    onScroll(check);
    w.addEventListener('load', check);
    check();
    // safety: anything still waiting after a while that sits above the fold line is shown
    setTimeout(check, 1200);
  }

  /* ---------- tilt and glare towards a fine pointer ---------- */
  function initTilt() {
    if (RM || !w.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    $$('.ms-tilt').forEach(function (el) {
      var on = false, px = 0.5, py = 0.5, busy = false;
      function apply() {
        busy = false; if (!on) return;
        var max = el.offsetWidth > 520 ? 3 : 6;
        el.style.setProperty('--ms-rx', ((0.5 - py) * 2 * max).toFixed(2) + 'deg');
        el.style.setProperty('--ms-ry', ((px - 0.5) * 2 * max).toFixed(2) + 'deg');
        el.style.setProperty('--ms-gx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--ms-gy', (py * 100).toFixed(1) + '%');
      }
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = el.getBoundingClientRect(); if (!r.width) return;
        px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        if (!on) { on = true; el.classList.add('is-t'); }
        if (!busy) { busy = true; raf(apply); }
      });
      el.addEventListener('pointerleave', function () {
        on = false; el.classList.remove('is-t');
        ['--ms-rx', '--ms-ry'].forEach(function (p) { el.style.removeProperty(p); });
      });
    });
  }

  /* ---------- /brands/ stage: nine brands, a crop-row wipe between them; hover or focus a logo to pick ---------- */
  function initStage() {
    var st = $('[data-bh]'); if (!st) return;
    var hero = st.closest('.bh') || st, frames = $$('[data-bh-f]', st), tabs = $$('[data-bh-t]', st);
    var nameEl = $('[data-bh-name]', st), lineEl = $('[data-bh-line]', st), row = $('.bh__tabs', st);
    // phones hide the logo row: prev/next buttons, a counter and one progress bar run the stage instead
    var countEl = $('[data-bh-count]', st), bar = $('.bh__prog i', st), prevB = $('[data-bh-prev]', st), nextB = $('[data-bh-next]', st);
    function restartBar() { if (!bar) return; bar.classList.remove('on'); void bar.offsetWidth; bar.classList.add('on'); }
    if (frames.length < 2 || frames.length !== tabs.length) return;
    var cur = Math.max(0, frames.findIndex(function (f) { return f.classList.contains('on'); })), why = { hover: false, focus: false, off: false };
    function paused() { hero.classList.toggle('is-paused', why.hover || why.focus || why.off); }
    function keepTabInView(t) {
      if (!row || row.scrollWidth <= row.clientWidth + 2 || why.off) return;
      var li = t.parentNode, x = li.offsetLeft - row.offsetLeft - 8;
      if (x < row.scrollLeft || li.offsetLeft - row.offsetLeft + li.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left: Math.max(0, x), behavior: RM ? 'auto' : 'smooth' });
    }
    function go(i) {
      if (i === cur || !frames[i]) return;
      var prev = frames[cur], next = frames[i];
      frames.forEach(function (f) { if (f !== prev) f.classList.remove('was'); });
      prev.classList.remove('on', 'go'); prev.classList.add('was');
      next.classList.remove('go', 'was'); void next.offsetWidth; next.classList.add('on'); if (!RM) next.classList.add('go');
      tabs[cur].classList.remove('on'); void tabs[i].offsetWidth; tabs[i].classList.add('on');
      if (nameEl) nameEl.textContent = tabs[i].getAttribute('data-name') || '';
      if (lineEl) lineEl.textContent = tabs[i].getAttribute('data-line') || '';
      if (countEl) countEl.textContent = (i + 1) + ' / ' + frames.length;
      cur = i;
      restartBar();
      keepTabInView(tabs[i]);
      if (RM) prev.classList.remove('was');
    }
    frames.forEach(function (f) {
      f.addEventListener('animationend', function (e) {
        if (e.target !== f || e.animationName !== 'ms-crw') return;
        f.classList.remove('go');
        frames.forEach(function (o) { if (o !== f) o.classList.remove('was'); });
      });
    });
    tabs.forEach(function (t, i) {
      t.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') go(i); });
      t.addEventListener('focus', function () { go(i); });
      // the progress bar under the active logo runs the clock: when it fills, the next brand comes up
      var bar = $('i', t);
      // reduced motion: no clock, no auto-advance (the CSS also stops the bars); the brands change only when asked
      if (bar && !RM) bar.addEventListener('animationend', function (e) { if (e.animationName === 'ms-prog' && t.classList.contains('on')) go((i + 1) % frames.length); });
    });
    if (bar && !RM) bar.addEventListener('animationend', function (e) { if (e.animationName === 'ms-prog') go((cur + 1) % frames.length); });
    if (prevB) prevB.addEventListener('click', function () { go((cur + frames.length - 1) % frames.length); });
    if (nextB) nextB.addEventListener('click', function () { go((cur + 1) % frames.length); });
    restartBar();
    st.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') { why.hover = true; paused(); } });
    st.addEventListener('pointerleave', function () { why.hover = false; paused(); });
    st.addEventListener('focusin', function () { why.focus = true; paused(); });
    st.addEventListener('focusout', function () { setTimeout(function () { why.focus = st.contains(d.activeElement); paused(); }, 0); });
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { why.off = !es[0].isIntersecting; paused(); }).observe(st);
  }

  /* ---------- phone snap rows: buttons, a counter, the next item peeking ---------- */
  function initSnap() {
    $$('[data-ms-snap]').forEach(function (box) {
      var track = $('.ms-snap__t', box); if (!track) return;
      var items = Array.prototype.slice.call(track.children), prev = $('[data-ms-prev]', box), next = $('[data-ms-next]', box), count = $('[data-ms-count]', box);
      if (!items.length) return;
      function at() {
        var x = track.scrollLeft, base = items[0].offsetLeft, best = 0, bd = Infinity;
        items.forEach(function (it, k) { var dd = Math.abs(it.offsetLeft - base - x); if (dd < bd) { bd = dd; best = k; } });
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = items.length - 1;
        return best;
      }
      function upd() {
        var k = at();
        if (count) count.textContent = (k + 1) + ' / ' + items.length;
        if (prev) prev.disabled = k === 0;
        if (next) next.disabled = k === items.length - 1;
      }
      function to(k) { k = Math.max(0, Math.min(items.length - 1, k)); track.scrollTo({ left: items[k].offsetLeft - items[0].offsetLeft, behavior: RM ? 'auto' : 'smooth' }); }
      if (prev) prev.addEventListener('click', function () { to(at() - 1); });
      if (next) next.addEventListener('click', function () { to(at() + 1); });
      var t = false;
      track.addEventListener('scroll', function () { if (!t) { t = true; raf(function () { t = false; upd(); }); } }, { passive: true });
      w.addEventListener('resize', upd);
      upd();
    });
  }

  /* ---------- blog listings: two cards left over share the last row, one left over runs wide ---------- */
  function initGrid() {
    $$('[data-ms-grid]').forEach(function (g) {
      function upd() {
        var all = $$('.card', g), vis = all.filter(function (c) { return !c.hidden; }), n = vis.length;
        all.forEach(function (c) { c.removeAttribute('data-r3'); c.removeAttribute('data-r2'); c.removeAttribute('data-lead'); });
        if (!n) return;
        vis[0].setAttribute('data-lead', '');
        if (n % 3 === 2) { vis[n - 1].setAttribute('data-r3', 'h'); vis[n - 2].setAttribute('data-r3', 'h'); }
        if (n % 3 === 1) vis[n - 1].setAttribute('data-r3', 'w');
        if (n % 2 === 1) vis[n - 1].setAttribute('data-r2', 'w');
      }
      upd();
      if ('MutationObserver' in w) new MutationObserver(upd).observe(g, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    });
  }

  /* ---------- light counter-parallax (Our Story photo mosaic) ---------- */
  function initPar() {
    if (RM) return;
    var els = $$('[data-ms-par]'); if (!els.length) return;
    function f() {
      var vh = w.innerHeight;
      els.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var c = r.top + r.height / 2 - vh / 2;
        el.style.setProperty('--py', (c * +el.getAttribute('data-ms-par')).toFixed(1) + 'px');
      });
    }
    onScroll(f); f();
  }

  /* ---------- privacy policy: the jump index folds away on phones and marks the section being read ---------- */
  function initIndex() {
    var box = $('[data-pp-idx]'); if (!box) return;
    var mq = w.matchMedia('(max-width:56.1875rem)');
    if (mq.matches) box.removeAttribute('open');
    mq.addEventListener && mq.addEventListener('change', function () { if (!mq.matches) box.setAttribute('open', ''); });
    var links = $('a[href^="#pp-"]', box), secs = links.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    $('a', box).forEach(function (a) { a.addEventListener('click', function () { if (mq.matches) box.removeAttribute('open'); }); });
    var on = -1;
    function f() {
      var y = w.innerHeight * 0.32, k = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < y) k = i; });
      if (k === on) return;
      if (on >= 0) links[on].removeAttribute('aria-current');
      if (k >= 0) links[k].setAttribute('aria-current', 'true');
      on = k;
    }
    onScroll(f); f();
  }

  run('reveal', initReveal);
  run('index', initIndex);
  run('tilt', initTilt);
  run('stage', initStage);
  run('snap', initSnap);
  run('grid', initGrid);
  run('parallax', initPar);
})();

;
/* nf-quiz.js · "Myth or fact?" cards on Learn ([data-mf], markup in src/templates/quiz.mjs).
   Each card's answer is in the HTML; here it is hidden (inert, aria-hidden) until the reader taps Myth or Fact. Then
   the card flips (CSS rotateY; with reduced motion the faces swap at once), the back says Correct or Not quite, focus
   moves to the back, and the score line fills ("You got 3 of 8"). Try again turns every card back. State lives in
   memory only: nothing is stored. Failures are contained; without this script every answer shows under its card. */
(function () {
  'use strict';
  var d = document, w = window;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  function hide(el, on) { if (!el) return; if (on) { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); } else { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); } }
  function init(sec) {
    var cards = $$('[data-mf-card]', sec), segs = $$('.mf__m li', sec);
    var got = $('[data-mf-got]', sec), left = $('[data-mf-left]', sec), reset = $('[data-mf-reset]', sec), row = $('[data-mf-row]', sec);
    var n = cards.length;
    function score() {
      var ok = 0, done = 0;
      cards.forEach(function (c, i) {
        var s = c.getAttribute('data-mf-got');
        if (s) { done++; if (s === 'ok') ok++; }
        if (segs[i]) segs[i].className = s || '';
      });
      if (got) got.textContent = ok;
      if (left) left.textContent = done === n ? 'All answered' : (n - done) + ' to go';
    }
    function setCard(c, on) {
      var f = $('[data-mf-front]', c), b = $('[data-mf-back]', c);
      hide(f, on); hide(b, !on);
      if (!on) {
        c.classList.remove('is-on', 'is-ok', 'is-no');
        c.removeAttribute('data-mf-got');
        var r = $('[data-mf-res]', c); if (r) r.textContent = '';
      }
    }
    cards.forEach(function (c) {
      setCard(c, false);
      $$('[data-mf-pick]', c).forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (c.getAttribute('data-mf-got')) return;
          var ok = btn.getAttribute('data-mf-pick') === c.getAttribute('data-mf-a');
          c.setAttribute('data-mf-got', ok ? 'ok' : 'no');
          c.classList.add('is-on', ok ? 'is-ok' : 'is-no');
          var r = $('[data-mf-res]', c); if (r) r.textContent = ok ? 'Correct' : 'Not quite';
          var f = $('[data-mf-front]', c), b = $('[data-mf-back]', c);
          hide(f, true); hide(b, false);
          setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }, RM ? 0 : 450);
          score();
        });
      });
    });
    if (reset) reset.addEventListener('click', function () {
      cards.forEach(function (c) { setCard(c, false); });
      score();
      if (row) row.scrollLeft = 0;
      var first = $('[data-mf-pick]', cards[0]);
      if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }, RM ? 0 : 450);
    });
    score();
  }
  function boot() { $$('[data-mf]').forEach(function (sec) { try { init(sec); } catch (e) { if (w.console) console.warn('nf-quiz.js', e); } }); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})();

;
/* nf-time.js · home page interactions (revision 3, owner: "Farmacy-level interactivity").
   (Owner, 2026-12-10: the map is the previous flat map again; the 3D plane, beams, sky and map drag were removed, so
   the scrubber below now only sets each store tile's status and the open count.)
   1. Find Us day/night scrubber: drag the sun (a range input) or drag across the map; the sky blends from day through
      dusk to night, and each store's star lights or dims by that store's own hours for the chosen weekday (the hours
      are rendered from STORES into data-nt-h; nothing is invented). Default: the stores' current local time (Eastern).
   2. Creed scroll moment: the three creed lines light up one by one as the band scrolls through (opacity/transform
      only, via one custom property). The photo's scroll-linked scale is nf.js's existing light parallax.
   Both guard on their elements and do nothing without them. Reduced motion: no blend easing (the sky snaps to day,
   dusk or night), no pin pulse, and the creed stays static and fully lit. */
(function () {
  'use strict';
  var d = document, w = window;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = w.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  var DAYN = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };

  function nyNow() {
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { day: DAYS[DAYS.indexOf(o.weekday.slice(0, 3).toLowerCase())] || 'mon', min: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (e) { var n = new Date(); return { day: DAYS[n.getDay()], min: n.getHours() * 60 + n.getMinutes() }; }
  }
  /** 840 -> "2:00 PM" */
  function clock(m) { var h = Math.floor(m / 60) % 24, mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; }
  /** 480 -> "8am", 1380 -> "11pm" (the site's own short form) */
  function short(m) { var h = Math.floor(m / 60) % 24, mm = m % 60, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ap; }
  var smooth = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  /** daylight 0..1: sunrise 5:30 to 8:00, sunset 16:30 to 19:30 (a visual sky, not a store fact) */
  function sun(m) { return m < 720 ? smooth((m - 330) / 150) : smooth((1170 - m) / 180); }
  function mix(a, b, t) { return 'rgba(' + [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); }).join(',') + ',' + (a[3] + (b[3] - a[3]) * t).toFixed(3) + ')'; }
  // brand tokens as rgba: night state fills on navy, day state fills in field green light
  var C = {
    hasN: [161, 211, 62, 0.14], hasD: [90, 120, 31, 0.92],
    stN: [255, 255, 255, 0.05], stD: [90, 120, 31, 0.42],
    skN: [161, 211, 62, 0.6], skD: [19, 43, 69, 0.55],
    ekN: [92, 110, 129, 0.6], ekD: [19, 43, 69, 0.35],
    xN: [1, 28, 46, 0.95], xD: [58, 78, 20, 0.95], x2N: [1, 20, 34, 1], x2D: [40, 56, 14, 1]
  };

  function initTime() {
    var box = $('[data-nt]'), map = $('.h-find .map');
    if (!box || !map) return;
    var range = $('[data-nt-range]', box);
    var sec = box.closest('.h-find');
    var items = $$('[data-stl] li[data-nt-h]', sec).map(function (li) {
      var h = null; try { h = JSON.parse(li.getAttribute('data-nt-h')); } catch (e) {}
      var a = $('.fs__n a', li), id = li.getAttribute('data-store');
      return { id: id, li: li, chip: $('[data-fs-chip]', li), name: a ? a.firstChild.textContent : id, hours: h, pin: $('[data-pin="' + id + '"]', map) };
    }).filter(function (x) { return x.hours && x.chip; });
    if (!range || !items.length) return;
    var dayBtns = $$('[data-nt-day]', box);
    var now = nyNow(), day = now.day, liveT = 0;
    box.hidden = false;
    sec.classList.add('h-find--nt');
    items.forEach(function (it) {
      if (!it.pin) return;
      it.label = it.pin.getAttribute('aria-label') || it.name;
    });

    function state(h, m) {
      var t = h[day], nd = DAYS[(DAYS.indexOf(day) + 1) % 7], nx = h[nd];
      if (t && m >= t[0] && m < t[1]) return { open: true, txt: 'Open · till ' + short(t[1]) };
      if (t && m < t[0]) return { open: false, txt: 'Opens ' + short(t[0]) };
      return { open: false, txt: nx ? 'Opens ' + short(nx[0]) + ' ' + DAYN[nd].slice(0, 3) : 'Closed' };
    }
    function paint() {
      var m = +range.value, s = sun(m);
      box.classList.toggle('nt--day', s >= 0.5);
      var open = [], at = clock(m);
      items.forEach(function (it) {
        var st = state(it.hours, m);
        if (st.open) open.push(it.name);
        it.li.classList.toggle('nt-open', st.open);
        it.chip.textContent = st.txt;
        it.chip.setAttribute('data-open', st.open ? '1' : '0');
        if (it.pin) {
          it.pin.classList.toggle('nt-open', st.open);
          it.pin.classList.toggle('nt-shut', !st.open);
          it.pin.setAttribute('aria-label', it.label + ': ' + (st.open ? 'open' : 'closed') + ' at ' + at + ' on ' + DAYN[day]);
        }
      });
      $('[data-nt-time]', box).textContent = at;
      $('[data-nt-dname]', box).textContent = DAYN[day];
      $('[data-nt-count]', box).textContent = open.length + ' of ' + items.length;
      $('[data-nt-at]', box).textContent = at;
      box.setAttribute('data-open', open.length);
      range.setAttribute('aria-valuetext', at + ', ' + DAYN[day] + ', ' + open.length + ' of ' + items.length + ' stores open');
      range.style.setProperty('--p', (m / 1439 * 100).toFixed(2) + '%');
      dayBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-nt-day') === day ? 'true' : 'false'); });
      clearTimeout(liveT);
      liveT = setTimeout(function () { $('[data-nt-live]', box).textContent = open.length + ' of ' + items.length + ' stores open at ' + at + ' on ' + DAYN[day] + (open.length ? ': ' + open.join(', ') : ''); }, 450);
    }
    var queued = false;
    function schedule() { if (queued) return; queued = true; raf(function () { queued = false; paint(); }); }
    range.value = String(now.min);
    range.addEventListener('input', schedule);
    // arrows step 15 minutes, Shift or Page keys an hour (the native step is 1 minute so "now" is exact)
    range.addEventListener('keydown', function (e) {
      var k = e.key, v = +range.value, step = e.shiftKey ? 60 : 15;
      if (k === 'ArrowRight' || k === 'ArrowUp') v = Math.min(1439, (Math.floor(v / step) + 1) * step);
      else if (k === 'ArrowLeft' || k === 'ArrowDown') v = Math.max(0, (Math.ceil(v / step) - 1) * step);
      else if (k === 'PageUp') v = Math.min(1439, v + 60);
      else if (k === 'PageDown') v = Math.max(0, v - 60);
      else return;
      e.preventDefault(); range.value = String(v); paint();
    });
    dayBtns.forEach(function (b) {
      b.addEventListener('click', function () { day = b.getAttribute('data-nt-day'); paint(); });
    });
    $('[data-nt-reset]', box).addEventListener('click', function () { now = nyNow(); day = now.day; range.value = String(now.min); paint(); });

    // tile focus lights its pin (site.js already pairs hover and pin clicks)
    var pins = $$('[data-pin]', map);
    function hl(id) { pins.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-pin') === id); }); items.forEach(function (it) { it.li.classList.toggle('on', it.id === id); }); }
    items.forEach(function (it) { it.li.addEventListener('focusin', function () { hl(it.id); }); });
    // "Your store": the store chosen on this device (localStorage nf:store, the key nf.js and site.js share)
    function mine() {
      var id = null; try { id = localStorage.getItem('nf:store'); } catch (e) {}
      items.forEach(function (it) { var on = it.id === id, b = $('[data-fs-mine]', it.li); it.li.classList.toggle('mine', on); if (b) b.hidden = !on; });
    }
    mine();
    d.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-choose]')) setTimeout(mine, 60); });
    w.addEventListener('storage', mine);
    paint();
  }

  function initCreed() {
    var cr = $('.cr'), stage = $('.cr__stage');
    if (!cr || !stage || RM) return;
    cr.classList.add('cr--sl');
    var tick = false;
    function f() {
      tick = false;
      var r = stage.getBoundingClientRect(), vh = w.innerHeight || 1;
      if (r.bottom < -vh || r.top > vh * 2) return;
      // 0 as the stage enters at the bottom, 1 when its top reaches the top of the screen; lines light at .3 to .75
      cr.style.setProperty('--crp', Math.max(0, Math.min(1.2, (vh - r.top) / vh)).toFixed(3));
    }
    w.addEventListener('scroll', function () { if (!tick) { tick = true; raf(f); } }, { passive: true });
    w.addEventListener('resize', f);
    f();
  }

  function run(name, fn) { try { fn(); } catch (e) { if (w.console) console.warn('nf-time.js ' + name, e); } }
  /* owner (2026-12-10): on phones the hero's glowing starburst sits centred in the empty sky between the header and the
     tagline plate, as a focal point. The space depends on the phone's height, so measure it: the star takes up to 70% of
     the gap (at most 150px) and stays hidden when the gap is under 80px, so it never touches the header or the words. */
  function initStar() {
    var hero = $('.h-hero'), star = $('.h-hero__star'), plate = $('.h-hero__plate'), hdr = $('header');
    if (!hero || !star || !plate) return;
    var mq = w.matchMedia('(max-width: 37.4375rem)');
    function place() {
      if (!mq.matches) { star.classList.remove('h-hero__star--ph'); star.style.removeProperty('--st-y'); star.style.removeProperty('--st-s'); return; }
      var hb = hero.getBoundingClientRect(), top = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom - hb.top) : 64;
      var gap = plate.getBoundingClientRect().top - hb.top - top;
      var size = Math.min(150, Math.round(gap * 0.7));
      star.classList.toggle('h-hero__star--ph', size >= 56 && gap >= 80);
      star.style.setProperty('--st-y', Math.round(top + gap / 2) + 'px');
      star.style.setProperty('--st-s', size + 'px');
    }
    place();
    w.addEventListener('resize', place);
    w.addEventListener('load', place);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(place);
  }

  run('time', initTime);
  run('star', initStar);
  run('creed', initCreed);
})();

;
/* nf-visit-x.js: store, nearby and pharmacy pages (revision 3, "too wordy"). The compact visit panel (today's hours,
   full week behind a toggle), discount tiles and the savings calculator, "Read more" folds and place cards. Every fold
   is switched on here (is-js / is-clamp), so without this script all copy simply shows. */
(function () {
  'use strict';
  var d = document, w = window;
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function run(n, fn) { try { fn(); } catch (e) { if (w.console) console.warn('nf-visit-x ' + n, e); } }
  function flip(btn, open, lab, a, b) { btn.setAttribute('aria-expanded', open ? 'true' : 'false'); if (lab) lab.textContent = open ? b : a; }

  /* ---- visit panel: today's row, full week behind a toggle */
  function initHours() {
    $$('[data-stxv]').forEach(function (box) {
      var tbl = box.querySelector('[data-hours-for]'), btn = box.querySelector('[data-stxv-week]');
      if (!tbl || !btn) return;
      var days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], day;
      try { day = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'America/New_York' }).format(new Date()).slice(0, 3).toLowerCase(); } catch (e) { day = days[new Date().getDay()]; }
      var row = tbl.querySelector('tr[data-day="' + day + '"]');
      var t = box.querySelector('[data-stxv-today]'), v = box.querySelector('[data-stxv-today-v]');
      if (row && t && v) { row.classList.add('is-today'); v.textContent = row.querySelector('td').textContent; t.hidden = false; }
      box.classList.add('is-js'); btn.hidden = false;
      var lab = btn.querySelector('[data-stxv-wl]');
      btn.addEventListener('click', function () { var o = !box.classList.contains('is-open'); box.classList.toggle('is-open', o); flip(btn, o, lab, 'Full week hours', 'Hide week hours'); });
    });
  }

  /* ---- discount tiles: tap (or hover, CSS) shows the conditions */
  function initTiles() {
    $$('.stc-tiles').forEach(function (ul) {
      ul.classList.add('is-js');
      $$('[data-stc-tile]', ul).forEach(function (b) {
        var li = b.parentNode, c = li.querySelector('.stc-t__c');
        function set(o) { li.classList.toggle('is-open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }
        b.addEventListener('click', function () { set(!li.classList.contains('is-open')); });
        if (c) c.addEventListener('click', function (e) { if (!e.target.closest('a')) { set(false); b.focus(); } });
        li.addEventListener('keydown', function (e) { if (e.key === 'Escape' && li.classList.contains('is-open')) { set(false); b.focus(); } });
      });
    });
  }

  /* ---- savings calculator: only the percentages printed on the page (data-pct, read from the copy at build) */
  function initCalc() {
    $$('[data-stc-calc]').forEach(function (box) {
      var chips = $$('[data-stc-g]', box), r = box.querySelector('[data-stc-amt]');
      var o = box.querySelector('[data-stc-amt-o]'), sv = box.querySelector('[data-stc-save]'), pay = box.querySelector('[data-stc-pay]');
      var pc = box.querySelector('[data-stc-pct]'), ex = box.querySelector('[data-stc-ex]');
      if (!chips.length || !r) return;
      var cur = chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })[0] || chips[0];
      function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2); }
      function paint() {
        var amt = +r.value, p = +cur.getAttribute('data-pct'), s = amt * p / 100, x = cur.getAttribute('data-ex');
        if (o) o.textContent = '$' + amt; if (sv) sv.textContent = money(s); if (pay) pay.textContent = money(amt - s); if (pc) pc.textContent = p + '%';
        if (ex) { ex.textContent = x || ''; ex.hidden = !x; }
      }
      chips.forEach(function (c) { c.addEventListener('click', function () { cur = c; chips.forEach(function (k) { k.setAttribute('aria-pressed', k === c ? 'true' : 'false'); }); paint(); }); });
      r.addEventListener('input', paint); paint();
    });
  }

  /* ---- read more: fold only when the rest is taller than the fold */
  function initMore() {
    $$('[data-vxr]').forEach(function (box) {
      var c = box.querySelector('.vxr__c'), b = box.querySelector('.vxr__b'); if (!c || !b) return;
      box.classList.add('is-clamp');
      if (c.scrollHeight <= c.clientHeight + 24) { box.classList.remove('is-clamp'); return; }
      b.hidden = false;
      var lab = b.querySelector('[data-vxr-l]');
      b.addEventListener('click', function () {
        var o = !box.classList.contains('is-open'); box.classList.toggle('is-open', o); flip(b, o, lab, 'Read more', 'Show less');
        if (!o) { var y = box.getBoundingClientRect().top; if (y < 80) w.scrollBy(0, y - 120); }
      });
    });
  }

  /* ---- place cards: two lines each, "More" for the whole entry, "Show all" past six */
  function initPlaces() {
    $$('[data-vxp]').forEach(function (box) {
      box.classList.add('is-js');
      $$('[data-vxp-m]', box).forEach(function (b) {
        var li = b.closest('.vxp__c'), p = li.querySelector('.vxp__d p');
        if (p && p.scrollHeight <= p.clientHeight + 2) return;
        b.hidden = false;
        var lab = b.querySelector('[data-vxp-l]');
        b.addEventListener('click', function () { var o = !li.classList.contains('is-open'); li.classList.toggle('is-open', o); flip(b, o, lab, 'More', 'Less'); });
      });
      var all = box.querySelector('[data-vxp-all]');
      if (all) {
        all.hidden = false;
        var al = all.querySelector('[data-vxp-al]'), a0 = al ? al.textContent : '';
        all.addEventListener('click', function () { var o = !box.classList.contains('is-all'); box.classList.toggle('is-all', o); flip(all, o, al, a0, 'Show fewer'); });
      }
    });
  }

  function init() { run('hours', initHours); run('tiles', initTiles); run('calc', initCalc); run('more', initMore); run('places', initPlaces); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();

;
/* nf-visit.js · Visit Us motion and interactions (revision 3). Appended after nf.js by the build; no dependencies.
   Crop-row image wipes ([data-vw]) and staggered rises ([data-vup]), card tilt with a sheen ([data-vtilt], fine pointers
   only), the locator's night map (pointer tilt, the state you are reading lights up, wide cards follow the filters),
   snap rows with arrows and progress ([data-vrow]), the first visit rail (photo, numeral and bar follow the step you
   read) and FAQ answers that ease open. Hidden states are keyed on html.nfv, which is only set here, and every module
   fails open: an error shows everything and leaves the page as plain HTML. */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var IO = 'IntersectionObserver' in w;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var raf = w.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  function showAll() {
    html.classList.remove('nfv');
    $$('[data-vw],[data-vup]').forEach(function (el) { el.classList.add('in', 'done'); });
  }
  function run(name, fn) { try { fn(); } catch (e) { showAll(); if (w.console) console.warn('nf-visit.js ' + name, e); } }
  if (!RM && IO && html.classList.contains('nfm')) html.classList.add('nfv');

  /* ---------- reveals: crop-row wipes and rises, with a settle sweep so nothing on screen stays hidden ---------- */
  function initReveal() {
    var ups = $$('[data-vup]');
    ups.forEach(function (el) {
      el.classList.add('vup');
      if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', Math.min(Array.prototype.indexOf.call(el.parentNode.children, el), 7));
    });
    var els = $$('[data-vw]').concat(ups);
    if (!html.classList.contains('nfv')) { els.forEach(function (el) { el.classList.add('in', 'done'); }); return; }
    function show(el) {
      if (el.classList.contains('in')) return;
      el.classList.add('in');
      if (el.hasAttribute('data-vw')) {
        var i = parseFloat(el.style.getPropertyValue('--i') || getComputedStyle(el).getPropertyValue('--i')) || 0;
        setTimeout(function () { el.classList.add('done'); }, 1250 + i * 90);
      }
    }
    var io = new IntersectionObserver(function (es) {
      // shown on entry, or as soon as it is found already scrolled past (fast scrolls and jumps skip frames)
      es.forEach(function (e) { if (e.isIntersecting || (e.boundingClientRect.bottom < 0 && e.boundingClientRect.width)) { io.unobserve(e.target); show(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
    var t = null;
    function sweep() {
      var vh = w.innerHeight;
      els.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var r = el.getBoundingClientRect();
        if (r.width && r.top < vh) { io.unobserve(el); show(el); }   // on screen or already above it
      });
    }
    w.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(sweep, 160); }, { passive: true });
    w.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(sweep, 160); });
    w.addEventListener('hashchange', function () { setTimeout(sweep, 400); });
    w.addEventListener('beforeprint', showAll);
    setTimeout(sweep, 1200);
  }

  /* ---------- tilt and sheen: 5deg at most, fine pointers only ---------- */
  function initTilt() {
    if (RM || !FINE) return;
    $$('[data-vtilt]').forEach(function (el) {
      var big = el.classList.contains('vx-route') ? 0.55 : 1, pend = false, ev = null;
      function f() {
        pend = false;
        var r = el.getBoundingClientRect(); if (!r.width) return;
        var x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
        el.style.setProperty('--ry', ((x - 0.5) * 10 * big).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - y) * 8 * big).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      }
      el.addEventListener('pointerenter', function () { el.style.setProperty('--go', '1'); });
      el.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return; ev = e; if (!pend) { pend = true; raf(f); } });
      el.addEventListener('pointerleave', function () {
        ['--rx', '--ry'].forEach(function (p) { el.style.setProperty(p, '0deg'); });
        el.style.setProperty('--go', '0');
      });
    });
  }

  /* ---------- locator: the night map ---------- */
  function initMap() {
    var map = $('.lcx [data-vmap]'); if (!map) return;
    var pins = $$('.vmap__pin', map), list = $('[data-lc-list]');
    function focusState(st) {
      if (st) map.setAttribute('data-focus', st); else map.removeAttribute('data-focus');
      pins.forEach(function (p) { p.classList.toggle('is-f', !!st && p.getAttribute('data-st') === st); });
    }
    // the state group you are reading lights up on the map (only where the map stays in view beside the list)
    var wide = w.matchMedia('(min-width: 900px)');
    if (IO && list) {
      var seen = {};
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { seen[e.target.getAttribute('data-lst')] = e.isIntersecting ? e.target : null; });
        if (!wide.matches) { focusState(''); return; }
        var best = null, top = 1e9;
        Object.keys(seen).forEach(function (k) { var g = seen[k]; if (!g || g.hidden) return; var r = g.getBoundingClientRect(); if (Math.abs(r.top) < top) { top = Math.abs(r.top); best = k; } });
        focusState(best);
      }, { rootMargin: '-40% 0px -40% 0px' });
      $$('[data-lst]', list).forEach(function (g) { io.observe(g); });
    }
    // hovering or focusing a state tab previews that state
    $$('[data-lc-state]').forEach(function (b) {
      var st = (b.getAttribute('data-lc-state') || '').toLowerCase();
      function on() { if (st) map.setAttribute('data-hl', st); }
      function off() { map.removeAttribute('data-hl'); }
      b.addEventListener('pointerenter', on); b.addEventListener('pointerleave', off);
      b.addEventListener('focus', on); b.addEventListener('blur', off);
    });
    // a gentle tilt towards the pointer
    if (!RM && FINE) {
      var box = map.parentNode, pend = false, ev = null;
      box.addEventListener('pointermove', function (e) {
        ev = e; if (pend) return; pend = true;
        raf(function () {
          pend = false;
          var r = map.getBoundingClientRect(); if (!r.width) return;
          var x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
          map.style.setProperty('--my', (Math.max(-0.5, Math.min(0.5, x)) * 9).toFixed(2) + 'deg');
          map.style.setProperty('--mx', (5 - Math.max(-0.5, Math.min(0.5, y)) * 8).toFixed(2) + 'deg');
        });
      });
      box.addEventListener('pointerleave', function () { map.style.removeProperty('--mx'); map.style.removeProperty('--my'); });
    }
  }

  /* ---------- locator: an odd number of visible cards gives the first one the full row, after every filter or sort ---------- */
  function initWide() {
    var list = $('.lcx [data-lc-list]'); if (!list) return;
    var busy = false;
    function fit() {
      busy = false;
      $$('.lcx-cards', list).forEach(function (g) {
        var vis = $$('.sc', g).filter(function (c) { return !c.hidden; });
        $$('.sc', g).forEach(function (c) { c.classList.remove('vc--wide'); });
        if (vis.length % 2) vis[0].classList.add('vc--wide');
      });
    }
    fit();
    if (!('MutationObserver' in w)) return;
    new MutationObserver(function () { if (!busy) { busy = true; raf(fit); } })
      .observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  /* ---------- snap rows: arrows, a progress bar, and a tab stop only while the row actually scrolls ---------- */
  function initRows() {
    $$('[data-vrow]').forEach(function (row) {
      var s = $('[data-vrow-s]', row), prev = $('[data-vrow-prev]', row), next = $('[data-vrow-next]', row), bar = $('[data-vrow-bar]', row);
      if (!s) return;
      var pend = false;
      function upd() {
        pend = false;
        var max = s.scrollWidth - s.clientWidth, scrolls = max > 2;
        if (scrolls) s.setAttribute('tabindex', '0'); else s.removeAttribute('tabindex');
        if (prev) prev.disabled = !scrolls || s.scrollLeft <= 2;
        if (next) next.disabled = !scrolls || s.scrollLeft >= max - 2;
        if (bar && s.scrollWidth) {
          var wv = s.clientWidth / s.scrollWidth;
          bar.parentNode.style.setProperty('--w', (wv * 100).toFixed(2) + '%');
          bar.parentNode.style.setProperty('--l', (max > 0 ? (s.scrollLeft / max) * (1 - wv) * 100 : 0).toFixed(2) + '%');
        }
      }
      function step(dir) {
        var first = s.firstElementChild, gap = parseFloat(getComputedStyle(s).columnGap) || 16;
        var by = first ? first.getBoundingClientRect().width + gap : s.clientWidth * 0.8;
        s.scrollBy({ left: dir * by, behavior: RM ? 'auto' : 'smooth' });
      }
      if (prev) prev.addEventListener('click', function () { step(-1); });
      if (next) next.addEventListener('click', function () { step(1); });
      s.addEventListener('scroll', function () { if (!pend) { pend = true; raf(upd); } }, { passive: true });
      w.addEventListener('resize', function () { if (!pend) { pend = true; raf(upd); } });
      upd();
    });
  }

  /* ---------- first visit: the rail follows the step you are reading ---------- */
  function initFirstVisit() {
    var rail = $('[data-fv-rail]'), steps = $$('[data-fv]'); if (!rail || !steps.length || !IO) return;
    var phs = $$('[data-fv-ph]', rail), cur = 0;
    var nav = $('[data-fv-nav] ol'), links = $$('[data-fv-link]');
    // the step nav marks the step you are reading and keeps it in view inside its own row (never scrolls the page)
    function mark(k) {
      links.forEach(function (a, i) { a.classList.toggle('on', i === k); if (i === k) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
      var a = links[k]; if (!nav || !a || nav.scrollWidth <= nav.clientWidth + 2) return;
      var l = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
      if (nav.scrollTo) nav.scrollTo({ left: Math.max(0, l), behavior: RM ? 'auto' : 'smooth' }); else nav.scrollLeft = l;
    }
    // the wipe's stripes come off as soon as it ends, so no seams stay on the photo
    phs.forEach(function (p) { p.addEventListener('animationend', function () { p.classList.remove('wipe'); }); });
    function go(k) {
      if (k === cur) return;
      steps.forEach(function (s, i) { s.classList.toggle('on', i === k); });
      phs.forEach(function (p, i) { p.classList.remove('was', 'wipe'); if (i === cur) p.classList.add('was'); p.classList.toggle('on', i === k); });
      var p = phs[k];
      if (p && !RM) { void p.offsetWidth; p.classList.add('wipe'); }
      rail.style.setProperty('--s', k);
      mark(k);
      cur = k;
    }
    steps[0].classList.add('on'); mark(0);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) go(steps.indexOf(e.target)); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    steps.forEach(function (s) { io.observe(s); });
  }

  /* ---------- FAQ answers ease open and shut (never animated while the <details> is closed) ---------- */
  function initFaq() {
    if (RM) return;
    $$('.vx-faq details').forEach(function (dt) {
      var sum = $('summary', dt), a = $('.faq__a', dt);
      if (!sum || !a || !a.animate) return;
      var anim = null, closing = false;
      function shut() { return sum.offsetHeight + (dt.offsetHeight - dt.clientHeight); }
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        var from = dt.offsetHeight, opening = closing || !dt.open;
        if (anim) { anim.cancel(); anim = null; }
        closing = false;
        if (opening) {
          dt.open = true;
          anim = dt.animate([{ height: from + 'px' }, { height: dt.offsetHeight + 'px' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
          a.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
          anim.onfinish = function () { anim = null; };
        } else {
          closing = true;
          anim = dt.animate([{ height: from + 'px' }, { height: shut() + 'px' }], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)' });
          anim.onfinish = function () { dt.open = false; anim = null; closing = false; };
        }
      });
    });
  }

  /* ---------- store status on one line: "Closed · opens 10am", without "tomorrow" (Visit pages only) ---------- */
  function initStatus() {
    if (!d.body || !d.body.classList.contains('visit')) return;
    var els = $$('main [data-open-for]'); if (!els.length) return;
    function trim(el) { var t = el.textContent, s = t.replace(/\s+tomorrow\s*$/i, ''); if (s !== t) el.textContent = s; }
    els.forEach(trim);
    if (!('MutationObserver' in w)) return;
    // site.js repaints every status each minute; trim each repaint (writing the same text again changes nothing)
    var mo = new MutationObserver(function (ms) { ms.forEach(function (m) { var el = m.target.nodeType === 1 ? m.target : m.target.parentNode; if (el && el.closest) { el = el.closest('[data-open-for]'); if (el) trim(el); } }); });
    els.forEach(function (el) { mo.observe(el, { childList: true, characterData: true, subtree: true }); });
  }

  run('reveal', initReveal);
  run('tilt', initTilt);
  run('map', initMap);
  run('wide', initWide);
  run('rows', initRows);
  run('first-visit', initFirstVisit);
  run('faq', initFaq);
  run('status', initStatus);
})();
