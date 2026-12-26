/* 포춘 왁뿌: 부서지는 10초를 가벼운 숫자로 적어 두었다가, 카드와 움직이는 카드에서 원하는 크기와 각도로 다시 그린다. 그림이나 영상을 찍어 두는 것이 아니다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.WakFilm = make(); })(this, function () {
  'use strict';
  const { sin, cos, max, min, abs, PI } = Math, RATE = 12;
  const freeze = (g, t = g.played || 0) => ({ t, cell: g.cellTex.slice(), edge: g.edgeTex.slice(), dents: g.dents.map(d => ({ c: d.c.slice(), n: d.n.slice(), r: d.r, x: d.x })), fat: g.fat, sq: g.sq, off: g.off.slice(), yaw: g.yaw, pitch: g.pitch, pain: g.pain, mood: g.mood ? g.mood() : null, nose: g.noseM && g.noseM.slice(), look: g.noseYaw || 0, peel: g.peeled });
  function stage(g, f, { yaw = f.yaw, pitch = 0, alone = false, ring = false, floor = true, squash = false } = {}) { // 적어 둔 순간 하나를 그림판에 올릴 모양으로 만든다. alone: 떨어진 조각을 감춘다
    const s = Object.create(Object.getPrototypeOf(g)); let cell = f.cell; if (alone) { cell = cell.slice(); for (let i = 0; i < cell.length; i += 8) if (cell[i + 7] > .5) cell[i] = cell[i + 1] = cell[i + 2] = cell[i + 3] = 0; }
    if (ring) cell = belt(g, cell.slice());
    Object.assign(s, { ball: g.ball, shell: g.shell, floor: g.floor, high: g.high, cw: g.cw, ch: g.ch, eh: g.eh, cellTex: cell, edgeTex: f.edge, noseM: f.nose, dents: f.dents, fat: f.fat, sq: squash ? f.sq : 0, off: squash ? f.off : [0, 0, 0], yaw, pitch, noFloor: !floor }); s.pose(); return s;
  }
  function belt(g, a) { // 떨어진 조각을 볼 둘레의 고리에 하나씩 앉힌다
    const N = g.N, fit = g.ball.fit || 1; let s = 11, k = 0; const R = () => (s = s * 16807 % 2147483647) / 2147483647, T = .42, Z = -.2; for (let i = 0; i < a.length / 8; i++) { const o = i * 8; if (a[o + 7] < .5) continue; if (i >= N) { a[o] = a[o + 1] = a[o + 2] = a[o + 3] = 0; continue; }
      const u = k++ * 2.39996, r = fit * (1.46 + .62 * Math.sqrt(R())), h = (R() - .5) * .1; let x = cos(u) * r, y = h, z = sin(u) * r; [y, z] = [y * cos(T) - z * sin(T), y * sin(T) + z * cos(T)]; [x, y] = [x * cos(Z) - y * sin(Z), x * sin(Z) + y * cos(Z)];
      const m = [R() - .5, R() - .5, R() - .5, R() - .5], l = Math.hypot(...m) || 1, size = .62 + .5 * R(), w = Math.sqrt(size), q = m.map(e => e / l * w), c = g.shell.cells[i].p, q3 = [q[0], q[1], q[2]], d = q3[0] * c[0] + q3[1] * c[1] + q3[2] * c[2], qq = q3[0] ** 2 + q3[1] ** 2 + q3[2] ** 2, ww = q[3], X = [q3[1] * c[2] - q3[2] * c[1], q3[2] * c[0] - q3[0] * c[2], q3[0] * c[1] - q3[1] * c[0]], v = c.map((e, j) => 2 * d * q3[j] + (ww * ww - qq) * e + 2 * ww * X[j]);
      a[o] = q[0]; a[o + 1] = q[1]; a[o + 2] = q[2]; a[o + 3] = q[3]; a[o + 4] = x - v[0]; a[o + 5] = y - v[1]; a[o + 6] = z - v[2]; a[o + 7] = 2; } return a;
  }
  function side(g, shape) { // 얼굴, 긴 금, 벗겨진 자리가 함께 잘 보이는 각도를 찾는다
    const G = g.shell, L = shape && shape.crack.longest, a = L ? L.midLongitudeDeg * PI / 180 : 0; let best = 0, top = -9; const n0 = g.noseYaw || 0, most = g.peeled >= .9 ? 0 : 6; // 완파한 볼은 속 캐릭터를 정면으로
    for (let k = -most; k <= most; k++) { const y = k * PI / 15 - n0, c = cos(y), s = sin(y); let all = 0, bare = 0, nose = 0, nn = 0; for (const x of G.cells) { const z = x.d[2] * c - x.d[0] * s; if (z > .25) { const w = x.area * z; all += w; if (!g.on[x.id]) bare += w; } if (x.d[2] * cos(n0) + x.d[0] * sin(n0) > .86) { nn++; if (!g.on[x.id]) nose++; } }
      const B = bare / (all || 1), face = max(0, cos((y + n0) * 1.25)) * (.55 + .45 * nose / (nn || 1)), crack = L ? max(-.2, cos(a + y)) : 0, q = 1.15 * face + .55 * crack + .75 * (1 - abs(B - .62) * 1.4) - .012 * k * k * .2; if (q > top) { top = q; best = y; } } return best;
  }
  class Film {
    constructor() { this.clear(); }
    clear() { this.f = []; this.next = 0; this.beats = []; this.words = []; this.cries = []; this.top = undefined; } // f: 장면, beats: 소리가 난 때, words: 튀어나온 글자
    beat(t, k, p) { if (this.beats.length < 500) this.beats.push({ t, k, p }); }
    word(t, w, x, y, r) { if (this.words.length < 60) this.words.push({ t, w, x, y, r }); }
    cry(t, w) { if (this.cries.length < 9) this.cries.push({ t, w }); } // 필살기 이름
    roll(g) { if (this.f.length > 132 || (g.played || 0) < this.next) return; this.next = this.f.length / RATE; this.f.push(freeze(g)); }
    at(t) { let k = this.f[0]; for (const x of this.f) if (x.t <= t) k = x; return k; }
    four(end) { // 네 컷: 처음, 첫 조각, 한창, 마지막
      const F = this.f, P = end.peel, find = p => F.find(x => x.peel >= p) || F[F.length - 1] || end, mid = x => F[Math.floor(F.length * x)] || end; return P < .06 ? [F[0] || end, mid(.35), mid(.7), end] : [F[0] || end, find(P * .16), find(P * .58), end]; }
  }

  /* ---------- 카드 사진기: 부탁받은 크기와 구도로 볼을 새로 그린다 ---------- */
  function seat(g, W, H, top, bottom, most, face, scale) { // 볼이 top과 bottom(위에서부터 픽셀) 사이에 다 들어오는 크기와 높이
    const b = g.ball, w = W * min(1, .52 / (W / H)), mid = b.mid === undefined ? .05 : b.mid; if (face) { const k = min(scale * W / 2 / b.fit, (face - top) / ((g.high - b.face[1]) * 1.06)); return { size: k * 2 * b.fit / w, y: face + (b.face[1] - mid) * k }; } // 얼굴을 정한 높이에 놓는다
    const tall = (g.high - g.floor) * 1.1, px = min(most * w / 2 / b.fit, max(60, bottom - top) / tall); return { size: px * 2 * b.fit / w, y: bottom - (mid - g.floor) * 1.03 * px };
  }
  function lab({ view, game, film, shape, canvas, resize, pixels }) { // resize(w, h)는 그림판 크기를 바꾸고, 돌려놓는 함수를 준다
    const end = freeze(game), yaw = side(game, shape), G = game.shell; let hold = null; // hold: 같은 크기로 잇달아 찍을 때 그림판을 그대로 둔다
    const keep = (w, h) => { hold = resize(w, h); return () => { const b = hold; hold = null; if (b) b(); }; };
    function shot(w, h, o, use) {
      w = Math.round(w); h = Math.round(h); const back = hold || resize(w, h), c = view.cam, was = { ...c }, G0 = view.game, F = view.fx, L = view.lite, go = view.go, sc = view.sc, qt = view.quiet, s = seat(game, w, h, o.top, o.bottom, o.most || 9, o.face, o.scale), st = stage(game, o.frame || end, { yaw: o.first ? 0 : o.toon ? -(end.look || 0) : o.yaw === undefined ? yaw : o.yaw, alone: o.alone, ring: o.ring, squash: o.squash, floor: o.floor !== false }), tn = view.toon;
      try { Object.assign(c, { w, h, cx: 0, cy: 1 - 2 * s.y / h, size: s.size, lift: o.lift === undefined ? .2 : o.lift, shake: [0, 0] }); view.game = st; view.fx = null; view.quiet = true; view.lite = false; view.toon = !!o.toon; view.go = o.ribbon ? 1 : 0; view.scene(o.scene); view.draw(o.frame && !o.mood && o.frame.mood ? o.frame.mood : [o.frame ? min(1, o.frame.pain) : 0, o.first ? 0 : o.mood || 0]); use(canvas, () => spots(st, w, h)); }
      finally { if (!hold) back(); Object.assign(c, was); view.game = G0; view.toon = tn; view.fx = F; view.lite = L; view.go = go; view.sc = sc; view.quiet = qt; }
    }
    function spots(st, w, h) { // 도감에서 선으로 가리킬 자리
      const V = view.VP, m = st.mat, put = p => { const q = st.toWorld(p), k = V[3] * q[0] + V[7] * q[1] + V[11] * q[2] + V[15]; return { x: ((V[0] * q[0] + V[4] * q[1] + V[8] * q[2] + V[12]) / k + 1) / 2 * w, y: (1 - (V[1] * q[0] + V[5] * q[1] + V[9] * q[2] + V[13]) / k) / 2 * h }; }, z = d => (m[2] * d[0] + m[6] * d[1] + m[10] * d[2]), X = d => (m[0] * d[0] + m[4] * d[1] + m[8] * d[2]), out = [];
      const L = shape.crack.longest; let used = null; if (L) { let best = null, top = .25; for (const p of L.path) { const l = Math.hypot(...p), f = z(p) / l; if (f > top) { top = f; best = p; } } if (best) { used = best; out.push({ id: 'crack', ...put(best) }); } }
      const pick = (id, ok, far) => { let best = null, top = -9; for (const c of G.cells) { if (!ok(c)) continue; const f = z(c.d); if (f < .32) continue; let q = min(f, .8) + .5 * abs(X(c.d)); for (const p of far) if (p) q += .5 * min(.9, Math.hypot(c.p[0] - p[0], c.p[1] - p[1], c.p[2] - p[2])); if (q > top) { top = q; best = c; } } if (best) out.push({ id, ...put(best.p) }); return best && best.p; };
      const bare = pick('bare', c => !game.on[c.id], [used]); pick('wax', c => game.on[c.id], [used, bare]); return out;
    }
    return { shot, pixels: (w, h, o) => { let r; w = Math.round(w); h = Math.round(h); shot(w, h, o, im => { r = pixels(im, w, h); }); return r; }, four: () => film.four(end), yaw, end, keep };
  }
  return { Film, freeze, stage, side, seat, lab, RATE };
});
