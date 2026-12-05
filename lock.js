/* ============================================================
   CASE STUDY LOCKS
   ------------------------------------------------------------
   1. Set PASSWORD to whatever you want to share.
   2. Set a case study to true to lock it, false to open it.
   That's it. One password unlocks all locked case studies,
   and it's remembered on that visitor's browser.
   ============================================================ */
window.KLOCK = {
  PASSWORD: 'shenron',
  locked: {
    'infinity-withdrawals': false,
    'infinity-invoicing':   false,
    'pills-code':           false
  },
  contact: 'kvnkmr449@gmail.com'
};
/* ===================== nothing to edit below ===================== */

(function () {
  var C = window.KLOCK;
  var FILES = {
    'infinity-withdrawals': ['infinity-withdrawals', 'Infinity Case Study v2.dc.html'],
    'infinity-invoicing': ['infinity-invoicing', 'Infinity Invoicing Case Study.dc.html'],
    'pills-code': ['pills-code', 'Pills Code Case Study.dc.html']
  };
  var KEY = 'kUnlock';
  function sig(p) { var h = 0; p = String(p); for (var i = 0; i < p.length; i++) h = (h * 31 + p.charCodeAt(i)) | 0; return 'v1-' + h; }
  function unlocked() { try { return localStorage.getItem(KEY) === sig(C.PASSWORD); } catch (e) { return false; } }

  C.isLocked = function (id) { return !!C.locked[id] && !unlocked(); };
  C.idFor = function (href) {
    href = decodeURIComponent(href || '');
    for (var id in FILES) { if (FILES[id].some(function (n) { return href.indexOf(n) !== -1; })) return id; }
    return null;
  };

  var here = C.idFor(location.pathname);
  if (!here || !C.isLocked(here)) return;

  var root = document.documentElement, prev = root.style.overflow;
  root.style.overflow = 'hidden';
  var ov = document.createElement('div');
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'klock-h');
  ov.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#FFFFFF;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;font-family:"Schibsted Grotesk",system-ui,sans-serif;color:#0f1115';
  ov.innerHTML =
    '<form id="klock-f" style="width:100%;max-width:400px;display:flex;flex-direction:column;gap:0" autocomplete="off">' +
      '<div style="width:44px;height:44px;border-radius:50%;background:#F1EFEC;display:grid;place-items:center;margin-bottom:22px">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0f1115" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' +
      '</div>' +
      '<h1 id="klock-h" style="margin:0 0 10px;font:400 30px/1.2 Newsreader,Georgia,serif;letter-spacing:-.01em">This case study is password protected.</h1>' +
      '<p style="margin:0 0 26px;font-size:16px;line-height:1.55;color:#5f6672">It covers work under NDA. Write to <a href="mailto:' + C.contact + '?subject=Password%20for%20your%20case%20study" style="color:#0f1115;text-decoration:underline;text-underline-offset:3px">' + C.contact + '</a> and I’ll share the password.</p>' +
      '<label for="klock-i" style="font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#5f6672;margin-bottom:8px">Password</label>' +
      '<div style="display:flex;gap:8px">' +
        '<input id="klock-i" type="password" required style="flex:1;min-width:0;height:48px;padding:0 16px;border:1px solid #DFE4EE;border-radius:999px;font-family:inherit;font-size:16px;color:#0f1115;outline:none;background:#fff;transition:border-color .2s,box-shadow .2s">' +
        '<button type="submit" style="height:48px;padding:0 22px;border:0;border-radius:999px;background:#0f1115;color:#fff;font-family:inherit;font-size:15px;font-weight:600;cursor:pointer">Unlock</button>' +
      '</div>' +
      '<p id="klock-e" role="alert" style="margin:10px 0 0 16px;min-height:20px;font-size:14px;color:#B42318"></p>' +
      '<a href="/" id="klock-b" style="margin-top:22px;font-size:15px;font-weight:600;color:#0f1115;text-decoration:none">← Back to work</a>' +
    '</form>';
  (document.body || root).appendChild(ov);

  var f = ov.querySelector('#klock-f'), i = ov.querySelector('#klock-i'), e = ov.querySelector('#klock-e');
  if (!/^https?:$/.test(location.protocol) || /\.dc\.html/.test(location.pathname)) ov.querySelector('#klock-b').href = 'Portfolio Home v2.dc.html';
  i.addEventListener('focus', function () { i.style.borderColor = '#0f1115'; i.style.boxShadow = '0 0 0 4px #F1EFEC'; });
  i.addEventListener('blur', function () { i.style.borderColor = '#DFE4EE'; i.style.boxShadow = 'none'; });
  setTimeout(function () { i.focus(); }, 50);
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (i.value === String(C.PASSWORD)) {
      try { localStorage.setItem(KEY, sig(C.PASSWORD)); } catch (x) {}
      ov.style.transition = 'opacity .25s'; ov.style.opacity = '0';
      root.style.overflow = prev;
      setTimeout(function () { ov.remove(); }, 260);
    } else {
      e.textContent = 'That’s not it. Try again.';
      i.style.borderColor = '#B42318'; i.select();
    }
  });
})();
