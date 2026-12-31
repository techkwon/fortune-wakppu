/* 포춘 왁뿌: 볼 모양, 금, 조각, 말랑이의 계산. 화면도 DOM도 모른다. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) { const L = require('./balls.js'); require('./words.js').on(L.dress); module.exports = make(L, require('./break.js')); }
  else { root.WakBalls.fit(); root.WakWords.on(root.WakBalls.dress); root.WakCore = make(root.WakBalls, root.WakBreak); } // 볼 묶음이 다 들어온 다음에 차례와 단단함을 맞춘다
})(this, function (BALLS, BREAK) {
  'use strict';
  const { sqrt, sin, cos, abs, min, max, PI, exp, floor, atan2, acos, hypot } = Math;
  const TAU = PI * 2, CRUMBS = 220, DENTS = 8;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => hypot(a[0], a[1], a[2]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // 쿼터니언 [x,y,z,w]
  const qAxis = (ax, t) => { const s = sin(t / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, cos(t / 2)]; };
  const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qRot = (q, v) => { const u = q, c = cross(u, v), t = [c[0] + q[3] * v[0], c[1] + q[3] * v[1], c[2] + q[3] * v[2]], d = cross(u, t); return [v[0] + 2 * d[0], v[1] + 2 * d[1], v[2] + 2 * d[2]]; };
  const qNorm = q => { const l = hypot(q[0], q[1], q[2], q[3]); return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };

  /* ---------- 볼의 겉모양: 방향마다 반지름 하나 ---------- */
  const LW = 192, LH = 96, tables = {};
  function table(ball, inner) { // inner: 안쪽 말랑이 모양(없으면 겉모양과 같다)
    inner = inner && ball.inner; const key = ball.id + (inner ? '~' : ''); if (tables[key]) return tables[key];
    const raw = new Float32Array((LW + 1) * (LH + 1));
    for (let j = 0; j <= LH; j++) for (let i = 0; i <= LW; i++) {
      const phi = j / LH * PI, lon = i / LW * TAU, s = sin(phi);
      raw[j * (LW + 1) + i] = (inner || ball.radius)([s * sin(lon), cos(phi), s * cos(lon)], phi, lon);
    }
    let t = raw;
    const at = (a, d) => look(a, d);
    for (let pass = 0; pass < (ball.soften ? 2 : 0); pass++) { // 뾰족한 데를 둥글린다
      const o = new Float32Array(t.length);
      for (let j = 0; j <= LH; j++) for (let i = 0; i <= LW; i++) {
        const phi = j / LH * PI, lon = i / LW * TAU, s = sin(phi), d = [s * sin(lon), cos(phi), s * cos(lon)];
        const [u, v] = basis(d); let sum = at(t, d), w = 1;
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, e = norm(add(add(d, u, cos(a) * ball.soften), v, sin(a) * ball.soften)); sum += at(t, e); w++; }
        o[j * (LW + 1) + i] = sum / w;
      }
      t = o;
    }
    return tables[key] = t;
  }
  function basis(n) { const h = abs(n[1]) > .95 ? [1, 0, 0] : [0, 1, 0], u = norm(cross(h, n)); return [u, cross(n, u)]; }
  function look(t, d) {
    let lon = atan2(d[0], d[2]); if (lon < 0) lon += TAU;
    const y = acos(clamp(d[1], -1, 1)) / PI * LH, x = lon / TAU * LW;
    const i = min(LW - 1, floor(x)), j = min(LH - 1, floor(y)), a = x - i, b = y - j, k = j * (LW + 1) + i;
    return (t[k] * (1 - a) + t[k + 1] * a) * (1 - b) + (t[k + LW + 1] * (1 - a) + t[k + LW + 2] * a) * b;
  }
  function surf(t, d) { // 방향 → 겉면의 자리와 법선
    const [u, v] = basis(d), e = .045, r = look(t, d);
    const P = (k, s) => { const q = norm(add(d, k, s)); return mul(q, look(t, q)); };
    return { p: mul(d, r), n: norm(cross(sub(P(u, e), P(u, -e)), sub(P(v, e), P(v, -e)))) };
  }

  /* ---------- 왁스 껍질을 잘게 나누기(판마다 새로) ---------- */
  function shell(ball, seed) {
    const R = rng(seed), t = table(ball), N = ball.cells, M = ball.stretch;
    const turn = ball.still ? [0, 0, 0, 1] : qMul(qAxis([0, 1, 0], R() * TAU), qAxis([1, 0, 0], R() * .5)), jit = ball.jitter === undefined ? 1.25 : ball.jitter, sites = ball.sites && ball.sites();
    const S = [], gap = sqrt(4 * PI / N);
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + .5) / N, s = sqrt(1 - y * y), a = i * 2.399963;
      const d = sites ? sites[i] : [s * cos(a), y, s * sin(a)], [u, v] = basis(d);
      S.push(norm(qRot(turn, add(add(d, u, (R() - .5) * gap * jit), v, (R() - .5) * gap * jit))));
    }
    for (const p of ball.pins || []) { let b = -2, k = 0; for (let i = 0; i < N; i++) { const c = dot(p, S[i]); if (c > b) { b = c; k = i; } } S[k] = p; } // 뾰족한 끝은 조각 한가운데에
    const back = w => norm([w[0] / M[0], w[1] / M[1], w[2] / M[2]]);
    const verts = [], vkey = new Map(), edges = [], ekey = new Map(), cells = [];
    for (let i = 0; i < N; i++) {
      const p = S[i], [u, v] = basis(p), near = [];
      for (let j = 0; j < N; j++) if (j !== i) { const c = dot(p, S[j]); if (c > .5) near.push([c, j]); }
      near.sort((a, b) => b[0] - a[0]); near.length = min(near.length, 26);
      let poly = [[-2, -2, -1], [2, -2, -2], [2, 2, -3], [-2, 2, -4]]; // x, y, 이 점에서 시작하는 변의 이웃
      for (const [c, j] of near) {
        const A = -dot(u, S[j]), B = -dot(v, S[j]), C = 1 - c, out = [];
        for (let k = 0; k < poly.length; k++) {
          const a = poly[k], b = poly[(k + 1) % poly.length], fa = C + A * a[0] + B * a[1], fb = C + A * b[0] + B * b[1];
          if (fa >= 0) out.push(a);
          if ((fa >= 0) !== (fb >= 0)) { const s = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, fa >= 0 ? j : a[2]]); }
        }
        poly = out;
      }
      const loop = poly.map((q, k) => {
        const j = poly[(k + poly.length - 1) % poly.length][2], key = [i, j, q[2]].sort((a, b) => a - b).join();
        let id = vkey.get(key);
        if (id === undefined) { id = verts.length; vkey.set(key, id); const d = back(add(add(p, u, q[0]), v, q[1])); verts.push({ d, ...surf(t, d), e: [] }); }
        return id;
      });
      const cell = { id: i, d: back(p), edges: [], area: 0 };
      loop.forEach((a, k) => {
        const b = loop[(k + 1) % loop.length], j = poly[k][2]; if (a === b) return;
        const key = min(i, j) + '_' + max(i, j); let e = ekey.get(key);
        if (!e) {
          e = { id: edges.length, a, b, L: i, R: -1, pts: [verts[a]], len: 0 };
          const A = verts[a], B = verts[b], axis = norm(cross(A.d, B.d)), l = dist(A.d, B.d), n = l < .03 ? 1 : max(ball.seg, BREAK.of(ball).seg || 0);
          for (let s = 1; s < n; s++) { const f = s / n + (R() - .5) * .25 / n, d = norm(add(add(mul(A.d, 1 - f), B.d, f), axis, (R() - .5) * l * ball.jag)); e.pts.push({ d, ...surf(t, d) }); }
          e.pts.push(B);
          for (let s = 0; s < e.pts.length - 1; s++) e.len += dist(e.pts[s].p, e.pts[s + 1].p);
          edges.push(e); ekey.set(key, e); A.e.push(e.id); B.e.push(e.id);
        } else e.R = i;
        cell.edges.push({ e: e.id, flip: e.a !== a });
      });
      Object.assign(cell, surf(t, cell.d)); cells.push(cell);
    }
    const th = ball.thick, out = [], wall = p => mul(p, 1 - th / len(p));
    const put = (p, n, c, e, kind, D, U, h) => out.push(p[0], p[1], p[2], n[0], n[1], n[2], c, e, kind, D, U, h);
    let area = 0;
    for (const c of cells) for (const { e, flip } of c.edges) {
      const E = edges[e], n = E.pts.length - 1, P = flip ? E.pts.slice().reverse() : E.pts, ci = wall(c.p);
      for (let s = 0; s < n; s++) {
        const a = P[s], b = P[s + 1], ua = flip ? 1 - s / n : s / n, ub = flip ? 1 - (s + 1) / n : (s + 1) / n;
        const x = cross(sub(a.p, c.p), sub(b.p, c.p)), A2 = len(x), h = A2 / max(1e-5, dist(a.p, b.p));
        c.area += A2 / 2;
        put(c.p, c.n, c.id, e, 0, 1, 0, h); put(a.p, a.n, c.id, e, 0, 0, ua, h); put(b.p, b.n, c.id, e, 0, 0, ub, h);
        const ai = wall(a.p), bi = wall(b.p), wn = norm(cross(sub(b.p, a.p), sub(ai, a.p)));
        put(a.p, wn, c.id, e, 1, 0, ua, h); put(ai, wn, c.id, e, 1, 1, ua, h); put(b.p, wn, c.id, e, 1, 0, ub, h);
        put(b.p, wn, c.id, e, 1, 0, ub, h); put(ai, wn, c.id, e, 1, 1, ua, h); put(bi, wn, c.id, e, 1, 1, ub, h);
      }
      const a = P[0], b = P[n], m = k => mul(k, -1);
      put(ci, m(c.n), c.id, e, 2, 1, 0, 1); put(wall(b.p), m(b.n), c.id, e, 2, 0, 0, 1); put(wall(a.p), m(a.n), c.id, e, 2, 0, 0, 1);
      if (n > 1) for (let s = 1; s < n; s++) { put(wall(P[0].p), m(a.n), c.id, e, 2, 0, 0, 1); put(wall(P[s + 1].p), m(b.n), c.id, e, 2, 0, 0, 1); put(wall(P[s].p), m(a.n), c.id, e, 2, 0, 0, 1); }
    }
    for (const c of cells) area += c.area;
    for (let k = 0; k < CRUMBS; k++) { // 부스러기: 작은 쐐기 조각
      const q = [0, 1, 2, 3].map(a => mul(norm([sin(a * 2.1 + k), a === 3 ? 1.1 : -.5 + R() * .5, cos(a * 2.1 + k)]), .6 + R() * .7));
      for (const f of [[0, 1, 2], [0, 3, 1], [1, 3, 2], [2, 3, 0]]) {
        let n = norm(cross(sub(q[f[1]], q[f[0]]), sub(q[f[2]], q[f[0]]))); if (dot(n, q[f[0]]) < 0) n = mul(n, -1);
        for (const a of f) put(q[a], n, N + k, 0, a % 2 ? 0 : 1, .5, 0, 9);
      }
    }
    for (const o of charm(ball)) put(o.p, o.n, N + CRUMBS, 0, 3, o.c[0], o.c[1], o.c[2]);
    return { seed, t, S, cells, edges, verts, area, mesh: new Float32Array(out), locate(d) { const w = norm([d[0] * M[0], d[1] * M[1], d[2] * M[2]]); let b = -2, k = 0; for (let i = 0; i < N; i++) { const c = dot(w, S[i]); if (c > b) { b = c; k = i; } } return k; } };
  }
  const charms = {}, charm = b => charms[b.id] || (charms[b.id] = b.charm ? b.charm() : []);
  function jelly(ball) { // 안의 말랑이
    const t = table(ball, true), W = 96, H = 64, v = [], ix = [];
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
      const phi = clamp(j / H * PI, .002, PI - .002), lon = i / W * TAU, s = sin(phi), { p, n } = surf(t, [s * sin(lon), cos(phi), s * cos(lon)]);
      const q = add(p, norm(p), -ball.thick * (1.12 + (ball.tuck || 0) * exp(-((phi / .55) ** 4)))); v.push(...q, ...n);
      if (i < W && j < H) { const a = j * (W + 1) + i; ix.push(a, a + W + 1, a + 1, a + 1, a + W + 1, a + W + 2); }
    }
    return { v: new Float32Array(v), ix: new Uint16Array(ix) };
  }

  /* ---------- 한 판 ---------- */
  const asin2 = x => Math.asin(clamp(x, -1, 1));
  class Game {
    constructor(ball, seed) {
      const G = this.shell = shell(ball, seed); this.ball = ball; this.seed = seed; this.R = rng(seed ^ 0x9e37);
      const N = this.N = G.cells.length; this.time = 0; this.open = true; this.events = []; this.presses = 0; this.grip = new Map();
      this.on = new Uint8Array(N).fill(1); this.comp = new Int32Array(N); this.loose = new Float32Array(N);
      this.cracked = new Uint8Array(G.edges.length); this.claimed = new Uint8Array(G.edges.length);
      this.live = []; this.runs = []; this.bodies = []; this.movers = []; this.dirty = false;
      this.comps = [{ cells: G.cells.map(c => c.id), area: G.area, main: true }];
      this.cw = 64; this.ch = Math.ceil((N + CRUMBS + 1) * 2 / 64); this.cellTex = new Float32Array(this.cw * this.ch * 4);
      this.eh = Math.ceil(G.edges.length / 64); this.edgeTex = new Float32Array(64 * this.eh * 4);
      for (let i = 0; i <= N + CRUMBS; i++) this.setT(i, i >= N && i < N + CRUMBS ? [0, 0, 0, 0] : [0, 0, 0, 1], [0, 0, 0], i >= N && i < N + CRUMBS ? 1 : 0);
      this.dents = Array.from({ length: DENTS }, () => ({ c: [0, 0, 1], n: [0, 0, 1], x: 0, v: 0, to: 0, r: .3, id: null, t: 0 }));
      this.crumbs = Array.from({ length: CRUMBS }, () => ({ on: false, p: [0, 0, 0], v: [0, 0, 0], q: [0, 0, 0, 1], w: [0, 0, 0], s: 0 })); this.ci = 0;
      this.soft = new Float32Array(N); this.plush = this.shell.cells.map(c => .06 + .4 * smooth(.13, .27, sqrt(c.area))); /* 붙어 있는 조각이 도톰해지는 정도. 잘게 깨지는 볼은 덜 부풀려야 혹처럼 보이지 않는다 */ this.puffs = new Set(); this.nose = [0, 0, 0, 1]; this.noseTo = [0, 0, 0, 1]; this.noseYaw = 0; this.noseT = 0; this.expr = 0; this.fat = 0; this.fatTo = 0; this.lift = 0; this.yaw = 0; this.yv = 0; this.pitch = 0; this.pv = 0; this.sq = 0; this.sv = 0; this.off = [0, 0, 0]; this.ov = [0, 0, 0]; this.pain = 0;
      this.heap = new Float32Array(1600); let lo = 0, hi = 0; for (const v of G.verts) { lo = min(lo, v.p[1]); hi = max(hi, v.p[1]); } for (const o of charm(ball)) { lo = min(lo, o.p[1]); hi = max(hi, o.p[1]); } this.high = hi; this.floor = lo - .005;
      this.pose();
    }
    setT(i, q, t, mode) { const k = i * 8, a = this.cellTex; a[k] = q[0]; a[k + 1] = q[1]; a[k + 2] = q[2]; a[k + 3] = q[3]; a[k + 4] = t[0]; a[k + 5] = t[1]; a[k + 6] = t[2]; a[k + 7] = mode; }
    pose() {
      this.q = qMul(qAxis([1, 0, 0], this.pitch), qAxis([0, 1, 0], this.yaw)); const s = this.sq;
      const F = 1 + this.fat; this.scale = [(1 + s * .5) * F, (1 - s) * F, (1 + s * .5) * F]; const f = this.floor;
      this.pos = [this.off[0], f - f * this.scale[1] + this.off[1] + (this.air || 0), this.off[2]];
      const X = qRot(this.q, [1, 0, 0]), Y = qRot(this.q, [0, 1, 0]), Z = qRot(this.q, [0, 0, 1]), S = this.scale;
      this.mat = [X[0] * S[0], X[1] * S[1], X[2] * S[2], 0, Y[0] * S[0], Y[1] * S[1], Y[2] * S[2], 0, Z[0] * S[0], Z[1] * S[1], Z[2] * S[2], 0, ...this.pos, 1];
    }
    toWorld(p) { const m = this.mat; return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; }
    toLocal(v, point) { const S = this.scale, a = point ? sub(v, this.pos) : v, b = [a[0] / S[0], a[1] / S[1], a[2] / S[2]], q = this.q; return qRot([-q[0], -q[1], -q[2], q[3]], b); }
    pick(o, d) { // 광선이 볼에 닿는 자리
      const O = this.toLocal(o, true), D = norm(this.toLocal(d)), b = dot(O, D), c = dot(O, O) - 2.6, disc = b * b - c; if (disc < 0) return null;
      let s = -b - sqrt(disc), prev = s; const end = -b + sqrt(disc);
      const f = k => { const p = add(O, D, k); return len(p) - look(this.shell.t, norm(p)); };
      for (; s < end; s += .035) { if (f(s) < 0) { let a = prev, z = s; for (let i = 0; i < 9; i++) { const m = (a + z) / 2; if (f(m) < 0) z = m; else a = m; } const p = add(O, D, z); return { p, n: surf(this.shell.t, norm(p)).n, cell: this.shell.locate(norm(p)) }; } prev = s; }
      return null;
    }
    dent(p) { let q = p; for (const k of this.dents) { if (abs(k.x) < 1e-4) continue; const d = dist(p, k.c), r = k.r; q = add(q, k.n, -k.x * exp(-d * d / (r * r)) + k.x * .3 * exp(-((d - 1.7 * r) ** 2) / (r * r * .4))); } return q; }

    /* 누르기, 문지르기, 떼기 */
    press(id, hit) {
      if (!this.open || !hit) return; this.presses++;
      this.expr = this.presses % 5 === 3 ? 1 : this.presses % 7 === 5 ? 2 : 0; this.release(id); const free = this.dents.filter(d => d.id === null).sort((a, b) => abs(a.x) - abs(b.x))[0]; if (free) { free.id = id; free.pop = 0; free.x *= .2; free.v = 0; }
      const since = this.time - (this.lastPress === undefined ? -1 : this.lastPress); this.lastPress = this.time; const g = { hit, last: hit.p, dent: free, t: 0, n: 0, k: clamp(.12 + since * 3.5, .32, 1.7) }; this.grip.set(id, g); // 마구 두드리면 한 번 한 번이 약해지고, 숨을 고르고 누르면 묵직해진다
      const w = qRot(this.q, hit.p); this.yv -= w[0] * .55; this.pv += (w[1]) * -.35; this.sv += 1.5; this.ov = add(this.ov, qRot(this.q, hit.n), -.55);
      this.pulse(g, 1);
    }
    move(id, hit, dx) {
      const g = this.grip.get(id); if (!g) return; this.yv += clamp(dx, -.2, .2) * 2.4; if (!hit) return; g.hit = hit;
      if (g.dent) { g.dent.c = hit.p; g.dent.n = norm(add(norm(hit.p), hit.n)); }
      if (dist(hit.p, g.last) > .2 && this.time - (g.at || 0) > .17) { g.last = hit.p; g.at = this.time; g.n = 0; this.pulse(g, .3); } // 문지르기: 두드리기보다 약하고 고르게
    }
    release(id) { const g = this.grip.get(id); if (g) { if (g.dent) { g.dent.id = null; const soft = !this.on[g.hit.cell]; g.dent.to = soft ? clamp(g.dent.to * .42, 0, .1) : 0; g.dent.r = soft ? g.dent.r * .9 : g.dent.r; } // 속살을 누른 자국은 말랑이처럼 얕게 남았다가 점괘를 볼 때 heal()로 차오른다
      this.grip.delete(id); } }
    heal(calm) { // 눌린 자국이 하나씩 뽀용 하고 차오른다. 모양 자료(on, cracked, bodies, runs)는 건드리지 않는다
      const L = this.dents.filter(d => d.to > .004 || abs(d.x) > .012).sort((a, b) => b.x - a.x); L.forEach((d, i) => { d.id = null; d.pop = this.time + (calm ? 0 : .06 + i * .085); d.calm = calm; }); if (!calm) { this.fatTo = max(this.fatTo, .075); this.sv -= 2.4; } this.plump = this.time + .1 + L.length * .085; return L.length; }
    releaseAll() { for (const k of [...this.grip.keys()]) this.release(k); }

    pulse(g, k) {
      k *= g.k || 1;
      const B = this.ball, C = B.crack, G = this.shell, hit = g.hit, R = this.R, wax = this.on[hit.cell], hp = hit.p;
      if (g.dent) Object.assign(g.dent, { c: hp, n: norm(add(norm(hp), hit.n)), to: (wax ? .085 : .25) * (B.squish || 1) * (.8 + .2 * k), r: wax ? .3 : .36, t: this.time });
      const world = this.toWorld(hp), out = qRot(this.q, hit.n); this.pain = min(1, this.pain + .5 * k);
      if (B.swell) { this.fatTo = min(.2, this.fatTo + .022 * k); for (const c of this.comps) if (!c.main) c.push = (c.push || 0) + .1 * k; }
      if (!wax) this.events.push({ type: 'squish', power: k, x: world[0], p: world, n: out });
      else {
        this.events.push({ type: 'crack', power: k, x: world[0], p: world, n: out });
        const cr = C.crush * (.75 + .5 * R()) * (.7 + .4 * k) * (1 + g.n * .14);
        for (const c of G.cells) if (this.on[c.id] && (c.id === hit.cell || dist(c.p, hp) < cr)) for (const { e } of c.edges) if (R() < C.shatter || c.id === hit.cell) this.schedule(e, this.time + dist(c.p, hp) / C.speed, .03, 2, -1);
        const rim = new Set(); for (const c of G.cells) if (this.on[c.id] && dist(c.p, hp) < cr + .06) for (const { e } of c.edges) if (this.claimed[e]) for (const v of [G.edges[e].a, G.edges[e].b]) if (G.verts[v].e.some(x => !this.claimed[x])) rim.add(v);
        const loop = [...rim], n = !loop.length ? 0 : Math.round(C.runs[0] + R() * (C.runs[1] - C.runs[0])) * (k > .9 ? 1 : .6);
        for (let i = 0; i < n; i++) { const v = loop[floor(R() * loop.length)]; this.run(v, norm(sub(G.verts[v].p, hp)), (C.reach[0] + R() * (C.reach[1] - C.reach[0])) * k, .012 + dist(G.verts[v].p, hp) / C.speed, 0); }
        if (C.claw) { // 할퀴기: 나란한 금 여러 줄
          const [u, v] = basis(norm(hp)), a = R() * TAU, d = add(mul(u, cos(a)), v, sin(a)), s = cross(norm(hp), d);
          for (let i = 0; i < C.claw; i++) { const at = add(add(hp, d, -.34 - R() * .1), s, (i - (C.claw - 1) / 2) * .17), cell = G.cells[G.locate(norm(at))]; if (!this.on[cell.id]) continue; const e = G.edges[cell.edges[0].e]; this.run(e.a, d, (C.clawReach[0] + R() * (C.clawReach[1] - C.clawReach[0])) * k, .01 + i * .028, 1); }
        }
        this.puff(world, out, Math.round((3 + R() * 5) * k * B.crumb));
      }
      const L = B.loosen, rad = L.reach * (wax ? 1 : 1.25);
      for (const c of this.comps) {
        if (c.main) continue; let d = 9; for (const i of c.cells) d = min(d, dist(G.cells[i].p, hp)); if (d > rad) continue;
        const need = L.need + c.area / L.area * (.3 + .7 * this.support(c)); c.push = (c.push || 0) + k * (1 - d / rad) / need / (B.tough || 1) / (this.ease || 1) * (wax ? 1 : 1.3);
        if (c.push >= 1) c.go = this.time + d * .12 + R() * .05, c.from = hp;
      }
    }
    /* 크게 부수기: 약점과 필살기. 겉면의 한 구역을 덩어리 몇 개로 나눠 금을 내고 떼어 낸다. 보통 누르기와 같은 금과 조각이라 모양 읽기에 그대로 들어간다 */
    front(d) { return norm(this.toLocal(d)); } // 화면에서 본 방향 → 볼의 방향
    blast(when, chunk, force, from) { // when(볼에서 본 방향, 칸) → 몇 초 뒤에 깨질지, 음수면 그대로. chunk: 덩어리 하나의 크기
      const G = this.shell, R = this.R, pool = []; for (const c of G.cells) if (this.on[c.id]) { const t = when(c.d, c); if (t >= 0) pool.push([c, t]); } if (!pool.length) return 0;
      let area = 0; for (const [c] of pool) area += c.area; const n = max(1, Math.round(area / G.area / chunk)), seeds = []; for (let i = 0; i < n * 3 && seeds.length < n; i++) { const c = pool[floor(R() * pool.length)][0]; if (seeds.every(s => dist(s.p, c.p) > .16)) seeds.push(c); }
      const of = new Map(); for (const [c] of pool) { let b = 0, k = 9; seeds.forEach((s, i) => { const d = dist(s.p, c.p); if (d < k) { k = d; b = i; } }); of.set(c.id, b); }
      for (const [c, t] of pool) for (const { e } of c.edges) { const E = G.edges[e], o = E.L === c.id ? E.R : E.L; if (of.get(o) !== of.get(c.id)) this.schedule(e, this.time + t, .03, 2, -1); }
      const at = seeds.map(() => 9); for (const [c, t] of pool) { const b = of.get(c.id); at[b] = min(at[b], t); } const list = seeds.map((s, b) => ({ at: this.time + at[b] + .06, cell: s.id, force, from: from || s.p })); this.shed = [...(this.shed || []), ...list]; return area / G.area;
    }
    smash(kind) { // 필살기 열 가지. 화면에서 보이는 쪽을 기준으로 구역을 정한다
      const q = this.q, W = d => qRot(q, d), R = this.R, band = (x, w) => abs(x) < w, S = []; for (let i = 0; i < 10; i++) { const a = R() * TAU, k = sqrt(R()) * .8; S.push(norm([cos(a) * k, sin(a) * k * .9 + .05, sqrt(max(.05, 1 - k * k))])); }
      const K = {
        split: d => { const w = W(d); return w[2] > -.35 && band(w[0], .27) ? (1 - w[1]) * .11 : -1; },
        claw: d => { const w = W(d), u = (w[0] + w[1] * .8) / 1.28, v = (w[1] - w[0] * .8) / 1.28; return w[2] > 0 && [-.46, 0, .46].some(x => band(u - x, .135)) ? (1 - v) * .06 + (u > .2 ? .1 : u > -.2 ? .05 : 0) : -1; },
        rain: d => { const w = W(d); let b = -1; S.forEach((p, i) => { if (b < 0 && dot(w, p) > .962) b = i * .042; }); return b; },
        spin: d => { const w = W(d); return band(w[1] - .02, .23) ? (atan2(w[0], w[2]) + PI) / TAU * .34 : -1; },
        ring: d => { const a = acos(clamp(W(d)[2], -1, 1)); return a < .3 ? 0 : band(a - .98, .2) ? .14 : -1; },
        drill: d => { const w = W(d), a = acos(clamp(w[2], -1, 1)); if (a > 1.3) return -1; if (a < .24) return 0; const f = ((a / .46 - atan2(w[1], w[0]) / TAU) % 1 + 1) % 1; return f < .5 ? a * .24 : -1; },
        cross: d => { const w = W(d); if (w[2] < .05) return -1; const a = band(w[0] - w[1], .21), b = band(w[0] + w[1], .21); return a ? (1 - w[1]) * .06 : b ? .1 + (1 - w[1]) * .06 : -1; },
        slam: d => { const w = W(d); return w[1] < -.3 ? (w[1] + 1) * .12 : -1; },
        pop: d => { const w = W(d); return S.some((p, i) => i < 7 && dot(w, p) > .945) || S.some((p, i) => i < 4 && dot(w, [-p[0], p[1], -p[2]]) > .94) ? .02 : -1; },
        peel: d => { const w = W(d), a = atan2(w[0], w[2]); if (abs(a) > 1.45) return -1; const f = ((a + 1.45) / .72) % 1; return f < .5 ? (1 - w[1]) * .12 + floor((a + 1.45) / .72) * .035 : -1; }
      }; const area = this.blast(K[kind] || K.ring, kind === 'peel' || kind === 'split' ? .045 : .03, kind === 'pop' ? 1.6 : 1.15);
      if (kind === 'spin' || kind === 'drill') this.yv = 4 * (R() < .5 ? -1 : 1); if (kind === 'slam') { this.ov = [0, -4.5, 0]; this.sv += 7; } else if (kind === 'pop') { this.fatTo = .16; this.sv -= 4; } else this.sv += 4; this.pain = 1; return area;
    }
    shatter() { for (const c of this.comps) if (!c.gone) { c.main = false; } return this.blast(() => this.R() * .1, .02, 1.5); } // 마지막 한 방: 남은 왁스가 모두 떨어진다
    strip(d, k, wait = 0) { this.wipe = { d, k, at: this.time + wait }; } // d 쪽을 덮은 조각은 남김없이 떨어진다. k: 코사인, -2면 온몸
    tidy(wait = 0) { const f = this.ball.face; this.wipe = { d: norm(qRot(this.noseTo, norm([f[0], f[1], sqrt(max(.05, 1 - f[0] * f[0] - f[1] * f[1]))]))), k: .84, at: this.time + wait, small: .014 }; } // 다 부순 뒤: 얼굴 둘레에 붙어 있던 부스러기만 톡톡 떨어진다. 큰 껍질은 그대로. 모양은 그 뒤에 읽는다
    support(c) { const G = this.shell; let a = 0, b = 0; const me = this.comp[c.cells[0]]; for (const i of c.cells) for (const { e } of G.cells[i].edges) { const E = G.edges[e], o = E.L === i ? E.R : E.L; if (o >= 0 && this.comp[o] === me && this.on[o]) continue; a += E.len; if (o >= 0 && this.on[o]) b += E.len; } return a ? b / a : 0; }

    schedule(e, at, dur, from, run) { if (this.claimed[e]) return false; this.claimed[e] = 1; this.live.push({ e, at, dur: max(.008, dur), from, run }); return true; }
    run(v, d, energy, delay, depth) { // 금 한 줄: 겉면의 모서리를 따라 힘이 다할 때까지 달린다
      const G = this.shell, C = this.ball.crack, R = this.R, id = this.runs.length, run = { edges: [], start: v, len: 0 }; this.runs.push(run);
      let at = this.time + delay;
      for (let guard = 0; energy > 0 && guard < 60; guard++) {
        const P = G.verts[v]; let best = null, bs = -.35, hitOld = false;
        for (const e of P.e) {
          const E = G.edges[e]; if (this.claimed[e]) { if (this.cracked[e]) hitOld = true; continue; }
          const w = E.a === v ? E.b : E.a, dir = norm(sub(G.verts[w].p, P.p)), s = dot(dir, d) * C.inertia + (R() - .5) * C.wander + C.vertical * (abs(dir[1]) - .5);
          if (dot(dir, d) > -.3 && s > bs) { bs = s; best = { e, w, dir, E }; }
        }
        if (!best || (hitOld && guard > 0 && R() > C.pass)) break;
        const dur = best.E.len / C.speed; if (!this.schedule(best.e, at, dur, best.E.a === v ? 0 : 1, id)) break;
        run.edges.push({ e: best.e, to: best.w }); at += dur; if (C.curl) d = norm(add(d, cross(P.n, d), C.curl * (id % 2 ? 1 : -1) * best.E.len)); energy -= best.E.len; v = best.w; d = norm(add(mul(d, C.memory), best.dir, 1 - C.memory));
        if (depth < 2 && R() < C.branch) { const n = P.n, side = cross(n, d); this.run(v, norm(add(d, side, R() < .5 ? 1.1 : -1.1)), energy * (.35 + R() * .4), at - this.time, depth + 1); }
      }
    }
    split() { // 끊긴 자리를 따라 껍질을 조각으로 다시 나눈다
      const G = this.shell, old = this.comp.slice(), seen = new Uint8Array(this.N), prev = this.comps, next = [];
      for (let s = 0; s < this.N; s++) {
        if (seen[s] || !this.on[s]) continue; const cells = [s]; seen[s] = 1; let area = 0;
        for (let h = 0; h < cells.length; h++) { const c = G.cells[cells[h]]; area += c.area; this.comp[c.id] = next.length; for (const { e } of c.edges) { if (this.cracked[e]) continue; const E = G.edges[e], o = E.L === c.id ? E.R : E.L; if (o >= 0 && this.on[o] && !seen[o]) { seen[o] = 1; cells.push(o); } } }
        next.push({ cells, area, main: area > G.area * this.ball.loosen.share, was: old[s] });
      }
      const kids = {}; for (const c of next) kids[c.was] = (kids[c.was] || 0) + 1;
      for (const c of next) {
        const p = prev[c.was]; if (p && kids[c.was] === 1 && p.cells.length === c.cells.length) { c.push = p.push; c.go = p.go; c.from = p.from; continue; }
        c.push = p ? (p.push || 0) * .6 : 0; this.settle(c);
      }
      this.comps = next;
    }
    centroid(c) { let p = [0, 0, 0], a = 0; for (const i of c.cells) { const k = this.shell.cells[i]; p = add(p, k.p, k.area); a += k.area; } return mul(p, 1 / a); }
    settle(c) { // 떨어지기 전 조각이 살짝 들뜨고 틀어진다
      const o = this.centroid(c), R = this.R, size = sqrt(c.area); let q = [0, 0, 0, 1], t = [0, 0, 0];
      if (!c.main) {
        const n = norm(o), [u, v] = basis(n), a = R() * TAU, k = clamp(.018 / size, .012, .085); q = qMul(qAxis(norm(add(mul(u, cos(a)), v, sin(a))), k * (.5 + R())), qAxis(n, (R() - .5) * k));
        const s = sqrt(1 - clamp(.006 / size, .003, .05)), lift = .002 + R() * .012; t = sub(add(o, n, lift), mul(qRot(q, o), s * s)); q = mul4(q, s);
      }
      c.q = q; c.t = t; for (const i of c.cells) { if (!c.main) this.puffs.add(i); this.setT(i, q, t, this.soft[i] * this.plush[i]); }
    }
    drop(c) {
      const G = this.shell, R = this.R, o = this.centroid(c), n0 = norm(o), n = norm(qRot(this.q, n0)), s2 = c.q ? dot(c.q, c.q) + c.q[3] ** 2 : 1, q0 = c.q ? qNorm(c.q) : [0, 0, 0, 1];
      const here = add(qRot(q0, mul(o, s2)), c.t || [0, 0, 0]), p = this.toWorld(this.dent(here)); let rad = 0; for (const i of c.cells) rad = max(rad, dist(G.cells[i].p, o)); rad += .05;
      const away = c.from ? norm(add(qRot(this.q, sub(o, c.from)), n, .4)) : n, big = clamp(1.25 - sqrt(c.area) * .6, .45, 1.2) * this.ball.pop;
      const F = c.force || 1, v = add(add(mul(n, (1 + R() * 1.6) * big * F), away, (.3 + R() * .9) * big), [0, 1, 0], .5 + R() * 1.3 * F); if (c.force && n[2] > .35 && (this.near || 0) < 3 && R() < .3) { this.near = (this.near || 0) + 1; v[2] = 8 + R() * 3; v[1] = 1.5 + R() * 2; v[0] = (R() - .5) * 3; } // 몇 조각은 화면 앞으로 날아온다
      let flat = [0, 0, 0]; for (const i of c.cells) flat = add(flat, G.cells[i].n, G.cells[i].area);
      const b = { cells: c.cells.slice(), o, p, v, q: qMul(this.q, q0), w: mul(norm([R() - .5, R() - .5, R() - .5]), (3 + R() * 9) * big), rad, n: norm(flat), s: sqrt(s2), area: c.area, still: 0, hits: 0, h: 0 };
      for (const i of c.cells) { this.on[i] = 0; this.puffs.delete(i); } for (const i of c.cells) for (const { e } of G.cells[i].edges) { const E = G.edges[e], o = E.L === i ? E.R : E.L; if (o >= 0 && this.on[o]) this.puffs.add(o); } this.bodies.push(b); const L = BREAK.launch(this, b, c); this.movers.push(...L); for (const x of L) this.write(x); c.gone = true; this.dirty = true;
      this.events.push({ type: 'snap', power: clamp(sqrt(c.area) * 2, .2, 1), x: p[0], p: p.slice(), n, area: c.area / G.area }); this.puff(p, n, 1 + R() * 2 | 0);
    }
    size(b, want, dt) { if (b.f === undefined) { b.f = 1; b.s0 = b.s; } if (b.f === want) return; b.f = Math.abs(want - b.f) < .004 ? want : b.f + (want - b.f) * min(1, dt * 7); b.s = b.s0 * sqrt(b.f); } // 떠 있는 동안 조각을 줄였다가 되돌린다
    write(b) { if (b.flex && BREAK.write(this, b)) return; const s2 = b.s * b.s, t = sub(b.p, qRot(b.q, mul(b.o, s2))), q = mul4(b.q, b.s); for (const i of b.cells) this.setT(i, q, t, 1 + (b.m || 0)); }
    /* 속 캐릭터의 얼굴: 왁스에 가려져 있으면 가까운 구멍으로 옮겨 가 쏙 내다본다. 왁스와 조각은 그대로다 */
    seek(now) {
      const f = this.ball.face, F = norm([f[0], f[1], sqrt(max(.05, 1 - f[0] * f[0] - f[1] * f[1]))]), G = this.shell, see = (d, w) => { let a = 0, b = 0; for (const c of G.cells) { const k = dot(c.d, d); if (k > w) { a += c.area; if (!this.on[c.id]) b += c.area; } } return a ? b / a : 0; }, WIDE = .87, home = see(F, WIDE), was = see(qRot(this.noseTo, F), WIDE);
      let best = F, top = home > .62 || BREAK.of(this.ball).still ? 9 : home + .12; if (top < 9) { if (was > .1) { const cur = qRot(this.noseTo, F), v = was + .14 - acos(clamp(dot(cur, F), -1, 1)) * .16; if (v > top) { top = v; best = cur; } } for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, s = sqrt(1 - y * y), a = i * 2.399963, d = [s * cos(a), y, s * sin(a)], g = acos(clamp(dot(d, F), -1, 1)); if (g > 1.5 || abs(y) > .62) continue; const v = see(d, WIDE) - g * .16; if (v > top) { top = v; best = d; } } if (top < .22) best = F; }
      const yaw = atan2(best[0], best[2]) - atan2(F[0], F[2]), a = qAxis([0, 1, 0], yaw), mid = qRot(a, F), side = norm(cross(mid, [0, 1, 0])), up = asin2(best[1]) - asin2(F[1]); this.noseTo = qMul(qAxis(side, up), a); this.noseYaw = yaw; if (now) { this.nose = this.noseTo.slice(); this.turnNose(1); }
    }
    turnNose(k) { const a = this.nose, b = this.noseTo, s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = this.nose = qNorm([0, 1, 2, 3].map(i => a[i] + (b[i] * s - a[i]) * k)), c = [-q[0], -q[1], -q[2], q[3]], X = qRot(c, [1, 0, 0]), Y = qRot(c, [0, 1, 0]), Z = qRot(c, [0, 0, 1]); this.noseM = [...X, ...Y, ...Z]; }
    mood() { return this.pain > .3 ? this.expr === 1 ? [0, 0, 3, 0] : this.expr === 2 ? [0, 0, 2, .35] : [this.pain, 0, 0, 0] : [0, 0, 0, 0]; } // 간지러워 웃기, 찡긋, 동그란 눈
    reach(d) { return look(this.shell.t, d); }
    puff(p, n, k) { const R = this.R; for (; k > 0; k--) { const c = this.crumbs[this.ci++ % CRUMBS]; c.on = true; c.p = add(p, n, .03); c.v = add(mul(n, .8 + R() * 2.4), [(R() - .5) * 2.2, .4 + R() * 1.8, (R() - .5) * 2.2]); c.w = [R() * 20 - 10, R() * 20 - 10, R() * 20 - 10]; c.q = qAxis(norm([R() - .5, R(), R() - .5]), R() * 6); c.s = this.ball.crumbSize * (.35 + R() * R() * 1.1); } }

    bump(p, v, rad) { // 볼을 뚫고 지나가지 않게
      const d = this.toLocal(p, true), l = len(d), r = look(this.shell.t, mul(d, 1 / (l || 1))) - this.ball.thick * .6 + rad; if (l >= r) return p;
      const n = norm(qRot(this.q, surf(this.shell.t, mul(d, 1 / l)).n)), vn = dot(v, n); if (vn < 0) { const k = -1.25 * vn; v[0] += n[0] * k; v[1] += n[1] * k; v[2] += n[2] * k; } return add(p, n, min(.05, r - l));
    }
    heapAt(p) { const x = clamp((p[0] + 4) / 8 * 40 | 0, 0, 39), z = clamp((p[2] + 4) / 8 * 40 | 0, 0, 39); return z * 40 + x; }
    spin(q, w, dt) { const a = len(w); return a < 1e-4 ? q : qNorm(qMul(qAxis(mul(w, 1 / a), a * dt), q)); }

    step(dt) {
      this.time += dt; const T = this.time, G = this.shell, C = this.ball.crack, f = this.floor;
      if (this.live.length) {
        const keep = []; let ticks = 0;
        for (const l of this.live) { const k = clamp((T - l.at) / l.dur, 0, 1), i = l.e * 4, E = this.edgeTex; if (k > 0) { if (l.from === 2) { E[i] = k * .51; E[i + 1] = k * .51; } else E[i + l.from] = k; E[i + 2] = C.width * (l.run < 0 ? .8 : 1); } if (k >= 1) { this.cracked[l.e] = 1; this.dirty = true; if (l.run >= 0) { this.runs[l.run].len += G.edges[l.e].len; this.runs[l.run].done = (this.runs[l.run].done || 0) + 1; ticks++; } } else keep.push(l); }
        this.live = keep; if (ticks) this.events.push({ type: 'tick', power: min(1, ticks / 6), x: 0 });
      }
      for (const i of this.puffs) { const k = this.soft[i] = min(1, this.soft[i] + dt * 6); if (this.on[i]) this.cellTex[i * 8 + 7] = k * this.plush[i]; if (k >= 1) this.puffs.delete(i); }
      if (T > this.noseT) { this.noseT = T + .3; this.seek(); } this.turnNose(min(1, dt * 11));
      if (this.dirty) { this.dirty = false; this.split(); } for (const b of this.bodies) if (b.bits) b.p = b.bits[0].p;
      for (const g of this.grip.values()) { g.t += dt; if (this.open && g.t > .11 && g.n < 7) { g.t = 0; g.n++; this.pulse(g, .24); } }
      if (this.shed && this.shed.length) { const wait = []; for (const s of this.shed) { if (T < s.at) { wait.push(s); continue; } if (!this.on[s.cell]) continue; const c = this.comps[this.comp[s.cell]]; if (!c || c.gone) continue; if (c.main && c.area > G.area * .2) continue; c.main = false; c.go = T; c.from = s.from; c.force = s.force; } this.shed = wait; }
      if (this.wipe && T >= this.wipe.at) for (const c of this.comps) if (!c.go && !(this.wipe.small && (c.main || c.area > G.area * this.wipe.small)) && c.cells.some(i => dot(G.cells[i].d, this.wipe.d) > this.wipe.k)) { c.main = false; c.go = T + this.R() * .1; }
      let fell = 0; for (const c of this.comps) if (!c.main && c.go && T >= c.go && fell < 9) { this.drop(c); fell++; }
      if (this.plump && T > this.plump) { this.plump = 0; this.sv += 3.4; this.events.push({ type: 'plump', power: 1, x: 0, p: this.toWorld([0, 0, 0]), n: [0, 0, 1] }); }
      for (const d of this.dents) { if (d.pop && T >= d.pop) { d.pop = 0; d.to = 0; if (!d.calm) { d.v = -3.4; this.sv += .9; this.events.push({ type: 'plop', power: .5, x: d.c[0], p: this.toWorld(d.c), n: qRot(this.q, d.n) }); } } if (d.id === null && d.x === 0 && d.v === 0 && !d.to) continue; if (d.id === null && d.to && this.open) d.to *= exp(-dt * .16); d.v += ((d.to - d.x) * 1100 - d.v * (d.id === null ? 15 : 34)) * dt; d.x += d.v * dt; if (d.id === null && !d.to && abs(d.x) < 2e-4 && abs(d.v) < .01) d.x = d.v = 0; }
      this.fat += (this.fatTo - this.fat) * min(1, dt * 14); if (!this.open) this.fatTo *= exp(-dt * 3);
      const wob = this.ball.wobble; this.sv += (-this.sq * 300 * wob - this.sv * 9) * dt; this.sq = clamp(this.sq + this.sv * dt, -.16, .16);
      for (let i = 0; i < 3; i++) { this.ov[i] += (-this.off[i] * 260 - this.ov[i] * 13) * dt; this.off[i] = clamp(this.off[i] + this.ov[i] * dt, -.12, .12); }
      if (this.face !== undefined) { let d = (this.face || -this.noseYaw) - this.yaw; d = atan2(sin(d), cos(d)); this.yv += (d * 26 - this.yv * 9) * dt; } else this.yv *= exp(-2.1 * dt);
      if (this.open && this.presses && this.face === undefined && T > (this.look || 0)) { // 앞이 비면 왁스가 남은 쪽으로 슬쩍 돌아간다
        this.look = T + .12; let on = 0, all = 0, X = 0, Z = 0; const a = cos(this.yaw), b = sin(this.yaw);
        for (const c of G.cells) { const x = c.d[0] * a + c.d[2] * b, z = c.d[2] * a - c.d[0] * b, k = this.on[c.id] * c.area; X += x * k; Z += z * k; if (z > .3) { on += k; all += c.area; } }
        const need = clamp(1.05 - on / all, 0, 1); this.want = need > .3 ? -need * 2.2 * clamp(atan2(X, Z) || 0, -1, 1) : 0;
      }
      if (this.open && this.want) this.yv += this.want * dt * 2.4;
      this.yv = clamp(this.yv, -4, 4); this.yaw += this.yv * dt; this.pv += (-this.pitch * 60 - this.pv * 8) * dt; this.pitch = clamp(this.pitch + this.pv * dt, -.3, .3); this.pain = max(0, this.pain - dt * 2.2); if (this.fly || this.air) { this.air = (this.air || 0) + ((this.fly || 0) - (this.air || 0)) * min(1, dt * 8); if (!this.fly && this.air < .002) this.air = 0; } this.pose();
      if (this.lift) { // 점괘를 읽는 동안 조각이 떠올라 볼 둘레를 돈다
        this.liftT = (this.liftT || 0) + dt; if (this.into) this.intoT += dt; const up = smooth(0, .8, this.liftT); let i = 0;
        const T2 = this.into, H2 = this.halo; for (const b of this.movers) { BREAK.move(this, b, dt);
          this.size(b, T2 && i < T2.length ? min(1, T2.gap / b.rad) : H2 ? min(1, H2.s / b.rad) : 1, dt);
          if (T2 && i < T2.length) { // 떠 있던 조각이 글자 자리로 모인다
            const q = T2[i++], g = smooth(0, .7, this.intoT - (i % 17) * .012), n = qRot(b.q, b.n); for (let j = 0; j < 3; j++) { b.v[j] += ((q[j] - b.p[j]) * 70 * g - b.v[j] * (3 + 12 * g)) * dt; b.p[j] += b.v[j] * dt; } const ax = cross(n, [0, 0, 1]), s = n[2] < -.95 ? [1, 0, 0] : ax; for (let j = 0; j < 3; j++) b.w[j] += (s[j] * 11 * g - b.w[j]) * min(1, dt * 9); b.q = this.spin(b.q, b.w, dt); this.write(b); continue;
          }
          const h = (i * .618) % 1, a = i * 2.4 + this.liftT * (H2 ? 1.7 : 1.5 + h * .9), r = H2 ? H2.r * (1 + .1 * h) : 1.42 + .34 * ((i * .377) % 1), y = H2 ? H2.y + (this.air || 0) - H2.tilt * cos(a) + (h - .5) * .16 : (h * 2 - 1) * .95 + .08 * sin(this.liftT * 2 + i); i++; // halo: 기울어진 고리
          const to = [sin(a) * r, y, cos(a) * r], k = up * (9 + 5 * h); for (let j = 0; j < 3; j++) { b.v[j] += ((to[j] - b.p[j]) * k * 2.2 - b.v[j] * (1 + up * 4.2)) * dt; b.p[j] += b.v[j] * dt; } b.w = mul(b.w, exp(-dt * .5)); if (len(b.w) < 1.4) b.w = add(b.w, [.2, .3, .1], dt * 8); b.q = this.spin(b.q, b.w, dt); this.write(b);
        }
      } else for (const b of this.movers) { if (b.still <= .3 && BREAK.move(this, b, dt)) { this.write(b); continue; }
        if (b.f !== undefined && b.f < 1) { this.size(b, 1, dt); if (b.still > .3) this.write(b); } if (b.still > .3) continue; b.v[1] -= (b.g || 11.5) * dt; b.p = add(b.p, b.v, dt); b.q = this.spin(b.q, b.w, dt); if (b.hits < 5) b.p = this.bump(b.p, b.v, .02);
        const n = qRot(b.q, b.n), low = b.rad * .8 * sqrt(max(0, 1 - n[1] * n[1])) + .015, hi = this.heapAt(b.p), g = f + (b.m > .5 ? min(low, .05) : low) + min(b.pile ? .5 : .22, this.heap[hi]);
        if (b.p[1] < g) {
          b.p[1] += (g - b.p[1]) * .6; if (b.v[1] < -.5 && b.hits < 3) this.events.push({ type: 'land', power: clamp(-b.v[1] * sqrt(b.area) * .55, .08, 1), x: b.p[0] });
          if (b.v[1] < 0) { b.v[1] *= b.v[1] < -.9 ? -(b.up || .24) : -.1; b.hits++; } const rub = b.live && abs(b.v[1]) > .4 ? .94 : .8; b.v[0] *= rub; b.v[2] *= rub; const up = n[1] >= 0 ? 1 : -1, ax = cross(n, [0, up, 0]); b.w = add(mul(b.w, .8), abs(n[1]) < .08 ? [1, 0, .4] : ax, 3.4);
          if (hypot(b.v[0], b.v[2]) < .25 && abs(b.v[1]) < .3 && 1 - abs(n[1]) < .06) { b.still += dt * 8; if (b.still > .3) this.heap[hi] += b.pile || .03; }
        }
        this.write(b);
      }
      for (let i = 0; i < CRUMBS; i++) { const c = this.crumbs[i]; if (!c.on) continue; c.v[1] -= 11.5 * dt; c.p = add(c.p, c.v, dt); c.q = this.spin(c.q, c.w, dt); c.p = this.bump(c.p, c.v, .01); const g = f + c.s * .5; if (c.p[1] < g) { c.p[1] = g; c.v[1] *= -.3; c.v[0] *= .6; c.v[2] *= .6; c.w = mul(c.w, .5); c.s *= exp(-dt * 5); if (c.s < .003) { c.on = false; c.s = 0; } } this.setT(this.N + i, mul4(c.q, sqrt(c.s)), c.p, 1); }
    }
    gather(points) { // 뜬 조각을 글자 자리로. 큰 조각부터 앞자리에 앉힌다. null이면 다시 돈다
      this.into = points; this.intoT = 0; if (points) this.movers.sort((a, b) => b.area - a.area); }
    sink() { this.lift = 0; this.into = this.halo = null; for (const b of this.movers) { b.still = 0; b.hits = 0; b.v = mul(b.v, .3); } }
    cracks(n = 12) { // 가장 긴 금부터 길 n개
      const G = this.shell; return this.runs.filter(r => r.done > 1).sort((a, b) => b.len - a.len).slice(0, n).map(r => { let v = r.start; const path = [G.verts[v].p]; for (const s of r.edges.slice(0, r.done)) { const E = G.edges[s.e], P = E.a === v ? E.pts : E.pts.slice().reverse(); path.push(...P.slice(1).map(x => x.p)); v = s.to; } return path.map(p => mul(p, (len(p) + .014) / len(p))); }); }
    bare() { // 가장 넓게 벗겨진 곳: 가운데 방향과 가장자리 선
      const G = this.shell, seen = new Uint8Array(this.N); let win = null; for (let s = 0; s < this.N; s++) { if (seen[s] || this.on[s]) continue; const q = [s]; seen[s] = 1; let a = 0, d = [0, 0, 0]; for (let h = 0; h < q.length; h++) { const c = G.cells[q[h]]; a += c.area; d = add(d, c.d, c.area); for (const { e } of c.edges) { const E = G.edges[e], o = E.L === c.id ? E.R : E.L; if (o >= 0 && !this.on[o] && !seen[o]) { seen[o] = 1; q.push(o); } } } if (!win || a > win.a) win = { a, d, q }; }
      if (!win) return null; const mine = new Set(win.q), rim = new Map(), put = (v, e) => { if (!rim.has(v)) rim.set(v, []); rim.get(v).push(e); }, left = new Set(); for (const id of win.q) for (const { e } of G.cells[id].edges) { const E = G.edges[e], o = E.L === id ? E.R : E.L; if (o >= 0 && !mine.has(o)) { left.add(e); put(E.a, e); put(E.b, e); } }
      const loops = []; while (left.size) { const e0 = left.values().next().value, E0 = G.edges[e0]; left.delete(e0); const path = E0.pts.map(x => x.p); let v = E0.b; for (;;) { const e = (rim.get(v) || []).find(x => left.has(x)); if (e === undefined) break; left.delete(e); const E = G.edges[e], P = E.a === v ? E.pts : E.pts.slice().reverse(); path.push(...P.slice(1).map(x => x.p)); v = E.a === v ? E.b : E.a; } if (path.length > 5) loops.push(path.map(p => mul(p, (len(p) + .012) / len(p)))); }
      return { area: win.a / G.area, dir: norm(win.d), loops: loops.sort((a, b) => b.length - a.length).slice(0, 8) }; }
    raise(halo = null) { this.into = null; this.halo = halo; this.lift = 1; this.liftT = 0; for (const b of this.movers) { BREAK.free(b); b.still = 0; b.hits = 9; b.w = [(this.R() - .5) * 5, (this.R() - .5) * 5, (this.R() - .5) * 5]; } }
    burst(k = 1) { this.lift = 0; this.into = this.halo = null; this.heap.fill(0); for (const b of this.movers) { BREAK.free(b); b.still = 0; b.hits = 0; const o = norm([b.p[0], 0, b.p[2]]); b.v = [o[0] * (1.6 + this.R() * 2.4) * k, (1 + this.R() * 2.6) * k, o[2] * (1.6 + this.R() * 2.4) * k]; } this.sv += 2.2 * k; this.ov = [0, 2.4 * k, 0]; }
    stop() { this.open = false; this.releaseAll(); }
    get peeled() { let a = 0; for (const c of this.shell.cells) if (!this.on[c.id]) a += c.area; return a / this.shell.area; }
    get wax() { let a = 0; for (const c of this.comps) if (!c.gone) a += c.area; return a / this.shell.area; }
  }
  const mul4 = (q, k) => [q[0] * k, q[1] * k, q[2] * k, q[3] * k];

  /* ---------- 부서진 볼을 짧은 글로 접어 두기: 오늘의 볼을 나중에 다시 펼칠 때 쓴다 ---------- */
  const bits = a => { let s = ''; for (let i = 0; i < a.length; i += 6) { let k = 0; for (let j = 0; j < 6; j++) k = k * 2 + (a[i + j] ? 1 : 0); s += String.fromCharCode(48 + k); } return s; }, unbits = (s, n) => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) { const k = s.charCodeAt(i / 6 | 0) - 48; a[i] = k >> (5 - i % 6) & 1; } return a; };
  const pack = g => ({ v: 1, seed: g.seed, n: g.N, on: bits(g.on), cut: bits(g.cracked), off: g.bodies.map(b => b.cells), run: g.runs.filter(r => r.done).sort((a, b) => b.len - a.len).slice(0, 12).map(r => [r.start, ...r.edges.slice(0, r.done).flatMap(x => [x.e, x.to])]), t: Math.round((g.played || 0) * 100) / 100, hit: g.presses }); // 붙은 칸, 금이 간 모서리, 떨어진 조각마다의 칸(떨어진 차례대로), 긴 금 열둘
  const early = (p, k) => { const n = Math.round(p.off.length * k), gone = new Set(p.off.slice(0, n).flat()); return { ...p, on: bits(Uint8Array.from({ length: p.n }, (_, i) => gone.has(i) ? 0 : 1)), off: p.off.slice(0, n) }; }; // 부수던 도중의 모습: 먼저 떨어진 몫 k만큼만 떨어진 볼
  function unpack(ball, p, seat = true) { // 못 읽으면 null. seat: 떨어진 조각을 볼 둘레에 내려놓는다
    try {
      if (!p || p.v !== 1) return null; const g = new Game(ball, p.seed); if (g.N !== p.n) return null; const on = unbits(p.on, g.N), cut = unbits(p.cut, g.cracked.length), C = ball.crack, R = g.R;
      for (let e = 0; e < cut.length; e++) if (cut[e]) { g.cracked[e] = g.claimed[e] = 1; g.edgeTex[e * 4] = g.edgeTex[e * 4 + 1] = .51; g.edgeTex[e * 4 + 2] = C.width * .9; }
      for (let i = 0; i < g.N; i++) if (!on[i]) { g.on[i] = 0; g.setT(i, [0, 0, 0, 0], [0, 0, 0], 1); } g.split(); g.dirty = false;
      if (seat) p.off.forEach((cells, k) => { const c = { cells, area: 0 }; let flat = [0, 0, 0], rad = 0; for (const i of cells) { c.area += g.shell.cells[i].area; flat = add(flat, g.shell.cells[i].n, g.shell.cells[i].area); } const o = g.centroid(c); for (const i of cells) rad = max(rad, dist(g.shell.cells[i].p, o)); const a = k * 2.39996, r = 1.15 + .95 * sqrt(R()), b = { cells, o, p: [sin(a) * r, g.floor + .12 + R() * .5, cos(a) * r * .8], v: [0, 0, 0], q: qAxis(norm([R() - .5, R() - .5, R() - .5]), R() * 6), w: [R() * 4 - 2, R() * 4 - 2, R() * 4 - 2], rad: rad + .05, n: norm(flat), s: 1, area: c.area, still: 0, hits: 1, h: 0 }; g.bodies.push(b); for (const x of BREAK.seat(g, b)) { g.movers.push(x); g.write(x); } });
      g.runs = (p.run || []).map(r => { const edges = []; let l = 0; for (let i = 1; i < r.length; i += 2) { edges.push({ e: r[i], to: r[i + 1] }); l += g.shell.edges[r[i]].len; } return { edges, start: r[0], len: l, done: edges.length }; }); g.played = p.t; g.presses = p.hit || 1; g.stop(); g.face = 0; g.events.length = 0; for (let i = 0; i < g.N; i++) if (g.on[i] && g.shell.cells[i].edges.some(({ e }) => { const E = g.shell.edges[e], o = E.L === i ? E.R : E.L; return o >= 0 && !g.on[o]; }) || g.on[i] && !g.comps[g.comp[i]].main) { g.soft[i] = 1; g.cellTex[i * 8 + 7] = .46; } g.seek(true); return g;
    } catch (e) { return null; }
  }

  /* ---------- 부서진 모양 읽기: 모두 게임의 실제 상태에서 잰다 ---------- */
  const WAY = ['오른쪽', '오른쪽 위', '위', '왼쪽 위', '왼쪽', '왼쪽 아래', '아래', '오른쪽 아래'];
  const r3 = x => Math.round(x * 1000) / 1000;
  function readShape(g, topic = null) {
    const G = g.shell, stuck = [], seen = new Uint8Array(g.N);
    for (let s = 0; s < g.N; s++) { if (seen[s] || !g.on[s]) continue; const q = [s]; seen[s] = 1; let a = 0; for (let h = 0; h < q.length; h++) { const c = G.cells[q[h]]; a += c.area; for (const { e } of c.edges) { if (g.cracked[e]) continue; const E = G.edges[e], o = E.L === c.id ? E.R : E.L; if (o >= 0 && g.on[o] && !seen[o]) { seen[o] = 1; q.push(o); } } } stuck.push(a / G.area); }
    const fallen = g.bodies.map(b => b.area / G.area).sort((a, b) => b - a); stuck.sort((a, b) => b - a);
    const zone = { left: [0, 0], right: [0, 0], top: [0, 0], bottom: [0, 0], front: [0, 0], back: [0, 0] }; let hole = [0, 0, 0], bare = 0;
    for (const c of G.cells) { const on = g.on[c.id] * c.area; for (const [k, v] of [[c.p[0] < 0 ? 'left' : 'right'], [c.p[1] < 0 ? 'bottom' : 'top'], [c.p[2] < 0 ? 'back' : 'front']]) { zone[k][0] += on; zone[k][1] += c.area; } if (!g.on[c.id]) { hole = add(hole, c.d, c.area); bare += c.area; } }
    let best = null, total = 0, count = 0; for (let e = 0; e < g.cracked.length; e++) if (g.cracked[e]) { total += G.edges[e].len; count++; }
    for (const r of g.runs) if (r.done && (!best || r.len > best.len)) best = r;
    let longest = null;
    if (best) {
      const path = [G.verts[best.start]]; let v = best.start;
      for (const s of best.edges.slice(0, best.done)) { const E = G.edges[s.e], P = E.a === v ? E.pts : E.pts.slice().reverse(); path.push(...P.slice(1)); v = s.to; }
      const A = path[0].p, B = path[path.length - 1].p, m = norm(add(A, B)), east = norm(cross([0, 1, 0], m)), north = cross(m, east), d = sub(B, A);
      const deg = (atan2(dot(d, north), dot(d, east)) * 180 / PI + 360) % 360;
      longest = { length: r3(best.len), angleDeg: Math.round(deg), direction: WAY[Math.round(deg / 45) % 8], bend: r3(best.len / max(.001, dist(A, B))), midLongitudeDeg: Math.round(atan2(m[0], m[2]) * 180 / PI), midLatitudeDeg: Math.round(Math.asin(clamp(m[1], -1, 1)) * 180 / PI), path: path.map(p => mul(p.p, 1 / len(p.p) * (len(p.p) + .012)).map(r3)) };
    }
    const left = stuck.reduce((a, b) => a + b, 0), share = k => r3(zone[k][0] / zone[k][1]), hl = bare ? len(hole) / bare : 0, hd = norm(hole);
    return {
      version: 4, ball: g.ball.id, girth: r3(TAU * sqrt(G.area / (4 * PI))), topic, seed: g.seed, seconds: r3(g.played || 0), presses: g.presses,
      pieces: { total: stuck.length + fallen.length, fallen: fallen.length, stuck: stuck.length, largestFallen: r3(fallen[0] || 0), largestStuck: r3(stuck[0] || 0), tiny: fallen.filter(a => a < .004).length },
      crack: { count, totalLength: r3(total), longest },
      wax: { left: r3(left), leftSide: share('left'), rightSide: share('right'), top: share('top'), bottom: share('bottom'), front: share('front'), back: share('back') },
      hole: bare ? { focus: r3(hl), longitudeDeg: Math.round(atan2(hd[0], hd[2]) * 180 / PI), latitudeDeg: Math.round(Math.asin(clamp(hd[1], -1, 1)) * 180 / PI) } : null
    };
  }
  return { Game, readShape, pack, unpack, early, jelly, table, BREAK, look, BALLS, CRUMBS, DENTS, norm, sub, cross, dot };
});
