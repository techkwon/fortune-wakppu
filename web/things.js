/* 포춘 왁뿌: 사물 볼 묶음. 달항아리, 축구공, 보석, 로켓, 카메라, 주전자, 눈사람, 달걀, 로봇. 볼마다 모양, 깨지는 방식, 무늬, 소리를 한 칸에 둔다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, acos, atan2 } = Math;
  const { TAU, ease, mix, soft, softMax, nrm, dot, cross, angle, fib, egg, flat, Kit, S } = T;
  const lazy = f => { let v; return () => v || (v = f()); }; // 처음 부술 때 한 번만 셈한다. 첫 화면을 늦추지 않으려고
  const PHI = (1 + sqrt(5)) / 2;

  /* ---------- 조각 자리: 모서리 양옆에 짝을 지어 놓으면 금이 그 모서리를 따라간다 ---------- */
  const lay = (lines, gap, wide = .42) => { // lines: [방향, 방향] 모서리들. 남는 넓은 데는 고르게 채운다
    const o = [], far = (p, k) => o.every(q => angle(p, q) > k);
    for (const [a, b] of lines) { const m = max(1, Math.round(angle(a, b) / gap)); for (let i = 0; i < m; i++) { const t = (i + .5) / m, p = nrm([0, 1, 2].map(j => mix(a[j], b[j], t))), s = nrm(cross(p, [0, 1, 2].map(j => b[j] - a[j]))), two = [1, -1].map(k => nrm(p.map((x, j) => x + s[j] * k * gap * wide))); if (two.every(q => far(q, gap * .5))) o.push(...two); } }
    for (const p of fib(1400)) if (far(p, gap * .86)) o.push(p); return o;
  };
  const loop = (n, at) => Array.from({ length: n }, (_, i) => [nrm(at(i / n)), nrm(at((i + 1) / n))]);
  const boxLines = (w, h, d) => { const o = []; for (const a of [-1, 1]) for (const b of [-1, 1]) o.push([nrm([-w, a * h, b * d]), nrm([w, a * h, b * d])], [nrm([a * w, -h, b * d]), nrm([a * w, h, b * d])], [nrm([a * w, b * h, -d]), nrm([a * w, b * h, d])]); return o; };
  const brick = (k, c, R, col, p = 6, n = 12) => k.grid(n, n + 6, (i, j) => { // 모서리가 둥근 네모 덩이
    const a = i * PI, b = j * TAU, d = [sin(a) * sin(b), cos(a), sin(a) * cos(b)], r = pow(d.reduce((s, x) => s + pow(abs(x), p), 0), -1 / p); return [d.map((x, q) => c[q] + x * r * R[q]), d.map((x, q) => Math.sign(x) * pow(abs(x * r), p - 1) / R[q] + 1e-6)]; }, col);
  const slab = d9 => (d, w, h, z) => pow(pow(abs(d[0]) / w, d9) + pow(abs(d[1]) / h, d9) + pow(abs(d[2]) / z, d9), -1 / d9);
  const box6 = slab(6), box9 = slab(9), box12 = slab(12);

  /* ---------- 달항아리 ---------- */
  const jar = d => flat(egg(d, [.012, .0, 0], [1.13, 1.03 + .03 * d[0], 1.12]), d, .93, .1); // 손으로 빚어 살짝 기운 달
  const lip = () => { const k = new Kit(), c = '#f2efe6'; // 입과 굽
    k.spin([[.47, .9], [.455, .97], [.47, 1.06], [.49, 1.11], [.47, 1.135], [.44, 1.11], [.42, 1.05], [.4, .95]], c, 40); k.spin([[.42, 1.0], [.2, .99], [.001, .99]], '#4a4438', 40); k.spin([[.5, -.84], [.46, -.95], [.47, -1.045], [.44, -1.06], [.001, -1.06]], '#e4dccb', 36); return k.o; };

  /* ---------- 축구공: 오각형 열둘, 육각형 스물 ---------- */
  const ICO = []; for (const a of [-1, 1]) for (const b of [-1, 1]) ICO.push([0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]);
  const tip = v => { const [x, y, z] = nrm(v); return [x, .85065 * y - .52573 * z, .85065 * z + .52573 * y]; }; // 오각형 하나가 앞을 본다
  const third = (a, b) => tip(a.map((x, i) => x * 2 / 3 + b[i] / 3)), near = (a, b) => a !== b && hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 2.01;
  const PANEL = []; ICO.forEach(a => ICO.forEach(b => { if (!near(a, b)) return; const v = third(a, b), go = p => nrm(p.map((x, i) => x - v[i] - v[i] * (dot(p, v) - 1))); // 꿰맨 선이 만나는 자리마다 조각 귀퉁이 셋
    PANEL.push(nrm(v.map((x, i) => x + go(tip(a))[i] * .19))); for (const c of ICO) if (near(a, c) && near(b, c)) { const e = go(third(a, c)), h = go(third(b, a)), k = dot(e, h), s = nrm(h.map((x, i) => x - e[i] * k)); PANEL.push(nrm(v.map((x, i) => x + .19 * (e[i] * .588 + s[i] * .809)))); } }));
  const FACES = []; ICO.forEach(a => FACES.push(tip(a).map(x => x / 2.32744))); ICO.forEach((a, i) => ICO.forEach((b, j) => ICO.forEach((c, k) => { if (i < j && j < k && near(a, b) && near(b, c) && near(a, c)) FACES.push(tip(a.map((x, q) => x + b[q] + c[q])).map(x => x / 2.26728)); })));
  const soccer = d => { let a = -9, b = -9; for (const f of FACES) { const v = dot(d, f); if (v > a) { b = a; a = v; } else if (v > b) b = v; } return .925 + .075 * ease(0, .075, a - b); }; // 조각마다 빵빵하게
  const boots = () => { const k = new Kit(); for (const s of [-1, 1]) { // 축구화를 신었다
    brick(k, [s * .4, -.98, .3], [.21, .15, .4], '#ff5a36', 3.2, 12); brick(k, [s * .4, -1.115, .3], [.225, .045, .42], '#ffffff', 5, 8); k.spin([[.17, .0], [.19, .16], [.15, .17]], '#ff5a36', 14, [s * .4, -.93, .08]);
    for (const z of [.02, .3, .56]) k.ball([s * .4, -1.17, z], [.07, .05, .07], '#2b2e44', 6); for (const z of [.34, .46]) k.tube(t => [s * .4 + (t - .5) * .22, -.855 - (z - .34) * .25 - .25 * (t - .5) ** 2, z], .02, 6, '#ffffff', 6); } return k.o; };

  /* ---------- 보석: 깎은 면 ---------- */
  const ring8 = (r, y, o) => Array.from({ length: 8 }, (_, i) => { const a = (i + o) * PI / 4; return [r * sin(a), y, r * cos(a)]; }), GT = ring8(.66, .66, 0), GG = ring8(1.16, .27, .5), GC = [0, -1.02, 0], CUT = [], GLINE = [];
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; CUT.push([GT[i], GT[j], GG[i]], [GG[i], GG[j], GT[j]], [GG[i], GG[j], GC]); GLINE.push([GT[i], GT[j]], [GT[i], GG[i]], [GT[j], GG[i]], [GG[i], GG[j]], [GG[i], GC]); }
  const PLANE = CUT.map(([a, b, c]) => { let n = nrm(cross(b.map((x, i) => x - a[i]), c.map((x, i) => x - a[i]))), k = dot(n, a); if (k < 0) { n = n.map(x => -x); k = -k; } return n.map(x => x / k); }).concat([[0, 1 / .66, 0]]);
  const gem = d => { let m = 0; for (const p of PLANE) m = max(m, dot(d, p)); return 1 / m; };
  const GEM = lazy(() => lay(GLINE.map(l => l.map(nrm)), .2, .36));
  const throne = () => { const k = new Kit(), g = '#ffc845'; // 금 받침과 발톱 넷
    k.spin([[.3, -.68], [.36, -.66], [.38, -.72], [.24, -.86], [.2, -.98], [.34, -1.1], [.52, -1.16], [.56, -1.22], [.5, -1.25], [.001, -1.25]], g, 32); for (let i = 0; i < 4; i++) { const a = (i + .5) * PI / 2; k.ball([sin(a) * .37, -.68, cos(a) * .37], .075, '#ffe08a', 8); } return k.o; };

  /* ---------- 로켓 ---------- */
  const rocket = (d, phi) => flat(egg(d, [0, -.02, 0], [.76, .98, .76]) + .27 * exp(-pow(phi / .3, 1.35)) , d, .84, .1);
  const PLATE = [[0, 1, 0]]; for (let j = 0; j < 12; j++) for (let i = 0; i < 14; i++) { const p = .3 + (j + .5) / 12 * 2.48, a = (i + .5) / 14 * TAU; PLATE.push([sin(p) * sin(a), cos(p), sin(p) * cos(a)]); } PLATE.push([0, -1, 0]);
  const booster = () => { const k = new Kit();
    for (let i = 0; i < 4; i++) { const a = (i + .5) * PI / 2, o = [sin(a), 0, cos(a)], s = [cos(a), 0, -sin(a)]; // 날개 넷
      for (const z of [1, -1]) k.grid(8, 6, (u, v) => { const r = .5 + .66 * v * (.55 + .45 * sin(u * PI * .62)), y = -.12 - u * .78 - v * (.42 - .16 * u) + .1 * v * u, w = .065 * sqrt(max(0, 1 - pow(v, 4))) * sqrt(max(0, 1 - pow(abs(u * 2 - 1), 6))); return [[o[0] * r + s[0] * w * z, y, o[2] * r + s[2] * w * z], [s[0] * z + o[0] * v * .5, .05, s[2] * z + o[2] * v * .5]]; }, '#ff4b3a'); }
    k.spin([[.3, -.78], [.42, -.92], [.44, -.98], [.36, -.98], [.001, -.9]], '#5b6478', 24); // 불 나오는 통
    for (const [r, y, c] of [[.42, -1.4, '#ff8a1c'], [.3, -1.3, '#ffe04a']]) for (const s of [0, 1, 2]) { const a = s * TAU / 3 + r * 9; k.tube(t => [sin(a) * .13 * (1 - t * .3), -.95 + (y + .95) * t, cos(a) * .13 * (1 - t * .3) + (r < .35 ? .1 : 0)], t => r * .62 * sin(PI * pow(t * .92 + .06, .55)) + .004, 9, c, 9); }
    k.tube(t => [.37 * sin(t * TAU), .17 + .37 * cos(t * TAU), .715 - .02 * cos(t * TAU)], .058, 36, '#ffc53a', 9); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU; k.ball([.37 * sin(a), .17 + .37 * cos(a), .775], .026, '#fff0c0', 5); } // 창틀
    k.tube(t => [0, 1.18 + .2 * t, 0], .022, 3, '#5b6478', 6); k.ball([0, 1.4, 0], .06, '#ffd23c', 8); return k.o; };

  /* ---------- 카메라 ---------- */
  const CW = 1.12, CH = .76, CD = .44, LR = .57, LZ = .92;
  const camera = (d, phi, lon, box = box12) => { const b = box(d, CW, CH, CD), e = [d[0], d[1] + .03, d[2]], s = hypot(e[0], e[1]), l = d[2] > 0 ? pow(pow(s / LR, 16) + pow(d[2] / LZ, 16), -1 / 16) : 0; return softMax(b, l, .12); };
  const SNAP = lazy(() => lay([...boxLines(CW, CH, CD), ...loop(12, t => [LR * sin(t * TAU), LR * cos(t * TAU), LZ]), ...loop(14, t => [LR * sin(t * TAU), LR * cos(t * TAU), CD])], .24, .36));
  const strap = () => { const k = new Kit(), dark = '#3a3f52', tin = '#e9e4d6';
    brick(k, [0, .86, -.02], [.36, .17, .3], tin, 5, 12); brick(k, [0, .88, .27], [.25, .1, .04], '#fff7c9', 5, 8); // 섬광등
    k.spin([[.17, .0], [.17, .1], [.13, .12], [.001, .12]], tin, 18, [.72, .74, 0]); k.spin([[.1, .0], [.1, .1], [.07, .13], [.001, .135]], '#ff7a2e', 16, [.72, .85, 0]); k.spin([[.19, .0], [.19, .13], [.15, .16], [.001, .16]], '#8a90a3', 18, [-.74, .74, 0]);
    k.tube(t => [.5 * sin(t * TAU), -.03 + .5 * cos(t * TAU), .905], .062, 40, dark, 9); // 렌즈 테
    for (const s of [-1, 1]) { k.ball([s * 1.13, .4, 0], [.05, .08, .08], '#b9bfcc', 7); k.tube(t => [s * (1.16 + .16 * sin(t * PI * .85)), .38 - 1.09 * t, -.05 + .5 * t * t], .045, 14, '#ff7a2e', 7); } k.tube(t => [1.22 * cos(PI * t), -.735, .45 + .52 * sin(PI * t)], .045, 26, '#ff7a2e', 7); return k.o; };

  /* ---------- 주전자 ---------- */
  const kettle = d => { let r = egg(d, [.1, -.3, 0], [1.0, .62, .98]); r = softMax(r, egg(d, [.1, .02, 0], [.7, .68, .7]), .35); return flat(r, d, .74, .12); };
  const spout = () => { const k = new Kit(), skin = '#36a45c', wood = '#a8642f', tin = '#d9dde4';
    k.tube(t => [-.62 - .62 * t - .06 * sin(t * PI), -.36 + .78 * t * t + .12 * t, 0], t => .235 - .13 * pow(t, .8) + (t > .93 ? .018 : 0), 16, skin, 14); k.ball([-1.243, .55, 0], [.082, .03, .082], '#12301f', 7);
    k.spin([[.001, .8], [.2, .785], [.38, .735], [.46, .675], [.48, .63], [.44, .61]].reverse(), '#fff3dc', 28, [.1, 0, 0]); k.spin([[.05, .77], [.05, .83], [.001, .83]], '#2c2c38', 10, [.1, 0, 0]); k.ball([.1, .9, 0], [.11, .09, .11], '#2c2c38', 9);
    const hang = a => [.1 + .8 * sin(a), .26 + 1.06 * cos(a), 0]; k.tube(t => hang((t - .5) * PI), .042, 34, tin, 8); k.tube(t => hang((t - .5) * 1.15), t => .095 * pow(sin(PI * (t * .9 + .05)), .3), 16, wood, 10);
    for (const s of [-1, 1]) k.ball([.1 + s * .79, .24, 0], [.08, .11, .11], tin, 7); return k.o; };

  /* ---------- 눈사람 ---------- */
  const snowman = d => flat(softMax(egg(d, [0, -.36, 0], [.84, .76, .82]), egg(d, [0, .5, 0], [.63, .6, .61]), .07), d, .98, .1);
  const winter = () => { const k = new Kit(), red = '#ff5b4d', cream = '#fff2d8', twig = '#7a4a28', sc = '#1f9e8a';
    k.spin(Array.from({ length: 10 }, (_, i) => { const a = i / 9 * PI / 2; return [.55 * pow(cos(a), .85) + .001, -.02 + .56 * sin(a)]; }), red, 26, [.03, .79, -.05], -.1); k.tube(t => [.03 + .555 * sin(t * TAU) * .99, .8 - .055 * sin(t * TAU) , -.05 + .555 * cos(t * TAU)], .085, 32, cream, 9); k.ball([.1, 1.37, -.05], .135, cream, 10); // 방울 모자
    k.tube(t => [.545 * sin(t * TAU), .14 + .02 * cos(t * TAU), .545 * cos(t * TAU)], .105, 34, sc, 10); k.tube(t => [.3 + .1 * t, .1 - .5 * t, .5 + .36 * sin(t * 1.75)], t => .085 + .03 * t, 9, sc, 9); for (const i of [0, 1, 2]) k.tube(t => [.33 + i * .07, -.4 - .1 * t, .855], .018, 2, cream, 5); k.ball([.3, .13, .52], [.12, .12, .1], sc, 8);
    k.tube(t => [.06 * t, .545 + .02 * t, .56 + .32 * t], t => .062 * (1 - t) + .008, 8, '#ff8a1f', 10); // 당근
    for (const s of [-1, 1]) { k.tube(t => [s * (.72 + .5 * t), -.18 + .44 * t + .05 * sin(t * 6), .1 + .06 * t], t => .045 - .02 * t, 9, twig, 6); for (const [u, a] of [[.55, .75], [.72, -.1]]) k.tube(t => [s * (.72 + .5 * u + .17 * t), -.16 + .44 * u + a * .26 * t + .05, .13 + .05 * t], .02, 4, twig, 5); } return k.o; };

  /* ---------- 달걀 ---------- */
  const eggy = d => egg(d, [0, -.12, 0], [.88, d[1] > 0 ? 1.2 : .86, .88]);
  const nest = () => { const k = new Kit(), c = ['#d9a441', '#b97f2c', '#f0c668', '#8f5f22']; for (let i = 0; i < 34; i++) { const h = (i * .618) % 1, g = (i * .377) % 1, a0 = i * 2.4, w = 1.5 + h * 1.1, r = .66 + .3 * g, y = -.98 + .32 * g + .1 * h; k.tube(t => { const a = a0 + (t - .5) * w, e = pow(abs(t * 2 - 1), 3); return [(r + .12 * e) * sin(a), y + .12 * sin(t * 5 + i) * (.4 + h) + .06 * e * (i % 3 - .6), (r + .12 * e) * cos(a)]; }, .033 + .014 * h, 9, c[i % 4], 5); } return k.o; }; // 지푸라기 둥지

  /* ---------- 로봇 ---------- */
  const RW = .98, RH = .74, RD = .74;
  const robot = d => { let r = 1; for (let i = 0; i < 5; i++) { const w = 1 + .13 * d[1] * r; r = box9(d, RW * w, RH, RD * (1 + .06 * d[1] * r)); } return r; }; // 위가 넓은 머리
  const BOLT = lazy(() => (() => { const t = 1 + .13 * RH, b = 1 - .13 * RH; const P = (x, y, z) => nrm([x * RW * (y > 0 ? t : b), y * RH, z * RD]), o = []; for (const y of [-1, 1]) for (const z of [-1, 1]) o.push([P(-1, y, z), P(1, y, z)], [P(z, y, -1), P(z, y, 1)], [P(z, -1, y), P(z, 1, y)]); for (const y of [.0]) for (const x of [-1, 1]) o.push([nrm([x * RW, y, -RD]), nrm([x * RW, y, RD])]); o.push([nrm([-.7, .53, RD]), nrm([.7, .53, RD])], [nrm([-.7, -.33, RD]), nrm([.7, -.33, RD])], [nrm([-.7, -.33, RD]), nrm([-.7, .53, RD])], [nrm([.7, -.33, RD]), nrm([.7, .53, RD])]); return lay(o, .235, .4); })());
  const gears = () => { const k = new Kit(), tin = '#cfd6e2', dark = '#4a5168', hot = '#ffd23c', skin = '#ff8f2b';
    k.tube(t => { const a = t * TAU, p = 5, x = sin(a), y = cos(a), r = pow(pow(abs(x), p) + pow(abs(y), p), -1 / p); return [x * r * .7, .1 + y * r * .44, .765]; }, .052, 48, tin, 7); // 화면 테
    for (const s of [-1, 1]) { k.grid(6, 18, (i, j) => { const q = [[.0, .3], [.1, .3], [.13, .27], [.13, .16], [.24, .14], [.24, .06], [.24, .001]][Math.round(i * 6)], b = j * TAU; return [[s * (.94 + q[0]), .06 + q[1] * cos(b), q[1] * sin(b)], [s * (i > .3 && i < .5 || i > .8 ? 1 : .3), cos(b) * (i > .8 ? .1 : 1), sin(b) * (i > .8 ? .1 : 1)]]; }, tin); k.tube(t => [s * 1.19, .06 + (t - .5) * .22, 0], .022, 2, dark, 5); // 귀 나사
      k.tube(t => [s * (.4 + .42 * sin(t * PI * .62)), -.93 - .02 * t - .1 * t * t, .12 + .2 * t], .06, 7, dark, 7); k.ball([s * .8, -1.06, .34], .12, tin, 6); brick(k, [s * .24, -1.32, .1], [.19, .09, .27], tin, 4, 7); } // 팔과 발
    brick(k, [0, -1.0, .0], [.44, .27, .34], skin, 4, 9); k.ball([0, -.98, .33], [.1, .1, .06], hot, 6); k.spin([[.3, -.68], [.3, -.8]], dark, 14); // 조그만 몸
    k.spin([[.2, .7], [.2, .78], [.12, .82], [.05, .84]], tin, 14); k.tube(t => [.08 * sin(t * 4 * TAU) * (1 - .3 * t), .82 + .27 * t, .08 * cos(t * 4 * TAU) * (1 - .3 * t)], .022, 36, dark, 4); k.tube(t => [0, 1.07 + .1 * t, 0], .03, 1, tin, 6); k.ball([0, 1.25, 0], .115, hot, 8); return k.o; }; // 용수철 더듬이

  return [
    { id: 'jar', big: ['달항', '아리'], name: '달항아리', group: '사물', feel: '잔금이 번지다 챙그랑', word: ['챙그랑!', '빠지직!'], rare: 2, radius: jar, soften: 0, fit: 1.2, mid: .04, turn: .6, foot: .55,
      cells: 520, jitter: 1.4, stretch: [1, 1, 1], seg: 2, jag: .18, thick: .058, crumb: .7, crumbSize: .026, pop: .9, wobble: .55, squish: .85, charm: lip,
      crack: { runs: [7, 11], reach: [.7, 2.2], crush: .13, shatter: .42, speed: 9, inertia: 1.2, wander: .9, vertical: 0, memory: .55, branch: .42, pass: .75, width: .005 },
      loosen: { reach: .62, area: .21, share: .2, need: .44 }, fx: { shape: 'petal', c: ['#ffffff', '#e8e2d2', '#bcd3e6'], size: .95 },
      look: { wax: '#f6f3ea', cut: '#b9aa8e', jelly: '#ffe9a6', glow: '#fff3c4', rough: .13, metal: 0, bump: .008, freq: 3 }, face: [0, .02, .32],
      paint: `float s = wob(r * 1.1).x; base = mix(base, vec3(.93, .8, .62), .3 * smoothstep(.45, 1., s)); base = mix(base, vec3(.72, .83, .9), .35 * smoothstep(.1, .9, -r.y + .3 * s)); float y = (r.y + .02 * sin(a * 3.)) / .035; base *= 1. - .06 * exp(-y * y); vec3 g = abs(fract(r * 3.1 + .3 * wob(r * 2.3)) - .5); base *= 1. - .07 * (1. - smoothstep(.0, .02 + px * 2., min(g.x, min(g.y, g.z))));`,
      flesh: `vec3 c = floor(r * 2.6), f = fract(r * 2.6) - .5; float h = hash(c), d = length(f.xy + (vec2(hash(c + 3.), hash(c + 5.)) - .5) * .3) - .16 - .14 * h; b = mix(b, b * vec3(.86, .74, .5), .8 * calm * step(.3, h) * (1. - smoothstep(-.03, .03, d))); b = mix(b, vec3(1., .93, .66), .7 * calm * step(.3, h) * (1. - smoothstep(.0, .05, abs(d))));`,
      voice: ({ pad, tone, hiss, PENTA }) => { // 얇게 구운 흙이 맑게 운다
        const ting = (o, sr, at, f, d, a, R) => { for (const [r, g, q] of [[1, 1, 1], [2.76, .55, .5], [5.1, .3, .28], [8.2, .16, .15]]) tone(o, sr, at, f * r * (1 + (R() - .5) * .012), f * r, d * q, a * g); return o; };
        return { crack: (sr, R) => { const o = pad(sr, .5); ting(o, sr, 0, 940 + R() * 260, .055, .9, R); hiss(o, sr, 0, .006, 1, 2500, 9000, R); for (let i = 0; i < 9; i++) { const t = .02 + .2 * pow(R(), 1.3); tone(o, sr, t, 3200 + R() * 4200, 3000 + R() * 3000, .004 + R() * .007, .5 * (1 - t * 3)); } return o; },
          tick: (sr, R) => { const o = pad(sr, .1); for (let i = 0; i < 4; i++) tone(o, sr, R() * .05, 4200 + R() * 3600, 4000, .003 + R() * .004, .5 + R() * .5); return o; },
          snap: (sr, R) => { const o = pad(sr, .55); ting(o, sr, 0, 1250 + R() * 500, .06, .9, R); ting(o, sr, .045 + R() * .02, 1750 + R() * 600, .05, .6, R); return hiss(o, sr, 0, .01, .7, 3000, 10000, R); },
          land: (sr, R) => { const o = pad(sr, .35), f = 1500 + R() * 700; [0, .055, .095, .12].forEach((t, i) => ting(o, sr, t, f * (1 + .04 * i), .022, .8 * pow(.62, i), R)); return o; },
          squish: (sr, R, i) => { const o = pad(sr, .42), f = PENTA[[0, 2, 4][i % 3]]; tone(o, sr, 0, f * .8, f, .1, .9, { len: .4, round: .8, vib: .012, vr: 5.5, path: u => f * (.72 + .28 * min(1, u * 5)) }); return hiss(o, sr, 0, .3, .35, 900, 2600, R, { flat: 1, in: .03 }); } }; },
      special: { name: '달빛 챙그랑', kind: 'ring' }, finish: '달 떴다!',
      scenes: [S('#22356f', '#15234f', '#ffffff', '#0e1838', '#e6ecff', -.7, 'cloud'), S('#d96a34', '#b94e1c', '#2a0f02', '#4a1d06', '#ffe9da', .7, 'none'), S('#5d9f89', '#42816d', '#04211a', '#0c3328', '#dcf2ea', -.4, 'wave')] },

    { id: 'soccer', big: ['축구공'], name: '축구공', group: '사물', feel: '뻥! 하고 조각째 툭', word: ['뻥!', '투둑!'], rare: 1, radius: soccer, inner: () => .94, soften: 0, fit: 1.08, mid: -.06, turn: .5, foot: .5,
      cells: PANEL.length, sites: () => PANEL, jitter: 0, still: 1, stretch: [1, 1, 1], seg: 2, jag: 0, thick: .085, crumb: .4, crumbSize: .03, pop: 1.75, wobble: 1.5, squish: 1.1, charm: boots,
      crack: { runs: [3, 5], reach: [1, 2.2], crush: .16, shatter: .4, speed: 12, inertia: 1.6, wander: .5, vertical: 0, memory: .55, branch: .3, pass: .95, width: .01 },
      loosen: { reach: .72, area: .45, share: .16, need: .85 }, fx: { shape: 'petal', c: ['#7fdc5a', '#ffffff', '#3fae49'], size: 1, g: .9 },
      look: { wax: '#fbfaf4', wax2: '#23284a', cut: '#d8c9a8', jelly: '#63d158', glow: '#c9ff9e', rough: .34, metal: 0, bump: .02, freq: 16 }, face: [0, -.02, .32],
      paint: `vec3 q = normalize(r); q = abs(vec3(q.x, .85065 * q.y + .52573 * q.z, .85065 * q.z - .52573 * q.y)); float F = 1.61803; vec3 P = vec3(q.y + F * q.z, q.x + F * q.y, F * q.x + q.z) * .225884, g = F * q.zyx, w = vec3(q.x, q.z, q.y) / F, A = (vec3(g.x, F * q.y, g.z) + w) * .254648, B = (vec3(g.x, F * q.y, g.z) - w) * .254648; float H = (q.x + q.y + q.z) * .254648, p = max(P.x, max(P.y, P.z)), h = max(H, max(A.x, max(A.y, A.z))), m = max(p, h);
        vec3 u = m - P, v = m - A, z = m - B; u += step(u, vec3(1e-5)); v += step(v, vec3(1e-5)); float e = m - H; e += step(e, 1e-5); e = min(e, min(min(u.x, min(u.y, u.z)), min(min(v.x, min(v.y, v.z)), min(z.x, min(z.y, z.z))))); e /= .3;
        base = mix(base, uWax2, smoothstep(-px * .3, px * .3, p - h)); base = mix(base, vec3(.32, .33, .42), 1. - smoothstep(.012, .012 + px * 1.5, e)); base = mix(base, base * .8 + .06, .7 * (1. - smoothstep(.0, .05, abs(e - .035) / .25)));`,
      flesh: `float s = sin(a * 6. ); b = mix(b * vec3(.62, .82, .55), b, smoothstep(-.15, .15, s)); vec2 q = vec2(a * 30., r.y * 11.); vec2 f = fract(vec2(q.x, q.y + hash(vec3(floor(q.x), 1., 2.)))) - .5; b = mix(b, vec3(.75, 1., .5), .5 * calm * (1. - smoothstep(.06, .16, abs(f.x) + max(0., f.y) * .3)) * step(abs(f.y), .3));`,
      voice: ({ pad, tone, hiss }) => { // 바람이 꽉 찬 가죽을 뻥
        const leather = (o, sr, at, f, a, R) => { tone(o, sr, at, f * 1.8, f * .75, .05, a); tone(o, sr, at, f * 3.1, f * 2.7, .03, a * .55); return hiss(o, sr, at, .016, a * 1.3, 700, 3800, R); };
        return { crack: (sr, R) => { const o = pad(sr, .34); leather(o, sr, 0, 118 + R() * 26, 1.3, R); tone(o, sr, .004, 410 + R() * 50, 385, .05, .4); return hiss(o, sr, .015, .1, .35, 400, 1700, R, { sweep: .6 }); },
          tick: (sr, R) => { const o = pad(sr, .1); for (let i = 0; i < 3; i++) { const t = i * .022 + R() * .006; hiss(o, sr, t, .009, 1, 1500, 4200, R); tone(o, sr, t, 620 + R() * 120, 420, .005, .7); } return o; }, // 실밥이 톡톡
          snap: (sr, R) => { const o = pad(sr, .26); for (let i = 0; i < 4; i++) hiss(o, sr, i * .016, .012, .9, 1300 + i * 260, 4600, R); return leather(o, sr, .062, 190 + R() * 60, .9, R); },
          land: (sr, R) => { const o = pad(sr, .3), f = 165 + R() * 40; [0, .1, .165].forEach((t, i) => tone(o, sr, t, f * (1.25 + .1 * i), f, .024, pow(.55, i))); return hiss(o, sr, 0, .012, .4, 500, 2400, R); },
          squish: (sr, R, i) => { const o = pad(sr, .36); if (i % 3 === 2) { const f = 2350 + R() * 120; tone(o, sr, 0, f, f, .1, .8, { len: .3, am: .75, ar: 38, round: .3, path: u => f * (1 + .05 * sin(PI * u)) }); return hiss(o, sr, 0, .28, .4, 2600, 6500, R, { flat: 1 }); } const f = 205 + R() * 50; tone(o, sr, 0, f, f, .1, 1, { len: .24, round: .35, path: u => f * (1 + .9 * u + .22 * sin(u * 26) * (1 - u)) }); return hiss(o, sr, 0, .012, .6, 600, 2600, R); } }; }, // 통통, 가끔 호루라기
      special: { name: '냅다 뻥차기', kind: 'pop' }, finish: '골인!',
      scenes: [S('#ffcf3a', '#eeb20c', '#3d2b00', '#1c3f1f', '#e4f7dc', -.7, 'rays'), S('#2570c6', '#175aa3', '#ffffff', '#0b2c56', '#dcebff', .7, 'none'), S('#c6b2ff', '#a48af0', '#25105c', '#2c1a5e', '#ece5ff', -.4, 'check')] },

    { id: 'gem', big: ['보석'], name: '보석', group: '사물', feel: '깎은 면을 따라 챙', word: ['챙!', '반짝!'], rare: 3, radius: gem, soften: 0, fit: 1.2, mid: -.24, turn: .4, foot: .36,
      cells: 333, sites: GEM, jitter: 0, still: 1, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .13, crumb: 1.1, crumbSize: .034, pop: 1.45, wobble: .6, squish: .9, charm: throne,
      crack: { runs: [3, 5], reach: [.9, 2.1], crush: .25, shatter: .62, speed: 26, inertia: 3.2, wander: .08, vertical: 0, memory: .97, branch: .16, pass: .95, width: .007 },
      loosen: { reach: .76, area: .38, share: .2, need: .44 }, fx: { shape: 'star', c: ['#ffffff', '#9fd4ff', '#c9a6ff'], size: 1.35, g: .6 },
      look: { wax: '#2b5cff', wax2: '#8fe6ff', cut: '#d6ecff', jelly: '#ff8fd2', glow: '#ffd0f0', rough: .04, metal: .1, bump: 0, freq: 3, shiny: .85 }, face: [0, .0, .3],
      paint: `float i = floor(a / .7854 + .5), b = abs(a - i * .7854), R = length(r.xz); vec4 P = vec4(-.9804 * r.y + 1.1801 * R * cos(b), .7781 * r.y + .7371 * R * cos(b), .9156 * r.y + .649 * R * cos(b - .3927), r.y / .66); float m = max(max(P.x, P.y), max(P.z, P.w)); vec4 q = m - P, z = step(q, vec4(1e-5)); q = (q + z * 9.) * vec4(.55, mix(vec2(1.), vec2(3.2), z.zy), 1.); float e = min(min(q.x, q.y), min(q.z, q.w)); if (z.x > .5) e = min(e, R * sin(.3927 - b));
        float f = dot(z, vec4(1., 2., 3., 4.)), h = z.w > .5 ? .5 : hash(vec3(f, z.z > .5 ? floor(a / .7854) : mod(i + 8., 8.), 3.)); float ray = z.z > .5 ? (.3927 - b) * 2.5 : b * 2.5; vec2 c = floor(vec2(ray * 2.3 + r.y * 2.7, ray * 2.3 - r.y * 2.7) + h * 7.); float t = hash(vec3(c, f + h)), w = hash(vec3(c, 8. - h)); if (z.w > .5) { t = .2 + .4 * step(R * cos(b), .36); w = 0.; }
        base = mix(vec3(.02, .05, .5), uWax, smoothstep(.0, .6, t)); base = mix(base, uWax2, smoothstep(.68, .8, t) * .8); base = mix(base, vec3(.42, .2, 1.), .75 * step(.72, w)); base *= .7 + .6 * h; base = mix(base, vec3(.85, .97, 1.), .8 * (1. - smoothstep(.007, .012 + px, e)));`,
      flesh: `vec3 c = floor(r * 3.6), f = fract(r * 3.6) - .5; vec2 q = abs(f.xy + (vec2(hash(c + 2.), hash(c + 6.)) - .5) * .4); float h = hash(c), s = sqrt(q.x) + sqrt(q.y) - .34 - .22 * h; b = mix(b, vec3(1.), calm * step(.45, h) * (1. - smoothstep(-.03, .03, s))); b = mix(b, vec3(.72, .5, 1.), .45 * (1. - smoothstep(-.9, -.1, r.y))); g = mix(g, vec3(.7, .6, 1.), .4);`,
      voice: ({ pad, tone, hiss, PENTA }) => { // 아주 높고 맑은 울림. 배경음악과 같은 음계
        const chime = (o, sr, at, f, d, a) => { tone(o, sr, at, f, f, d, a); tone(o, sr, at, f * 2.01, f * 2.01, d * .5, a * .45); return tone(o, sr, at, f * 4.17, f * 4.17, d * .18, a * .3); };
        return { crack: (sr, R, i) => { const o = pad(sr, .7), f = PENTA[[0, 2, 4, 3, 1][i % 5]] * 4; hiss(o, sr, 0, .003, 1.2, 5000, 14000, R); chime(o, sr, 0, f, .1, .8); tone(o, sr, 0, f * 1.005, f * 1.005, .1, .4); return tone(o, sr, .03, f * 1.5, f * 1.5, .07, .4); },
          tick: (sr, R, i) => { const o = pad(sr, .16); return tone(o, sr, 0, PENTA[4 + i % 5] * 6, PENTA[4 + i % 5] * 6, .022, .8); },
          snap: (sr, R, i) => { const o = pad(sr, .7); [0, 2, 4].forEach((n, k) => chime(o, sr, k * .038, PENTA[(i + n) % 9] * 3, .06, .7 - k * .12)); return hiss(o, sr, 0, .004, .8, 4000, 12000, R); },
          land: (sr, R, i) => { const o = pad(sr, .42), f = PENTA[5 + i % 4] * 3; [0, .08, .135, .172, .196].forEach((t, k) => tone(o, sr, t, f, f, .018, pow(.66, k))); return o; },
          squish: (sr, R, i) => { const o = pad(sr, .55); for (let k = 0; k < 6; k++) { const f = PENTA[(i + k) % 9] * (k > 3 ? 4 : 2); tone(o, sr, k * .034, f, f, .05, .5); } return hiss(o, sr, 0, .3, .18, 6000, 13000, R, { flat: 1, in: .05 }); } }; },
      special: { name: '번쩍 가위질', kind: 'cross' }, finish: '눈부셔!',
      scenes: [S('#ffd9ec', '#f5a9cf', '#5a0f3d', '#3a1a7a', '#ece4ff', -.7, 'none'), S('#2a1f5c', '#1a1240', '#ffffff', '#150e36', '#e9e2ff', .7, 'rays'), S('#f7c648', '#e3a516', '#402a00', '#1b2f86', '#e2e9ff', -.4, 'dots')] },

    { id: 'rocket', big: ['로켓'], name: '로켓', group: '사물', feel: '철판이 투두둑 핑', word: ['투두둑!', '핑!'], rare: 3, radius: rocket, soften: 0, fit: 1.12, mid: .0, turn: .5, foot: .5,
      cells: PLATE.length, sites: () => PLATE, pins: [[0, 1, 0]], jitter: 0, still: 1, stretch: [1, 1, 1], seg: 2, jag: 0, thick: .045, crumb: .35, crumbSize: .028, pop: 1.6, wobble: 1.1, squish: .95, charm: booster,
      crack: { runs: [3, 5], reach: [.6, 1.5], crush: .17, shatter: .62, speed: 14, inertia: 2.4, wander: .3, vertical: .5, memory: .85, branch: .22, pass: .85, width: .008 },
      loosen: { reach: .62, area: .26, share: .22, need: .42 }, fx: { shape: 'bolt', c: ['#ffd23c', '#ff7a1c', '#dfe6f2'], size: .85 },
      look: { wax: '#f3f5fa', wax2: '#ff4b3a', cut: '#aab4c8', jelly: '#ac8cff', glow: '#ff9fe0', rough: .2, metal: .25, bump: .004, freq: 4 }, face: [0, .17, .26],
      paint: `float C = a / 6.28318 * 14., Y = (acos(clamp(r.y / length(r), -1., 1.)) - .3) / 2.48 * 12., s = max(length(r.xz), .05); vec2 f = abs(fract(vec2(C, Y)) - .5), w = vec2(s * .449, .207 * length(r)); base = mix(base, uWax2, step(.62, r.y)); base = mix(base, uWax2, step(abs(r.y + .52), .075)); base = mix(base, base * .62, 1. - smoothstep(.006, .006 + px * 1.5, min((.5 - f.x) * w.x, (.5 - f.y) * w.y))); base = mix(base, base * .55, 1. - smoothstep(.013, .013 + px, length((vec2(.5) - f) * w - vec2(.04))));
        if (r.z > .2) { float R = length(r.xy - vec2(0., .17)); base = mix(base, mix(vec3(.05, .16, .42), vec3(.25, .62, .95), smoothstep(-.2, .5, r.y + r.x * .4)), 1. - smoothstep(.35 - px, .35 + px, R)); base = mix(base, vec3(1.), .7 * (1. - smoothstep(-px, px, seg(r.xy, vec2(-.2, .2), vec2(-.08, .36)) - .028)) + .7 * (1. - smoothstep(-px, px, seg(r.xy, vec2(-.1, .15), vec2(-.03, .245)) - .016))); }`,
      flesh: `b = mix(b, vec3(1., .5, .78), .75 * (1. - smoothstep(-.8, .2, r.y))); vec3 c = floor(r * 4.6), f = fract(r * 4.6) - .5; f.xy += (vec2(hash(c + 1.), hash(c + 4.)) - .5) * .45; float h = hash(c), t = atan(f.x, f.y), d = length(f.xy) - .15 * (.75 + .3 * cos(t * 5.)); b = mix(b, vec3(1., .93, .4), calm * step(.55, h) * (1. - smoothstep(-.03, .03, d))); b = mix(b, vec3(1.), .9 * calm * step(h, .25) * (1. - smoothstep(.03, .07, length(f.xy))));`,
      voice: ({ pad, tone, hiss }) => { // 넓은 철판이 텅, 나사가 핑
        const sheet = (o, sr, at, f, d, a, R) => { for (const [r, g] of [[1, 1], [1.47, .7], [2.09, .6], [3.35, .35]]) tone(o, sr, at, f * r * 1.03, f * r * (.97 + R() * .02), d / r, a * g, { vib: .012, vr: 17 }); return o; };
        return { crack: (sr, R) => { const o = pad(sr, .5); sheet(o, sr, 0, 205 + R() * 60, .075, .8, R); hiss(o, sr, 0, .014, 1.2, 900, 5200, R); for (let i = 0; i < 4; i++) { const t = .05 + i * .034 + R() * .01; tone(o, sr, t, 900 + R() * 500, 700, .007, .6 - i * .1); hiss(o, sr, t, .007, .6 - i * .1, 1500, 5200, R); } return o; },
          tick: (sr, R) => { const o = pad(sr, .1); for (let i = 0; i < 3; i++) { tone(o, sr, i * .024, 1500 + R() * 300, 1100, .004, 1); hiss(o, sr, i * .024, .004, .8, 2000, 7000, R); } return o; },
          snap: (sr, R) => { const o = pad(sr, .45), f = 1900 + R() * 900; sheet(o, sr, 0, 420 + R() * 120, .02, .5, R); tone(o, sr, .012, f, f * 1.75, .055, .9, { vib: .02, vr: 26 }); return tone(o, sr, .012, f * 2.4, f * 4, .03, .3); }, // 핑 하고 날아가는 나사
          land: (sr, R) => { const o = pad(sr, .42), f = 520 + R() * 160; [0, .085, .14, .175].forEach((t, i) => sheet(o, sr, t, f, .02, .75 * pow(.65, i), R)); return o; },
          squish: (sr, R) => { const o = pad(sr, .45); hiss(o, sr, 0, .36, 1.9, 200, 1500, R, { sweep: 3.2, flat: 1, in: .03 }); return tone(o, sr, .02, 240 + R() * 60, 980, .1, .35, { len: .3, round: 1 }); } }; }, // 푸슈웅
      special: { name: '우주까지 뱅글', kind: 'drill' }, finish: '발사!',
      scenes: [S('#1b2a63', '#101b47', '#ffffff', '#0b1335', '#e2e8ff', -.7, 'bubbles'), S('#ffb347', '#f0921a', '#3f1f00', '#451a5e', '#f1e4ff', .7, 'cloud'), S('#7fd6e8', '#48b6cf', '#04333e', '#0b2f63', '#dcecff', -.4, 'stripe')] },

    { id: 'camera', big: ['카메라'], name: '카메라', group: '사물', feel: '찰칵 하고 툭 떨어져요', word: ['찰칵!', '툭!'], rare: 1, radius: camera, inner: d => camera(d, 0, 0, box6) * .97, soften: 0, fit: 1.32, mid: .1, turn: .5, foot: .85,
      cells: 222, sites: SNAP, jitter: .1, still: 1, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .07, crumb: .45, crumbSize: .03, pop: 1.2, wobble: .9, squish: 1, charm: strap,
      crack: { runs: [2, 4], reach: [.8, 1.8], crush: .2, shatter: .55, speed: 16, inertia: 2, wander: .35, vertical: 0, memory: .8, branch: .12, pass: .8, width: .0085 },
      loosen: { reach: .7, area: .34, share: .2, need: .34 }, fx: { shape: 'paper', c: ['#ffffff', '#fff2a8', '#ff7a2e'], size: 1.05, g: .45 },
      look: { wax: '#343a4e', wax2: '#efe9da', cut: '#c3c7d2', jelly: '#fff0dc', glow: '#ffd9b8', rough: .3, metal: 0, bump: .014, freq: 24 }, face: [0, -.03, .29],
      paint: `float R = length(vec2(r.x, r.y + .03)), l = step(.0, r.z) * (1. - smoothstep(.615 - px, .615 + px, R)), t = atan(r.x, r.y + .03); float top = smoothstep(-px, px, r.y - .3) * (1. - l); base = mix(base, uWax2, top); rough = mix(rough, .18, top); base = mix(base, base * .5, (1. - top) * (1. - l) * (1. - smoothstep(.0, .012 + px, abs(r.y - .3)))); vec3 w = wob(r * 21.); base = mix(base, base * 1.6 + .01, .5 * (1. - top) * (1. - l) * smoothstep(.1, .6, w.x * w.y));
        base = mix(base, mix(vec3(.02, .022, .04), vec3(.13, .14, .19), smoothstep(-.3, .3, sin(t * 34.))), l); float g = l * step(.85, r.z); vec3 q = mix(vec3(.03, .05, .22), vec3(.32, .16, .62), 1. - smoothstep(.0, .45, R)); q = mix(q, vec3(.08, .5, .62), .8 * (1. - smoothstep(.0, .12, abs(R - .33)))); q = mix(q, vec3(.012), 1. - smoothstep(.13, .13 + px, R)); q = mix(q, vec3(1.), .85 * (1. - smoothstep(-px, px, length(r.xy - vec2(-.17, .17)) - .06))); q = mix(q, vec3(.7, .85, 1.), .7 * (1. - smoothstep(-px, px, length(r.xy - vec2(.15, -.2)) - .035))); base = mix(base, q, g * (1. - smoothstep(.46 - px, .46 + px, R))); rough = mix(rough, .06, g);`,
      flesh: `float y = r.y * 5.5 + r.x * 5.5, k = floor(mod(y, 6.)), e = calm * step(.04, fract(y)); vec3 q = k < 1. ? vec3(1., .3, .32) : k < 2. ? vec3(1., .6, .12) : k < 3. ? vec3(1., .88, .2) : k < 4. ? vec3(.3, .82, .45) : k < 5. ? vec3(.25, .6, 1.) : vec3(.62, .4, .95); b = mix(b, q, e * .9);`,
      voice: ({ pad, tone, hiss }) => { // 셔터가 찰칵, 플라스틱이 툭
        const click = (o, sr, at, f, a, R) => { hiss(o, sr, at, .005, a * 1.4, 1800, 7500, R); tone(o, sr, at, f, f * .92, .006, a); return tone(o, sr, at, f * 2.63, f * 2.5, .003, a * .6); };
        return { crack: (sr, R) => { const o = pad(sr, .3), g = .058 + R() * .02; click(o, sr, 0, 1150 + R() * 250, 1, R); hiss(o, sr, .008, g - .012, .35, 2600, 6500, R, { flat: 1, rip: [240, 330] }); click(o, sr, g, 760 + R() * 160, 1.1, R); tone(o, sr, g, 300, 210, .014, .8); return o; },
          tick: (sr, R) => { const o = pad(sr, .1); for (let i = 0; i < 5; i++) click(o, sr, i * .013, 1900 + i * 90, .6 + .1 * i, R); return o; }, // 필름 감는 톱니
          snap: (sr, R) => { const o = pad(sr, .2), f = 480 + R() * 160; tone(o, sr, 0, f, f * .8, .016, 1); tone(o, sr, 0, f * 2.9, f * 2.7, .008, .6); hiss(o, sr, 0, .009, .9, 1200, 5000, R); return click(o, sr, .034 + R() * .01, 1300, .5, R); },
          land: (sr, R) => { const o = pad(sr, .28), f = 620 + R() * 240; [0, .062, .1, .122].forEach((t, i) => { tone(o, sr, t, f * (1 + .06 * i), f, .008, pow(.62, i)); hiss(o, sr, t, .004, .5 * pow(.62, i), 1500, 5000, R); }); return o; },
          squish: (sr, R) => { const o = pad(sr, .4), f = 1500 + R() * 200; tone(o, sr, 0, f, f, .1, .4, { len: .27, saw: .2, round: .6, path: u => f * (1 + 1.3 * u * u) }); hiss(o, sr, .25, .06, 1.6, 900, 9000, R); return tone(o, sr, .25, 420, 130, .02, .9); } }; }, // 위잉, 펑
      special: { name: '찰칵 두 동강', kind: 'split' }, finish: '잘 나왔다!',
      scenes: [S('#ffc9b0', '#f49a75', '#4a1a08', '#2c3042', '#ffe9df', -.7, 'none'), S('#6bbf9f', '#46a081', '#052a1d', '#23283a', '#def5ea', .7, 'dots'), S('#f4d35e', '#ddb52f', '#3a2b00', '#2c3042', '#fff3cc', -.4, 'stripe')] },

    { id: 'kettle', big: ['주전자'], name: '주전자', group: '사물', feel: '까드득 떨어지고 삐이', word: ['까드득!', '삐이!'], rare: 1, radius: kettle, soften: 0, fit: 1.3, mid: .21, turn: .5, foot: .78,
      cells: 380, jitter: 1.7, stretch: [1, 1, 1], seg: 3, jag: .55, thick: .036, crumb: 1.5, crumbSize: .024, pop: 1, wobble: .9, squish: 1, charm: spout,
      crack: { runs: [3, 5], reach: [.4, 1.2], crush: .27, shatter: .8, speed: 8, inertia: .7, wander: 1.5, vertical: 0, memory: .3, branch: .25, pass: .4, width: .0075, curl: .5 },
      loosen: { reach: .66, area: .29, share: .26, need: .13 }, fx: { shape: 'puff', c: ['#ffffff', '#eaf7fb', '#d6f2dc'], size: 1.5, g: -.2 },
      look: { wax: '#36a45c', wax2: '#fff3dc', cut: '#eef3d8', jelly: '#6fdcec', glow: '#d2fbff', rough: .07, metal: 0, bump: .006, freq: 4, shiny: .1 }, face: [.06, -.16, .32],
      paint: `vec2 p = r.xz - vec2(.1, 0.); float A = atan(p.x, p.y); base = mix(base, uWax2, smoothstep(-px, px, -r.y - .6)); base = mix(base, uWax2, 1. - smoothstep(.0, px * 2., abs(r.y + .54) - .012)); base = mix(base, uWax2, 1. - smoothstep(.0, px * 2., abs(r.y - .28) - .014)); float n = A / 6.28318 * 8.; vec2 f = vec2((fract(n) - .5) * .785 * length(p), r.y + .14 + .06 * (mod(floor(n), 2.) * 2. - 1.)); float t = atan(f.x, f.y), R = length(f), d = R - .115 - .045 * cos(t * 5.); base = mix(base, uWax2, 1. - smoothstep(-px, px, d)); base = mix(base, vec3(1., .62, .04), 1. - smoothstep(-px, px, R - .052)); base = mix(base, vec3(.05, .34, .14), .8 * step(R, .15) * step(.056, R) * step(d, -.02) * (1. - smoothstep(.0, .012 + px, abs(sin(t * 2.5)) * R)));`,
      flesh: `b = mix(b, vec3(.86, 1., 1.), .8 * smoothstep(.12, .5, r.y + .05 * sin(a * 7.))); vec2 q = vec2(a * 3.5, r.y * 5.); vec2 c = floor(q); float h = hash(vec3(c, 1.)); vec2 f = (fract(q) - .5) * vec2(1.2, 1.) + (vec2(hash(vec3(c, 4.)), hash(vec3(c, 9.))) - .5) * .4; float R = .1 + .16 * h, d = length(f) - R; b = mix(b, vec3(1.), calm * step(.25, h) * .85 * (1. - smoothstep(.0, .05, abs(d)))); b = mix(b, vec3(1.), .9 * calm * step(.25, h) * (1. - smoothstep(.02, .05, length(f + R * vec2(.35, -.35)))));`,
      voice: ({ pad, tone, hiss }) => { // 빈 양철 위 법랑이 까드득
        const pot = (o, sr, at, f, d, a) => { for (const [r, g] of [[1, 1], [2.14, .5], [3.43, .4]]) tone(o, sr, at, f * r, f * r * .995, d / r + .004, a * g); return o; };
        return { crack: (sr, R) => { const o = pad(sr, .42); pot(o, sr, 0, 330 + R() * 70, .06, .55); hiss(o, sr, 0, .2, 2, 2000, 7000, R, { rip: [95 + R() * 30, 48], flat: 1 }); for (let i = 0; i < 6; i++) tone(o, sr, R() * .17, 2600 + R() * 2200, 2400, .004, .55); return o; },
          tick: (sr, R) => { const o = pad(sr, .1); return hiss(o, sr, 0, .075, 1, 2600, 7800, R, { rip: [120, 70], flat: 1 }); },
          snap: (sr, R) => { const o = pad(sr, .4); hiss(o, sr, 0, .06, 1.4, 1800, 6400, R, { rip: [140, 90] }); pot(o, sr, .05, 520 + R() * 160, .045, .8); return hiss(o, sr, .05, .006, .8, 2500, 9000, R); },
          land: (sr, R) => { const o = pad(sr, .5), f = 610 + R() * 150; for (let i = 0, t = 0; i < 7; i++) { pot(o, sr, t, f * (1 + .015 * i), .016, .8 * pow(.8, i)); t += .075 * pow(.8, i); } return o; }, // 뚜껑이 뱅그르르
          squish: (sr, R) => { const o = pad(sr, .42), f = 1480 + R() * 160; hiss(o, sr, 0, .38, .7, 1800, 5200, R, { flat: 1, in: .02 }); tone(o, sr, .03, f, f, .1, .8, { len: .36, round: .45, vib: .016, vr: 21, path: u => f * (.62 + .38 * min(1, u * 3.2) + .06 * u) }); return tone(o, sr, .03, f * 1.5, f * 1.5, .1, .28, { len: .36, round: .6, path: u => f * 1.5 * (.62 + .38 * min(1, u * 3.2) + .06 * u) }); } }; }, // 삐이이
      special: { name: '펄펄 회오리', kind: 'spin' }, finish: '다 끓었다!',
      scenes: [S('#ffc4a8', '#f3997a', '#4a1808', '#123f28', '#e2f6e6', -.7, 'wave'), S('#f8e3a6', '#e4c263', '#45300a', '#15452c', '#f3f7d6', .7, 'check'), S('#5a3f8c', '#432b70', '#ffffff', '#24143f', '#eee5ff', -.4, 'bubbles')] },

    { id: 'snowman', big: ['눈사람'], name: '눈사람', group: '사물', feel: '뽀드득 푸석하게', word: ['뽀드득!', '푸석!'], rare: 2, radius: snowman, soften: 0, fit: 1.2, mid: .18, turn: .5, foot: .62,
      cells: 340, jitter: 1.5, stretch: [1, 1, 1], seg: 3, jag: .62, thick: .13, crumb: 4, crumbSize: .038, pop: .6, wobble: .7, squish: 1.05, charm: winter,
      crack: { runs: [2, 4], reach: [.4, 1.1], crush: .24, shatter: .8, speed: 4.5, inertia: .6, wander: 1.7, vertical: 0, memory: .3, branch: .3, pass: .35, width: .012 },
      loosen: { reach: .62, area: .26, share: .24, need: .26 }, fx: { shape: 'dot', c: ['#ffffff', '#dff0ff', '#c6e2fb'], size: 1.05, g: .55 },
      look: { wax: '#f7fbff', wax2: '#2a2f42', cut: '#cfe3f7', jelly: '#a9c4ff', glow: '#e3ecff', rough: .7, metal: 0, bump: .05, freq: 14 }, face: [0, .47, .235],
      paint: `base = mix(base, vec3(.72, .84, .98), .4 * (1. - smoothstep(-1., .2, r.y)) + .16 * smoothstep(.3, 1., wob(r * 5.).x)); base += .5 * step(.985, hash(floor(r * 46.))); if (r.z > .2) { vec2 q = vec2(abs(r.x), r.y); float d = length(q - vec2(.19, .57)) - .058; d = min(d, length(r.xy - vec2(0., -.12)) - .06); d = min(d, length(r.xy - vec2(0., -.37)) - .062); d = min(d, length(r.xy - vec2(0., -.62)) - .06); d = min(d, max(abs(length(q - vec2(0., .5)) - .17) - .02, q.y - .42)); base = mix(base, uWax2, 1. - smoothstep(-px, px, d)); base = mix(base, vec3(1.), 1. - smoothstep(-px, px, length(q - vec2(.175, .59)) - .016)); }`,
      flesh: `vec2 q = vec2(a * 2.9, r.y * 3.4); vec2 c = floor(q); float h = hash(vec3(c, 3.)); vec2 f = (fract(q) - .5) * vec2(length(r.xz) + .25, 1.) + (vec2(hash(vec3(c, 5.)), h) - .5) * .22; float t = mod(atan(f.x, f.y) + h * 3., 1.0472) - .5236, R = length(f), z = .15 + .14 * h; vec2 k = vec2(abs(sin(t)), cos(t)) * R; float d = max(k.x - .024, R - z); d = min(d, max(abs(k.y - k.x * .7 - z * .5) - .02, k.x - .07)); b = mix(b, vec3(1.), .95 * calm * step(d, .5) * (1. - smoothstep(-.012, .012, d)));`,
      voice: ({ pad, tone, hiss, mouth }) => { // 찬 눈을 꾹 밟는 소리
        const crunch = (o, sr, at, len, a, r0, r1, R) => { hiss(o, sr, at, len, a, 380, 1500, R, { rip: [r0, r1], flat: 1 }); return hiss(o, sr, at, len, a * .4, 1800, 4200, R, { rip: [r0 * 1.7, r1 * 1.7], flat: 1 }); };
        return { crack: (sr, R) => { const o = pad(sr, .34), f = 760 + R() * 160; crunch(o, sr, 0, .3, 2.2, 36, 74 + R() * 20, R); tone(o, sr, .03, f, f, .1, .3, { len: .2, saw: .4, am: .8, ar: 52, round: .5, path: u => f * (1 + .35 * u) }); return hiss(o, sr, 0, .05, 1, 160, 700, R); },
          tick: (sr, R) => { const o = pad(sr, .12); return crunch(o, sr, 0, .1, 1.3, 60, 90, R); },
          snap: (sr, R) => { const o = pad(sr, .24); hiss(o, sr, 0, .17, 1.8, 220, 1100, R, { in: .006 }); return tone(o, sr, 0, 150 + R() * 40, 80, .03, .7); },
          land: (sr, R) => { const o = pad(sr, .2); hiss(o, sr, 0, .13, 1.6, 180, 800, R, { in: .004 }); return tone(o, sr, 0, 120, 70, .02, .5); }, // 풀썩
          squish: (sr, R) => { const o = pad(sr, .42), b = 390 + R() * 70; hiss(o, sr, 0, .38, .5, 700, 2200, R, { flat: 1, in: .02 }); tone(o, sr, .02, b, b, .1, 1, { len: .36, saw: .1, round: .8, vib: .012, vr: 7, path: u => b * (1 + .3 * sin(PI * min(1, u * 1.3)) - .08 * u) }); return mouth(o, sr, [[420, 560, 4, 1.7], [860, 980, 6, .7], [2500, 2500, 8, .25]]); } }; }, // 호오
      special: { name: '눈싸움 다다다', kind: 'rain' }, finish: '봄이다!',
      scenes: [S('#3370bf', '#23579b', '#ffffff', '#0d2a52', '#dfecff', -.7, 'dots'), S('#6d55bd', '#543ea0', '#ffffff', '#25164f', '#ebe5ff', .7, 'none'), S('#f2b8c6', '#df8aa0', '#4c1022', '#24476e', '#e3f0ff', -.4, 'cloud')] },

    { id: 'egg', big: ['달걀'], name: '달걀', group: '사물', feel: '톡 치면 파사삭', word: ['톡!', '파사삭!'], rare: 1, radius: eggy, soften: 0, fit: 1.12, mid: .02, turn: .7, foot: .8,
      cells: 560, jitter: 1.3, stretch: [1, 1, 1], seg: 2, jag: .3, thick: .02, crumb: .9, crumbSize: .018, pop: .65, wobble: 1.2, squish: 1.2, charm: nest,
      crack: { runs: [5, 8], reach: [.3, .9], crush: .2, shatter: .5, speed: 10, inertia: .9, wander: 1.1, vertical: 0, memory: .5, branch: .3, pass: .6, width: .0048 },
      loosen: { reach: .56, area: .22, share: .24, need: .3 }, fx: { shape: 'petal', c: ['#f3cfa4', '#ffffff', '#ffc02e'], size: .7, g: .8 },
      look: { wax: '#e9ad78', cut: '#fff6ea', jelly: '#fffaf0', glow: '#ffe2a0', rough: .42, metal: 0, bump: .006, freq: 22 }, face: [0, .02, .32],
      paint: `base = mix(base, base * vec3(1.08, 1.12, 1.16), .6 * smoothstep(.2, 1., r.y)); vec3 c = floor(r * 9.), f = fract(r * 9.) - .5; float h = hash(c); f += (vec3(hash(c + 1.), hash(c + 2.), hash(c + 3.)) - .5) * .6; base = mix(base, base * vec3(.62, .5, .42), .75 * step(.62, h) * (1. - smoothstep(.06, .12 + .12 * fract(h * 9.), length(f)))); vec3 e = floor(r * 23.), w = fract(r * 23.) - .5; base = mix(base, base * vec3(.7, .58, .5), .6 * step(.72, hash(e)) * (1. - smoothstep(.12, .3, length(w))));`,
      flesh: `float d = r.z > .0 ? length((r.xy - vec2(0., -.01)) * vec2(1., 1.06) + .03 * vec2(sin(r.y * 6.), sin(r.x * 5. + 1.))) : 9.; vec3 y = mix(vec3(1., .72, .1), vec3(1., .5, .03), smoothstep(.2, .5, d)); b = mix(b, vec3(1., .88, .55), .8 * (1. - smoothstep(.5, .72, d))); b = mix(b, y, 1. - smoothstep(.5 - px, .5 + px, d)); b = mix(b, vec3(1., .95, .7), .9 * (1. - smoothstep(-px, px, seg(r.xy, vec2(-.3, .27), vec2(-.2, .36)) - .03)));`,
      voice: ({ pad, tone, hiss, wood }) => { // 숟가락으로 톡, 얇은 껍데기가 파사삭
        const crisp = (o, sr, at, n, span, a, R) => { for (let i = 0; i < n; i++) { const t = at + span * pow(R(), 1.4), g = a * (.3 + .7 * R()); hiss(o, sr, t, .003 + R() * .006, g, 3200 + R() * 2600, 9500, R); if (i % 2) tone(o, sr, t, 2300 + R() * 2200, 1900, .0025, g * .7); } return o; };
        return { crack: (sr, R) => { const o = pad(sr, .28); tone(o, sr, 0, 1050 + R() * 200, 820, .009, 1.1); tone(o, sr, 0, 2700, 2300, .004, .6); return crisp(o, sr, .022, 22, .2, .95, R); },
          tick: (sr, R) => crisp(pad(sr, .1), sr, 0, 6, .06, 1, R),
          snap: (sr, R) => { const o = pad(sr, .16); tone(o, sr, 0, 1700 + R() * 500, 1200, .005, .9); return crisp(o, sr, .004, 9, .09, .9, R); },
          land: (sr, R) => { const o = pad(sr, .14), f = 2100 + R() * 700; [0, .038, .062].forEach((t, i) => tone(o, sr, t, f, f * .9, .004, pow(.6, i))); return hiss(o, sr, 0, .008, .4, 3000, 8000, R); },
          squish: (sr, R) => { const o = pad(sr, .32), f = 170 + R() * 40; tone(o, sr, 0, f, f, .1, 1, { len: .15, round: .5, path: u => f * (1 + 2.3 * u * u) }); tone(o, sr, .13, f * 2.2, f, .028, .8); return hiss(o, sr, 0, .2, .9, 240, 1100, R, { flat: 1, rip: [26, 40] }); } }; }, // 뽈록, 찰랑
      special: { name: '홀라당 까기', kind: 'peel' }, finish: '반숙이다!',
      scenes: [S('#8fd0f0', '#56aeda', '#06324a', '#0a3b56', '#dcf1fc', -.7, 'cloud'), S('#4d9a5b', '#327a41', '#031f0a', '#0d3a1a', '#dff5e0', .7, 'stripe'), S('#6a57c2', '#503ea6', '#ffffff', '#251651', '#ebe6ff', -.4, 'none')] },

    { id: 'robot', big: ['로봇'], name: '로봇', group: '사물', feel: '덜컹덜컹 나사가 풀려', word: ['덜컹!', '띠용!'], rare: 2, radius: robot, inner: d => robot(d) * .97, soften: 0, fit: 1.26, mid: -.04, turn: .5, foot: .55,
      cells: 227, sites: BOLT, jitter: .06, still: 1, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .075, crumb: .3, crumbSize: .036, pop: 1.3, wobble: 1.6, squish: .9, charm: gears,
      crack: { runs: [2, 4], reach: [.8, 2], crush: .18, shatter: .62, speed: 11, inertia: 2.8, wander: .15, vertical: -.3, memory: .96, branch: .26, pass: .92, width: .011 },
      loosen: { reach: .66, area: .3, share: .22, need: .34 }, fx: { shape: 'coin', c: ['#cfd6e2', '#ffd23c', '#8f9ab0'], size: .75, g: 1.2 },
      look: { wax: '#ff8f2b', wax2: '#1a2036', cut: '#8d96aa', jelly: '#c9f25c', glow: '#f1ffb0', rough: .26, metal: .18, bump: .004, freq: 4, shiny: .35 }, face: [0, .1, .32],
      paint: `vec3 A = abs(r); if (r.z > .5) { vec2 q = abs(r.xy - vec2(0., .1)) / vec2(.7, .44); float s = pow(pow(q.x, 5.) + pow(q.y, 5.), .2), i = 1. - smoothstep(1. - px * 2., 1., s); vec3 k = uWax2 * (.8 + .35 * step(.5, fract(r.y * 26.))) + .1 * (1. - smoothstep(.0, .05, abs(fract((r.x + r.y) * .9 + .32) - .5) - .07)); k = mix(k, vec3(.25, .95, .5), (1. - smoothstep(-px, px, seg(r.xy, vec2(-.05, .1), vec2(.05, .1)) - .014))); base = mix(base, k, i); rough = mix(rough, .06, i); metal *= 1. - i; }
        float z = step(.5, A.z), R = length(vec2(A.x - .8 - .1 * r.y, A.y - .6)); base = mix(base, vec3(.8, .84, .9), z * (1. - smoothstep(.055 - px, .055 + px, R))); base = mix(base, vec3(.12, .14, .22), z * max(1. - smoothstep(.0, px * 1.5, abs(R - .06) - .006), step(R, .042) * (1. - smoothstep(.006, .006 + px, abs(A.x - .8 - .1 * r.y + A.y - .6) * .7))));
        base = mix(base, base * .22, step(.5, r.z) * step(A.x, .36) * step(abs(r.y + .53), .07) * smoothstep(.1, .3, cos(r.x * 48.)));
        base = mix(base, base * .3, step(r.z, -.5) * step(A.x, .45) * step(A.y, .26) * smoothstep(.0, .2, sin(r.y * 48.)));`,
      flesh: `vec2 q = vec2(r.x + r.z * .6, r.y) * 6.; vec2 c = floor(q), f = fract(q) - .5; float h = hash(vec3(c, 1.)), v = hash(vec3(c, 6.)); float d = h < .4 ? abs(f.y) : h < .75 ? abs(f.x) : min(max(abs(f.x), f.y), max(abs(f.y), f.x)); vec3 k = vec3(.05, .5, .3); b = mix(b, k, .75 * calm * (1. - smoothstep(.04, .075, d))); float R = length(f); b = mix(b, k, .9 * calm * step(.62, v) * (1. - smoothstep(.17, .2, R))); b = mix(b, vec3(1., .98, .6), calm * step(.62, v) * (1. - smoothstep(.07, .1, R)));`,
      voice: ({ pad, tone, hiss, metal, PENTA }) => { // 묵직한 쇠통이 덜컹, 나사가 달그락, 속은 삐뽀
        const clank = (o, sr, at, f, a, R) => { for (const [r, g, d] of [[1, 1, .044], [1.62, .7, .032], [2.83, .6, .022], [4.4, .4, .016]]) tone(o, sr, at, f * r * (1.04 + R() * .02), f * r, d, a * g, { saw: .12 }); return hiss(o, sr, at, .012, a, 500, 3200, R); };
        return { crack: (sr, R) => { const o = pad(sr, .48), g = .095 + R() * .02; clank(o, sr, 0, 150 + R() * 30, 1, R); clank(o, sr, g, 190 + R() * 40, .75, R); for (let i = 0; i < 5; i++) tone(o, sr, g + .02 + R() * .16, 2300 + R() * 1300, 2100, .009, .32); return o; },
          tick: (sr, R) => { const o = pad(sr, .11), f = 340 + R() * 90; return tone(o, sr, 0, f, f, .1, 1, { len: .095, saw: .9, round: .3, am: .9, ar: 62, path: u => f * (1 + .5 * u) }); }, // 태엽
          snap: (sr, R) => { const o = pad(sr, .4), f = 230 + R() * 50; clank(o, sr, 0, 300 + R() * 80, .8, R); return tone(o, sr, .02, f, f, .09, .9, { len: .34, saw: .35, round: .25, vib: .24, vr: 24, path: u => f * (1.9 - .8 * u) }); }, // 띠용
          land: (sr, R) => { const o = pad(sr, .4); clank(o, sr, 0, 240 + R() * 60, .9, R); clank(o, sr, .09, 260 + R() * 60, .5, R); return tone(o, sr, .15, 1700 + R() * 500, 1650, .02, .35); },
          squish: (sr, R, i) => { const o = pad(sr, .34); [[4, 7], [7, 5], [2, 6]][i % 3].forEach((n, k) => { const f = PENTA[n]; tone(o, sr, k * .13, f, f, .1, .8, { len: .115, saw: .95, round: .2 }); tone(o, sr, k * .13, f / 2, f / 2, .1, .35, { len: .115, saw: .95, round: .2 }); }); return o; } }; },
      special: { name: '고철 박치기', kind: 'slam' }, finish: '부팅 완료!',
      scenes: [S('#8ec9f2', '#5aa5da', '#062c49', '#141a30', '#e2eeff', -.7, 'check'), S('#3c3f78', '#292b5a', '#ffffff', '#14163a', '#e4e6ff', .7, 'none'), S('#a8dcb0', '#74bd80', '#0a3414', '#1a2036', '#e4f7e6', -.4, 'coins')] }
  ];
});
