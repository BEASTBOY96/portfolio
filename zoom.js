/* Tap-to-zoom for case study images and diagrams.
   Click/tap opens a full-screen viewer: pinch or wheel to zoom, drag to pan,
   double-tap to toggle zoom, swipe down / ✕ / Esc / backdrop to close. */
(function () {
  if (window.__kZoom) return; window.__kZoom = true;
  var MIN_W = 160;

  function zoomable(el) {
    if (!el || el.closest('a,button,nav,[data-no-zoom],#kz')) return false;
    var r = el.getBoundingClientRect();
    if (r.width < MIN_W) return false;
    if (el.tagName === 'IMG') return /assets\//.test(el.getAttribute('src') || '');
    if (el.tagName.toLowerCase() === 'svg') {
      var vb = el.viewBox && el.viewBox.baseVal;
      return !!(vb && vb.width >= 400 && el.getAttribute('role') === 'img');
    }
    return false;
  }
  function target(e) {
    var t = e.target;
    var grp = t.closest && t.closest('[data-zoom-group]');
    if (grp) return grp;
    if (matchMedia('(max-width: 899px)').matches && t.closest) {
      var dg = t.closest('[data-diagram]');
      while (dg && dg.parentElement && dg.parentElement.closest('[data-diagram]')) dg = dg.parentElement.closest('[data-diagram]');
      if (dg) return dg;
    }
    var img = t.closest && t.closest('img');
    if (img && zoomable(img)) return img;
    var svg = t.closest && t.closest('svg[role="img"]');
    if (svg && zoomable(svg)) return svg;
    return null;
  }

  var ov, stage, item, s = 1, x = 0, y = 0, pts = {}, start = null, lastTap = 0, prevOverflow = '';
  function apply(anim) {
    item.style.transition = anim ? 'transform .25s cubic-bezier(.2,.8,.2,1)' : 'none';
    item.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
  }
  function clamp() {
    if (s <= 1) { s = 1; x = 0; y = 0; return; }
    var w = item.offsetWidth * s, h = item.offsetHeight * s;
    var mx = Math.max(0, (w - stage.clientWidth) / 2), my = Math.max(0, (h - stage.clientHeight) / 2);
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
  }
  function zoomAt(ns, cx, cy) {
    ns = Math.max(1, Math.min(5, ns));
    var r = stage.getBoundingClientRect();
    var ox = cx - (r.left + r.width / 2), oy = cy - (r.top + r.height / 2);
    x = ox - (ox - x) * (ns / s); y = oy - (oy - y) * (ns / s); s = ns; clamp();
  }

  function build() {
    ov = document.createElement('div'); ov.id = 'kz';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Image viewer');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(10,12,16,.94);display:flex;flex-direction:column;opacity:0;transition:opacity .2s;touch-action:none;-webkit-user-select:none;user-select:none';
    ov.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;color:#fff;font:500 13px/1 Schibsted Grotesk,system-ui,sans-serif">' +
      '<span id="kz-hint" style="opacity:.7">Pinch or double-tap to zoom</span>' +
      '<button id="kz-x" aria-label="Close" style="all:unset;cursor:pointer;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12)">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div id="kz-stage" style="flex:1;min-height:0;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:0 12px 24px;cursor:zoom-in"></div>';
    document.body.appendChild(ov);
    stage = ov.querySelector('#kz-stage');
    ov.querySelector('#kz-x').addEventListener('click', close);
    if (!matchMedia('(pointer:coarse)').matches) ov.querySelector('#kz-hint').textContent = 'Scroll or double-click to zoom · Esc to close';

    stage.addEventListener('pointerdown', function (e) {
      stage.setPointerCapture(e.pointerId);
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (ids.length === 1) start = { x: e.clientX, y: e.clientY, ox: x, oy: y, t: Date.now(), onItem: item.contains(e.target) };
      if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]]; start = { d: Math.hypot(a.x - b.x, a.y - b.y), s: s, pinch: true }; }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId] || !start) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (ids.length === 2 && start.pinch) {
        var a = pts[ids[0]], b = pts[ids[1]];
        zoomAt(start.s * Math.hypot(a.x - b.x, a.y - b.y) / start.d, (a.x + b.x) / 2, (a.y + b.y) / 2); apply(false);
      } else if (ids.length === 1 && !start.pinch) {
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (s > 1) { x = start.ox + dx; y = start.oy + dy; clamp(); apply(false); }
        else if (dy > 0) { item.style.transition = 'none'; item.style.transform = 'translateY(' + dy + 'px)'; ov.style.opacity = String(Math.max(.3, 1 - dy / 400)); }
      }
    });
    function up(e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId];
      if (!start) return;
      if (start.pinch) { if (!Object.keys(pts).length) start = null; return; }
      var dx = e.clientX - start.x, dy = e.clientY - start.y, moved = Math.hypot(dx, dy) > 8;
      if (s === 1 && dy > 90) { close(); start = null; return; }
      if (s === 1) { ov.style.opacity = '1'; apply(true); }
      if (!moved) {
        var now = Date.now();
        if (now - lastTap < 300) { zoomAt(s > 1 ? 1 : 2.5, e.clientX, e.clientY); apply(true); lastTap = 0; }
        else { lastTap = now; if (!start.onItem && s === 1) { var st = start; setTimeout(function () { if (lastTap && Date.now() - lastTap >= 290 && st) close(); }, 300); } }
      }
      start = null;
    }
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); apply(false); }, { passive: false });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov.style.display !== 'none') close(); });
  }

  function open(el) {
    if (!ov) build();
    stage.innerHTML = '';
    if (el.hasAttribute('data-zoom-group')) {
      var gw = el.offsetWidth, gh = el.offsetHeight;
      var g = el.cloneNode(true);
      g.removeAttribute('data-zoom-group');
      Array.prototype.forEach.call(g.querySelectorAll('[data-kz-chip]'), function (n) { n.remove(); });
      g.style.width = gw + 'px'; g.style.height = gh + 'px'; g.style.overflow = 'visible';
      g.style.position = 'absolute'; g.style.left = '0'; g.style.top = '0';
      var gk = Math.min((window.innerWidth - 48) / gw, (window.innerHeight - 140) / gh, 2.2);
      g.style.transformOrigin = '0 0'; g.style.transform = 'scale(' + gk + ')';
      item = document.createElement('div');
      item.style.cssText = 'position:relative;flex:none;width:' + (gw * gk) + 'px;height:' + (gh * gk) + 'px';
      item.appendChild(g);
    } else if (el.hasAttribute('data-diagram')) {
      var W = +el.getAttribute('data-diagram') || 760;
      var c = el.cloneNode(true);
      c.removeAttribute('data-diagram');
      if (c.lastChild && c.lastChild.nodeName === 'SPAN' && c.lastChild.getAttribute('aria-hidden') === 'true' && el.__kzChip) c.removeChild(c.lastChild);
      c.style.marginBottom = '0'; c.style.cursor = '';
      c.style.width = W + 'px'; c.style.boxSizing = 'border-box'; c.style.transform = 'none'; c.style.margin = '0';
      c.style.position = 'absolute'; c.style.left = '0'; c.style.top = '0';
      var fit = Math.min(1, (window.innerWidth - 24) / W);
      var H = el.__kzH || el.offsetHeight;
      c.style.transformOrigin = '0 0'; c.style.transform = 'scale(' + fit + ')';
      item = document.createElement('div');
      item.style.cssText = 'position:relative;flex:none;width:' + (W * fit) + 'px;height:' + (H * fit) + 'px;background:#fff;border-radius:10px;overflow:hidden';
      item.appendChild(c);
    } else if (el.tagName === 'IMG') {
      item = document.createElement('img');
      item.src = el.currentSrc || el.src; item.alt = el.alt || '';
      item.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;background:#fff';
    } else {
      item = el.cloneNode(true);
      item.removeAttribute('width'); item.removeAttribute('height');
      var vb = el.viewBox.baseVal;
      item.style.cssText = 'width:min(100%, calc((100vh - 100px) * ' + (vb.width / vb.height) + '));height:auto;max-height:100%;background:#fff;border-radius:12px;padding:12px;box-sizing:border-box';
    }
    item.draggable = false;
    item.style.transformOrigin = 'center center';
    item.style.pointerEvents = 'none';
    stage.appendChild(item);
    s = 1; x = 0; y = 0; pts = {}; start = null; apply(false);
    prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    ov.style.display = 'flex';
    requestAnimationFrame(function () { ov.style.opacity = '1'; });
    ov.querySelector('#kz-x').focus({ preventScroll: true });
  }
  function close() {
    if (!ov) return;
    ov.style.opacity = '0';
    document.documentElement.style.overflow = prevOverflow;
    setTimeout(function () { ov.style.display = 'none'; stage.innerHTML = ''; }, 200);
  }

  document.addEventListener('click', function (e) {
    var el = target(e);
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    open(el);
  }, true);

  document.addEventListener('mouseover', function (e) {
    var el = target(e);
    if (el && !el.__kzc) { el.__kzc = 1; el.style.cursor = 'zoom-in'; }
  });

  // HTML diagrams: keep desktop layout on narrow screens, scaled to fit
  function fitDiagrams() {
    var narrow = matchMedia('(max-width: 899px)').matches;
    document.querySelectorAll('[data-diagram]').forEach(function (el) {
      if (el.parentElement && el.parentElement.closest('[data-diagram]')) return;
      if (!('__kzMb' in el)) el.__kzMb = el.style.marginBottom || '';
      if (!narrow) {
        el.style.width = ''; el.style.boxSizing = ''; el.style.transform = ''; el.style.marginBottom = el.__kzMb; el.style.cursor = '';
        if (el.__kzChip) el.__kzChip.style.display = 'none';
        return;
      }
      var W = +el.getAttribute('data-diagram') || 760;
      el.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
      el.style.transform = 'none'; el.style.boxSizing = 'border-box'; el.style.width = W + 'px'; el.style.marginBottom = el.__kzMb;
      var cs = getComputedStyle(el.parentElement);
      var avail = el.parentElement.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      var k = Math.min(1, avail / el.offsetWidth);
      var H = el.offsetHeight; el.__kzH = H;
      var mb = parseFloat(getComputedStyle(el).marginBottom) || 0;
      el.style.transformOrigin = '0 0'; el.style.transform = 'scale(' + k + ')';
      el.style.marginBottom = (mb - H * (1 - k)) + 'px';
      el.style.cursor = 'zoom-in';
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      var b = el.__kzChip;
      if (!b) {
        b = document.createElement('span');
        b.setAttribute('aria-hidden', 'true');
        b.innerHTML = '<svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4M11 8.5v5M8.5 11h5"/></svg>';
        el.appendChild(b); el.__kzChip = b;
      }
      var sz = 30 / k, pad = 8 / k;
      b.style.cssText = 'position:absolute;right:' + pad + 'px;bottom:' + pad + 'px;z-index:2;width:' + sz + 'px;height:' + sz + 'px;padding:' + (8 / k) + 'px;box-sizing:border-box;border-radius:50%;background:rgba(15,17,21,.72);pointer-events:none;display:block';
    });
  }

  // Small "tap to zoom" chips on touch screens
  function chips() {
    if (!matchMedia('(max-width: 899px)').matches) return;
    document.querySelectorAll('[data-zoom-group]').forEach(function (g) {
      if (g.__kzChip) return;
      var c = document.createElement('span');
      c.setAttribute('aria-hidden', 'true'); c.setAttribute('data-kz-chip', '');
      c.style.cssText = 'position:absolute;right:8px;bottom:12px;z-index:5;width:30px;height:30px;border-radius:50%;background:rgba(15,17,21,.72);display:grid;place-items:center;pointer-events:none';
      c.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4M11 8.5v5M8.5 11h5"/></svg>';
      g.appendChild(c); g.__kzChip = c; g.style.cursor = 'zoom-in';
    });
    document.querySelectorAll('img, svg[role="img"]').forEach(function (el) {
      if (el.__kzChip || !zoomable(el) || el.closest('[data-diagram]') || el.closest('[data-zoom-group]')) return;
      var host = el.parentElement;
      if (!host || host.getBoundingClientRect().height === 0) return;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      var c = document.createElement('span');
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:absolute;z-index:2;width:30px;height:30px;border-radius:50%;background:rgba(15,17,21,.72);display:grid;place-items:center;pointer-events:none';
      c.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4M11 8.5v5M8.5 11h5"/></svg>';
      host.appendChild(c);
      el.__kzChip = c;
      place(el);
    });
  }
  function place(el) {
    var c = el.__kzChip, host = c && c.parentElement; if (!c) return;
    var hr = host.getBoundingClientRect(), r = el.getBoundingClientRect();
    var right = Math.min(r.right, hr.right), bottom = Math.min(r.bottom, hr.bottom);
    c.style.left = (right - hr.left - 38) + 'px';
    c.style.top = (bottom - hr.top - 38) + 'px';
  }
  var t;
  function refresh() { clearTimeout(t); t = setTimeout(function () { fitDiagrams(); chips(); document.querySelectorAll('img, svg[role="img"]').forEach(function (el) { if (el.__kzChip && !el.closest('[data-zoom-group]')) place(el); }); }, 250); }
  window.addEventListener('load', refresh);
  window.addEventListener('resize', refresh);
  document.addEventListener('load', function (e) { if (e.target.tagName === 'IMG') refresh(); }, true);
  setTimeout(refresh, 1500);
})();
