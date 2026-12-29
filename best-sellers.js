/* "Top Picks" strip for shoes, pedals, lazer and pro: the best selling MODELS of the
   category on screen, on the same cards as the Hardgoods strip (top-picks.js). Models
   with several sizes / colours get a chooser; Add uses the page's own order function,
   so cart, N/A guard and shared cart behave exactly like the rows in the list.

   Order: a blend of 2026 revenue (60%) and units (40%) from the full-year sales
   report (29 Dec 2026). Only the order is kept here, never the figures: this file is
   public. Models with nothing to order are skipped, the next one steps in; fewer than
   three left hides the strip. To switch it off, remove the script line from the page. */
(function () {
  'use strict';
  var DATA = {"shoes": {"ROAD": ["RC910", "RC810", "RC703", "RC503", "RC302", "RC903PWR", "RC102", "RP102"],
      "MTB": ["XC503", "XC102", "XC302", "XC903", "XC703"],
      "SHOE CLEATS": ["Shoe Cleats SPD-SL", "Shoe Cleats SPD-SLR", "Shoe Cleats SPD (MTB)"]},
    "pedals": {"SPD-SL": ["PD-R7000", "PD-R550", "PD-R9100", "PD-R8000", "PD-RS500"],
      "SPD": ["PD-M9220", "PD-M8100", "PD-M540", "PD-M324", "PD-MT520", "PD-M9200", "PD-EH500", "PD-EH510"],
      "FLAT": ["PD-EF102", "PD-EF202", "PD-GR400", "PD-GR500", "PD-M8240", "PD-G8040"]},
    "lazer": {"on-road": ["Tonic", "Z1", "Tempo", "VOLANTE", "Sphere", "VICTOR"],
      "all": ["Tonic", "Z1", "Tempo", "Nutz", "Pnut", "VOLANTE", "Sphere", "VICTOR"]},
    "pro": {"road": ["PRO Saddle Stealth 3D Team|road|saddles", "PRO Stem LT|road|stems", "PRO Saddle Stealth Curved Perf|road|saddles", "PRO Saddle Stealth 3D Perform|road|saddles", "PRO Saddle Stealth Curved Team|road|saddles", "PRO Saddle Stealth Superlight|road|saddles", "PRO Handlebar PLT|road|handlebars", "PRO Saddle Sirin Performance|road|saddles"],
      "ALL": ["PRO Bottle Cage Performance|accessories|bottles", "PRO Saddle Stealth 3D Team|road|saddles", "PRO Bottle Cage Team|accessories|bottles", "PRO Saddle Stealth Curved Perf|road|saddles", "PRO Saddle Stealth 3D Perform|road|saddles", "PRO Stem LT|road|stems", "PRO Floorpump Competition|accessories|pumps", "PRO Tool Mini Tool 9F Perform|tools|minitools"],
      "accessories": ["PRO Bottle Cage Performance|accessories|bottles", "PRO Bottle Cage Team|accessories|bottles", "PRO Floorpump Competition|accessories|pumps", "PRO Tape Pioneer Sport|accessories|bartape", "PRO Bottle Cage Side|accessories|bottles", "PRO Saddlebag M Performance|accessories|bags", "PRO Computer Mount Top Cap MTB|accessories|mounts", "PRO Bags Bike travel case|accessories|bags"],
      "tools": ["PRO Tool Mini Tool 9F Perform|tools|minitools", "PRO Tool Tire levers tubeless|tools|maintenance", "PRO Tool Mini Tool 22F Perform|tools|minitools", "PRO Tool Mini Tool 13F Perform|tools|minitools", "PRO Tool Minitool 10|tools|minitools", "PRO Tool Torque Wrench|tools|torque", "PRO Tool Tire Levers|tools|maintenance", "PRO Tool Bike Repair Stand|tools|bikestands"]}};
  var MIN = 3, MAX = 5, YEAR = '2026';
  var page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  if (!DATA[page]) return;

  function st(s) { return s === 'a' || s === 'available' ? 'available' : s === 'e' || s === 'etd' || /^\d{8}$/.test(s || '') ? 'etd' : 'unavailable'; }
  function norm(code, s, etd, d1, d2) { return { code: code, status: st(s), etd: etd || '', d1: d1 || '', d2: d2 || '' }; }

  /* Photos from ride.shimano.com, like the galleries on these pages. Shimano's product
     data lists every version with its item code and its own photo. */
  var shop = {};
  function shopData(handle) {
    if (!handle) return Promise.resolve({});
    return shop[handle] = shop[handle] || fetch('https://ride.shimano.com/products/' + handle + '.js')
      .then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
  }
  function sized(u) {
    if (u && typeof u === 'object') u = u.src || '';
    if (!u) return '';
    if (u.indexOf('//') === 0) u = 'https:' + u;
    return u + (u.indexOf('?') < 0 ? '?' : '&') + 'width=480';
  }
  function plain(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  /* "Women Black Wide 42.0" -> "Black" */
  function colourName(d2) { return String(d2).replace(/\s\d{2}(\.\d)?$/, '').replace(/^Women\s+/, '').replace(/\s+(Wide|Narrow)$/, ''); }
  /* ESHRC910M C [W01] N 36000: the colour code inside a shoe item code */
  function shoeColour(code) { var m = /^ESH.+[MWU][A-Z]([A-Z]\d\d)[A-Z]\d{5}$/.exec(code || ''); return m ? m[1] : ''; }
  /* photo of exactly this item: same code, else same colour code, else same colour name; '' if unsure */
  function versionPhoto(d, i) {
    var vs = d.variants || [], cc = shoeColour(i.code), name = plain(colourName(i.d2));
    var v = vs.find(function (x) { return x.sku === i.code && x.featured_image; }) ||
      (cc && vs.find(function (x) { return shoeColour(x.sku) === cc && x.featured_image; }));
    if (v) return sized(v.featured_image);
    var m = name && (d.media || []).find(function (x) { return /^#color_/.test(x.alt || '') && plain(x.alt.split('|')[0].slice(7)) === name; });
    return m ? sized(m.src || (m.preview_image || {}).src) : '';
  }
  /* first part of the tagline that says more than the model name does */
  function subtitle(t, key) {
    return String(t).split(' \u2014 ').filter(function (x) { return x.indexOf(key.replace(/^PD-/, '')) < 0; })[0] || '';
  }
  function byGroup(list, handles, details, tag, extra) {
    return function (key) {
      var m = list().find(function (x) { return x.group === key; });
      return m && {
        tag: tag(m), title: m.group.replace(/^Shoe Cleats /, 'Cleats '), sub: subtitle((details()[key] || {}).tagline || m.name, key), items: m.items.map(function (i) { return norm(i.code, i.status, i.etd, i.desc1, i.desc2); }),
        photo: function (i) {
          var g = extra && extra(key);
          if (g) {   // fixed galleries: "SM-SH12 - Road Blue 2 Degrees Clearance", or just the colour
            var hit = !i ? g[0] : g.find(function (x) {
              var p = x.color.split(' - ');
              return p.length > 1 ? p.slice(1).join(' - ') === i.d2 && plain(i.code).indexOf(plain(p[0])) >= 0 : plain(x.color) === plain(colourName(i.d2));
            });
            return Promise.resolve(hit ? hit.images[0] : '');
          }
          return shopData(handles()[key]).then(function (d) { return i ? versionPhoto(d, i) : sized(d.featured_image || (d.images || [])[0]); });
        },
        open: function () {
          var c = document.getElementById('mc-' + key);
          if (c && !c.classList.contains('open')) toggleCard(key);
          return c;
        }
      };
    };
  }

  var PAGES = {
    shoes: {
      info: 'resultsInfo', list: 'catalogContent', search: 'searchInput', draw: 'renderCatalog',
      cat: function () { return currentCat; },
      model: byGroup(function () { return SHOE_DATA; }, function () { return SHIMANO_HANDLES; }, function () { return SHOE_DETAILS; }, function (m) {
        return m.cat === 'SHOE CLEATS' ? 'Cleats' : m.cat + ' shoe';
      }, function (k) {
        var g = STATIC_GALLERY[k]; return g && g.length ? g : null;
      })
    },
    pedals: {
      info: 'resultsInfo', list: 'catalogContent', search: 'searchInput', draw: 'renderCatalog',
      cat: function () { return currentCat; },
      model: byGroup(function () { return PEDAL_DATA; }, function () { return PEDAL_HANDLES; }, function () { return PEDAL_DETAILS; }, function (m) { return m.cat + ' pedal'; })
    },
    lazer: {
      info: 'sBar', list: 'pSec', search: 'sI', draw: 'render',
      cat: function () { return curC; },
      model: function (key) {
        var m = RAW[key]; if (!m) return null;
        return {
          tag: (CL[m.cat] || '') + ' helmet', title: key, sub: ((LAZER_DETAILS[key] || {}).tagline || '').replace(/\.$/, ''), items: m.items.map(function (i) { return norm(i.sku, i.etd, i.etd, i.desc1, i.desc2); }),
          photo: function (i) {
            var u = ''; Object.keys(m.colors || {}).some(function (c) {
              if (i && !m.colors[c].some(function (x) { return x.sku === i.code; })) return false;
              u = imgCandidates(key, c)[0] || ''; return u;
            });
            return Promise.resolve(u);
          },
          open: function () {
            if (!openModels.has(key)) toggleModel(key);
            return Array.prototype.find.call(document.querySelectorAll('.model-card'), function (c) {
              var t = c.querySelector('.model-tag'); return t && t.textContent === key;
            });
          }
        };
      }
    },
    pro: {
      info: 'resultsInfo', list: 'catalogContent', search: 'searchInput', draw: 'renderCatalog',
      cat: function () { return currentSub === 'ALL' ? currentCat : ''; },
      model: function (key) {
        var k = key.split('|');
        var m = PRO_MODELS.find(function (x) { return x.name === k[0] && x.disc === k[1] && x.sub === k[2]; });
        return m && {
          tag: SUB_LABELS[m.sub] || m.sub, title: m.name.replace(/^PRO (Tool )?/, ''), sub: m.items.length === 1 ? m.items[0].d2 : '', items: m.items.map(function (i) { return norm(i.s, i.st, i.ed, i.d1, i.d2); }),
          photo: function (i) { return Promise.resolve(proImgSrc(proModelImages(i ? { items: [{ s: i.code }] } : m)[0])); },
          open: function () {
            var id = slugify(m.name + '-' + m.disc + '-' + m.sub), c = document.getElementById('mc-' + id);
            if (c && !c.classList.contains('open')) toggleCard(id);
            return c;
          }
        };
      }
    }
  };
  var P = PAGES[page];

  var css = document.createElement('style');
  css.textContent =   /* the .tp- rules are the ones from top-picks.js */
    '#bestSellers{margin:0 0 18px;min-width:0;max-width:100%}#bestSellers[hidden]{display:none}' +
    '#resultsInfo[style*="none"]~#bestSellers,#sBar[style*="none"]~#bestSellers{display:none}' +
    '.tp-head{display:flex;align-items:baseline;gap:10px;margin:0 0 6px 2px}' +
    '.tp-title{font-family:"Barlow Condensed",Arial,sans-serif;font-weight:700;font-size:16px;letter-spacing:.1em;text-transform:uppercase;color:var(--text,#fff)}' +
    '.tp-title i{font-style:normal;color:#0082CA}.tp-sub{font-size:11px;color:var(--text2,#9aa);letter-spacing:.03em}' +
    '.tp-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}' +
    '.tp-card{display:flex;flex-direction:column;gap:3px;padding:8px 9px 7px;min-width:0;font-family:Barlow,Arial,sans-serif;' +
      'background:var(--surface,#111118);border:1px solid var(--border,#1e1e2e);border-radius:8px;box-shadow:inset 0 2px 0 #0082CA}' +
    '.tp-tag{font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#0082CA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.tp-model{align-self:flex-start;max-width:100%;padding:0;border:0;background:none;text-align:left;cursor:pointer;font-family:"Barlow Condensed",Arial,sans-serif;font-weight:700;font-size:17px;line-height:1.05;color:var(--text,#fff)}' +
    '.tp-model:hover,.tp-model:focus-visible{color:#3aa8e6;outline:none}' +
    '.tp-model.tp-ph{border-bottom:1px dotted #0082CA}' +
    '.tp-model.tp-ph::after{content:"";display:inline-block;width:13px;height:13px;margin-left:5px;vertical-align:-1px;opacity:.85;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%230082CA%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z%27/%3E%3Ccircle cx=%2712%27 cy=%2713%27 r=%274%27/%3E%3C/svg%3E") center/contain no-repeat}' +
    '.tp-spec{font-size:11px;line-height:1.3;color:var(--text2,#9aa);min-height:28px}' +
    '.tp-code{font-size:10px;color:var(--text-muted,#a9a9be);letter-spacing:.04em}' +
    '.tp-pick{width:100%;min-width:0;padding:4px 5px;border:1px solid var(--border,#1e1e2e);border-radius:5px;background:var(--card,#16161f);color:var(--text,#fff);font-family:Barlow,Arial,sans-serif;font-size:12px;cursor:pointer}' +
    '.tp-pick:focus-visible{outline:1px solid #0082CA}.tp-pick.miss{border-color:#f5a623;box-shadow:0 0 0 2px rgba(245,166,35,.35)}' +
    '.tp-price{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 6px;line-height:1.1}' +
    '.tp-net{font-family:"Barlow Condensed",Arial,sans-serif;font-weight:700;font-size:15px;color:var(--text,#fff)}.tp-net small{font-size:11px;font-weight:500;color:var(--text-muted,#a9a9be)}' +
    '.tp-net.tp-deal{color:#22c55e}.tp-old{font-size:11px;color:var(--text-muted,#a9a9be);text-decoration:line-through}' +
    '.tp-srp{font-size:10px;color:var(--text-muted,#a9a9be);letter-spacing:.03em}' +
    '.tp-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:auto;padding-top:3px}' +
    '.tp-st{font-size:10px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}.tp-st.av{color:#00c896}.tp-st.etd{color:#f5a623}' +
    'html.light .tp-st.av{color:#00805f}html.light .tp-st.etd{color:#a35a00}' +
    '.tp-add{display:flex;align-items:center;gap:4px}' +
    '.tp-qty{width:38px;padding:4px 2px;text-align:center;background:var(--surface,#111118);color:var(--text,#fff);border:1px solid var(--border,#1e1e2e);border-radius:5px;font-family:"Barlow Condensed",sans-serif;font-size:13px;font-weight:600}' +
    '.tp-btn{padding:5px 9px;border:0;border-radius:5px;background:#0082CA;color:#fff;cursor:pointer;font-family:"Barlow Condensed",Arial,sans-serif;font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase}' +
    '.tp-btn:hover{background:#0a94e0}.tp-btn.done{background:#00936e}' +
    '#tpPhoto{position:fixed;z-index:99999;display:none;width:240px;height:240px;padding:6px;box-sizing:border-box;background:#fff;border:1px solid rgba(0,130,202,.6);border-radius:10px;box-shadow:0 14px 40px rgba(0,0,0,.55);pointer-events:none}' +
    '#tpPhoto img{width:100%;height:100%;object-fit:contain;display:block}' +
    '.bs-hit{animation:bsHit 1.6s ease-out}@keyframes bsHit{0%,45%{box-shadow:0 0 0 2px #0082CA}100%{box-shadow:0 0 0 2px transparent}}' +
    '@media(max-width:1200px){.tp-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.tp-card:nth-child(5){display:none}}' +
    '@media(max-width:900px){.tp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.tp-sub{display:none}.tp-spec{min-height:0}.tp-pick{font-size:16px}}' +
    '@media(prefers-reduced-motion:reduce){.bs-hit{animation:none}}';
  document.head.appendChild(css);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function CHOOSE(m) { return page === 'lazer' || / shoe$/.test(m.tag) ? 'Choose colour & size' : 'Choose an item'; }
  function eur(v) { return window.ShimanoPricing.eur(v); }
  /* price of one item, or "from" the lowest one while no size / colour is chosen */
  function priceHTML(items) {
    var S = window.ShimanoPricing, best = null, more = false; if (!S) return '';
    items.forEach(function (i) {
      var p = S.info(i.code, i.status); if (!p || !p.net) return;
      if (best && p.net !== best.net) more = true;
      if (!best || p.net < best.net) best = p;
    });
    if (!best) return '';
    return (best.campaign ? '<span class="tp-old">' + eur(best.list) + '</span>' : '') +
      '<span class="tp-net' + (best.campaign ? ' tp-deal' : '') + '">' + (more ? '<small>from</small> ' : '') + eur(best.net) + '</span>' +
      (best.srp ? '<span class="tp-srp">SRP ' + eur(best.srp) + '</span>' : '');
  }
  /* ETD as "10 Mar 2027", also while the pricing script is not on the page */
  function fmtDate(v) {
    if (window.ShimanoPricing && ShimanoPricing.fmtEtd) return ShimanoPricing.fmtEtd(v);
    var m = /^(\d{4})-?(\d{2})-?(\d{2})$/.exec(String(v || '').trim()), t = m ? null : /^(\d{2})[\/.](\d{2})[\/.](\d{4})$/.exec(String(v || '').trim());
    if (t) m = [0, t[3], t[2], t[1]];
    return m ? +m[3] + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m[2] - 1] + ' ' + m[1] : String(v || '');
  }
  function etd(i) { return 'ETD' + (i.etd ? ' ' + fmtDate(i.etd) : ''); }
  function stockHTML(items, all) {
    if (items.length === 1) return items[0].status === 'available' ? '<span class="tp-st av">In stock</span>' : '<span class="tp-st etd">' + esc(etd(items[0])) + '</span>';
    var n = items.filter(function (i) { return i.status === 'available'; }).length;
    if (!n) return '<span class="tp-st etd">Arriving soon</span>';
    return '<span class="tp-st av">' + (n === all ? 'In stock' : n > all / 2 ? 'Most in stock' : 'Some in stock') + '</span>';
  }

  /* chooser list: sizes under a heading per colour ("Black Wide 42.0" -> Black Wide / 42.0);
     names that occur twice get their item code */
  function options(items) {
    var count = {}, groups = {}, order = [];
    items.forEach(function (i) { count[i.d2] = (count[i.d2] || 0) + 1; });
    items.forEach(function (i, n) {
      var c = /\s(\d{2}(\.\d)?|XXS|XS|S|M|L|XL|XXL)$/.test(i.d2) ? i.d2.replace(/\s\S+$/, '') : '';
      if (!groups[c]) { groups[c] = []; order.push(c); }
      groups[c].push({ n: n, i: i, size: parseFloat(i.d2.slice(c.length)) });
    });
    return order.map(function (c) {
      var g = groups[c];
      if (c && g.every(function (x) { return x.size; })) g.sort(function (a, b) { return a.size - b.size; });
      var h = g.map(function (x) {
        return '<option value="' + x.n + '">' + esc((x.i.d2 || x.i.code) + (x.i.d2 && count[x.i.d2] > 1 ? ' \u00b7 ' + x.i.code : '') + (x.i.status === 'etd' ? ' \u00b7 ' + etd(x.i) : '')) + '</option>';
      }).join('');
      return c && g.length > 1 ? '<optgroup label="' + esc(c) + '">' + h + '</optgroup>' : h;
    }).join('');
  }

  /* Add on top of what is already in the order, through the page's own function */
  function addToOrder(i, m, add) {
    var lazer = page === 'lazer', map = lazer ? oMap : orderMap;
    var total = (map[i.code] ? parseInt(map[i.code].qty, 10) || 0 : 0) + add;
    var rows = document.querySelectorAll('.qty-input[' + (lazer ? 'data-sku' : 'data-code') + '="' + i.code + '"]'), inp = rows[0];
    if (!inp) {
      inp = document.createElement('input');
      var d = lazer ? { sku: i.code, model: m.key, desc: i.d2, desc1: i.d1, price: 0 } : { code: i.code, desc1: i.d1, desc2: i.d2, status: i.status, etd: i.etd, price: '' };
      Object.keys(d).forEach(function (k) { inp.dataset[k] = d[k]; });
    }
    inp.value = total;
    (lazer ? window.handleQty : window.updateQty)(inp);
    Array.prototype.forEach.call(rows, function (r) { r.value = total; r.dataset.hasValue = 'true'; });
    return total;
  }

  /* photo on hover (tap on touch screens), as in the Hardgoods strip */
  var pop = null, popImg = null, touch = window.matchMedia && matchMedia('(hover: none)').matches;
  function showPhoto(el, u) {
    if (!pop) { pop = document.createElement('div'); pop.id = 'tpPhoto'; popImg = document.createElement('img'); popImg.alt = ''; popImg.referrerPolicy = 'no-referrer'; pop.appendChild(popImg); document.body.appendChild(pop); }
    popImg.onerror = function () {
      popImg.onerror = hidePhoto;
      popImg.src = 'https://wsrv.nl/?url=' + encodeURIComponent(u.replace(/^https:/, 'http:')) + '&w=500&we&output=jpg';
    };
    popImg.src = u;
    var r = el.getBoundingClientRect(), W = 240, top = r.bottom + 8;
    if (top + W > window.innerHeight - 8) top = Math.max(8, r.top - W - 8);
    pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - W - 8)) + 'px'; pop.style.top = top + 'px'; pop.style.display = 'block';
  }
  function hidePhoto() { if (pop) pop.style.display = 'none'; }
  window.addEventListener('scroll', hidePhoto, true);
  document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('.tp-model'))) hidePhoto(); });

  var host, photos = {}, shown = '';
  function draw() {
    var list = document.getElementById(P.list); if (!list) return;
    if (!host) { host = document.createElement('div'); host.id = 'bestSellers'; host.lang = 'en'; list.parentNode.insertBefore(host, list); }
    var box = document.getElementById(P.search), cat = P.cat();
    var keys = box && box.value.trim() ? [] : (DATA[page][cat] || []), cards = [];
    keys.forEach(function (k) {
      if (cards.length >= MAX) return;
      var m = P.model(k); if (!m) return;
      var can = m.items.filter(function (i) { return i.status !== 'unavailable'; });
      if (can.length) { m.key = k; m.can = can; cards.push(m); }
    });
    host.hidden = cards.length < MIN;
    if (host.hidden) { shown = ''; host.innerHTML = ''; return; }
    var sig = cat + cards.map(function (m) { return m.key; }); if (sig === shown) return; shown = sig;
    hidePhoto();
    host.innerHTML = '<div class="tp-head"><span class="tp-title"><i>\u2605</i> Top Picks</span><span class="tp-sub">Best sellers \u00b7 ' + YEAR + '</span></div>' +
      '<div class="tp-grid">' + cards.map(function (m) {
        var one = m.can.length === 1 && m.items.length === 1;
        return '<div class="tp-card"><div class="tp-tag">' + esc(m.tag) + '</div>' +
          '<button type="button" class="tp-model" title="Show in the list">' + esc(m.title) + '</button>' +
          '<div class="tp-spec">' + esc(m.sub) + '</div>' +
          '<div class="tp-code">' + esc(one ? m.can[0].code : CHOOSE(m)) + '</div>' +
          (one ? '' : '<select class="tp-pick" aria-label="Choose an item of ' + esc(m.title) + '"><option value="">Select\u2026</option>' + options(m.can) + '</select>') +
          '<div class="tp-price">' + priceHTML(m.can) + '</div>' +
          '<div class="tp-foot"><span class="tp-stw">' + stockHTML(m.can, m.items.length) + '</span>' +
            '<span class="tp-add"><input class="tp-qty" type="number" min="1" value="1" aria-label="Quantity"><button class="tp-btn" type="button">Add</button></span></div></div>';
      }).join('') + '</div>';
    Array.prototype.forEach.call(host.querySelectorAll('.tp-card'), function (el, n) {
      var m = cards[n], pick = el.querySelector('.tp-pick'), name = el.querySelector('.tp-model'), btn = el.querySelector('.tp-btn'), url = '';
      if (pick) pick.addEventListener('change', function () {
        var i = m.can[pick.value], l = i && pick.value !== '' ? [i] : m.can;
        pick.classList.remove('miss');
        el.querySelector('.tp-code').textContent = l.length === 1 ? l[0].code : CHOOSE(m);
        el.querySelector('.tp-price').innerHTML = priceHTML(l);
        el.querySelector('.tp-stw').innerHTML = stockHTML(l, m.items.length);
        setPhoto(l.length === 1 ? l[0] : null);
      });
      btn.addEventListener('click', function () {
        if (pick && pick.value === '') { pick.classList.add('miss'); pick.focus(); return; }
        var q = Math.max(1, parseInt(el.querySelector('.tp-qty').value, 10) || 1);
        addToOrder(m.can[pick ? pick.value : 0], m, q);
        btn.textContent = 'Added'; btn.classList.add('done');
        setTimeout(function () { btn.textContent = 'Add'; btn.classList.remove('done'); }, 1200);
      });
      name.addEventListener('mouseenter', function () { if (url && !touch) showPhoto(name, url); });
      name.addEventListener('mouseleave', hidePhoto);
      name.addEventListener('click', function () {
        if (touch && url) { if (pop && pop.style.display === 'block') hidePhoto(); else showPhoto(name, url); return; }
        hidePhoto(); go(m);
      });
      /* photo of the chosen item, or of the model while nothing is chosen */
      var turn = 0;
      function setPhoto(i) {
        var t = ++turn, k = m.key + '|' + (i ? i.code : '');
        url = ''; name.classList.remove('tp-ph');
        (photos[k] = photos[k] || m.photo(i)).then(function (u) {
          if (t !== turn || !u) return;   // another choice was made meanwhile, or no photo of this version
          url = u; name.classList.add('tp-ph');
        });
      }
      setPhoto(m.can.length === 1 ? m.can[0] : null);
    });
  }
  /* Jump to the model. Galleries on the way load and change the page height, so keep
     correcting for a moment, unless the user starts scrolling. */
  var settle = 0;
  function go(m) {
    var c = m.open(); if (!c) return;
    clearInterval(settle);
    var t0 = Date.now(), stop = function () { clearInterval(settle); };
    function aim() {
      if (!c.isConnected) return stop();
      var hd = document.querySelector('header'), top = (hd ? hd.offsetHeight : 0) + 12, d = c.getBoundingClientRect().top - top;
      if (Math.abs(d) > 2) window.scrollTo({ top: window.pageYOffset + d, behavior: 'instant' });
      if (Date.now() - t0 > 2500) stop();
    }
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) { window.addEventListener(e, stop, { once: true, passive: true }); });
    aim(); settle = setInterval(aim, 80);
    c.classList.add('bs-hit'); setTimeout(function () { c.classList.remove('bs-hit'); }, 1700);
  }

  /* redraw with the page's own list (category, search, filter) */
  var orig = window[P.draw];
  if (typeof orig === 'function') window[P.draw] = function () { var r = orig.apply(this, arguments); try { draw(); } catch (e) { console.warn('best sellers', e); } return r; };
  try { draw(); } catch (e) { console.warn('best sellers', e); }
})();
