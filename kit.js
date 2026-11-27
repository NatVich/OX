// Paper Games: shared helpers — saving, sounds, confetti, animation restarts and the game piece drawing.
(() => {
  const store = {
    load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } },
    save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ } }
  };

  const SOUND_KEY = 'paper-games-sound';
  let soundOn = store.load(SOUND_KEY);
  if (typeof soundOn !== 'boolean') soundOn = true;

  // Short tones made in the browser. They only play after the player has tapped something.
  let ac;
  function tone(freq, at, dur, vol = 0.12, type = 'triangle') {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(ac.destination);
    o.start(at); o.stop(at + dur + 0.05);
  }
  function sweep(from, to, at, dur, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(ac.destination);
    o.start(at); o.stop(at + dur + 0.05);
  }
  function sfx(kind, delay = 0) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + 0.01 + delay;
      if (kind === 'b') tone(660, t, 0.1);
      else if (kind === 'r') tone(440, t, 0.1);
      else if (kind === 'pick') tone(880, t, 0.06, 0.06);
      else if (kind === 'drop') { tone(180, t, 0.16, 0.16, 'sine'); tone(360, t, 0.05, 0.05); }
      else if (kind === 'capture') { tone(520, t, 0.08); tone(780, t + 0.08, 0.12); }
      else if (kind === 'king') [784, 988, 1175].forEach((f, i) => tone(f, t + i * 0.08, 0.14, 0.1));
      else if (kind === 'nope') tone(196, t, 0.14, 0.07);
      else if (kind === 'erase') sweep(900, 260, t, 0.3, 0.05);
      else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, t + 0.15 + i * 0.1, 0.18));
      else if (kind === 'lose') [392, 330, 262].forEach((f, i) => tone(f, t + 0.15 + i * 0.15, 0.22, 0.1));
      else if (kind === 'draw') [440, 440].forEach((f, i) => tone(f, t + 0.15 + i * 0.16, 0.12, 0.08));
    } catch (e) { /* no audio available */ }
  }

  // Wire up a "Sound on / Sound off" button. The choice is shared by all the games.
  function bindSound(btn) {
    const show = () => { btn.setAttribute('aria-pressed', String(soundOn)); btn.textContent = soundOn ? 'Sound on' : 'Sound off'; };
    btn.addEventListener('click', () => { soundOn = !soundOn; store.save(SOUND_KEY, soundOn); show(); sfx('pick'); });
    show();
  }

  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Restart a one-shot CSS animation by taking its class off and putting it back.
  const ONE_SHOT = ['bump', 'drop', 'nope', 'nudge', 'shrug', 'swap'];
  function replay(el, cls) {
    if (!el) return;
    el.classList.remove(...ONE_SHOT);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  // A burst of little blue and red discs from the middle of an element.
  let fxRaf;
  function confetti(fromEl) {
    if (reduceMotion()) return;
    const cv = document.getElementById('fx');
    if (!cv) return;
    const ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1;
    const W = window.innerWidth, H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cs = getComputedStyle(document.documentElement);
    const cols = [cs.getPropertyValue('--x').trim(), cs.getPropertyValue('--o').trim(), cs.getPropertyValue('--gold').trim()];
    const r = fromEl.getBoundingClientRect();
    const bits = Array.from({ length: 56 }, (_, i) => ({
      c: cols[i % 3], x: r.left + r.width / 2, y: r.top + r.height / 2,
      vx: (Math.random() - 0.5) * 13, vy: -4 - Math.random() * 10, s: 4 + Math.random() * 6, ring: Math.random() < 0.4
    }));
    const t0 = performance.now(), life = 1900;
    cancelAnimationFrame(fxRaf);
    const frame = now => {
      const el = now - t0;
      ctx.clearRect(0, 0, W, H);
      if (el > life) return;
      ctx.globalAlpha = Math.max(0, 1 - el / life);
      ctx.lineWidth = 2.5;
      for (const b of bits) {
        b.vy += 0.35; b.x += b.vx; b.y += b.vy;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.s, 0, Math.PI * 2);
        if (b.ring) { ctx.strokeStyle = b.c; ctx.stroke(); } else { ctx.fillStyle = b.c; ctx.fill(); }
      }
      fxRaf = requestAnimationFrame(frame);
    };
    fxRaf = requestAnimationFrame(frame);
  }

  // A game piece: a marker-filled disc with a hand-drawn edge, plus a crown for a king.
  const EDGE = 'M50 7 C 75 6, 94 25, 93 50 C 92 76, 74 94, 49 93 C 24 92, 6 74, 7 49 C 8 25, 26 8, 53 8';
  const CROWN = 'M28 63 L31 37 L42 50 L50 31 L58 50 L69 37 L72 63 Z';
  function disc(p, king = false, cls = '', style = '') {
    return `<svg class="disc ${p} ${cls}" viewBox="0 0 100 100" data-p="${p}"${style ? ` style="${style}"` : ''} aria-hidden="true">`
      + `<circle cx="50" cy="50" r="40" fill="currentColor"/><circle class="ring" cx="50" cy="50" r="27"/>`
      + `<path class="edge" d="${EDGE}"/>${king ? `<path class="crown" d="${CROWN}"/>` : ''}</svg>`;
  }

  const rand = a => a[Math.floor(Math.random() * a.length)];

  window.Kit = { store, sfx, bindSound, reduceMotion, replay, confetti, disc, rand };
})();
