/* 포춘 왁뿌: 점괘를 기다리는 동안의 애니메이션 다섯 가지. 그 판의 진짜 조각, 금, 벗겨진 자리로 움직인다.
   start(모양, 글감) → 다 보여 주면 풀리는 약속(true 터짐, false 가라앉음, 'skip' 손님이 건너뜀, null 멈춤). arrive(true)면 치솟았다가 터지고, arrive(false)면 터뜨리지 않고 가라앉는다.
   '건너뛰기' 단추는 늘 떠 있고, 누르면 점괘가 왔든 안 왔든 그 자리에서 끝난다. 아직 안 왔으면 점괘 화면이 쓰는 중인 모습을 보여 준다.
   늦으면 두근거림이 빨라지고, 6초쯤마다 아직 안 본 다음 애니메이션으로 이어 간다. 빨리 오면 0.9초 만에 마무리로 넘어간다.
   gather 조각 점, trace 금 따라가기, seer 말랑이 점쟁이, charm 그림 부적, lens 돋보기 감정 */
window.WakOmen = function (P) {
  'use strict';
  const { $, snd, music, fx, box } = P, { sin, cos, PI, min, max, exp, hypot, floor, abs, random } = Math, T = () => WakWords.t, cv = $('ink'), c = cv.getContext('2d');
  const soft = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mixn = (a, b, t) => a + (b - a) * t, RISE = .78, F = WakCard.F;
  let s = null, D = 1;
  const wide = () => cv.clientWidth || innerWidth, tall = () => cv.clientHeight || innerHeight;
  function fit() { D = min(1.5, devicePixelRatio || 1); const w = Math.round(wide() * D), h = Math.round(tall() * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(D, 0, 0, D, 0, 0); }
  const say = t => { const e = $('osay'); if (e.textContent === t) return; e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'go'; };
  const view = () => P.view(), game = () => P.game(), glow = () => ['#fff3a8', '#ffffff', ...P.ball().fx.c];
  const stand = (size, y, lift = .2) => { P.aim.size = size; P.aim.cy = 1 - 2 * y; P.aim.lift = lift; }; // 볼을 화면 어디에 둘지: 너비의 몫, 위에서부터 높이의 몫
  function pxy(p) { const m = view().VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w + 1) / 2 * wide(), (1 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) / 2 * tall()]; }

  /* ---------- 조각 점: 떨어진 조각이 떠올라 글자로 모인다 ---------- */
  const SIGN = { // 고른 운세의 그림: 별, 동전, 하트, 해
    all: x => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI - PI / 2, q = i % 2 ? 19 : 45; x.lineTo(48 + cos(a) * q, 50 + sin(a) * q); } x.fill(); }, money: x => { x.beginPath(); x.arc(48, 48, 44, 0, 7); x.fill(); x.clearRect(35, 35, 26, 26); },
    love: x => { x.beginPath(); x.moveTo(48, 90); x.bezierCurveTo(-22, 42, 18, -14, 48, 24); x.bezierCurveTo(78, -14, 118, 42, 48, 90); x.fill(); }, health: x => { x.beginPath(); x.arc(48, 48, 22, 0, 7); x.fill(); for (let i = 0; i < 8; i++) { x.save(); x.translate(48, 48); x.rotate(i * PI / 4); x.fillRect(-5.5, -46, 11, 16); x.restore(); } } };
  function glyph(ch, n) { // 글자나 그림 안에 조각 n개의 자리를 고르게 잡는다
    const S = 96, q = document.createElement('canvas'); q.width = q.height = S; const x = q.getContext('2d'); if (SIGN[ch]) SIGN[ch](x); else { x.font = `400 84px ${F.ROUND}, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, S / 2, S * .53); } const d = x.getImageData(0, 0, S, S).data, on = []; let x0 = S, x1 = 0, y0 = S, y1 = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) if (d[(j * S + i) * 4 + 3] > 120) { on.push([i, j]); x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j); } if (on.length < 40) return null;
    let gap = Math.sqrt(on.length / n), pick; for (let k = 0; k < 9; k++) { pick = []; for (let j = y0 + gap / 2, r = 0; j <= y1 + .5; j += gap, r++) for (let i = x0 + (r & 1 ? gap / 2 : gap * .1); i <= x1 + .5; i += gap) if (d[(Math.round(j) * S + Math.round(i)) * 4 + 3] > 120) pick.push([i, j]); if (abs(pick.length - n) < n * .04) break; gap *= Math.sqrt(max(4, pick.length) / n); }
    const h = s.deep.high, k = h / (y1 - y0), cy = s.deep.y, o = pick.map(([i, j]) => [(i - (x0 + x1) / 2) * k, cy - (j - (y0 + y1) / 2) * k, .35 + (random() - .5) * .08]); o.gap = gap * k * .66; return o;
  }
  const gather = {
    ok: g => g.bodies.length >= 36, span: 6.6, say: 'gather',
    in() { const g = game(); stand(.34, .79, .1); const u = .34 * wide() * min(1, .52 / (wide() / tall())) / 2 / P.ball().fit, up = tall() * .43 / u; s.deep = { high: min(wide() * .62, tall() * .34) / u, y: up }; g.raise(); g.face = 0; this.n = 0; },
    step(t, dt, k) { const g = game(), N = min(g.bodies.length, 150), at = [1, 3.1, 3.9, 6]; if (this.n < at.length && t > at[this.n]) { const ch = ['?', null, SIGN[P.topic()] ? P.topic() : '?', null][this.n++]; g.gather(ch ? glyph(ch, N) : null); snd.play('sys', ch ? 'ready' : 'spin', .5); if (!ch) g.liftT = .5; } g.liftT += dt * k * .8; if (random() < dt * (6 + 20 * k)) spark([(random() - .5) * 1.8, s.deep.y + (random() - .5) * 1.8, .5]); },
    end(u) { const g = game(); if (!this.last) { this.last = 1; const p = glyph('!', min(g.bodies.length, 130)); g.gather(p); } if (random() < .5) spark([(random() - .5) * 1.2, s.deep.y + (random() - .5) * 1.8, .6]); }, out() { this.last = 0; }
  };
  const spark = (p, size = 1) => fx.add({ p, v: [(random() - .5) * .8, random() * .9, 0], s: (.05 + random() * .08) * size, c: WakView.hex(glow()[random() * glow().length | 0]), k: WakFx.CODE.star, life: .35 + random() * .5, w: 5 - random() * 10, g: -.3, fade: .3 });

  /* ---------- 금 따라가기: 빛이 금을 하나씩 훑고, 점점 빨라진다 ---------- */
  const lon = path => { const m = path[path.length >> 1]; return Math.atan2(m[0], m[2]); }, turnTo = a => { const most = P.ball().turn || 9, home = abs(a) > PI / 2 && most < 3 ? Math.sign(a) * PI : 0; return -(home + max(-most, min(most, a - home))); };
  const trace = {
    ok: g => g.cracks(4).length >= 2, span: 6.4, say: 'trace',
    in() { stand(.8, .5, .2); const g = game(); this.all = g.cracks(14); this.i = -1; this.u = 1; this.base = view().line(this.all, { go: 0, ink: '#ffffff', rim: P.ink(), wide: .0065 }); this.head = null; },
    step(t, dt, k) {
      const g = game(); this.base.go = soft(.05, .9, t) + (t > .9 ? .01 : 0); this.u += dt / mixn(1.05, .42, k); if (this.u >= 1) { this.u = 0; this.i = (this.i + 1) % this.all.length; const p = this.all[this.i]; if (this.head) { this.head.ink = '#ffffff'; this.head.from = -1; this.head.go = 0; } this.head = view().line([p], { go: 0, ink: '#ffe14d', rim: '#ff7a1a', wide: .021 }); g.face = turnTo(lon(p)); snd.play('sys', 'glint', .55, 0, 1 + .12 * (this.i % 6)); P.hum(8); }
      const p = this.all[this.i], u = soft(0, .8, this.u); this.head.go = u * 1.3; this.head.from = u * 1.3 - .7; const q = p[min(p.length - 1, floor(u * (p.length - 1)))]; if (this.u < .85) for (let n = 0; n < 2; n++) if (random() < .7) { const w = g.toWorld(q); if (w[2] > 0) spark(w, 1.2); }
    },
    end(u) { this.base.ink = '#ffe14d'; this.base.rim = '#ff7a1a'; this.base.go = soft(0, .8, u) * 1.02; this.base.wide = .01 + .014 * u; if (this.head) { this.head.from = -1; this.head.go = 0; } game().face = 0; for (const p of this.all) if (random() < .3) { const w = game().toWorld(p[random() * p.length | 0]); if (w[2] > .1) spark(w, 1.4); } }, out() { view().unline(); }
  };

  /* ---------- 말랑이 점쟁이: 눈을 감고 중얼거리다가 번쩍 뜬다 ---------- */
  function faceBare(g) { const f = P.ball().face, d = WakCore.norm([f[0], f[1], Math.sqrt(max(.05, 1 - f[0] * f[0] - f[1] * f[1]))]); let on = 0, all = 0; for (const x of g.shell.cells) if (WakCore.dot(x.d, d) > .84) { all += x.area; on += x.area * g.on[x.id]; } return all && on / all < .3; }
  const seer = {
    ok: g => faceBare(g), span: 6.2, say: 'seer',
    in() { stand(.76, .53, .12); const g = game(); g.face = 0; g.raise({ r: 1.62, y: .02, tilt: .62, s: .15 }); this.m = 0; this.n = 0; this.mood = [0, 0, 1, 0]; },
    step(t, dt, k) { const g = game(); this.m -= dt; if (this.m < 0 && t > .5) { this.m = mixn(.34, .15, k) * (.8 + random() * .5); this.n++; this.w = 1; snd.play('sys', 'mumble', .5 + .4 * k, 0, 1 + .5 * k); g.sv += .5 + k; g.ov[0] += (random() - .5) * (.3 + k); const w = g.toWorld([(random() - .5) * .3, -.1, 1]); fx.add({ p: [w[0], w[1], 1.2], v: [(random() - .5) * 1.4, 1.1 + random(), 0], s: .07 + random() * .09, c: WakView.hex(glow()[this.n % glow().length]), k: WakFx.CODE.bubble, life: 1.1, w: 0, g: -.6, drag: 1, fade: .4 }); } this.w = max(0, (this.w || 0) - dt * 6); this.mood = [0, 0, 1, this.w * .9]; g.face = sin(t * mixn(1.4, 5, k)) * .16; g.liftT += dt * k; this.up = .26 * soft(.3, 3, t) + .05 * sin(t * 2.4); g.fly = this.up; if (this.w > .9 && k > .3 && random() < .4) fx.ring([0, this.up, -.4], .9 + k, glow()[this.n % 3], .7); if (random() < dt * 14 * k) spark([(random() - .5) * 2.6, -.8 + random() * .6, .3], 1.3); },
    end(u) { const g = game(); g.face = 0; g.ov[0] += (random() - .5) * 1.6 * (1 - u); if (u > .72 && this.mood[2] < 2) { this.mood = [0, 0, 2, .5]; g.sv += 4; snd.play('sys', 'ready', .6); fx.ring([0, 0, 1.2], 1.1, '#ffe14d', .4); } else if (u <= .72) this.mood = [0, 0, 1, u * .7]; g.fly = this.up + .16 * u; }, out() { this.mood = null; game().fly = 0; }
  };

  /* ---------- 그림 부적: 이번 판의 속 캐릭터가 주인공인 귀여운 그림을 그 자리에서 그린다(charm.js). 가장 긴 금은 별자리가 된다 ---------- */
  const charm = {
    ok: g => !!P.lab && g.bodies.length > 3, span: 7.4, say: 'charm',
    in() { stand(.34, .835, .1); const g = game(), w = min(wide() * .68, tall() * .4), h = w * 1.48, L = s.r.crack.longest; g.face = 0; this.box = { w, h, x: wide() / 2, y: tall() * .405 }; this.k = 0; this.seal = 0; this.n = 0; this.beat = 0; this.pen = null; this.A = null; try { this.A = WakCharm.art({ lab: P.lab(), ball: P.ball(), topic: P.topic(), seed: s.r.seed, path: L && L.path, scene: P.scene(), size: w * D * 1.05 }); } catch (e) { s.ct = this.span; } const q = this.ink = document.createElement('canvas'), pad = this.pad = w * .06; q.width = Math.ceil((w + pad * 2) * D); q.height = Math.ceil((h + pad * 2) * D); this.q = q.getContext('2d'); },
    step(t, dt, k) { if (t > .4) this.k = min(.985, this.k + dt / 5.6 * (1 + .7 * k)); this.t = t; if (t > .4 && this.k < .98 && t > this.beat) { this.beat = t + .3 + random() * .16; snd.play('sys', this.k > .6 ? 'glint' : 'brush', this.k > .6 ? .32 : .7, 0, .95 + random() * .35); P.hum(6); } },
    end(u, dt) { this.t += dt || 1 / 60; this.k = min(1, this.k + max(.02, (1 - this.k) * .2)); if (u > .4 && !this.seal) this.seal = .001; if (this.seal) { const was = this.seal; this.seal = min(1, this.seal + (dt || 1 / 60) / .16); if (was < 1 && this.seal >= 1) { snd.play('sys', 'stamp'); P.shake(1.1, .05); P.hum(45); } } },
    draw(t, u) { const B = this.box, A = this.A; if (!A) return; const drop = 1 - (1 - soft(0, .42, t)) ** 2, q = this.q, pad = this.pad; if (!view().lite || !(this.n++ & 1)) { q.setTransform(D, 0, 0, D, 0, 0); q.clearRect(0, 0, B.w + pad * 2, B.h + pad * 2); q.translate(pad, pad); this.pen = WakCharm.paper(q, A, B.w, B.h, this.k, { word: T().card.charm.luck[A.topic], font: z => `${WakCard.V.ROUND} ${z}px ${F.ROUND}`, time: this.t || t, blink: u ? sin(min(1, u * 1.6) * PI) : 0 }); if (this.seal) { const e = this.seal; q.save(); q.globalAlpha = min(1, e * 2); q.translate(B.w * .83, B.h * .765); const z = 1 + 1.6 * (1 - e) ** 2; q.scale(z, z); WakCharm.stamp(q, 0, 0, B.w * .125, T().stamp, k => `${WakCard.V.ROUND} ${k}px ${F.ROUND}`, WakCharm.LOOK[A.topic].band); q.restore(); } }
      c.save(); c.translate(B.x, B.y - (1 - drop) * tall() * .85); c.rotate(-.03 + .018 * sin(t * 2.1)); c.fillStyle = 'rgba(30,12,34,.2)'; c.beginPath(); c.ellipse(5, B.h * .515, B.w * .46, B.h * .035, 0, 0, 7); c.fill(); c.drawImage(this.ink, -B.w / 2 - pad, -B.h / 2 - pad, B.w + pad * 2, B.h + pad * 2);
      if (this.pen && t > .4 && this.k < .96 && !u) { const z = B.w / 260; c.translate(this.pen[0] - B.w / 2, this.pen[1] - B.h / 2); c.rotate(.55 + .1 * sin(t * 11)); c.scale(z, z); c.lineJoin = c.lineCap = 'round'; const box = (y, h, col, w = 11) => { c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.lineTo(w, y - h); c.lineTo(-w, y - h); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3.2; c.strokeStyle = WakCharm.INK; c.stroke(); }; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(15, -18, 11, -32); c.lineTo(-11, -32); c.quadraticCurveTo(-15, -18, 0, 0); c.fillStyle = WakCharm.LOOK[A.topic].band; c.fill(); c.lineWidth = 3.2; c.strokeStyle = WakCharm.INK; c.stroke(); box(-32, 12, '#ffe27a'); box(-44, 74, '#ffffff', 9); c.fillStyle = '#ffc3d3'; for (const y of [-60, -80, -100]) c.fillRect(-7.4, y, 14.8, 7); c.save(); c.translate(0, -128); c.scale(13, 13); WakCharm.D.heart(c, '#ff7fa5'); c.restore(); } c.restore(); }, out() { this.ink = this.q = this.A = null; }
  };

  /* ---------- 돋보기 감정: 금, 벗겨진 자리, 조각을 차례로 재어 숫자를 올린다. 모두 이번 판에서 잰 값 ---------- */
  const lens = {
    ok: () => true, span: 6.2, say: 'lens',
    in() { stand(.78, .5, .2); const g = game(), r = s.r, L = g.cracks(1)[0], U = T().unit; this.stops = []; if (L) this.stops.push({ path: L, face: turnTo(lon(L)), num: WakReading.around(r), sign: '%', unit: U.crack }, { path: L, still: 1, face: turnTo(lon(L)), num: ((r.crack.longest.angleDeg + 180) % 360 + 180) % 180, sign: '°', unit: U.angle }); const b = g.bare(); if (b) this.stops.push({ at: b.dir, face: turnTo(Math.atan2(b.dir[0], b.dir[2])), num: WakReading.pct(r), sign: '%', unit: U.peel }); this.stops.push({ floor: g.bodies.slice().sort((a, b) => b.area - a.area).slice(0, 5), face: 0, num: r.pieces.total, sign: '', unit: U.pieces }); this.i = -1; this.u = 9; this.x = wide() * .5; this.y = tall() * .2; this.r = 10; this.kept = []; if (L) this.base = view().line([L], { go: 0, wide: .014 }); },
    step(t, dt, k) {
      const g = game(), long = mixn(1.35, .8, k); this.u += dt / long; if (this.u >= 1 && this.i < this.stops.length - 1) { if (this.i >= 0) this.kept.push(this.stops[this.i]); this.i++; this.u = 0; g.face = this.stops[this.i].face; snd.play('sys', 'glint', .6, 0, 1 + .15 * this.i); } const S = this.stops[this.i], u = min(1, this.u); let to; if (S.path) { const p = S.path, w = g.toWorld(p[S.still ? p.length >> 1 : min(p.length - 1, floor(soft(.1, .85, u) * (p.length - 1)))]); to = pxy(w); if (!S.still && this.base) this.base.go = soft(.1, .85, u); } else if (S.at) to = pxy(g.toWorld(g.shell ? S.at.map(x => x * .95) : S.at)); else { const b = S.floor[min(S.floor.length - 1, floor(this.u * S.floor.length) % max(1, S.floor.length))], q = b ? pxy(b.p) : [wide() / 2, tall() * .7]; to = [max(wide() * .2, min(wide() * .8, q[0])), min(tall() * .74, q[1])]; } const R = wide() * .2, e = 1 - exp(-dt * 9); this.x += (to[0] - this.x) * e; this.y += (to[1] - this.y) * e; this.r += (R - this.r) * e; const n = floor(S.num * soft(.12, .7, u)); if (n !== S.now) { S.now = n; if (random() < .5) snd.play('sys', 'note', .22, 0, 1 + u); }
    },
    end(u) { const e = u * u; this.x += (wide() / 2 - this.x) * .2; this.y += (tall() * .5 - this.y) * .2; this.r = wide() * (.2 + .9 * e); },
    draw() { const R = this.r, z = 1.7, gl = P.canvas, kx = gl.width / wide(), ky = gl.height / tall(), sw = R * 2 / z; c.save(); c.beginPath(); c.arc(this.x, this.y, R, 0, PI * 2); c.clip(); c.fillStyle = P.bg(); c.fillRect(this.x - R, this.y - R, R * 2, R * 2); if (!view().lite) try { c.drawImage(gl, (this.x - sw / 2) * kx, (this.y - sw / 2) * ky, sw * kx, sw * ky, this.x - R, this.y - R, R * 2, R * 2); } catch (e) {} c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.ellipse(this.x - R * .3, this.y - R * .45, R * .5, R * .28, -.5, 0, PI * 2); c.fill(); c.restore(); c.lineWidth = R * .13; c.strokeStyle = '#2a1a12'; c.beginPath(); c.arc(this.x, this.y, R, 0, PI * 2); c.stroke(); c.lineWidth = R * .05; c.strokeStyle = '#ffd34d'; c.stroke(); c.save(); c.translate(this.x + R * .76, this.y + R * .76); c.rotate(PI / 4); c.fillStyle = '#2a1a12'; c.fillRect(0, -R * .1, R * .8, R * .2); c.restore();
      const S = this.stops[this.i]; if (S && !s.end) { const big = `${S.now || 0}${S.sign}`; tag(this.x, this.y - R - 40, big, S.unit); } this.kept.forEach((k, i) => { c.font = `400 17px ${F.ROUND}`; c.textAlign = 'left'; c.textBaseline = 'middle'; const x = 18, y = tall() * .79 + i * 27; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = P.bg(); c.fillStyle = P.ink(); c.strokeText(`${k.num}${k.sign}`, x, y); c.fillText(`${k.num}${k.sign}`, x, y); const w = c.measureText(`${k.num}${k.sign}`).width; c.font = `700 14px ${F.SANS}, sans-serif`; c.strokeText(k.unit, x + w + 7, y + 1); c.fillText(k.unit, x + w + 7, y + 1); }); }, out() { view().unline(); }
  };
  function tag(x, y, big, small) { c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `400 38px ${F.ROUND}`; const w1 = c.measureText(big).width; c.font = `700 14px ${F.SANS}, sans-serif`; const w = max(w1, c.measureText(small).width) + 30; x = max(w / 2 + 8, min(wide() - w / 2 - 8, x)); y = max(70, y); c.fillStyle = '#2a1a12'; const h = 74, r = 20, l = x - w / 2, t = y - h / 2; c.beginPath(); c.moveTo(l + r, t); c.arcTo(l + w, t, l + w, t + h, r); c.arcTo(l + w, t + h, l, t + h, r); c.arcTo(l, t + h, l, t, r); c.arcTo(l, t, l + w, t, r); c.fill(); c.fillStyle = '#ffe14d'; c.font = `400 38px ${F.ROUND}`; c.fillText(big, x, y - 10); c.fillStyle = '#fff'; c.font = `700 14px ${F.SANS}, sans-serif`; c.fillText(small, x, y + 22); }

  /* ---------- 고르고, 이어 가고, 터뜨리기 ---------- */
  const ALL = { gather, trace, seer, charm, lens };
  function queue(g) { const last = box.get('omen'), can = Object.keys(ALL).filter(k => ALL[k].ok(g)), a = can.sort(() => random() - .5); if (a.length > 1 && a[0] === last) a.push(a.shift()); return a; } // 방금 본 것이 이어서 나오지 않는다
  function next() { if (s.cur) leave(); s.id = s.q[s.n % s.q.length]; s.n++; s.cur = ALL[s.id]; s.ct = 0; box.set('omen', s.id); view().unline(); s.cur.in(); say(T().wait[s.cur.say]); if (s.n > 1) { snd.play('sys', 'ready', .5); P.shake(.5, .02); } }
  function leave() { s.cur.out && s.cur.out(); const g = game(); if (g.lift) g.sink(); }
  function start(r, { lines = [], quick = false, only = null } = {}) { stop(); const g = game(); s = { r, T: 0, ct: 0, k: 0, n: 0, q: only ? [only] : queue(g), beat: .25, lines, li: 0, lt: 2.2, quick, ans: quick ? 'ok' : null, end: 0, et: 0 }; $('omen').hidden = false; $('omen').className = ''; fit(); next(); return new Promise(ok => { s.done = ok; }); }
  function arrive(good) { if (s && !s.ans) s.ans = good ? 'ok' : 'bad'; }
  function skip() { if (!s || s.end === 2) return; snd.play('sys', 'tap'); $('omen').className = ''; finish(s.ans === 'ok', 'skip'); } // 바로 넘어간다
  function tap() { if (s && s.T > 1) skip(); } // 화면 아무 데나 눌러도 같다. 막 두드리던 손가락만 넘긴다
  function finish(good, how) { const S = s; s = null; if (S.cur.out) S.cur.out(); fit(); $('omen').hidden = true; music.heat(0); view().unline(); const g = game(); if (good) { g.burst(.8); snd.play('sys', 'boom'); fx.ring([0, 0, 1], 2.4, '#ffffff', .5); fx.ring([0, 0, 1], 1.5, '#ffe14d', .4); fx.party([...P.ball().fx.c, '#ffffff', '#ffe14d'], 1, 34); P.shake(1.6, .07); P.hum(60); } else if (g.lift) g.sink(); S.done(how || good); }
  function stop() { if (!s) return; const S = s; s = null; if (S.cur.out) S.cur.out(); fit(); $('omen').hidden = true; music.heat(0); view().unline(); if (game().lift) game().sink(); S.done(null); }
  function step(dt) {
    if (!s) return; s.T += dt; s.ct += dt; s.k = 1 - exp(-s.T / 5); const A = s.cur;
    if (!s.end) {
      s.beat -= dt; if (s.beat < 0) { s.beat = mixn(.76, .3, s.k); snd.play('sys', 'beat', .35 + .55 * s.k); P.hum(6 + 10 * s.k); P.beat(.008 + .016 * s.k); $('omen').style.setProperty('--k', s.k.toFixed(2)); } music.heat(.2 + .8 * s.k);
      A.step(s.ct, dt, s.k); s.lt -= dt; if (s.lt < 0 && s.lines.length) { say(s.lines[s.li++ % s.lines.length]); s.lt = 1.6; }
      if (s.ans === 'bad') { s.end = 2; s.et = 0; snd.play('sys', 'down'); if (game().lift) game().sink(); $('omen').className = 'sink'; }
      else if (s.ans === 'ok' && s.ct > (s.quick ? .75 : .9)) { s.end = 1; s.et = 0; snd.play('sys', 'rise'); }
      else if (!s.ans && s.ct > A.span) next();
    } else { s.et += dt; const L = s.end === 1 ? RISE : .5, u = min(1, s.et / L); if (s.end === 1) { A.end(u, dt); P.beat(.004 + .012 * u); } if (u >= 1) { $('omen').className = ''; return finish(s.end === 1); } }
  }
  function paint() { if (!s) return; fit(); if (s.end === 2) c.globalAlpha = max(0, 1 - s.et / .5); if (s.cur.draw) s.cur.draw(s.ct, s.end === 1 ? s.et / RISE : 0); c.globalAlpha = 1; }
  return { start, arrive, tap, skip, stop, step, paint, mood: () => s && s.cur.mood || null, get on() { return !!s; }, get id() { return s && s.id; }, get level() { return s ? s.k : 0; }, ALL };
};
