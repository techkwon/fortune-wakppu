/* 포춘 왁뿌: 과일 볼 묶음. 딸기, 포도, 바나나, 복숭아, 석류, 두리안, 코코넛, 용과, 아보카도 */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, acos, atan2 } = Math;
  const { TAU, ease, mix, soft, nrm, dot, cross, angle, fib, egg, Kit, S } = T;

  /* ---------- 연장 ---------- */
  const prof = pts => { // 옆모습. [가로, 높이] 점을 위에서 아래로 부드럽게 잇는다
    const q = pts.map(([x, y]) => [atan2(x, y), hypot(x, y)]), n = q.length - 1, m = q.map((_, i) => i && i < n ? (q[i + 1][1] - q[i - 1][1]) / (q[i + 1][0] - q[i - 1][0]) : 0);
    return phi => { let i = 0; while (i < n - 1 && phi > q[i + 1][0]) i++; const [a, ra] = q[i], [b, rb] = q[i + 1], h = b - a, t = min(1, max(0, (phi - a) / h)), u = 1 - t; return ra * u * u * (1 + 2 * t) + m[i] * h * t * u * u + rb * t * t * (3 - 2 * t) - m[i + 1] * h * t * t * u; };
  };
  const wrap = a => atan2(sin(a), cos(a));
  const fill = (A, n, m = 700) => { // 점들 사이 빈 골짜기에 점을 더해 n개로 맞춘다
    const o = A.slice(), C = fib(m), near = C.map(c => max(...A.map(a => dot(a, c)))); while (o.length < n) { let k = 0; for (let i = 1; i < m; i++) if (near[i] < near[k]) k = i; const p = C[k]; o.push(p); for (let i = 0; i < m; i++) near[i] = max(near[i], dot(C[i], p)); } return o;
  };
  const best = (P, d) => { let c = -2, k = 0; for (let i = 0; i < P.length; i++) { const x = dot(d, P[i]); if (x > c) { c = x; k = i; } } return [k, acos(min(1, c))]; };
  const tint = (o, f) => { for (const v of o) v.c = f(v.p, v.c); return o; }; // 달린 것의 색을 자리마다 바꾼다
  const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

  /* ---------- 겉모양과 달린 것 ---------- */
  const berry = prof([[0, .6], [.46, .7], [.86, .5], [1.02, .1], [.88, -.38], [.52, -.86], [.2, -1.09], [0, -1.13]]);
  const calyx = () => { const k = new Kit(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, o = [sin(a), .62 + .12 * (i % 2), cos(a)]; k.leaf([sin(a) * .05, .66, cos(a) * .05], o, nrm([-sin(a) * .7, 1, -cos(a) * .7]), .82 + .1 * (i % 3), .17, -1.75, i % 2 ? '#3f9b3c' : '#5cbb4c', .02); } k.tube(t => [.16 * t * t, .68 + .38 * t, .04 * t], t => .066 - .014 * t + (t > .92 ? .012 : 0), 9, '#6fae45'); return k.o; };

  const bunch = prof([[0, .7], [.5, .8], [.95, .6], [1.02, .26], [.82, -.14], [.62, -.52], [.44, -.92], [.22, -1.24], [0, -1.32]]), bR = (phi, lon) => { const s = sin(phi); return bunch(phi) * (.95 - .08 * cos(2 * lon) * s * ease(2.1, 1.3, phi) + .2 * sin(lon) * s * ease(1.9, 2.8, phi)); };
  const ROWS = 12; // 포도알 줄: 물결치는 열두 줄에 알을 세우고 조금씩 흩는다. 겉무늬의 셈과 똑같아야 한다
  const down = (phi, lon) => 3.8 * phi * (.547 + phi * (.7947 + phi * (.0763 * phi - .4449))) + .45 * sin(2 * lon + .6) * sin(phi);
  const inRow = w => { const q = (w + .5) / ROWS; return max(3, Math.round(22.6 * q * (1 - q) * (4.2 - q * (.26 + 2.38 * q)))); }, sway = (i, w) => [.1 * sin(i * 1.9 + w * 2.4), .1 * sin(i * 2.9 + w * 1.7 + 1)];
  const GRAPES = []; for (let w = 0; w < ROWS; w++) for (let n = inRow(w), i = 0; i < n; i++) { const [x, y] = sway(i, w), l = (i + .5 + x - .5 * (w % 2)) / n * TAU; let a = 0, b = PI; for (let k = 0; k < 26; k++) { const m = (a + b) / 2; if (down(m, l) < w + .5 + y) a = m; else b = m; } GRAPES.push([sin(a) * sin(l), cos(a), sin(a) * cos(l)]); }
  const grape = (up, top) => (d, phi, lon) => { const v = down(phi, lon), w = max(0, min(ROWS - 1, Math.floor(v))), n = inRow(w), u = lon / TAU * n + .5 * (w % 2), i = Math.floor(u), [x, y] = sway(i % n, w), a = hypot(u - i - .5 - x, v - w - .5 - y) / .66; return bR(phi, lon) + up * soft(sqrt(max(0, 1 - a * a)), top, .4) - .03; };
  const vineLeaf = (k, at, out, up, s, col) => { // 다섯 갈래 포도잎
    const f = nrm(out), n = nrm(up), e = nrm(cross(n, f)); for (const z of [1, -1]) k.grid(5, 60, (i, q) => { const a = (q - .5) * TAU, r = s * i * (.68 + .32 * pow(1 - abs(sin(a * 2.5)), .62) + .035 * cos(a * 15)) * (1 - .3 * pow(abs(a / PI), 3)), x = cos(a) * r + s * .42, y = sin(a) * r, h = -.5 * r * r / s + .05 * s * cos(a * 5) * i; return [[0, 1, 2].map(j => at[j] + f[j] * x + e[j] * y + n[j] * (h + z * .012 * (1 - i))), n.map((v, j) => z * (v + (f[j] * cos(a) + e[j] * sin(a)) * i * .8 + e[j] * sin(a * 5) * .25 * i))]; }, col);
  };
  const vine = () => { const k = new Kit(); k.tube(t => [.05 * sin(t * 4), .6 + .7 * t, .02], t => .06 + .02 * t, 9, '#7d8f3c'); k.tube(t => [-.36 + .62 * t, 1.28 + .05 * sin(t * 5), .02 + .05 * t], t => .075 + .015 * sin(t * 9), 10, '#8a6a3e'); for (const x of [-.36, .26]) k.ball([x, x < 0 ? 1.28 : 1.232, x < 0 ? .02 : .07], [.03, .07, .07], '#c9a56b', 6); vineLeaf(k, [.06, 1.13, .1], [.95, .22, .1], [-.16, .4, .9], .55, '#4c9a3b'); k.tube(t => [-.1 - .56 * t, 1.12 + .1 * sin(t * 3) - .3 * t * t + .08 * cos(t * 20) * t, .12 + .24 * t + .08 * sin(t * 20) * t], t => .02 - .008 * t, 44, '#86ab45', 6); return k.o; };

  const nana = (x, y, z, rib, w) => { const c = 1 / sqrt(1 + .7 * y * y), X = (x - .42 * y * y + .22) * c, t = abs(y) / 1.24; if (t >= 1) return 1; const R = hypot(X, z); if (w < .6 && X > 0) w *= 1 - .16 * X / R; return R - w * pow(1 - pow(t, 2.5), .6) * (1 - rib * cos(5 * atan2(X, z))); };
  const banana = (rib, w) => d => { let a = .1, b = .15; while (b < 1.6 && nana(d[0] * b, d[1] * b, d[2] * b, rib, w) < 0) { a = b; b += .05; } for (let i = 0; i < 11; i++) { const m = (a + b) / 2; if (nana(d[0] * m, d[1] * m, d[2] * m, rib, w) < 0) a = m; else b = m; } return a; };
  const stalk = () => { const k = new Kit(); k.tube(t => [.29 + .3 * t + .06 * t * t, 1.03 + .42 * t, 0], t => .2 - .11 * ease(0, .55, t) + .035 * ease(.75, 1, t), 14, '#ffcf26', 12); k.ball([.63, 1.43, 0], .112, '#6b4a22', 9); k.ball([.4, -1.17, 0], [.115, .1, .115], '#4a3420', 9); return tint(k.o, (p, c) => p[1] > 1 && c[0] > .5 ? blend(c, [.42, .55, .08], ease(1.1, 1.42, p[1]) * .85) : c); };

  const momo = prof([[0, 1.05], [.12, .97], [.42, .82], [.86, .5], [1.07, .02], [.95, -.45], [.55, -.76], [0, -.82]]), CLEFT = .52;
  const peach = deep => (d, phi, lon) => { const u = abs(wrap(lon - CLEFT)) * sin(phi), k = ease(.12, .6, phi) * (1 - ease(2.3, 2.9, phi)) * (cos(lon - CLEFT) > 0 ? 1 : 0); return momo(phi) - deep * k * (.125 * exp(-pow(u / .12, 2)) - .035 * exp(-pow((u - .34) / .18, 2))); };
  const SEAM = [[0, 1, 0], ...Array.from({ length: 10 }, (_, i) => { const p = .3 + i * .235; return [sin(p) * sin(CLEFT), cos(p), sin(p) * cos(CLEFT)]; })];
  const peachLeaf = () => { const k = new Kit(); k.tube(t => [-.05 - .1 * t, .9 + .26 * t, -.12], t => .045 - .008 * t, 6, '#8a6b3a'); k.leaf([-.1, 1.02, -.1], [-.95, .5, .35], nrm([.4, .8, .45]), .98, .25, -1.25, '#4fa845', .02); return k.o; };

  const rind = prof([[0, .78], [.36, .85], [.82, .64], [1.07, .08], [.98, -.42], [.6, -.78], [0, -.88]]), pome = (d, phi, lon) => rind(phi) * (1 + .022 * cos(lon * 6) * sin(phi));
  const bead = (phi, lon) => { const v = phi * 4.14, w = min(12, v | 0), n = max(1, Math.round(26 * sin((w + .5) / 4.14))), u = lon / TAU * n + .5 * (w % 2); return hypot(u - Math.floor(u) - .5, v - w - .5); }; // 석류알 줄. 속살 무늬의 셈과 같다
  const gems = (d, phi, lon) => { const e = d[2] > 0 ? ease(1, 1.5, hypot(d[0] / .4, (d[1] + .04) / .3)) : 1, b = bead(phi, lon) / .62; return pome(d, phi, lon) - .07 + .1 * e * sqrt(max(0, 1 - b * b)) + .06 * (1 - e); };
  const crownlet = () => { const k = new Kit(), c = '#e4566a'; k.spin([[.3, .72], [.24, .84], [.25, .94], [.31, 1.04]], c, 24); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .26; k.leaf([sin(a) * .23, .92, cos(a) * .23], [sin(a) * .62, 1, cos(a) * .62], nrm([-sin(a), .62, -cos(a)]), .46, .17, -.75, i % 2 ? c : '#ee6c74', .03); } for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .05 + .02 * i; k.tube(t => [sin(a) * r * (1 + t * .3), .84 + .24 * t, cos(a) * r * (1 + t * .3)], .014, 2, '#ffd36a', 4); k.ball([sin(a) * r * 1.3, 1.09, cos(a) * r * 1.3], .028, '#ffc23a', 4); } return tint(k.o, (p, q) => q[1] < .4 ? blend(q, [1, .6, .2], .55 * ease(1.05, 1.38, p[1])) : q); };

  const THORN = fib(80), HUSK = [.9, .98, .9], husk = d => egg(d, [0, 0, 0], HUSK);
  const durian = d => { const [, a] = best(THORN, d); return husk(d) + .37 * pow(max(0, 1 - a / .285), 1.25); };
  const stump = () => { const k = new Kit(); k.tube(t => [.05 * sin(t * 3), .86 + .56 * t, 0], t => .13 - .03 * sin(t * PI) + .035 * ease(.8, 1, t), 12, '#8b7a3a', 12); k.ball([.007, 1.42, 0], [.13, .035, .13], '#c9b377', 8); return k.o; };

  const nut = prof([[0, 1.02], [.42, .93], [.86, .5], [1.02, -.02], [.88, -.5], [.5, -.84], [0, -.92]]), coco = (d, phi, lon) => nut(phi) * (1 + .03 * cos(lon * 3 + .6) * sin(phi) + .012 * sin(d[0] * 23 + 5 * d[1]) * sin(d[1] * 19 + 7 * d[2]) + .01 * sin(d[2] * 31 + 9 * d[0]));
  const straw = () => { // 빨대와 꼭대기 털
    const k = new Kit(), at = t => t < .62 ? [.3 + .28 * t, .74 + 1.28 * t, .16] : [.4736 + .26 * sin((t - .62) * 3.2) , 1.5336 + .24 * (1 - cos((t - .62) * 3.2)) + .34 * (t - .62), .16 + .1 * (t - .62)];
    for (let i = 0; i < 16; i++) k.tube(t => at((i + t) / 16), .075, 1, i % 2 ? '#ff5f7e' : '#fff6ea', 12);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .03 + .012 * i, h = .17 + .1 * ((i * 7 % 5) / 5); k.tube(t => [-.1 + sin(a) * (r + .16 * t * t), .8 + (h + .13) * t * (1.2 - .2 * t) - r * .16, -.02 + cos(a) * (r + .16 * t * t)], t => .017 * (1 - t * .8), 3, i % 3 ? '#8a5a30' : '#b07c48', 4); } return k.o; };

  const FLAME = fib(54).filter(p => p[1] < .93 && p[1] > -.92), PITA = [.86, 1.0, .86], pita = d => egg(d, [0, 0, 0], PITA);
  const flame = d => { // 위로 뻗은 비늘: 끝은 뾰족하고 아래로 갈수록 몸에 붙는다
    let h = 0; const phi = acos(max(-1, min(1, d[1]))), lon = atan2(d[0], d[2]), s = sin(phi); for (const p of FLAME) { const c = dot(d, p); if (c < .78) continue; const v = phi - acos(p[1]), u = abs(wrap(lon - atan2(p[0], p[2]))) * s; if (v < -.13 || v > .62) continue; const w = .06 + .52 * max(0, v), k = v < 0 ? 1 + v / .13 : pow(1 - v / .62, 1.15), e = 1 - pow(min(1, u / w), 2), z = .34 * k * e; if (z > h) h = z; }
    return pita(d) + h;
  };
  const plume = () => { const k = new Kit(); for (const [r, m, len, up, w] of [[.24, 8, .56, .62, .14], [.12, 5, .6, 1.8, .12]]) for (let i = 0; i < m; i++) { const a = i / m * TAU + r * 9, o = [sin(a), up, cos(a)]; k.leaf([sin(a) * r, .86, cos(a) * r], o, nrm([-sin(a) * up, 1, -cos(a) * up]), len, w, .85, '#ff5f9c', .025); } return tint(k.o, (p, c) => blend(c, [.36, .68, .1], ease(.95, 1.22, p[1]))); };

  const pear = prof([[0, 1.14], [.3, 1.05], [.53, .78], [.64, .42], [.83, .02], [.98, -.38], [.85, -.78], [.46, -1.0], [0, -1.05]]), PIT = nrm([0, -.44, .86]);
  const avocado = (d, phi) => pear(phi) * (1 + .009 * sin(d[0] * 29) * sin(d[1] * 27) * sin(d[2] * 31));
  const halfavo = (d, phi) => { const a = angle(d, PIT) / .36; return pear(phi) * .93 + .1 * sqrt(max(0, 1 - a * a)) * ease(1, .8, a); };
  const nub = () => { const k = new Kit(); k.tube(t => [.05 * t, .92 + .33 * t, 0], t => .075 - .012 * t + .02 * ease(.7, 1, t), 6, '#8a6a35', 10); k.ball([.05, 1.25, 0], [.083, .03, .083], '#b8935a', 6); return k.o; };

  return [
    { id: 'strawberry', big: ['딸기'], name: '딸기', group: '과일', feel: '씨마다 작게 똑똑', word: ['똑!', '또도독!'], rare: 1, radius: (d, phi, lon) => berry(phi) * (1 + .018 * cos(lon * 3 + 1) * sin(phi)), soften: 0, fit: 1.14, mid: .02, foot: .34,
      cells: 250, still: 1, jitter: .5, stretch: [1, .8, 1], seg: 2, jag: .3, thick: .058, crumb: .7, crumbSize: .022, pop: 1, wobble: 1.15, squish: 1.1, charm: calyx,
      crack: { runs: [3, 5], reach: [.5, 1.3], crush: .18, shatter: .72, speed: 9, inertia: 1.1, wander: .9, vertical: .3, memory: .5, branch: .16, pass: .5, width: .007 },
      loosen: { reach: .56, area: .22, share: .22, need: .3 }, fx: { shape: 'drop', c: ['#ff8fa3', '#ffd9df', '#ffe9a0'], size: .85, g: .8 },
      look: { wax: '#f0263c', wax2: '#ffe08a', cut: '#ffc9cf', jelly: '#ffc7d2', glow: '#ff7f98', rough: .13, metal: 0, bump: .014, freq: 7 }, face: [0, .03, .31],
      paint: `base = mix(base, vec3(1., .5, .36), .55 * smoothstep(.4, .8, r.y)); base *= .62 + .38 * smoothstep(.98, .5, mid); base = mix(base, uWax2, smoothstep(.8, .85, mid)); rough = mix(rough, .4, smoothstep(.8, .85, mid));`,
      flesh: `float R = length(r.xy), t = atan(r.x, r.y); b = mix(b, vec3(1., .22, .34), calm * smoothstep(.3, .85, R) * (.4 + .5 * pow(.5 + .5 * sin(t * 24. + sin(R * 9.)), 3.)));`,
      voice: ({ pad, tone, hiss }) => ({ // 씨가 똑똑 튀고 물기가 살짝
        crack: (sr, R) => { const o = pad(sr, .2); for (let i = 0; i < 3; i++) { const f = 1150 + R() * 500, t = i * (.028 + R() * .014); tone(o, sr, t, f, f * .62, .011, 1 - i * .22); hiss(o, sr, t, .006, .6, 3000, 9000, R); } return hiss(o, sr, .01, .09, .5, 900, 3200, R, { sweep: 1.5 }); },
        tick: (sr, R) => { const o = pad(sr, .06), f = 2100 + R() * 900; tone(o, sr, 0, f, f * .7, .006, 1); return hiss(o, sr, 0, .005, .5, 4000, 10000, R); },
        snap: (sr, R) => { const o = pad(sr, .2), f = 780 + R() * 260; tone(o, sr, 0, f, f * 1.5, .014, 1.1); for (let i = 0; i < 5; i++) tone(o, sr, .03 + R() * .1, 4200 + R() * 2400, 4000, .003, .4); return hiss(o, sr, 0, .05, .6, 1200, 4200, R); },
        land: (sr, R) => { const o = pad(sr, .1); tone(o, sr, 0, 420 + R() * 120, 300, .014, 1); return hiss(o, sr, 0, .02, .5, 700, 2600, R); },
        squish: (sr, R) => { const o = pad(sr, .24), b = 480 + R() * 90; hiss(o, sr, 0, .13, 1.2, 1600, 5200, R, { flat: 1, sweep: 1.9 }); tone(o, sr, .1, b, b * 2.3, .022, 1.2); return tone(o, sr, .16, b * 1.5, b * 2.9, .014, .5); } }),
      special: { name: '새콤 소나기', kind: 'rain' }, finish: '상큼폭발!',
      scenes: [S('#bdeedd', '#7fd0b6', '#0b3d30', '#8a1024', '#ffe6ea', -.7, 'dots'), S('#fff0b3', '#f2cf5c', '#4a3200', '#1f5a2c', '#e6f7df', .7, 'check'), S('#3a5fd0', '#2747ac', '#ffffff', '#122763', '#dfe8ff', -.4, 'cloud')] },
    { id: 'grape', big: ['포도'], name: '포도', group: '과일', feel: '알이 하나씩 뽕뽕', word: ['뽕!', '뽀보봉!'], rare: 2, radius: grape(.13, .85), inner: grape(.15, 1.5), soften: 0, fit: 1.2, mid: .06, foot: .34,
      cells: GRAPES.length, sites: () => GRAPES, still: 1, jitter: 0, stretch: [1, 1, 1], seg: 3, jag: 0, thick: .085, crumb: .25, crumbSize: .03, pop: 1.75, wobble: 1.35, squish: 1.15, charm: vine,
      crack: { runs: [1, 2], reach: [.3, .8], crush: .24, shatter: 1, speed: 6, inertia: .5, wander: 1.4, vertical: 0, memory: .3, branch: .1, pass: 1, width: .013 },
      loosen: { reach: .64, area: .28, share: .2, need: .08 }, fx: { shape: 'bubble', c: ['#e6d0ff', '#c9f08a', '#ffffff'], size: 1.05, g: .5 },
      look: { wax: '#6b3cc0', wax2: '#c7b2f2', cut: '#d9c4ff', jelly: '#cdea8c', glow: '#f4ffb0', rough: .78, metal: 0, bump: .006, freq: 5 }, face: [0, .06, .3],
      paint: `float p = acos(clamp(r.y / length(r), -1., 1.)), v = 3.8 * p * (.547 + p * (.7947 + p * (.0763 * p - .4449))) + .45 * sin(2. * a + .6) * sin(p), w = clamp(floor(v), 0., 11.), q = (w + .5) / 12., n = max(3., floor(22.6 * q * (1. - q) * (4.2 - q * (.26 + 2.38 * q)) + .5)), u = a / 6.28319 * n + .5 * mod(w, 2.), i = floor(u), j = mod(i, n);
        vec2 f = vec2(u - i, v - w) - .5 - .1 * vec2(sin(j * 1.9 + w * 2.4), sin(j * 2.9 + w * 1.7 + 1.)); float d = length(f), h = hash(vec3(j, w, 2.));
        base = mix(base, vec3(.42, .06, .3), .5 * h); base = mix(base, uWax2, .3 * (1. - smoothstep(.0, .5, length(f - vec2(-.06, -.12))))); base *= mix(.16, 1.12, smoothstep(.66, .3, d) * smoothstep(-.08, .26, mid)); base = mix(base, vec3(.93, .88, 1.), .8 * (1. - smoothstep(.05, .13, length((f - vec2(-.16, -.2)) * vec2(1., 1.25)))));`,
      flesh: `float s = pow(.5 + .5 * sin(a * 31. + 4. * sin(r.y * 11.)), 6.); b = mix(b, vec3(.62, .8, .28), .5 * calm * s); b = mix(b, vec3(.55, .3, .75), .4 * calm * smoothstep(.5, 1., length(r.xy)));`,
      voice: ({ pad, tone, hiss, mouth, PENTA }) => ({ // 물방울처럼 뽕뽕 빠진다
        crack: (sr, R, i) => { const o = pad(sr, .24), f = PENTA[i % 4] * .75; [0, .062, .108].forEach((t, k) => { tone(o, sr, t, f * (1 + k * .25), f * (2.2 + k * .5), .015, 1 - k * .3, { in: .003 }); hiss(o, sr, t, .005, .35, 1200, 5000, R); }); return o; },
        tick: (sr, R) => { const o = pad(sr, .07), f = 900 + R() * 500; return tone(o, sr, 0, f, f * 1.9, .012, 1, { len: .034, round: .7 }); },
        snap: (sr, R, i) => { const o = pad(sr, .18), f = PENTA[1 + i % 5]; hiss(o, sr, 0, .01, 1.1, 500, 3200, R); return tone(o, sr, .004, f * .7, f * 2, .022, 1.2, { in: .004 }); },
        land: (sr, R) => { const o = pad(sr, .24), f = 380 + R() * 120; [0, .075, .125, .158].forEach((t, k) => tone(o, sr, t, f * (1 + k * .08), f * .8, .012, pow(.55, k))); return o; },
        squish: (sr, R) => { const o = pad(sr, .3), b = 210 + R() * 40; tone(o, sr, 0, b, b, .1, 1, { len: .24, saw: .2, path: u => b * (1 + 1.6 * pow(u, 2.2)), round: .5 }); tone(o, sr, .2, b * 3, b * 5.2, .02, .8, { len: .06 }); return mouth(o, sr, [[480, 1250, 3, 1.5], [2100, 2700, 6, .5]]); } }),
      special: { name: '포도알 대탈출', kind: 'pop' }, finish: '포도동!',
      scenes: [S('#ffe26a', '#f0c12a', '#3b1f73', '#3b1f73', '#efe4ff', -.7, 'bubbles'), S('#ffa58f', '#f27c60', '#43110a', '#2f1766', '#ece2ff', .7, 'none'), S('#0f7772', '#075a56', '#ffffff', '#043b39', '#d5f5f0', -.4, 'dots')] },

    { id: 'banana', big: ['바나나'], name: '바나나', group: '과일', feel: '결대로 죽죽 벗겨요', word: ['쭈욱!', '주르륵!'], rare: 2, radius: banana(.05, .6), inner: banana(0, .565), soften: 0, fit: 1.08, mid: .1, turn: .7, foot: .42,
      cells: 330, stretch: [1, .24, 1], seg: 3, jag: .1, thick: .075, crumb: .25, crumbSize: .026, pop: .6, wobble: 1.25, squish: 1.25, charm: stalk,
      crack: { runs: [3, 5], reach: [1.2, 2.8], crush: .2, shatter: .5, speed: 5, inertia: .7, wander: .34, vertical: 3, memory: .5, branch: .14, pass: .85, width: .008 },
      loosen: { reach: .8, area: .46, share: .24, need: .24 }, fx: { shape: 'streak', c: ['#ffe14d', '#fff6c9', '#ffffff'], size: 1.25, g: .7 },
      look: { wax: '#ffcb1f', wax2: '#8a5a1c', cut: '#fff3c4', jelly: '#fff0c2', glow: '#ffdf8a', rough: .34, metal: 0, bump: .012, freq: 6 }, face: [-.16, .04, .27],
      paint: `float t = r.x - .42 * r.y * r.y + .22; float k5 = abs(fract(atan(t, r.z) / 6.2832 * 5. + .5) - .5); base = mix(base, vec3(.93, .5, .02), .5 * (1. - smoothstep(.02, .09, k5))); base = mix(base, vec3(.55, .68, .08), .6 * smoothstep(.62, 1.15, abs(r.y))); vec3 q = r * vec3(9., 6., 9.), g = floor(q); float h = hash(g); vec3 f = fract(q) - .5 - .55 * (vec3(hash(g + 3.), hash(g + 5.), .5) - .5); base = mix(base, uWax2, .7 * step(.72, h) * (1. - smoothstep(.05, .05 + .13 * fract(h * 9.), length(f.xy * vec2(1., .8)))));`,
      flesh: `float t = atan(r.x - .42 * r.y * r.y + .22, r.z); b = mix(b, vec3(1., .78, .42), .55 * calm * pow(.5 + .5 * sin(t * 18. + sin(r.y * 6.)), 4.)); b = mix(b, vec3(.95, .66, .3), .5 * smoothstep(.75, 1.15, abs(r.y)));`,
      voice: ({ pad, tone, hiss, mouth }) => ({ // 질긴 껍질이 쭈욱, 끝에서 철퍼덕
        crack: (sr, R) => { const o = pad(sr, .38); hiss(o, sr, 0, .32, 1.7, 500, 2300, R, { rip: [30 + R() * 10, 74], flat: 1, sweep: .55 }); hiss(o, sr, .02, .28, .5, 2600, 6500, R, { flat: 1, sweep: .5 }); return tone(o, sr, .29, 240, 120, .025, .8); },
        tick: (sr, R) => { const o = pad(sr, .13); return hiss(o, sr, 0, .12, 1, 700, 2800, R, { rip: [46, 90], flat: 1, sweep: .6 }); },
        snap: (sr, R) => { const o = pad(sr, .28); hiss(o, sr, 0, .13, 1, 600, 2600, R, { rip: [50, 110], flat: 1, sweep: .6 }); tone(o, sr, .13, 210 + R() * 40, 95, .03, 1.2); return hiss(o, sr, .13, .05, 1.1, 200, 1500, R); },
        land: (sr, R) => { const o = pad(sr, .2); for (const [t, g] of [[0, 1], [.07, .55]]) { hiss(o, sr, t, .04, g, 180, 1300, R); tone(o, sr, t, 165 + R() * 20, 100, .02, g); } return o; },
        squish: (sr, R) => { const o = pad(sr, .38), b = 300 + R() * 50; tone(o, sr, 0, b, b, .1, 1, { len: .36, saw: .3, path: u => b * (1 + .9 * u - .35 * sin(PI * u)), vib: .02, vr: 9, round: .5 }); return mouth(o, sr, [[330, 820, 4, 1.6], [900, 1500, 6, .9], [2500, 2700, 8, .3]]); } }),
      special: { name: '껍질 쭉쭉쇼', kind: 'peel' }, finish: '반하나!',
      scenes: [S('#63c5f0', '#35a3d6', '#06334a', '#0a3a56', '#dff3fc', -.7, 'cloud'), S('#d22c69', '#ad1a50', '#ffffff', '#4a0823', '#ffe0ec', .7, 'stripe'), S('#5a42c6', '#432ea2', '#ffffff', '#20125c', '#e6e0ff', -.4, 'none')] },

    { id: 'peach', big: ['복숭아'], name: '복숭아', group: '과일', feel: '보송보송 폭신하게', word: ['푸욱!', '몰캉!'], rare: 1, radius: peach(1), inner: peach(.4), pins: SEAM, soften: 0, fit: 1.2, mid: .12, foot: .56,
      cells: 270, stretch: [1, 1, 1], seg: 4, jag: .3, thick: .1, crumb: 1.5, crumbSize: .03, pop: .55, wobble: 1.45, squish: 1.35, charm: peachLeaf,
      crack: { runs: [2, 3], reach: [.5, 1.3], crush: .21, shatter: .5, speed: 4, inertia: .7, wander: 1.5, vertical: 0, memory: .35, branch: .24, pass: .45, width: .011, curl: 1.3 },
      loosen: { reach: .76, area: .4, share: .2, need: .2 }, fx: { shape: 'puff', c: ['#ffe3d6', '#ffc2b8', '#fff3cf'], size: 1.7, g: .2 },
      look: { wax: '#ff8b84', wax2: '#ffd67c', cut: '#ffe9c4', jelly: '#ffe6bd', glow: '#ffa998', rough: .82, metal: 0, bump: .03, freq: 13 }, face: [-.05, -.06, .3],
      paint: `float q = abs(atan(sin(a - .52), cos(a - .52))) * length(r.xz); if (cos(a - .52) < 0.) q = 1.; float n = .5 + .5 * sin(r.x * 4. + 2. * sin(r.y * 3. + r.z * 2.)); base = mix(base, uWax2, .75 * smoothstep(-.1, -.75, r.y) + .35 * n * smoothstep(.9, .1, r.y)); base = mix(base, vec3(.95, .2, .24), .5 * smoothstep(.1, .85, r.y) + .4 * (1. - smoothstep(.02, .2, q))); base *= .93 + .12 * hash(floor(r * 70.));`,
      flesh: `float R = length(r.xy), t = atan(r.x, r.y); b = mix(b, vec3(1., .5, .42), calm * smoothstep(.3, .9, R) * (.3 + .5 * pow(.5 + .5 * sin(t * 15. + 2.5 * sin(R * 7.)), 3.)));`,
      voice: ({ pad, tone, hiss }) => ({ // 이불을 주먹으로 푹
        crack: (sr, R) => { const o = pad(sr, .28), f = 150 + R() * 30; tone(o, sr, 0, f, f * .48, .055, 1.2, { in: .006 }); hiss(o, sr, 0, .16, 1.5, 90, 750, R, { in: .012 }); return hiss(o, sr, .03, .18, .35, 1500, 4200, R, { flat: 1, in: .03 }); },
        tick: (sr, R) => { const o = pad(sr, .11); return hiss(o, sr, 0, .1, 1, 700, 2400, R, { flat: 1, in: .02 }); },
        snap: (sr, R) => { const o = pad(sr, .24), f = 270 + R() * 50; hiss(o, sr, 0, .09, 1.4, 250, 1400, R, { in: .008 }); tone(o, sr, 0, f, f * .6, .035, .9, { in: .005 }); return tone(o, sr, .09, f * 1.2, f * 1.7, .025, .35); },
        land: (sr, R) => { const o = pad(sr, .2); tone(o, sr, 0, 118 + R() * 20, 70, .04, 1, { in: .005 }); return hiss(o, sr, 0, .07, .8, 80, 600, R, { in: .008 }); },
        squish: (sr, R) => { const o = pad(sr, .42), b = 230 + R() * 40; for (const [k, g] of [[1, 1], [2, .3]]) tone(o, sr, 0, b, b, .12, g, { path: u => b * k * (1 + .42 * sin(u * 17) * (1 - u)), in: .01 }); return hiss(o, sr, 0, .08, .5, 200, 900, R, { in: .01 }); } }),
      special: { name: '엉덩방아 쿵', kind: 'slam' }, finish: '복터졌다!',
      scenes: [S('#a5d8f6', '#6db7e2', '#0b3550', '#8a2a3c', '#ffe9e6', -.7, 'cloud'), S('#1d7a5a', '#115c42', '#ffffff', '#083a29', '#d8f5e8', .7, 'dots'), S('#6a57d4', '#4f3db3', '#ffffff', '#271a68', '#e8e2ff', -.4, 'wave')] },

    { id: 'pomegranate', big: ['석류'], name: '석류', group: '과일', feel: '보석알이 와르르', word: ['투툭!', '와르르!'], rare: 3, radius: pome, inner: gems, soften: 0, fit: 1.2, mid: .2,
      cells: 240, stretch: [1, .62, 1], seg: 4, jag: .36, thick: .17, crumb: 2.4, crumbSize: .036, pop: 1.15, wobble: .7, squish: .95, charm: crownlet,
      crack: { runs: [3, 4], reach: [1.3, 2.5], crush: .14, shatter: .42, speed: 9, inertia: 1.2, wander: .7, vertical: 1.5, memory: .6, branch: .2, pass: .75, width: .015 },
      loosen: { reach: .7, area: .4, share: .2, need: .42 }, fx: { shape: 'coin', c: ['#ff86bd', '#ffc3e0', '#ff5fa2'], size: 1.05, g: 1.15 },
      look: { wax: '#e8485c', wax2: '#ffb35a', cut: '#fff0c4', jelly: '#ff69a8', glow: '#ffb4dc', rough: .3, metal: 0, bump: .016, freq: 6 }, face: [0, -.04, .31],
      paint: `float n = .5 + .5 * sin(r.x * 3.1 + 2. * sin(r.y * 4. + r.z * 2.6)); n *= .5 + .5 * sin(r.y * 7. - r.x * 5. + 2. * sin(r.z * 5.)); base = mix(base, uWax2, .5 * smoothstep(-.7, .5, r.y) * smoothstep(.1, .8, n)); base = mix(base, uWax2, .45 * smoothstep(.58, .82, r.y)); base = mix(base, base * vec3(.72, .5, .5), .6 * step(.8, hash(floor(r * 17.))) * (1. - smoothstep(.12, .3, length(fract(r * 17.) - .5))));`,
      flesh: `float v = acos(clamp(r.y / length(r), -1., 1.)) * 4.14, w = floor(v), n = max(1., floor(26. * sin((w + .5) / 4.14) + .5)), u = a / 6.2832 * n + .5 * mod(w, 2.); vec2 f = vec2(fract(u), fract(v)) - .5; float d = length(f), h = hash(vec3(mod(floor(u), n), w, 3.)); vec3 k = mix(vec3(1., .1, .36), vec3(1., .3, .58), h); k = mix(k, vec3(1., .82, .92), 1. - smoothstep(.05, .16, length(f - vec2(-.12, -.16)))); b = mix(b, mix(k, vec3(1., .86, .76), smoothstep(.42, .5, d)), calm);`,
      voice: ({ pad, tone, hiss }) => ({ // 두꺼운 껍질이 툭, 구슬이 와르르
        crack: (sr, R) => { const o = pad(sr, .46), f = 230 + R() * 40; tone(o, sr, 0, f, f * .6, .03, 1.3); tone(o, sr, 0, f * 3.1, f * 2.6, .012, .6); hiss(o, sr, 0, .05, 1.2, 300, 1900, R); for (let i = 0; i < 13; i++) { const b = 1500 + R() * 1900; tone(o, sr, .06 + pow(i / 13, .8) * .3 + R() * .02, b, b, .014, .42 * (1 - i / 18)); } return o; },
        tick: (sr, R) => { const o = pad(sr, .1); for (let i = 0; i < 2; i++) { const b = 2100 + R() * 1500; tone(o, sr, i * .035, b, b, .01, 1 - i * .3); } return o; },
        snap: (sr, R) => { const o = pad(sr, .34), f = 300 + R() * 70; tone(o, sr, 0, f, f * .55, .026, 1.2); hiss(o, sr, 0, .03, 1, 400, 2400, R); for (let i = 0; i < 6; i++) { const b = 3000 * pow(.86, i) + R() * 200; tone(o, sr, .04 + i * .032, b, b, .015, .5); } return o; },
        land: (sr, R) => { const o = pad(sr, .34), b = 1700 + R() * 800; let t = 0, g = .11; for (let i = 0; i < 6; i++) { tone(o, sr, t, b * (1 + R() * .04), b, .01, pow(.72, i)); t += g; g *= .62; } return o; },
        squish: (sr, R) => { const o = pad(sr, .4), b = 260 + R() * 40; tone(o, sr, 0, b, b * 1.9, .05, .9); [1318.5, 1568, 1760, 2093, 2637].forEach((f, i) => { tone(o, sr, .05 + i * .036, f, f, .06, .42); tone(o, sr, .05 + i * .036, f * 2.76, f * 2.76, .02, .14); }); return o; } }),
      special: { name: '보석함 활짝', kind: 'cross' }, finish: '알부자!',
      scenes: [S('#8fe2da', '#54c3b8', '#0a3f3b', '#5e1030', '#ffe4ef', -.7, 'confetti'), S('#25347c', '#17225c', '#ffffff', '#0d1540', '#dfe5ff', .7, 'rays'), S('#ffdf94', '#f2c255', '#4d2f00', '#6a1034', '#ffe6f0', -.4, 'coins')] },

    { id: 'durian', big: ['두리안'], name: '두리안', group: '과일', feel: '가시째 우지끈', word: ['우지끈!', '콰직!'], rare: 3, radius: durian, inner: d => husk(d) * 1.02, soften: 0, fit: 1.3, mid: .13, foot: .5,
      cells: 236, sites: () => fill(THORN, 236), still: 1, jitter: .12, stretch: [1, 1, 1], seg: 2, jag: .3, thick: .15, crumb: 1.7, crumbSize: .044, pop: 1.25, wobble: .55, squish: 1.1, charm: stump,
      crack: { runs: [3, 5], reach: [.7, 1.8], crush: .3, shatter: .6, speed: 8, inertia: 1.7, wander: .8, vertical: .6, memory: .6, branch: .28, pass: .7, width: .014 },
      loosen: { reach: .7, area: .32, share: .22, need: .42 }, fx: { shape: 'puff', c: ['#fff0a8', '#d8e86a', '#ffd84a'], size: 1.45, g: -.12 },
      look: { wax: '#8f9a2e', wax2: '#e0c565', cut: '#fff2bd', jelly: '#ffe48a', glow: '#ffc53a', rough: .5, metal: 0, bump: .02, freq: 9 }, face: [0, .02, .31],
      paint: `float t = length(r / vec3(.9, .98, .9)) - 1.; base = mix(base * vec3(.3, .4, .3), base, smoothstep(.0, .16, t)); base = mix(base, uWax2, .9 * smoothstep(.12, .3, t)); base = mix(base, vec3(1., .9, .5), .7 * smoothstep(.27, .37, t));`,
      flesh: `float s = abs(sin(a * 2.5 + .35 * sin(r.y * 4.))); b = mix(b * vec3(1., .72, .3), b, mix(1., smoothstep(.0, .35, s), calm)); b = mix(b, vec3(1., .97, .8), .4 * calm * pow(.5 + .5 * sin(a * 20. + 3. * sin(r.y * 8.)), 5.));`,
      voice: ({ pad, tone, hiss, mouth }) => ({ // 굵은 나뭇가지가 우지끈, 속은 뿌우
        crack: (sr, R) => { const o = pad(sr, .42); hiss(o, sr, 0, .26, 2, 180, 1300, R, { rip: [24, 64], flat: 1, sweep: 1.5 }); for (let i = 0; i < 6; i++) { const f = 420 + R() * 520, t = pow(R(), .7) * .24; tone(o, sr, t, f, f * .85, .01, .6); hiss(o, sr, t, .012, .8, 900, 4200, R); } tone(o, sr, .24, 130, 62, .05, 1.5); return hiss(o, sr, .24, .1, 1.6, 200, 2600, R); },
        tick: (sr, R) => { const o = pad(sr, .1), f = 600 + R() * 300; hiss(o, sr, 0, .08, 1, 300, 1900, R, { rip: [60, 110], flat: 1 }); return tone(o, sr, .02, f, f * .8, .008, .6); },
        snap: (sr, R) => { const o = pad(sr, .28), f = 165 + R() * 40; tone(o, sr, 0, f, f * .5, .05, 1.2); hiss(o, sr, 0, .09, 1.8, 250, 2300, R); for (let i = 0; i < 3; i++) hiss(o, sr, .04 + R() * .1, .014, .8, 700, 3600, R); return o; },
        land: (sr, R) => { const o = pad(sr, .24); tone(o, sr, 0, 96 + R() * 20, 55, .045, 1.2); hiss(o, sr, 0, .05, 1, 150, 1500, R); return hiss(o, sr, .08, .03, .5, 300, 2000, R); },
        squish: (sr, R) => { const o = pad(sr, .4), b = 132 + R() * 26; tone(o, sr, 0, b, b, .1, 1, { len: .38, saw: .35, path: u => b * (1 - .22 * u + .3 * pow(u, 6)), am: .85, ar: 27, round: .35 }); return mouth(o, sr, [[300, 560, 3, 1.6], [820, 1150, 5, .9], [2300, 2400, 7, .25]]); } }),
      special: { name: '꼬릿꼬릿 향기', kind: 'ring' }, finish: '냄새합격!',
      scenes: [S('#ff9b6b', '#f0743c', '#431300', '#3b3d08', '#f6f6cf', -.7, 'cloud'), S('#6338ad', '#4a2689', '#ffffff', '#25104d', '#eadfff', .7, 'wave'), S('#ffc6db', '#f093b6', '#551231', '#4a1236', '#ffeaf2', -.4, 'check')] },

    { id: 'coconut', big: ['코코넛'], name: '코코넛', group: '과일', feel: '빡! 크게 두 쪽', word: ['빡!', '따악!'], rare: 2, radius: coco, inner: (d, phi) => nut(phi), soften: 0, fit: 1.14, mid: .26, foot: .56,
      cells: 170, stretch: [1, 1, 1], seg: 5, jag: .26, thick: .13, crumb: 1.2, crumbSize: .036, pop: 1.2, wobble: .5, squish: .85, charm: straw,
      crack: { runs: [1, 3], reach: [3.4, 5.6], crush: .05, shatter: .12, speed: 26, inertia: 2, wander: .35, vertical: -.9, memory: .75, branch: .08, pass: .97, width: .016 },
      loosen: { reach: .8, area: .48, share: .4, need: 1.5 }, fx: { shape: 'drop', c: ['#ffffff', '#e2f6ff', '#fff6e0'], size: 1.15, g: 1.2 },
      look: { wax: '#8a5632', wax2: '#c99a63', cut: '#fffdf4', jelly: '#f1ece0', glow: '#cfe6f2', rough: .85, metal: 0, bump: .07, freq: 17 }, face: [0, -.08, .32],
      paint: `float u = a * 42. + 1.6 * sin(r.y * 5. + a * 3.), c = floor(u), y = r.y * 3.4 + 7. * hash(vec3(c, 1., 2.)), s = hash(vec3(c, floor(y), 5.)), e = sin(3.14 * fract(u)) * sin(3.14 * fract(y)); base *= .6 + .7 * s * e; base = mix(base, uWax2, .75 * step(.66, s) * smoothstep(.15, .8, e)); vec3 n = normalize(r); float d = min(min(acos(clamp(dot(n, vec3(-.56, .66, .5)), -1., 1.)), acos(clamp(dot(n, vec3(-.36, .81, .463)), -1., 1.))), acos(clamp(dot(n, vec3(-.3, .642, .705)), -1., 1.))); base = mix(base, uWax2 * .9, 1. - smoothstep(.1, .14, d)); base = mix(base, vec3(.035, .014, .006), 1. - smoothstep(.068, .085, d));`,
      flesh: `b = mix(b, vec3(.86, .93, 1.), .5 * calm * smoothstep(.2, .9, .5 + .5 * sin(r.y * 9. + 1.5 * sin(a * 3.)))); g *= 1.1;`,
      voice: ({ pad, tone, hiss, mouth }) => ({ // 속 빈 단단한 통이 빡, 조각은 다그닥
        crack: (sr, R) => { const o = pad(sr, .3), f = 640 + R() * 90; hiss(o, sr, 0, .007, 2.2, 1200, 9000, R); tone(o, sr, 0, f, f * .97, .028, 1.3); tone(o, sr, 0, f * 1.74, f * 1.7, .014, .8); tone(o, sr, 0, 290, 270, .05, .7); return hiss(o, sr, .012, .05, .7, 1500, 6000, R, { rip: [160, 70] }); },
        tick: (sr, R) => { const o = pad(sr, .05), f = 1300 + R() * 300; tone(o, sr, 0, f, f, .006, 1); return hiss(o, sr, 0, .004, .8, 2500, 9000, R); },
        snap: (sr, R) => { const o = pad(sr, .26), f = 760 + R() * 120; [[0, 1, 1], [.085, .78, .8]].forEach(([t, r, g]) => { tone(o, sr, t, f * r, f * r * .96, .024, g); tone(o, sr, t, f * r * 2.3, f * r * 2.3, .008, g * .5); hiss(o, sr, t, .006, g * .9, 1000, 6000, R); }); return o; },
        land: (sr, R) => { const o = pad(sr, .3), f = 540 + R() * 120; [0, .09, .15, .19, .216].forEach((t, i) => { tone(o, sr, t, f * (1 + (i % 2) * .22), f, .018, pow(.66, i)); hiss(o, sr, t, .004, .4 * pow(.66, i), 900, 4000, R); }); return o; },
        squish: (sr, R) => { const o = pad(sr, .34), b = 190 + R() * 40; [[0, 1], [.13, .8]].forEach(([t, g]) => tone(o, sr, t, b, b, .1, g, { len: .13, path: u => b * (1.7 - 1.1 * sin(PI * pow(u, .7)) + 1.2 * u * u), round: .6 })); hiss(o, sr, .02, .26, .5, 500, 1800, R, { flat: 1, sweep: .6 }); return mouth(o, sr, [[420, 760, 3, 1.5], [1500, 1900, 5, .5]]); } }),
      special: { name: '꿀밤 쪼개기', kind: 'split' }, finish: '코코넉!',
      scenes: [S('#5fd3cd', '#2db3ac', '#063b39', '#4a2510', '#ffeeda', -.7, 'wave'), S('#ffdc62', '#f1b91f', '#472b00', '#3f1f0c', '#ffeccf', .7, 'rays'), S('#ff9fb0', '#ee7089', '#4a0c1c', '#4a1a10', '#ffe9df', -.4, 'none')] },

    { id: 'dragonfruit', big: ['용과'], name: '용과', group: '과일', feel: '비늘이 팔락팔락', word: ['팔락!', '파라락!'], rare: 2, radius: flame, inner: pita, pins: FLAME, soften: 0, fit: 1.24, mid: .2, foot: .48,
      cells: 540, stretch: [1, .74, 1], seg: 1, jag: 0, thick: .06, crumb: .4, crumbSize: .026, pop: 1.15, wobble: 1.1, squish: 1.15, charm: plume,
      crack: { runs: [4, 6], reach: [.8, 1.8], crush: .2, shatter: .66, speed: 10, inertia: .9, wander: .7, vertical: .9, memory: .45, branch: .12, pass: .6, width: .008, curl: .5 },
      loosen: { reach: .7, area: .34, share: .24, need: .16 }, fx: { shape: 'petal', c: ['#ff7ab4', '#b8e05a', '#ffffff'], size: 1.35, g: .35 },
      look: { wax: '#ff3f8e', wax2: '#a6d63a', cut: '#ffd3e4', jelly: '#f6f0f2', glow: '#ff9cc8', rough: .46, metal: 0, bump: .01, freq: 5 }, face: [0, .02, .31],
      paint: `float t = length(r / vec3(.86, 1., .86)) - 1.; base = mix(base * vec3(.8, .55, .75), base, smoothstep(-.02, .08, t)); base = mix(base, vec3(1., .5, .5), .4 * smoothstep(.1, .2, t)); base = mix(base, uWax2, smoothstep(.17, .3, t));`,
      flesh: `vec2 q = vec2(a * 9., r.y * 9.), c = floor(q), f = fract(q) - .5; float h = hash(vec3(c, 1.)); f += (vec2(fract(h * 7.), hash(vec3(c, 5.))) - .5) * .75; f.x *= length(r.xz); b = mix(b, vec3(.02, .02, .03), calm * step(.22, h) * (1. - smoothstep(.13 - px * 6., .13 + px * 6., length(f * vec2(1.15, .85))))); b = mix(b, vec3(1., .35, .62), .6 * smoothstep(.62, .95, length(r.xy)));`,
      voice: ({ pad, tone, hiss }) => ({ // 종이 깃발이 팔락팔락
        crack: (sr, R) => { const o = pad(sr, .32); let t = 0; for (let i = 0; i < 6; i++) { hiss(o, sr, t, .034, 1.2 - i * .1, 700 + i * 130, 3000 + i * 500, R, { flat: 1, in: .004, sweep: 1.6 }); tone(o, sr, t, 330 + i * 45, 220, .009, .5); t += .056 - i * .005; } return o; },
        tick: (sr, R) => { const o = pad(sr, .08); hiss(o, sr, 0, .026, 1, 1500, 5200, R, { flat: 1 }); return hiss(o, sr, .036, .024, .7, 1900, 6000, R, { flat: 1 }); },
        snap: (sr, R) => { const o = pad(sr, .26); hiss(o, sr, 0, .02, 1.3, 600, 4000, R); tone(o, sr, 0, 520 + R() * 90, 300, .012, .8); for (let i = 0; i < 3; i++) hiss(o, sr, .04 + i * .044, .034, .9 - i * .2, 1100, 4800, R, { flat: 1, sweep: .7 }); return o; },
        land: (sr, R) => { const o = pad(sr, .16); hiss(o, sr, 0, .1, 1, 500, 2600, R, { flat: 1, in: .01, sweep: .5 }); return tone(o, sr, .07, 310 + R() * 60, 250, .012, .35); },
        squish: (sr, R) => { const o = pad(sr, .3); for (let i = 0; i < 22; i++) { const f = 3800 + R() * 4200; tone(o, sr, R() * .22, f, f, .0025, .3 + R() * .5); } const b = 340 + R() * 60; return tone(o, sr, 0, b, b * 2.6, .1, .9, { len: .2, path: u => b * (1 + 1.5 * u * u), round: .6 }); } }),
      special: { name: '비늘 회오리', kind: 'drill' }, finish: '용났다!',
      scenes: [S('#ffe35c', '#f2c422', '#4b1230', '#6a0c3c', '#ffe3ef', -.7, 'rays'), S('#0c6b75', '#064f58', '#ffffff', '#03363d', '#d2f3f6', .7, 'bubbles'), S('#a3d3ff', '#6aaeea', '#0c2f55', '#5c0f38', '#ffe6f1', -.4, 'stripe')] },

    { id: 'avocado', big: ['아보','카도'], name: '아보카도', group: '과일', feel: '부드럽게 도로록', word: ['도로록!', '사르르!'], rare: 1, radius: avocado, inner: halfavo, soften: 0, fit: 1.1, mid: .06, turn: .6, foot: .56,
      cells: 340, stretch: [1, 1.7, 1], seg: 3, jag: .2, thick: .07, crumb: .3, crumbSize: .024, pop: .5, wobble: .95, squish: 1.3, charm: nub,
      crack: { runs: [2, 4], reach: [1.3, 2.6], crush: .17, shatter: .42, speed: 6.5, inertia: 1.3, wander: .25, vertical: -1.8, memory: .7, branch: .05, pass: .8, width: .008, curl: .25 },
      loosen: { reach: .84, area: .46, share: .22, need: .13 }, fx: { shape: 'petal', c: ['#c7e36a', '#fff3a8', '#7fae3a'], size: 1.05, g: .8 },
      look: { wax: '#33602b', wax2: '#6f9a3a', cut: '#cfe47a', jelly: '#fbf0a0', glow: '#c8e85a', rough: .42, metal: 0, bump: .06, freq: 15 }, face: [0, .27, .27],
      paint: `vec3 q = r * 13., g = floor(q); float h = hash(g); vec3 f = fract(q) - .5 - .6 * (vec3(h, hash(g + 5.), hash(g + 9.)) - .5); base = mix(base, uWax2, .65 * (1. - smoothstep(.08, .34, length(f)))); base *= .85 + .25 * sin(r.x * 5. + 3. * sin(r.y * 4.)) * .5;`,
      flesh: `float e = r.z / length(r); b = mix(b, vec3(.62, .82, .2), smoothstep(.72, .5, e)); b = mix(b, vec3(.3, .55, .08), smoothstep(.42, .16, e)); if (r.z > 0.) { float s = length(r.xy - vec2(0., -.44)); b = mix(b, vec3(.74, .72, .22), .7 * (1. - smoothstep(.33, .4, s))); vec3 w = mix(vec3(.42, .17, .05), vec3(.6, .3, .1), .5 + .5 * sin(r.x * 9. + 3. * sin(r.y * 8.))); float k = 1. - smoothstep(.31 - px, .31 + px, s); b = mix(b, w, k); g = mix(g, w, k); }`,
      voice: ({ pad, tone, hiss, mouth }) => ({ // 도로록 굴러가는 소리, 속은 버터
        crack: (sr, R) => { const o = pad(sr, .34), f = 330 + R() * 50; let t = 0; for (let i = 0; i < 9; i++) { tone(o, sr, t, f * (1 + i * .07), f * (1 + i * .07) * .9, .012, .6 + .4 * sin(i / 8 * PI)); hiss(o, sr, t, .008, .35, 700, 2800, R); t += .036 - i * .0016; } return hiss(o, sr, 0, .28, .45, 400, 1500, R, { flat: 1, sweep: 1.4 }); },
        tick: (sr, R) => { const o = pad(sr, .1), f = 620 + R() * 160; for (let i = 0; i < 3; i++) tone(o, sr, i * .024, f * (1 + i * .1), f, .007, 1 - i * .2); return o; },
        snap: (sr, R) => { const o = pad(sr, .26), f = 440 + R() * 90; hiss(o, sr, 0, .15, 1.2, 350, 1700, R, { flat: 1, sweep: 1.8, in: .015 }); return tone(o, sr, .14, f, f * 1.25, .022, 1); },
        land: (sr, R) => { const o = pad(sr, .22), f = 178 + R() * 30; tone(o, sr, 0, f, f * .84, .035, 1, { vib: .08, vr: 26 }); return hiss(o, sr, 0, .02, .5, 200, 1100, R); },
        squish: (sr, R) => { const o = pad(sr, .34), b = 250 + R() * 40; tone(o, sr, 0, b, b, .1, 1, { len: .32, saw: .2, path: u => b * (1 + .3 * sin(PI * u) - .15 * u), round: .4, in: .02 }); hiss(o, sr, .02, .2, .4, 1000, 3600, R, { flat: 1, in: .03 }); return mouth(o, sr, [[380, 980, 3.5, 1.6], [2000, 1500, 6, .7]]); } }),
      special: { name: '때밀이 빙글', kind: 'spin' }, finish: '아보들보들!',
      scenes: [S('#ffb79c', '#f38c68', '#46160a', '#1f3f1a', '#edf7d2', -.7, 'none'), S('#fff1a6', '#eccf55', '#2f3d06', '#1f3f1a', '#edf7d2', .7, 'dots'), S('#cfbfff', '#a992ee', '#2a1762', '#1c3a22', '#e6f6dc', -.4, 'check')] }
  ];
});
