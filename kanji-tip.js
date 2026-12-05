(function () {
  if (window.__kanjiTip) return; window.__kanjiTip = true;
  var tip, cur, sheet, lastTouch = 0, lp, sx, sy;
  function isMobile() { return window.innerWidth < 900 || (window.matchMedia && window.matchMedia('(hover: none)').matches); }
  function glyph(t, px) { var src = t.getAttribute('data-kanji-img'); return src ? '<img src="' + src + '" alt="" style="width:' + px + 'px;height:' + px + 'px;display:block;object-fit:contain">' : t.getAttribute('data-kanji'); }
  function data(t) { return { g: function (px) { return glyph(t, px); }, k: t.getAttribute('data-kanji'), r: t.getAttribute('data-kanji-read') || '', m: t.getAttribute('data-kanji-meaning') || '' }; }
  function el() {
    if (tip) return tip;
    tip = document.createElement('div');
    tip.setAttribute('role', 'tooltip');
    tip.style.cssText = "position:fixed;z-index:9999;pointer-events:none;opacity:0;transform:translate(-50%,4px);transition:opacity .15s,transform .15s;background:#0f1115;color:#fff;border-radius:10px;padding:10px 14px;display:flex;align-items:center;gap:12px;box-shadow:0 10px 24px rgba(15,17,21,.25);font:400 13px/1.35 'Schibsted Grotesk',sans-serif;max-width:260px";
    document.body.appendChild(tip);
    return tip;
  }
  function show(t) {
    var x = data(t), d = el();
    d.innerHTML = '<span style="font:700 26px/1 \'Noto Serif JP\',serif;color:#FDBA74">' + x.g(28) + '</span><span style="display:flex;flex-direction:column;gap:2px"><span style="font-weight:600">' + x.r + '</span><span style="color:#C9CCD2">' + x.m + '</span></span>';
    var b = t.getBoundingClientRect();
    d.style.left = Math.min(window.innerWidth - 140, Math.max(140, b.left + b.width / 2)) + 'px';
    var above = b.top > 90;
    d.style.top = (above ? b.top - 12 : b.bottom + 12) + 'px';
    d.style.transform = above ? 'translate(-50%,-100%)' : 'translate(-50%,0)';
    d.style.opacity = '1';
  }
  function hide() { if (tip) tip.style.opacity = '0'; cur = null; }
  function openSheet(t) {
    var x = data(t);
    closeSheet(true);
    sheet = document.createElement('div');
    sheet.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(15,17,21,0);transition:background .25s';
    sheet.innerHTML = '<div role="dialog" aria-modal="true" aria-label="' + x.k + ', ' + x.r + '" style="position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:20px 20px 0 0;padding:12px 24px calc(28px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(15,17,21,.18);transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1);font-family:\'Schibsted Grotesk\',sans-serif;color:#0f1115">' +
      '<div style="width:40px;height:4px;border-radius:2px;background:#D9DBE0;margin:0 auto 22px"></div>' +
      '<div style="display:flex;align-items:center;gap:18px"><span style="flex:none;width:64px;height:64px;border-radius:14px;background:#FFF4EA;display:grid;place-items:center;font:700 36px/1 \'Noto Serif JP\',serif;color:#C2410C">' + x.g(44) + '</span>' +
      '<span style="display:flex;flex-direction:column;gap:4px"><span style="font-weight:600;font-size:18px">' + x.r + '</span><span style="font-size:15px;line-height:1.45;color:#4a505b">' + x.m + '</span></span></div>' +
      '<button type="button" style="margin-top:24px;width:100%;height:48px;border:0;border-radius:12px;background:#F1F2F4;color:#0f1115;font:500 16px/1 \'Schibsted Grotesk\',sans-serif;cursor:pointer">Close</button></div>';
    document.body.appendChild(sheet);
    var panel = sheet.firstChild;
    sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.tagName === 'BUTTON') closeSheet(); });
    requestAnimationFrame(function () { sheet.style.background = 'rgba(15,17,21,.35)'; panel.style.transform = 'translateY(0)'; });
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
  }
  function closeSheet(now) {
    if (!sheet) return; var s = sheet; sheet = null;
    if (now) { s.remove(); return; }
    s.style.background = 'rgba(15,17,21,0)'; s.firstChild.style.transform = 'translateY(100%)';
    setTimeout(function () { s.remove(); }, 320);
  }
  document.addEventListener('touchstart', function (e) {
    lastTouch = Date.now();
    var t = e.target.closest && e.target.closest('[data-kanji]'); if (!t || !isMobile()) return;
  }, { passive: true });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-kanji]'); if (!t || !isMobile()) return;
    e.preventDefault(); e.stopPropagation(); openSheet(t);
  }, true);
  document.addEventListener('touchend', function () { lastTouch = Date.now(); }, { passive: true });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('[data-kanji]') && isMobile()) e.preventDefault(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  document.addEventListener('mouseover', function (e) {
    if (Date.now() - lastTouch < 1000 || isMobile()) return;
    var t = e.target.closest && e.target.closest('[data-kanji]');
    if (t === cur) return; cur = t;
    if (t) { t.removeAttribute('title'); show(t); } else hide();
  });
  document.addEventListener('focusin', function (e) { if (isMobile()) return; var t = e.target.closest && e.target.closest('[data-kanji]'); if (t) show(t); });
  document.addEventListener('focusout', hide);
  window.addEventListener('scroll', hide, { passive: true, capture: true });
})();
