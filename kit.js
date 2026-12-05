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
      else if (kind === 'step') tone(620, t, 0.05, 0.05);
      else if (kind === 'roll') [0, 0.07, 0.14, 0.21, 0.28, 0.35].forEach(d => tone(260 + Math.random() * 360, t + d, 0.04, 0.05));
      else if (kind === 'climb') [523, 587, 659, 698, 784, 880].forEach((f, i) => tone(f, t + i * 0.08, 0.1, 0.08));
      else if (kind === 'slide') sweep(760, 150, t, 0.8, 0.07);
      else if (kind === 'splash') { sweep(1300, 280, t, 0.28, 0.05); tone(180, t, 0.1, 0.04, 'sine'); }
      else if (kind === 'boom') { tone(90, t, 0.35, 0.22, 'sine'); sweep(420, 70, t, 0.32, 0.1); }
      else if (kind === 'right') { tone(784, t, 0.09); tone(988, t + 0.08, 0.12); }
      else if (kind === 'melt') sweep(620, 210, t, 0.4, 0.06);
      else if (kind === 'erase') sweep(900, 260, t, 0.3, 0.05);
      else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, t + 0.15 + i * 0.1, 0.18));
      else if (kind === 'lose') [392, 330, 262].forEach((f, i) => tone(f, t + 0.15 + i * 0.15, 0.22, 0.1));
      else if (kind === 'draw') [440, 440].forEach((f, i) => tone(f, t + 0.15 + i * 0.16, 0.12, 0.08));
    } catch (e) { /* no audio available */ }
  }

  // A musical note, for games that play tunes.
  function note(freq, dur = 0.3, delay = 0) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      tone(freq, ac.currentTime + 0.01 + delay, dur, 0.14);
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

  // ---- Shared flow for turn-based games ----
  // A game supplies its board, rules and computer player. This handles the rest: 2 players or
  // vs computer, levels, saved scores, whose turn it is, the message area, and the next round.
  //
  // cfg: key, notes {easy, medium, hard}, setup(S), load(S, saved) -> bool, draw(S, info, G),
  //      apply(S, move, G) -> { again, wait, after, note, last }, result(S) -> null | { p },
  //      fresh(S), cpuMove(S, level), and optionally canMove(S, p), tally(S), note(S, G),
  //      cpuDelay(S), onEnd(S, result), eraseMs.
  function game(cfg) {
    const $ = id => document.getElementById(id);
    const mainEl = document.querySelector('main'), statusEl = $('status'), boardEl = $('board');
    const NAME = { b: 'Blue', r: 'Red' };
    const other = p => p === 'b' ? 'r' : 'b';
    const blankScore = () => ({ b: 0, r: 0, D: 0 });
    let S, busy = false, erasing = false, enter = true, autoTimer, cpuTimer, waitTimer;
    let countdown = 0, endedAt = 0, statusKey = '', round = 0, flash = '', tallyEls = null;
    const levels = !cfg.noLevels;   // a game of pure luck has no computer levels
    const SCORE_KEYS = levels ? ['2p', 'easy', 'medium', 'hard'] : ['2p', 'cpu'];
    const scoreKey = () => S.mode === 'cpu' ? (levels ? S.level : 'cpu') : '2p';
    const score = () => S.scores[scoreKey()];
    const cpuTurn = () => S.mode === 'cpu' && S.turn === 'r';
    const canAct = () => !busy && !erasing && !S.over && !cpuTurn();
    const save = () => store.save(cfg.key, S);
    const passNote = p => S.mode === 'cpu'
      ? (p === 'b' ? 'You can’t move, so the computer goes again.' : 'The computer can’t move, so you go again.')
      : `${NAME[p]} can’t move, so ${NAME[other(p)]} goes again.`;

    const G = {
      get S() { return S; },
      NAME, other, cpuTurn, canAct, play, start,
      // Call first in a tap handler. False means ignore the tap (any feedback is already given).
      guard() {
        if (erasing || busy || S.over) return false;
        if (cpuTurn()) { replay(statusEl.querySelector('.big'), 'nudge'); sfx('nope'); return false; }
        return true;
      },
      nope(el) { replay(el, 'nope'); sfx('nope'); },
      say(text) { flash = text; renderStatus(); },
      who: p => S.mode === 'cpu' ? (p === 'b' ? 'you' : 'the computer') : NAME[p]
    };

    // Play a move for whoever's turn it is (the player's tap or the computer's choice).
    function play(m) {
      const r = cfg.apply(S, m, G) || {};
      flash = r.note || '';
      busy = true;
      render(r.last);
      save();   // keep the move even if the page reloads during its animation
      const done = () => {
        if (r.after) { const n = r.after(S); if (typeof n === 'string') flash = n; }
        const res = cfg.result(S);
        if (res) { finish(res); return; }
        if (!r.again) S.turn = other(S.turn);
        if (cfg.canMove && !cfg.canMove(S, S.turn)) { flash = passNote(S.turn); S.turn = other(S.turn); }
        busy = false;
        render(); save(); maybeCpu();
      };
      clearTimeout(waitTimer);
      if (r.wait) waitTimer = setTimeout(done, r.wait); else done();
    }

    function finish(res) {
      S.over = { p: res.p };
      score()[res.p || 'D']++;
      S.nextStarter = res.p ? other(res.p) : other(S.starter);
      endedAt = Date.now(); busy = false; flash = '';
      render(); save();
      replay($(res.p ? 'n-' + res.p : 'n-d'), 'bump');
      const cpu = S.mode === 'cpu';
      if (!res.p) {
        if (cpu && levels && S.level === 'hard') { sfx('win'); confetti(boardEl); }   // a draw against Hard counts as a win
        else { sfx('draw'); replay(boardEl, 'shrug'); }
        scheduleNext();
      } else if (cpu && res.p === 'r') sfx('lose');
      else { sfx('win'); confetti(boardEl); }
      if (cfg.onEnd) cfg.onEnd(S, res);
    }

    function renderScores() {
      const cpu = S.mode === 'cpu', sc = score();
      $('lbl-b').textContent = cpu ? 'You' : 'Blue';
      $('lbl-r').textContent = cpu ? 'Computer' : 'Red';
      $('n-b').textContent = sc.b; $('n-r').textContent = sc.r;
      if ($('n-d')) $('n-d').textContent = sc.D;
      $('score-b').classList.toggle('turn', !S.over && S.turn === 'b');
      $('score-r').classList.toggle('turn', !S.over && S.turn === 'r');
    }

    function renderTally() {
      const el = $('tally');
      if (!el || !cfg.tally) return;
      const t = cfg.tally(S);
      if (!tallyEls) {
        el.innerHTML = `<span class="tl b">${disc('b')}<b></b></span><span class="unit"></span><span class="tl r"><b></b>${disc('r')}</span>`;
        tallyEls = { b: el.querySelector('.tl.b b'), r: el.querySelector('.tl.r b'), unit: el.querySelector('.unit') };
      }
      for (const p of ['b', 'r']) {
        const old = tallyEls[p].textContent, now = String(t[p]);
        if (old === now) continue;
        tallyEls[p].textContent = now;
        if (old !== '' && +now > +old) replay(tallyEls[p], 'bump');
      }
      tallyEls.unit.textContent = t.unit;
      el.setAttribute('aria-label', `${t.unit}: ${S.mode === 'cpu' ? 'you' : 'Blue'} ${t.b}, ${S.mode === 'cpu' ? 'computer' : 'Red'} ${t.r}`);
    }

    function renderControls() {
      const cpu = S.mode === 'cpu';
      $('mode-2p').setAttribute('aria-pressed', String(!cpu));
      $('mode-cpu').setAttribute('aria-pressed', String(cpu));
      if (!levels) return;
      $('level').hidden = !cpu;
      for (const l of ['easy', 'medium', 'hard']) $('lvl-' + l).setAttribute('aria-pressed', String(S.level === l));
      $('level-note').textContent = cfg.notes[S.level];
    }

    // The big piece above the board is only rebuilt when the situation changes,
    // so each entrance animation plays once.
    function renderStatus() {
      const over = S.over, cpu = S.mode === 'cpu', ct = cpuTurn();
      const kind = over ? (over.p ? 'win' : 'draw') : cfg.fresh(S) ? 'fresh' : 'turn';
      const key = [kind, over ? over.p : '', S.turn, S.mode, round].join('|');
      if (key !== statusKey) {
        statusKey = key;
        const big = (p, cls) => `<span class="big ${cls}">${disc(p)}</span>`;
        let html;
        if (kind === 'win') {
          const cpuWon = cpu && over.p === 'r';
          html = big(over.p, cpuWon ? 'spin' : 'jump party') + `<mark>${cpu ? (cpuWon ? 'Computer wins!' : 'You win!') : NAME[over.p] + ' wins!'}</mark>`;
        } else if (kind === 'draw') {
          html = big('b', 'small bonk-l') + big('r', 'small bonk-r') + `<mark>${cpu && levels && S.level === 'hard' ? 'Draw! Well played!' : 'Draw!'}</mark>`;
        } else if (kind === 'fresh') {
          html = big(S.turn, ct ? 'pop think' : 'pop bob') + `<span class="say">${cpu ? (ct ? 'Computer starts!' : 'You start!') : NAME[S.turn] + ' starts!'}</span>`;
        } else if (ct) {
          html = big('r', 'flip think') + `<span class="say">${cfg.cpuWord || 'Thinking'}<span class="dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></span>`;
        } else {
          html = big(S.turn, 'flip bob') + `<span class="say">${cpu ? 'Your turn' : NAME[S.turn] + '’s turn'}</span>`;
        }
        statusEl.innerHTML = html + `<span class="next${kind === 'win' ? ' tap' : ''}"></span>`;
      }
      let note = '';
      if (over && over.p) note = 'Tap the board to play again';
      else if (over) note = countdown > 0 ? `Next round in ${countdown}…` : '';
      else note = flash || (cfg.note ? cfg.note(S, G) : '');
      statusEl.querySelector('.next').textContent = note;
    }

    function render(last) {
      cfg.draw(S, { last, human: canAct(), fresh: enter }, G);
      enter = false;
      renderScores(); renderTally(); renderStatus(); renderControls();
    }

    function scheduleNext() {
      clearInterval(autoTimer);
      countdown = 3; renderStatus();
      autoTimer = setInterval(() => { countdown--; if (countdown <= 0) newRound(); else renderStatus(); }, 1000);
    }

    function maybeCpu() {
      clearTimeout(cpuTimer);
      if (erasing || busy || S.over || !cpuTurn()) return;
      cpuTimer = setTimeout(() => {
        if (erasing || busy || S.over || !cpuTurn()) return;
        const m = cfg.cpuMove(S, S.level);
        if (m != null) play(m);
      }, cfg.cpuDelay ? cfg.cpuDelay(S) : 650);
    }

    // Clear the old board away, then start fresh.
    function newRound() {
      clearInterval(autoTimer); clearTimeout(cpuTimer); clearTimeout(waitTimer);
      countdown = 0; busy = false; flash = '';
      if (erasing) return;   // already clearing; the fresh board picks up the latest settings
      if (!cfg.fresh(S) && !reduceMotion()) {
        erasing = true;
        mainEl.classList.add('erasing');
        sfx('erase');
        setTimeout(() => { erasing = false; mainEl.classList.remove('erasing'); resetBoard(); }, cfg.eraseMs || 500);
      } else resetBoard();
    }
    function resetBoard() {
      round++;
      S.starter = S.nextStarter || 'b';
      S.turn = S.starter;
      S.over = null;
      cfg.setup(S);
      enter = true;
      render(); save(); maybeCpu();
    }

    const dropScores = () => { for (const id of ['n-b', 'n-r', 'n-d']) replay($(id), 'drop'); };
    function setMode(m) {
      if (S.mode === m) return;
      S.mode = m; S.nextStarter = 'b';
      renderScores(); renderControls(); dropScores();
      newRound();
    }
    function setLevel(l) {
      if (S.level === l) return;
      S.level = l; S.nextStarter = 'b';
      renderScores(); renderControls(); dropScores();
      replay($('level-note'), 'swap');
      newRound();
    }

    $('reset').addEventListener('click', () => {
      S.scores[scoreKey()] = blankScore(); S.nextStarter = 'b';
      renderScores(); dropScores(); save();
      newRound();
    });
    $('mode-2p').addEventListener('click', () => setMode('2p'));
    $('mode-cpu').addEventListener('click', () => setMode('cpu'));
    if (levels) for (const l of ['easy', 'medium', 'hard']) $('lvl-' + l).addEventListener('click', () => setLevel(l));
    bindSound($('sound'));
    // After a win, a tap anywhere on the board starts the next round.
    boardEl.addEventListener('click', () => {
      if (S && S.over && S.over.p && !erasing && Date.now() - endedAt > 800) newRound();
    });

    // Build a clean state from saved data; a board that doesn't check out starts fresh.
    function normalize(d) {
      const s = {
        turn: 'b', starter: 'b', nextStarter: 'b', mode: '2p', level: 'medium', over: null,
        scores: Object.fromEntries(SCORE_KEYS.map(k => [k, blankScore()]))
      };
      cfg.setup(s);
      if (!d || typeof d !== 'object') return s;
      const P = v => v === 'b' || v === 'r' ? v : null;
      if (d.mode === 'cpu') s.mode = 'cpu';
      if (levels && cfg.notes[d.level]) s.level = d.level;
      for (const k of Object.keys(s.scores)) {
        const v = d.scores && d.scores[k];
        if (v) s.scores[k] = { b: +v.b || 0, r: +v.r || 0, D: +v.D || 0 };
      }
      for (const k of ['starter', 'nextStarter']) if (P(d[k])) s[k] = d[k];
      if (P(d.turn) && cfg.load(s, d)) {
        s.turn = d.turn;
        if (d.over && typeof d.over === 'object') s.over = { p: P(d.over.p) };
      } else {
        s.turn = s.starter;
        cfg.setup(s);
      }
      return s;
    }

    function start() {
      const hot = window.claude && window.claude.hot;
      if (hot && hot.snapshot) hot.snapshot(() => S);
      const boot = data => {
        S = normalize(data && data.scores ? data : store.load(cfg.key));
        enter = true;
        render();
        save();
        if (S.over && !S.over.p) scheduleNext();
        maybeCpu();
      };
      if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
    }

    return G;
  }

  // ---- Shared flow for "take a turn and beat the score" games ----
  // One player chases a best result for each level; two players take turns and the better result wins.
  // cfg: key, levels {easy, medium, hard: {note}}, better ('high' or 'low'), measure (label), fmt(value),
  //      intro {title, text}, intro2 (text for 2 players), start(who, level, info), stop(), idle(),
  //      and optionally pause(on) for games that run against the clock.
  function challenge(cfg) {
    const $ = id => document.getElementById(id);
    const NAME = { b: 'Blue', r: 'Red' }, other = p => p === 'b' ? 'r' : 'b';
    const LEVELS = Object.keys(cfg.levels), cap = s => s[0].toUpperCase() + s.slice(1);
    const val = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null;
    const d = store.load(cfg.key) || {}, sc = d.scores || {};
    const P = {
      mode: d.mode === '2p' ? '2p' : '1p',
      level: cfg.levels[d.level] ? d.level : 'medium',
      best: Object.fromEntries(LEVELS.map(l => [l, val(d.best && d.best[l])])),
      last: val(d.last),
      scores: { b: val(sc.b) || 0, r: val(sc.r) || 0, D: val(sc.D) || 0 },
      starter: d.starter === 'r' ? 'r' : 'b'
    };
    const save = () => store.save(cfg.key, P);
    const fmt = v => v == null ? '–' : cfg.fmt ? cfg.fmt(v) : String(v);
    const beats = (a, b) => b == null ? (cfg.better === 'low' || a > 0) : (cfg.better === 'low' ? a < b : a > b);
    const boardEl = $('board');
    let state = 'menu', who = 'b', round = 0, results = {}, action = null;

    function overlay({ title, big, text, btn, disc: dp, red }, act) {
      $('ov-title').textContent = title;
      $('ov-big').hidden = big == null; $('ov-big').textContent = big == null ? '' : big;
      $('ov-text').textContent = text || '';
      $('ov-disc').hidden = !dp; $('ov-disc').innerHTML = dp ? disc(dp) : '';
      $('ov-btn').textContent = btn;
      $('ov-btn').classList.toggle('red', !!red);
      $('overlay').hidden = false;
      action = act;
      renderControls();
      setTimeout(() => { if (!$('overlay').hidden) $('ov-btn').focus({ preventScroll: true }); }, 60);
    }
    function hide() { $('overlay').hidden = true; action = null; }

    function menu() {
      if ((state === 'play' || state === 'paused') && cfg.stop) cfg.stop();
      state = 'menu'; results = {}; round++;
      if (cfg.idle) cfg.idle();
      if (P.mode === '1p') overlay({ title: cfg.intro.title, text: cfg.intro.text, btn: 'Start' }, () => begin('b'));
      else overlay({ title: `${NAME[P.starter]} goes first`, text: cfg.intro2, btn: `Start ${NAME[P.starter]}’s turn`, disc: P.starter, red: P.starter === 'r' }, () => begin(P.starter));
      renderScores();
    }
    function begin(p) {
      who = p; state = 'play';
      hide();
      if (P.mode === '1p') $('n-b').textContent = fmt(0);
      renderScores(); renderControls();
      cfg.start(p, P.level, { round, first: !Object.keys(results).length });
    }
    // The game reports how a turn went. info: { text, success, title }
    function finish(value, info = {}) {
      if (state !== 'play') return;
      state = 'over';
      const text = info.text || '';
      if (P.mode === '1p') {
        P.last = value;
        const fresh = info.success !== false || cfg.better === 'high' ? beats(value, P.best[P.level]) : false;
        if (fresh) P.best[P.level] = value;
        save(); renderScores(fresh);
        const bestLine = !fresh && P.best[P.level] != null ? ` Your best on ${cap(P.level)} is ${fmt(P.best[P.level])}.` : '';
        overlay({ title: fresh ? 'New best!' : info.title || (info.success === false ? 'Game over' : 'Well done!'), big: fmt(value), text: text + bestLine, btn: 'Play again' }, () => { round++; results = {}; begin('b'); });
        if (fresh) { sfx('win'); confetti(boardEl); } else sfx(info.success === false ? 'lose' : 'draw');
        return;
      }
      results[who] = value;
      if (results[other(who)] == null) {
        state = 'between';
        overlay({ title: `${NAME[who]}: ${fmt(value)}`, text: `${text} Now it’s ${NAME[other(who)]}’s turn. Pass the device!`.trim(), btn: `Start ${NAME[other(who)]}’s turn`, disc: other(who), red: other(who) === 'r' }, () => begin(other(who)));
        sfx('draw');
        return;
      }
      const b = results.b, r = results.r;
      const w = b === r ? null : (cfg.better === 'low' ? (b < r ? 'b' : 'r') : (b > r ? 'b' : 'r'));
      P.scores[w || 'D']++;
      P.starter = other(P.starter);
      save(); renderScores();
      replay($(w ? 'n-' + w : 'n-d'), 'bump');
      overlay({ title: w ? `${NAME[w]} wins!` : 'It’s a draw!', text: `Blue ${fmt(b)}, Red ${fmt(r)}. ${NAME[P.starter]} goes first next time.`, btn: 'Play again', disc: w, red: w === 'r' }, () => { round++; results = {}; begin(P.starter); });
      if (w) { sfx('win'); confetti(boardEl); } else sfx('draw');
    }
    function togglePause() {
      if (!cfg.pause) return;
      if (state === 'play') { state = 'paused'; cfg.pause(true); overlay({ title: 'Paused', text: 'Take a break. The game will wait.', btn: 'Keep going' }, togglePause); }
      else if (state === 'paused') { state = 'play'; hide(); renderControls(); cfg.pause(false); }
    }

    function renderScores(bump) {
      const solo = P.mode === '1p';
      $('score').classList.toggle('duo', solo); $('score').classList.toggle('solo', solo);
      $('score-d').hidden = solo;
      if (solo) {
        $('lbl-b').textContent = cfg.measure;
        if (state !== 'play') $('n-b').textContent = fmt(P.last);
        $('lbl-r').textContent = `Best on ${cap(P.level)}`; $('n-r').textContent = fmt(P.best[P.level]);
        if (bump) replay($('n-r'), 'bump');
      } else {
        $('lbl-b').textContent = 'Blue'; $('lbl-r').textContent = 'Red';
        $('n-b').textContent = P.scores.b; $('n-r').textContent = P.scores.r; $('n-d').textContent = P.scores.D;
      }
      $('score-b').classList.toggle('turn', !solo && state === 'play' && who === 'b');
      $('score-r').classList.toggle('turn', !solo && state === 'play' && who === 'r');
    }
    function renderControls() {
      $('mode-1p').setAttribute('aria-pressed', String(P.mode === '1p'));
      $('mode-2p').setAttribute('aria-pressed', String(P.mode === '2p'));
      for (const l of LEVELS) $('lvl-' + l).setAttribute('aria-pressed', String(P.level === l));
      $('level-note').textContent = cfg.levels[P.level].note;
      const pause = $('pause');
      if (pause) {
        pause.textContent = state === 'paused' ? 'Keep going' : 'Pause';
        pause.setAttribute('aria-disabled', String(state !== 'play' && state !== 'paused'));
      }
    }

    $('ov-btn').addEventListener('click', () => { if (action) action(); });
    if ($('pause')) $('pause').addEventListener('click', togglePause);
    for (const m of ['1p', '2p']) $('mode-' + m).addEventListener('click', () => { if (P.mode === m) return; P.mode = m; save(); renderControls(); menu(); });
    for (const l of LEVELS) $('lvl-' + l).addEventListener('click', () => {
      if (P.level === l) return;
      P.level = l; save(); replay($('level-note'), 'swap'); renderControls(); menu();
    });
    $('reset').addEventListener('click', () => {
      if (P.mode === '1p') { P.best[P.level] = null; P.last = null; } else P.scores = { b: 0, r: 0, D: 0 };
      save(); renderScores();
      for (const id of ['n-b', 'n-r', 'n-d']) replay($(id), 'drop');
    });
    bindSound($('sound'));
    if (cfg.pause) {
      document.addEventListener('keydown', e => {
        if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && !e.ctrlKey && !e.metaKey && (state === 'play' || state === 'paused')) { e.preventDefault(); togglePause(); }
      });
      document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') togglePause(); });
    }

    return {
      get P() { return P; }, get state() { return state; }, get who() { return who; },
      NAME, other, fmt, finish, menu, pause: togglePause,
      ready() { renderControls(); menu(); },
      playing: () => state === 'play',
      live(v) { if (P.mode === '1p') $('n-b').textContent = fmt(v); }
    };
  }

  window.Kit = { store, sfx, note, bindSound, reduceMotion, replay, confetti, disc, rand, game, challenge };
})();
