window.KMute = window.KMute || (() => {
  let muted = false;
  try { muted = localStorage.getItem('kSoundOff') === '1'; } catch (e) {}
  const media = new Set(), ctxs = new Set();
  const MP = HTMLMediaElement.prototype, play = MP.play;
  MP.play = function () { media.add(this); if (muted) this.muted = true; return play.apply(this, arguments); };
  const Orig = window.AudioContext || window.webkitAudioContext;
  if (Orig) {
    const resume = Orig.prototype.resume;
    Orig.prototype.resume = function () { return muted ? Promise.resolve() : resume.apply(this, arguments); };
    const Wrapped = class extends Orig { constructor(...a) { super(...a); ctxs.add(this); if (muted) this.suspend(); } };
    window.AudioContext = Wrapped; if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
  }
  const set = (m, fromStorage) => {
    m = !!m; if (m === muted && fromStorage) return;
    muted = m;
    if (!fromStorage) try { if (localStorage.getItem('kSoundOff') !== (muted ? '1' : '0')) localStorage.setItem('kSoundOff', muted ? '1' : '0'); } catch (e) {}
    media.forEach(a => { a.muted = muted; });
    ctxs.forEach(c => { try { muted ? c.suspend() : c.resume(); } catch (e) {} });
    window.dispatchEvent(new CustomEvent('kmute', { detail: muted }));
  };
  const ICON = m => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/>' + (m ? '<path d="M16 9.5l5 5M21 9.5l-5 5"/>' : '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11"/>') + '</svg>';
  const mount = () => {
    if (document.getElementById('k-mute-fab')) return;
    const b = document.createElement('button');
    b.id = 'k-mute-fab'; b.type = 'button';
    b.style.cssText = 'position:fixed;right:clamp(16px,2.5vw,32px);bottom:clamp(16px,2.5vw,32px);z-index:1500;display:flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:1px solid #E7E2DA;border-radius:50%;background:#fff;color:#0f1115;box-shadow:0 4px 14px rgba(15,17,21,.12);cursor:pointer;transition:opacity .25s,transform .25s,background .2s,color .2s,border-color .2s';
    const paint = () => { b.innerHTML = ICON(muted); const l = muted ? 'Unmute sounds' : 'Mute sounds'; b.setAttribute('aria-label', l); b.title = l; b.setAttribute('aria-pressed', muted ? 'true' : 'false'); };
    b.addEventListener('click', e => { e.stopPropagation(); set(!muted); });
    window.addEventListener('kmute', paint); paint();
    let raf = 0;
    const place = () => { raf = 0;
      const dragon = !!document.querySelector('[aria-label="The dragon appears"]');
      const nearEnd = !dragon && window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 420 && document.documentElement.scrollHeight > window.innerHeight + 200;
      b.style.opacity = nearEnd ? '0' : '1'; b.style.pointerEvents = nearEnd ? 'none' : 'auto'; b.style.transform = nearEnd ? 'translateY(12px)' : 'none';
      b.style.background = dragon ? 'rgba(255,255,255,.08)' : '#fff'; b.style.color = dragon ? '#fff' : '#0f1115'; b.style.borderColor = dragon ? 'rgba(255,255,255,.25)' : '#E7E2DA';
    };
    const q = () => { if (!raf) raf = requestAnimationFrame(place); };
    window.addEventListener('scroll', q, { passive: true }); window.addEventListener('resize', q);
    new MutationObserver(q).observe(document.body, { childList: true, subtree: true });
    document.body.appendChild(b); place();
    let seen = false; try { seen = localStorage.getItem('kSoundModal') === '1'; } catch (e) {}
    if (/[?&]soundintro\b/.test(location.search)) seen = false;
    const intro = () => {
      if (document.getElementById('k-sound-hint')) return;
      const t = document.createElement('div');
      t.id = 'k-sound-hint';
      t.style.cssText = 'position:fixed;inset:0;z-index:2000;display:grid;place-items:center;padding:20px;background:rgba(15,17,21,.45);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .3s';
      t.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="k-sh-t" style="width:100%;max-width:400px;box-sizing:border-box;background:#fff;border-radius:18px;padding:28px 28px 22px;box-shadow:0 24px 70px rgba(15,17,21,.22);display:flex;flex-direction:column;text-align:left;font-family:\'Schibsted Grotesk\',system-ui,sans-serif;transform:translateY(8px);transition:transform .3s">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:18px;color:#B42318;font:600 12px/1 \'Schibsted Grotesk\',sans-serif;letter-spacing:.1em;text-transform:uppercase"><span aria-hidden="true" style="display:flex">' + ICON(false).replace('width="20" height="20"', 'width="16" height="16"') + '</span>Before you start</div>' +
        '<h2 id="k-sh-t" style="margin:0 0 12px;font:400 38px/1.05 Newsreader,serif;letter-spacing:-.01em;color:#0f1115">Best with <em style="font-style:italic">sound</em>.</h2>' +
        '<p style="margin:0;font-size:15px;line-height:1.55;color:#5f6672;text-wrap:pretty">Short sounds play as you interact. You can mute them anytime from the button in the corner.</p>' +
        '<div style="display:flex;align-items:center;justify-content:flex-end;gap:6px;margin-top:26px;padding-top:18px;border-top:1px solid #EFECE7">' +
        '<button type="button" data-k="mute" style="all:unset;cursor:pointer;padding:12px 16px;border-radius:999px;color:#5f6672;font:500 15px/1 \'Schibsted Grotesk\',sans-serif">Mute</button>' +
        '<button type="button" data-k="go" style="all:unset;cursor:pointer;padding:12px 20px;border-radius:999px;background:#0f1115;color:#fff;font:500 15px/1 \'Schibsted Grotesk\',sans-serif">Continue with sound</button>' +
        '</div></div>';
      const box = t.firstChild;
      const done = (mute) => { try { localStorage.setItem('kSoundModal', '1'); } catch (e) {} if (mute) set(true); t.style.opacity = '0'; setTimeout(() => { t.remove(); pointTo(mute); }, 300); document.removeEventListener('keydown', esc); };
      const pointTo = (mute) => {
        const fab = document.getElementById('k-mute-fab'); if (!fab) return;
        const r = fab.getBoundingClientRect();
        const tip = document.createElement('div');
        tip.setAttribute('role', 'status');
        tip.style.cssText = 'position:fixed;z-index:1600;right:' + (window.innerWidth - r.right) + 'px;bottom:' + (window.innerHeight - r.top + 14) + 'px;max-width:min(260px,calc(100vw - 32px));box-sizing:border-box;padding:12px 14px;background:#0f1115;color:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(15,17,21,.22);font:400 14px/1.4 "Schibsted Grotesk",system-ui,sans-serif;opacity:0;transform:translateY(6px);transition:opacity .25s,transform .25s;pointer-events:none';
        tip.innerHTML = (mute ? 'Sound is off. Turn it on here anytime.' : 'Mute or unmute sound here anytime.') + '<span aria-hidden="true" style="position:absolute;right:16px;bottom:-6px;width:12px;height:12px;background:#0f1115;transform:rotate(45deg);border-radius:2px"></span>';
        document.body.appendChild(tip);
        const ring = fab.animate([{ boxShadow: '0 0 0 0 rgba(15,17,21,.35)' }, { boxShadow: '0 0 0 12px rgba(15,17,21,0)' }], { duration: 1100, iterations: 3 });
        void tip.offsetHeight; tip.style.opacity = '1'; tip.style.transform = 'none';
        const hide = () => { tip.style.opacity = '0'; tip.style.transform = 'translateY(6px)'; setTimeout(() => tip.remove(), 250); try { ring.cancel(); } catch (e) {} };
        setTimeout(hide, 3800);
      };
      const esc = (ev) => { if (ev.key === 'Escape') done(false); };
      t.querySelector('[data-k="go"]').addEventListener('click', () => done(false));
      t.querySelector('[data-k="mute"]').addEventListener('click', () => done(true));
      document.addEventListener('keydown', esc);
      document.body.appendChild(t);
      void t.offsetHeight; t.style.opacity = '1'; box.style.transform = 'none'; t.querySelector('[data-k="go"]').focus();
    };
    if (!seen) setTimeout(intro, 1800);
    window.addEventListener('ksoundintro', intro);
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  return { get: () => muted, set, toggle: () => set(!muted) };
})();
