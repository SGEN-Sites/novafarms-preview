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
    var dl = $('[data-qb-dirs-l]', qb), deL = $('[data-qb-deals-l]', qb);
    if (s) {
      dirs.href = s.dirs; dirs.target = '_blank'; dirs.rel = 'noopener'; dl.textContent = 'Directions';
      call.href = 'tel:' + s.tel; call.setAttribute('aria-label', 'Call Nova Farms ' + s.name + ' at ' + s.phone);
      deals.href = url(s.page) + '#deals'; deL.textContent = 'Deals'; badge(deals, s.deals.length);
    } else {
      dirs.href = QB0.dirs; dirs.removeAttribute('target'); dl.textContent = 'Find a store';
      call.href = QB0.call; call.removeAttribute('aria-label');
      deals.href = QB0.deals; deL.textContent = 'Rewards'; badge(deals, 0);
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
  function sync() { var s = cur(); syncQb(s); syncMx(s); syncMine(s); syncDealTabs(s); }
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
  var RX = '.pc__i,.sc__i,.ln-feat__i,.vh-st__i,.lx-shero__fi,.route__pic';
  var AP = '.ab-puff__pic,.bx__mood,.ar-cover__f';
  var UP = '.lx-tk>li,.br-strip>li,.sh-stores>li,.cs-rows>li,.st-near__l>li,.lx-objs>li,.st-cats li,.sm-grp,.fv-step,.st-notes>li,.lx-st__t>li';
  var WATCH = '.fx-hz,.rx,.ap,.up,.dl__list,.cr,.sh-arc,.lx-fan,.ab-creed';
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
    $$(AP).forEach(function (el) { el.classList.add('ap'); });
    $$(UP).forEach(function (el) {
      el.classList.add('up');
      if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', Math.min(Array.prototype.indexOf.call(el.parentNode.children, el), 7));
    });
    var els = $$(WATCH);
    function show(el) {
      el.classList.add('in');
      if (el.classList.contains('fx-hz') || el.classList.contains('ap')) setTimeout(function () { el.classList.add('done'); }, 1700);
    }
    if (RM || !html.classList.contains('nfm') || !('IntersectionObserver' in w)) { els.forEach(function (el) { el.classList.add('in', 'done'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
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
    var ft = $('footer.ft'), ftIn = false, ticking = false;
    function overlay() { return !!$('.sp.open, .srch.open, .dr.open, .gate.show') || html.style.overflow === 'hidden'; }
    function upd() {
      ticking = false;
      var on = w.scrollY > Math.min(w.innerHeight * 0.6, 520) && !ftIn && !overlay();
      qb.classList.toggle('on', on); html.classList.toggle('qb-on', on);
    }
    if (ft && 'IntersectionObserver' in w) new IntersectionObserver(function (es) { ftIn = es[0].isIntersecting; upd(); }, { rootMargin: '0px 0px -40px 0px' }).observe(ft);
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
        $$('[data-pin="' + id + '"]', m).forEach(function (p) { p.classList.toggle('on', on); });
        $$('.mx-st li[data-store="' + id + '"]', m).forEach(function (li) { li.classList.toggle('on', on); });
      }
      $$('.mx-st li[data-store], .mx-pin[data-pin]', m).forEach(function (el) {
        var id = el.getAttribute('data-store') || el.getAttribute('data-pin');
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
        out.innerHTML = top.map(function (r) { var it = r.it; return '<li class="sr-r"><a href="' + esc(url(it.u)) + '"><span class="sr-r__k">' + esc(it.k) + '</span><b>' + mark(it.t, terms) + '</b><span>' + mark(it.d, terms) + '</span></a></li>'; }).join('');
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
