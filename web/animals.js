/* 포춘 왁뿌: 십이지 동물 볼 묶음. 양은 balls.js에 살고 나머지 열한 마리가 여기 산다. 속살은 저마다 좋아하는 것이다 */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, acos, atan2 } = Math;
  const { TAU, ease, mix, soft, softMax, nrm, dot, cross, angle, fib, egg, flat, Kit, S } = T;

  /* ---------- 같이 쓰는 연장 ---------- */
  const DUST = fib(8000), spread = (n, w, M = [1, 1, 1]) => { // 귀처럼 얇은 데는 촘촘히, 뺨은 성기게 조각 자리를 뿌린다. M: 결(stretch)
    let got; return () => { if (got) return got; const W = DUST.map(p => w(nrm(p.map((x, i) => x / M[i])))), far = new Float32Array(DUST.length).fill(9); let k = 40; got = []; while (got.length < n) { const p = DUST[k]; got.push(p); let b = -1; for (let i = 0; i < far.length; i++) { const q = DUST[i], d = (1 - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]) * W[i] * W[i]; if (d < far[i]) far[i] = d; if (far[i] > b) { b = far[i]; k = i; } } } return got; };
  };
  const both = p => [p, [-p[0], p[1], p[2]]], near = (d, L) => { let a = 9; for (const p of L) a = min(a, angle(d, p)); return a; };
  const roll = (d, t) => { const c = cos(t), s = sin(t); return [d[0] * c + d[1] * s, d[1] * c - d[0] * s, d[2]]; }; // 앞에서 봤을 때 t만큼 돌린다
  const lobe = (d, c, R, t = 0) => t ? egg(roll(d, t), roll(c, t), R) : egg(d, c, R); // 붙은 덩어리 하나
  const side = (d, f) => f([abs(d[0]), d[1], d[2]]); // 양쪽에 똑같이
  const horn = (d, e, w, h, p = 1) => h * pow(max(0, 1 - angle(d, e) / w), p); // 뾰족하게 솟은 것
  const sickle = (k, at, a, bend, long, wide, lean, col) => { // 앞에서 보이게 옆으로 휘는 깃털 한 장. a: 처음 기울기, bend: 휘는 각도
    const g = t => a + bend * t, mid = t => [at[0] + long / bend * (cos(a) - cos(g(t))), at[1] + long / bend * (sin(g(t)) - sin(a)), at[2] - lean * t];
    for (const z of [1, -1]) k.grid(11, 4, (t, u) => { const m = mid(t), c = u * 2 - 1, w = wide * pow(sin(PI * (.05 + .945 * pow(t, 1.5))), .75) * c, x = cos(g(t)), y = -sin(g(t)); return [[m[0] + x * w, m[1] + y * w, m[2] + z * .05 * (1 - c * c)], [x * c * .7, y * c * .7, z]]; }, col); return k;
  };
  // 무늬 연장: F는 셰이더 숫자, oval은 앞에서 본 타원 칠, lips는 잠든 입
  const F = x => (+x).toFixed(4), C = h => 'vec3(' + T.lin(h).map(F).join() + ')';
  const oval = (p, x, y, a, b) => `(1. - smoothstep(-px, px, (length((${p} - vec2(${F(x)}, ${F(y)})) / vec2(${F(a)}, ${F(b)})) - 1.) * ${F(min(a, b))}))`;
  const lips = (y, w, t, c) => `{ vec2 l = vec2(abs(r.x) - ${F(w)}, r.y - ${F(y)}); base = mix(base, ${c}, step(.3, r.z) * (1. - smoothstep(-px, px, max(abs(length(l) - ${F(w)}) - ${F(t)}, l.y)))); }`;
  const grin = (y, w, t, c) => `{ vec2 l = vec2(r.x, r.y - ${F(y)}); base = mix(base, ${c}, step(.3, r.z) * (1. - smoothstep(-px, px, max(abs(length(l) - ${F(w)}) - ${F(t)}, l.y + ${F(w * .25)})))); }`;
  const Q = 'vec2 q = vec2(abs(r.x), r.y); float z = step(.2, r.z);';
  const P = 'vec2 p = (r.xy - uFace.xy) / uFace.z; float z = step(.2, r.z), pp = px / uFace.z;'; // 속살에서 얼굴 자리

  /* ---------- 쥐: 옆으로 활짝 열린 귀, 통통한 볼, 뾰족한 코 ---------- */
  const RE = both(nrm([.8, .5, 0]));
  const rat = (d, k = 0) => {
    let r = egg(d, [0, -.2, 0], [1.0, .66, .8]); r = softMax(r, egg(d, [0, .1, 0], [.62, .6, .66]), .25); r = softMax(r, egg(d, [0, -.26, .4 - k], [.34, .26, .68]), .16);
    return flat(max(r, side(d, e => lobe(e, [.8, .52, -.04], [.36 - k * .6, .5 - k * .6, .19 - k], -.75) - .07 * exp(-pow(angle(e, nrm([.8, .5, .16])) / .22, 4)) * (1 - k * 3))), d, .82, .1);
  };
  const ratOn = () => { const k = new Kit(); k.tube(t => [.16 + 1.09 * sin(t * 1.7) + .06 * sin(t * 9), -.58 - .14 * sin(min(1, t * 3) * PI / 2) + .1 * sin(t * 6) * t + .64 * t * t * t, -.46 - .16 * sin(min(1, t * 4) * PI) + .41 * t], t => .062 * (1 - t * .7), 30, '#f29cb0', 8); for (const s of [-1, 1]) for (const i of [-1, 1]) k.tube(t => [s * (.26 + .5 * t), -.27 + i * .05 + i * .1 * t - .06 * t * t, .86 - .16 * t], t => .011 * (1 - t * .6), 6, '#f7fbff', 5); return k.o; };

  /* ---------- 소: 옆으로 뻗은 뿔, 넓은 주둥이 ---------- */
  const OE = both(nrm([1, .2, -.02]));
  const ox = (d, k = 0) => {
    let r = egg(d, [0, .0, 0], [.84, .8, .8]); r = softMax(r, egg(d, [0, -.36, .34 - k * 3], [.62, .36, .58]), .14); r = softMax(r, egg(d, [0, .62, .24], [.3, .2, .28]), .12);
    return flat(max(r, side(d, e => lobe(e, [.98, .16, -.03], [.38 - k * .3, .19 - k * .6, .17 - k], .18) - .05 * exp(-pow(angle(e, nrm([1, .14, .14])) / .16, 4)) * (1 - k * 3))), d, .82, .1);
  };
  const oxOn = () => { const k = new Kit(); for (const s of [-1, 1]) { const at = t => [s * (.2 + .98 * sin(t * 1.3)), .46 + .2 * t + .52 * t * t * t, .02]; k.tube(t => at(t * .76), t => .165 - .07 * t, 16, '#fff0d2', 12); k.tube(t => at(.74 + t * .26), t => .099 * pow(1.02 - t, .7), 9, '#7d5a48', 12); } return k.o; };

  /* ---------- 호랑이: 동그란 귀, 삐죽삐죽 볼털 ---------- */
  const TE = both(nrm([.66, .76, -.02])), TC = [[1, .06, .02], [1, -.24, .06], [.86, -.54, .1]].map(nrm).flatMap(both), TM = [.6, 1, .6];
  const tiger = (d, k = 0) => {
    let r = egg(d, [0, -.04, 0], [.96, .82, .84]); r = softMax(r, side(d, e => egg(e, [.15, -.27, .5 - k * 2], [.24, .2, .46])), .1);
    let f = 0; for (const e of TC) f = max(f, horn(d, e, .2, .36 - k, 1.05)); r += f;
    return flat(max(r, side(d, e => lobe(e, [.62, .74, -.03], [.31 - k * .5, .31 - k * .5, .19 - k]) - .06 * exp(-pow(angle(e, nrm([.62, .72, .16])) / .17, 4)) * (1 - k * 3))), d, .82, .1);
  };
  const tigerOn = () => { const k = new Kit(); k.tube(t => [-.2 - 1.02 * sin(t * 1.9) - .1 * t, -.5 + 1.67 * t * t - .49 * t, -.52 + .1 * t - .2 * sin(t * PI)], .085, 26, '#ff8a1f', 9); for (const u of [.52, .68, .84]) k.tube(t => { const v = u + t * .055; return [-.2 - 1.02 * sin(v * 1.9) - .1 * v, -.5 + 1.67 * v * v - .49 * v, -.52 + .1 * v - .2 * sin(v * PI)]; }, .092, 3, '#3a1d33', 9); k.ball([-1.26, .68, -.42], .1, '#3a1d33', 9); return k.o; };

  /* ---------- 토끼: 길게 선 귀 ---------- */
  const BE = both(nrm([.3, 1.1, 0]));
  const rabbit = (d, k = 0) => {
    let r = egg(d, [0, -.12, 0], [.9, .74, .8]); r = softMax(r, side(d, e => egg(e, [.13, -.24, .5 - k * 2], [.21, .18, .42])), .1); r = softMax(r, side(d, e => egg(e, [.4, -.24, .3], [.42, .34, .46])), .12);
    return flat(max(r, side(d, e => lobe(e, [.33, 1.06, -.02], [.21 - k * .7, .56 - k * .4, .17 - k * .9], -.16) - .06 * exp(-pow(angle(e, nrm([.33, 1.06, .14])) / .13, 4)) * (1 - k * 3))), d, .8, .1);
  };
  const rabbitOn = () => { const k = new Kit(); for (const [x, y, z, r] of [[0, -.42, -.9, .22], [.13, -.36, -.92, .15], [-.13, -.36, -.92, .15], [0, -.26, -.93, .16], [.1, -.52, -.9, .14], [-.1, -.52, -.9, .14]]) k.ball([x, y, z], r, '#ffffff', 9); return k.o; };

  /* ---------- 용: 비늘 하나가 조각 하나, 등갈기와 사슴뿔 ---------- */
  const SC = fib(330), DM = []; for (const [a, h] of [[.0, .4], [.5, .4], [1.0, .46], [1.5, .46], [2.0, .38]]) for (const s of a ? [-1, 1] : [1]) DM.push([nrm([s * sin(a), cos(a), -.18]), h]); for (const [y, z] of [[.75, -.7], [.2, -1], [-.4, -1]]) DM.push([nrm([0, y, z]), .3]);
  const dragon = (d, k = 0) => {
    let r = egg(d, [0, -.02, 0], [.86, .78, .8]); r = softMax(r, egg(d, [0, -.24, .42 - k * 2], [.44, .3, .6]), .14); r = softMax(r, side(d, e => egg(e, [.17, -.08, .84 - k * 3], [.13, .12, .15])), .08);
    if (!k) { let c = -1; for (const p of SC) { const q = dot(d, p); if (q > c) c = q; } const a = acos(min(1, c)) / .12; r *= .975 + .04 * max(0, 1 - a * a); }
    for (const [e, h] of DM) r += horn(d, e, .24, h - k, .95);
    return flat(r, d, .8, .08);
  };
  const dragonOn = () => {
    const k = new Kit(), g = '#ffc845'; for (const s of [-1, 1]) {
      k.tube(t => [s * (.2 + .44 * t + .1 * sin(t * 3)), .44 + .98 * t, .12 - .12 * t], t => .1 * pow(1.03 - t, .5), 14, g, 9); k.tube(t => [s * (.47 + .34 * t), .92 + .2 * t * t + .04 * t, .06], t => .062 * pow(1.03 - t, .5), 8, g, 8); k.tube(t => [s * (.6 - .16 * t), 1.12 + .22 * t, .03], t => .05 * pow(1.03 - t, .5), 7, g, 8);
      k.tube(t => [s * (.12 + 1.06 * t), -.22 - .16 * sin(t * 5.4) + .14 * t, .62 + .3 * sin(t * PI) * (1 - t) + .02 * t], t => .038 * (1.05 - t), 22, '#fff0b8', 7); }
    return k.o;
  };

  /* ---------- 뱀: 층층이 감은 똬리 위에 얼굴 ---------- */
  const coil = v => { const t = .345 * ease(-.5, .02, v) * ease(2.3, 1.7, v); return { t, R: .76 - .13 * max(0, v), y: -.53 + .5 * max(v, 0) }; }; // 몸통 한 자리: 굵기, 둘레, 높이
  const snake = (d, phi, lon) => {
    const s = sin(phi), u = lon / TAU; let r = max(egg(d, [0, 0, 0], [.7, .6, .7]), egg(d, [0, -.54, 0], [1.03, .36, 1.03]));
    for (let i = -1; i < 3; i++) { const { t, R, y } = coil(i + u); if (t < .01) continue; const b = s * R + d[1] * y, q = b * b - R * R - y * y + t * t; if (q > 0) r = max(r, b + sqrt(q)); }
    return flat(softMax(r, egg(d, [0, .56, .3], [.6, .47, .66]), .05), d, .86, .06);
  };
  const LOOP = (() => { // 조각을 몸통 결에 맞춰 놓는다: 고리 하나에 세 줄
    const o = [], add = (p, g) => { p = nrm(p); if (!o.some(q => angle(p, q) < g)) o.push(p); }; for (const p of fib(420)) if (onHead(p, [0, .56, .3], [.6, .47, .66])) add(p, .13);
    for (let v = -.3; v < 2.2; v += .034) { const a = v * TAU, L = (a + TAU) % TAU, { R, y } = coil(v), h = c => snake([sin(c) * sin(a), cos(c), sin(c) * cos(a)], c, L), put = c => add([sin(c) * sin(a), cos(c), sin(c) * cos(a)], .115), m = atan2(R, y); put(m);
      let b = m, low = 9; for (let c = m - .06; c > m - .5; c -= .012) { const r = h(c); if (r < low) { low = r; b = c; } else if (r > low + .02) { put(b + .1); put(b - .1); break; } } } // 고리 사이 골을 조각 금으로 삼는다
    for (const p of fib(420)) add(p, .17); return o;
    function onHead(d, c, R) { const r = egg(d, c, R); return r > .1 && r >= snake(d, acos(d[1]), (atan2(d[0], d[2]) + TAU) % TAU) - .03; }
  })();
  const snakeOn = () => {
    const k = new Kit(), c = '#ff5f93', at = t => [.05 * sin(t * 5), .38 - .02 * t - .14 * t * t, .84 + .34 * t]; k.tube(at, .026, 9, c, 7); for (const s of [-1, 1]) k.tube(t => { const p = at(1); return [p[0] + s * .09 * t, p[1] - .06 * t + .05 * t * t, p[2] + .1 * t]; }, t => .026 * (1.1 - t), 6, c, 7);
    k.tube(t => [.7 + .5 * sin(t * 1.7), -.66 + .9 * t * t + .1 * t, -.42 + .1 * t], t => .17 - .1 * t, 16, '#a44fe0', 10); [[1.2, .4, .1], [1.17, .53, .085], [1.12, .64, .07], [1.06, .73, .05]].forEach(([x, y, r]) => k.ball([x, y, -.32], [r * 1.1, r * .85, r], '#ffc93a', 9)); return k.o; // 꼬리 끝 방울
  };

  /* ---------- 말: 긴 얼굴, 쫑긋한 귀, 출렁이는 갈기 ---------- */
  const HE = both(nrm([.36, .98, .02]));
  const horse = (d, k = 0) => {
    let r = egg(d, [0, .16, 0], [.7, .72, .68]); r = softMax(r, egg(d, [0, -.2, .16], [.56, .6, .62]), .2); r = softMax(r, egg(d, [0, -.56, .3 - k], [.52, .4, .62]), .16);
    return flat(max(r, side(d, e => lobe(e, [.36, .92, .0], [.17 - k * .6, .36 - k * .4, .16 - k * .9], -.12) - .05 * exp(-pow(angle(e, nrm([.36, .92, .14])) / .12, 4)) * (1 - k * 3))), d, .94, .08);
  };
  const mane = () => { // 앞머리 세 가닥, 목덜미에서 한쪽으로 흐르는 가닥
    const k = new Kit(), c = ['#fff4e2', '#f2d2ac'], w = (t, r) => r * pow(1.02 - t, .62) * min(1, .45 + t * 3);
    for (const [x, l, r, u] of [[-.2, .3, .1, 1], [.2, .3, .1, 1], [0, .4, .125, 0]]) k.tube(t => [x * (.4 + 1.1 * t) + .05 * sin(t * 5), .74 + .22 * sin(t * PI * .8) - l * t * t, -.02 + .72 * sin(t * 1.6)], t => w(t, r), 10, c[u], 8);
    for (let i = 0; i < 10; i++) { const a = -.05 + i * .24, m = i % 2, y = .1 + .74 * cos(a), z = -.02 - .6 * sin(a), g = .62 + .3 * sin(i / 9 * PI); k.tube(t => [.1 - .06 * m - (g + .1 * m) * 1.12 * sin(t * 1.5), y + .2 * sin(t * PI) - (.34 + .1 * m) * t * t, z + (.22 - .1 * cos(a)) * t], t => w(t, .17), 9, c[m], 8); }
    return k.o;
  };

  /* ---------- 원숭이: 옆으로 난 동그란 귀, 하트 얼굴, 물음표 꼬리 ---------- */
  const ME = both(nrm([1, .02, -.02]));
  const monkey = (d, k = 0) => {
    let r = egg(d, [0, 0, 0], [.84, .84, .82]); r = softMax(r, egg(d, [0, -.26, .4 - k * 2], [.42, .3, .5]), .14); r += horn(d, nrm([.02, 1, .16]), .2, .24 - k, .8) + horn(d, nrm([.24, 1, .1]), .16, .16 - k, .8) * .8 + horn(d, nrm([-.2, 1, .1]), .16, .16 - k, .8) * .8;
    return flat(max(r, side(d, e => lobe(e, [.92, .04, -.04], [.36 - k * .5, .38 - k * .5, .19 - k]) - .07 * exp(-pow(angle(e, nrm([.94, .04, .16])) / .2, 4)) * (1 - k * 3))), d, .8, .1);
  };
  const monkeyOn = () => { const k = new Kit(); k.tube(t => { const w = t < .45 ? 0 : (t - .45) / .55, a = w * 5.4; return w ? [.62 + .3 * (1 - w * .55) * -cos(a) + .3, .98 + .3 * (1 - w * .55) * sin(a), -.5] : [.62 * pow(t / .45, .7) + .13 * sin(t / .45 * PI), -.35 + 1.33 * t / .45, -.6 - .3 * sin(t / .45 * PI) + .1 * t / .45]; }, t => .085 - .02 * t, 46, '#7a4426', 9); return k.o; };

  /* ---------- 닭: 볏, 턱볏, 부리, 부채 꽁지 ---------- */
  const rooster = (d, k = 0) => {
    let r = softMax(egg(d, [0, -.16, 0], [.9, .7, .84]), egg(d, [0, .3, .04], [.62, .58, .62]), .3); if (!k) r = softMax(r, egg(d, [0, .15, .5], [.15, .12, .48]), .05);
    return flat(softMax(r, side(d, e => lobe(e, [.8, -.2, -.02], [.2, .4 - k, .4 - k], .3)), .05), d, .8, .1);
  };
  const plume = () => {
    const k = new Kit(), red = '#e8323c'; for (const [x, y, z, a, b, c] of [[0, .98, .06, .13, .24, .12], [-.17, .89, .04, .12, .18, .11], [.17, .89, .04, .12, .18, .11], [0, .92, -.16, .1, .2, .13], [0, .86, .25, .09, .12, .1]]) k.ball([x, y, z], [a, b, c], red, 11);
    for (const s of [-1, 1]) k.ball([s * .085, -.1, .84], [.08, .15, .09], red, 11);
    ['#0f8f86', '#1b5fae', '#f2a51d', '#12a48f', '#1b5fae', '#0f8f86'].forEach((c, i) => sickle(k, [.12 + .05 * i, .02 - .06 * i, -.62 - .035 * (i % 3)], -.12 + i * .23, 1.15 - .04 * i, 1.42 - .07 * i, .17, .12, c)); return k.o;
  };

  /* ---------- 개: 축 늘어진 귀 ---------- */
  const DE = both(nrm([1, -.12, .04]));
  const dog = (d, k = 0) => {
    let r = egg(d, [0, .02, 0], [.82, .8, .8]); r = softMax(r, egg(d, [0, -.24, .42 - k * 2], [.42, .3, .56]), .14); r += .014 * sin(d[0] * 17 + 3 * sin(d[1] * 9)) * sin(d[1] * 13 + d[2] * 6) * (k ? 0 : 1) + horn(d, nrm([.06, 1, .3]), .2, .13, .8) + horn(d, nrm([-.14, 1, .24]), .16, .1, .8);
    return flat(max(r, side(d, e => lobe(e, [.84, -.18, .06], [.24 - k * .5, .54 - k * .3, .3 - k * .6], .1))), d, .8, .1);
  };
  const dogOn = () => { const k = new Kit(), at = t => { const w = max(0, t - .28) / .72, a = -.75 + w * 5.3, r = .3 * (1 - w * .5); return t < .28 ? [mix(.3, 1.0, t / .28), mix(-.42, .3, pow(t / .28, 1.5)), -.5] : [.78 + r * cos(a), .5 + r * sin(a), -.5 - .1 * w]; }; k.tube(at, t => .15 * pow(1.02 - t, .28), 34, '#fff3e0', 10); return k.o; }; // 동그랗게 말린 꼬리

  /* ---------- 돼지: 납작코, 접힌 귀, 돌돌 꼬리. 도자기 저금통이다 ---------- */
  const PA = nrm([0, -.22, 1]), PE = both(nrm([.87, .54, .28]));
  const pig = (d, k = 0) => {
    let r = egg(d, [0, -.04, 0], [1.0, .8, .84]); if (!k) { const c = dot(d, PA); if (c > .5) { const u = d[1] - PA[1] * c, w = d[0]; r = softMax(r, soft(1.07 / c, .3 / max(.02, hypot(w * .88, u * 1.14)), .06), .09); } } // 납작코는 짧은 원기둥
    return flat(r + side(d, e => horn(e, PE[0], .4, .54 - k * 1.5, 1.1)), d, .8, .1);
  };
  const curl = () => { const k = new Kit(); k.tube(t => [.5 + .74 * t + .12 * sin(t * 14), -.1 + .16 * t + .14 * cos(t * 14), -.5 - .1 * t], t => .055 * (1.05 - t * .6), 44, '#ff8fb0', 8); return k.o; };

  return [
    { id: 'rat', big: ['쥐'], name: '쥐', group: '동물', feel: '갉아 먹듯 잘게 사각사각', word: ['사각!', '갉작!'], rare: 1, radius: d => rat(d), inner: d => rat(d, .06), soften: 0, fit: 1.26, mid: .02, turn: .7,
      cells: 420, sites: spread(420, d => 1 + .5 * ease(.98, .8, near(d, RE)) + 1.1 * ease(.72, .5, near(d, RE))), still: 1, jitter: .5, stretch: [1, 1, 1], seg: 3, jag: .5, thick: .045, crumb: 2.4, crumbSize: .02, pop: .8, wobble: 1.2, squish: 1.1, charm: ratOn, asleep: 1,
      crack: { runs: [6, 9], reach: [.3, .9], crush: .2, shatter: .8, speed: 9, inertia: .6, wander: 1.6, vertical: 0, memory: .3, branch: .4, pass: .3, width: .0065 },
      loosen: { reach: .56, area: .22, share: .24, need: .42 }, fx: { shape: 'dot', c: ['#ffd24a', '#fff0b0', '#ffffff'], size: .8 },
      look: { wax: '#86a9c9', wax2: '#f4f0ea', cut: '#dbe9f5', jelly: '#ffc43d', glow: '#ffe98a', rough: .3, metal: 0, bump: .012, freq: 7 }, face: [0, .04, .34],
      paint: `${Q} vec2 e = q - vec2(.83, .54); e = mat2(.732, .682, -.682, .732) * e; base = mix(base, ${C('#ffa3b4')}, step(.0, r.z) * (1. - smoothstep(-px, px, (length(e / vec2(.23, .35)) - 1.) * .23)));
        base = mix(base, uWax2, z * ${oval('r.xy', 0, -.4, .32, .27)}); vec2 t = q - vec2(.052, -.47); float w = max(t.x - .046, abs(t.y) - .075); base = mix(base, ${C('#4a5a78')}, z * (1. - smoothstep(-px, px, max(q.x - .115, abs(t.y) - .09)))); base = mix(base, vec3(1.), z * (1. - smoothstep(-px, px, max(abs(t.x) - .044, abs(t.y) - .076))));
        base = mix(base, ${C('#f2708c')}, 1. - smoothstep(.1, .1 + px * 2., length(r - vec3(0., -.25, 1.07)))); base = mix(base, ${C('#2a3550')}, nap(r, uFace, px));`,
      flesh: `vec3 c = floor(r * 3.), f = fract(r * 3.) - .5; float h = .16 + .2 * hash(c); b = mix(b, b * vec3(.95, .68, .3), calm * (1. - smoothstep(h - px * 4., h + px * 4., length(f + .24 * (hash(c + 5.) - .5)))));
        ${P} vec2 t = vec2(abs(p.x) - .085, p.y + .31); b = mix(b, vec3(1.), z * (1. - smoothstep(-pp, pp, max(abs(t.x) - .07, abs(t.y) - .09))));`,
      scenes: [S('#ff9d86', '#e97559', '#4d1409', '#5c1c10', '#ffe9e3', -.7, 'dots'), S('#2f6f5e', '#1c5445', '#ffffff', '#0c332a', '#d8f1e8', .7, 'none'), S('#6a5acd', '#4f40ad', '#ffffff', '#241a63', '#e6e1ff', -.4, 'check')],
      voice: B => ({ // 앞니로 사각사각
        crack: (sr, R) => { const o = B.pad(sr, .27), g = .034 + R() * .006; for (let i = 0; i < 6; i++) { B.hiss(o, sr, i * g, .03, 1.3 - i * .13, i % 2 ? 1700 : 2500, i % 2 ? 4200 : 6200, R, { in: .003 }); B.tone(o, sr, i * g, 2900 + R() * 900, 2300, .003, .5); } return o; },
        tick: (sr, R) => { const o = B.pad(sr, .07); for (const t of [0, .026]) B.hiss(o, sr, t, .02, 1, 2600, 6500, R, { in: .003 }); return o; },
        snap: (sr, R) => { const o = B.pad(sr, .1), f = 2300 + R() * 800; B.tone(o, sr, 0, f, f * .8, .006, 1); return B.hiss(o, sr, .004, .03, 1, 2000, 5600, R); },
        land: (sr, R) => { const o = B.pad(sr, .08); B.tone(o, sr, 0, 1700 + R() * 500, 1500, .005, 1); return B.tone(o, sr, .025, 2100, 1900, .003, .4); },
        squish: (sr, R) => { const o = B.pad(sr, .24), b = 1750 + R() * 260; for (const [t, k] of [[0, 1], [.11, 1.12]]) B.tone(o, sr, t, b, b, .1, 1, { len: .085, saw: .15, path: u => b * k * (1 + .38 * sin(PI * u)), round: .5 }); return o; } }), special: { name: '앞니 드르륵', kind: 'drill' }, finish: '찍찍 냠!' },

    { id: 'ox', big: ['소'], name: '소', group: '동물', feel: '두껍고 묵직하게 쿵', word: ['쿠웅!', '음머!'], rare: 1, radius: d => ox(d), inner: d => ox(d, .05), soften: 0, fit: 1.32, mid: .2, turn: .7,
      cells: 260, sites: spread(260, d => 1 + 1.2 * ease(.6, .35, near(d, OE))), still: 1, jitter: .6, stretch: [1, 1, 1], seg: 3, jag: .3, thick: .12, crumb: 1.4, crumbSize: .04, pop: .55, wobble: .5, squish: .8, charm: oxOn, asleep: 1,
      crack: { runs: [2, 4], reach: [1.2, 2.6], crush: .26, shatter: .5, speed: 5, inertia: 1.6, wander: .5, vertical: 0, memory: .7, branch: .22, pass: .6, width: .014 },
      loosen: { reach: .68, area: .4, share: .15, need: 1.1 }, fx: { shape: 'paper', c: ['#8fd16a', '#c9eda6', '#ffffff'], size: 1 },
      look: { wax: '#d8953f', wax2: '#ffe9d0', cut: '#ffdca0', jelly: '#86d873', glow: '#d8ffb0', rough: .36, metal: 0, bump: .016, freq: 6 }, face: [0, .14, .38],
      paint: `${Q} base = mix(base, base * .72, smoothstep(.52, .7, r.y) * step(-.1, r.z)); base = mix(base, ${C('#ffb7a6')}, step(.0, r.z) * step(.8, q.x) * (1. - smoothstep(.09, .1, length((q - vec2(1.02, .17)) * vec2(.42, 1.)))));
        base = mix(base, uWax2, z * ${oval('r.xy', 0, -.38, .6, .32)}); base = mix(base, ${C('#8a4b34')}, z * ${oval('q', .22, -.26, .075, .05)}); ${lips(-.42, .1, .013, C('#8a4b34'))} base = mix(base, ${C('#4a2412')}, nap(r, uFace, px));`,
      flesh: `float s = sin(r.x * 4. + 1.) * sin(r.y * 3.7 + 2.1) + .7 * sin(r.z * 4.3 + r.x * 2.4 + r.y * 2.); b = mix(b, vec3(1., 1., .94), calm * smoothstep(.4 - px * 4., .4 + px * 4., s));`,
      scenes: [S('#8fd4f5', '#55b0de', '#0a3a52', '#4a2706', '#ffeccf', -.7, 'cloud'), S('#c13c2c', '#9c2718', '#ffffff', '#4a0e07', '#ffe4d2', .7, 'stripe'), S('#5a49b4', '#41329a', '#ffffff', '#211560', '#e6e0ff', -.4, 'none')],
      voice: B => ({ // 묵직하게 쿵, 속은 음메
        crack: (sr, R) => { const o = B.pad(sr, .42), f = 88 + R() * 16; B.tone(o, sr, 0, f * 1.5, f * .55, .1, 1.5); B.tone(o, sr, 0, 240, 150, .03, .7); B.hiss(o, sr, 0, .3, 1.5, 130, 760, R, { rip: [46, 20], sweep: .6 }); return B.hiss(o, sr, 0, .014, .8, 500, 2400, R); },
        tick: (sr, R) => { const o = B.pad(sr, .13); return B.hiss(o, sr, 0, .12, 1, 160, 820, R, { rip: [55, 30] }); },
        snap: (sr, R) => { const o = B.pad(sr, .3), f = 118 + R() * 30; B.tone(o, sr, 0, f * 1.3, f * .6, .065, 1.2); return B.hiss(o, sr, 0, .1, 1.1, 200, 1100, R, { rip: [40, 24] }); },
        land: (sr, R) => { const o = B.pad(sr, .28); B.tone(o, sr, 0, 96 + R() * 18, 52, .06, 1.2); return B.hiss(o, sr, 0, .03, .7, 150, 700, R); },
        squish: (sr, R) => { const o = B.pad(sr, .56), b = 138 + R() * 16; B.tone(o, sr, 0, b, b, .1, 1, { len: .55, saw: .55, path: u => b * (1 + .3 * sin(PI * pow(u, .6)) - .1 * u), vib: .008, vr: 6, round: .35 }); return B.mouth(o, sr, [[260, 620, 4, 1.6], [900, 1750, 6, 1], [2400, 2700, 7, .4]]); } }), special: { name: '엉덩방아 쿵', kind: 'slam' }, finish: '음메에!' },

    { id: 'tiger', big: ['호랑이'], name: '호랑이', group: '동물', feel: '줄무늬 결대로 크게 좍', word: ['좌악!', '어흥!'], rare: 3, radius: d => tiger(d), inner: d => tiger(d, .05), pins: TC.map(p => nrm(p.map((x, i) => x * TM[i]))), soften: 0, fit: 1.3, mid: .12, turn: .7,
      cells: 400, sites: spread(400, d => 1 + 1.3 * ease(.5, .3, near(d, TE)) + .7 * ease(.34, .16, near(d, TC)), TM), still: 1, jitter: .4, stretch: TM, seg: 3, jag: .3, thick: .06, crumb: .7, crumbSize: .03, pop: 1.2, wobble: .9, squish: 1, charm: tigerOn, asleep: 1,
      crack: { runs: [2, 4], reach: [1.8, 3.4], crush: .12, shatter: .3, speed: 18, inertia: 1.7, wander: .4, vertical: -1.3, memory: .8, branch: .12, pass: .85, width: .01 },
      loosen: { reach: .62, area: .32, share: .2, need: .84 }, fx: { shape: 'streak', c: ['#ffb14a', '#3a1d33', '#fff3dc'], size: 1.3 },
      look: { wax: '#ff8a1f', wax2: '#fff5e4', cut: '#ffe1a8', jelly: '#b394ff', glow: '#e2ccff', rough: .2, metal: 0, bump: .01, freq: 5 }, face: [0, .03, .38],
      paint: `${Q} vec3 ik = ${C('#3a1d33')}; float ear = 1. - step(.4, length(q - vec2(.64, .78))); float s = sin(r.y * 12.5 + .9 * sin(q.x * 3.)), w = mix(1.15, .1, smoothstep(.42, .95, q.x)); w = mix(w, .3, smoothstep(.15, -.1, r.z));
        base = mix(base, uWax2, step(.0, r.z) * max(${oval('r.xy', 0, -.36, .4, .26)}, max(${oval('q', .66, -.36, .3, .22)}, ${oval('q', .27, .31, .085, .05)})));
        base = mix(base, ik, (1. - ear) * smoothstep(w - .12, w + .12, s)); float t = min(seg(q, vec2(.0, .42), vec2(.0, .74)), seg(q, vec2(.17, .5), vec2(.24, .74))) - .05 * smoothstep(.36, .62, r.y); base = mix(base, ik, z * (1. - smoothstep(-px, px, t)));
        float ie = length(q - vec2(.64, .76)); base = mix(base, uWax2, step(.0, r.z) * (1. - smoothstep(.17 - px, .17 + px, ie))); base = mix(base, mix(ik, uWax2, 1. - smoothstep(.1, .11, ie)), step(r.z, .0) * ear * step(.62, r.y));
        vec2 n = r.xy - vec2(0., -.17); base = mix(base, ${C('#e0607a')}, z * (1. - smoothstep(-px, px, max(q.x * .8 - n.y * .7 - .06, n.y - .04)))); ${lips(-.26, .075, .012, 'ik')} base = mix(base, ik, nap(r, uFace, px));`,
      flesh: `float s = sin(r.y * 12.5 + .9 * sin(abs(r.x) * 3.)), w = mix(.9, .1, smoothstep(.4, .95, abs(r.x))); w = mix(w, .3, smoothstep(.15, -.1, r.z)); b = mix(b, b * vec3(.5, .38, .82), calm * smoothstep(w - .12, w + .12, s));`,
      scenes: [S('#0b7b70', '#075f55', '#ffffff', '#043d36', '#d2f5ee', -.7, 'stripe'), S('#ffe27a', '#f4c23a', '#4a3200', '#3a1d33', '#fff0d8', .7, 'rays'), S('#2c3f96', '#1c2b74', '#ffffff', '#0e1746', '#dfe6ff', -.4, 'none')],
      voice: B => ({ // 두꺼운 천을 크게 찢는 소리, 속은 어흥
        crack: (sr, R) => { const o = B.pad(sr, .42); B.hiss(o, sr, 0, .38, 1.7, 420, 2300, R, { rip: [210, 60], flat: 1, sweep: 1.8, in: .012 }); B.tone(o, sr, 0, 84, 62, .1, 1.1, { len: .34, saw: .7, am: .6, ar: 27 }); return B.hiss(o, sr, 0, .02, 1, 900, 5000, R); },
        tick: (sr, R) => { const o = B.pad(sr, .12); return B.hiss(o, sr, 0, .11, 1, 700, 3200, R, { rip: [170, 90], flat: 1, sweep: 1.4 }); },
        snap: (sr, R) => { const o = B.pad(sr, .22); B.tone(o, sr, 0, 330 + R() * 60, 110, .028, 1); return B.hiss(o, sr, 0, .16, 1.2, 600, 3000, R, { rip: [190, 110], sweep: 1.3 }); },
        land: (sr, R) => { const o = B.pad(sr, .18); B.tone(o, sr, 0, 165 + R() * 30, 95, .04, 1); return B.hiss(o, sr, 0, .05, .7, 220, 900, R, { in: .006 }); },
        squish: (sr, R) => { const o = B.pad(sr, .5), b = 168 + R() * 20; B.tone(o, sr, 0, b, b, .1, 1, { len: .48, saw: .7, path: u => b * (.85 + .6 * sin(PI * pow(u, .8))), am: .45, ar: 31, round: .4 }); B.hiss(o, sr, .16, .28, .5, 500, 1800, R, { flat: 1, in: .05 }); return B.mouth(o, sr, [[430, 860, 3, 1.6], [950, 1350, 5, 1.1], [2500, 2500, 7, .3]]); } }), special: { name: '곶감 내놔', kind: 'cross' }, finish: '어흥!' },

    { id: 'rabbit', big: ['토끼'], name: '토끼', group: '동물', feel: '폭신폭신 가볍게 폴짝', word: ['폭신!', '폴짝!'], rare: 1, radius: d => rabbit(d), inner: d => rabbit(d, .04), pins: both(nrm([.415, 1.6, -.02])), soften: 0, fit: 1.22, mid: .36, turn: .7,
      cells: 410, sites: spread(410, d => 1 + 1.6 * ease(.5, .28, near(d, BE))), still: 1, jitter: .5, stretch: [1, 1, 1], seg: 3, jag: .42, thick: .075, crumb: 1.6, crumbSize: .034, pop: 1.25, wobble: 1.5, squish: 1.3, charm: rabbitOn, asleep: 1,
      crack: { runs: [3, 5], reach: [.5, 1.3], crush: .2, shatter: .6, speed: 7, inertia: .7, wander: 1.1, vertical: .3, memory: .45, branch: .3, pass: .4, width: .008, curl: .5 },
      loosen: { reach: .62, area: .26, share: .24, need: .26 }, fx: { shape: 'puff', c: ['#ffffff', '#ffe3ec', '#ffd9b0'], size: 1.5, g: .1 },
      look: { wax: '#fbf6f4', wax2: '#ffb3c4', cut: '#ffe3ea', jelly: '#ff9a3f', glow: '#ffd38a', rough: .5, metal: 0, bump: .02, freq: 9 }, face: [0, -.04, .36],
      paint: `${Q} vec2 e = q - vec2(.335, 1.06); e = mat2(.987, .159, -.159, .987) * e; base = mix(base, uWax2, step(.0, r.z) * (1. - smoothstep(-px, px, (length(e / vec2(.115, .42)) - 1.) * .115))); base = mix(base, ${C('#ffa9bd')}, z * .7 * (1. - smoothstep(.06, .17, length(q - vec2(.47, -.16)))));
        vec2 n = r.xy - vec2(0., -.13); base = mix(base, ${C('#ff7f9d')}, z * (1. - smoothstep(-px, px, max(q.x * .8 - n.y * .7 - .05, n.y - .03)))); vec3 ik = ${C('#6b4a63')}; base = mix(base, ik, z * (1. - smoothstep(-px, px, max(q.x - .084, abs(r.y + .335) - .067)))); base = mix(base, vec3(1.), z * (1. - smoothstep(-px, px, max(abs(q.x - .039) - .033, abs(r.y + .335) - .055)))); ${lips(-.2, .07, .011, 'ik')} base = mix(base, ik, nap(r, uFace, px));`,
      flesh: `float y = r.y * 7., row = floor(y), h = hash(vec3(row, floor(a * 1.6 + row * .37), 1.)); b = mix(b, b * vec3(.93, .6, .4), calm * step(.35, h) * (1. - smoothstep(.07, .13, abs(fract(y) - .5))) * smoothstep(.5, .3, abs(fract(a * 1.6 + row * .37) - .5)));
        b = mix(b, vec3(.2, .62, .16) * (.85 + .25 * sin(r.x * 60.)), smoothstep(.72, .84, r.y)); ${P} vec2 t = vec2(abs(p.x) - .08, p.y + .3); b = mix(b, vec3(1.), z * (1. - smoothstep(-pp, pp, max(abs(t.x) - .065, abs(t.y) - .085))));`,
      scenes: [S('#34449a', '#22307a', '#ffffff', '#111b52', '#dfe5ff', -.7, 'bubbles'), S('#8fe0c0', '#54bf98', '#0a4030', '#0c4a38', '#e0f8ee', .7, 'cloud'), S('#ff8fb3', '#ec6592', '#4d0a22', '#5c0f2b', '#ffe6ee', -.4, 'none')],
      voice: B => ({ // 눈 밟듯 폭신, 가볍게 폴짝
        crack: (sr, R) => { const o = B.pad(sr, .28); B.hiss(o, sr, 0, .15, 1.8, 170, 1000, R, { in: .012, flat: 1 }); for (let i = 0; i < 7; i++) B.hiss(o, sr, .015 + R() * .12, .02, .35 + R() * .3, 700, 2400, R, { in: .003 }); return B.tone(o, sr, .05, 310 + R() * 60, 640, .035, .8, { in: .01 }); },
        tick: (sr, R) => { const o = B.pad(sr, .08); return B.hiss(o, sr, 0, .06, 1, 420, 1700, R, { in: .012, flat: 1 }); },
        snap: (sr, R) => { const o = B.pad(sr, .18), b = 430 + R() * 90; B.hiss(o, sr, 0, .05, .7, 250, 1200, R, { in: .008 }); return B.tone(o, sr, .01, b, b, .1, 1, { len: .13, path: u => b * (1 + 1.1 * u), round: .6 }); },
        land: (sr, R) => { const o = B.pad(sr, .16); B.hiss(o, sr, 0, .1, 1.4, 120, 560, R, { in: .01, flat: 1 }); return B.tone(o, sr, 0, 190, 150, .025, .4); },
        squish: (sr, R) => { const o = B.pad(sr, .3), b = 540 + R() * 80; for (const [t, k] of [[0, 1], [.13, 1.34]]) B.tone(o, sr, t, b, b, .1, 1, { len: .12, saw: .1, path: u => b * k * (.8 + .75 * pow(u, .6)), vib: .03, vr: 26, round: .6 }); return o; } }), special: { name: '떡방아 쿵덕', kind: 'rain' }, finish: '당근이지!' },

    { id: 'dragon', big: ['용'], name: '용', group: '동물', feel: '비늘이 와르르 차르르', word: ['차르르!', '촤라락!'], rare: 3, radius: d => dragon(d), inner: d => dragon(d, .05), pins: DM.map(x => x[0]), soften: 0, fit: 1.24, mid: .3, turn: .7,
      cells: 330, sites: () => SC, still: 1, jitter: 0, stretch: [1, 1, 1], seg: 2, jag: .06, thick: .07, crumb: .6, crumbSize: .03, pop: 1.1, wobble: .8, squish: 1, charm: dragonOn, asleep: 1,
      crack: { runs: [3, 6], reach: [.6, 1.6], crush: .24, shatter: .9, speed: 12, inertia: 1, wander: .7, vertical: 0, memory: .6, branch: .15, pass: .7, width: .009, curl: 1.1 },
      loosen: { reach: .55, area: .26, share: .22, need: .5 }, fx: { shape: 'star', c: ['#ffd95a', '#fff6c8', '#8ff0d0'], size: 1.2 },
      look: { wax: '#12a06f', wax2: '#ffd873', cut: '#bff2d8', jelly: '#e6f4ff', glow: '#cfe0ff', rough: .22, metal: 0, bump: .006, freq: 5, shiny: .35 }, face: [0, .08, .36],
      paint: `${Q} float L = length(r); base = mix(base * vec3(.35, .5, .62), base, smoothstep(.02, .34, mid)); base = mix(base, ${C('#7be8b0')}, .55 * smoothstep(.45, .95, mid)); float g = smoothstep(.9, 1.02, L) * step(r.z, .3); base = mix(base, mix(${C('#ff9a2e')}, uWax2, smoothstep(.95, 1.15, L)), g);
        base = mix(base, uWax2, z * ${oval('r.xy', 0, -.44, .4, .2)}); base = mix(base, ${C('#0a4a38')}, z * ${oval('q', .17, -.09, .05, .035)}); base = mix(base, uWax2, z * (1. - smoothstep(-px, px, seg(q, vec2(.15, .37), vec2(.33, .33)) - .042))); base = mix(base, ${C('#fff6cf')}, nap(r, uFace, px)); ${lips(-.33, .11, .014, C('#7a4a10'))}`,
      flesh: `vec3 k = .78 + .22 * cos(6.283 * (vec3(.0, .33, .67) + r.y * .8 + .18 * sin(a * 3.))); b = mix(b, k, .3 + .6 * calm); vec3 c = floor(r * 4.5), f = fract(r * 4.5) - .5; f += (vec3(hash(c), hash(c + 3.), hash(c + 7.)) - .5) * .5; vec2 s = abs(f.xy); float d = pow(s.x + .001, .6) + pow(s.y + .001, .6) + abs(f.z) * .8; b = mix(b, vec3(1., .72, .12), calm * step(.4, hash(c + 1.)) * (1. - smoothstep(.5, .58, d)));`,
      scenes: [S('#c32f3c', '#9c1c2a', '#ffffff', '#4a0710', '#ffe0dc', -.7, 'cloud'), S('#f8cb4c', '#e3a81a', '#4a3000', '#063f30', '#fff0c8', .7, 'coins'), S('#4b2c8e', '#351c70', '#ffffff', '#1b0b45', '#eadfff', -.4, 'rays')],
      voice: B => ({ // 구슬 발이 차르르, 속은 용트림
        crack: (sr, R) => { const o = B.pad(sr, .46), up = R() < .5; for (let i = 0; i < 13; i++) { const f = 1900 * pow(1.075, up ? i : 12 - i) * (1 + R() * .04), t = i * .019 + R() * .005; B.tone(o, sr, t, f, f, .022, .8 - i * .035); B.tone(o, sr, t, f * 2.76, f * 2.76, .008, .35); } return B.hiss(o, sr, 0, .3, .5, 260, 1300, R, { flat: 1, in: .03 }); },
        tick: (sr, R) => { const o = B.pad(sr, .12); for (let i = 0; i < 3; i++) { const f = 3000 + R() * 1200; B.tone(o, sr, i * .02, f, f, .012, 1 - i * .25); } return o; },
        snap: (sr, R) => { const o = B.pad(sr, .28), f = 1500 + R() * 500; for (const [r, g] of [[1, 1], [2.76, .5], [5.4, .2]]) B.tone(o, sr, 0, f * r, f * r, .045 / r + .01, g); return B.tone(o, sr, .05, f * 1.5, f * 1.5, .03, .5); },
        land: (sr, R) => { const o = B.pad(sr, .24), f = 2100 + R() * 500; [0, .06, .1, .125].forEach((t, i) => B.tone(o, sr, t, f * (1 + i * .05), f * (1 + i * .05), .014, pow(.62, i))); return o; },
        squish: (sr, R) => { const o = B.pad(sr, .5), b = 128 + R() * 20; B.tone(o, sr, 0, b, b, .1, 1, { len: .36, saw: .9, path: u => b * (1 + .35 * u), am: .85, ar: 36, round: .5 }); const m = B.mouth(o, sr, [[480, 760, 4, 1.7], [1050, 1250, 6, .9]]); for (let i = 0; i < 4; i++) B.tone(m, sr, .3 + i * .035, 2093 * pow(1.26, i), 2093 * pow(1.26, i), .03, .16); return m; } }), special: { name: '용트림 꺼억', kind: 'ring' }, finish: '용됐다!' },

    { id: 'snake', big: ['뱀'], name: '뱀', group: '동물', feel: '허물이 돌돌 벗겨져요', word: ['스르륵!', '홀라당!'], rare: 2, radius: snake, inner: (d, phi, lon) => snake(d, phi, lon) * .982, soften: 0, fit: 1.24, mid: .06, turn: .6,
      cells: LOOP.length, sites: () => LOOP, stretch: [1, 1, 1], jitter: .08, still: 1, seg: 3, jag: .1, thick: .035, crumb: .3, crumbSize: .022, pop: .7, wobble: 1.1, squish: 1.2, charm: snakeOn, asleep: 1,
      crack: { runs: [2, 4], reach: [1.6, 3.2], crush: .12, shatter: .3, speed: 7, inertia: 1.5, wander: .5, vertical: -2, memory: .7, branch: .1, pass: .8, width: .0065 },
      loosen: { reach: .74, area: .36, share: .16, need: .44 }, fx: { shape: 'ring', c: ['#e9c6ff', '#ffe14d', '#d8ff6a'], size: 1 },
      look: { wax: '#a44fe0', wax2: '#ffdf4a', cut: '#f0d8ff', jelly: '#c4ee3e', glow: '#f2ffa0', rough: .18, metal: 0, bump: .006, freq: 6 }, face: [0, .56, .32],
      paint: `float L = a / 6.28318; if (L < 0.) L += 1.; float s = (r.y + .53) / .5 - L, i = floor(s + .5), f = s - i, n = (i + L) * 10., hd = step(length((r - vec3(0., .56, .3)) / vec3(.63, .5, .7)), 1.); float dm = abs(fract(n) - .5) + abs(f - .06) * 1.1; vec3 c = base;
        c = mix(c, uWax2, 1. - smoothstep(.32, .36, dm)); c = mix(c, ${C('#6d21b0')}, 1. - smoothstep(.17, .21, dm)); c = mix(c, ${C('#fff3c0')}, smoothstep(-.27, -.3, f)); base = mix(c, base, hd); float z = hd * step(.3, r.z);
        vec2 q = vec2(abs(r.x), r.y); base = mix(base, uWax2, hd * (1. - smoothstep(-.02, .02, abs(r.x) * 1. + abs(r.y - .9) * .8 - .17))); base = mix(base, ${C('#fff3c0')}, z * smoothstep(.4, .38, r.y)); base = mix(base, ${C('#5a1a94')}, z * ${oval('q', .05, .49, .016, .022)}); base = mix(base, ${C('#38105e')}, nap(r, uFace, px));`,
      flesh: `float L = a / 6.28318; if (L < 0.) L += 1.; float s = (r.y + .53) / .5 - L, i = floor(s + .5), f = s - i; float hd = step(length((r - vec3(0., .56, .3)) / vec3(.63, .5, .7)), 1.); float k = abs(fract((i + L) * 9. + f * .9) - .5); b = mix(b, vec3(1., 1., .9), (1. - hd) * (1. - smoothstep(.17, .21, k)));`,
      scenes: [S('#ffbfd3', '#f08fae', '#5a0f38', '#3d0f66', '#f5e4ff', -.7, 'none'), S('#ff9448', '#ee7420', '#451c00', '#3d0f66', '#f7e6ff', .7, 'wave'), S('#0d6b6b', '#075252', '#ffffff', '#033434', '#d3f2f0', -.4, 'dots')],
      voice: B => ({ // 마른 허물이 스르륵, 꼬리 방울이 차르르
        crack: (sr, R) => { const o = B.pad(sr, .36); B.hiss(o, sr, 0, .32, 1.2, 3600, 9500, R, { flat: 1, in: .05, sweep: 1.25 }); return B.hiss(o, sr, .02, .28, 1.1, 1100, 3000, R, { rip: [34, 96], flat: 1, sweep: 1.3 }); },
        tick: (sr, R) => { const o = B.pad(sr, .13); for (let i = 0; i < 5; i++) B.hiss(o, sr, i * .021, .011, .6 + .4 * sin(i * 1.3), 4200, 9800, R); return o; },
        snap: (sr, R) => { const o = B.pad(sr, .18); B.hiss(o, sr, 0, .1, 1, 2600, 7000, R, { flat: 1, in: .02, sweep: 1.7 }); return B.tone(o, sr, .095, 820 + R() * 160, 1350, .01, .9); },
        land: (sr, R) => { const o = B.pad(sr, .1); return B.hiss(o, sr, 0, .06, 1, 1400, 3800, R, { rip: [90, 60], in: .003 }); },
        squish: (sr, R) => { const o = B.pad(sr, .36), b = 420 + R() * 60; B.tone(o, sr, 0, b, b, .1, 1, { len: .33, path: u => b * (1 + .55 * sin(TAU * u * .9 + 2.4)), round: .6 }); return B.hiss(o, sr, .05, .25, .5, 5000, 11000, R, { flat: 1, in: .06 }); } }), special: { name: '허물 홀라당', kind: 'peel' }, finish: '새 옷이다!' },

    { id: 'horse', big: ['말'], name: '말', group: '동물', feel: '따그닥따그닥 경쾌하게', word: ['따그닥!', '히힝!'], rare: 2, radius: d => horse(d), inner: d => horse(d, .05), soften: 0, fit: 1.2, mid: .14, turn: .7,
      cells: 340, sites: spread(340, d => 1 + 1.3 * ease(.5, .28, near(d, HE)), [1, .62, 1]), still: 1, jitter: .5, stretch: [1, .62, 1], seg: 3, jag: .22, thick: .085, crumb: .8, crumbSize: .032, pop: 1.3, wobble: 1.15, squish: 1, charm: mane, asleep: 1,
      crack: { runs: [2, 4], reach: [1, 2.2], crush: .16, shatter: .5, speed: 13, inertia: 1.9, wander: .4, vertical: .9, memory: .75, branch: .16, pass: .75, width: .009 },
      loosen: { reach: .58, area: .3, share: .22, need: .8 }, fx: { shape: 'star', c: ['#ff9fd6', '#9fe4ff', '#fff29a'], size: 1.1 },
      look: { wax: '#a8492a', wax2: '#fff4e4', cut: '#f2b98f', jelly: '#ffb6e0', glow: '#ffe0f4', rough: .16, metal: 0, bump: .008, freq: 5 }, face: [0, .16, .34],
      paint: `${Q} vec2 e = q - vec2(.365, .92); e = mat2(.993, .12, -.12, .993) * e; base = mix(base, ${C('#ffb9a0')}, step(.0, r.z) * (1. - smoothstep(-px, px, (length(e / vec2(.085, .22)) - 1.) * .085)));
        float w = (.085 + .05 * smoothstep(.1, .5, r.y)) * sqrt(clamp((.72 - r.y) * 5., 0., 1.)); base = mix(base, uWax2, z * (1. - smoothstep(-px, px, max(q.x - w, r.y - .66)))); base = mix(base, uWax2, z * ${oval('r.xy', 0, -.56, .46, .3)}); base = mix(base, ${C('#8a4a3a')}, z * ${oval('q', .2, -.46, .06, .045)}); ${lips(-.62, .12, .013, C('#8a4a3a'))} base = mix(base, ${C('#3d140a')}, nap(r, uFace, px));`,
      flesh: `float t = floor((r.y + r.x * .35 + .06 * sin(a * 4.)) * 5.5); vec3 k = .74 + .26 * cos(6.283 * (vec3(.0, .33, .67) + t * .19)); b = mix(b, k, calm);`,
      scenes: [S('#7cc8f0', '#45a5d8', '#06354d', '#4a1709', '#ffeadc', -.7, 'cloud'), S('#237a5a', '#155f43', '#ffffff', '#083526', '#d8f3e7', .7, 'none'), S('#4b3c9f', '#36297f', '#ffffff', '#1b1250', '#e6e0ff', -.4, 'confetti')],
      voice: B => { const hoof = (o, sr, t, f, a, R) => { B.tone(o, sr, t, f * 1.12, f, .02, a); B.tone(o, sr, t, f * 2.37, f * 2.3, .009, a * .55); return B.hiss(o, sr, t, .009, a * .6, 700, 3200, R); }; return { // 따그닥, 속은 히힝
        crack: (sr, R) => { const o = B.pad(sr, .3), k = .94 + R() * .12; hoof(o, sr, 0, 560 * k, 1, R); hoof(o, sr, .085, 760 * k, .7, R); return hoof(o, sr, .135, 640 * k, .85, R); },
        tick: (sr, R) => hoof(B.pad(sr, .08), sr, 0, 980 + R() * 260, .8, R),
        snap: (sr, R) => { const o = B.pad(sr, .2), k = .92 + R() * .2; hoof(o, sr, 0, 820 * k, 1, R); return hoof(o, sr, .055, 620 * k, .7, R); },
        land: (sr, R) => { const o = B.pad(sr, .15); return hoof(o, sr, 0, 400 + R() * 80, 1, R); },
        squish: (sr, R) => { const o = B.pad(sr, .5), b = 760 + R() * 90; B.tone(o, sr, 0, b, b, .1, 1, { len: .48, saw: .4, path: u => b * (.75 + .5 * sin(PI * min(1, u * 1.8 + .1)) * (u < .5 ? 1 : .6) + .2 * (1 - u)), vib: .1, vr: 14, round: .4 }); B.hiss(o, sr, .3, .18, .5, 900, 3000, R, { flat: 1, rip: [26, 22] }); return B.mouth(o, sr, [[850, 1350, 4, 1.5], [2100, 2700, 6, 1]]); } }; }, special: { name: '뒷발 뻥', kind: 'split' }, finish: '유니콘이다!' },

    { id: 'monkey', big: ['원숭이'], name: '원숭이', group: '동물', feel: '장난치듯 톡톡 튀어요', word: ['톡톡!', '우끼!'], rare: 1, radius: d => monkey(d), inner: d => monkey(d, .05), soften: 0, fit: 1.32, mid: .16, turn: .7,
      cells: 400, sites: spread(400, d => 1 + 1.1 * ease(.65, .4, near(d, ME))), still: 1, jitter: .7, stretch: [1, 1, 1], seg: 2, jag: .3, thick: .06, crumb: 1, crumbSize: .028, pop: 1.6, wobble: 1.45, squish: 1.25, charm: monkeyOn, asleep: 1,
      crack: { runs: [3, 6], reach: [.5, 1.5], crush: .17, shatter: .7, speed: 11, inertia: .9, wander: 1, vertical: 0, memory: .55, branch: .25, pass: .5, width: .0075, curl: 1.4 },
      loosen: { reach: .57, area: .25, share: .24, need: .46 }, fx: { shape: 'petal', c: ['#ffe45c', '#fff6b8', '#a9723f'], size: 1.1 },
      look: { wax: '#8c5230', wax2: '#ffdfb4', cut: '#e0b083', jelly: '#fff08a', glow: '#fff9c8', rough: .28, metal: 0, bump: .014, freq: 8 }, face: [0, .02, .38],
      paint: `${Q} base = mix(base, uWax2, step(.0, r.z) * step(.7, q.x) * (1. - smoothstep(.2 - px, .2 + px, length(q - vec2(1.03, .05))))); float h = min(length((q - vec2(.27, .14)) * vec2(1., .98)) - .33, max(length((r.xy - vec2(0., -.2)) * vec2(.86, 1.)) - .44, -9.)); base = mix(base, uWax2, z * (1. - smoothstep(-px, px, h)));
        vec3 ik = ${C('#4a2415')}; base = mix(base, ik, z * ${oval('q', .05, -.13, .022, .016)}); ${grin(-.2, .15, .014, 'ik')} base = mix(base, ${C('#ff9f86')}, z * .5 * (1. - smoothstep(.04, .13, length(q - vec2(.42, -.12))))); base = mix(base, ik, nap(r, uFace, px));`,
      flesh: `b = mix(b, b * vec3(1., .86, .55), .7 * calm * pow(.5 + .5 * cos(a * 5.), 8.)); vec3 c = floor(r * 7.), f = fract(r * 7.) - .5; b = mix(b, vec3(.42, .2, .06), calm * step(.72, hash(c)) * (1. - smoothstep(.12, .2, length(f)))); b = mix(b, vec3(.62, .74, .2), .7 * smoothstep(.62, .82, r.y)); b = mix(b, vec3(.24, .1, .03), smoothstep(.86, .9, r.y));`,
      scenes: [S('#ff9db8', '#ee7297', '#4d0c24', '#4a2110', '#ffeeda', -.7, 'dots'), S('#0b7d7c', '#076261', '#ffffff', '#043d3c', '#d2f3f1', .7, 'rays'), S('#8d7be8', '#6c58d0', '#1b0f52', '#2b1a70', '#ebe6ff', -.4, 'none')],
      voice: B => { const bongo = (o, sr, t, f, a, R) => { B.tone(o, sr, t, f * 1.25, f, .055, a); B.tone(o, sr, t, f * 1.62, f * 1.59, .022, a * .5); return B.hiss(o, sr, t, .006, a * .5, 600, 2600, R); }; return { // 봉고를 톡톡, 속은 우끼끼
        crack: (sr, R) => { const o = B.pad(sr, .36), k = .94 + R() * .14; bongo(o, sr, 0, 250 * k, 1, R); return bongo(o, sr, .09 + R() * .02, 375 * k, .8, R); },
        tick: (sr, R) => { const o = B.pad(sr, .08); B.tone(o, sr, 0, 1150 + R() * 300, 1050, .008, 1); return B.tone(o, sr, .028, 1450, 1350, .006, .6); },
        snap: (sr, R) => bongo(B.pad(sr, .24), sr, 0, 440 + R() * 120, 1, R),
        land: (sr, R) => bongo(B.pad(sr, .26), sr, 0, 150 + R() * 40, 1, R),
        squish: (sr, R) => { const o = B.pad(sr, .36), b = 430 + R() * 50; for (const [t, k, l] of [[0, 1, .1], [.115, 1.9, .075], [.2, 2.05, .075], [.285, 1.8, .07]]) B.tone(o, sr, t, b, b, .1, 1, { len: l, saw: .35, path: u => b * k * (1 + .22 * sin(PI * u)), round: .4 }); return B.mouth(o, sr, [[380, 900, 3, 1.4], [1900, 2700, 5, 1.1]]); } }; }, special: { name: '꼬리 뱅글뱅글', kind: 'spin' }, finish: '우끼끼!' },

    { id: 'rooster', big: ['닭'], name: '닭', group: '동물', feel: '달걀 껍데기처럼 파삭', word: ['파삭!', '꼬끼오!'], rare: 2, radius: d => rooster(d), inner: d => rooster(d, .03), soften: 0, fit: 1.28, mid: .22, turn: .7,
      cells: 430, sites: spread(430, d => 1 + 1.2 * ease(.36, .2, angle(d, nrm([0, .16, 1])))), still: 1, jitter: .7, stretch: [1, 1, 1], seg: 2, jag: .16, thick: .03, crumb: 1.2, crumbSize: .024, pop: .95, wobble: .9, squish: 1.1, charm: plume, asleep: 1,
      crack: { runs: [5, 8], reach: [.8, 1.9], crush: .16, shatter: .9, speed: 16, inertia: 1.1, wander: .8, vertical: 0, memory: .6, branch: .38, pass: .45, width: .005 },
      loosen: { reach: .54, area: .24, share: .24, need: .58 }, fx: { shape: 'petal', c: ['#ffffff', '#ffd24a', '#ff8a3c'], size: 1.2, g: .35 },
      look: { wax: '#d8602a', wax2: '#ffc23f', cut: '#fffaf0', jelly: '#fffaf0', glow: '#fff3d0', rough: .4, metal: 0, bump: .02, freq: 8 }, face: [0, .23, .31],
      paint: `${Q} float t = r.y + .05 - .09 * abs(fract(a * 3.2) - .5) * 2.; base = mix(base, uWax2, smoothstep(-px, px, t)); base = mix(base, ${C('#ffe08a')}, smoothstep(.3, .7, r.y)); float w = step(.74, q.x) * step(r.y, .24); base = mix(base, ${C('#8e2f1c')}, w * smoothstep(-.3, .4, sin(r.y * 26. + 3. * abs(r.z))));
        base = mix(base, ${C('#ff8a1c')}, step(.76, r.z) * step(length(r.xy - vec2(0., .2)), .2)); base = mix(base, ${C('#5a1a08')}, nap(r, uFace, px));`,
      flesh: `vec2 e = r.xy - uFace.xy; float t = atan(e.y, e.x), d = length(e) + .02 * sin(t * 3. + 1.) ; b = mix(b, ${C('#ffb01c')}, step(.0, r.z) * (1. - smoothstep(.43 - px * 2., .43 + px * 2., d))); g = mix(g, vec3(1., .6, .1), .5 * step(d, .43) * step(.0, r.z)); ${P} b = mix(b, ${C('#ff7a1a')}, z * (1. - smoothstep(-pp, pp, max(abs(p.x) * .8 + abs(p.y - .08) - .1, -1.))));`,
      scenes: [S('#59b7ee', '#2f95d4', '#042f47', '#4d1606', '#ffeedb', -.7, 'cloud'), S('#2a7f50', '#18633a', '#ffffff', '#0a3a20', '#d9f3e2', .7, 'none'), S('#722d64', '#571c4b', '#ffffff', '#310b29', '#ffe2f5', -.4, 'rays')],
      voice: B => { const chip = (o, sr, t, a, R) => { B.hiss(o, sr, t, .005 + R() * .006, a, 2400 + R() * 1500, 8500, R); return B.tone(o, sr, t, 1500 + R() * 1700, 1300, .0025, a * .6); }; return { // 달걀 껍데기가 파삭, 속은 꼬끼오
        crack: (sr, R) => { const o = B.pad(sr, .24); B.hiss(o, sr, 0, .035, 1.2, 1100, 6500, R); B.tone(o, sr, 0, 900, 620, .008, .8); for (let i = 0; i < 20; i++) chip(o, sr, .006 + pow(R(), 1.8) * .19, .3 + R() * .6, R); return o; },
        tick: (sr, R) => { const o = B.pad(sr, .07); for (let i = 0; i < 4; i++) chip(o, sr, R() * .045, .5 + R() * .5, R); return o; },
        snap: (sr, R) => { const o = B.pad(sr, .13); B.tone(o, sr, 0, 1250 + R() * 300, 950, .008, 1); for (let i = 0; i < 6; i++) chip(o, sr, R() * .07, .4 + R() * .5, R); return o; },
        land: (sr, R) => { const o = B.pad(sr, .12); [0, .04, .068].forEach((t, i) => { chip(o, sr, t, .9 * pow(.6, i), R); B.tone(o, sr, t, 1900, 1750, .005, .6 * pow(.6, i)); }); return o; },
        squish: (sr, R) => { const o = B.pad(sr, .54), b = 470 + R() * 50; for (const [t, k, l, d] of [[0, 1, .085, .1], [.1, 1.55, .095, .15], [.21, 1.7, .32, -.32]]) B.tone(o, sr, t, b, b, .1, 1, { len: l, saw: .5, path: u => b * k * (1 + d * u), vib: .012, vr: 9, round: .3 }); return B.mouth(o, sr, [[650, 1000, 4, 1.5], [1500, 2100, 5, 1.1], [3000, 3200, 8, .4]]); } }; }, special: { name: '모이 콕콕콕', kind: 'rain' }, finish: '반숙 완성!' },

    { id: 'dog', big: ['개'], name: '개', group: '동물', feel: '북실북실 복슬복슬', word: ['복슬!', '멍멍!'], rare: 1, radius: d => dog(d), inner: d => dog(d, .06), soften: 0, fit: 1.22, mid: .08, turn: .7,
      cells: 400, sites: spread(400, d => 1 + .8 * ease(.8, .5, near(d, DE)), [1, .6, 1]), still: 1, jitter: .8, stretch: [1, .6, 1], seg: 3, jag: .3, thick: .09, crumb: 2.6, crumbSize: .03, pop: .9, wobble: 1.25, squish: 1.2, charm: dogOn, asleep: 1,
      crack: { runs: [4, 7], reach: [.5, 1.2], crush: .23, shatter: .65, speed: 6, inertia: .9, wander: 1.2, vertical: 1, memory: .4, branch: .3, pass: .4, width: .0085 },
      loosen: { reach: .54, area: .25, share: .24, need: .58 }, fx: { shape: 'puff', c: ['#fff3e0', '#8a5230', '#9fd8ff'], size: 1.2, g: .3 },
      look: { wax: '#fff0db', wax2: '#8a5230', cut: '#ffdcb0', jelly: '#64b8ff', glow: '#bfe6ff', rough: .55, metal: 0, bump: .03, freq: 13 }, face: [0, .1, .38],
      paint: `${Q} float ear = smoothstep(.7, .74, q.x + .06 * r.y) * step(-.95, r.y); base = mix(base, uWax2, ear); base = mix(base, uWax2, z * (1. - smoothstep(-px, px, length((r.xy - vec2(.27, .2)) * vec2(1., .84)) - .23 - .02 * sin(atan(r.y - .2, r.x - .27) * 5. + 1.)))); vec3 ik = ${C('#2c1710')};
        base = mix(base, ik, z * ${oval('r.xy', 0, -.12, .12, .085)}); base = mix(base, vec3(1.), z * .8 * ${oval('r.xy', -.035, -.09, .03, .016)}); base = mix(base, ${C('#ff8fa6')}, z * step(r.y, -.27) * ${oval('r.xy', 0, -.31, .08, .15)}); ${lips(-.25, .1, .013, 'ik')} base = mix(base, r.x > 0. ? ${C('#fff0db')} : ik, nap(r, uFace, px));`,
      flesh: `float y = r.y * 3.1, row = floor(y); vec2 c = vec2(a * 1.75 + row * .5, y), f = fract(c) - .5; float h = hash(vec3(floor(c), 2.)) * 6.28; f = vec2(f.x * 1.7 * max(.4, length(r.xz)), f.y) ; f = vec2(f.x * cos(h) - f.y * sin(h), f.x * sin(h) + f.y * cos(h)); f = abs(f); float d = min(seg(f, vec2(0.), vec2(.17, 0.)) - .05, length(f - vec2(.2, .06)) - .075); b = mix(b, vec3(1.), .92 * calm * step(abs(r.y), .78) * (1. - smoothstep(-px * 3., px * 3., d)));
        ${P} b = mix(b, vec3(.03, .04, .09), z * (1. - smoothstep(-pp, pp, (length((p - vec2(0., .06)) / vec2(.13, .09)) - 1.) * .09)));`,
      scenes: [S('#ffcf4a', '#f0ae14', '#4a3000', '#4a2814', '#fff0db', -.7, 'none'), S('#ff7f68', '#ea5a40', '#43100a', '#4a1a10', '#ffeae0', .7, 'dots'), S('#7ccb6c', '#4fa840', '#0f3a08', '#123f0c', '#e4f7dd', -.4, 'check')],
      voice: B => ({ // 북실북실 빗질, 속은 멍멍
        crack: (sr, R) => { const o = B.pad(sr, .3); for (let i = 0; i < 3; i++) B.hiss(o, sr, i * .062 + R() * .01, .075, 1.4 - i * .25, 210, 980, R, { in: .02, flat: 1, sweep: 1.6 }); return B.tone(o, sr, 0, 175 + R() * 30, 105, .04, .9); },
        tick: (sr, R) => { const o = B.pad(sr, .09); return B.hiss(o, sr, 0, .07, 1, 600, 2600, R, { in: .022, flat: 1, sweep: 1.4 }); },
        snap: (sr, R) => { const o = B.pad(sr, .18); B.hiss(o, sr, 0, .07, 1, 450, 2000, R, { in: .012, flat: 1 }); return B.tone(o, sr, .02, 250 + R() * 60, 460, .028, 1); },
        land: (sr, R) => { const o = B.pad(sr, .18); B.tone(o, sr, 0, 135 + R() * 25, 92, .04, 1); return B.hiss(o, sr, 0, .07, .9, 260, 1100, R, { in: .008, flat: 1 }); },
        squish: (sr, R) => { const o = B.pad(sr, .36), b = 330 + R() * 50; for (const [t, k] of [[0, 1], [.17, 1.12]]) { B.tone(o, sr, t, b, b, .1, 1, { len: .13, saw: .6, path: u => b * k * (.85 + .5 * sin(PI * pow(u, .55))), round: .35 }); B.hiss(o, sr, t, .02, .5, 700, 2600, R); } return B.mouth(o, sr, [[480, 980, 3, 1.6], [1250, 1750, 5, 1]]); } }), special: { name: '뼈다귀 파기', kind: 'claw' }, finish: '참 잘했멍!' },

    { id: 'pig', big: ['돼지'], name: '돼지', group: '동물', feel: '저금통처럼 쨍그랑', word: ['쨍강!', '꿀꿀!'], rare: 2, radius: d => pig(d), inner: d => pig(d, .04), pins: PE, soften: 0, fit: 1.24, mid: .04, turn: .7,
      cells: 420, sites: spread(420, d => 1 + 1.3 * ease(.5, .36, angle(d, PA)) + .8 * ease(.46, .3, near(d, PE))), stretch: [1, 1, 1], still: 1, jitter: .25, seg: 1, jag: 0, thick: .06, crumb: 1, crumbSize: .03, pop: 1.45, wobble: .7, squish: .95, charm: curl, asleep: 1,
      crack: { runs: [3, 5], reach: [2, 3.8], crush: .1, shatter: .2, speed: 20, inertia: 2.4, wander: .25, vertical: 0, memory: .85, branch: .2, pass: .75, width: .0075 },
      loosen: { reach: .64, area: .36, share: .16, need: 1.25 }, fx: { shape: 'coin', c: ['#ffd23a', '#ffe98a', '#ffb01c'], size: 1.2 },
      look: { wax: '#ff9ab5', wax2: '#ff7096', cut: '#fff4f4', jelly: '#38d6c0', glow: '#b8fff0', rough: .06, metal: 0, bump: .003, freq: 3 }, face: [0, .16, .4],
      paint: `${Q} base = mix(base, uWax2, step(.9, r.z) * smoothstep(1.005, 1.03, r.z) * .55); base = mix(base, ${C('#b52b54')}, step(.9, r.z) * ${oval('q', .11, -.225, .045, .075)}); base = mix(base, ${C('#5c1230')}, step(.6, r.y) * (1. - smoothstep(-px, px, max(abs(r.x) - .035, abs(r.z - .02) - .2)))); base = mix(base, uWax2, step(.02, r.z) * smoothstep(.95, 1.0, length(r)) * step(.35, r.y) * .75);
        base = mix(base, ${C('#ff5f88')}, z * .55 * (1. - smoothstep(.05, .16, length(q - vec2(.58, -.12))))); base = mix(base, ${C('#6b1836')}, nap(r, uFace, px)); { vec2 l = vec2(r.x, r.y + .42); base = mix(base, ${C('#6b1836')}, z * (1. - smoothstep(-px, px, max(abs(length(l) - .12) - .013, l.y + .03)))); }`,
      flesh: `float y = r.y * 3., row = floor(y); vec2 c = vec2(a * 1.75 + row * .5, y), f = fract(c) - .5; f.x *= 1.7 * max(.4, length(r.xz)); f += (vec2(hash(vec3(floor(c), 1.)), hash(vec3(floor(c), 4.))) - .5) * .3; vec2 k = vec2((floor(c.x) + .5 - row * .5) / 1.75, (row + .5) / 3.); float R = length(f), m = step(abs(r.y), .76) * (cos(k.x) < .1 ? 1. : step(1.5, length((vec2(sin(k.x) * .9, k.y) - uFace.xy) / uFace.z * vec2(.95, 1.4)))); b = mix(b, vec3(1., .68, .08), m * (1. - smoothstep(.27 - px * 3., .27 + px * 3., R))); b = mix(b, vec3(1., .86, .35), m * (1. - smoothstep(.02, .035, abs(R - .2)))); b = mix(b, vec3(.05, .5, .42), m * (1. - smoothstep(.07, .08, max(abs(f.x), abs(f.y)))));`,
      scenes: [S('#2f69d4', '#1e50ae', '#ffffff', '#0e2c6e', '#dce8ff', -.7, 'coins'), S('#ffe06b', '#f3bd2c', '#4a3000', '#5c1230', '#ffe6ee', .7, 'none'), S('#1f6b50', '#115039', '#ffffff', '#073021', '#d5f2e6', -.4, 'stripe')],
      voice: B => { const china = (o, sr, t, f, d, a) => { for (const [r, g] of [[1, 1], [1.83, .7], [2.71, .5], [4.1, .3]]) B.tone(o, sr, t, f * r, f * r, d / sqrt(r), a * g); return o; }; return { // 도자기가 쨍강, 동전이 짤랑, 속은 꿀꿀
        crack: (sr, R) => { const o = B.pad(sr, .34), f = 1050 + R() * 300; B.tone(o, sr, 0, 310, 190, .02, 1); B.hiss(o, sr, 0, .02, 1.2, 1800, 9000, R); china(o, sr, 0, f, .032, .9); china(o, sr, .028 + R() * .01, f * 1.42, .028, .6); china(o, sr, .07 + R() * .02, f * 1.9, .03, .4); return o; },
        tick: (sr, R) => { const o = B.pad(sr, .09), f = 2600 + R() * 700; B.tone(o, sr, 0, f, f, .009, 1); return B.tone(o, sr, 0, f * 1.83, f * 1.83, .005, .5); },
        snap: (sr, R) => { const o = B.pad(sr, .3), f = 1500 + R() * 500; china(o, sr, 0, f, .03, 1); B.hiss(o, sr, 0, .008, .7, 2500, 9000, R); return B.tone(o, sr, .045, 3400 + R() * 500, 3400, .045, .5); },
        land: (sr, R) => { const o = B.pad(sr, .36), f = 3300 + R() * 500; [0, .075, .125, .155].forEach((t, i) => { B.tone(o, sr, t, f, f, .035, .9 * pow(.66, i)); B.tone(o, sr, t, f * 1.34, f * 1.34, .025, .6 * pow(.66, i)); }); return o; },
        squish: (sr, R) => { const o = B.pad(sr, .4), b = 210 + R() * 30; for (const t of [0, .15]) { B.hiss(o, sr, t, .11, 1.3, 260, 1500, R, { rip: [62, 48], flat: 1 }); B.tone(o, sr, t, b, b, .1, .8, { len: .11, saw: .8, path: u => b * (1 + .35 * u), am: .6, ar: 48 }); } const m = B.mouth(o, sr, [[420, 640, 3, 1.5], [1250, 1500, 5, 1]]); return B.tone(m, sr, .27, 620, 620, .1, .5, { len: .11, path: u => 620 + 420 * u, round: .6 }); } }; }, special: { name: '꿀꿀 뻥튀기', kind: 'pop' }, finish: '돈벼락!' }
  ];
});
