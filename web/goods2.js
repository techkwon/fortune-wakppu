/* 포춘 왁뿌: 행운 물건 볼 묶음 둘째. 복조리, 팽이, 호리병박, 엽전, 방패연, 폭죽. 볼마다 모양, 깨지는 방식, 무늬, 소리를 한 칸에 둔다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, acos, atan2 } = Math;
  const { TAU, ease, mix, soft, softMax, nrm, dot, cross, angle, fib, egg, flat, Kit, S } = T;

  /* ---------- 조각 자리 ---------- */
  const onto = (R, x, y, side = 1) => { let a = 0, b = 1.6; for (let i = 0; i < 22; i++) { const z = (a + b) / 2, l = hypot(x, y, z); if (l < R([x / l, y / l, side * z / l])) a = z; else b = z; } return nrm([x, y, side * max(a, .02)]); }; // 앞에서 본 자리 (x, y) → 볼의 방향
  const fill = (o, gap, k = .8, n = 1300, ok = () => 1) => { for (const p of fib(n)) if (ok(p) && o.every(q => angle(p, q) > gap * k)) o.push(p); return o; }; // 남는 데를 고르게 채운다
  const once = f => { let v; return () => v || (v = f()); };
  const F = x => { const s = (+x).toFixed(4); return s; }; // 셰이더에 적는 숫자

  /* ---------- 끈 끝에 다는 술 ---------- */
  const tassel = (k, at, long, wide, col, knot, tip) => { const [x, y, z] = at; k.ball([x, y, z], wide * .62, knot, 6); k.spin([[wide * .3, -.03], [wide * .62, -.08], [wide * .72, -long * .45], [wide, -long], [.001, -long * .94]].map(([r, h]) => [r, h]), col, 11, at); if (tip) k.tube(t => [x + wide * .6 * sin(t * TAU), y - .1 - wide * .2, z + wide * .6 * cos(t * TAU)], wide * .16, 12, tip, 5); return k; };

  /* ---------- 복조리: 대오리로 엮은 국자. 자루가 오른쪽 위로 기운다 ---------- */
  const JT = .4, JS = sin(JT), JC = cos(JT), JQ = .4; // 기울기, 엮은 칸 하나의 크기
  const jOut = t => { const a = atan2(sin(t - JT), cos(t - JT)); return .96 + .06 * cos(a * 2) + .17 * exp(-pow(a / .34, 2)) - .05 * exp(-pow((abs(a) - .8) / .4, 2)); }; // 앞에서 본 테두리
  const jori = d => { const s = hypot(d[0], d[1]), e = jOut(atan2(d[0], d[1])), p = 3.4, r = pow(pow(s / e, p) + pow(abs(d[2]) / .52, p), -1 / p); return d[2] > 0 ? r * (1 - .2 * exp(-pow(acos(min(1, d[2])) / .82, 4))) : r; }; // 앞은 오목하게
  const JORI = once(() => { const o = []; for (const z of [1, -1]) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const k of [-1, 0, 1]) for (const e of [-1, 1]) { const f = (i + j) % 2 === 0, m = k * JQ / 3, n = e * JQ / 4, u = i * JQ + (f ? n : m), v = j * JQ + (f ? m : n), x = u * JC + v * JS, y = -u * JS + v * JC; if (hypot(x, y) < jOut(atan2(x, y)) - .1) o.push(onto(jori, x, y, z)); } return fill(o, .19, .8, 1300, p => { const q = jori(p); return hypot(p[0], p[1]) * q > jOut(atan2(p[0], p[1])) - .12; }); }); // 세 가닥씩 가로세로로 엮었다. 가닥의 옆선이 조각의 경계가 된다
  const scoop = () => { const k = new Kit(), bam = '#c99a4e', pale = '#ecca85', red = '#e0342f', blue = '#2b63d8', gold = '#ffd35a';
    for (const [z, r, c] of [[.4, .062, pale], [-.4, .055, bam]]) k.tube(t => { const a = t * TAU, e = jOut(a) - .035; return [e * sin(a), e * cos(a), z]; }, r, 40, c, 6); // 테
    const H = (l, s, z) => [JS * l + JC * s, JC * l - JS * s, z]; // 자루를 따라간 길이, 옆, 앞
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, w = i === 6 ? 0 : .085; k.tube(t => { const f = .28 * pow(max(0, 1 - t), 2.2) + w + .035 * t * t; return H(.93 + .98 * t, f * sin(a) * 1.25, f * cos(a) * 1.05); }, t => .06 + .012 * t, 7, i % 2 ? bam : pale, 6); } // 대오리를 모아 쥔 자루
    for (const [l, c] of [[1.2, red], [1.262, blue], [1.324, red], [1.68, blue], [1.742, red]]) k.tube(t => H(l, .175 * sin(t * TAU), .165 * cos(t * TAU)), .034, 12, c, 5); // 붉고 푸른 끈으로 감았다
    const n = H(1.262, 0, .2); for (const [s, c] of [[-1, red], [1, blue]]) { k.tube(t => { const a = t * TAU; return [n[0] + s * (.02 + .15 * (1 - cos(a))), n[1] + .13 * sin(a) + .05 * (1 - cos(a)), n[2] + .05]; }, .036, 18, c, 6); // 나비매듭
      const e = s < 0 ? [-.12, .72, .6] : [.93, .7, .5]; k.tube(t => [mix(n[0], e[0], t) + s * .05 * sin(t * PI), mix(n[1], e[1], t * t), mix(n[2] + .05, e[2], sin(t * PI / 2))], .03, 10, c, 6); tassel(k, e, s < 0 ? .27 : .36, .075, c, gold); }
    k.ball([n[0], n[1], n[2] + .07], .07, gold, 7); return k.o; };

  /* ---------- 팽이: 살짝 기운 채 도는 나무 팽이 ---------- */
  const TX = .15, TZ = -.15, LEAN = (() => { const a = cos(TX), b = sin(TX), c = cos(TZ), s = sin(TZ); return [[c, -s * a, s * b], [s, c * a, -c * b], [0, b, a]]; })(); // 세워 놓은 팽이 → 기운 팽이
  const lean = v => LEAN.map(m => dot(m, v)), rise = v => [0, 1, 2].map(j => LEAN[0][j] * v[0] + LEAN[1][j] * v[1] + LEAN[2][j] * v[2]);
  const spun = (s, y) => { let r = 9; if (s > .01) r = 1.03 / s; if (y > .01) r = soft(r, (.46 + .0 * s) / y, .1); const c = s * .78 - y * .626; return c > .01 ? soft(r, .955 / c, .13) : r; }; // 북 같은 허리 아래로 뾰족하게
  const spintop = d => { const u = rise(d); return spun(hypot(u[0], u[2]), u[1]); };
  const TOPY = .46, WIDE = 1.03, RINGS = once(() => { // 나이테처럼 층층이. 윗면 모서리에서는 위아래 줄을 나란히 세워 모서리가 반듯하게 갈라지게 한다
    const o = [lean([0, 1, 0])], put = (s, y, n, turn) => { for (let i = 0; i < n; i++) { const a = (i + turn) / n * TAU; o.push(lean(nrm([s * sin(a), y, s * cos(a)]))); } };
    put(.26, TOPY, 5, 0); put(.44, TOPY, 5, .0); put(.61, TOPY, 10, .5); put(.77, TOPY, 10, .5); put(.94, TOPY, 20, 0); put(WIDE, .36, 20, 0); // 윗면, 모서리 양옆
    [.21, .07, -.07, -.2].forEach((y, i) => put(WIDE, y, 10, .1 * i)); [10, 10, 8, 8, 6, 6, 4, 4].forEach((n, i) => { const t = (i + .5) / 8; put(mix(.98, .1, t), mix(-.33, -1.4, t), n, .4 + .1 * i); }); o.push(lean([0, -1, 0])); return o; });
  const peg = () => { const k = new Kit(); k.spin([[.2, .4], [.2, .475], [.15, .5], [.115, .52], [.105, .64], [.13, .7], [.11, .76], [.06, .785], [.001, .79]], '#c8443a', 20); k.spin([[.11, -1.36], [.13, -1.41], [.1, -1.47], [.05, -1.51], [.001, -1.52]], '#dfe4ee', 16); return k.o.map(v => ({ p: lean(v.p), n: lean(v.n), c: v.c })); }; // 위의 심과 아래 쇠구슬

  /* ---------- 호리병박: 잘록한 두 덩이 ---------- */
  const gourd = d => flat(softMax(egg(d, [0, -.55, 0], [.93, .68, .9]), egg(d, [.02, .5, 0], [.57, .55, .56]), .06) + .1 * exp(-pow(angle(d, [.03, .999, 0]) / .16, 2)), d, 1.17, .1);
  const cordage = () => { const k = new Kit(), red = '#e02d35', gold = '#ffcf4a', stem = '#7d6a35', leaf = '#4d9a3d';
    k.tube(t => [.03 + .16 * t * t + .02 * sin(t * 9), 1.1 + .34 * t - .06 * t * t, .02 * sin(t * 5)], t => .075 - .03 * t + (t > .92 ? .02 : 0), 11, stem, 8); // 꼭지
    k.tube(t => [.1 - .42 * t - .06 * sin(t * 15) * t, 1.22 + .14 * sin(t * 2.6) , .1 * cos(t * 15) * t], .02, 34, '#77a548', 5); k.leaf([.1, 1.24, .03], [.95, .25, .2], nrm([-.2, .8, .5]), .5, .2, .7, leaf, .02);
    for (const y of [.0, .085]) k.tube(t => [.47 * sin(t * TAU), y, .47 * cos(t * TAU)], .047, 32, red, 7);
    for (const s of [-1, 1]) k.tube(t => { const a = t * TAU; return [.2 + s * (.03 + .13 * (1 - cos(a))), .04 + .12 * sin(a) + .05 * (1 - cos(a)), .52]; }, .038, 18, red, 6);
    k.ball([.2, .04, .54], .075, gold, 7); for (const [x, y, z, l] of [[.5, -.26, .74, .34], [.7, -.12, .6, .36]]) { k.tube(t => [mix(.2, x, t), mix(.04, y, t * t), mix(.52, z, sin(t * PI / 2)) + .06 * sin(t * PI)], .028, 9, red, 6); tassel(k, [x, y, z], l, .075, red, gold); } return k.o; };

  /* ---------- 엽전: 가운데가 네모나게 패인 두툼한 구리 돈 ---------- */
  const EIN = .27, EOUT = .47; // 네모 바닥과 네모 가장자리의 반너비
  const coin = (d, deep = .34) => { const r = pow(pow(hypot(d[0], d[1]) / 1.03, 9) + pow(abs(d[2]) / .5, 9), -1 / 9); if (d[2] < .4) return r; const m = pow(pow(abs(d[0]), 9) + pow(abs(d[1]), 9), 1 / 9) / d[2]; return r * (1 - deep * (1 - ease(EIN / .33, EOUT / .5, m))); };
  const COIN = once(() => { const o = [], sq = (m, n) => { for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) { const u = (j + .5) / n * 2 - 1, v = i % 2 ? [m, u * m] : [u * m, m], s = i > 1 ? -1 : 1; o.push(nrm([v[0] * s, v[1] * s, 1])); } }; // 네모를 따라 줄지어 놓는다
    o.push(nrm([0, 0, 1])); sq(.34, 2); sq(.68, 4); sq(.88, 4); sq(1.12, 4); return fill(o, .235, .82, 1300, p => p[2] < 0 || max(abs(p[0]), abs(p[1])) > p[2] * 1.3); });
  const cash = (k, at, R, col, turn, lean = 0) => { const P = [[0, -1], [0, 0], [0, 1], [.25, 1.25], [.4, .8], [.75, .8], [.88, 1.25], [1, .9], [1, -.9], [.88, -1.25], [.75, -.8], [.4, -.8], [.25, -1.25], [0, -1]], ct = cos(turn), st = sin(turn), h = R * .13, spin = v => { const x = v[0] * cos(lean) - v[1] * sin(lean), y = v[0] * sin(lean) + v[1] * cos(lean); return [x * ct + v[2] * st, y, v[2] * ct - x * st]; }; // 작은 엽전: 네모 구멍을 뚫었다
    return k.grid(13, 16, (i, j) => { const q = Math.round(i * 13), a = (j + .0) * TAU + PI / 4, x = sin(a), y = cos(a), s = .3 * R / pow(pow(abs(x), 9) + pow(abs(y), 9), 1 / 9), r = mix(s, R, P[q][0]), A = P[max(0, q - 1)], B = P[min(13, q + 1)], dr = (B[0] - A[0]) * R * .7, dz = (B[1] - A[1]) * h, p = spin([r * x, r * y, P[q][1] * h]); return [[p[0] + at[0], p[1] + at[1], p[2] + at[2]], spin([-dz * x, -dz * y, dr].map(v => -v))]; }, col); };
  const purse = () => { const k = new Kit(), lip = '#e59a5c', red = '#e3263a', gold = '#ffd35a';
    for (const [z, r] of [[.43, .088], [-.43, .08]]) k.tube(t => [.965 * sin(t * TAU), .965 * cos(t * TAU), z], r, 36, lip, 7); // 도드라진 테두리
    k.tube(t => { const a = t * TAU + PI / 4, x = sin(a), y = cos(a), s = .47 / pow(pow(abs(x), 10) + pow(abs(y), 10), .1); return [x * s, y * s, .5]; }, .055, 36, lip, 6); // 네모 테
    for (const s of [-1, 1]) { k.tube(t => { const a = t * TAU; return [s * (.03 + .2 * (1 - cos(a))), 1.16 + .16 * sin(a) + .1 * (1 - cos(a)), .1 + .08 * sin(a * .5)]; }, .046, 22, red, 7); k.tube(t => [s * (.04 + 1.02 * pow(t, .8)), 1.12 + .1 * sin(t * PI) - .62 * t * t * t, .16 + .42 * sin(t * PI * .55)], .034, 14, red, 6); } // 고리 매듭과 늘어뜨린 끈
    k.ball([0, 1.16, .17], [.11, .12, .1], gold, 8); k.tube(t => [0, 1.1 - .12 * t, .1 - .05 * t], .05, 3, red, 6);
    cash(k, [1.07, .33, .55], .2, '#ffc65c', -.35, .2); cash(k, [-1.07, .31, .55], .2, '#d98a4a', .4, -.15); return k.o; };

  /* ---------- 방패연: 방석처럼 바람을 먹은 네모 연 ---------- */
  const KW = .93, KH = 1.1, KD = .5;
  const kite = d => { let r = 1; for (let i = 0; i < 6; i++) { const x = d[0] * r, y = d[1] * r, w = KW * (1 - .075 * cos(min(1, abs(y) / KH) * PI / 2)), h = KH * (1 - .055 * cos(min(1, abs(x) / KW) * PI / 2)), m = pow(pow(abs(d[0]) / w, 12) + pow(abs(d[1]) / h, 12), 1 / 12), z = abs(d[2]) / KD; let a = .3, b = 1.7; for (let j = 0; j < 16; j++) { const t = (a + b) / 2; if (pow(m * t, 3.6) + pow(z * t, 2.3) < 1) a = t; else b = t; } r = (r + a) / 2; } return r * (1 - (d[2] > 0 ? .1 : 0) * exp(-pow(acos(min(1, abs(d[2]))) / .5, 4))); };
  const hem = t => { const n = t * 4, i = floor4(n), u = (n - i) * 2 - 1, c = 1 - .07 * cos(u * PI / 2); return [[u * KW, KH * (1 - .055 * cos(u * PI / 2))], [KW * c, -u * KH], [-u * KW, -KH * (1 - .055 * cos(u * PI / 2))], [-KW * c, u * KH]][i]; }, floor4 = n => min(3, Math.floor(max(0, n) % 4)); // 테두리를 한 바퀴
  const ribbon = (k, at, w, n, col) => k.grid(n, 2, (t, u) => { const p = at(t), q = at(t + .01), g = nrm([0, 1, 2].map(j => q[j] - p[j])), s = nrm(cross(g, [.25, .1, 1])); return [[0, 1, 2].map(j => p[j] + s[j] * (u - .5) * w * (1 - .25 * t)), nrm(cross(s, g))]; }, col);
  const tails = () => { const k = new Kit(), bam = '#d9a95c', C = ['#ff5a7d', '#ffc21f', '#1fa99a', '#3f7bf0'];
    for (let i = 0; i < 4; i++) k.tube(t => { const [x, y] = hem((i + .004 + .98 * t) / 4); return [x, y, 0]; }, .034, 14, bam, 6);
    for (const x of [-1, 1]) for (const y of [-1, 1]) { k.ball([x * KW, y * KH, 0], .072, y > 0 ? C[1] : C[0], 6); if (y > 0) for (const [i, c] of [[0, C[2]], [1, C[0]]]) ribbon(k, t => [x * (KW + .02 + .2 * t + .05 * sin(t * 5 + i)), KH - .06 - (.36 + .1 * i) * t - .03 * i, .04 + .1 * sin(t * 6 + i * 2)], .075, 9, c); }
    [[-.62, -.3, 0], [-.21, -.12, 1], [.21, .12, 3], [.62, .3, 2]].forEach(([x, o, c], i) => { const L = i % 3 ? .74 : .6; ribbon(k, t => [x + o * t + .075 * sin(t * 7.5 + i * 1.3), -1.02 - L * t, .02 + .13 * sin(t * 6.2 + i)], .13, 16, C[c]); }); // 바람에 나풀대는 꼬리
    return k.o; };

  /* ---------- 폭죽: 통통한 종이 통 일곱 개를 묶은 다발 ---------- */
  const TUBE = Array.from({ length: 6 }, (_, i) => { const a = i * PI / 3; return [.65 * sin(a), .65 * cos(a), .56 + .07 * sin(i * 2.4 + .6)]; }).concat([[0, 0, .74]]), TR = .375, LOW = -.72;
  const bundle = d => { let r = .5; for (const [x, z, h] of TUBE) { const A = d[0] * d[0] + d[2] * d[2] + 1e-9, B = d[0] * x + d[2] * z, D = B * B - A * (x * x + z * z - TR * TR); if (D <= 0) continue; const q = sqrt(D), near = (B - q) / A, far = (B + q) / A, top = d[1] > .01 ? h / d[1] : d[1] < -.01 ? LOW / d[1] : 99; if (far < 0 || near > top) continue; r = softMax(r, soft(far, top, .09), .03); } return r; };
  const POPS = once(() => { // 통마다 줄 맞춰 잘게. 윗면과 아랫면의 둥근 모서리에서는 안팎 줄이 나란하다
    const o = [], put = (x, y, z) => { const p = nrm([x, y, z]); if (abs(bundle(p) - hypot(x, y, z)) < .05) o.push(p); };
    TUBE.forEach(([x, z, h], i) => { const a = i * PI / 3; for (let j = 0; j < 12; j++) { const b = a + (j + .5) * PI / 6, u = sin(b), v = cos(b); for (let n = 0; n < 7 && i < 6; n++) put(x + TR * u, mix(LOW + .08, h - .08, n / 6), z + TR * v); if (i > 5) put(TR * u, h - .08, TR * v); put(x + .25 * u, h, z + .25 * v); if (i < 6) put(x + .25 * u, LOW, z + .25 * v); if (j % 3 === 0) put(x + .1 * u, h, z + .1 * v); } });
    return fill(o, .22, .8, 900, p => p[1] < -.6); });
  const fuses = () => { const k = new Kit(), gold = '#ffc93c', C = ['#ffe14d', '#ff8ad0', '#6fe3e0'];
    const at = b => bundle([sin(b), 0, cos(b)]) + .025; k.grid(4, 84, (i, j) => { const b = j * TAU, q = [[-.02, .13], [.016, .115], [.014, 0], [.016, -.115], [-.02, -.13]][Math.round(i * 4)], r = at(b) + q[0], e = .02, dr = at(b + e) - at(b - e), n = nrm([cos(b) * dr, 0, -sin(b) * dr]), t = nrm([sin(b) * r * 2 * e + 0, 0, cos(b) * r * 2 * e]); return [[r * sin(b), -.43 + q[1], r * cos(b)], [t[0] - cos(b) * dr / (2 * e) / r * .8, q[1] * 3, t[2] + sin(b) * dr / (2 * e) / r * .8]]; }, gold); // 금띠
    TUBE.forEach(([x, z, h], i) => { const s = i * 2.1; k.tube(t => [x * (1 + .16 * t) + .05 * sin(t * 6 + s), h - .01 + (i < 6 ? .24 : .32) * t, z * (1 + .16 * t) + .05 * cos(t * 6 + s) - .05], .026, 9, '#fff0c8', 5); const p = [x * 1.16 + .05 * sin(6 + s), h + (i < 6 ? .25 : .33), z * 1.16 + .05 * cos(6 + s) - .05]; for (let j = 0; j < 4; j++) { const b = j / 4 * PI + s, l = j % 2 ? .1 : .14, g = [sin(b), cos(b), .35 * sin(j * 2 + s)]; k.tube(t => [0, 1, 2].map(q => p[q] + g[q] * l * (t * 2 - 1)), t => .006 + .03 * sin(PI * min(1, max(0, t))), 4, C[i % 3], 5); } k.ball(p, .045, '#ffffff', 5); }); // 짧은 심지마다 반짝 불꽃
    for (let i = 0; i < 6; i++) { const b = i * PI / 3, r = at(b) + .015; k.ball([r * sin(b), -.43, r * cos(b)], [.06, .06, .06], '#fff3c4', 4); } return k.o; };

  return [
    { id: 'bokjori', big: ['복조리'], name: '복조리', group: '행운', feel: '대나무 결대로 타다닥', word: ['타다닥!', '빠직!'], rare: 2, radius: jori, soften: 0, fit: 1.24, mid: .36, turn: .55, foot: .55,
      cells: JORI().length, sites: JORI, jitter: .12, still: 1, stretch: [1, 1, 1], seg: 2, jag: .05, thick: .075, crumb: 1.3, crumbSize: .03, pop: 1.15, wobble: 1.1, squish: 1,
      charm: scoop,
      crack: { runs: [4, 7], reach: [.5, 1.5], crush: .2, shatter: .62, speed: 11, inertia: 2.8, wander: .3, vertical: 0, memory: .92, branch: .26, pass: .85, width: .0085 },
      loosen: { reach: .62, area: .25, share: .22, need: .34 }, fx: { shape: 'streak', c: ['#f4d99a', '#ffffff', '#c99a4e'], size: .95, g: .9 },
      look: { wax: '#e2b566', wax2: '#fff0c4', cut: '#fff3d2', jelly: '#fff4e0', glow: '#ffe2b8', rough: .34, metal: 0, bump: .006, freq: 5 }, face: [0, -.06, .32],
      paint: `vec2 p = vec2(r.x * ${F(JC)} - r.y * ${F(JS)}, r.x * ${F(JS)} + r.y * ${F(JC)}) / ${F(JQ)} + .5, c = floor(p), f = fract(p) - .5; float z = mod(c.x + c.y, 2.); vec2 q = z < .5 ? f.yx : f; float n0 = (q.x + .5) * 3., w = fract(n0), s = abs(w - .5) * 2., h = hash(vec3(c, floor(n0) + 3.)), e = smoothstep(.36, .5, abs(q.y)); float side = 1. - smoothstep(.3, .36, abs(r.z)); if (side > .5) { float n = fract(atan(r.x, r.y) * 6.3662); s = abs(n - .5) * 2.; e = 0.; h = .4; q.y = r.z; }
        base = mix(base, uWax2, .55 * h); base = mix(base, vec3(.55, .62, .22), .3 * step(.8, h)); base *= .97 + .05 * sin(w * 40. + h * 20.); base *= (.74 + .34 * sqrt(max(0., 1. - s * s))) * (1. - .42 * e); base = mix(base, vec3(.26, .12, .03), .8 * smoothstep(.86, .97, s)); rough += .15 * s;`,
      flesh: `vec2 q = vec2(a * 3.4, r.y * 4.6); q.x += .5 * mod(floor(q.y), 2.); vec2 c = floor(q); float h = hash(vec3(c, 2.)), t = h * 6.28; vec2 f = (fract(q) - .5) * vec2(length(r.xz) * 1.1 + .1, .9) + (vec2(hash(vec3(c, 5.)), h) - .5) * .24; f = vec2(f.x * cos(t) - f.y * sin(t), f.x * sin(t) + f.y * cos(t)); float d = length(f * vec2(2.1, 1.)) - .2; b = mix(b, h < .3 ? vec3(1., .62, .55) : vec3(1.), calm * .9 * (1. - smoothstep(-.03, .02, d))); b = mix(b, vec3(.93, .72, .46), .55 * calm * (1. - smoothstep(.0, .035, abs(d))));`, // 쌀알
      voice: ({ pad, tone, hiss }) => { // 마른 대오리가 타다닥
        const reed = (o, sr, at, f, a, R) => { tone(o, sr, at, f, f * .96, .011, a); tone(o, sr, at, f * 2.76, f * 2.7, .005, a * .6); return hiss(o, sr, at, .006, a * 1.1, 1600, 6200, R); };
        return { crack: (sr, R) => { const o = pad(sr, .32), n = 5 + (R() * 3 | 0); for (let i = 0, t = 0; i < n; i++) { reed(o, sr, t, 640 + 95 * i + R() * 180, 1.1 * pow(.86, i), R); t += .026 + R() * .013; } return hiss(o, sr, .01, .16, .5, 900, 3200, R, { rip: [70, 40] }); },
          tick: (sr, R) => { const o = pad(sr, .09); for (let i = 0; i < 2; i++) reed(o, sr, i * .024, 1250 + R() * 600, .8, R); return o; },
          snap: (sr, R) => { const o = pad(sr, .24), f = 470 + R() * 160; tone(o, sr, 0, f * 1.4, f, .022, 1.1); reed(o, sr, 0, f * 2.2, 1, R); return tone(o, sr, .035, f * 1.9, f * 1.7, .03, .35, { vib: .06, vr: 38 }); }, // 가닥이 튕긴다
          land: (sr, R) => { const o = pad(sr, .2), f = 880 + R() * 260; [0, .05, .083].forEach((t, i) => reed(o, sr, t, f * (1 + .07 * i), .8 * pow(.6, i), R)); return o; },
          squish: (sr, R) => { const o = pad(sr, .4); hiss(o, sr, 0, .36, .85, 2300, 7200, R, { flat: 1, rip: [120, 260], in: .03, sweep: .75 }); for (let i = 0; i < 9; i++) tone(o, sr, .03 + R() * .28, 2100 + R() * 1500, 1900, .004, .4); const f = 340 + R() * 50; return tone(o, sr, .02, f, f * 1.5, .06, .55); } }; }, // 쌀을 사르르
      special: { name: '복쌀 휘휘 탈탈', kind: 'drill' }, finish: '복 건졌다!',
      scenes: [S('#c22f3a', '#9f1f2b', '#fff6e6', '#4a0a10', '#ffe9d0', -.7, 'none'), S('#1f6f8f', '#145672', '#ffffff', '#072f40', '#dcf1f8', .7, 'wave'), S('#f7d3dc', '#e8a9ba', '#5a1428', '#5a1428', '#ffeaf0', -.4, 'cloud')] },

    { id: 'spintop', big: ['팽이'], name: '팽이', group: '행운', feel: '나이테처럼 빙 둘러 툭', word: ['팽그르!', '도로록!'], rare: 1, radius: spintop, soften: 0, fit: 1.2, mid: -.2, turn: .6, foot: .3,
      cells: RINGS().length, sites: RINGS, jitter: .1, still: 1, stretch: [1, 1, 1], seg: 2, jag: .07, thick: .1, crumb: .7, crumbSize: .034, pop: 1.2, wobble: 1.35, squish: .95, charm: peg,
      crack: { runs: [3, 5], reach: [1, 2.6], crush: .17, shatter: .5, speed: 13, inertia: 2.2, wander: .3, vertical: -1.5, memory: .7, branch: .16, pass: .8, width: .0095 },
      loosen: { reach: .68, area: .3, share: .2, need: .4 }, fx: { shape: 'ring', c: ['#ffd23c', '#ffffff', '#ff6a4d'], size: 1 },
      look: { wax: '#dd9f55', wax2: '#fff2d6', cut: '#ffe3b0', jelly: '#ff8f6b', glow: '#ffd08a', rough: .22, metal: 0, bump: .006, freq: 4 }, face: [.02, -.2, .31],
      paint: `vec3 q = vec3(dot(r, vec3(${LEAN.map(m => F(m[0])).join(', ')})), dot(r, vec3(${LEAN.map(m => F(m[1])).join(', ')})), dot(r, vec3(${LEAN.map(m => F(m[2])).join(', ')}))); float s = length(q.xz), A = atan(q.x, q.z), top = smoothstep(.4, .43, q.y); float g = s + .012 * sin(A * 3. + q.y * 4.); float u = mix(q.y * 1.1 - s * .55, g, top); base *= .9 + .12 * sin(u * 62. + sin(A * 2.) * 1.2) * sin(u * 23.);
        vec3 c1 = vec3(.8, .05, .05), c2 = vec3(1., .62, .05), c3 = vec3(.02, .36, .42); if (top > .5) { float k = floor(g * 7.2); base = k < 2. ? base : k < 3. ? c1 : k < 4. ? uWax2 : k < 5. ? c3 : k < 6. ? c2 : c1; float e = abs(fract(g * 7.2) - .5); base *= 1. - .35 * step(1.5, k) * smoothstep(.42, .5, e); }
        else { base = mix(base, c1, step(.31, q.y)); base = mix(base, c2, step(.23, q.y) * step(q.y, .31)); base = mix(base, c3, step(abs(q.y + .47), .06)); base = mix(base, uWax2, step(abs(q.y + .56), .03)); base = mix(base, c1, step(q.y, -1.02)); float e = min(min(abs(q.y - .23), abs(q.y - .31)), min(abs(q.y + .41), abs(q.y + .59))); base *= 1. - .45 * (1. - smoothstep(.006, .014 + px, e)); }`,
      flesh: `float R = length(r.xy - vec2(.02, -.2)), t = atan(r.x - .02, r.y + .2), z = r.z > 0. ? t : -t; float s = sin(z * 5. + R * 7.5); b = mix(b, vec3(1., .95, .82), .85 * calm * smoothstep(-.18, .18, s)); b = mix(b, vec3(1., .72, .2), .6 * calm * (1. - smoothstep(.12, .22, abs(s))));`, // 막대사탕 소용돌이
      voice: ({ pad, tone, hiss }) => { // 단단한 나무가 도르르
        const knock = (o, sr, at, f, a, R) => { tone(o, sr, at, f, f * .97, .024, a); tone(o, sr, at, f * 2.52, f * 2.5, .01, a * .6); return hiss(o, sr, at, .005, a * .8, 900, 5200, R); };
        return { crack: (sr, R) => { const o = pad(sr, .42), f = 270 + R() * 60; knock(o, sr, 0, f, 1.2, R); for (let i = 0, t = .06; i < 6; i++) { knock(o, sr, t, f * (1.7 + .05 * i), .42 * pow(.84, i), R); t += .046 * pow(.9, i); } return o; }, // 탁, 도로로록
          tick: (sr, R) => { const o = pad(sr, .1), f = 780 + R() * 240; for (let i = 0; i < 3; i++) knock(o, sr, i * .02, f * (1 + .06 * i), .7, R); return o; },
          snap: (sr, R) => { const o = pad(sr, .3), f = 390 + R() * 130; knock(o, sr, 0, f, 1.1, R); return knock(o, sr, .055 + R() * .015, f * 1.34, .7, R); },
          land: (sr, R) => { const o = pad(sr, .5), f = 520 + R() * 140; for (let i = 0, t = 0; i < 7; i++) { knock(o, sr, t, f * (1 + .02 * i), .8 * pow(.78, i), R); t += .1 * pow(.8, i); } return o; }, // 넘어지며 또르르
          squish: (sr, R, i) => { const o = pad(sr, .46), f = 250 + R() * 40 + (i % 3) * 45; tone(o, sr, 0, f, f, .1, 1, { len: .44, am: .7, ar: 19, round: .6, path: u => f * (1 + .85 * sin(PI * pow(u, .8))) }); tone(o, sr, 0, f * 2, f * 2, .1, .35, { len: .44, am: .7, ar: 19, round: .7, path: u => f * 2 * (1 + .85 * sin(PI * pow(u, .8))) }); return hiss(o, sr, 0, .42, .4, 500, 1900, R, { flat: 1, in: .05 }); } }; }, // 위이잉 돈다
      special: { name: '어질어질 뱅뱅', kind: 'spin' }, finish: '핑 돌았다!',
      scenes: [S('#2f9e8f', '#1c8072', '#04201c', '#06392f', '#daf5ef', -.7, 'dots'), S('#5a56c9', '#4440a8', '#ffffff', '#1c1a5c', '#e6e5ff', .7, 'none'), S('#ffc6d8', '#f09ab6', '#56102a', '#7a1712', '#ffe8dc', -.4, 'wave')] },

    { id: 'gourd', big: ['호리', '병박'], name: '호리병박', group: '행운', feel: '마른 박이 딱! 쪼개져요', word: ['딱!', '또각!'], rare: 2, radius: gourd, soften: 0, fit: 1.22, mid: .1, turn: .6, foot: .6,
      cells: 330, jitter: 1.1, stretch: [1, .62, 1], seg: 3, jag: .2, thick: .085, crumb: .8, crumbSize: .032, pop: 1, wobble: .8, squish: 1, charm: cordage,
      crack: { runs: [2, 4], reach: [1.6, 3.2], crush: .13, shatter: .42, speed: 19, inertia: 1.7, wander: .4, vertical: 1.2, memory: .7, branch: .2, pass: .85, width: .0085 },
      loosen: { reach: .7, area: .34, share: .17, need: .62 }, fx: { shape: 'petal', c: ['#ffffff', '#e8f7b8', '#ffcf4a'], size: 1 },
      look: { wax: '#d08a2c', wax2: '#f3cd78', cut: '#fff0c8', jelly: '#a6e36a', glow: '#e4ffa8', rough: .14, metal: 0, bump: .01, freq: 3 }, face: [0, -.56, .31],
      paint: `float s = wob(r * 1.4).y * .5 + .5; base = mix(base, uWax2, .5 * smoothstep(.35, .95, s) + .3 * smoothstep(-.5, -1.1, r.y)); base = mix(base, vec3(.36, .13, .02), .5 * smoothstep(.75, 1.15, r.y) + .22 * (1. - smoothstep(.0, .3, abs(r.y - .04)))); vec3 c = floor(r * 9.), f = fract(r * 9.) - .5; float h = hash(c); base = mix(base, base * vec3(.66, .55, .42), .7 * step(.62, h) * (1. - smoothstep(.1, .24, length(f + (h - .8) * .5)))); base *= .96 + .05 * sin(a * 26. + 3. * sin(r.y * 5. + a * 2.));`,
      flesh: `vec2 q = vec2(a * 2.4, r.y * 3.3); q.x += .5 * mod(floor(q.y), 2.); vec2 c = floor(q); float h = hash(vec3(c, 7.)); vec2 f = (fract(q) - .5) * vec2(length(r.xz) * 1.35 + .12, 1.) + (vec2(hash(vec3(c, 5.)), h) - .5) * .16; float t = atan(f.x, f.y) + h * 5., R = length(f), d = R - .15 - .06 * cos(t * 5.); b = mix(b, b * vec3(.72, .88, .5), .5 * smoothstep(.2, 1., sin(a * 8. + sin(r.y * 6.)))); b = mix(b, vec3(1., 1., .96), .95 * calm * step(.22, h) * (1. - smoothstep(-.02, .025, d))); b = mix(b, vec3(1., .74, .1), calm * step(.22, h) * (1. - smoothstep(.03, .06, R)));`, // 하얀 박꽃
      voice: ({ pad, tone, hiss, mouth }) => { // 속이 빈 마른 박
        const hollow = (o, sr, at, f, a, R) => { tone(o, sr, at, f * 1.06, f, .042, a); tone(o, sr, at, f * 1.62, f * 1.6, .02, a * .5); tone(o, sr, at, f * 4.4, f * 4.2, .005, a * .55); return hiss(o, sr, at, .004, a * .9, 1200, 5200, R); };
        return { crack: (sr, R) => { const o = pad(sr, .4), f = 430 + R() * 90; hollow(o, sr, 0, f, 1.2, R); hiss(o, sr, .012, .17, 1, 800, 3000, R, { rip: [46, 24], sweep: .6 }); return hollow(o, sr, .1 + R() * .02, f * .82, .55, R); },
          tick: (sr, R) => { const o = pad(sr, .1), f = 1050 + R() * 380; return hollow(o, sr, 0, f, .9, R); },
          snap: (sr, R) => { const o = pad(sr, .34), f = 560 + R() * 160; hollow(o, sr, 0, f, 1.1, R); return hollow(o, sr, .07, f * 1.19, .75, R); }, // 또각
          land: (sr, R) => { const o = pad(sr, .36), f = 640 + R() * 180; [0, .095, .155, .19].forEach((t, i) => hollow(o, sr, t, f * (1 + .05 * i), .85 * pow(.58, i), R)); return o; },
          squish: (sr, R, i) => { const o = pad(sr, .44), f = 210 + R() * 30; for (let k = 0; k < 4; k++) { const t = k * .085, g = f * (1.25 + k * .22); tone(o, sr, t, g, g * 1.9, .03, .9 - k * .12, { in: .004 }); } return mouth(o, sr, [[420, 760, 3, 1.4], [1100, 1500, 5, .6]]); } }; }, // 병에서 물이 꼴꼴꼴
      special: { name: '슬근슬근 톱질', kind: 'split' }, finish: '대박!',
      scenes: [S('#8fd0e8', '#5fb0d0', '#062c3c', '#5a1016', '#e6f6fc', -.7, 'cloud'), S('#b8325a', '#961f45', '#ffffff', '#470a20', '#ffe4ec', .7, 'none'), S('#25614a', '#174a37', '#ffffff', '#082a1e', '#daf3e8', -.4, 'stripe')] },

    { id: 'yeopjeon', big: ['엽전'], name: '엽전', group: '행운', feel: '구리 조각이 짤랑짤랑', word: ['짤랑!', '쨍강!'], rare: 1, radius: d => coin(d), inner: d => coin(d, .4) * .985, soften: 0, fit: 1.26, mid: .16, turn: .5, foot: .5,
      cells: COIN().length, sites: COIN, jitter: .1, still: 1, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .07, crumb: .3, crumbSize: .03, pop: 1.55, wobble: 1.2, squish: .9, charm: purse,
      crack: { runs: [4, 6], reach: [.6, 1.6], crush: .2, shatter: .6, speed: 21, inertia: 3, wander: .15, vertical: 0, memory: .93, branch: .18, pass: .9, width: .0075 },
      loosen: { reach: .72, area: .34, share: .22, need: .24 }, fx: { shape: 'coin', c: ['#e59a5c', '#ffd08a', '#ffc53a'], size: 1.1 },
      look: { wax: '#de8240', wax2: '#5fb39a', cut: '#ffd9ae', jelly: '#58d8bd', glow: '#c8fff0', rough: .24, metal: .8, bump: .006, freq: 4, shiny: .6 }, face: [0, .0, .29],
      paint: `vec2 p = r.xy, q = abs(p); float R = length(p), m = max(q.x, q.y); if (abs(r.z) > .2) { float n = wob(r * 6.5 + 2.).x * wob(r * 4.1).y * .5 + .5, old = .42 * smoothstep(.55, .95, n) * smoothstep(.95, .5, R); if (r.z > 0.) { float in_ = 1. - smoothstep(.27, .46, m); base *= 1. - .84 * in_; metal *= 1. - .8 * in_; old *= 1. - in_; } base = mix(base, uWax2 * .55, old); metal *= 1. - .6 * old; rough += .25 * old;
        float d; if (q.x > q.y) { vec2 u = vec2(q.x - .69, p.y); d = min(length(u - vec2(0., .03)) - .085, min(length(u - vec2(-.08, -.03)) - .06, length(u - vec2(.08, -.03)) - .06)); d = abs(d) - .014; d = min(d, length(u - vec2(0., .01)) - .022); } else { vec2 u = vec2(p.x, q.y - .69); d = min(length(u) - .05, length(vec2(abs(u.x) - .13, u.y + .015)) - .036); } d = min(d, length(q - vec2(.52)) - .034);
        base = mix(base, base * .3 + vec3(.0, .03, .02), .85 * (1. - smoothstep(-px, px, d))); base = mix(base, vec3(1., .72, .42), .5 * (1. - smoothstep(.0, .016, abs(d - .016)))); } else base *= .8 + .2 * smoothstep(.0, .3, abs(sin(a * 26.)));`,
      flesh: `vec2 q = vec2(a * 2.7, r.y * 3.6); q.x += .5 * mod(floor(q.y), 2.); vec2 c = floor(q); float h = hash(vec3(c, 3.)); vec2 f = (fract(q) - .5) * vec2(length(r.xz) * 1.25 + .1, .95); if (r.z > .2) { q = r.xy * 3.3 + .5; c = floor(q); h = hash(vec3(c, 3.)); f = fract(q) - .5; } f += (vec2(hash(vec3(c, 5.)), h) - .5) * .2; float R = length(f), s = max(abs(f.x), abs(f.y)), z = .2 + .08 * h, d = max(R - z, .065 - s); b = mix(b, vec3(1., .86, .36), calm * .92 * step(.2, h) * (1. - smoothstep(-.02, .025, d))); b = mix(b, vec3(.95, .6, .12), .7 * calm * step(.2, h) * (1. - smoothstep(.0, .03, abs(d + .02))));`, // 조그만 엽전들
      voice: ({ pad, tone, hiss, PENTA }) => { // 손바닥에서 구리 돈이 짤랑
        const jing = (o, sr, at, f, d, a, R) => { for (const [r, g, q] of [[1, .8, 1], [1.51, .55, .8], [2.67, .6, .55], [4.18, .35, .3]]) tone(o, sr, at, f * r * (1 + (R() - .5) * .014), f * r, d * q, a * g); return hiss(o, sr, at, .003, a * .7, 4000, 12000, R); };
        return { crack: (sr, R) => { const o = pad(sr, .5), f = 1180 + R() * 260; jing(o, sr, 0, f, .07, 1, R); tone(o, sr, 0, 390 + R() * 60, 370, .03, .6); for (let i = 0; i < 3; i++) jing(o, sr, .05 + i * .045 + R() * .015, f * (1.12 + .16 * i + R() * .1), .04, .55 - i * .1, R); return o; },
          tick: (sr, R) => { const o = pad(sr, .12); return jing(o, sr, 0, 2500 + R() * 900, .014, .8, R); },
          snap: (sr, R) => { const o = pad(sr, .5), f = 1600 + R() * 500; jing(o, sr, 0, f, .08, .9, R); return jing(o, sr, .06 + R() * .02, f * 1.19, .06, .7, R); },
          land: (sr, R) => { const o = pad(sr, .62), f = 1350 + R() * 450; for (let i = 0, t = 0; i < 7; i++) { jing(o, sr, t, f * (1 + .012 * i), .02, .85 * pow(.8, i), R); t += .115 * pow(.79, i); } return o; }, // 바닥에서 맴돌다 멎는다
          squish: (sr, R, i) => { const o = pad(sr, .5); for (const [t, n] of [[0, 4], [.085, 7]]) { const f = PENTA[(n + i) % 9] * 1.5; tone(o, sr, t, f, f, t ? .11 : .03, .8); tone(o, sr, t, f * 3.01, f * 3.01, t ? .04 : .012, .25); } const f = 280 + R() * 50; return tone(o, sr, 0, f, f * 2.1, .035, .7); } }; }, // 띠링, 받았다
      special: { name: '쌈짓돈 촤르르', kind: 'ring' }, finish: '쏠쏠하다!',
      scenes: [S('#155e63', '#0d474b', '#ffffff', '#06292c', '#d8f1f0', -.7, 'coins'), S('#d6edb0', '#aecf78', '#22370a', '#7a1420', '#ffe9e2', .7, 'none'), S('#4b3f8f', '#372d70', '#ffffff', '#1c1545', '#e9e4ff', -.4, 'dots')] },

    { id: 'kite', big: ['방패연'], name: '방패연', group: '행운', feel: '팽팽한 종이가 팡 찢겨요', word: ['팡!', '파르르!'], rare: 1, radius: kite, inner: d => kite(d) * .972, soften: 0, fit: 1.24, mid: -.3, turn: .55, foot: .5,
      cells: 250, jitter: 1.6, stretch: [1, .8, 1], seg: 4, jag: .42, thick: .034, crumb: .35, crumbSize: .026, pop: 1.25, wobble: 1.5, squish: 1.25, charm: tails,
      crack: { runs: [2, 4], reach: [1.1, 2.5], crush: .12, shatter: .3, speed: 9, inertia: 1.5, wander: .8, vertical: .5, memory: .72, branch: .2, pass: .8, width: .007, curl: .3 },
      loosen: { reach: .8, area: .46, share: .15, need: .6 }, fx: { shape: 'paper', c: ['#ffffff', '#ff5a7d', '#ffc21f', '#1fa99a'], size: 1.1, g: .35 },
      look: { wax: '#fdf6e4', wax2: '#1fa99a', cut: '#ffffff', jelly: '#7fcbff', glow: '#d6f2ff', rough: .6, metal: 0, bump: .012, freq: 5 }, face: [0, .02, .31],
      paint: `vec2 p = r.xy; base *= .97 + .03 * wob(vec3(r.xy * 9., r.z * 4.)).x; base = mix(base, vec3(.8, .68, .48), .45 * (1. - smoothstep(.0, .03, abs(abs(fract(r.x * 5. + wob(r * 2.).y * .4) - .5) - .02))) * step(.7, hash(floor(vec3(r.x * 5., r.y * 7., r.z * 3.))))); float X = abs(abs(p.x) - abs(p.y) * .845); base = mix(base, vec3(.86, .73, .5), .5 * (1. - smoothstep(.012, .03, X)));
        float y = abs(p.y); if (y > .56) { float u = (p.x + .93) / 1.86 * 9., k = mod(floor(u + (p.y < 0. ? 2. : 0.)), 5.); vec3 c = k < 1. ? vec3(.93, .1, .2) : k < 2. ? vec3(1., .56, .02) : k < 3. ? vec3(.02, .4, .33) : k < 4. ? vec3(.05, .2, .82) : vec3(.95, .3, .55); float e = smoothstep(.56 - px, .56 + px, y) * (1. - smoothstep(.86 - px, .86 + px, y)); base = mix(base, c, e * smoothstep(.0, .06, abs(fract(u) - .5) * -1. + .47)); base = mix(base, uWax2 * .75, 1. - smoothstep(.012, .012 + px, min(abs(y - .575), abs(y - .86)))); }
        float R = length(p - vec2(0., .02)); base = mix(base, uWax2, 1. - smoothstep(.43 - px, .43 + px, R)); base = mix(base, vec3(1., .97, .88), 1. - smoothstep(.36 - px, .36 + px, R)); base = mix(base, vec3(1., .6, .04), 1. - smoothstep(.29 - px, .29 + px, R));`,
      flesh: `b = mix(b, vec3(1., .82, .86), .6 * (1. - smoothstep(-1., -.2, r.y))); vec2 q = r.xy * vec2(2.3, 3.) + vec2(.1, .35); q.x += .5 * mod(floor(q.y), 2.); vec2 c = floor(q); float h = hash(vec3(c, r.z > 0. ? 2. : 5.)); vec2 f = (fract(q) - .5) / vec2(2.3, 3.) + (vec2(h, hash(vec3(c, 6.))) - .5) * .08; float d = min(length(f - vec2(0., .012)) - .06, min(length(f - vec2(-.07, -.012)) - .04, length(f - vec2(.07, -.012)) - .042)); d = max(d, -f.y - .045); b = mix(b, vec3(1.), .95 * calm * step(.25, h) * (1. - smoothstep(-.006, .008, d)));`, // 뭉게구름
      voice: ({ pad, tone, hiss }) => { // 북처럼 팽팽한 한지
        const skin = (o, sr, at, f, a, R) => { tone(o, sr, at, f * 1.7, f, .03, a); tone(o, sr, at, f * 2.9, f * 1.9, .014, a * .6); return hiss(o, sr, at, .02, a * 1.3, 1400, 8000, R); };
        const flap = (o, sr, at, len, a, r0, r1, R) => hiss(o, sr, at, len, a, 700, 3600, R, { rip: [r0, r1], in: .003 }); // 종이가 바람에 떤다
        return { crack: (sr, R) => { const o = pad(sr, .4); skin(o, sr, 0, 230 + R() * 50, 1.3, R); hiss(o, sr, .02, .13, 1.1, 1800, 7600, R, { rip: [210, 330], flat: 1, sweep: 1.5 }); return flap(o, sr, .14, .24, 1, 34, 20, R); },
          tick: (sr, R) => { const o = pad(sr, .1); return hiss(o, sr, 0, .08, 1, 2600, 9000, R, { rip: [260, 380], flat: 1, sweep: 1.3 }); },
          snap: (sr, R) => { const o = pad(sr, .32); skin(o, sr, 0, 340 + R() * 90, 1, R); return flap(o, sr, .04, .26, 1.2, 46, 26, R); },
          land: (sr, R) => { const o = pad(sr, .24); flap(o, sr, 0, .2, 1, 30, 16, R); return hiss(o, sr, 0, .05, .6, 500, 2200, R, { in: .01 }); }, // 사락 내려앉는다
          squish: (sr, R) => { const o = pad(sr, .5), f = 620 + R() * 120; hiss(o, sr, 0, .46, 1, 500, 1700, R, { flat: 1, in: .08, sweep: 1.7 }); return tone(o, sr, .04, f, f, .1, .5, { len: .4, round: 1, in: .03, path: u => f * (1 + .7 * sin(PI * pow(u, 1.4))), vib: .008, vr: 6 }); } }; }, // 휘이 바람을 탄다
      special: { name: '방구멍 뿌웅', kind: 'pop' }, finish: '훨훨 난다!',
      scenes: [S('#3f8fe0', '#2873c2', '#06182e', '#0b2f5c', '#e0f0ff', -.7, 'cloud'), S('#f2784b', '#d95c2e', '#2e0d02', '#5a1a06', '#ffe8dd', .7, 'wave'), S('#2f7d5b', '#206246', '#ffffff', '#0a3322', '#dcf4e8', -.4, 'none')] },

    { id: 'cracker', big: ['폭죽'], name: '폭죽', group: '행운', feel: '따다닥 연달아 터져요', word: ['따다닥!', '펑펑!'], rare: 3, radius: bundle, soften: 0, fit: 1.22, mid: .12, turn: .6, foot: .8,
      cells: POPS().length, sites: POPS, jitter: .16, still: 1, stretch: [1, 1, 1], seg: 2, jag: .13, thick: .055, crumb: 3.6, crumbSize: .03, pop: 1.75, wobble: 1.4, squish: 1.1, charm: fuses,
      crack: { runs: [6, 9], reach: [.3, .9], crush: .25, shatter: .82, speed: 5, inertia: 1, wander: 1.1, vertical: .3, memory: .45, branch: .3, pass: .5, width: .0085 },
      loosen: { reach: .62, area: .2, share: .22, need: .32 }, fx: { shape: 'burst', c: ['#ffe14d', '#ff8ad0', '#ffffff', '#6fe3e0'], size: 1.35, g: .4 },
      look: { wax: '#e3202c', wax2: '#ffcf4a', cut: '#ffd9c2', jelly: '#ff8fd0', glow: '#ffe0a0', rough: .3, metal: 0, bump: .006, freq: 5 }, face: [0, .06, .29],
      paint: `float K = floor(a / 1.0472 + .5), h = .56 + .07 * sin(mod(K + 6., 6.) * 2.4 + .6), A = K * 1.0472; vec2 c = .65 * vec2(sin(A), cos(A)); if (length(r.xz) < (r.y > .65 ? .42 : .34)) { c = vec2(0.); h = .74; K = 7.; } float R = length(r.xz - c), top = smoothstep(-.035, -.015, r.y - h); vec3 dye = mod(K + 7., 3.) < .5 ? uWax : mod(K + 7., 3.) < 1.5 ? vec3(.62, .0, .05) : vec3(.88, .05, .015); base = dye;
        float y = r.y - (h - .13), g = 1. - smoothstep(.05 - px, .05 + px, abs(y)); g = max(g, 1. - smoothstep(.012, .012 + px, abs(y + .09))); vec2 f = vec2((a - A) * .98, r.y + .02); vec2 q = abs(vec2(fract(f.x * 5.5 + .5 * mod(floor(r.y * 6. + .5), 2.)) - .5, fract(r.y * 6. + .5) - .5)); g = max(g, step(r.y, h - .27) * (1. - smoothstep(.1, .1 + px * 7., q.x + q.y))); g *= 1. - top;
        base = mix(base, uWax2, g); metal = max(metal, .55 * g); if (top > .0) { vec3 cap = mod(K + 7., 3.) < .5 ? vec3(1., .5, .05) : mod(K + 7., 3.) < 1.5 ? vec3(.05, .5, .52) : vec3(1., .32, .55); vec3 e = mix(cap, uWax2, smoothstep(.2, .2 + px, R)); e = mix(e, dye, smoothstep(.27, .27 + px, R)); e = mix(vec3(1., .95, .8), e, smoothstep(.07, .07 + px, R)); base = mix(base, e, top); }`,
      flesh: `vec2 q = vec2(a * 2.4, r.y * 2.9); q.x += .5 * mod(floor(q.y), 2.); vec2 c = floor(q); float h = hash(vec3(c, 4.)); vec2 f = (fract(q) - .5) * vec2(length(r.xz) * 1.2 + .1, 1.) + (vec2(hash(vec3(c, 5.)), h) - .5) * .16; float t = atan(f.x, f.y) + h * 4., R = length(f), z = .17 + .1 * h, u = abs(sin(t * 4.)) * R * .28, d = max(u - .013, max(R - z, .05 - R)); vec2 w = vec2(abs(sin(t * 4.)) * z * .28, R - z - .03); d = min(d, length(w) - .02); d = min(d, R - .025); vec3 k = h < .35 ? vec3(1., .9, .25) : h < .7 ? vec3(1.) : vec3(.4, .95, .95); b = mix(b, k, calm * (1. - smoothstep(-.006, .01, d)));`, // 작은 불꽃놀이
      voice: ({ pad, tone, hiss }) => { // 종이 통이 따다다닥
        const bang = (o, sr, at, f, a, R) => { hiss(o, sr, at, .022, a * 1.6, 500, 7500, R, { in: .0004 }); hiss(o, sr, at + .004, .06, a * .4, 250, 1600, R); return tone(o, sr, at, f * 2.4, f, .012, a * .9); };
        return { crack: (sr, R) => { const o = pad(sr, .52), n = 8 + (R() * 3 | 0); for (let i = 0, t = 0; i < n; i++) { bang(o, sr, t, 260 + R() * 220, i ? .4 + R() * .6 : 1.2, R); t += .02 + R() * .04; } return o; },
          tick: (sr, R) => { const o = pad(sr, .12); hiss(o, sr, 0, .11, .8, 3200, 11000, R, { rip: [170, 60], flat: 1 }); return hiss(o, sr, R() * .05, .006, .8, 1500, 8000, R); }, // 심지가 치직
          snap: (sr, R) => { const o = pad(sr, .28); bang(o, sr, 0, 190 + R() * 60, 1.3, R); bang(o, sr, .05 + R() * .02, 320 + R() * 80, .7, R); return bang(o, sr, .1 + R() * .03, 380, .45, R); },
          land: (sr, R) => { const o = pad(sr, .16); hiss(o, sr, 0, .03, 1, 700, 3600, R); tone(o, sr, 0, 420 + R() * 90, 260, .012, .7); return hiss(o, sr, .05, .02, .5, 900, 4200, R); },
          squish: (sr, R) => { const o = pad(sr, .52), f = 900 + R() * 200; tone(o, sr, 0, f, f, .1, .75, { len: .25, round: .5, path: u => f * (1 + 1.5 * u), vib: .012, vr: 28 }); hiss(o, sr, .25, .05, 1, 400, 5200, R); tone(o, sr, .25, 300, 120, .03, .9); for (let i = 0; i < 9; i++) tone(o, sr, .28 + R() * .18, 2600 + R() * 2600, 2400, .012, .35); return o; } }; }, // 피유웅 팡
      special: { name: '따다다닥 잔치', kind: 'rain' }, finish: '깜짝이야!',
      scenes: [S('#26307f', '#19215f', '#ffffff', '#0f1442', '#e4e8ff', -.7, 'confetti'), S('#ffd65a', '#f0ba22', '#452e00', '#7a0f18', '#fff0cc', .7, 'none'), S('#a9e4d6', '#74c9b5', '#4a0a14', '#7a0f18', '#ffece0', -.4, 'dots')] }
  ];
});
