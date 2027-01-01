/* 포춘 왁뿌: 부수는 10초의 승부. 체력 바(남은 왁스), 콤보, 약점, 필살기, 마지막 한 방. 부서지는 것은 모두 core.js의 진짜 금과 조각이다. */
{
  'use strict';
  const PI2 = Math.PI * 2, LONG = .95, FULL = .93, CHEER = [5, 10, 16, 24, 34, 50, 72], T = () => WakWords.t.fight, STEP = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24]; // STEP: 콤보가 오를수록 올라가는 음(배경음악과 같은 음계)
  window.WakFight = function (P) { // P: main.js가 빌려주는 것들
    const { $, snd, music, fx, calm, hum, shake } = P, need = n => $(n), bar = $('hpfill'), lag = $('hplag'), power = $('power'), weakEl = $('weak'), comboEl = $('combo'); let s = null, shoutT = 0;
    const now = () => P.clock(), learn = () => P.learn ? P.learn() : null; // learn: 처음 온 손님의 5초면 { weak 약점을 보여 줄까, cap 게이지가 찰 수 있는 만큼, last 필살기를 쓸 수 있나 }
    function start() { s = { combo: 0, best: 0, last: -9, gauge: 0, used: 0, weak: null, next: .35, lag: 1, seen: -1, cheer: 0, hits: 0, crits: 0, wind: 0, ko: 0, told: 0 }; comboEl.hidden = true; weakEl.hidden = true; power.className = ''; $('hpname').textContent = P.ball().name; bar.style.transform = lag.style.transform = 'scaleX(1)'; gauge(0); }
    function gauge(add) { const L = learn(); s.gauge = Math.min(L ? L.cap : 1, s.gauge + add); $('pfill').style.width = (s.gauge * 100).toFixed(1) + '%'; const full = s.gauge >= 1; if (full && !power.className) { power.className = 'full'; $('pname').textContent = P.ball().special.name + '!'; $('psay').textContent = T().ready; snd.play('sys', 'ready'); hum(35); } else if (!full) { $('pname').textContent = T().name; $('psay').textContent = s.crits < 2 && !(P.knows && P.knows('weak')) ? T().aim : Math.floor(s.gauge * 100) + '%'; } }
    function shout(t, cls = '', ms = 700) { // 크게 터지는 글자. 볼을 오래 가리지 않는다
      const b = $('shout'); b.textContent = t; b.dataset.t = t; b.style.fontSize = `min(${cls === 'big' ? 27 : 21}vw,${(92 / Math.max(2.2, WakWords.em(t) * 1.09)).toFixed(1)}vw,15vh)`; b.className = ''; void b.offsetWidth; b.className = 'go ' + cls; b.style.animationDuration = ms + 'ms'; shoutT = now() + ms / 1000;
    }
    const lines = on => { document.body.dataset.rush = on && !calm ? 1 : 0; };
    /* ---------- 약점: 왁스가 남은 앞쪽, 금이 간 곳 가까이 ---------- */
    function aim(g) { let best = null, top = -1; for (let i = 0; i < 26; i++) { const c = g.shell.cells[Math.random() * g.N | 0]; if (!g.on[c.id]) continue; const w = g.toWorld(c.p); if (w[2] < .4 || Math.abs(w[0]) > .82) continue; let v = Math.random() * .8 + w[2] * .5; for (const { e } of c.edges) if (g.cracked[e]) v += .16; if (v > top) { top = v; best = c; } } return best; }
    function spot(g) { const v = P.view(), V = v.VP, q = g.toWorld(s.weak.c.p), k = V[3] * q[0] + V[7] * q[1] + V[11] * q[2] + V[15]; return [(V[0] * q[0] + V[4] * q[1] + V[8] * q[2] + V[12]) / k, (V[1] * q[0] + V[5] * q[1] + V[9] * q[2] + V[13]) / k, q[2]]; }
    /* ---------- 누를 때 ---------- */
    function hit(h, p) { // h: 볼에 닿은 자리(없으면 빗나감), p: 화면 자리
      const g = P.game(), t = now(), wax = h && g.on[h.cell]; let crit = false; if (s.weak && s.weak.t < .001) s.weak = null;
      if (s.weak) { const q = spot(g), v = P.view().cam, dx = (q[0] - p[0]) * v.w / v.h, dy = q[1] - p[1]; crit = Math.hypot(dx, dy) < 2 * Math.max(34, Math.min(46, P.size()[1] * .0575)) / P.size()[1]; }
      if (crit) { const c = s.weak.c.d; g.blast(d => { const k = d[0] * c[0] + d[1] * c[1] + d[2] * c[2]; return k > .93 ? (1 - k) * .6 : -1; }, .02, 1.1); g.sv += 2.6; g.yv += (Math.random() - .5) * 1.6; g.ov = [g.ov[0], g.ov[1] + 1.1, g.ov[2]]; s.crits++; if (s.crits === 2 && P.learnt) P.learnt('weak'); s.weak = null; s.next = t + .16; const w = g.toWorld(h ? h.p : [0, 0, 1]); fx.star(w, calm ? .5 : 1); snd.play('sys', 'weak', .9); shake(1, .06); P.stop(.075); hum(34); }
      if (!h && !crit) return; s.hits++; const since = t - s.last; if (wax || crit) { s.combo += crit ? 2 : 1; s.last = t; s.best = Math.max(s.best, s.combo); show(crit); gauge(crit ? .125 : .036 * Math.min(1, .12 + 3.5 * since)); snd.play('sys', 'note', .34 + Math.min(.4, s.combo * .012), 0, Math.pow(2, STEP[Math.min(STEP.length - 1, s.combo % 22 > 10 ? 21 - s.combo % 22 : s.combo % 22)] / 12)); }
      const c = CHEER[s.cheer]; if (c && s.combo >= c) { shout(T().cheer[s.cheer]); s.cheer++; snd.play('sys', 'hey', .5 + s.cheer * .07); fx.up([0, .2, 0], ['#ffffff', '#ffe14d', P.ball().fx.c[0]], 8 + s.cheer * 5); if (!calm) { g.ov = [0, 2.1, 0]; g.sv += 1.5; } }
    }
    function show(crit) { comboEl.hidden = s.combo < 2; $('cnum').textContent = s.combo; comboEl.style.setProperty('--k', Math.min(1.7, 1 + s.combo * .025).toFixed(3)); comboEl.className = ''; void comboEl.offsetWidth; comboEl.className = crit ? 'pop crit' : 'pop'; $('cword').textContent = crit ? T().weak : T().combo; }
    /* ---------- 필살기: 잠깐 숨을 고르고 한 번에 ---------- */
    function special() { if (P.phase() !== 'play' || s.gauge < 1 || s.wind || s.ko || learn() && !learn().last) return; const b = P.ball(), g = P.game(); s.used++; s.gauge = 0; s.told = 2; power.className = ''; gauge(0); shout(b.special.name + '!', 'big', 850); if (P.cry) P.cry(b.special.name + '!'); lines(true); s.weak = null; s.next = now() + .62; weakEl.hidden = true; snd.play('sys', 'power', 1); hum(20); s.to = rich(g); if (calm) { s.wind = .05; } else { s.wind = .26; P.slow(.22); g.sv -= 3; g.pain = 1; } P.film(b.special.name + '!'); }
    function rich(g) { let best = g.yaw, top = -1; for (let i = 0; i < 20; i++) { const y = g.yaw + (i - 10) * PI2 / 20, c = Math.cos(y), sn = Math.sin(y); let v = 0; for (const x of g.shell.cells) if (g.on[x.id]) { const z = x.d[2] * c - x.d[0] * sn; if (z > .1) v += x.area * z; } v *= 1 - .012 * Math.abs(i - 10); if (v > top) { top = v; best = y; } } return best; } // 왁스가 가장 많이 남은 쪽을 앞으로 돌린다
    function land() { const b = P.ball(), g = P.game(); g.smash(b.special.kind); P.slow(1); P.stop(.09); shake(2.2, .13); fx.star([0, .05, 1], calm ? .7 : 2.1); fx.boom([0, 0, .9], b.fx, 1.5); fx.ring([0, .05, 1], 1.5, '#ffffff', .42); hum(70); s.combo += 5; s.best = Math.max(s.best, s.combo); s.last = now(); show(false); setTimeout(() => lines(false), 420); }
    power.addEventListener('click', e => { if (!e.detail) special(); }); // 키보드·보조 기기
    power.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); special(); });
    /* ---------- 매 장면 ---------- */
    function step(dt) { // 놀이 중일 때만
      const g = P.game(), t = now(), p = g.peeled, W = innerWidth;
      if (s.wind) { g.yaw += (s.to - g.yaw) * Math.min(1, dt * 15); g.yv = 0; s.wind -= dt; if (s.wind <= 0) { s.wind = 0; g.yaw = s.to; g.pose(); land(); } }
      if (s.combo > 1) comboEl.lastElementChild.style.transform = 'scaleX(' + Math.max(0, 1 - (t - s.last) / LONG).toFixed(3) + ')';
      if (s.combo && t - s.last > LONG) { if (s.combo >= 5) comboEl.className = 'gone'; else comboEl.hidden = true; s.combo = 0; s.cheer = 0; }
      if (s.weak) { s.weak.t -= dt; if (s.weak.t <= 0 || !g.on[s.weak.c.id]) { s.weak = null; s.next = t + .12; } } const L = learn(); if (!s.weak && t > s.next && !s.ko && !(L && !L.weak)) { const c = aim(g); s.next = t + .3; if (c) { s.weak = { c, t: 2.3 }; weakEl.className = ''; void weakEl.offsetWidth; weakEl.className = 'on'; } }
      if (s.weak) { P.view().camera(); const q = spot(g), cv = P.size(); if (q[2] < .2) { s.weak = null; weakEl.hidden = true; } else { weakEl.hidden = false; weakEl.style.transform = `translate(${((q[0] + 1) / 2 * cv[0]).toFixed(1)}px,${((1 - q[1]) / 2 * cv[1]).toFixed(1)}px)`; } } else weakEl.hidden = true;
      s.lag += (1 - p - s.lag) * Math.min(1, dt * (t - s.last > .25 ? 7 : 1.6)); lag.style.transform = `scaleX(${s.lag.toFixed(4)})`; if (p !== s.seen) { s.seen = p; const left = Math.ceil((1 - p) * 100 - 1e-6); bar.style.transform = `scaleX(${(1 - p).toFixed(4)})`; $('hpnum').textContent = left + '%'; $('hp').dataset.low = p > .75 ? 2 : p > .5 ? 1 : 0; $('hpsay').textContent = P.goal(p); }
      music.heat && music.heat(Math.min(1, s.combo / 24)); if (!s.ko && !s.wind && (L ? s.used && t - s.last > .34 : p > FULL)) { s.ko = t; g.shatter(); weakEl.hidden = true; P.slow(.3); shout(P.ball().finish, 'big', 1300); lines(true); snd.play('sys', 'ko', 1); shake(2.4, .1); fx.star([0, 0, 1], calm ? .8 : 2.6); fx.party([...P.ball().fx.c, '#ffffff', '#ffe14d'], 1.2, 70); hum(90); P.film(P.ball().finish); return 'ko'; } return '';
    }
    function end() { weakEl.hidden = true; comboEl.hidden = true; music.heat && music.heat(0); setTimeout(() => lines(false), 500); return { combo: s.best, crits: s.crits, specials: s.used, ko: !!s.ko }; }
    return { start, hit, step, end, special, shout, lines, charge(k) { if (s.gauge < k) gauge(k - s.gauge); }, get state() { return s; } };
  };
}
