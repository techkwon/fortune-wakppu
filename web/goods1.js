/* 포춘 왁뿌: 행운 물건 볼 묶음. 홍등, 부채, 금덩이, 손짓 고양이, 요술 망치, 행운 매듭. 볼마다 모양, 깨지는 방식, 무늬, 소리를 한 칸에 둔다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, atan2, floor } = Math;
  const { TAU, ease, mix, soft, softMax, nrm, angle, egg, flat, Kit, S } = T;
  const GOLD = '#ffc23a', RED = '#d42a2e';

  /* ---------- 여럿이 쓰는 것: 술, 납작한 동그라미 ---------- */
  const tassel = (k, [x, y, z], long, wide, col, cap = GOLD) => { // 금 구슬 아래로 실 다발. y는 구슬 자리
    k.ball([x, y, z], [wide * .78, wide * .7, wide * .78], cap, 8);
    return k.grid(7, 36, (t, u) => { const a = u * TAU, w = wide * (t > .99 ? .02 : .62 + .5 * ease(0, .5, t) - .1 * ease(.6, 1, t)) * (1 + .13 * cos(a * 9) * ease(.05, .4, t)), v = y - wide * .35 - long * min(1, t / .86); return [[x + w * sin(a), v, z + w * cos(a)], [sin(a), t > .9 ? -1.4 : .12, cos(a)]]; }, col);
  };
  const disc = (k, c, r, thick, col, m = 30) => { // 앞을 보는 도톰한 금화. 테만 있고 무늬는 없다
    const p = [[.001, -.5], [.95, -.5], [1, -.2], [1, .2], [.95, .5], [.8, .5], [.76, .22], [.001, .22]], n = p.length - 1;
    return k.grid(n, m, (i, u) => { const j = Math.round(i * n), a = u * TAU, A = p[max(0, j - 1)], B = p[min(n, j + 1)], e = [(B[0] - A[0]) * r, (B[1] - A[1]) * thick]; return [[c[0] + p[j][0] * r * sin(a), c[1] + p[j][0] * r * cos(a), c[2] + p[j][1] * thick], [e[1] * sin(a), e[1] * cos(a), -e[0]]]; }, col);
  };

  /* ---------- 홍등: 세로 골 열둘 ---------- */
  const paper = (d, phi, lon, k = .06) => { const s = hypot(d[0], d[2]), l = atan2(d[0], d[2]), r = egg(d, [0, 0, 0], [1.14, .9, 1.14]) * (1 - k * ease(.2, .6, s) * (1 - pow(abs(cos(l * 6)), .7))), y = abs(d[1]); return y > .3 ? soft(r, .8 / y, .08) : r; };
  const STRIP = (() => { const o = []; for (let i = 0; i < 24; i++) for (let j = 0; j < 12; j++) { const a = (i + .5) / 24 * TAU, p = .56 + (j + .5 + .3 * sin(i * 2.7 + j * 1.9)) / 12 * (PI - 1.12); o.push([sin(p) * sin(a), cos(p), sin(p) * cos(a)]); } for (const y of [1, -1]) { o.push([0, y, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; o.push([sin(.34) * sin(a), y * cos(.34), sin(.34) * cos(a)]); } } return o; })();
  const hanger = () => { const k = new Kit();
    for (const s of [1, -1]) k.spin([[.4, .7], [.53, .72], [.55, .77], [.52, .83], [.4, .85], [.38, .9], [.34, .92], [.001, .92]].map(([r, y]) => [r, y * s]), GOLD, 34);
    k.tube(t => [.16 * sin(t * TAU), 1.07 + .17 * cos(t * TAU), 0], .034, 24, GOLD, 7); k.tube(t => [0, -.9 - .14 * t, 0], .035, 2, RED, 6); tassel(k, [0, -1.07, 0], .5, .135, RED); return k.o; };

  /* ---------- 부채: 아래 못에서 퍼지는 부채꼴, 주름 여덟 ---------- */
  const FY = -.68, FL = 1.44, FA = 1.06, FT = .56, FN = 8, FP = 2.5;
  const fanEdge = (u, v) => { const b = v * FY, arc = b + sqrt(b * b + FL * FL - FY * FY), n = cos(FA) * abs(u) - sin(FA) * v; return n > .01 ? soft(arc, -sin(FA) * FY / n, .1) : arc; };
  const fan = (d, phi, lon, fold = .13) => { const q = hypot(d[0], d[1]), u = q > 1e-5 ? d[0] / q : 0, v = q > 1e-5 ? d[1] / q : 1, s = fanEdge(u, v), r = pow(pow(q / s, FP) + pow(abs(d[2]) / FT, FP), -1 / FP);
    const x = d[0] * r, y = d[1] * r - FY, R = hypot(x, y), f = (atan2(x, y) / FA + 1) / 2 * FN, w = abs(f - floor(f) - .5) * 2; return r * (1 + fold * (w - .6) * ease(.3, .85, R)); };
  const SLAT = (() => { const o = [], put = (R, a, side) => { const x = R * sin(a), y = FY + R * cos(a), t = hypot(x, y), s = fanEdge(x / (t || 1), y / (t || 1)), z = side ? FT * pow(max(0, 1 - pow(min(1, t / s), FP)), 1 / FP) : 0; o.push(nrm([x, y, z * side + 1e-4])); };
    for (const z of [1, -1]) { for (let i = 0; i < 16; i++) for (const R of [.66, .92, 1.15, 1.34]) put(R + .05 * sin(i * 2.4 + R * 9), ((i + .5) / 16 * 2 - 1) * FA, z); for (let i = 0; i < 6; i++) put(.42, ((i + .5) / 6 * 2 - 1) * FA * .92, z); for (const i of [-1, 0, 1]) put(.22, i * .6, z); }
    for (let i = 0; i < 16; i++) put(FL, ((i + .5) / 16 * 2 - 1) * FA * .96, 0); for (const s of [-1, 1]) for (const R of [.3, .55, .8, 1.05, 1.28]) put(R, s * FA, 0); return o; })();
  const guard = () => { const k = new Kit(), wood = '#8a4b22'; // 양쪽 겉대, 못, 끈과 술
    for (const s of [-1, 1]) k.tube(t => { const R = -.1 + 1.55 * t; return [s * R * sin(FA + .02), FY + R * cos(FA + .02), 0]; }, t => .085 + .03 * t - (t > .97 ? .05 : 0), 10, wood, 10);
    k.ball([0, FY - .02, 0], [.13, .13, .17], GOLD, 10); k.tube(t => [.13 * sin(t * PI) + .06 * t, FY - .12 - .3 * t, .04 * sin(t * 6)], .026, 9, '#1f8f86', 6); tassel(k, [.06, FY - .46, 0], .4, .115, '#1f9f92'); return k.o; };

  /* ---------- 금덩이: 배 모양 옛 금 ---------- */
  const INW = 1.2, rimY = x => .37 + .4 * (x / INW) ** 2;
  const ingot = d => { const f = t => { const x = d[0] * t, y = d[1] * t, z = d[2] * t, g = .6 + .4 * pow(ease(-.62, .75, y), .8), hull = (hypot(x / (INW * g), z / (.76 * g)) - 1) * .75; return soft(softMax(softMax(hull, y - rimY(x), .07), -.46 - y, .1), (hypot(x / .58, (y - .3) / .56, z / .54) - 1) * .5, .05); };
    let a = .25, b = .25; while (b < 1.9 && f(b) < 0) { a = b; b += .04; } for (let i = 0; i < 11; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return a; };
  const BRIM = (() => { // 테두리 모서리 양옆에 짝을 지어 놓아 금 모서리가 매끈하다
    const o = [], far = (p, k) => o.every(q => angle(p, q) > k); for (let i = 0; i < 26; i++) { const b = (i + .5) / 26 * TAU, x = INW * .97 * sin(b), z = .72 * cos(b), y = rimY(x); o.push(nrm([x, y - .13, z]), nrm([x * .86, y - .02, z * .84])); }
    for (let i = 0; i < 18; i++) { const b = (i + .5) / 18 * TAU, x = .72 * sin(b), z = .46 * cos(b); o.push(nrm([x * 1.04, -.36, z * 1.04]), nrm([x * .8, -.46, z * .8])); } for (const p of T.fib(900)) if (far(p, .24)) o.push(p); return o; })();
  const cushion = () => { const k = new Kit(), c = '#b8263c'; // 비단 방석
    k.grid(12, 34, (i, u) => { const a = i * PI, b = u * TAU, p = 3.4, x = sin(b), z = cos(b), q = pow(pow(abs(x), p) + pow(abs(z), p), -1 / p), h = cos(a), w = pow(sin(a), .7); return [[x * q * w * 1.0, -.58 + .17 * h * (1 - .25 * w), z * q * w * .74], [x * sin(a), h * 1.6 + 1e-4, z * sin(a)]]; }, c);
    k.tube(t => { const b = t * TAU, p = 3.4, x = sin(b), z = cos(b), q = pow(pow(abs(x), p) + pow(abs(z), p), -1 / p); return [x * q * 1.0, -.58, z * q * .74]; }, .04, 44, GOLD, 7);
    for (const x of [-1, 1]) for (const z of [-1, 1]) { k.ball([x * .86, -.6, z * .64], .085, GOLD, 7); k.tube(t => [x * (.88 + .2 * t), -.6 - .1 * t * t, z * (.66 + .14 * t)], t => .045 + .035 * t - (t > .95 ? .06 : 0), 5, c, 7); } return k.o; };

  /* ---------- 손짓 고양이: 한 발을 든 앉은 고양이 ---------- */
  const PEAK = [-1, 1].map(s => nrm([s * .5, .98, .02]));
  const beckon = (d, phi, lon, k = 1) => { let r = softMax(egg(d, [0, -.48, 0], [.76, .64, .7]), egg(d, [0, .33, .03], [.82, .57, .66]), .05);
    for (const e of PEAK) { const a = angle(d, e), f = max(0, 1 - a / .3); r += .36 * k * pow(f, .9) - (d[2] > 0 ? .1 * exp(-pow(angle(d, nrm([e[0], e[1] - .04, .22])) / .1, 2)) : 0); }
    for (const s of [-1, 1]) r = softMax(r, egg(d, [s * .36, -.86, .4 * k], [.25 * k, .2 * k, .36 * k]), .04); return flat(r, d, 1.03, .06); };
  const charms = () => { const k = new Kit(), fur = '#fffaf2', pink = '#ff9fb0';
    const arm = t => { const a = t * 2.05; return [-.56 - .44 * sin(min(PI / 2, a)) - .02 * t, -.36 + .98 * pow(t, 1.15), .16 + .1 * t + .1 * t * t]; }; k.tube(arm, t => .2 - .05 * t, 13, fur, 11); // 든 앞발
    k.ball([-.985, .68, .36], [.2, .19, .22], fur, 12); for (const [x, y] of [[-.1, .1], [0, .13], [.1, .1]]) k.ball([-.985 + x, .64 + y * .75, .545], [.042, .042, .03], pink, 6); k.ball([-.985, .635, .565], [.085, .06, .035], pink, 7);
    k.tube(t => [.665 * sin(t * TAU), -.1, .015 + .61 * cos(t * TAU)], .062, 40, RED, 8); k.ball([0, -.21, .69], .125, GOLD, 12); k.tube(t => [.128 * cos(t * PI), -.215, .69 + .128 * sin(t * PI)], .014, 12, '#8a5a10', 5); k.ball([0, -.27, .8], .03, '#8a5a10', 5); // 목줄과 방울
    disc(k, [.19, -.6, .8], .29, .11, GOLD, 24); k.tube(t => [.68 - .14 * t, -.34 - .14 * t, .4 + .4 * t], t => .16 - .02 * t, 7, fur, 10); k.ball([.53, -.5, .85], [.15, .12, .12], fur, 8); // 금화를 안은 앞발
const tail = t => [.3 + .74 * sin(t * 2.1), -.84 + .1 * t + .56 * t * t, -.3 - .32 * sin(min(1, t * 2.4) * PI / 2) + .26 * t]; k.tube(tail, t => .125 - .03 * t, 13, '#e79a4c', 8); k.ball(tail(1), .1, '#e79a4c', 7); return k.o; };

  /* ---------- 요술 망치: 살짝 기운 통나무 머리 ---------- */
  const MA = .3, CA = cos(MA), SA = sin(MA), swing = (x, y, z) => [x * CA - y * SA, x * SA + y * CA, z];
  const barrel = d => { const x = d[0] * CA + d[1] * SA, y = -d[0] * SA + d[1] * CA, r = pow(pow(hypot(y, d[2]) / .72, 8) + pow(abs(x) / .98, 8), -1 / 8); return r * (1 - .05 * pow(abs(x) * r / .98, 2)); };
  const PLANK = (() => { const o = []; for (let i = 0; i < 27; i++) for (let j = 0; j < 4; j++) { const a = (i + .5) / 27 * TAU, x = ((j + .5 + .05 * sin(i * 1.3 + j * 2)) / 4 * 2 - 1) * .94; o.push(nrm(swing(x, .71 * sin(a), .71 * cos(a)))); } for (const s of [-1, 1]) { o.push(nrm(swing(s, 0, 0))); for (let i = 0; i < 6; i++) o.push(nrm(swing(s * .98, .3 * sin(i / 6 * TAU), .3 * cos(i / 6 * TAU)))); for (let i = 0; i < 14; i++) o.push(nrm(swing(s * .98, .56 * sin((i + .5) / 14 * TAU), .56 * cos((i + .5) / 14 * TAU)))); } return o; })();
  const grip = () => { const k = new Kit(), wood = '#8c3b22';
    for (const s of [-1, 1]) k.tube(t => swing(s * .8, .705 * cos(t * TAU), .705 * sin(t * TAU)), .068, 44, GOLD, 8); // 금테
    k.tube(t => swing(0, -.62 - .92 * t, 0), t => .135 + .025 * t, 7, wood, 12); for (const [y, r] of [[-.72, .185], [-1.54, .19]]) k.spin([[.001, -.055], [r * .8, -.055], [r, -.02], [r, .02], [r * .8, .055], [.001, .055]], GOLD, 20, swing(0, y, 0), MA);
    k.tube(t => swing(-.02 - .3 * sin(t * PI * .5), -.8 - .02 * t, .13 + .08 * sin(t * PI)), .03, 8, RED, 6); const p = swing(-.32, -.84, .13); k.tube(t => [p[0], p[1] - .12 * t, p[2]], .03, 2, RED, 6); tassel(k, [p[0], p[1] - .16, p[2]], .34, .105, RED); return k.o; };

  /* ---------- 행운 매듭: 끈을 엮은 마름모 ---------- */
  const KW = .212, KD = 1.03, KT = .5, KP = 2.3, H2 = sqrt(.5);
  const rhomb = (d, phi, lon, h = .1) => { const q = pow(pow(abs(d[0]), 1.13) + pow(abs(d[1]), 1.13), 1 / 1.13) / KD, r = pow(pow(q, KP) + pow(abs(d[2]) / KT, KP), -1 / KP); if (!h) return r;
    const u = (d[0] + d[1]) * r * H2 / KW, v = (d[0] - d[1]) * r * H2 / KW, i = Math.round(u), j = Math.round(v), a = u - i, b = v - j, over = (i + j) % 2 ? a : b, along = (i + j) % 2 ? b : a; return r * (1 + h * (sqrt(max(0, 1 - 3.4 * over * over)) * (.72 + .28 * cos(along * PI)) - .55)); };
  const LOOP = (() => { const o = [], put = (u, v, side) => { const x = (u + v) * KW * H2, y = (u - v) * KW * H2, q = pow(pow(abs(x), 1.13) + pow(abs(y), 1.13), 1 / 1.13) / KD, z = q < 1 ? KT * pow(1 - pow(q, KP), 1 / KP) : 0; o.push(nrm([x, y, z * side + 1e-4])); };
    for (const s of [1, -1]) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (!(abs(i) === 3 && abs(j) === 3)) { if (s > 0) put(i, j, s); else for (const k of [-.25, .25]) (i + j) % 2 ? put(i, j + k, s) : put(i + k, j, s); } for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { put(s * 3.75, i, 0); put(i, s * 3.75, 0); } for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const z of [.2, -.2]) o.push(nrm([x, y, z])); return o; })();
  const ears = () => { const k = new Kit(), c = '#e0252f'; // 위 고리, 양옆 귀, 옥구슬, 술 둘
    k.tube(t => [.17 * sin(t * TAU), 1.2 + .23 * cos(t * TAU), 0], .05, 28, c, 8); k.ball([0, 1.0, 0], [.13, .1, .13], GOLD, 9);
    for (const s of [-1, 1]) { for (const [r, z] of [[.17, .07], [.17, -.07]]) k.tube(t => [s * (1.1 + r * .95 * cos(t * TAU)), r * sin(t * TAU) + z * .9, z], .05, 16, c, 7); k.tube(t => [s * .11 * t, -1.2 - .1 * t, 0], .035, 3, c, 6); tassel(k, [s * .125, -1.36, 0], .36, .105, c); }
    k.ball([0, -1.1, 0], [.13, .12, .13], '#43c59e', 11); return k.o; };

  return [
    { id: 'lantern', big: ['홍등'], name: '홍등', group: '행운', feel: '종이가 골 따라 바스락', word: ['바스락!', '파스스!'], rare: 1, radius: paper, inner: d => paper(d, 0, 0, 0) * .955, soften: 0, fit: 1.2, mid: -.16, turn: .6, foot: .34,
      cells: STRIP.length, sites: () => STRIP, jitter: .22, still: 1, stretch: [1, 1, 1], seg: 4, jag: .42, thick: .026, crumb: .45, crumbSize: .022, pop: .62, wobble: 1.35, squish: 1.2, charm: hanger,
      crack: { runs: [3, 6], reach: [.9, 2], crush: .19, shatter: .5, speed: 7.5, inertia: 1, wander: .55, vertical: 1.5, memory: .55, branch: .24, pass: .55, width: .0062 },
      loosen: { reach: .64, area: .3, share: .22, need: .17 }, fx: { shape: 'petal', c: ['#ff6a3c', '#ffd77a', '#fff1c8'], size: 1.05, g: .35 },
      look: { wax: '#ee2c1c', wax2: '#ffc23a', cut: '#ffd59a', jelly: '#ffb547', glow: '#ff7a3a', rough: .42, metal: 0, bump: .012, freq: 13, shiny: .4 }, face: [0, -.02, .33],
      paint: `float s = abs(cos(a * 6.)), y = abs(r.y), v = length(r.xz); base = mix(base * vec3(.5, .2, .4), base, smoothstep(.0, .55, s)); base += vec3(.34, .09, .0) * exp(-r.y * r.y * 7.) * s; base *= .95 + .05 * sin(r.y * 150. + 4. * sin(a * 24.)); float g = max(1. - smoothstep(.01, .01 + px, s / 6. * v), smoothstep(-px, px, y - .6 - .07 * s)); g = max(g, 1. - smoothstep(.007, .007 + px, abs(y - .53 - .07 * s))); base = mix(base, uWax2, g); metal = mix(metal, .5, g); rough = mix(rough, .28, g);`,
      flesh: `float t = abs(fract(a * 1.59 + .14 * sin(r.y * 7.)) - .5) * 2., u = 1. - t, e = r.y + .8 - 1.45 * pow(u, 1.2), k2 = r.y + .86 - 1.05 * pow(u, 1.9), m = length(r.xy) * step(.0, r.z) + step(r.z, .0); b = mix(vec3(1., .7, .2), vec3(1., .3, .07), smoothstep(.15, 1., m)); b = mix(b, vec3(1., .22, .05), .8 * calm * (1. - smoothstep(-.02, .03, e))); b = mix(b, vec3(1., .8, .2), calm * (1. - smoothstep(-.02, .03, k2)));`,
      voice: ({ pad, tone, hiss }) => { // 마른 종이가 구겨지고, 속대가 톡
        const crumple = (o, sr, at, n, span, a, R) => { for (let i = 0; i < n; i++) { const t = at + span * R(), lo = 900 + R() * 2600; hiss(o, sr, t, .004 + R() * R() * .03, a * (.25 + .75 * R() * R()), lo, lo * 2.4, R, { in: .0015 }); } return o; };
        return { crack: (sr, R) => { const o = pad(sr, .34); hiss(o, sr, 0, .12, 1.2, 1300, 5200, R, { rip: [260, 420 + R() * 120], flat: 1, sweep: 1.35, in: .004 }); crumple(o, sr, .02, 22, .27, 1.5, R); return tone(o, sr, .004, 1180 + R() * 160, 1040, .007, .5); },
          tick: (sr, R) => crumple(pad(sr, .1), sr, 0, 7, .07, 1, R),
          snap: (sr, R) => { const o = pad(sr, .24); hiss(o, sr, 0, .07, 1.2, 1000, 3600, R, { rip: [330, 520], flat: 1, sweep: 1.8 }); crumple(o, sr, .05, 9, .12, 1, R); tone(o, sr, .062, 760 + R() * 120, 700, .012, .9); return tone(o, sr, .062, 1960, 1900, .005, .4); },
          land: (sr, R) => { const o = pad(sr, .22); for (const [t, g] of [[0, 1], [.06, .7], [.11, .4]]) hiss(o, sr, t, .05, g, 700, 2600, R, { in: .012, flat: 1 }); return o; }, // 나풀나풀
          squish: (sr, R) => { const o = pad(sr, .46), f = 294 + R() * 40; hiss(o, sr, 0, .4, 2.4, 110, 620, R, { flat: 1, in: .05, sweep: 1.7 }); for (const [r, g] of [[1, .55], [1.5, .3], [2, .2]]) tone(o, sr, .03, f * r, f * r, .1, g, { len: .4, round: .9, am: .55, ar: 13 + R() * 3, path: u => f * r * (.86 + .14 * min(1, u * 4)) }); return o; } }; }, // 호로롱 흔들리는 불
      special: { name: '등불 한 바퀴', kind: 'spin' }, finish: '환해졌다!',
      scenes: [S('#17425f', '#0c2f47', '#ffffff', '#5a120c', '#ffeadd', -.7, 'cloud'), S('#ffd778', '#f0b840', '#4a2600', '#7a1810', '#ffeddf', .7, 'none'), S('#62a98a', '#458c6d', '#021a10', '#5a1610', '#ffeade', -.4, 'wave')] },

    { id: 'fan', big: ['부채'], name: '부채', group: '행운', feel: '주름 따라 촤르륵', word: ['촤르륵!', '착!'], rare: 1, radius: fan, inner: d => fan(d, 0, 0, 0) * .97, soften: 0, fit: 1.32, mid: -.28, turn: .5, foot: .36,
      cells: SLAT.length, sites: () => SLAT, jitter: 0, still: 1, stretch: [1, 1, 1], seg: 2, jag: .05, thick: .062, crumb: .4, crumbSize: .028, pop: 1.05, wobble: 1.2, squish: 1.1, charm: guard,
      crack: { runs: [3, 5], reach: [.8, 1.9], crush: .16, shatter: .4, speed: 15, inertia: 1.5, wander: .3, vertical: 1.1, memory: .7, branch: .12, pass: .85, width: .008 },
      loosen: { reach: .66, area: .3, share: .2, need: .53 }, fx: { shape: 'streak', c: ['#ffffff', '#bff0e2', '#7fd8c8'], size: 1.1, g: .1 },
      look: { wax: '#fbf1d6', wax2: '#c98a45', cut: '#fff8e6', jelly: '#7fdcae', glow: '#d8ffe4', rough: .46, metal: 0, bump: .008, freq: 16, shiny: .15 }, face: [0, .1, .32],
      paint: `vec2 p = vec2(r.x, r.y + .68); float R = length(p), t = (atan(p.x, p.y) / 1.06 + 1.) * 4., f = fract(t), k2 = abs(f - .5), e = min(k2, .5 - k2) / 4. * 1.06 * R; vec2 q = r.xy;
        float m1 = q.y - .3 - .16 * sin(q.x * 3.4 + 1.) - .05 * sin(q.x * 8.), m2 = q.y - .08 - .19 * sin(q.x * 2.9 + 4.2) - .04 * sin(q.x * 9. + 1.), m3 = q.y + .1 - .12 * sin(q.x * 3.7 + 2.4); base = mix(base, vec3(.36, .72, .66), (1. - smoothstep(-px, px, m1)) * smoothstep(-.5, .1, m1)); base = mix(base, mix(vec3(.62, .85, .76), vec3(.05, .42, .45), smoothstep(-.42, .0, m2)), 1. - smoothstep(-px, px, m2)); base = mix(base, mix(vec3(.3, .62, .55), vec3(.01, .2, .28), smoothstep(-.4, .0, m3)), 1. - smoothstep(-px, px, m3));
        base = mix(base, vec3(.95, .6, .12), smoothstep(-px, px, R - 1.34)); float w = 1. - smoothstep(.6 - px, .6 + px, R); base = mix(base, uWax2 * (.9 + .1 * sin(R * 90. + t * 9.)), w); base = mix(base, vec3(.95, .6, .12), 1. - smoothstep(.012, .012 + px, abs(R - .61))); base *= .8 + .22 * step(.5, f); base *= 1. - (.3 + .4 * w) * (1. - smoothstep(.004, .012 + px, e));`,
      flesh: `vec2 p = vec2(r.x, r.y + .68); float t = (atan(p.x, p.y) / 1.06 + 1.) * 4., f = abs(fract(t) - .5) * 2.; b = mix(b, vec3(.9, 1., .86), (.25 + .6 * calm) * smoothstep(.42, .58, f)); b = mix(b, vec3(.2, .68, .56), .55 * smoothstep(-.1, -.65, r.y));`,
      voice: ({ pad, tone, hiss }) => { // 대나무 살이 줄줄이 펴지고 끝에 착
        const slat = (o, sr, at, f, a, R) => { tone(o, sr, at, f, f * .94, .005, a); tone(o, sr, at, f * 2.72, f * 2.6, .0022, a * .6); return hiss(o, sr, at, .006, a * .9, 1500, 5200, R); };
        const open = (o, sr, n, g0, g1, f, a, R) => { let t = 0; for (let i = 0; i < n; i++) { const u = i / n; slat(o, sr, t, f * (1 + .7 * u) * (1 + (R() - .5) * .08), a * (.45 + .55 * u), R); t += g0 + (g1 - g0) * u; } return t; };
        const clap = (o, sr, at, a, R) => { hiss(o, sr, at, .05, a * 1.7, 900, 4800, R); return tone(o, sr, at, 520, 380, .014, a * .8); };
        return { crack: (sr, R) => { const o = pad(sr, .32), t = open(o, sr, 14, .021, .008, 780 + R() * 160, .9, R); return clap(o, sr, t + .004, 1.1, R); },
          tick: (sr, R) => { const o = pad(sr, .09); open(o, sr, 3, .018, .014, 1250 + R() * 300, .9, R); return o; },
          snap: (sr, R) => { const o = pad(sr, .2), t = open(o, sr, 5, .013, .008, 1020 + R() * 240, .8, R); return clap(o, sr, t, 1, R); },
          land: (sr, R) => { const o = pad(sr, .24), f = 1320 + R() * 380; [0, .07, .112].forEach((t, i) => { tone(o, sr, t, f * (1 + .05 * i), f, .014, pow(.6, i)); tone(o, sr, t, f * 2.41, f * 2.4, .005, .5 * pow(.6, i)); }); return hiss(o, sr, 0, .006, .5, 2000, 6000, R); }, // 대나무 딸그락
          squish: (sr, R, i) => { const o = pad(sr, .5), f = 520 + R() * 80; for (const [t, g] of [[0, 1], [.22, .75]]) { hiss(o, sr, t, .23, 1.9 * g, 260, 1300, R, { flat: 1, in: .06, sweep: i % 2 ? .6 : 1.9 }); tone(o, sr, t + .02, f, f, .1, .35 * g, { len: .19, round: 1.2, path: u => f * (1 + .22 * sin(PI * u)) }); } return o; } }; }, // 후웅 후웅 부채질
      special: { name: '부채질 쌩쌩', kind: 'cross' }, finish: '아이 시원!',
      scenes: [S('#ff9d7e', '#f07a57', '#431104', '#0c4a4c', '#ddf6f0', -.7, 'none'), S('#3f4fa8', '#2e3c8c', '#ffffff', '#123a52', '#dcf3f2', .7, 'wave'), S('#e6b7e0', '#cf92c8', '#3e0f3c', '#0f4548', '#dff6f1', -.4, 'stripe')] },

    { id: 'ingot', big: ['금덩이'], name: '금덩이', group: '행운', feel: '두꺼운 금이 쩌어엉', word: ['쩌엉!', '쿠궁!'], rare: 2, radius: ingot, soften: 0, fit: 1.26, mid: .06, turn: .6, foot: .95,
      cells: BRIM.length, sites: () => BRIM, jitter: .1, still: 1, stretch: [1, 1, 1], seg: 4, jag: .13, thick: .165, crumb: .7, crumbSize: .04, pop: .72, wobble: .45, squish: .8, charm: cushion,
      crack: { runs: [2, 3], reach: [1.7, 3.4], crush: .13, shatter: .26, speed: 11, inertia: 1.8, wander: .45, vertical: .2, memory: .78, branch: .1, pass: .85, width: .0155 },
      loosen: { reach: .68, area: .36, share: .24, need: 1.4 }, fx: { shape: 'coin', c: ['#ffd23c', '#fff0a8', '#ff9f1c'], size: 1.35, g: 1.4 },
      look: { wax: '#ffc022', wax2: '#8a4a00', cut: '#fff0b0', jelly: '#1f9fc2', glow: '#7fe6ff', rough: .15, metal: .8, bump: .01, freq: 5, shiny: .25 }, face: [0, .06, .33],
      paint: `float t = r.y - .37 - .2778 * r.x * r.x, o = length(vec2(r.x / .58, r.z / .54)); base = mix(base, base * vec3(1., .72, .42), .75 * (1. - smoothstep(.0, .16, abs(o - 1.08))) * step(.22, r.y)); base = mix(base, base * vec3(.95, .62, .3), .6 * (1. - smoothstep(-.5, -.1, r.y))); float l = min(abs(t + .13), abs(t + .19)); l = 1. - smoothstep(.007, .009 + px, l); l *= step(r.y, .5) * step(t, -.05); base = mix(base, uWax2, .75 * l); rough = mix(rough, .3, l);`,
      flesh: `vec3 c = floor(r * 6.2), f = fract(r * 6.2) - .5; float h = hash(c), n = h * 6.28; f.xy += (vec2(hash(c + 3.), hash(c + 7.)) - .5) * .4; vec2 q = vec2(f.x * cos(n) - f.y * sin(n), f.x * sin(n) + f.y * cos(n)); float d = max(abs(q.x) * .8 + abs(q.y) * .5, abs(q.y)) - .1 - .12 * fract(h * 7.); b = mix(b, mix(vec3(1., .66, .05), vec3(1., .93, .5), step(.5, fract(h * 13.))), calm * step(.42, h) * (1. - smoothstep(-.02, .03, d))); b = mix(b, vec3(.03, .3, .55), .5 * smoothstep(-.05, -.5, r.y));`,
      voice: ({ pad, tone, hiss }) => { // 속까지 찬 쇳덩이가 쩌엉 하고 무겁게 운다
        const bar = (o, sr, at, f, d, a, R) => { for (const [r, g, q] of [[1, 1, 1], [1.506, .7, .7], [2.24, .6, .5], [3.41, .42, .3], [5.03, .28, .16]]) tone(o, sr, at, f * r, f * r, d * q, a * g); return tone(o, sr, at, f * (1.008 + R() * .006), f * 1.008, d * .8, a * .5); };
        return { crack: (sr, R) => { const o = pad(sr, .7); tone(o, sr, 0, 120, 56, .06, 1.5); hiss(o, sr, 0, .05, 1.8, 220, 1900, R); bar(o, sr, .003, 176 + R() * 34, .16, .66, R); return hiss(o, sr, .02, .1, .9, 500, 2400, R, { rip: [60, 26] }); },
          tick: (sr, R) => { const o = pad(sr, .15), f = 820 + R() * 260; tone(o, sr, 0, f, f * .97, .018, 1); tone(o, sr, 0, f * 1.51, f * 1.5, .012, .6); return hiss(o, sr, 0, .012, .7, 500, 2600, R); },
          snap: (sr, R) => { const o = pad(sr, .45), f = 300 + R() * 70; tone(o, sr, 0, 150, 78, .04, 1.1); hiss(o, sr, 0, .02, 1.1, 300, 2600, R); return bar(o, sr, 0, f, .095, .6, R); },
          land: (sr, R) => { const o = pad(sr, .5), f = 410 + R() * 90; tone(o, sr, 0, 105, 52, .055, 1.5); hiss(o, sr, 0, .03, .8, 150, 1200, R); bar(o, sr, 0, f, .05, .45, R); return bar(o, sr, .12, f * 1.03, .03, .2, R); }, // 쿵, 덩그렁
          squish: (sr, R) => { const o = pad(sr, .5), f = 150 + R() * 24; tone(o, sr, 0, f, f, .1, 1.1, { len: .24, round: .6, path: u => f * (1.5 - .7 * sin(PI * min(1, u * 1.1))) }); for (let i = 0; i < 4; i++) { const g = 2350 + i * 330 + R() * 200, t = .1 + i * .055 + R() * .012; tone(o, sr, t, g, g, .035, .3); tone(o, sr, t, g * 1.52, g * 1.52, .02, .18); } return o; } }; }, // 꿀렁, 짤랑짤랑
      special: { name: '금이 금 가네', kind: 'split' }, finish: '부자 됐다!',
      scenes: [S('#8c2437', '#701526', '#ffffff', '#4a0d18', '#ffe9c4', -.7, 'none'), S('#2f6f63', '#1e574c', '#ffffff', '#0c332b', '#fff0c8', .7, 'coins'), S('#b9c9f5', '#91a8e6', '#141f52', '#26326e', '#fff0c4', -.4, 'check')] },

    { id: 'luckcat', big: ['손짓','고양이'], name: '손짓 고양이', group: '행운', feel: '도자기처럼 쨍강, 딸랑', word: ['쨍강!', '딸랑!'], rare: 3, radius: beckon, inner: d => beckon(d, 0, 0, .8) * .985, pins: PEAK, soften: 0, fit: 1.28, mid: .12, turn: .7, foot: .72,
      cells: 330, jitter: 1.7, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .044, crumb: 1.2, crumbSize: .028, pop: 1.2, wobble: 1.25, squish: 1.05, charm: charms, asleep: 1,
      crack: { runs: [4, 6], reach: [1, 2.6], crush: .13, shatter: .34, speed: 19, inertia: 2, wander: .4, vertical: 0, memory: .8, branch: .3, pass: .65, width: .0058 },
      loosen: { reach: .6, area: .28, share: .2, need: .46 }, fx: { shape: 'coin', c: ['#ffd23c', '#ffffff', '#ff8f9c'], size: 1.15, g: 1 },
      look: { wax: '#fffaf2', wax2: '#e8943f', cut: '#d9b8a0', jelly: '#ffcb3a', glow: '#fff0a0', rough: .09, metal: 0, bump: .004, freq: 4, shiny: .3 }, face: [0, .32, .3],
      paint: `vec3 n = normalize(r); float z = step(.2, r.z), w = .05 * sin(r.y * 9. + r.x * 5.); base = mix(base, uWax2, 1. - smoothstep(-px, px, length((r - vec3(.56, .86, .1)) * vec3(1., 1., .8)) - .4 - w)); base = mix(base, vec3(.19, .13, .16), 1. - smoothstep(-px, px, length((r - vec3(-.62, .92, -.12)) * vec3(1., 1., .7)) - .34 + w)); base = mix(base, uWax2, 1. - smoothstep(-px, px, length((r - vec3(.72, -.6, -.35))) - .42 - w));
        vec3 e = normalize(vec3(sign(r.x) * .5, .94, .22)); base = mix(base, vec3(1., .5, .56), step(.0, r.z) * (1. - smoothstep(.095, .115, acos(clamp(dot(n, e), -1., 1.)))));
        vec2 q = vec2(abs(r.x), r.y - .32), o = vec2(q.x, q.y + .085); base = mix(base, vec3(1., .55, .52), .55 * z * (1. - smoothstep(.05, .12, length((q - vec2(.33, -.07)) * vec2(1., 1.3))))); vec3 ik = vec3(.12, .05, .04); base = mix(base, vec3(.95, .32, .38), z * (1. - smoothstep(-px, px, max(o.x * .9 - o.y * .75 - .04, o.y - .03)))); vec2 m = vec2(q.x - .05, q.y + .13); float l = max(abs(length(m) - .05) - .01, m.y + .005); l = min(l, seg(q, vec2(.42, -.02), vec2(.6, .02)) - .009); l = min(l, seg(q, vec2(.42, -.1), vec2(.59, -.12)) - .009); base = mix(base, ik, z * (1. - smoothstep(-px, px, l))); base = mix(base, ik, nap(r, uFace, px));
        vec2 t = vec2(abs(abs(r.x) - .36) - .07, r.y + .84); base = mix(base, ik, step(.55, r.z) * (1. - smoothstep(-px, px, seg(t, vec2(0., -.05), vec2(0., .06)) - .012)));`,
      flesh: `vec2 q = vec2(a * 2.4, r.y * 3.3); q.x += .5 * mod(floor(q.y), 2.); vec2 f = (fract(q) - .5) * vec2(max(.45, length(r.xz) * 1.25), 1.); float R = length(f); b = mix(b, vec3(1., .56, .06), .9 * calm * (1. - smoothstep(.29, .31, R))); b = mix(b, vec3(1., .88, .38), .95 * calm * (1. - smoothstep(.2, .22, R)));`,
      voice: ({ pad, tone, hiss }) => { // 사기그릇이 쨍강, 목방울이 딸랑, 속은 골골골
        const clay = (o, sr, at, f, d, a, R) => { for (const [r, g, q] of [[1, 1, 1], [2.32, .7, .6], [4.25, .45, .35], [6.63, .25, .2]]) tone(o, sr, at, f * r * (1 + (R() - .5) * .02), f * r, d * q, a * g); return hiss(o, sr, at, .004, a * .9, 2600, 9500, R); };
        const bell = (o, sr, at, a, R) => { const f = 2900 + R() * 160; for (const [t, g] of [[0, 1], [.052, .55], [.09, .8]]) for (const [r, h] of [[1, 1], [1.39, .7], [2.13, .35]]) tone(o, sr, at + t, f * r, f * r, .034, a * g * h * .6); return o; };
        return { crack: (sr, R) => { const o = pad(sr, .5); clay(o, sr, 0, 1480 + R() * 420, .034, .95, R); for (let i = 0; i < 5; i++) clay(o, sr, .025 + R() * .15, 2000 + R() * 1900, .009, .4, R); return bell(o, sr, .11, .5, R); },
          tick: (sr, R) => { const o = pad(sr, .09); for (let i = 0; i < 2; i++) clay(o, sr, i * .03, 2700 + R() * 900, .006, .9 - i * .3, R); return o; },
          snap: (sr, R) => { const o = pad(sr, .42); [0, .036, .078].forEach((t, i) => clay(o, sr, t, (1750 + R() * 380) * (1 + .2 * i), .024, .85 - .2 * i, R)); return bell(o, sr, .1, .3, R); },
          land: (sr, R) => { const o = pad(sr, .34), f = 2050 + R() * 600; let t = 0; for (let i = 0; i < 6; i++) { clay(o, sr, t, f * (1 + .02 * i), .012, pow(.74, i), R); t += .07 * pow(.72, i); } return o; },
          squish: (sr, R, i) => { const o = pad(sr, .44), v = 24 + R() * 4; hiss(o, sr, 0, .42, 2.6, 130, 760, R, { rip: [v, v * 1.15], flat: 1, in: .02 }); tone(o, sr, 0, 118, 118, .1, .55, { len: .42, round: .5, am: .9, ar: v }); return i % 3 === 1 ? o : bell(o, sr, .06, .55, R); } }; },
      special: { name: '까딱까딱 손짓', kind: 'rain' }, finish: '어서오냥!',
      scenes: [S('#cf3626', '#b02414', '#ffffff', '#5c100a', '#ffeedd', -.7, 'none'), S('#5fb3c4', '#3f97a9', '#04252d', '#6a1a12', '#ffefdf', .7, 'coins'), S('#6a4a8f', '#523474', '#ffffff', '#4a1330', '#ffeee0', -.4, 'dots')] },

    { id: 'mallet', big: ['요술','망치'], name: '요술 망치', group: '행운', feel: '통통 울리다 쩌억', word: ['통통!', '뚝딱!'], rare: 2, radius: barrel, inner: d => barrel(d) * 1.05, soften: 0, fit: 1.24, mid: -.32, turn: .55, foot: .42,
      cells: PLANK.length, sites: () => PLANK, jitter: .07, still: 1, stretch: [1, 1, 1], seg: 3, jag: .06, thick: .1, crumb: .9, crumbSize: .034, pop: 1, wobble: 1, squish: .95, charm: grip,
      crack: { runs: [2, 4], reach: [1.1, 2.5], crush: .17, shatter: .46, speed: 13, inertia: 1.7, wander: .3, vertical: -1.6, memory: .75, branch: .14, pass: .8, width: .0125 },
      loosen: { reach: .72, area: .36, share: .2, need: .88 }, fx: { shape: 'star', c: ['#ffd23c', '#ffffff', '#e6a6ff'], size: 1.15, g: .5 },
      look: { wax: '#d98d45', wax2: '#ffc23a', cut: '#ffe2b0', jelly: '#dc84f2', glow: '#ffd0ff', rough: .34, metal: 0, bump: .01, freq: 9, shiny: .35 }, face: [0, .0, .33],
      paint: `vec2 q = vec2(r.x * .9553 + r.y * .2955, r.y * .9553 - r.x * .2955); float A = atan(q.y, r.z), k2 = abs(q.x), R = length(vec2(q.y, r.z)), s = sin(A * 17. + 1.6 * sin(q.x * 2.6 + A * 2.) + 1.2 * sin(A * 5.)), end = step(.88, k2) * step(R, .66); s = mix(s, sin(R * 52. + .8 * sin(atan(q.y, r.z) * 3.)), end); base = mix(base, base * vec3(.62, .45, .34), .75 * smoothstep(.1, .9, s)); base *= .95 + .05 * sin(A * 90. + q.x * 6.); vec2 u = vec2((A) * .72, q.x); float t = atan(u.x, u.y), L = length(u), g = 1. - smoothstep(-px, px, abs(L - .3 - .085 * cos(t * 4.)) - .022); g = max(g, 1. - smoothstep(-px, px, L - .05)); g *= step(.0, r.z); g = max(g, 1. - smoothstep(.012, .012 + px, abs(k2 - .62))); base = mix(base, uWax2, g); metal = mix(metal, .6, g); rough = mix(rough, .22, g);`,
      flesh: `vec3 c = floor(r * 4.4), f = fract(r * 4.4) - .5; float h = hash(c); f.xy += (vec2(hash(c + 2.), hash(c + 6.)) - .5) * .45; float t = atan(f.x, f.y), R = length(f), d = R - .13 - .075 * cos(t * 5.) - .05 * h; vec3 k = h < .55 ? vec3(1., .93, .5) : h < .8 ? vec3(.62, .95, 1.) : vec3(1.); b = mix(b, k, .95 * calm * step(.3, h) * (1. - smoothstep(-.02, .03, d))); b = mix(b, vec3(.48, .34, 1.), .6 * smoothstep(.0, -.7, r.y));`,
      voice: ({ pad, tone, hiss }) => { // 속 빈 통나무가 통통, 결이 쩌억, 속은 뾰로롱
        const log = (o, sr, at, f, a, R) => { tone(o, sr, at, f * 1.12, f, .052, a); tone(o, sr, at, f * 2.41, f * 2.38, .024, a * .55); tone(o, sr, at, f * 4.3, f * 4.2, .009, a * .4); return hiss(o, sr, at, .009, a * .8, 350, 2600, R); };
        return { crack: (sr, R) => { const o = pad(sr, .4), f = 232 + R() * 40; log(o, sr, 0, f, 1.1, R); log(o, sr, .1, f * 1.19, .8, R); return hiss(o, sr, .115, .22, 1.7, 520, 2700, R, { rip: [34, 96 + R() * 30], sweep: 1.4, flat: 1 }); },
          tick: (sr, R) => { const o = pad(sr, .12); return hiss(o, sr, 0, .1, 1.2, 640, 2500, R, { rip: [46, 78], flat: 1 }); }, // 삐걱
          snap: (sr, R) => { const o = pad(sr, .3); hiss(o, sr, 0, .05, 1.5, 700, 3600, R, { rip: [90, 150] }); return log(o, sr, .035, 395 + R() * 90, 1, R); },
          land: (sr, R) => { const o = pad(sr, .4), f = 310 + R() * 60; [0, .11, .18, .222].forEach((t, i) => log(o, sr, t, f * (1 + .05 * i), pow(.6, i), R)); return o; }, // 데구루루 통통
          squish: (sr, R, i) => { const o = pad(sr, .55), f = [660, 740, 830][i % 3]; tone(o, sr, 0, f, f, .1, .8, { len: .36, round: .5, path: u => f * pow(2, 1.3 * u) * (sin(u * TAU * 9) > 0 ? 1.19 : 1) }); for (let k = 0; k < 5; k++) { const g = f * [4, 5, 6, 7, 8][k]; tone(o, sr, .2 + k * .042, g, g, .05, .22); } return o; } }; },
      special: { name: '나와라 뚝딱', kind: 'slam' }, finish: '소원 접수!',
      scenes: [S('#2e7f86', '#1c676e', '#ffffff', '#4a1f0c', '#ffeed6', -.7, 'wave'), S('#ffd0dc', '#f7a3b9', '#571329', '#5a2410', '#ffeedb', .7, 'none'), S('#39407f', '#282e66', '#ffffff', '#43200f', '#ffeed8', -.4, 'confetti')] },

    { id: 'knot', big: ['행운','매듭'], name: '행운 매듭', group: '행운', feel: '끈이 스르륵 풀리듯', word: ['스르륵!', '사르르!'], rare: 2, radius: rhomb, inner: d => rhomb(d, 0, 0, 0) * 1.02, soften: 0, fit: 1.36, mid: -.16, turn: .5, foot: .34,
      cells: LOOP.length, sites: () => LOOP, jitter: 0, still: 1, stretch: [1, 1, 1], seg: 4, jag: .03, thick: .085, crumb: .3, crumbSize: .026, pop: .55, wobble: 1.15, squish: 1.25, charm: ears, rope: 1,
      crack: { runs: [2, 4], reach: [.9, 2], crush: .14, shatter: .5, speed: 5.5, inertia: 1.9, wander: .3, vertical: 0, memory: .88, branch: .1, pass: .9, width: .0095, curl: .3 },
      loosen: { reach: .7, area: .34, share: .24, need: 1.3 }, fx: { shape: 'ring', c: ['#ff5a5a', '#ffd23c', '#8fe8c8'], size: .95, g: .2 },
      look: { wax: '#e3202c', wax2: '#ffc23a', cut: '#ffb8a8', jelly: '#5f7dff', glow: '#b8c8ff', rough: .36, metal: 0, bump: .006, freq: 30, shiny: .1 }, face: [0, .0, .3],
      paint: `vec2 q = vec2(r.x + r.y, r.x - r.y) * 3.3354, i = floor(q + .5), f = q - i; float k2 = mod(i.x + i.y, 2.); vec2 c = k2 > .5 ? f : f.yx; float w = abs(c.x), z = smoothstep(.12, .3, abs(r.z)); base = mix(base, base * vec3(.42, .12, .22), smoothstep(.3, .5, w)); base = mix(base, base * vec3(.6, .4, .45), .8 * z * smoothstep(.34, .5, abs(c.y))); base = mix(base, base * vec3(.45, .15, .25), 1. - smoothstep(.02, .035 + px * 4., w)); base += vec3(.16, .05, .04) * exp(-pow((w - .2) / .09, 2.)); base *= .88 + .14 * sin((c.y * 1.2 + w * 1.6) * 42.);`,
      flesh: `vec2 q = vec2(r.x + r.y, r.x - r.y) * 3.3354, i = floor(q + .5), f = abs(q - i); float k2 = mod(i.x + i.y, 2.), w = k2 > .5 ? f.x : f.y, e = k2 > .5 ? f.y : f.x; b = mix(b, vec3(.8, .87, 1.), .8 * calm * (1. - smoothstep(.16, .2, w))); b = mix(b, b * .72, .8 * calm * smoothstep(.36, .5, e) * (1. - smoothstep(.16, .2, w)));`,
      voice: ({ pad, tone, hiss, PENTA }) => { // 비단 끈이 미끄러지고, 고리가 하나씩 톡, 속은 줄을 퉁긴다
        const slide = (o, sr, at, len, a, k, R) => hiss(o, sr, at, len, a, 2100, 6200, R, { flat: 1, in: len * .2, sweep: k });
        const pluck = (o, sr, at, f, a) => { for (const [r, g] of [[1, 1], [2, .55], [3, .4], [5, .16]]) tone(o, sr, at, f * r * 1.012, f * r, .1 / pow(r, .8), a * g); return o; };
        return { crack: (sr, R) => { const o = pad(sr, .32); slide(o, sr, 0, .3, .62, 1.5 + R() * .3, R); for (let i = 0; i < 5; i++) { const t = .012 + i * .054 + R() * .01; tone(o, sr, t, 350 - i * 24, 210, .015, 1.25 - i * .12); hiss(o, sr, t, .012, .9, 700, 2600, R); } return o; },
          tick: (sr, R) => { const o = pad(sr, .11); slide(o, sr, 0, .1, .5, 1.4, R); return tone(o, sr, .04, 420 + R() * 80, 300, .008, .6); },
          snap: (sr, R) => { const o = pad(sr, .28), f = 262 + R() * 60; slide(o, sr, 0, .12, 1.1, 1.8, R); tone(o, sr, .1, f * 1.3, f, .045, 1, { saw: .5 }); return hiss(o, sr, .1, .02, .7, 600, 3000, R); }, // 스륵, 텅
          land: (sr, R) => { const o = pad(sr, .2); tone(o, sr, 0, 150 + R() * 30, 92, .026, 1); hiss(o, sr, 0, .05, 1, 200, 950, R, { in: .003 }); return slide(o, sr, .04, .13, .35, .7, R); }, // 폭신
          squish: (sr, R, i) => { const o = pad(sr, .5), n = [0, 2, 4][i % 3]; pluck(o, sr, 0, PENTA[n] / 2, .8); pluck(o, sr, .11, PENTA[n + 2] / 2, .6); return tone(o, sr, .11, PENTA[n + 2] / 2, PENTA[n + 2] / 2, .1, .3, { len: .4, vib: .02, vr: 6, round: .8 }); } }; },
      special: { name: '술술 풀려라', kind: 'peel' }, finish: '다 풀렸다!',
      scenes: [S('#f6dfb2', '#e4c27c', '#472a00', '#6a0f1c', '#ffe9e2', -.7, 'none'), S('#1e5b4e', '#11463b', '#ffffff', '#5a0e18', '#ffe8e0', .7, 'dots'), S('#8fb8e8', '#6699d6', '#0a2546', '#5f1020', '#ffe9e3', -.4, 'cloud')] }
  ];
});
