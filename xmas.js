/* ============================================================
   CHRISTMAS / NEW YEAR DECORATIONS  (self-contained)
   - Light snowfall for a few seconds every time a page opens
   - Small Santa hat on the HARDGOODS title of the main menu
   - Active from ACTIVE_FROM until ACTIVE_TO (month-day hour, Turkey time)
   - Dealers can switch snow off with the small ❄ button
   To remove everything: delete this file's <script> tags.
   ============================================================ */
(function () {
  var ACTIVE_FROM = '12-01 00', ACTIVE_TO = '01-01 18';
  var SNOW_SECONDS = 14;         /* how long new flakes keep falling */
  var FLAKES = 70;

  /* Turkey time (UTC+3), so it ends at the same moment for every dealer */
  var md = new Date(Date.now() + 3 * 3600000).toISOString().slice(5, 13).replace('T', ' ');
  var force = /[?&]xmas=1/.test(location.search);
  if (!force && !(md >= ACTIVE_FROM || md < ACTIVE_TO)) return;

  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var KEY = 'xmasSnowOff';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Santa hat ---------- */
  var HAT = '<svg viewBox="0 0 64 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M8 44 C14 22 28 6 46 8 C54 9 58 16 57 24 C52 18 45 17 41 22 C37 28 40 38 44 44 Z" fill="#d7263d"/>' +
    '<path d="M46 8 C54 9 58 16 57 24 C55 21 52 19 49 19 C50 15 49 11 46 8 Z" fill="#a51b2d"/>' +
    '<circle cx="57" cy="26" r="6" fill="#fff"/>' +
    '<rect x="3" y="40" width="46" height="12" rx="6" fill="#fff"/>' +
    '<rect x="3" y="40" width="46" height="5" rx="2.5" fill="#e9eef3"/>' +
    '</svg>';

  function addHat() {
    var t = Array.prototype.filter.call(document.querySelectorAll('.cover-title'), function (el) {
      return el.textContent.trim() === 'HARDGOODS';
    })[0];
    if (!t || t.querySelector('.xmas-hat')) return;
    if (getComputedStyle(t).position === 'static') t.style.position = 'relative';
    var h = document.createElement('span');
    h.className = 'xmas-hat';
    h.innerHTML = HAT;
    t.appendChild(h);
  }


  /* ---------- pine garlands with red & white baubles, berries, cones and fairy lights ---------- */
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  var lightSets = [];
  function drawGarland(W, H, seed, vert) {          /* vert: drawn top-to-bottom (W = length) */
    var R = rng(seed), dpr = Math.min(window.devicePixelRatio || 1, 2), s = H / 80;
    var CW = vert ? H : W, CH = vert ? W : H;
    var wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:' + CW + 'px;height:' + CH + 'px';
    var c = document.createElement('canvas'); c.width = CW * dpr; c.height = CH * dpr; c.style.cssText = 'width:' + CW + 'px;height:' + CH + 'px;display:block';
    var L = document.createElement('canvas'); L.width = c.width; L.height = c.height; L.style.cssText = c.style.cssText + ';position:absolute;left:0;top:0';
    wrap.appendChild(c); wrap.appendChild(L);
    var x = c.getContext('2d'); x.scale(dpr, dpr); if (vert) { x.translate(H, 0); x.rotate(Math.PI / 2); }
    function cy(px) { return H * .46 + Math.sin(px / (W / 3.2) * Math.PI) * 3 * s; }
    var greens = ['#0d3a1c', '#124a24', '#185a2c', '#1f6a34', '#2b7a3e', '#3a8a48'];
    function cluster(px, py, len, n, cols, w) {
      for (var i = 0; i < n; i++) {
        var a = R() * Math.PI * 2, l = len * (.55 + R() * .6);
        x.strokeStyle = cols[(R() * cols.length) | 0]; x.lineWidth = w * (.7 + R() * .6); x.lineCap = 'round';
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l * .8); x.stroke();
      }
    }
    var i, px;
    /* back layer of branches */
    for (px = -10; px < W + 10; px += 2.2 * s) {
      var off = (R() - .5) * H * .5;
      cluster(px, cy(px) + off, 18 * s, 14, greens.slice(0, 4), 1.4 * s);
    }
    /* mid layer, lighter */
    for (px = -10; px < W + 10; px += 3.4 * s) cluster(px, cy(px) + (R() - .5) * H * .4, 15 * s, 10, greens.slice(2), 1.2 * s);
    /* frosted tips */
    for (px = 0; px < W; px += 9 * s) cluster(px, cy(px) + (R() - .5) * H * .55, 9 * s, 4, ['#a9c7b0', '#cfe0d3'], .9 * s);
    /* pine cones */
    for (px = 30 * s + R() * 40 * s; px < W; px += 140 * s + R() * 120 * s) {
      var qx = px, qy = cy(px) + (R() - .5) * H * .3, rx = 6 * s, ry = 10 * s, rot = (R() - .5) * 1.6;
      x.save(); x.translate(qx, qy); x.rotate(rot);
      for (var k = 0; k < 14; k++) {
        var ty = -ry + (k / 13) * ry * 2, tw = rx * Math.sin(Math.PI * (k + 1) / 15);
        x.fillStyle = k % 2 ? '#6b4423' : '#87562b';
        x.beginPath(); x.ellipse(0, ty, tw, 2.2 * s, 0, 0, Math.PI * 2); x.fill();
      }
      x.restore();
    }
    /* baubles: mostly red, some white; shiny, glitter and matte */
    var balls = [], bx = 24 * s;
    while (true) {                                               /* every bauble stays whole inside the garland */
      var r = Math.min((13 + R() * 9) * s, H / 2 - 2), white = R() < .32, kind = R();
      if (bx - r < 1) bx = r + 1;
      if (bx + r > W - 1) break;
      var by = Math.max(r + 1, Math.min(H - r - 1, cy(bx) + (R() - .5) * H * .28));
      balls.push({ x: bx, y: by, r: r, white: white, kind: kind });
      bx += r * (1.35 + R() * .9);
    }
    balls.sort(function (p, q) { return p.r - q.r; });
    balls.forEach(function (b) {
      var base = b.white ? ['#ffffff', '#e8eaee', '#b9bec7'] : ['#ff5a5f', '#d0142c', '#7a0614'];
      var g = x.createRadialGradient(b.x - b.r * .35, b.y - b.r * .4, b.r * .1, b.x, b.y, b.r);
      g.addColorStop(0, base[0]); g.addColorStop(.45, base[1]); g.addColorStop(1, base[2]);
      x.fillStyle = g; x.beginPath(); x.arc(b.x, b.y, b.r, 0, Math.PI * 2); x.fill();
      x.save(); x.beginPath(); x.arc(b.x, b.y, b.r, 0, Math.PI * 2); x.clip();
      if (b.kind < .45) {                                         /* glitter */
        for (var t = 0; t < b.r * b.r * .9; t++) {
          var ga = R() * Math.PI * 2, gr = Math.sqrt(R()) * b.r;
          x.fillStyle = R() < .5 ? (b.white ? 'rgba(255,255,255,.95)' : 'rgba(255,170,170,.7)') : (b.white ? 'rgba(150,160,175,.45)' : 'rgba(90,0,10,.45)');
          x.fillRect(b.x + Math.cos(ga) * gr, b.y + Math.sin(ga) * gr, .9 * s, .9 * s);
        }
      } else if (b.kind < .7) {                                   /* faceted / striped shiny */
        x.strokeStyle = b.white ? 'rgba(180,186,196,.6)' : 'rgba(120,0,15,.45)'; x.lineWidth = 1 * s;
        for (var st = -3; st <= 3; st++) { x.beginPath(); x.ellipse(b.x, b.y, Math.abs(st) * b.r / 3.2 + .1, b.r, 0, 0, Math.PI * 2); x.stroke(); }
      }
      x.restore();
      var sh = x.createRadialGradient(b.x - b.r * .38, b.y - b.r * .42, 0, b.x - b.r * .38, b.y - b.r * .42, b.r * .45);
      sh.addColorStop(0, 'rgba(255,255,255,.85)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = sh; x.beginPath(); x.arc(b.x, b.y, b.r, 0, Math.PI * 2); x.fill();
    });
    /* berry clusters */
    for (px = 20 * s + R() * 30 * s; px < W; px += 55 * s + R() * 70 * s) {
      var cx0 = px, cy0 = cy(px) + (R() - .5) * H * .5;
      for (var bb = 0; bb < 5 + (R() * 4 | 0); bb++) {
        var ex = cx0 + (R() - .5) * 12 * s, ey = cy0 + (R() - .5) * 10 * s, er = 2.6 * s + R() * 1.2 * s;
        var eg = x.createRadialGradient(ex - er * .4, ey - er * .4, 0, ex, ey, er);
        eg.addColorStop(0, '#ff6b6b'); eg.addColorStop(1, '#8b0010');
        x.fillStyle = eg; x.beginPath(); x.arc(ex, ey, er, 0, Math.PI * 2); x.fill();
      }
    }
    /* front needles so the baubles sit inside the garland */
    for (px = -10; px < W + 10; px += 7 * s) {
      var fy = cy(px) + (R() < .5 ? -1 : 1) * H * (.22 + R() * .2);
      cluster(px, fy, 12 * s, 8, greens.slice(1, 5), 1.2 * s);
    }
    /* fairy light positions */
    var lights = [];
    for (px = 6 * s; px < W; px += 16 * s + R() * 14 * s) lights.push({ x: px, y: cy(px) + (R() - .5) * H * .62, r: (2 + R() * 1.2) * s, ph: R() * 6.28, sp: .8 + R() * 1.6 });
    lightSets.push({ ctx: L.getContext('2d'), w: W, h: H, dpr: dpr, lights: lights, vert: vert });
    return wrap;
  }
  var lightsRaf = 0;
  function runLights() {
    if (lightsRaf) return;
    var last = 0;
    function frame(t) {
      lightsRaf = requestAnimationFrame(frame);
      if (t - last < 66) return; last = t;                         /* ~15 fps is plenty for a twinkle */
      lightSets = lightSets.filter(function (set) { return set.ctx.canvas.isConnected; });
      lightSets.forEach(function (set) {
        var x = set.ctx; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height);
        x.setTransform(set.dpr, 0, 0, set.dpr, 0, 0); if (set.vert) { x.translate(set.h, 0); x.rotate(Math.PI / 2); }
        set.lights.forEach(function (l) {
          var a = reduce ? .9 : .55 + .45 * Math.sin(t / 1000 * set.lights.length / set.lights.length * l.sp * 3 + l.ph);
          var g = x.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 4);
          g.addColorStop(0, 'rgba(255,236,170,' + a + ')'); g.addColorStop(.3, 'rgba(255,200,90,' + a * .45 + ')'); g.addColorStop(1, 'rgba(255,190,80,0)');
          x.fillStyle = g; x.beginPath(); x.arc(l.x, l.y, l.r * 4, 0, Math.PI * 2); x.fill();
          x.fillStyle = 'rgba(255,250,225,' + Math.min(1, a + .2) + ')'; x.beginPath(); x.arc(l.x, l.y, l.r * .7, 0, Math.PI * 2); x.fill();
        });
      });
      if (!lightSets.length) { cancelAnimationFrame(lightsRaf); lightsRaf = 0; }
    }
    lightsRaf = requestAnimationFrame(frame);
  }
  var lastTop = '', lastEv = '';
  function garlands() {
    drifts();
    var cpEl = document.getElementById('coverPage'), bar = document.querySelector('#coverPage .cover-topbar');
    if (bar && cpEl) {
      var g = document.getElementById('xmasTop');
      if (!g) { g = document.createElement('div'); g.id = 'xmasTop'; cpEl.appendChild(g); }
      var cp = cpEl.getBoundingClientRect(), br = bar.getBoundingClientRect();
      var W = Math.round(cp.width), small = W < 800;
      /* fit the garland in the space between the top bar and the menu (hat included), on any screen size */
      var top = br.bottom - cp.top - 2, room = 84;
      var hat = document.querySelector('#coverPage .xmas-hat'), blk = document.querySelector('#coverPage .cover-block');
      var menuTop = hat ? hat.getBoundingClientRect().top : (blk ? blk.getBoundingClientRect().top : 0);
      if (menuTop) room = menuTop - cp.top - top - 6;
      var H = Math.max(30, Math.min(small ? 56 : 84, Math.round(room)));
      /* events panel: if it reaches up into the garland's row, the garland ends at its left edge;
         if it sits lower, the garland runs over it and pours down both sides onto the panel's own garland */
      var evp = document.getElementById('evPanel'), drop = null;
      if (evp && !small) {
        var er = evp.getBoundingClientRect();
        if (er.width && er.left > cp.width * .5) {
          var gMid = cp.top + top + H * .5;
          if (er.top - 20 < gMid) W = Math.round(er.left - cp.left + 14);
          else drop = { l: Math.round(er.left - cp.left), r: Math.round(er.right - cp.left), len: Math.round(er.top - gMid + 10) };
        }
      }
      var key = W + 'x' + H + '@' + Math.round(top);
      if (key !== lastTop) {
        lastTop = key;
        g.style.top = Math.round(top) + 'px';
        g.innerHTML = ''; g.appendChild(drawGarland(W, H, 7));
        if (false && drop && drop.len > 12) {                  /* side pours switched off: they framed an empty box */
          [drop.l, drop.r].forEach(function (px, i) {
            var d = document.createElement('div'); d.className = 'xmas-pour';
            d.style.left = (px - 20) + 'px'; d.style.top = Math.round(H * .5) + 'px';
            d.appendChild(drawGarland(Math.max(40, drop.len), 40, 53 + i * 11, true));
            g.appendChild(d);
          });
        }
      }
    }
    var ev = document.getElementById('evPanel');
    if (ev) {
      var e = document.getElementById('xmasEv');
      if (!e) { e = document.createElement('div'); e.id = 'xmasEv'; ev.appendChild(e); }
      var r = ev.getBoundingClientRect(), w = Math.round(r.width) + 12;
      var dl = Math.max(60, Math.min(170, Math.round(r.height * .3)));
      var k2 = w + '/' + dl;
      if (k2 !== lastEv) {
        lastEv = k2;
        e.innerHTML = ''; e.appendChild(drawGarland(w, 44, 19));
        ['l', 'r'].forEach(function (side, i) {
          var d = document.createElement('div'); d.className = 'xmas-drape xmas-drape-' + side;
          d.appendChild(drawGarland(dl, 40, 31 + i * 17, true));
          e.appendChild(d);
        });
      }
    }
    runLights();
  }
  function startGarlands() {
    if (!document.getElementById('coverPage')) return;
    garlands(); runLights();
    var tries = 0, iv = setInterval(function () {               /* the events panel is built by its own script */
      if (document.getElementById('evPanel') || ++tries > 40) { clearInterval(iv); garlands(); runLights(); }
    }, 250);
    var rt, later = function () { clearTimeout(rt); rt = setTimeout(garlands, 150); };
    addEventListener('resize', later);
    addEventListener('load', later);                                  /* the menu is sized by its own script */
    if (window.ResizeObserver) {                                      /* events panel grows/shrinks with the page of events */
      var ro = new ResizeObserver(later), watched = false;
      var watch = setInterval(function () {
        var ev = document.getElementById('evPanel'), blk = document.querySelector('#coverPage .cover-block');
        if (ev && !watched) { ro.observe(ev); watched = true; }
        if (blk) ro.observe(blk);
        if (watched) clearInterval(watch);
      }, 300);
      setTimeout(function () { clearInterval(watch); }, 15000);
    }
  }


  /* ---------- snow drifts on the ground (main menu, left and right of the footer logo) ---------- */
  var driftKey = '';
  function drifts() {
    var cpEl = document.getElementById('coverPage'); if (!cpEl) return;
    var r = cpEl.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(Math.min(100, Math.max(50, r.height * .095)));
    if (W + 'x' + H === driftKey) return; driftKey = W + 'x' + H;
    var box = document.getElementById('xmasDrift');
    if (!box) { box = document.createElement('div'); box.id = 'xmasDrift'; cpEl.appendChild(box); }
    var dpr = Math.min(window.devicePixelRatio || 1, 2), c = document.createElement('canvas');
    c.width = W * dpr; c.height = H * dpr; c.style.cssText = 'width:' + W + 'px;height:' + H + 'px;display:block';
    var x = c.getContext('2d'); x.scale(dpr, dpr);
    var R = rng(41);
    var piles = W < 800 ? [[-.08, .37], [.63, 1.08]] : [[.05, .36], [.66, .95]];
    /* height fields: 3 layers (back, middle, front), several sine octaves each, faded out at the pile ends */
    function layer(seed, amp, base) {
      var r = rng(seed), oct = [[140, .5], [58, .42], [25, .16], [11, .05]].map(function (o) { return [o[0] * (.8 + r() * .4), o[1], r() * 6.28]; });
      var h = new Float32Array(W);
      for (var px = 0; px < W; px++) {
        var env = 0;
        piles.forEach(function (pl) {
          var x0 = pl[0] * W, x1 = pl[1] * W, t = (px - x0) / (x1 - x0);
          if (t > -.06 && t < 1.06) env = Math.max(env, Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t * .94 + .03)))), .55));
        });
        if (!env) continue;
        var v = base;
        for (var i = 0; i < oct.length; i++) v += oct[i][1] * Math.sin(px / oct[i][0] + oct[i][2]);
        h[px] = Math.max(0, env * amp * (.55 + .45 * v));
      }
      return h;
    }
    var Hs = H - 4;
    var layers = [layer(7, Hs * .95, .62), layer(23, Hs * .74, .55), layer(61, Hs * .5, .5)];   /* back → front */
    var img = x.createImageData(W * dpr, H * dpr), D = img.data, PW = W * dpr, PH = H * dpr;
    for (var py = 0; py < PH; py++) {
      var yy = py / dpr, fromBottom = H - yy;
      for (var qx = 0; qx < PW; qx++) {
        var xx = Math.min(W - 1, (qx / dpr) | 0), L = -1;
        for (var k = 2; k >= 0; k--) if (layers[k][xx] > fromBottom) { L = k; break; }
        if (L < 0) continue;
        var hl = layers[L], top = hl[xx], under = top - fromBottom;                /* px below the surface */
        var slope = (hl[Math.min(W - 1, xx + 2)] - hl[Math.max(0, xx - 2)]) / 4;  /* >0: faces left, toward the light */
        var lit = .8 + .6 * Math.max(-1, Math.min(1, slope * 2.2));
        var depth = Math.min(1, under / Math.max(8, top));
        var shade = Math.max(0, Math.min(1, lit - depth * .28 - (2 - L) * .07));
        /* contact shadow on a back layer just under the front layer's edge */
        if (L < 2) { var fh = layers[L + 1][xx]; if (fh > 0 && fromBottom - fh < 10 && fromBottom > fh) shade -= .1 * Math.pow(1 - (fromBottom - fh) / 10, 2); }
        if (under < 1.6) shade = Math.min(1.08, shade + .18);                     /* bright rim */
        var n = (R() - .5) * 6;
        var rr = 150 + 105 * shade + n, gg = 176 + 80 * shade + n, bb = 214 + 44 * shade + n;
        if (R() < .0016 && under > 2) { rr = gg = bb = 255; }                     /* glints */
        var i4 = (py * PW + qx) * 4;
        D[i4] = Math.min(255, rr); D[i4 + 1] = Math.min(255, gg); D[i4 + 2] = Math.min(255, bb);
        var behind = (L > 0 && layers[L - 1][xx] > fromBottom) || (L > 1 && layers[L - 2][xx] > fromBottom);                       /* another layer behind: keep it opaque */
        D[i4 + 3] = behind ? 255 : Math.round(255 * Math.min(1, under * 1.2 + .25)); /* soft top edge */
      }
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.putImageData(img, 0, 0);
    /* a few star-shaped sparkles */
    x.scale(dpr, dpr);
    for (var sp = 0; sp < W / 45; sp++) {
      var sx = R() * W | 0, f = layers[2][sx] || layers[1][sx] || layers[0][sx];
      if (!f || f < 10) continue;
      var sy = H - f + 3 + R() * f * .5, ln = 1.5 + R() * 2.5;
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = .7;
      x.beginPath(); x.moveTo(sx - ln, sy); x.lineTo(sx + ln, sy); x.moveTo(sx, sy - ln); x.lineTo(sx, sy + ln); x.stroke();
    }
    box.innerHTML = ''; box.appendChild(c);
  }


  /* ---------- Santa hat on the top-left corner of the Shimano logo, on every page ---------- */
  function findLogo() {
    var sels = ['.shimano-logo', '.header-logo', '.logo', '.cover-topbar-left img'];
    for (var i = 0; i < sels.length; i++) {
      var list = document.querySelectorAll(sels[i]);
      for (var j = 0; j < list.length; j++) {
        var rr = list[j].getBoundingClientRect();
        if (rr.width > 40 && rr.height > 12 && rr.top < 200 && rr.bottom > 0) return list[j];
      }
    }
    return null;
  }
  function logoHat() {
    var h = document.createElement('span');
    h.className = 'xmas-hat xmas-logohat';
    h.innerHTML = HAT; h.style.display = 'none';
    document.body.appendChild(h);
    var raf = 0;
    function place() {                                   /* pages switch between a cover and the catalog: find the visible logo each time */
      raf = 0;
      var logo = findLogo();
      if (!logo) { h.style.display = 'none'; return; }
      var r = logo.getBoundingClientRect(), size = Math.max(22, Math.min(46, r.height * 1.05));
      h.style.width = size + 'px'; h.style.height = size * .875 + 'px';
      h.style.left = (r.left - size * .38) + 'px'; h.style.top = Math.max(0, r.top - size * .6) + 'px';
      h.style.display = '';
    }
    function later() { if (!raf) raf = requestAnimationFrame(place); }
    place();
    addEventListener('scroll', later, true); addEventListener('resize', later); addEventListener('load', later);
    document.addEventListener('click', function () { setTimeout(later, 50); setTimeout(later, 600); }, true);
    setInterval(later, 1500);
  }

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.xmas-hat{position:absolute;left:-.2em;top:-.4em;width:.72em;height:.63em;transform:rotate(-24deg);transform-origin:50% 100%;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));animation:xmasHat 3.5s ease-in-out infinite;}' +
    '.xmas-hat svg{width:100%;height:100%;display:block}' +
    '.xmas-logohat{position:fixed;font-size:16px;z-index:2147482000}' +
    '@keyframes xmasHat{0%,100%{transform:rotate(-24deg)}50%{transform:rotate(-18deg)}}' +
    '#xmasSnow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000;transition:opacity 1.2s ease}' +
    '#xmasToggle{position:fixed;left:14px;bottom:14px;z-index:2147483001;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(4,16,31,.65);color:#fff;font-size:17px;line-height:1;cursor:pointer;opacity:.55;transition:opacity .2s}' +
    '#xmasToggle:hover{opacity:1}' +
    '@media (min-width:769px){#xmasToggle.beside{left:172px;bottom:46px}}' +
    '#xmasToggle.off{text-decoration:line-through;opacity:.35}' +
    '#xmasTop{position:absolute;left:0;right:0;z-index:2;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}' +
    
    '#xmasEv{position:absolute;left:-6px;right:-6px;top:-30px;pointer-events:none;z-index:5;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}' +
    '.xmas-pour{position:absolute;z-index:-1}' +
    '.xmas-drape{position:absolute;top:8px;transform-origin:50% 0;animation:xmasDrape 4.5s ease-in-out infinite}' +
    '.xmas-drape-l{left:-22px;--a:6deg}' +
    '.xmas-drape-r{right:-22px;--a:-6deg;animation-delay:-2.2s}' +
    '@keyframes xmasDrape{0%,100%{transform:rotate(var(--a))}50%{transform:rotate(calc(var(--a) * .2))}}' +
    '#xmasDrift{position:absolute;left:0;right:0;bottom:0;z-index:2;pointer-events:none;filter:drop-shadow(0 -3px 8px rgba(0,0,0,.35));transform-origin:50% 100%;animation:xmasDrift 6s ease-out both}' +
    '@keyframes xmasDrift{from{transform:scaleY(.35);opacity:0}to{transform:scaleY(1);opacity:1}}' +
    '@media (prefers-reduced-motion: reduce){.xmas-hat,.xmas-drape,#xmasDrift{animation:none}}';
  (document.head || document.documentElement).appendChild(css);

  /* ---------- snowfall ---------- */
  function snow() {
    if (reduce || store.get(KEY) === '1' || document.getElementById('xmasSnow')) return;
    var c = document.createElement('canvas'); c.id = 'xmasSnow';
    document.body.appendChild(c);
    var x = c.getContext('2d'), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    var flakes = [], t0 = performance.now(), stopAt = SNOW_SECONDS * 1000;
    function flake(top) {
      return { x: Math.random() * W, y: top ? -10 - Math.random() * H * .3 : Math.random() * -H,
               r: 1.2 + Math.random() * 2.8, vy: 0.6 + Math.random() * 1.4, vx: -0.3 + Math.random() * 0.6,
               ph: Math.random() * 6.28, a: 0.55 + Math.random() * 0.4 };
    }
    for (var i = 0; i < FLAKES; i++) flakes.push(flake(false));
    function frame(now) {
      var el = now - t0;
      x.clearRect(0, 0, W, H);
      var alive = 0;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.ph += 0.02; f.y += f.vy; f.x += f.vx + Math.sin(f.ph) * 0.35;
        if (f.y > H + 10) { if (el < stopAt) flakes[i] = f = flake(true); else continue; }
        alive++;
        x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283);
        x.fillStyle = 'rgba(255,255,255,' + f.a + ')'; x.fill();
      }
      if (el > stopAt + 1500) c.style.opacity = '0';
      if (alive && el < stopAt + 3000) requestAnimationFrame(frame);
      else c.remove();
    }
    requestAnimationFrame(frame);
  }

  /* ---------- on/off button ---------- */
  function toggle() {
    var b = document.createElement('button');
    b.id = 'xmasToggle'; b.type = 'button';
    b.textContent = '❄';
    function sync() {
      var off = store.get(KEY) === '1';
      b.classList.toggle('off', off);
      b.title = off ? 'Turn snow on' : 'Turn snow off';
      b.setAttribute('aria-label', b.title);
    }
    b.addEventListener('click', function () {
      var off = store.get(KEY) !== '1';
      store.set(KEY, off ? '1' : '0'); sync();
      var c = document.getElementById('xmasSnow');
      if (off && c) c.remove(); else if (!off) snow();
    });
    sync();
    if (document.querySelector('.sidebar') && !document.getElementById('coverPage')) b.classList.add('beside');   /* never cover menu rows */
    document.body.appendChild(b);
  }

  function start() { addHat(); logoHat(); startGarlands(); toggle(); snow(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
