/* 포춘 왁뿌: 잔치 먹거리 볼 묶음 둘. 붕어빵, 춘권, 포춘쿠키, 바인쯩, 크투팟, 장수국수. 볼마다 모양, 깨지는 방식, 무늬, 소리를 한 칸에 둔다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, atan2 } = Math;
  const { TAU, ease, mix, soft, softMax, nrm, dot, cross, angle, fib, egg, flat, Kit, S } = T;
  const lazy = f => { let v; return () => v || (v = f()); }; // 처음 부술 때 한 번만 셈한다. 첫 화면을 늦추지 않으려고
  const bell = (x, w) => exp(-(x / w) * (x / w)), clip = x => max(0, x);

  /* ---------- 조각 자리: 줄 위나 줄 양옆에 먼저 놓고, 남는 데는 고르게 채운다 ---------- */
  const seat = (first, gap, fill = .86) => { const o = [], far = (p, k) => o.every(q => angle(p, q) > k); for (const g of first) { const l = g.map(nrm); if (l.every(p => far(p, gap * .5))) o.push(...l); } for (const p of fib(1600)) if (far(p, gap * fill)) o.push(p); return o; };
  const pair = (n, at, gap) => Array.from({ length: n }, (_, i) => { const p = nrm(at((i + .5) / n)), q = nrm(at((i + .55) / n)), s = nrm(cross(p, q.map((x, j) => x - p[j]))); return [1, -1].map(k => p.map((x, j) => x + s[j] * k * gap)); }); // 줄 양옆의 짝: 금이 줄을 따라간다
  const hug = (R, o, u, up = .02) => { let a = 0, b = 1.7; for (let i = 0; i < 18; i++) { const m = (a + b) / 2, p = o.map((x, j) => x + u[j] * m), l = hypot(...p) || 1e-6; if (l < R(p.map(x => x / l))) a = m; else b = m; } return o.map((x, j) => x + u[j] * (a + up)); }; // o에서 u쪽으로 나가 겉면에 닿는 자리

  /* ---------- 붕어빵 ---------- */
  const fishy = (d, rim = 1) => { // 왼쪽이 머리, 오른쪽이 꼬리
    let r = egg(d, [-.3, -.01, 0], [.95, .7, .6]); const t = atan2(d[1], d[0]), k = rim ? 1 : .8; r = softMax(r, egg(d, [.35, 0, 0], [.6, .44, .42]), .1);
    for (const s of [-1, 0, 1]) r = softMax(r, egg(d, s ? [.95, s * .34, 0] : [.9, 0, 0], (s ? [.31, .3, .33] : [.33, .4, .36]).map(x => x * k)), .12);
    const thin = bell(d[2], .42); r += thin * (.15 * ease(.95, 1.3, t) * ease(2.45, 2.05, t) * (1 + .12 * cos(t * 17)) + .1 * bell(t + 1.95, .24) + .07 * bell(t + 1.25, .16)); // 등지느러미와 배지느러미
    return r + rim * .11 * bell(d[2], .09);
  };
  const FISH = lazy(() => seat(Array.from({ length: 34 }, (_, i) => [[cos(i / 34 * TAU), sin(i / 34 * TAU), 0]]), .195));

  /* ---------- 춘권 ---------- */
  const RA = nrm([cos(.4) * cos(.3), sin(.4), cos(.4) * sin(.3)]), RV = nrm([-RA[0] * RA[2], -RA[1] * RA[2], 1 - RA[2] * RA[2]]), RU = cross(RV, RA); // 누운 축, 앞, 위
  const BLIST = fib(150).filter((p, i) => (i * 7) % 5 < 2 && abs(dot(p, RA)) < .86); // 기름에 부푼 자리
  const roll = (d, big = 1) => { // 끝을 접어 넣은 굵고 짧은 말이
    const s = dot(d, RA), q = sqrt(clip(1 - s * s)), w = atan2(dot(d, RU), dot(d, RV)); let r = pow(pow(abs(s) / 1.12, 7) + pow(q / .6, 7), -1 / 7); const x = s * r, v = w + .62 - .75 * abs(x);
    r += big * (.045 * ease(-.05, .05, v) * ease(2.6, 1.2, v) - .03 * bell(abs(x) - .86, .06)); let h = 0; for (const p of BLIST) { const a = angle(d, p) / .1; if (a < 1) h = max(h, 1 - a * a); } return r + big * .035 * h;
  };
  const WRAP = lazy(() => seat([...BLIST.map(p => [p]), ...pair(16, t => { const x = (t - .5) * 1.8, w = -.62 + .75 * abs(x); return RA.map((a, j) => a * x + .6 * (RU[j] * sin(w) + RV[j] * cos(w))); }, .055)], .152));
  const dish = () => { const k = new Kit(), g = ['#7cc64a', '#a6dc62', '#5aad3e']; // 상추 한 장과 찍어 먹는 종지
    for (const [i, x, z, a0, R] of [[0, -.42, .02, .3, .82], [1, .5, -.1, 2.2, .74], [2, .05, .12, 4.1, .8]]) k.grid(7, 34, (u, v) => { const a = v * TAU + a0, e = u * u * u, f = R * u * (1 + .1 * e * sin(a * 5)), y = -1.05 + .02 * i + e * (.13 + .075 * sin(a * 9 + i)); return [[x + f * sin(a) * 1.05, y, z + f * cos(a) * .72], [-e * sin(a) * .7 - e * .7 * cos(a * 9 + i) * cos(a), 1, -e * cos(a) * .7 + e * .7 * cos(a * 9 + i) * sin(a)]]; }, g[i]);
    const o = [.74, -.98, .3]; k.spin([[.2, .0], [.22, .05], [.33, .13], [.39, .26], [.4, .3], [.375, .31], [.35, .27]], '#f7f4ea', 30, o); k.spin([[.355, .255], [.18, .26], [.001, .26]], '#ff9a24', 26, o); for (let i = 0; i < 5; i++) { const a = i * 2.4, q = .09 + .035 * i; k.ball([o[0] + q * sin(a), o[1] + .265, o[2] + q * cos(a)], [.035, .014, .035], '#4fae45', 5); }
    k.tube(t => [o[0] + .385 * sin(t * TAU), o[1] + .2, o[2] + .385 * cos(t * TAU)], .012, 30, '#3a78c8', 5); return k.o; };

  /* ---------- 포춘쿠키 ---------- */
  const KX = nrm([cos(.3) * cos(.5), -sin(.5), -sin(.3) * cos(.5)]), KZ = nrm(cross(KX, [0, 1, 0])), KY = cross(KZ, KX), out = p => [0, 1, 2].map(j => KX[j] * p[0] + KY[j] * p[1] + KZ[j] * p[2]); // 살짝 틀어 앉힌 쿠키의 옆, 위, 앞
  const through = (P, x) => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const q = k => P[max(0, min(P.length - 1, i + k))], u = min(1, max(0, (x - q(0)[0]) / (q(1)[0] - q(0)[0]))), a = q(-1)[1], b = q(0)[1], c = q(1)[1], e = q(2)[1]; return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - e + u * (3 * (b - c) + e - a))); }; // 점들을 부드럽게 잇는 줄
  const MOON = [[0, .8], [.5, .87], [1.05, 1.03], [1.6, 1.17], [2.0, 1.32], [2.3, .94], [2.7, .5], [PI, .36]], MOON2 = [[0, .8], [.5, .87], [1.05, 1.0], [1.6, 1.05], [1.98, 1.0], [2.3, .78], [2.7, .5], [PI, .4]], SLIT = .2; // 초승달 테두리(위에서 아래로). 뒤엣것은 속 말랑이
  const cookie = (w, full = 1) => { // 반달로 접고 가운데를 꺾은 과자
    const d = [dot(w, KX), dot(w, KY), dot(w, KZ)], t = abs(atan2(d[0], d[1])), q = hypot(d[0], d[1]), P = through(full ? MOON : MOON2, t), D = .64 - .2 * ease(1.3, 2.2, t); let r = pow(pow(q / P, 1.9) + pow(abs(d[2]) / D, 1.9), -1 / 1.9);
    r *= 1 - .22 * pow(clip(1 - abs(d[0]) / .3), 1.6) * ease(.75, -.2, d[1]); // 꺾인 골은 아래로 갈수록 깊다
    if (full) { const side = ease(1.95, 1.7, t); r += side * (.1 * ease(SLIT + .03, SLIT - .03, d[2]) * ease(-.55, .02, d[2]) + .03 * bell(d[2] - SLIT - .1, .08)); } return r;
  };
  const COOK = lazy(() => seat([...pair(30, t => out([0, cos(t * TAU + .3), sin(t * TAU + .3)]), .08), ...pair(20, t => out([0, cos(t * TAU + .4), sin(t * TAU + .4)]), .25), ...pair(16, t => { const x = (t - .5) * 3.6, c = sqrt(1 - SLIT * SLIT); return out([c * sin(x), c * cos(x), SLIT]); }, .08)], .225));
  const slip = () => { const k = new Kit(), strip = (at, side, wide, n, col, z = 0) => k.grid(n, 2, (t, v) => { const a = at(t), g = nrm(at(t + .01).map((x, j) => x - a[j])), c = dot(side, g), w = nrm(side.map((x, j) => x - g[j] * c)), N = nrm(cross(g, w)), q = (v - .5) * 2 * wide; return [out(a.map((x, j) => x + w[j] * q + N[j] * z)), out(N)]; }, col); // 빈 종이 띠
    const S1 = nrm([.95, -.3, .1]), one = t => [-.12 + .3 * t + .06 * sin(t * 6.5), .58 + .86 * t - .12 * t * t * t, .17 + .13 * sin(t * 5.2)]; strip(one, S1, .15, 28, '#ff9fb0'); for (const z of [.007, -.007]) strip(one, S1, .122, 28, '#fffef8', z); return k.o; };

  /* ---------- 바인쯩 ---------- */
  const BW = .93, BD = .6, TIE = .4; // 반너비, 두께, 끈 자리
  const cake = (d, tied = 1) => { // 네모난 틀에 꾹 눌러 싼 떡. 끈이 지나는 자리가 잘록하다
    let r = pow(pow(abs(d[0]) / BW, 6) + pow(abs(d[1]) / BW, 6) + pow(abs(d[2]) / BD, 4.5), -1 / 5.4); const x = abs(d[0]) * r, y = abs(d[1]) * r; if (tied) r *= 1 - .055 * bell(x - TIE, .1) - .055 * bell(y - TIE, .1) + .02 * ease(.3, 0, x) * ease(.3, 0, y); return r;
  };
  const FOLD = (() => { // 가로로 긴 잎 조각: 줄마다 이음매가 어긋난다
    let q = 5; const R = () => (q = q * 16807 % 2147483647) / 2147483647, o = [], put = (x, y, z) => o.push(nrm([x, y, z])); for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const y = ((i + .5) / 11 * 2 - 1) * .92, off = (R() - .5) * .3; for (let j = 0; j < 4; j++) put(((j + .5) / 4 * 2 - 1) * .88 + (j % 3 ? off : off * .3), y, BD * s); }
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) put(BW * s, ((i + .5) / 10 * 2 - 1) * .88, ((j + .5) / 3 * 2 - 1) * .5 + (R() - .5) * .1); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) put(((j + .5) / 4 * 2 - 1) * .85 + (R() - .5) * .2, BW * s, ((i + .5) / 6 * 2 - 1) * .5); return o; })();
  const twine = () => { const k = new Kit(), c = '#f2dfa0', R = d => cake(d, 1); for (const s of [-1, 1]) { // 두 줄씩 열십자로 묶은 대나무 끈
      k.tube(t => hug(R, [s * TIE, 0, 0], [0, cos(t * TAU), sin(t * TAU)], .012), .038, 40, c, 6); k.tube(t => hug(R, [0, s * TIE, 0], [cos(t * TAU), 0, sin(t * TAU)], .03), .038, 40, c, 6); }
    k.ball([TIE, TIE, .64], [.075, .075, .055], c, 7); for (const [x, y, z] of [[.22, .3, .22], [.34, .1, .2]]) k.tube(t => [TIE + x * t, TIE + y * t + .06 * sin(t * PI), .64 + z * sin(t * 1.9) * .6], t => .03 - .008 * t, 8, c, 6);
    for (const s of [-1, 1]) k.tube(t => { const a = t * TAU; return [TIE + s * .13 * (1 - cos(a)), BW + .05 + .1 * sin(a) + .09 * (1 - cos(a)), .1 + .05 * sin(a * .5)]; }, .032, 18, c, 6); // 위쪽 고리 매듭
    k.leaf([-.5, BW - .06, .05], [-.35, 1, .05], nrm([.2, .1, 1]), .42, .17, .7, '#4fa344', .02); k.leaf([-.3, BW - .06, -.06], [.12, 1, -.1], nrm([0, .1, 1]), .34, .14, -.6, '#2f7f38', .02); return k.o; };

  /* ---------- 크투팟 ---------- */
  const DX = 1.06, DY = 1.1, DZ = .66, WN = 9; // 마름모 반너비, 반높이, 두께, 한 변의 칸 수
  const kite = d => { const x = sqrt(d[0] * d[0] + .006) / DX + sqrt(d[1] * d[1] + .006) / DY - .1; return pow(pow(clip(x), 2.3) + pow(abs(d[2]) / DZ, 2.3), -1 / 2.3); };
  const woven = d => { const r = kite(d), u = d[0] * r / DX + d[1] * r / DY, v = d[1] * r / DY - d[0] * r / DX, f = x => abs(cos((x + 1) * .5 * WN * PI + PI / 2)); return r * (1 + .035 * pow(f(u) * f(v), .7) * ease(0, .25, abs(d[2]))); }; // 칸마다 볼록
  const CHECK = (() => { const o = []; for (const s of [-1, 1]) for (let i = 0; i < WN; i++) for (let j = 0; j < WN; j++) { const u = (i + .5) / WN * 2 - 1, v = (j + .5) / WN * 2 - 1, m = max(abs(u), abs(v)); o.push(nrm([(u - v) / 2 * DX, (u + v) / 2 * DY, s * DZ * pow(1 - pow(m, 2.3), 1 / 2.3)])); }
    for (let i = 0; i < WN; i++) { const w = (i + .5) / WN * 2 - 1; for (const s of [-1, 1]) for (const [u, v] of [[s, w], [w, s]]) o.push(nrm([(u - v) / 2 * DX, (u + v) / 2 * DY, 0])); } return o; })(); // 앞뒤 칸, 그리고 모서리를 넘어가는 칸
  const frond = () => { const k = new Kit(), g = ['#a9d94a', '#5fae3a']; // 위로 뻗은 잎 두 가닥과 아래 꼬리
    const band = (at, side, wide, n, col) => { for (const z of [1, -1]) k.grid(n, 4, (t, v) => { const a = at(t), q = nrm(at(t + .01).map((x, j) => x - a[j])), c = dot(side, q), w = nrm(side.map((x, j) => x - q[j] * c)), N = nrm(cross(q, w)), e = v * 2 - 1, W = wide * pow(sin(PI * min(1, .12 + t * .86)), .7) * (t > .97 ? .3 : 1); return [a.map((x, j) => x + w[j] * e * W + N[j] * (z * .014 - .05 * (1 - abs(e)))), N.map((x, j) => x * z + w[j] * e * .6)]; }, col); };
    band(t => [-.04 - .2 * t - .42 * t * t * t, .98 + .86 * t - .1 * t * t * t, .05 + .1 * sin(t * 3)], nrm([1, .3, .3]), .1, 18, g[0]); band(t => [.04 + .3 * t + .5 * t * t * t, .98 + .72 * t - .22 * t * t * t, -.04 + .14 * sin(t * 3)], nrm([1, -.3, .3]), .1, 18, g[1]);
    for (let i = 0; i < 3; i++) k.ball([0, 1.0 + i * .085, 0], [.105 - .012 * i, .055, .1 - .012 * i], g[i % 2], 8); // 땋은 목
    band(t => [-.02 - .3 * t, -1.0 - .22 * t, .06 + .1 * t], nrm([.3, -1, .2]), .07, 8, g[1]); band(t => [.02 + .34 * t, -1.0 - .16 * t, .06 + .06 * t], nrm([.3, 1, .2]), .07, 8, g[0]); return k.o; };

  /* ---------- 장수국수 ---------- */
  const NY = nrm([-.2, 1, .16]), NX = nrm(cross(NY, [0, 0, 1])), NZ = cross(NX, NY), COIL = 7; // 살짝 기운 감개축, 뭉치 수
  const sway = (l, h) => .055 * sin(2 * l + 1) + .035 * sin(5 * l + 3 * h); // 가락이 물결친다
  const skein = (d, wound = 1) => { // 실타래처럼 돌돌 감은 국수
    const h = Math.acos(max(-1, min(1, dot(d, NY)))), l = atan2(dot(d, NX), dot(d, NZ)), k = (h + sway(l, h)) / PI * COIL; let r = egg(d, [0, .08, 0], [1.03, .9, 1]); if (wound) r += .075 * pow(abs(sin(k * PI)), .7) - .02; return flat(r, d, .78, .12);
  };
  const LONG = lazy(() => (() => { const o = [], M = COIL * 4; for (let i = 0; i < M; i++) { const h0 = (i + .5) / M * PI, n = sin(h0) < .2 ? 3 : sin(h0) < .5 ? 5 : 10; for (let j = 0; j < n; j++) { const l = j / n * TAU + .016 * i, h = h0 - sway(l, h0) * sin(h0); o.push(nrm([0, 1, 2].map(q => sin(h) * sin(l) * NX[q] + cos(h) * NY[q] + sin(h) * cos(l) * NZ[q]))); } } return o; })()); // 한 가락이 한 칸. 위아래 줄의 이음매를 거의 맞춰야 칸이 길쭉하다
  const bowl = () => { const k = new Kit(), ink = '#27468f', o = [0, 0, 0]; k.spin([[.001, -1.1], [.44, -1.1], [.46, -1.0], [.8, -.93], [1.05, -.76], [1.18, -.55]], ink, 44, o); k.spin([[1.18, -.55], [1.205, -.5], [1.2, -.47], [1.15, -.48], [1.08, -.58]], '#fff4da', 44, o); k.spin([[1.13, -.54], [.8, -.535], [.6, -.53]], '#eda650', 40, o); // 낮은 그릇과 국물
    for (let i = 0; i < 9; i++) { const a = i * .698 + .2, q = 1.06 - .03 * (i % 2); k.tube(t => [q * sin(a) + .042 * sin(t * TAU), -.525, q * cos(a) + .042 * cos(t * TAU)], .016, 8, i % 3 ? '#4fae45' : '#a5d85e', 4); }
    const A = [-.34, 1.24, .32], B = [1.2, 1.72, .02]; for (const s of [-1, 1]) k.tube(t => A.map((x, j) => mix(x, B[j], t) + [0, s * (.045 + .05 * t), s * .03][j]), t => .03 + .022 * t, 5, '#b5482e', 8); // 젓가락으로 한 젓가락 들어 올린다
    for (let i = 0; i < 6; i++) { const x = -.2 + i * .062, q = i % 2 ? 1 : -1; k.tube(t => { const u = t * PI; return [x + .05 - (.12 + .02 * i) * cos(u) * (1 + .3 * cos(u)) + .03 * sin(t * 9 + i), .62 + .72 * pow(clip(sin(u)), .55) + i * .012, .34 + q * .05 * sin(u) - .1 * cos(u)]; }, .034, 18, i % 2 ? '#fdebb8' : '#f3d58e', 6); } return k.o; };

  return [
    { id: 'taiyaki', big: ['붕어빵'], name: '붕어빵', group: '잔치', feel: '테두리부터 바사삭', word: ['바삭!', '파닥!'], rare: 1, radius: d => fishy(d), inner: d => fishy(d, 0), soften: .045, fit: 1.27, mid: 0, turn: .55, foot: .8,
      cells: 352, sites: FISH, jitter: .3, still: 1, stretch: [1, 1, 1], seg: 3, jag: .6, thick: .085, crumb: 2.6, crumbSize: .034, pop: .95, wobble: .95, squish: 1.1,
      crack: { runs: [3, 5], reach: [.5, 1.4], crush: .2, shatter: .7, speed: 9, inertia: .9, wander: 1, vertical: 0, memory: .45, branch: .3, pass: .5, width: .0095 },
      loosen: { reach: .62, area: .28, share: .24, need: .26 }, fx: { shape: 'petal', c: ['#e8a24a', '#ffe6b4', '#8a4a18'], size: .85, g: 1 },
      look: { wax: '#dd9340', wax2: '#7a3d12', cut: '#ffe7b8', jelly: '#99648f', glow: '#dba3d2', rough: .42, metal: 0, bump: .02, freq: 9 }, face: [-.24, 0, .31],
      paint: `vec2 p = r.xy; float z = step(.06, abs(r.z)), l = 9., e = length(p - vec2(-.78, .15)), body = step(-.42, p.x) * step(p.x, .56) * step(p.y, .5); base = mix(base, uWax2, .6 * smoothstep(.42, .16, abs(r.z))); base = mix(base, vec3(1., .72, .3), .85 * smoothstep(.13, .07, abs(r.z))); base *= .92 + .1 * wob(r * 3.).x; base = mix(base, base * vec3(1.2, 1.2, 1.1), .6 * smoothstep(.3, .62, abs(r.z)));
        vec2 q = p * vec2(5.2, 5.6); q.y += .5 * mod(floor(q.x), 2.); vec2 f = vec2(fract(q.x), fract(q.y) - .5); float sc = abs(length(vec2(f.x * .95, f.y * 1.25)) - .72) * .17; l = mix(l, sc, body);
        l = min(l, abs(length(p - vec2(-1., .0)) - .58) - .006 + step(.44, abs(p.y)) * .2); l = min(l, abs(e - .1) - .004); l = min(l, e - .04); l = min(l, seg(p, vec2(-1.22, -.16), vec2(-1.0, -.13)) - .006);
        float t = abs(fract(atan(p.y, p.x - .1) * 7.6 + .5) - .5) * .13; l = min(l, mix(9., t, step(.66, p.x))); float fin = step(.54, p.y) * step(-.75, p.x) * step(p.x, .4); l = min(l, mix(9., abs(fract(p.x * 7. + p.y * 3.) - .5) * .13, fin));
        base = mix(base, uWax2, .85 * z * (1. - smoothstep(.012, .026 + px, l))); base = mix(base, vec3(1., .5, .3), .35 * z * (1. - smoothstep(.03, .13, length(p - vec2(-.7, -.09)))));`,
      flesh: `vec2 q = r.xy * 3.6 + vec2(r.z * 1.3, 0.), c = floor(q); float h = hash(vec3(c, 2.)), k = hash(vec3(c, 5.)) * 3.1; vec2 f = fract(q) - .5 + (vec2(h, hash(vec3(c, 8.))) - .5) * .3; f = vec2(f.x * cos(k) - f.y * sin(k), f.x * sin(k) + f.y * cos(k)); float d = length(f * vec2(1., 1.55)) - .3; b = mix(b, vec3(.13, .04, .13), .8 * calm * step(.22, h) * (1. - smoothstep(-.03, .03, d))); b = mix(b, vec3(.68, .42, .66), .7 * calm * step(.22, h) * (1. - smoothstep(.03, .07, length((f - vec2(-.08, .06)) * vec2(1., 2.)))));`,
      voice: ({ pad, tone, hiss }) => { // 갓 구운 얇은 빵 테두리가 바사삭
        const crust = (o, sr, at, n, span, a, R) => { for (let i = 0; i < n; i++) { const t = at + span * pow(R(), 1.3), g = a * (.35 + .65 * R()); hiss(o, sr, t, .006 + R() * .012, g, 1100 + R() * 900, 4300, R); if (i % 3 === 0) tone(o, sr, t, 700 + R() * 700, 480, .005, g * .7); } return o; };
        return { crack: (sr, R) => { const o = pad(sr, .3); tone(o, sr, 0, 330 + R() * 60, 190, .022, .9); return crust(o, sr, 0, 20, .19, 1, R); },
          tick: (sr, R) => crust(pad(sr, .1), sr, 0, 5, .055, 1, R),
          snap: (sr, R) => { const o = pad(sr, .2); tone(o, sr, 0, 520 + R() * 120, 300, .013, 1); return crust(o, sr, .004, 9, .1, 1, R); },
          land: (sr, R) => { const o = pad(sr, .16); tone(o, sr, 0, 290 + R() * 60, 210, .014, 1); tone(o, sr, .05, 330, 240, .009, .5); return hiss(o, sr, 0, .014, .8, 900, 3600, R); },
          squish: (sr, R) => { const o = pad(sr, .36); for (let i = 0; i < 4; i++) { const t = i * .068, f = 215 + 40 * (i % 2) + R() * 20; tone(o, sr, t, f, f * 1.7, .02, 1 - i * .15); hiss(o, sr, t, .035, 1.1 - i * .15, 260, 1500, R); } return o; } }; }, // 파닥파닥
      special: { name: '파닥파닥 철썩', kind: 'slam' }, finish: '월척이다!',
      scenes: [S('#8fcbea', '#57a6d2', '#08304a', '#4a2a12', '#ffeed6', -.7, 'wave'), S('#2c4a7c', '#1b3461', '#ffffff', '#122342', '#e4ecff', .7, 'dots'), S('#f7d9c4', '#e6b18d', '#4f2410', '#5a2f6b', '#f7e6ff', -.4, 'none')] },

    { id: 'springroll', big: ['춘권'], name: '춘권', group: '잔치', feel: '얇은 껍질이 파사사삭', word: ['파사삭!', '치익!'], rare: 1, radius: d => roll(d), inner: d => roll(d, 0), soften: 0, fit: 1.3, mid: -.08, turn: .5, foot: .85,
      cells: 412, sites: WRAP, jitter: .5, still: 1, stretch: [1, 1, 1], seg: 2, jag: .5, thick: .034, crumb: 3.4, crumbSize: .021, pop: 1.15, wobble: 1, squish: 1.05, charm: dish,
      crack: { runs: [5, 8], reach: [.4, 1.2], crush: .15, shatter: .6, speed: 16, inertia: 1.1, wander: .8, vertical: 0, memory: .5, branch: .4, pass: .55, width: .0055 },
      loosen: { reach: .6, area: .22, share: .3, need: .13 }, fx: { shape: 'bubble', c: ['#ffe08a', '#fff6d6', '#ffb63a'], size: 1, g: -.2 },
      look: { wax: '#eda23a', wax2: '#a85a16', cut: '#fff0c4', jelly: '#c4e59a', glow: '#eaffc4', rough: .24, metal: 0, bump: .03, freq: 13 }, face: [-.02, -.02, .29],
      paint: `const vec3 A = vec3(${RA.map(x => x.toFixed(4))}), V = vec3(${RV.map(x => x.toFixed(4))}), U = vec3(${RU.map(x => x.toFixed(4))}); float x = dot(r, A), w = atan(dot(r, U), dot(r, V)), v = w + .62 - .75 * abs(x); vec3 g = wob(r * 2.6); base = mix(base, uWax2, .5 * smoothstep(.15, .9, g.x * g.y + .35 * g.z)); base = mix(base, vec3(1., .74, .28), .55 * smoothstep(.2, .8, -g.x));
        base = mix(base, uWax2, .9 * (1. - smoothstep(.0, .035 + px, abs(v + .02))) * step(abs(x), 1.02)); base = mix(base, vec3(1., .82, .42), .8 * (1. - smoothstep(.0, .05, abs(v - .07)))); base = mix(base, uWax2, .75 * (1. - smoothstep(.0, .03 + px, abs(abs(x) - .86)))); float m = length(r - A * x), e = step(1., abs(x)); base = mix(base, uWax2, .6 * e * (1. - smoothstep(.02, .045, abs(m - .3 - .05 * w)))); 
        vec3 q = r * 7.5, c = floor(q); float h = hash(c); vec3 f = fract(q) - .5 + (vec3(hash(c + 1.), hash(c + 2.), hash(c + 3.)) - .5) * .5; float d = length(f), R = .16 + .16 * fract(h * 7.); base = mix(base, vec3(1., .8, .4), .7 * step(.45, h) * (1. - smoothstep(R - .08, R, d))); base = mix(base, uWax2, .45 * step(.45, h) * (1. - smoothstep(.0, .07, abs(d - R))));`,
      flesh: `vec2 q = vec2(r.x * .92 + r.y * .4, r.y * .92 - r.x * .4) * vec2(2.3, 5.6); q.x += .5 * hash(vec3(floor(q.y), 1., 3.)); vec2 c = floor(q), f = fract(q) - .5; float h = hash(vec3(c, 4.)); f.y += .16 * sin(f.x * 3. + h * 6.); float d = max(abs(f.x) - .36, abs(f.y) * .8 - .17); vec3 k = h < .34 ? vec3(1., .48, .08) : h < .62 ? vec3(1., .98, .86) : vec3(.2, .56, .2); b = mix(b, k, .9 * calm * step(h, .86) * (1. - smoothstep(-.03, .03, d)));`,
      voice: ({ pad, tone, hiss }) => { // 뜨거운 기름, 종이처럼 얇은 튀김옷
        const fry = (o, sr, at, n, span, a, R) => { for (let i = 0; i < n; i++) { const t = at + span * R(), g = a * pow(R(), 1.6); hiss(o, sr, t, .002 + R() * .005, g, 3600 + R() * 4000, 13000, R); } return o; };
        return { crack: (sr, R) => { const o = pad(sr, .3); hiss(o, sr, 0, .12, 1.5, 2600, 9500, R, { rip: [210 + R() * 60, 120], sweep: .7 }); fry(o, sr, .02, 34, .24, .85, R); return tone(o, sr, 0, 880 + R() * 160, 610, .007, .8); },
          tick: (sr, R) => { const o = pad(sr, .09); return hiss(o, sr, 0, .07, 1, 3800, 11000, R, { rip: [300, 170] }); },
          snap: (sr, R) => { const o = pad(sr, .18); hiss(o, sr, 0, .05, 1.3, 2200, 8500, R, { rip: [260, 160] }); return fry(o, sr, .01, 14, .13, .8, R); },
          land: (sr, R) => { const o = pad(sr, .1); for (let i = 0; i < 3; i++) hiss(o, sr, i * .021 + R() * .006, .008, 1 - i * .28, 3000, 9000, R); return o; },
          squish: (sr, R) => { const o = pad(sr, .42); hiss(o, sr, 0, .4, .8, 2600, 9000, R, { flat: 1, in: .02, sweep: .75 }); for (let i = 0; i < 11; i++) { const f = 500 + R() * 900; tone(o, sr, .01 + R() * .33, f, f * 2.1, .006, .8); } return tone(o, sr, 0, 190 + R() * 40, 120, .03, .6); } }; }, // 치이익, 보글
      special: { name: '데굴데굴 와삭', kind: 'spin' }, finish: '금덩이다!',
      scenes: [S('#1f7f78', '#125f59', '#ffffff', '#0b3d39', '#d9f5ef', -.7, 'coins'), S('#b3312f', '#8e1f1e', '#fff3d6', '#4b0f0c', '#ffe9c9', .7, 'cloud'), S('#cfe3a4', '#a9c673', '#2c3a0a', '#4a2f08', '#fff1cf', -.4, 'none')] },

    { id: 'fortunecookie', big: ['포춘', '쿠키'], name: '포춘쿠키', group: '잔치', feel: '딱! 하고 두 쪽으로', word: ['딱!', '사락!'], rare: 3, radius: d => cookie(d), inner: d => cookie(d, 0), soften: .055, fit: 1.21, mid: .1, turn: .5, foot: .7,
      cells: 256, sites: COOK, jitter: .06, still: 1, stretch: [1, 1, 1], seg: 3, jag: .1, thick: .1, crumb: 1.1, crumbSize: .03, pop: 1.25, wobble: .7, squish: .95, charm: slip,
      crack: { runs: [2, 3], reach: [1.8, 3.6], crush: .1, shatter: .3, speed: 22, inertia: 2.4, wander: .3, vertical: .9, memory: .85, branch: .12, pass: .9, width: .0085 },
      loosen: { reach: .72, area: .4, share: .3, need: 1.5 }, fx: { shape: 'paper', c: ['#ffffff', '#ffd76a', '#8fe0a0'], size: 1.1, g: .35 },
      look: { wax: '#dd9237', wax2: '#8a4512', cut: '#fff0c8', jelly: '#86dd97', glow: '#d6ffd0', rough: .2, metal: 0, bump: .012, freq: 6 }, face: [.08, .2, .29],
      paint: `const mat3 M = mat3(${[0, 1, 2].map(j => [KX, KY, KZ].map(v => v[j].toFixed(4)).join()).join()}); vec3 p = M * r, d = p / length(p); float t = abs(atan(p.x, p.y)), m = smoothstep(1.95, 1.75, t), z = d.z - ${SLIT}, R = length(p.xy); vec3 g = wob(r * 1.6); base = mix(base, vec3(1., .62, .2), .7 * smoothstep(.0, .9, g.x)); base = mix(base, uWax2, .3 * smoothstep(.2, .9, g.y * g.z)); base = mix(base, uWax2, .62 * smoothstep(.42, .12, abs(d.z)) * (1. - m * step(-.02, z)) + .35 * smoothstep(.8, 1.15, R));
        float gr = smoothstep(.75, .3, d.y); base = mix(base, uWax2, .5 * gr * smoothstep(.2, .0, abs(d.x))); base = mix(base, vec3(.16, .06, .015), gr * (1. - smoothstep(.01, .018 + px, abs(d.x)))); base = mix(base, vec3(.16, .06, .015), m * (1. - smoothstep(.02, .035 + px, abs(z - .005)))); base = mix(base, vec3(1., .87, .56), .6 * m * (1. - smoothstep(.01, .07, abs(z - .075))));
        vec3 q = r * 15., c = floor(q); float h = hash(c); base = mix(base, base * .72, step(.68, h) * (1. - smoothstep(.08, .2, length(fract(q) - .5 + .3 * (h - .8)))));`,
      flesh: `vec2 q = r.xy * 3.1 + vec2(r.z * 1.7 + .2, .1), c = floor(q); float h = hash(vec3(c, 7.)), t = h * 1.6; vec2 f = fract(q) - .5; f = vec2(f.x * cos(t) - f.y * sin(t), f.x * sin(t) + f.y * cos(t)); vec2 u = abs(f); float d = min(length(u - vec2(.15, .1)), length(u - vec2(.1, .15))) - .105; d = min(d, max(abs(f.x + f.y * .3) - .022, abs(f.y + .22) - .2)); b = mix(b, vec3(.06, .42, .16), .85 * calm * step(.12, h) * (1. - smoothstep(-.02, .02, d))); b = mix(b, vec3(.55, .95, .5), .8 * calm * step(.12, h) * (1. - smoothstep(.0, .03, min(abs(f.x), abs(f.y)))) * step(length(f), .2));`,
      voice: ({ pad, tone, hiss, PENTA }) => { // 마른 과자가 딱, 속에서 종이가 사락, 말랑이는 좋은 소식
        const dry = (o, sr, at, f, a, R) => { for (const [r, g, d] of [[1, 1, .012], [1.83, .8, .008], [3.2, .5, .005]]) tone(o, sr, at, f * r * (1 + R() * .03), f * r * .88, d, a * g); return hiss(o, sr, at, .009, a * 1.5, 1500, 7500, R); };
        const paper = (o, sr, at, len, a, R) => { for (let t = 0; t < len; t += .017 + R() * .02) hiss(o, sr, at + t, .02, a * (.4 + .6 * R()), 2800, 9500, R, { flat: 1, in: .004 }); return o; };
        return { crack: (sr, R) => { const o = pad(sr, .3); dry(o, sr, 0, 760 + R() * 150, 1.1, R); dry(o, sr, .021 + R() * .008, 1080 + R() * 200, .6, R); for (let i = 0; i < 6; i++) hiss(o, sr, .05 + R() * .16, .004 + R() * .005, .3 + R() * .3, 1700, 6500, R); return o; },
          tick: (sr, R) => { const o = pad(sr, .08); dry(o, sr, 0, 1500 + R() * 500, .7, R); return dry(o, sr, .026, 1750 + R() * 500, .5, R); },
          snap: (sr, R) => { const o = pad(sr, .34); dry(o, sr, 0, 560 + R() * 130, 1.1, R); return paper(o, sr, .05, .2, .32, R); },
          land: (sr, R) => { const o = pad(sr, .24), f = 900 + R() * 320; [0, .07, .112, .137].forEach((t, i) => dry(o, sr, t, f * (1 + .05 * i), .9 * pow(.58, i), R)); return o; },
          squish: (sr, R, i) => { const o = pad(sr, .6), q = [[0, 2, 4, 7], [2, 4, 6, 8], [1, 3, 5, 7]][i % 3]; paper(o, sr, 0, .14, .2, R); q.forEach((n, j) => { const f = PENTA[n] * 2; tone(o, sr, .05 + j * .062, f, f, .1, .7); tone(o, sr, .05 + j * .062, f * 2.76, f * 2.76, .03, .28); }); return o; } }; }, // 글로켄슈필 띠리링
      special: { name: '행운 반으로 똑', kind: 'split' }, finish: '운수대통!',
      scenes: [S('#7a2f8f', '#5f1f73', '#ffffff', '#36103f', '#fbe6ff', -.7, 'confetti'), S('#1e6f5c', '#125446', '#fff4d2', '#0a352b', '#dcf7e6', .7, 'coins'), S('#ffd3da', '#f2a1ae', '#5a1626', '#5a3208', '#fff0d2', -.4, 'cloud')] },

    { id: 'banhchung', big: ['바인쯩'], name: '바인쯩', group: '잔치', feel: '잎맥 따라 찌익, 쫀득', word: ['찌익!', '쫀득!'], rare: 2, radius: d => cake(d), inner: d => cake(d, 0) * .985, soften: 0, fit: 1.16, mid: .1, turn: .55, foot: .8,
      cells: FOLD.length, sites: () => FOLD, jitter: .4, still: 1, stretch: [1, 1, 1], seg: 3, jag: .16, thick: .07, crumb: .3, crumbSize: .026, pop: .7, wobble: .8, squish: 1.25, charm: twine, rope: 1,
      crack: { runs: [5, 8], reach: [1.2, 2.8], crush: .17, shatter: .5, speed: 6, inertia: 1.3, wander: .4, vertical: -1.1, memory: .7, branch: .34, pass: .9, width: .0075 },
      loosen: { reach: .7, area: .36, share: .26, need: .55 }, fx: { shape: 'petal', c: ['#6cb84a', '#c3e27a', '#fff3c0'], size: 1.15, g: .5 },
      look: { wax: '#35893f', wax2: '#b9dc6e', cut: '#d9ebae', jelly: '#ffd765', glow: '#fff2b0', rough: .3, metal: 0, bump: .008, freq: 5 }, face: [0, .0, .29],
      paint: `vec3 A = abs(r); float top = step(max(A.x * .97, A.z * 1.5), A.y), u = top > .5 ? r.z * 1.2 : r.y, x = r.x; float leaf = floor(x * 1.05 + .5 + .12 * r.y), c = A.x > .84 ? .3 : x - (leaf - .12 * r.y) / 1.05; base = mix(base, uWax * vec3(.62, .78, .6), .7 * step(.5, abs(leaf))); base *= .9 + .16 * wob(r * 2.2).y; float v = (u - .3 * abs(c)) * 15., s = abs(fract(v) - .5); base = mix(base, base * .62, .75 * smoothstep(.17, .02, s)); base = mix(base, uWax2, .28 * smoothstep(.36, .5, s)); base *= .95 + .07 * sin(v * 25.);
        base = mix(base, uWax2, (1. - smoothstep(.014, .02 + px, abs(c))) * (1. - top)); base = mix(base, vec3(.03, .12, .04), .7 * (1. - smoothstep(.0, .05, .476 - abs(c)))); float t = min(abs(A.x - ${TIE}), abs(A.y - ${TIE})); base *= .62 + .38 * smoothstep(.03, .12, t);`,
      flesh: `vec2 q = vec2(r.x + r.z * .7, r.y + r.z * .3) * 6.5, c = floor(q); float h = hash(vec3(c, 3.)), t = h * 6.3; vec2 f = fract(q) - .5 + (vec2(hash(vec3(c, 6.)), hash(vec3(c, 9.))) - .5) * .35; f = vec2(f.x * cos(t) - f.y * sin(t), f.x * sin(t) + f.y * cos(t)); float d = length(vec2(max(abs(f.x) - .17, 0.), f.y)) - .1; b = mix(b, vec3(1., .99, .9), .92 * calm * step(.16, h) * (1. - smoothstep(-.04, .04, d))); b = mix(b, vec3(.62, .82, .3), .6 * smoothstep(.62, .95, max(abs(r.x), abs(r.y))));`,
      voice: ({ pad, tone, hiss, mouth }) => { // 끈이 팅, 두꺼운 잎이 찌익, 찹쌀이 쭈욱
        const pluck = (o, sr, at, f, a) => { for (let n = 1; n < 6; n++) tone(o, sr, at, f * n * (1 + .0012 * n * n), f * n, .07 / n, a / n); return o; };
        return { crack: (sr, R) => { const o = pad(sr, .4); pluck(o, sr, 0, 196 + R() * 50, .7); hiss(o, sr, .015, .3, 1.7, 800, 3000, R, { rip: [42 + R() * 14, 98], flat: 1, sweep: 1.35 }); return hiss(o, sr, .03, .22, .4, 200, 700, R, { flat: 1 }); },
          tick: (sr, R) => { const o = pad(sr, .12); hiss(o, sr, 0, .09, .8, 900, 3400, R, { rip: [70, 120], flat: 1 }); return pluck(o, sr, 0, 392 + R() * 90, .25); },
          snap: (sr, R) => { const o = pad(sr, .32); pluck(o, sr, 0, 294 + R() * 70, 1); hiss(o, sr, .01, .12, 1, 700, 3200, R, { rip: [80, 150], flat: 1 }); return tone(o, sr, .11, 420, 150, .02, .7); },
          land: (sr, R) => { const o = pad(sr, .18); hiss(o, sr, 0, .09, 1.1, 350, 1700, R, { in: .008 }); hiss(o, sr, .06, .05, .5, 600, 2400, R, { in: .008 }); return tone(o, sr, 0, 140, 105, .02, .5); }, // 넓은 잎이 사뿐
          squish: (sr, R) => { const o = pad(sr, .42), b = 175 + R() * 30; tone(o, sr, 0, b, b, .1, .9, { len: .3, saw: .55, round: .6, path: u => b * (1 + 1.5 * u * u) }); hiss(o, sr, 0, .28, .7, 300, 1400, R, { flat: 1, rip: [24, 60] }); tone(o, sr, .3, 340, 980, .016, 1.5); return mouth(o, sr, [[300, 900, 2.5, 1.6], [1100, 1900, 4, .8]]); } }; }, // 쭈우욱 뽁
      special: { name: '끈 잡고 휘릭', kind: 'cross' }, finish: '쫀득쫀득!',
      scenes: [S('#ffd35c', '#efb322', '#46300a', '#1f4a22', '#eef7cf', -.7, 'none'), S('#c23b5a', '#a12743', '#ffffff', '#1c4420', '#e9f6d2', .7, 'confetti'), S('#bfe4f2', '#8cc8df', '#0b3a4c', '#1f4a22', '#eef7cf', -.4, 'cloud')] },

    { id: 'ketupat', big: ['크투', '팟'], name: '크투팟', group: '잔치', feel: '엮은 칸이 톡톡 풀려', word: ['톡톡!', '사르락!'], rare: 2, radius: woven, inner: d => kite(d) * .98, soften: 0, fit: 1.17, mid: .29, turn: .5, foot: .5,
      cells: CHECK.length, sites: () => CHECK, jitter: 0, still: 1, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .055, crumb: .35, crumbSize: .024, pop: 1.3, wobble: 1.15, squish: 1.05, charm: frond,
      crack: { runs: [2, 4], reach: [.6, 1.6], crush: .22, shatter: .9, speed: 8, inertia: 2.6, wander: .2, vertical: 0, memory: .95, branch: .2, pass: .95, width: .009 },
      loosen: { reach: .58, area: .24, share: .24, need: .36 }, fx: { shape: 'paper', c: ['#cdea62', '#4f9f3a', '#ffe98a'], size: 1.05, g: .55 },
      look: { wax: '#c6e35a', wax2: '#3f9438', cut: '#f1f6c6', jelly: '#fffbe6', glow: '#d9f7a8', rough: .34, metal: 0, bump: .006, freq: 5 }, face: [0, .02, .3],
      paint: `vec2 e = vec2(r.x / ${DX.toFixed(2)} + r.y / ${DY.toFixed(2)}, r.y / ${DY.toFixed(2)} - r.x / ${DX.toFixed(2)}) / 1.02, q = (e + 1.) * ${(WN / 2).toFixed(1)}, c = floor(q), f = fract(q) - .5; float o = mod(c.x + c.y, 2.); vec2 g = o > .5 ? f : f.yx; base = mix(base, uWax2, o); base *= .94 + .12 * hash(vec3(c, 1.)); base *= 1. - .16 * smoothstep(.12, .0, abs(fract(g.y * 5. + .5) - .5)); base = mix(base, base * vec3(1.25, 1.2, 1.3) + .03, .6 * smoothstep(.3, .0, abs(g.x)) * smoothstep(.45, .2, abs(g.y))); base *= .5 + .5 * smoothstep(.5, .3, abs(g.x)); base = mix(base, vec3(.05, .16, .04), .85 * (1. - smoothstep(.0, .05 + px * 3., .5 - max(abs(f.x), abs(f.y)))));`,
      flesh: `vec2 e = vec2(r.x / ${DX.toFixed(2)} + r.y / ${DY.toFixed(2)}, r.y / ${DY.toFixed(2)} - r.x / ${DX.toFixed(2)}) * 1.06, q = (e + 1.) * ${(WN / 2).toFixed(1)}, f = abs(fract(q) - .5); float d = .5 - max(f.x, f.y); b = mix(b, vec3(.5, .74, .22), .9 * calm * (1. - smoothstep(.02, .1, d))); b = mix(b, vec3(.86, .94, .56), .8 * calm * mod(floor(q.x) + floor(q.y), 2.)); b *= .97 + .05 * hash(floor(r * 34.));`,
      voice: ({ pad, tone, hiss, PENTA }) => { // 마른 야자 잎이 사르락, 대나무 대롱이 통통
        const tube = (o, sr, at, f, d, a) => { tone(o, sr, at, f, f, d, a); tone(o, sr, at, f * 2.02, f * 2.02, d * .4, a * .35); return tone(o, sr, at, f * 5.4, f * 5.2, .005, a * .5); };
        const palm = (o, sr, at, len, a, R) => { for (let t = 0; t < len; t += .012 + R() * .016) hiss(o, sr, at + t, .012 + R() * .012, a * (.4 + .6 * R()), 1900 + R() * 1200, 7000, R, { in: .003 }); return o; };
        return { crack: (sr, R, i) => { const o = pad(sr, .36), n = i % 5; tube(o, sr, 0, PENTA[n] * .5, .04, 1); tube(o, sr, .045 + R() * .01, PENTA[(n + 2) % 6] * .5, .035, .7); return palm(o, sr, 0, .2, .55, R); },
          tick: (sr, R) => palm(pad(sr, .1), sr, 0, .06, .9, R),
          snap: (sr, R, i) => { const o = pad(sr, .26); for (let k = 0; k < 3; k++) tube(o, sr, k * .036, PENTA[(i + k * 2) % 7] * .75, .018, 1 - k * .2); return palm(o, sr, .02, .11, .5, R); },
          land: (sr, R) => { const o = pad(sr, .16); tube(o, sr, 0, 350 + R() * 120, .014, .8); return palm(o, sr, .01, .07, .5, R); },
          squish: (sr, R, i) => { const o = pad(sr, .52), f = PENTA[[1, 3, 4][i % 3]] * .5; for (let k = 0; k < 9; k++) { const t = k * .042 + R() * .005, g = .45 + .55 * sin(PI * (k + 1) / 10); tube(o, sr, t, f, .03, g); tube(o, sr, t + .012, f * 2, .022, g * .6); } return o; } }; }, // 대나무 악기를 흔들 듯 또로로롱
      special: { name: '칸칸이 톡톡톡', kind: 'rain' }, finish: '명절이다!',
      scenes: [S('#ff9a62', '#ee7a3a', '#451703', '#234a1c', '#f1f8cf', -.7, 'check'), S('#5b3a9e', '#452880', '#ffffff', '#1f3f1b', '#eef7cf', .7, 'dots'), S('#ffe9a8', '#f0cf6c', '#4a3205', '#234a1c', '#f1f8cf', -.4, 'wave')] },

    { id: 'noodle', big: ['장수', '국수'], name: '장수국수', group: '잔치', feel: '가락가락 길게 후루룩', word: ['후루룩!', '쪼옥!'], rare: 2, radius: d => skein(d), inner: d => skein(d, 0), soften: 0, fit: 1.26, mid: .26, turn: .6, foot: .8,
      cells: 222, sites: LONG, jitter: .04, still: 1, stretch: [1, 1, 1], seg: 3, jag: .03, thick: .06, crumb: .15, crumbSize: .024, pop: .85, wobble: 1.3, squish: 1.3, charm: bowl,
      crack: { runs: [4, 7], reach: [1.6, 3.4], crush: .19, shatter: .66, speed: 11, inertia: 1.5, wander: .3, vertical: -1.6, memory: .75, branch: .3, pass: .94, width: .0085 },
      loosen: { reach: .78, area: .42, share: .24, need: .82 }, fx: { shape: 'streak', c: ['#fff3cf', '#ffd77e', '#ffffff'], size: 1.3, g: .6 },
      look: { wax: '#fbe3a2', wax2: '#b9782a', cut: '#fff9e6', jelly: '#ffb65c', glow: '#ffe3a8', rough: .3, metal: 0, bump: .006, freq: 5 }, face: [0, .1, .31],
      paint: `const vec3 X = vec3(${NX.map(x => x.toFixed(4))}), Y = vec3(${NY.map(x => x.toFixed(4))}), Z = vec3(${NZ.map(x => x.toFixed(4))}); vec3 d = r / length(r); float h = acos(clamp(dot(d, Y), -1., 1.)), l = atan(dot(d, X), dot(d, Z)), q = (h + .055 * sin(2. * l + 1.) + .035 * sin(5. * l + 3. * h)) / 3.14159 * ${COIL * 4}., c = floor(q), f = abs(fract(q) - .5), n = hash(vec3(c, 3., 1.)); float g = abs(fract(q * .25 + .5) - .5) * 4.;
        base = mix(base, vec3(1., .78, .36), .45 * n); base = mix(base, uWax2, .85 * smoothstep(.3, .5, f)); base = mix(base, vec3(1., .97, .82), .7 * (1. - smoothstep(.0, .2, abs(fract(q) - .4)))); base *= .55 + .45 * smoothstep(.0, .55, g); base = mix(base, uWax2, .3 * smoothstep(-.1, -.6, r.y));`,
      flesh: `vec2 q = r.xy * 3.3 + vec2(r.z * 1.5, .3), c = floor(q); float h = hash(vec3(c, 2.)); vec2 f = fract(q) - .5 + (vec2(hash(vec3(c, 4.)), hash(vec3(c, 6.))) - .5) * .35; float R = length(f * vec2(1., 1. + .3 * h)), d = abs(R - .2) - .055; b = mix(b, mix(vec3(.04, .28, .04), vec3(.24, .55, .08), h), .95 * calm * step(.3, h) * (1. - smoothstep(-.02, .02, d))); b = mix(b, vec3(1., .86, .5), .7 * calm * step(h, .3) * (1. - smoothstep(.1, .16, R))); b = mix(b, vec3(1., .92, .7), .3 * smoothstep(.2, .9, r.y));`,
      voice: ({ pad, tone, hiss, mouth }) => { // 젖은 가락을 후루룩
        const slurp = (o, sr, at, len, a, r0, r1, R) => { const q = pad(sr, o.length / sr); hiss(q, sr, at, len, 2, 350, 3600, R, { rip: [r0, r1], flat: 1, sweep: 1.7 }); tone(q, sr, at, 150, 330, .1, .35, { len, saw: .7, am: .8, ar: r0, round: .4 }); const m = mouth(q, sr, [[420, 1250, 2.2, 1.5], [1500, 2600, 3.5, 1]]); for (let i = 0; i < o.length; i++) o[i] += m[i] * a; return o; };
        const smack = (o, sr, at, f, a, R) => { tone(o, sr, at, f, f * 2.9, .011, a); return hiss(o, sr, at, .009, a * .5, 1200, 5200, R); };
        return { crack: (sr, R) => { const o = pad(sr, .32); slurp(o, sr, 0, .24, 1, 30 + R() * 8, 62, R); return smack(o, sr, .245, 420 + R() * 120, .8, R); },
          tick: (sr, R) => { const o = pad(sr, .09); for (let i = 0; i < 3; i++) smack(o, sr, i * .022 + R() * .004, 700 + R() * 500, .7, R); return o; },
          snap: (sr, R) => { const o = pad(sr, .24); slurp(o, sr, 0, .13, .9, 46, 90, R); return smack(o, sr, .135, 560 + R() * 160, 1.1, R); },
          land: (sr, R) => { const o = pad(sr, .2); for (let i = 0; i < 4; i++) { const t = i * .026 + R() * .008; hiss(o, sr, t, .03, 1 - i * .2, 240, 1700, R, { in: .003 }); tone(o, sr, t, 210 + R() * 60, 130, .012, .7 - i * .14); } return o; }, // 찰팍찰팍
          squish: (sr, R) => { const o = pad(sr, .5); slurp(o, sr, 0, .4, 1.1, 24 + R() * 4, 78, R); return smack(o, sr, .405, 380 + R() * 80, 1.3, R); } }; }, // 끝까지 빨아들여 쪽
      special: { name: '한입에 후루룩', kind: 'drill' }, finish: '국물까지!',
      scenes: [S('#c8471f', '#a33210', '#ffffff', '#1f3370', '#fff1d0', -.7, 'cloud'), S('#8fd3c4', '#5fb5a3', '#083a30', '#1c3069', '#fdf0d0', .7, 'wave'), S('#3f4fa8', '#2c3a88', '#ffffff', '#17245c', '#fdf0d0', -.4, 'coins')] }
  ];
});
