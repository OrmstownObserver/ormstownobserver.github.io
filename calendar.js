/* Ormstown community calendar — /en/calendar/ and /fr/calendrier/.
   Merges three files, all read at load:
     town-calendar.json  pickups, écocentre, council sittings (Town's 2027 calendar)
     events.json         the Valley events (the Mon/Wed/Fri sweep keeps it current)
     bulletin.json       "alert" items still in force, plus the notices named in
                         town-calendar.json (bulletin_days, bulletin_standing)
   Same discipline as events.js: textContent only, links limited to HOSTS and
   the site's own paths. The subscription files in /calendars/ are built from
   the same data by scripts/build_calendar_feeds.py. */
(function () {
  'use strict';
  var root = document.getElementById('cal-app');
  if (!root) return;
  var PRE = window.CAL_PREVIEW || null;
  var LANG = PRE ? PRE.lang : /^\/fr\//.test(location.pathname) ? 'fr' : 'en';
  var FR = LANG === 'fr';
  var SITE = 'ormstownobserver.ca';
  var HOSTS = ['www.ormstown.ca', 'ormstown.ca', 'www.mrchsl.com', 'mrchsl.com', 'www.facebook.com', 'facebook.com', 'fb.me',
    'the-gleaner.com', 'www.the-gleaner.com', 'www.quebec.ca', 'quebec.ca', 'cssvt.gouv.qc.ca', 'www.cssvt.gouv.qc.ca',
    'www.marchefermierhuntingdon.ca', 'marchefermierhuntingdon.ca', 'www.ste-barbe.com', 'ste-barbe.com'];
  var TOWNS = { 'dundee': 'Dundee', 'elgin': 'Elgin', 'franklin': 'Franklin', 'godmanchester': 'Godmanchester', 'havelock': 'Havelock',
    'hinchinbrooke': 'Hinchinbrooke', 'howick': 'Howick', 'huntingdon': 'Huntingdon', 'ormstown': 'Ormstown', 'saint-anicet': 'Saint-Anicet',
    'saint-chrysostome': 'Saint-Chrysostome', 'sainte-barbe': 'Sainte-Barbe', 'tres-saint-sacrement': 'Très-Saint-Sacrement' };
  // Icons: 24×24 filled paths, drawn for this page.
  var I = {
    garbage: 'M9 2h6v2h5v3H4V4h5zM5.5 8.500h13L17.300 22H6.700zM9 11v8h1.500v-8zm4.500 0v8H15v-8z',
    recycling: 'M12 2l4.200 6.800-2.500 1.500L12 7.400 9.700 11.200 7.200 9.700zM18.200 10.500L22 17h-5v3.500L12.500 16l4.500-4.500V14h.3l-1.600-2.300zM5.800 11.500l2.500 1.500L7 15.500h4v3H2z',
    bulky: 'M6 5h12a2 2 0 012 2v3a3 3 0 00-3 3v1H7v-1a3 3 0 00-3-3V7a2 2 0 012-2zM3 11a2 2 0 012 2v3h14v-3a2 2 0 114 0v6h-2.500v2h-2v-2h-13v2h-2v-2H1v-6a2 2 0 012-2z',
    leaves: 'M21 3C10 3 4 7.500 4 14c0 1.700.4 3 1 4l-2.500 2.500L4 22l2.600-2.600c1 .5 2.300.8 3.900.8C17.500 20.200 21 13 21 3zM7.500 17L15 9.500l-1-1L6.500 16z',
    branches: 'M11 22v-7L5.500 9.500 7 8l4 4V2h2.200v6.500L17 4.700l1.500 1.500-5.300 5.300V14l4.300-2.700 1.200 1.800-5.500 3.500V22z',
    trees: 'M12 1l5 6.500h-2.500L19 13h-3l5 6h-7.500v4h-3v-4H3l5-6H5l4.500-5.500H7z',
    ecocentre: 'M12 2l10 7v13h-4V12H6v10H2V9zM8 14h8v2.500H8zm0 4h8V22H8z',
    council: 'M13.500 2l7 7-2 2-1-.5-4 4 .5 1-2 2-7-7 2-2 1 .5 4-4-.5-1zM10.500 15l2 2L5 23l-3-3zM13 20h9v3h-9z',
    garagesale: 'M2 4h20v11h-9v8h-2v-8H2zm3 3v2h14V7zm0 4v1.500h9V11z',
    event: 'M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.400L12 18.100l-6.500 3.600 1.400-7.400L1.500 9.200l7.300-.9z',
    closure: 'M12 1a11 11 0 100 22 11 11 0 000-22zM5.500 10h13v4h-13z'
  };
  var KIND_CAT = { garbage: 'pickup', recycling: 'pickup', bulky: 'pickup', leaves: 'pickup', branches: 'pickup', trees: 'pickup',
    ecocentre: 'ecocentre', council: 'council', garagesale: 'event', event: 'event', closure: 'closure' };
  var CATS = [['pickup', 'garbage'], ['ecocentre', 'ecocentre'], ['council', 'council'], ['event', 'event'], ['closure', 'closure']];
  var W = {
    en: { pickup: 'Pickups', ecocentre: 'Écocentre', council: 'Public meetings', event: 'Events', closure: 'Closures and notices',
      today: 'Today', tomorrow: 'Tomorrow', inDays: function (n) { return 'in ' + n + ' days'; }, prev: 'Previous month', next: 'Next month',
      month: 'Month', list: 'List', everywhere: 'Whole Valley', only: 'Ormstown only', where: 'Area', nothing: 'Nothing listed for this day.',
      nothingMonth: 'Nothing listed for this month with these choices.', ongoing: 'Also on', until: 'until ', now: 'In effect now', src: 'Source: ',
      tonight: 'Out tonight after 6 p.m.', sits: 'Next council sitting', error: 'The calendar could not be loaded. Please try again later.', show: 'Show',
      items: function (n) { return n === 1 ? '1 item' : n + ' items'; },
      fT: 'Put it on your phone', fP: 'Subscribe once and new dates and changes arrive on their own. It’s free, and you don’t need an account with us.',
      fL: 'What would you like?', feeds: [['collections', 'Pickups', 'Every pickup and écocentre day in Ormstown'], ['council', 'Council', 'Ormstown sittings, with the deadline for letters'], ['all', 'Everything', 'Both of those, plus events and closures across the Valley']],
      apple: 'iPhone, iPad or Mac', google: 'Google Calendar', copy: 'Copy the address', copied: 'Copied. In Outlook, choose “Add calendar”, then “Subscribe from web”: ',
      preview: 'This is a preview: subscribing will work once the calendar is on the Observer’s site.' },
    fr: { pickup: 'Collectes', ecocentre: 'Écocentre', council: 'Séances publiques', event: 'Événements', closure: 'Fermetures et avis',
      today: 'Aujourd’hui', tomorrow: 'Demain', inDays: function (n) { return 'dans ' + n + ' jours'; }, prev: 'Mois précédent', next: 'Mois suivant',
      month: 'Mois', list: 'Liste', everywhere: 'Toute la vallée', only: 'Ormstown seulement', where: 'Secteur', nothing: 'Rien d’inscrit pour cette journée.',
      nothingMonth: 'Rien d’inscrit ce mois-ci pour ces choix.', ongoing: 'Aussi en cours', until: 'jusqu’au ', now: 'En vigueur maintenant', src: 'Source : ',
      tonight: 'À sortir ce soir après 18 h', sits: 'Prochaine séance du conseil', error: 'Le calendrier n’a pas pu être chargé. Réessayez plus tard.', show: 'Afficher',
      items: function (n) { return n === 1 ? '1 élément' : n + ' éléments'; },
      fT: 'Ajoutez-le à votre téléphone', fP: 'Abonnez-vous une fois : les nouvelles dates et les changements arrivent tout seuls. C’est gratuit et vous n’avez pas à créer de compte chez nous.',
      fL: 'Que voulez-vous recevoir?', feeds: [['collections', 'Collectes', 'Toutes les collectes et les jours d’écocentre à Ormstown'], ['council', 'Conseil', 'Les séances d’Ormstown et la date limite pour les lettres'], ['all', 'Tout', 'Les deux, plus les événements et les fermetures de la vallée']],
      apple: 'iPhone, iPad ou Mac', google: 'Google Agenda', copy: 'Copier l’adresse', copied: 'Copié. Dans Outlook, choisissez « Ajouter un calendrier », puis « S’abonner à partir du web » : ',
      preview: 'Ceci est un aperçu : l’abonnement fonctionnera une fois le calendrier en ligne sur le site de l’Observer.' }
  }[LANG];
  var MON = FR ? 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ') : 'January February March April May June July August September October November December'.split(' ');
  var DAYS = FR ? 'dimanche lundi mardi mercredi jeudi vendredi samedi'.split(' ') : 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');

  function el(t, c, p, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = String(x); if (p) p.appendChild(e); return e; }
  function icon(k, p) {
    var n = 'http://www.w3.org/2000/svg', s = document.createElementNS(n, 'svg'), d = document.createElementNS(n, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ci'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    d.setAttribute('d', I[k]); d.setAttribute('fill-rule', 'evenodd'); s.appendChild(d); s.style.setProperty('--c', 'var(--c-' + k + ')'); p.appendChild(s); return s;
  }
  function tint(e, k) { e.style.setProperty('--c', 'var(--c-' + k + ')'); return e; }
  function btn(c, p, x, f) { var b = el('button', c, p, x); b.type = 'button'; b.addEventListener('click', f); return b; }
  function g(o, k) { var v = o && (o[k + '_' + LANG] || o[k + '_en'] || o[k]); return typeof v === 'string' ? v : ''; }
  function isDate(d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d); }
  function utc(d) { var p = d.split('-'); return new Date(Date.UTC(+p[0], p[1] - 1, +p[2])); }
  function iso(t) { return t.toISOString().slice(0, 10); }
  function add(d, n) { var t = utc(d); t.setUTCDate(t.getUTCDate() + n); return iso(t); }
  function gap(a, b) { return Math.round((utc(b) - utc(a)) / 864e5); }
  function today() { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function nice(d, wd) {
    var t = utc(d), n = t.getUTCDate(), m = MON[t.getUTCMonth()], w = DAYS[t.getUTCDay()];
    return FR ? (wd ? w + ' ' : '') + (n === 1 ? '1er' : n) + ' ' + m : (wd ? w + ', ' : '') + m + ' ' + n;
  }
  function deadline(d) { var x = add(d, -1); while (utc(x).getUTCDay() !== 5) x = add(x, -1); return nice(x, true); }
  function okUrl(u) {
    if (typeof u !== 'string' || /\s/.test(u)) return false;
    if (/^\/(?!\/)/.test(u)) return true;
    var m = /^https:\/\/([^\/?#]+)(?:[\/?#]|$)/.exec(u); return !!m && HOSTS.indexOf(m[1].toLowerCase()) !== -1;
  }

  var items = [], standing = [], holidays = {}, NOW = today();
  var st = { on: { pickup: 1, ecocentre: 1, council: 1, event: 1, closure: 1 }, area: 'all', view: 'month', m: NOW.slice(0, 7), sel: NOW };
  try { var sv = JSON.parse(localStorage.getItem('observerCalendar') || '{}');
    CATS.forEach(function (c) { if (sv.on && sv.on[c[0]] === 0) st.on[c[0]] = 0; });
    if (sv.area === 'ormstown') st.area = 'ormstown'; if (sv.view === 'list') st.view = 'list'; } catch (e) {}
  function save() { try { localStorage.setItem('observerCalendar', JSON.stringify({ on: st.on, area: st.area, view: st.view })); } catch (e) {} }

  function load(T, E, B) {
    Object.keys(T.services).forEach(function (k) {
      var s = T.services[k]; if (!KIND_CAT[k]) return;
      s.dates.forEach(function (d) {
        var src = T.sources[k === 'council' ? 'council' : d < '2027' ? 'calendar2026' : 'calendar'];
        items.push({ kind: k, cat: KIND_CAT[k], town: 'ormstown', date: d, end: d, title: g(s, 'title'),
          meta: [g(s, 'times'), g(s, 'place')].filter(Boolean).join(' · '),
          text: g(s, 'text').replace('{deadline}', k === 'council' ? deadline(d) : ''), src: src });
      });
    });
    (T.notes || []).forEach(function (n) {
      items.push({ kind: 'closure', cat: 'council', town: 'ormstown', date: n.date, end: n.date, title: g(n, 'title'), meta: '', text: g(n, 'text'), src: T.sources[n.source] });
    });
    var sit = T.services.council.dates;
    E.events.forEach(function (e) {
      if (!isDate(e.date) || !TOWNS[e.town] || (/^ormstown-conseil-/.test(e.id) && sit.indexOf(e.date) !== -1)) return;
      var civic = e.kind === 'civic', end = isDate(e.end) ? e.end : e.date;
      items.push({ kind: civic ? 'council' : 'event', cat: civic ? 'council' : 'event', town: e.town, date: e.date, end: end, title: g(e, 'title'),
        meta: [TOWNS[e.town], g(e, 'times'), g(e, 'place')].filter(Boolean).join(' · '), text: g(e, 'text'), src: e.source, long: gap(e.date, end) > 7 });
    });
    B.items.forEach(function (b) {
      var link = b.source || (b.link && { label_en: b.link.label_en, label_fr: b.link.label_fr, url: b.link['url_' + LANG] });
      var bd = (T.bulletin_days || {})[b.id], until = (T.bulletin_standing || {})[b.id] || (b.type === 'alert' ? b.until : null);
      if (bd) bd.days.forEach(function (d) {
        items.push({ kind: 'closure', cat: 'closure', town: '', date: d, end: d, title: bd['short_' + LANG], meta: '', text: g(b, 'text'), src: link });
      });
      if (isDate(until) && until >= NOW && b.date <= NOW) standing.push({ title: g(b, 'title'), text: g(b, 'text'), src: link });
    });
    holidays = T.holidays || {};
    var order = Object.keys(KIND_CAT);
    items.sort(function (a, b) { return a.date.localeCompare(b.date) || order.indexOf(a.kind) - order.indexOf(b.kind); });
  }
  function shown(i) { return st.on[i.cat] && (st.area === 'all' || !i.town || i.town === 'ormstown'); }
  function on(d) { return items.filter(function (i) { return shown(i) && !i.long && i.date <= d && i.end >= d; }); }
  function running(d) { return items.filter(function (i) { return shown(i) && i.long && i.date <= d && i.end >= d; }); }

  // ---- pieces ----
  var nextEl, nowEl, titleEl, bodyEl, filtEl, segEl;
  function card(i, p) {
    var c = el('div', 'cal-item', p); tint(icon(i.kind, c), i.kind);
    var b = el('div', null, c); el('b', null, b, i.title);
    var m = i.meta; if (i.end !== i.date) m += (m ? ' · ' : '') + W.until + nice(i.end);
    if (m) el('p', 'm', b, m);
    if (i.text) el('p', null, b, i.text);
    source(i.src, b);
  }
  function source(s, p) {
    if (!s) return; var l = g(s, 'label');
    if (okUrl(s.url)) { var a = el('a', null, p, W.src + l); a.href = (PRE && s.url[0] === '/' ? 'https://' + SITE : '') + s.url; a.rel = 'noopener'; }
    else if (!s.url && l) el('p', null, p, W.src + l);
  }
  function drawNext() {
    nextEl.textContent = '';
    [['garbage'], ['recycling'], ['ecocentre'], ['council']].forEach(function (k) {
      var i = items.filter(function (x) { return x.kind === k[0] && x.town === 'ormstown' && x.date >= NOW; })[0]; if (!i) return;
      var n = gap(NOW, i.date), b = btn(null, nextEl, null, function () { go(i.date, true); });
      var h = tint(el('span', 'k', b), i.kind); icon(i.kind, h); el('span', null, h, i.kind === 'council' ? W.sits : i.title);
      var w = n === 0 ? W.today : n === 1 ? W.tomorrow : nice(i.date, true); el('span', 'w', b, w.charAt(0).toUpperCase() + w.slice(1));
      el('span', 'd', b, i.cat === 'pickup' ? (n === 1 ? W.tonight : n === 0 ? nice(i.date) : W.inDays(n)) : i.meta);
    });
  }
  function drawNow() {
    nowEl.textContent = ''; nowEl.hidden = !standing.length; if (!standing.length) return;
    el('h2', null, nowEl, W.now);
    standing.forEach(function (s) { var d = el('details', null, nowEl); el('summary', null, d, s.title); el('p', null, d, s.text); source(s.src, d); });
  }
  function drawFilters() {
    filtEl.textContent = '';
    CATS.forEach(function (c) {
      var b = btn('cal-btn', filtEl, null, function () { st.on[c[0]] = st.on[c[0]] ? 0 : 1; save(); drawFilters(); draw(); filtEl.querySelector('[data-c="' + c[0] + '"]').focus(); });
      b.setAttribute('data-c', c[0]); b.setAttribute('aria-pressed', String(!!st.on[c[0]])); tint(b, c[1]); icon(c[1], b); el('span', null, b, W[c[0]]);
    });
    var s = el('select', null, filtEl); s.id = 'cal-area'; s.setAttribute('aria-label', W.where);
    [['all', W.everywhere], ['ormstown', W.only]].forEach(function (o) { var x = el('option', null, s, o[1]); x.value = o[0]; });
    s.value = st.area; s.addEventListener('change', function () { st.area = s.value; save(); draw(); });
  }
  function days() { var a = st.m.split('-'), n = new Date(Date.UTC(+a[0], +a[1], 0)).getUTCDate(), r = []; for (var i = 1; i <= n; i++) r.push(st.m + '-' + ('0' + i).slice(-2)); return r; }
  function dayBody(d, p) {
    if (holidays[d]) el('p', 'cal-hol', p, holidays[d][FR ? 1 : 0]);
    var a = on(d); a.forEach(function (i) { card(i, p); }); return a.length;
  }
  function draw() {
    var a = st.m.split('-'); titleEl.textContent = MON[a[1] - 1] + ' ' + a[0];
    Array.prototype.forEach.call(segEl.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === st.view)); });
    bodyEl.textContent = '';
    if (st.view === 'list') {
      var l = el('div', 'cal-list', bodyEl), any = 0;
      days().forEach(function (d) {
        if (st.m === NOW.slice(0, 7) && d < NOW || !on(d).length) return;
        any = 1; var s = el('section', null, l); el('h3', null, s, nice(d, true)); dayBody(d, s);
      });
      if (!any) el('p', 'cal-empty', l, W.nothingMonth); return;
    }
    var m = el('div', 'cal-main', bodyEl), gr = el('div', 'cal-grid', m), D = days(), lead = utc(D[0]).getUTCDay(), i;
    DAYS.forEach(function (x) { el('div', 'cal-dow', gr, FR ? x.slice(0, 3) : x.slice(0, 3)).setAttribute('aria-hidden', 'true'); });
    for (i = 0; i < lead; i++) el('div', 'cal-cell out', gr);
    D.forEach(function (d) {
      var its = on(d), c = btn('cal-cell' + (d === NOW ? ' today' : '') + (d < NOW ? ' past' : '') + (d === st.sel ? ' sel' : ''), gr, null, function () { go(d, true); });
      c.setAttribute('data-d', d); c.setAttribute('aria-pressed', String(d === st.sel));
      c.setAttribute('aria-label', [nice(d, true)].concat(holidays[d] ? [holidays[d][FR ? 1 : 0]] : [], its.map(function (x) { return x.title; })).join('. '));
      el('span', 'n', c, +d.slice(8)); if (holidays[d]) el('span', 'hol', c, holidays[d][FR ? 1 : 0]);
      var mk = el('span', 'marks', c), seen = {};
      its.forEach(function (x) { if (!seen[x.kind]) { seen[x.kind] = 1; tint(icon(x.kind, mk), x.kind); } });
      its.filter(function (x) { return x.cat !== 'pickup' && x.cat !== 'ecocentre'; }).slice(0, 2).forEach(function (x) { tint(el('span', 'lab', c, x.title), x.kind); });
    });
    for (i = (lead + D.length) % 7; i && i < 7; i++) el('div', 'cal-cell out', gr);
    var p = el('div', 'cal-day', m); p.setAttribute('aria-live', 'polite'); el('h3', null, p, nice(st.sel, true));
    if (!dayBody(st.sel, p)) el('p', 'cal-empty', p, W.nothing);
    var r = running(st.sel); if (r.length) { el('p', 'cal-sub', p, W.ongoing); r.forEach(function (x) { card(x, p); }); }
  }
  function go(d, focus) {
    var list = st.view === 'list' && focus; if (list) { st.view = 'month'; }
    st.sel = d; st.m = d.slice(0, 7); draw();
    try { history.replaceState(null, '', '#' + d); } catch (e) {}
    if (!focus) return;
    var c = bodyEl.querySelector('[data-d="' + d + '"]'); if (c) c.focus({ preventScroll: true });
    var p = bodyEl.querySelector('.cal-day'), b = p && p.getBoundingClientRect();
    if (b && (b.top > innerHeight - 120 || b.top < 0)) p.scrollIntoView({ block: innerWidth < 861 ? 'center' : 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  function shift(n) { var a = st.m.split('-'), t = new Date(Date.UTC(+a[0], a[1] - 1 + n, 1)); if (t.getUTCFullYear() < 2026 || t.getUTCFullYear() > 2028) return; var m = iso(t).slice(0, 7); st.m = m; st.sel = m === NOW.slice(0, 7) ? NOW : ((items.filter(function (i) { return shown(i) && !i.long && i.date.slice(0, 7) === m; })[0] || {}).date || m + '-01'); draw(); }

  function drawFeed() {
    var f = el('section', 'cal-feed', document.getElementById('cal-feed')); el('h2', null, f, W.fT); el('p', null, f, W.fP);
    var fs = el('fieldset', null, f); el('legend', null, fs, W.fL); var pick = 'collections';
    W.feeds.forEach(function (x) { var l = el('label', null, fs), r = el('input', null, l); r.type = 'radio'; r.name = 'cal-feed'; r.id = 'cal-feed-' + x[0]; r.checked = x[0] === pick;
      r.addEventListener('change', function () { pick = x[0]; msg.textContent = ''; }); el('b', null, l, x[1]); el('span', null, l, x[2]); });
    function path() { return SITE + '/calendars/' + pick + '-' + LANG + '.ics'; }
    var row = el('div', 'row', f), msg = el('p', 'msg', f, PRE ? W.preview : ''); msg.setAttribute('role', 'status');
    btn('cal-btn', row, W.apple, function () { if (PRE) msg.textContent = W.preview; else location.href = 'webcal://' + path(); });
    btn('cal-btn', row, W.google, function () { if (PRE) msg.textContent = W.preview; else window.open('https://calendar.google.com/calendar/render?cid=' + encodeURIComponent('webcal://' + path()), '_blank', 'noopener'); });
    btn('cal-btn', row, W.copy, function () { var u = 'https://' + path(); if (PRE) { msg.textContent = W.preview; return; }
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { msg.textContent = W.copied + u; }, function () { msg.textContent = u; }); else msg.textContent = u; });
  }

  function start(d) {
    load(d[0], d[1], d[2]); root.textContent = '';
    nextEl = el('div', 'cal-next', root); nowEl = el('div', 'cal-now', root);
    var bar = el('div', 'cal-bar', root); titleEl = el('h2', null, bar); titleEl.setAttribute('aria-live', 'polite');
    var p = btn('cal-btn', bar, '‹', function () { shift(-1); }); p.setAttribute('aria-label', W.prev);
    btn('cal-btn', bar, W.today, function () { st.view = 'month'; go(NOW); });
    var n = btn('cal-btn', bar, '›', function () { shift(1); }); n.setAttribute('aria-label', W.next);
    segEl = el('div', 'cal-seg', bar);
    ['month', 'list'].forEach(function (v) { btn('cal-btn', segEl, W[v], function () { st.view = v; save(); draw(); }).setAttribute('data-v', v); });
    filtEl = el('div', 'cal-filters', root); bodyEl = el('div', null, root);
    function hash() { var h = location.hash.slice(1); if (isDate(h) && !isNaN(utc(h)) && iso(utc(h)) === h) { st.sel = h; st.m = h.slice(0, 7); return true; } }
    hash(); drawNext(); drawNow(); drawFilters(); draw(); drawFeed();
    addEventListener('hashchange', function () { if (hash()) draw(); });
  }
  if (PRE) { start(PRE.data); return; }
  Promise.all(['/town-calendar.json', '/events.json', '/bulletin.json'].map(function (u) {
    return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); });
  })).then(start).catch(function () { root.textContent = ''; el('p', 'cal-empty', root, W.error); });
})();
