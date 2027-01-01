/* 포춘 왁뿌: 근거 짚기. 점괘를 한 줄씩 펼치면서 볼을 돌리고, 그 줄의 근거인 금이나 벗겨진 자리나 조각을 빛낸다.
   근거 글과 숫자는 모두 reading.js가 이번 판에서 잰 값으로 쓴다. Claude가 쓴 글은 그 아래 한 문장뿐이라 서로 어긋나지 않는다.
   show(모양, 점괘) 펼치기 시작. 점괘가 아직이면(null) 근거만 펼치고 글 자리에는 말랑이 셋이 통통 뛴다. fill(점괘) 온 만큼 채우기, all() 한꺼번에 펼치기, step(dt), stop(). 줄을 누르면 그 근거를 다시 짚는다. rule() 풀이법 화면. */
window.WakProof = function (P) {
  'use strict';
  const { $, snd, fx, calm } = P, T = () => WakWords.t, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  let s = null; const PI = Math.PI;
  const icon = (by, r) => by === 'crack' ? `<svg viewBox="0 0 32 32" style="transform:rotate(${-r.crack.longest.angleDeg}deg)"><path d="M4 16h23M18 7l9 9-9 9"/></svg>` : by === 'peel' ? `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" opacity=".35"/><path d="${arc(1 - r.wax.left)}"/></svg>` : '<svg viewBox="0 0 32 32"><path d="M5 9l8-4 3 8-7 4zM19 6l8 3-3 7-6-3zM8 21l9-3 2 8-8 2zM22 20l6-1 0 7-6 1z"/></svg>';
  const arc = q => { q = Math.min(.999, Math.max(.01, q)); const a = q * 2 * PI - PI / 2; return `M16 5A11 11 0 ${q > .5 ? 1 : 0} 1 ${(16 + 11 * Math.cos(a)).toFixed(2)} ${(16 + 11 * Math.sin(a)).toFixed(2)}`; };
  const JELLY = '<u class="jelly"><s></s><s></s><s></s></u>';
  // 짧은 이야기 공개와 상세 응답 도착 중 늦은 쪽이 딱 한 번 펼친다.
  // 직접 접으면 data-wide만 바뀌므로 뒤늦은 fill()이 다시 열지 않는다.
  function reveal() {
    if (!s.told || !s.long || !$('long').hidden || s.t < s.readUntil) return;
    $('long').hidden = $('down').hidden = false;
    P.wide(true);
    if (!s.scrolled) $('sheet').scrollTop = $('talk').scrollTop = 0;
  }
  function fill(f) { // 온 만큼 채운다. 이미 나온 글은 건드리지 않는다
    if (!s) return;
    s.text = f.lines;
    if (s.nextAt === Infinity) s.nextAt = s.t + 1.8;
    s.L.forEach((li, i) => { const y = li.querySelector('.say'); if (!y.dataset.on) { y.dataset.on = 1; y.textContent = f.lines[i]; } if (f.next && !y.querySelector('.next')) y.append(el('span', 'next', (T().split || '') + f.next[i])); });
    if (f.sum && !s.long) { const G = $('long'), W = { ...T().long, ...(P.words && P.words()) }; s.long = true; G.firstElementChild.textContent = W.sum; $('sum').textContent = f.sum; [[W.when, f.when], [W.mate, f.mate], [W.todo, f.todo]].forEach(([a, b], i) => { const d = G.querySelectorAll('dl>div')[i]; d.firstElementChild.textContent = a; d.lastElementChild.textContent = b; }); }
    s.pend = !!f.part;
    if (s.told) { $('ing').hidden = !s.pend; reveal(); }
    more();
  }
  function show(r, f, quick = false) {
    stop(); const list = $('lines'), C = WakReading.clues(r); list.textContent = ''; s = { r, C, t: 0, i: -1, on: -1, k: 0, now: -1, up: 0, auto: true, L: [], text: null, nextAt: .6, readUntil: 0, scrolled: false, long: false, pend: true, told: false }; const G = $('long'); G.hidden = true; G.className = ''; $('down').hidden = $('ing').hidden = true; $('ing').innerHTML = JELLY; P.wide(false);
    C.forEach((c, i) => { const b = el('button'), h = el('span', 'why'), ic = el('i'); ic.innerHTML = icon(c.by, r); h.append(el('b', '', c.say), ' ', el('em', '', c.mean)); b.type = 'button'; const y = el('span', 'say'); y.innerHTML = JELLY; b.append(ic, h, y); b.onclick = () => { if (!s) return; all(); snd.wake(); point(i); }; const li = el('li'); li.append(b); list.append(li); s.L.push(li); });
    const S = r.name || WakReading.shape(r), e = $('seal'); e.textContent = ''; e.append(el('b', '', S.name), el('span', '', T().tier[S.tier])); e.className = 't' + S.tier; e.hidden = true; e.onclick = () => { snd.play('sys', 'tap'); rule(r); }; document.body.dataset.proof = 1; $('talk').scrollTop = 0; // 건너뛰기는 기다리는 연출만 줄인다. 점괘가 도착한 뒤부터 요약을 읽을 시간을 잰다.
    if (calm || quick || !f) {
      s.L.forEach((_, i) => open(i));
      s.i = s.C.length - 1;
      s.nextAt = Infinity;
    }
    if (f) fill(f);
    if (calm) seal();
    more();
  }
  function seal() { const e = $('seal'); if (!e.hidden || !s) return; e.hidden = false; if (calm) return; e.classList.add('go'); snd.play('sys', 'stamp'); P.shake(.8, .02); P.hum(35); }
  const more = () => { const t = $('talk'); document.body.dataset.more = t.scrollHeight > t.clientHeight + 6 && t.scrollTop + t.clientHeight < t.scrollHeight - 6 ? 1 : 0; }; $('talk').addEventListener('scroll', more, { passive: true });
  function reading() {
    if (!s || (s.told && !$('long').hidden)) return;
    s.scrolled = true;
    s.readUntil = s.t + .8;
  }
  for (const event of ['touchmove', 'wheel', 'keydown']) $('sheet').addEventListener(event, reading, { passive: true });
  function follow(li) {
    if (s.scrolled) return;
    const sheet = $('sheet'), talk = $('talk');
    // 가로 화면에서는 글 대신 결과 판 전체가 스크롤되고 맨 아래에 공유 단추가 고정된다.
    const outer = sheet.scrollHeight > sheet.clientHeight + 6 && talk.scrollHeight <= talk.clientHeight + 1;
    const t = outer ? sheet : talk, top = li.offsetTop - (outer ? 0 : talk.offsetTop);
    const bottom = top + li.offsetHeight, room = t.clientHeight - (outer ? $('acts').offsetHeight : 0);
    if (bottom > t.scrollTop + room - 18 || top < t.scrollTop) {
      const y = Math.max(0, bottom - room + 22);
      try { t.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); } catch (e) { t.scrollTop = y; }
    }
    more();
  }
  function open(i) { const li = s && s.L[i]; if (li && !li.classList.contains('open')) li.classList.add('open'); }
  function all() { if (!s || !s.text) return; s.auto = false; s.L.forEach((x, i) => open(i)); $('sheet').classList.add('told'); tell(); }
  function tell() {
    if (!s || s.told) return;
    s.told = true;
    $('ing').hidden = !s.pend;
    reveal();
    more();
  }
  function clear() { P.view().unline(); if (s && s.up) { s.up = 0; P.game().sink(); } P.aim.lift = .2; }
  const peek = a => { const most = P.ball().turn || 9, t = Math.abs(a) - .87; return t <= 0 ? 0 : t <= most ? -Math.sign(a) * t : P.turnTo(a); }; // 얼굴이 되도록 앞에 남게, 금이 보일 만큼만 돌린다
  function point(i) { // 이번 줄의 근거를 짚는다
    clear(); const g = P.game(), v = P.view(), c = s.C[i], r = s.r; s.on = i; s.k = 0; s.now = -1; open(i); follow(s.L[i]); s.L.forEach((x, j) => x.classList.toggle('hit', j === i)); const G = $('gauge'); G.hidden = false; G.className = ''; void G.offsetWidth; G.className = 'go'; G.lastElementChild.textContent = c.unit; snd.play('sys', 'glint', .7, 0, 1 + .14 * i); P.hum(12); const hot = { ink: '#ffe14d', rim: '#ff7a1a', go: 0, wide: .021 };
    if (c.by === 'crack') { s.line = v.line([r.crack.longest.path], hot); g.face = peek(r.crack.longest.midLongitudeDeg * PI / 180); }
    else if (c.by === 'peel') { const b = g.bare(); s.line = b && b.loops.length ? v.line(b.loops, { ...hot, wide: .015 }) : null; const k = c.key, most = P.ball().turn || 9; g.face = k === 'left' ? Math.min(most, .42) : k === 'right' ? -Math.min(most, .42) : k === 'back' ? Math.min(most, PI) : k === 'even' || k === 'much' || k === 'all' ? (b ? Math.max(-.4, Math.min(.4, -Math.atan2(b.dir[0], b.dir[2]))) : 0) : 0; P.aim.lift = k === 'top' ? .62 : k === 'bottom' ? .02 : .2; s.spot = b && b.dir; }
    else { s.line = null; if (!calm) { g.raise(); s.up = 1; } }
  }
  function rest() { if (!s) return; clear(); s.on = -1; s.auto = false; s.L.forEach(x => x.classList.remove('hit')); $('gauge').hidden = true; $('sheet').classList.add('told'); P.game().face = 0; if (!s.told) { snd.play('sys', 'word'); tell(); } } // 다 짚으면 속 캐릭터가 다시 앞을 본다
  function step(dt) {
    if (!s) return;
    s.t += dt;
    if (s.t > .5) seal();
    if (s.auto && s.t >= s.nextAt) {
      if (++s.i < s.C.length) {
        point(s.i);
        s.nextAt = s.t + Math.min(2.4, Math.max(1.6, WakWords.em(s.text[s.i]) * .08));
      } else rest();
    }
    if (s.readUntil && s.t >= s.readUntil) { s.readUntil = 0; reveal(); more(); }
    if (s.on < 0) return;
    const c = s.C[s.on], was = s.k; s.k += dt; const u = Math.min(1, s.k / .7), e = 1 - (1 - u) ** 3, n = Math.round(c.num * e); if (n !== s.now) { s.now = n; $('gauge').firstElementChild.textContent = n + c.sign; if (u < 1 && Math.random() < .4) snd.play('sys', 'note', .16, 0, 1 + u); }
    if (s.line) { s.line.go = e * 1.01; s.line.wide = (c.by === 'crack' ? .019 : .013) * (1 + .35 * Math.sin(s.k * 9) * Math.exp(-s.k)); } if (was < .3 && s.k >= .3 && c.by === 'peel' && s.spot && !calm) { const w = P.game().toWorld(s.spot); fx.ring([w[0], w[1], Math.max(.4, w[2])], .8, '#ffe14d', .5); fx.up([w[0] * .8, w[1], w[2] * .6], ['#ffffff', '#ffe14d'], 12); }
    if (s.up && s.k > 1.35) { s.up = 0; P.game().sink(); } if (!s.auto && s.k > 3.2) rest();
  }
  function stop() { if (s) { clear(); s = null; } $('gauge').hidden = $('seal').hidden = true; $('sheet').classList.remove('told'); $('lines').textContent = ''; $('long').hidden = $('down').hidden = $('ing').hidden = true; document.body.dataset.proof = 0; document.body.dataset.wide = 0; }

  /* ---------- 풀이법 화면 ---------- */
  function rule(r) {
    const R = T().rule, box = $('rulebox'), C = r ? WakReading.clues(r) : [], my = by => C.find(c => c.by === by) || {}, S = r ? WakReading.shape(r) : {}; box.textContent = '';
    const part = (title, rows, two) => { const u = el('ul', two ? 'two' : ''); for (const [mine, mark, a, b] of rows) { const li = el('li', mine ? 'mine' : ''), i = el('i'); if (mark) i.innerHTML = mark; li.append(i, el('b', '', a), el('span', '', b)); if (mine) li.append(el('small', '', R.mine)); u.append(li); } box.append(el('h3', '', title), u); };
    part(R.crack, T().way.map((w, k) => [my('crack').key === k, `<svg viewBox="0 0 32 32" style="transform:rotate(${-45 * k}deg)"><path d="M4 16h23M18 7l9 9-9 9"/></svg>`, w[0], w[1]]));
    part(R.bend, T().bend.map((b, k) => [my('crack').curve === k, `<svg viewBox="0 0 32 32"><path d="${['M4 16h24', 'M4 21q12-14 24 0', 'M3 16q4-11 8.5 0t8.5 0 8.5 0'][k]}"/></svg>`, b[0], b[1]]));
    part(R.peel, Object.entries(T().place).map(([k, p]) => [my('peel').key === k, '', p[0], p[1]])); part(R.pieces, Object.entries(T().count).map(([k, p]) => [my('pieces').key === k, '', T().rule[k] || p[0], p[1]]), true);
    part(R.shape, WakReading.SHAPE.map(([id, , rate]) => [S.id === id, '', T().shape[id][0], `${T().shape[id][1]} · ${T().tier[WakReading.tier(rate)]}`]), true); box.append(el('p', 'tiny', R.note)); P.cover('rule');
  }
  return { show, fill, all, step, stop, rule, seal, get on() { return !!s; }, get busy() { return !!(s && ((s.auto && s.text) || s.readUntil || s.on >= 0)); } };
};
