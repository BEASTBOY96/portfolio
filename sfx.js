window.KSFX = window.KSFX || (() => {
  let ctx;
  const ac = () => { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = ctx || new AC(); if (ctx.state !== 'running') ctx.resume(); return ctx.state === 'running' ? ctx : null; };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { try { ac(); } catch (e) {} }, { passive: true }));
  const noise = (c, secs) => { const len = Math.floor(c.sampleRate * secs), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
  const tone = (c, type, f, t, dur, vol, f2) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05); };
  return {
    blip(f = 1400) { try { const c = ac(); if (!c) return; tone(c, 'square', f, c.currentTime, 0.06, 0.05); } catch (e) {} },
    chime(n = 1) { try { const c = ac(); if (!c) return; const t = c.currentTime, base = 660 * Math.pow(2, (n - 1) / 12); [0, 4, 7].forEach((s, i) => tone(c, 'sine', base * Math.pow(2, s / 12), t + i * 0.07, 0.5, 0.12)); } catch (e) {} },
    fanfare() { try { const c = ac(); if (!c) return; const t = c.currentTime; [0, 4, 7, 12, 16].forEach((s, i) => tone(c, 'triangle', 523 * Math.pow(2, s / 12), t + i * 0.09, 0.9, 0.12)); } catch (e) {} },
    pop() { try { const c = ac(); if (!c) return; tone(c, 'sine', 380, c.currentTime, 0.12, 0.18, 900); } catch (e) {} },
    thud() { try { const c = ac(); if (!c) return; const t = c.currentTime; tone(c, 'sine', 140, t, 0.25, 0.35, 50); const n = noise(c, 0.08), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.25; n.connect(f).connect(g).connect(c.destination); n.start(t); } catch (e) {} },
    charge() {
      try {
        const c = ac(); if (!c) return () => {};
        const t = c.currentTime, m = c.createGain(); m.gain.setValueAtTime(0, t); m.gain.linearRampToValueAtTime(0.22, t + 0.2); m.connect(c.destination);
        const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(520, t + 1.5);
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(3000, t + 1.5);
        const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 14; lg.gain.value = 0.08; lfo.connect(lg).connect(m.gain);
        const n = noise(c, 2), nf = c.createBiquadFilter(), ng = c.createGain(); nf.type = 'bandpass'; nf.frequency.setValueAtTime(800, t); nf.frequency.exponentialRampToValueAtTime(5000, t + 1.5); ng.gain.value = 0.25;
        o.connect(lp).connect(m); n.connect(nf).connect(ng).connect(m); [o, lfo, n].forEach(x => x.start(t));
        return () => { const e = c.currentTime; m.gain.cancelScheduledValues(e); m.gain.setValueAtTime(m.gain.value, e); m.gain.linearRampToValueAtTime(0, e + 0.15); setTimeout(() => [o, lfo, n].forEach(x => { try { x.stop(); } catch (er) {} }), 250); };
      } catch (e) { return () => {}; }
    },
    whoosh() { try { const c = ac(); if (!c) return; const t = c.currentTime, n = noise(c, 0.9), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3500, t + 0.6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t + 0.85); n.connect(f).connect(g).connect(c.destination); n.start(t); } catch (e) {} },
    zap() { try { const c = ac(); if (!c) return; const t = c.currentTime; tone(c, 'sawtooth', 220, t, 0.35, 0.12, 1800); const n = noise(c, 0.4), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'highpass'; f.frequency.value = 2000; g.gain.setValueAtTime(0.2, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4); n.connect(f).connect(g).connect(c.destination); n.start(t); } catch (e) {} },
    ping() { try { const c = ac(); if (!c) return; tone(c, 'sine', 1760, c.currentTime, 0.35, 0.08); } catch (e) {} },
    blast() { try { const c = ac(); if (!c) return; const t = c.currentTime, n = noise(c, 1.4), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(6000, t); f.frequency.exponentialRampToValueAtTime(120, t + 1.3); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.3); n.connect(f).connect(g).connect(c.destination); n.start(t); tone(c, 'sine', 90, t, 1, 0.4, 40); } catch (e) {} }
  };
})();
