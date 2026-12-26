/* 포춘 왁뿌: 행운 동물과 자연 볼 묶음 하나. 비단잉어, 장수거북, 까치, 네잎클로버, 두루미, 아기 코끼리. 볼마다 모양, 깨지는 방식, 무늬, 소리를 한 칸에 둔다 */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, acos, atan2 } = Math;
  const { TAU, ease, mix, soft, softMax, nrm, dot, cross, angle, fib, egg, flat, Kit, S } = T;
  const lazy = f => { let v; return () => v || (v = f()); }; // 처음 부술 때 한 번만 셈한다. 첫 화면을 늦추지 않으려고

  /* ---------- 같이 쓰는 연장 ---------- */
  const DUST = fib(8000), spread = (n, w, M = [1, 1, 1]) => { // 귀처럼 얇은 데는 촘촘히, 넓은 데는 성기게 조각 자리를 뿌린다. M: 결(stretch)
    let got; return () => { if (got) return got; const W = DUST.map(p => w(nrm(p.map((x, i) => x / M[i])))), far = new Float32Array(DUST.length).fill(9); let k = 40; got = []; while (got.length < n) { const p = DUST[k]; got.push(p); let b = -1; for (let i = 0; i < far.length; i++) { const q = DUST[i], d = (1 - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]) * W[i] * W[i]; if (d < far[i]) far[i] = d; if (far[i] > b) { b = far[i]; k = i; } } } return got; };
  };
  const side = (d, f) => f([abs(d[0]), d[1], d[2]]); // 양쪽에 똑같이
  const roll = (d, t) => { const c = cos(t), s = sin(t); return [d[0] * c + d[1] * s, d[1] * c - d[0] * s, d[2]]; }; // 앞에서 봤을 때 t만큼 돌린다
  const lobe = (d, c, R, t = 0) => t ? egg(roll(d, t), roll(c, t), R) : egg(d, c, R);
  const way = P => t => { // 점들을 부드럽게 지나가는 길
    const n = P.length - 1, x = t * n, i = min(n - 1, max(0, Math.floor(x))), f = x - i, g = k => P[k] || P[k < 0 ? 0 : n].map((v, j) => 2 * v - P[k < 0 ? 1 : n - 1][j]), a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * f * f * f)); };
  const fan = (k, at, dir, wide, long, open, cut, cols, th = .04) => { // 하늘하늘한 지느러미. open: 벌어진 각도, cut: 가운데가 파인 만큼, cols: 뿌리에서 끝까지 색
    const f = nrm(dir), s = nrm(wide), n = cross(s, f), m = cols.length;
    cols.forEach((c, i) => { for (const z of [1, -1]) k.grid(max(3, 10 / m | 0), 16, (t, u) => { const v = (i + t) / m, q = u * 2 - 1, a = q * open, L = long * (1 - cut * exp(-pow(q / .42, 2)) - .42 * pow(abs(q), 5)) * v, w = .022 * sin(q * 14) * v, h = z * th * (1 - pow(abs(q), 4)) * (1 - .8 * v * v);
      return [[0, 1, 2].map(j => at[j] + (f[j] * cos(a) + s[j] * sin(a)) * L + n[j] * (w + h)), [0, 1, 2].map(j => z * (n[j] - s[j] * .3 * cos(q * 14) * v + s[j] * q * .3) + (j === 1 ? .25 : 0))]; }, c); }); return k; };
  const sickle = (k, at, a, bend, long, wide, lean, col, z0 = .05) => { // 앞에서 보이게 옆으로 휘는 깃털 한 장. a: 처음 기울기, bend: 휘는 각도
    const g = t => a + bend * t, mid = t => [at[0] + long / bend * (cos(a) - cos(g(t))), at[1] + long / bend * (sin(g(t)) - sin(a)), at[2] - lean * t];
    for (const z of [1, -1]) k.grid(11, 4, (t, u) => { const m = mid(t), c = u * 2 - 1, w = wide * pow(sin(PI * (.05 + .945 * pow(t, 1.5))), .75) * c, x = cos(g(t)), y = -sin(g(t)); return [[m[0] + x * w, m[1] + y * w, m[2] + z * z0 * (1 - c * c)], [x * c * .7, y * c * .7, z]]; }, col); return k;
  };
  const lay = (lines, gap, wide, fill) => { // 모서리 양옆에 조각 자리를 짝지어 놓으면 금이 그 모서리를 따라간다
    const o = [], far = (p, k) => o.every(q => angle(p, q) > k);
    for (const [a, b] of lines) { const m = max(1, Math.round(angle(a, b) / gap)); for (let i = 0; i < m; i++) { const t = (i + .5) / m, p = nrm([0, 1, 2].map(j => mix(a[j], b[j], t))), s = nrm(cross(p, [0, 1, 2].map(j => b[j] - a[j]))), two = [1, -1].map(k => nrm(p.map((x, j) => x + s[j] * k * gap * wide))); if (two.every(q => far(q, gap * .5))) o.push(...two); } }
    for (const p of fib(1400)) if (far(p, gap * fill)) o.push(p); return o;
  };
  // 무늬 연장: F는 셰이더 숫자, C는 색, oval은 앞에서 본 타원 칠, lips는 잠든 입
  const F = x => (+x).toFixed(4), C = h => 'vec3(' + T.lin(h).map(F).join() + ')';
  const oval = (p, x, y, a, b) => `(1. - smoothstep(-px, px, (length((${p} - vec2(${F(x)}, ${F(y)})) / vec2(${F(a)}, ${F(b)})) - 1.) * ${F(min(a, b))}))`;
  const lips = (x, y, w, t, c) => `{ vec2 l = vec2(abs(r.x - ${F(x)}) - ${F(w)}, r.y - ${F(y)}); base = mix(base, ${c}, step(.3, r.z) * (1. - smoothstep(-px, px, max(abs(length(l) - ${F(w)}) - ${F(t)}, l.y)))); }`;
  const Q = 'vec2 q = vec2(abs(r.x), r.y); float z = step(.2, r.z);';

  /* ---------- 비단잉어: 앞을 보며 몸을 살짝 튼 통통한 잉어 ---------- */
  const koi = (d, k = 0) => {
    let r = softMax(egg(d, [-.3, -.04, .14], [.72, .64, .78]), egg(d, [.26, .02, -.2], [.72, .5, .6]), .22); r = softMax(r, egg(d, [.78, .2, -.4], [.36 - k, .2 - k * .6, .22 - k * .6]), .24);
    return flat(r, d, .7, .1);
  };
  const koiOn = () => {
    const k = new Kit(), a = '#ff7a2a', w = '#fff3e4', m = '#ffc79a';
    fan(k, [.98, .24, -.46], [.42, .9, .1], [.9, -.42, .1], .84, .78, .3, [a, m, w]); // 꼬리
    fan(k, [.08, .42, -.1], [.22, .95, -.05], [.95, -.2, -.12], .5, 1.05, 0, [a, m]); // 등지느러미
    fan(k, [-.9, -.2, .2], [-.86, -.36, .2], [.3, -.9, .3], .42, .72, 0, [m, w]); fan(k, [.36, -.3, .54], [.8, -.36, .5], [-.3, -.85, .3], .44, .72, 0, [m, w]); // 가슴지느러미
    for (const s of [-1, 1]) { k.tube(t => [-.3 + s * (.15 + .2 * t + .05 * sin(t * 4)), -.26 - .04 * sin(t * 3) - .2 * t * t, .88 + .07 * sin(t * PI) - .08 * t], t => .034 * (1.05 - t * .75), 12, a, 7); k.ball([-.3 + s * .15, -.255, .875], .04, a, 7); } // 수염
    return k.o;
  };

  /* ---------- 장수거북: 육각 조각을 덮은 높은 등딱지, 내민 머리, 네 발 ---------- */
  const TA = nrm([0, .9, .42]), TU = nrm(cross([1, 0, 0], TA)), TX = cross(TA, TU); // 등딱지의 꼭대기는 앞으로 조금 숙였다
  const dome = d => egg(d, [0, .02, -.14], [1.04, .92, .96]), thead = (d, k = 0) => egg(d, [0, -.2, .6], [.48 - k, .43 - k, .58 - k]);
  const PL = []; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const x = (i + j / 2) * .43, y = j * .3724, t = hypot(x, y), a = atan2(x, y), e = sin(t), p = [0, 1, 2].map(q => TA[q] * cos(t) + (TX[q] * sin(a) + TU[q] * cos(a)) * e); if (t < 2 && p[1] * dome(p) > -.2 && dome(p) > thead(p) + .02) PL.push(p); } // 벌집 자리를 등에 덮는다
  const turtle = (d, k = 0) => {
    let r = dome(d), y = r * d[1]; if (!k) { let a = -1, b = -1; for (const p of PL) { const c = dot(d, p); if (c > a) { b = a; a = c; } else if (c > b) b = c; } r += y > -.24 ? .05 * ease(0, .06, a - b) * ease(-.02, .16, r - thead(d)) : 0; }
    r = mix(r * .84, r, ease(-.5, -.34, y)) + .07 * exp(-pow((y + .33) / .09, 2)); // 등딱지 테두리
    r = max(r, side(d, e => max(egg(e, [.62, -.6, .52], [.29 - k, .25 - k * .5, .36 - k]), egg(e, [.66, -.6, -.52], [.28 - k, .25 - k * .5, .32 - k]))));
    return flat(max(r, thead(d, k * .6)), d, .8, .08);
  };
  const TS = lazy(() => (() => { const o = PL.slice(); for (const p of fib(520)) if (PL.every(q => angle(p, q) > .27)) o.push(p); return o; })());
  const turtleOn = () => { const k = new Kit(); k.tube(t => [.12 * sin(t * 4), -.42 - .1 * t, -.95 - .3 * t], t => .1 * (1.04 - t), 7, '#8fdcae', 8);
k.tube(t => [.02 * sin(t * 3), .9 + .12 * t, .04], .035, 4, '#4fae52', 7); sickle(k, [.0, .98, .05], -.35, -1.15, .4, .13, -.04, '#55b95a', .04); sickle(k, [.01, .98, .04], .3, 1.2, .46, .14, -.04, '#74cf62', .04); return k.o; }; // 등에 새싹이 났다

  /* ---------- 까치: 동글동글 검고 흰 몸, 비스듬히 선 긴 꼬리 ---------- */
  const horn = (d, e, w, h, p = 1) => h * pow(max(0, 1 - angle(d, e) / w), p); // 뾰족하게 솟은 것
  const MB = nrm([0, .1, 1]), magpie = (d, k = 0) => {
    let r = softMax(egg(d, [0, -.12, 0], [.92, .76, .84]), egg(d, [0, .22, .04], [.76, .66, .74]), .3); if (!k) r += horn([d[0], (d[1] - MB[1]) * 1.25 + MB[1], d[2]].map((x, i, a) => x / hypot(...a)), MB, .15, .3, .9);
    return flat(softMax(r, side(d, e => lobe(e, [.84, -.14, -.02], [.17, .46 - k, .42 - k], .22)), .05), d, .78, .1);
  };
  const magpieOn = () => {
    const k = new Kit(); [[.66, .16, 1.5, '#2450ad'], [.5, .16, 1.36, '#26397c'], [.84, .16, 1.3, '#2f78c8'], [.58, .16, 1.66, '#1a2c5e']].forEach(([a, b, l, c], i) => sickle(k, [.24, -.02, -.66 - .06 * i], a, b, l, .13, .1, c));
    for (const s of [-1, 1]) { k.tube(t => [s * .27, -.7 - .24 * t, .34 + .05 * t], .045, 4, '#59607c', 8); for (const i of [-1, 0, 1]) k.tube(t => [s * .27 + i * .13 * t, -.925 - .015 * t, .38 + (.26 - .05 * abs(i)) * t], t => .045 - .012 * t, 5, '#59607c', 7); }
    k.leaf([.0, .82, .08], [-.3, .9, .1], [.2, .2, 1], .3, .08, .7, '#2c3150', .03); k.leaf([-.02, .82, .06], [-.8, .7, .1], [.2, .2, 1], .25, .07, .7, '#2c3150', .03); return k.o; // 뻗친 머리깃
  };

  /* ---------- 네잎클로버: 하트 꼴 잎 넷 ---------- */
  const clover = (d, k = 0) => {
    const s = hypot(d[0], d[1]), u = ((atan2(d[1], d[0]) % (PI / 2)) + PI / 2) % (PI / 2) - PI / 4, v = min(1, abs(u) / (PI / 4) * (1 + 2.4 * k) + .6 * k), g = 1 - v;
    const R = .4 + .8 * pow(max(0, cos(v * PI / 2)), .55) - .17 * exp(-pow(v / .17, 2)), t = .6;
    const r = pow(pow(s / R, 2.5) + pow(abs(d[2]) / t, 2.5), -1 / 2.5), far = ease(.2 + k * 2, .62 + k * 2, s);
    return r * (1 - (.17 + k * .5) * far * exp(-pow(g / .17, 2)) - .025 * far * exp(-pow(v / .1, 2)));
  };
  const VS = lazy(() => lay(Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4, e = [cos(a), sin(a), 0]; return [[nrm([e[0] * .16, e[1] * .16, 1]), nrm([e[0], e[1], .02])], [nrm([e[0], e[1], -.02]), nrm([e[0] * .16, e[1] * .16, -1])]]; }).flat(), .19, .42, .84));
  const cloverOn = () => { const k = new Kit(); k.tube(way([[0, -.32, -.1], [.02, -.72, -.04], [.1, -1.06, .06], [.3, -1.3, .14]]), t => .085 + .03 * t * t, 18, '#3f9a3a', 10); k.ball([.305, -1.305, .142], [.115, .1, .115], '#8fce62', 9); return k.o; };

  /* ---------- 두루미: 목을 접어 쉬는 새. 한 다리로 섰다 ---------- */
  const CR = nrm([0, .94, .3]), CB = nrm([0, .5, 1]), crane = (d, k = 0) => {
    let r = softMax(egg(d, [0, .5, .08], [.54, .54, .54]), egg(d, [0, -.22, 0], [.78, .6, .74]), .12); r = softMax(r, side(d, e => lobe(e, [.66, -.24, -.12], [.24, .44, .5], .3)), .16); r = softMax(r, egg(d, [.3, -.3, -.5], [.4, .3, .5]), .12);
    if (!k) r += horn(d, CB, .16, .72, .9) + .06 * sqrt(max(0, 1 - pow(angle(d, CR) / .2, 2)));
    return flat(r, d, .78, .1);
  };
  const craneOn = () => {
    const k = new Kit(), leg = '#565b70'; k.tube(way([[-.12, -.66, .05], [-.13, -.98, .05], [-.12, -1.3, .05]]), .05, 10, leg, 8); k.ball([-.13, -.98, .05], .072, leg, 8); for (const i of [-1, 0, 1]) k.tube(t => [-.12 + i * .17 * t, -1.3 - .02 * t, .05 + (.28 - .05 * abs(i)) * t], t => .045 - .015 * t, 5, leg, 7); k.tube(t => [-.12, -1.3 - .02 * t, .05 - .16 * t], t => .045 - .015 * t, 4, leg, 7);
    k.tube(way([[.26, -.66, .16], [.42, -.92, .36], [.2, -1.0, .3]]), .045, 12, leg, 8); k.ball([.41, -.92, .355], .065, leg, 8); for (const i of [-1, 0, 1]) k.tube(t => [.2 - .13 * t, -1.0 - .1 * t + i * .05 * t, .3 + i * .05 * t], t => .04 - .015 * t, 4, leg, 6); // 접은 다리
    [[1.5, .75, .95, '#1f2338'], [1.72, .7, .9, '#2c3150'], [1.28, .8, .98, '#2c3150'], [1.94, .65, .8, '#1f2338']].forEach(([a, b, l, c], i) => sickle(k, [.42, -.2 - .03 * i, -.5 - .05 * i], a, b, l, .15, -.05, c)); return k.o;
  };

  /* ---------- 아기 코끼리: 큰 귀, 번쩍 든 코, 머리에 꽃 한 송이 ---------- */
  const elephant = (d, k = 0) => {
    let r = softMax(egg(d, [0, .06, 0], [.82, .76, .78]), egg(d, [0, -.3, .04], [.78, .54, .74]), .2); r = softMax(r, egg(d, [0, -.14, .46 - k * 3], [.3, .26, .44]), .12);
    r = softMax(r, side(d, e => egg(e, [.4, -.66, .38], [.27, .24, .36])), .06);
    return flat(max(r, side(d, e => max(lobe(e, [.9, .22, -.08], [.46 - k * .5, .5 - k * .5, .17 - k], .1), lobe(e, [.86, -.08, -.06], [.3 - k * .5, .42 - k * .5, .15 - k], -.15)) - .06 * exp(-pow(angle(e, nrm([.95, .14, .2])) / .26, 4)) * (1 - k * 3))), d, .84, .08);
  };
  const elephantOn = () => {
    const k = new Kit(), c = '#9fb6cf', d = '#8099b8', at = way([[0, -.17, .66], [.06, -.34, 1.0], [.38, -.44, 1.18], [.74, -.22, 1.12], [.84, .14, 1.0], [.74, .44, .96], [.84, .66, .98]]), R = t => .185 - .085 * t; k.tube(at, R, 36, c, 12);
    for (const u of [.2, .3, .4, .5, .6, .7, .8]) k.tube(t => at(u + t * .02), t => R(u) + .008, 2, d, 12); const e = at(1); k.tube(t => at(.955 + .05 * t), t => .1 + .025 * sin(t * PI * .8), 5, c, 14); k.ball([e[0] + .003, e[1] + .008, e[2]], [.1, .05, .09], '#ffb3c0', 9);
    const o = [-.4, .74, .5], n = nrm([-.25, .35, .9]), u = nrm(cross([0, 1, 0], n)), v = cross(n, u); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, f = [0, 1, 2].map(j => u[j] * cos(a) + v[j] * sin(a) + n[j] * .1); k.ball(o.map((x, j) => x + f[j] * .125), [.095, .095, .05], '#ff8fb3', 8); } k.ball(o.map((x, j) => x + n[j] * .045), .062, '#ffd23f', 9);
    k.tube(way([[.3, -.2, -.72], [.62, -.3, -.98], [.94, -.12, -1.0]]), t => .05 - .015 * t, 10, d, 7); k.ball([.97, -.09, -1.0], [.08, .09, .07], '#5f7898', 8); return k.o;
  };

  return [
    { id: 'koi', big: ['비단', '잉어'], name: '비단잉어', group: '자연', feel: '비늘이 물방울처럼 퐁퐁', word: ['퐁퐁!', '첨벙!'], rare: 2, radius: d => koi(d), inner: d => koi(d, .05), soften: 0, fit: 1.36, mid: .16, turn: .7,
      cells: 300, sites: spread(300, d => 1 + 1.1 * ease(.6, .3, angle(d, nrm([.84, .16, -.42])))), still: 1, jitter: .35, stretch: [1, 1, 1], seg: 2, jag: .28, thick: .055, crumb: .5, crumbSize: .026, pop: 1.15, wobble: 1.35, squish: 1.15, charm: koiOn, asleep: 1,
      crack: { runs: [2, 4], reach: [.7, 1.7], crush: .22, shatter: .95, speed: 10, inertia: 1.2, wander: .6, vertical: 0, memory: .6, branch: .12, pass: .75, width: .0075, curl: .9 },
      loosen: { reach: .56, area: .25, share: .22, need: .52 }, fx: { shape: 'bubble', c: ['#ffffff', '#a8ecff', '#ffd0a8'], size: 1.35, g: .7 },
      look: { wax: '#fff6ea', wax2: '#ff6d1c', cut: '#ffd9bd', jelly: '#45cfe6', glow: '#b8fbff', rough: .14, metal: 0, bump: .006, freq: 5, shiny: .2 }, face: [-.3, .06, .34],
      paint: `float w = .07 * sin(r.x * 7. + 2. * r.z) + .06 * sin(r.y * 9. + r.z * 5.); float d = min(min(length((r - vec3(-.2, .62, .3)) / vec3(.36, .3, .5)), length((r - vec3(.52, .24, .12)) / vec3(.34, .4, .5))), min(length((r - vec3(.98, .2, -.42)) / vec3(.2, .4, .4)), min(length((r - vec3(-.86, -.02, -.3)) / vec3(.4, .4, .42)), length((r - vec3(.12, .3, -.8)) / vec3(.42, .5, .3))))) + w;
        float fc = length((r.xy - vec2(-.3, .02)) / vec2(.5, .4)); base *= mix(1., mix(.84, 1., smoothstep(.04, .2, mid)), smoothstep(1., 1.25, r.z < .2 ? 2. : fc)); base = mix(base, uWax2 * (.9 + .1 * smoothstep(.0, .3, mid)), 1. - smoothstep(.96 - px, 1. + px, d)); vec2 q = vec2(abs(r.x + .3), r.y); float z = step(.2, r.z);
        base = mix(base, ${C('#ff9a8a')}, z * .6 * (1. - smoothstep(.04, .13, length(q - vec2(.36, -.07))))); base = mix(base, ${C('#c9562a')}, z * (1. - smoothstep(-px, px, abs(length((q - vec2(0., -.13)) * vec2(.8, 1.)) - .045) - .017))); base = mix(base, ${C('#4a2a2e')}, nap(r, uFace, px));`,
      flesh: `float d = min(abs(sin(length((r - vec3(.75, -.35, .3)) * vec3(1., 1.5, 1.)) * 15.)), 1.), e = abs(sin(length((r - vec3(-.75, .62, .2)) * vec3(1., 1.5, 1.)) * 15.)); float s = length(r - vec3(.75, -.35, .3)) < .62 ? d : length(r - vec3(-.75, .62, .2)) < .5 ? e : 1.; b = mix(b, vec3(.95, 1., 1.), .8 * calm * (1. - smoothstep(.1, .3, s))); b = mix(b, b * vec3(.5, .75, 1.), smoothstep(.1, -.7, r.y) * .6);`,
      scenes: [S('#1f7f8f', '#0f6472', '#ffffff', '#05363f', '#d5f3f7', -.7, 'wave'), S('#ffd36b', '#f2b232', '#4a2f00', '#5a2503', '#fff0d2', .7, 'none'), S('#7a4fb5', '#5f3896', '#ffffff', '#2c1452', '#efe4ff', -.4, 'bubbles')],
      voice: B => { const drip = (o, sr, t, f, a, d = .035) => B.tone(o, sr, t, f, f, d, a, { len: d * 2.6, path: u => f * (.8 + 1.25 * u * u), round: .45 }); return { // 물방울이 퐁퐁, 속은 첨벙
        crack: (sr, R) => { const o = B.pad(sr, .36), f = 520 + R() * 160; drip(o, sr, 0, f, 1, .04); drip(o, sr, .062 + R() * .012, f * 1.5, .75); drip(o, sr, .125 + R() * .02, f * 2.05, .5, .026); B.hiss(o, sr, 0, .16, .5, 900, 3600, R, { in: .004, sweep: .5 }); return B.tone(o, sr, 0, 170, 120, .03, .5); },
        tick: (sr, R) => { const o = B.pad(sr, .12); drip(o, sr, 0, 1250 + R() * 500, 1, .02); return drip(o, sr, .045, 1700 + R() * 500, .55, .014); },
        snap: (sr, R) => { const o = B.pad(sr, .2), f = 760 + R() * 420; drip(o, sr, 0, f, 1, .045); return B.hiss(o, sr, .01, .09, .4, 1500, 5200, R, { in: .01 }); },
        land: (sr, R) => { const o = B.pad(sr, .2); drip(o, sr, .01, 330 + R() * 90, 1, .05); return B.hiss(o, sr, 0, .11, .7, 600, 2600, R, { in: .003, sweep: .6 }); },
        squish: (sr, R) => { const o = B.pad(sr, .44); B.hiss(o, sr, 0, .3, 1.5, 320, 2400, R, { in: .012, sweep: .45 }); B.tone(o, sr, 0, 210 + R() * 40, 95, .05, 1); for (let i = 0; i < 4; i++) drip(o, sr, .1 + i * .062 + R() * .015, 420 * pow(1.28, i) + R() * 60, .5, .03); return o; } }; }, special: { name: '첨벙 소용돌이', kind: 'drill' }, finish: '물 만났다!' },

    { id: 'turtle', big: ['장수', '거북'], name: '장수거북', group: '자연', feel: '육각 등딱지가 뚝뚝', word: ['뚝!', '느릿!'], rare: 2, radius: d => turtle(d), inner: d => turtle(d, .06), soften: 0, fit: 1.22, mid: .08, turn: .6,
      cells: 261, sites: TS, still: 1, jitter: .06, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .13, crumb: .7, crumbSize: .034, pop: .7, wobble: .55, squish: .9, charm: turtleOn, asleep: 1,
      crack: { runs: [2, 4], reach: [1.1, 2.3], crush: .28, shatter: .75, speed: 6, inertia: 1.4, wander: .5, vertical: 0, memory: .7, branch: .2, pass: .85, width: .0125 },
      loosen: { reach: .68, area: .38, share: .16, need: .52 }, fx: { shape: 'paper', c: ['#e0b04f', '#8fdcae', '#fff3cf'], size: 1.15 },
      look: { wax: '#c98a34', wax2: '#8fdcae', cut: '#f6dfae', jelly: '#a47cf2', glow: '#e6d2ff', rough: .2, metal: 0, bump: .008, freq: 5 }, face: [0, -.12, .29],
      paint: `${Q} float hd = max(step(length((r - vec3(0., -.2, .6)) / vec3(.5, .45, .6)), 1.), step(r.y, -.42)), rim = (1. - hd) * step(r.y, -.215); float t = smoothstep(.1, .13, mid); vec3 c = mix(${C('#6e3f14')}, base, t); c = mix(c, ${C('#e8b95a')}, smoothstep(.4, .43, mid) * .9); c = mix(c, base * 1.05, smoothstep(.56, .59, mid));
        c = mix(c, ${C('#e8c376')}, rim); base = mix(c, uWax2, hd); base = mix(base, ${C('#5cb585')}, hd * step(r.z, .95) * (1. - smoothstep(.05, .06, length(fract(r * 4.6) - .5) - .12))* step(r.y, -.42)); z *= hd;
        base = mix(base, ${C('#ff9c94')}, z * .6 * (1. - smoothstep(.03, .11, length(q - vec2(.3, -.22))))); vec3 ik = ${C('#1f4a3a')}; ${lips(0, -.25, .055, .011, 'ik')} base = mix(base, ik, nap(r, uFace, px));`,
      flesh: `float R = length((r - vec3(0., -.1, .3)) * vec3(1., 1.12, 1.)); float s = abs(fract(R * 5.6 + .06 * sin(a * 7.)) - .5); b = mix(b, vec3(.86, .76, 1.), .85 * calm * (1. - smoothstep(.1, .16, s)));`,
      scenes: [S('#8ed8ef', '#54b8d8', '#053a4e', '#4a2706', '#fff0d2', -.7, 'wave'), S('#2b6a57', '#1a5242', '#ffffff', '#08302a', '#d8f3e6', .7, 'none'), S('#f3a7bd', '#e27a98', '#4d1024', '#5a2410', '#ffeadf', -.4, 'cloud')],
      voice: B => { const knock = (o, sr, t, f, a, R) => { B.tone(o, sr, t, f, f * .94, .028, a); B.tone(o, sr, t, f * 2.63, f * 2.55, .011, a * .55); return B.hiss(o, sr, t, .007, a * .8, 900, 3600, R); }; return { // 딱딱한 판이 뚝, 잠깐 쉬고 또 뚝. 속은 느으릿
        crack: (sr, R) => { const o = B.pad(sr, .36), f = 205 + R() * 50; B.hiss(o, sr, 0, .05, .7, 500, 2200, R, { rip: [60, 90], flat: 1 }); knock(o, sr, .04, f, 1, R); B.tone(o, sr, .04, 92, 64, .05, .9); return knock(o, sr, .175 + R() * .03, f * 1.28, .55, R); },
        tick: (sr, R) => { const o = B.pad(sr, .08); return knock(o, sr, 0, 620 + R() * 160, 1, R); },
        snap: (sr, R) => { const o = B.pad(sr, .24), f = 330 + R() * 110; knock(o, sr, 0, f, 1, R); knock(o, sr, .035, f * 1.5, .5, R); return B.hiss(o, sr, .01, .07, .6, 400, 1700, R, { rip: [52, 34] }); },
        land: (sr, R) => { const o = B.pad(sr, .3), f = 270 + R() * 60; [0, .095, .16, .2].forEach((t, i) => knock(o, sr, t, f * (1 + i * .04), pow(.55, i), R)); return o; }, // 덜그럭덜그럭 눕는다
        squish: (sr, R) => { const o = B.pad(sr, .62), b = 118 + R() * 14; B.tone(o, sr, 0, b, b, .1, 1, { len: .6, saw: .6, path: u => b * (1.25 - .5 * u + .18 * sin(PI * u * 2)), vib: .02, vr: 4, round: .5 }); const m = B.mouth(o, sr, [[330, 760, 4, 1.6], [780, 1150, 5, 1]]); return B.tone(m, sr, .5, 300, 520, .02, .35); } }; }, special: { name: '느릿느릿 쾅', kind: 'slam' }, finish: '만수무강!' },

    { id: 'magpie', big: ['까치'], name: '까치', group: '자연', feel: '깃털이 가볍게 파다닥', word: ['파다닥!', '깍깍!'], rare: 1, radius: d => magpie(d), inner: d => magpie(d, .03), pins: [nrm([0, MB[1] * .5, MB[2]])], soften: 0, fit: 1.28, mid: .16, turn: .7,
      cells: 380, sites: spread(380, d => 1 + 1.5 * ease(.32, .18, angle(d, MB)), [1, .5, 1]), still: 1, jitter: .7, stretch: [1, .5, 1], seg: 3, jag: .22, thick: .04, crumb: 1.3, crumbSize: .026, pop: 1.4, wobble: 1.3, squish: 1.15, charm: magpieOn, asleep: 1,
      crack: { runs: [3, 6], reach: [.6, 1.4], crush: .19, shatter: .6, speed: 14, inertia: 1, wander: .9, vertical: 1.2, memory: .5, branch: .28, pass: .5, width: .006, curl: .6 },
      loosen: { reach: .6, area: .28, share: .24, need: .27 }, fx: { shape: 'petal', c: ['#ffffff', '#2f62c9', '#23263a'], size: 1.35, g: .3 },
      look: { wax: '#232740', wax2: '#fffaf0', cut: '#a9b4dd', jelly: '#ff8a24', glow: '#ffc35a', rough: .3, metal: 0, bump: .014, freq: 8, shiny: .45 }, face: [0, .23, .33],
      paint: `${Q} float wing = smoothstep(-px, px, q.x - .775 + .22 * (r.z + .02) * (r.z + .02) + .1 * max(0., r.y)) * step(r.y, .42), y = r.y + .1 + .035 * abs(sin(a * 7.)); base = mix(base, uWax2, (1. - smoothstep(-px, px, y)) * smoothstep(-.35, -.2, r.z + .4 * step(r.y, -.5)));
        float f = abs(fract(r.y * 5.5 + .5 * abs(r.z)) - .5); vec3 bl = mix(${C('#2f62c9')}, ${C('#19316f')}, smoothstep(.1, .5, f)); bl = mix(bl, uWax2, smoothstep(.13, .15, r.y)); base = mix(base, bl, wing); { vec3 e = normalize(r); e.y = (e.y - .0995) * 1.25; base = mix(base, e.y < -.02 ? ${C('#6f7aa6')} : ${C('#a9b4da')}, step(.3, r.z) * (1. - smoothstep(-px, px, length(e.xy) - .142))); }
        base = mix(base, ${C('#ff8fa6')}, z * .7 * (1. - smoothstep(.04, .11, length(q - vec2(.34, .14))))); base = mix(base, ${C('#fff3da')}, nap(r, uFace, px));`,
      flesh: `float t = r.y; b = mix(b, b * vec3(1., .72, .5), smoothstep(.1, -.8, t)); float s = abs(fract(a * 4. / 3.14159) - .5); b = mix(b, b * vec3(1., .8, .55), .5 * calm * smoothstep(.12, .0, s) * step(t, .55)); float d = .66 + .12 * cos(a * 4.); b = mix(b, ${C('#5f9a3c')}, smoothstep(d - px, d + px, t)); b = mix(b, ${C('#7a5a34')}, smoothstep(.835, .85, t));`,
      scenes: [S('#ffcf5e', '#f1ae24', '#452c00', '#232740', '#fff1d2', -.7, 'cloud'), S('#e86a5c', '#cf4a3c', '#2c0703', '#232740', '#ffe6e0', .7, 'none'), S('#a7e0c4', '#6fc49b', '#0c3f2a', '#12304a', '#e2f8ec', -.4, 'confetti')],
      voice: B => { const flap = (o, sr, t, n, g, a, R) => { for (let i = 0; i < n; i++) B.hiss(o, sr, t + i * g, g * .8, a * (1 - i / n * .5), 380 + i * 60, 2400 + i * 260, R, { in: .006, flat: 1, sweep: .6 }); return o; }; return { // 날개가 파다닥, 속은 깍깍
        crack: (sr, R) => { const o = B.pad(sr, .32); flap(o, sr, 0, 6, .042 + R() * .005, 1.4, R); B.tone(o, sr, 0, 420 + R() * 80, 300, .012, .7); return B.hiss(o, sr, 0, .012, .8, 1800, 6500, R); },
        tick: (sr, R) => flap(B.pad(sr, .1), sr, 0, 2, .034, 1, R),
        snap: (sr, R) => { const o = B.pad(sr, .2); flap(o, sr, .012, 3, .038, .8, R); const f = 950 + R() * 300; B.tone(o, sr, 0, f, f * .7, .009, 1.2); return B.tone(o, sr, 0, f * 2.2, f * 1.9, .004, .5); },
        land: (sr, R) => { const o = B.pad(sr, .17); return B.hiss(o, sr, 0, .14, 1, 700, 2800, R, { in: .05, flat: 1, sweep: .45 }); }, // 깃털은 스윽 내려앉는다
        squish: (sr, R) => { const o = B.pad(sr, .38), b = 610 + R() * 70; for (const [t, k] of [[0, 1], [.165, 1.07]]) { B.tone(o, sr, t, b, b, .1, 1, { len: .125, saw: .85, path: u => b * k * (1.12 - .3 * u), am: .8, ar: 92, round: .3 }); B.hiss(o, sr, t, .1, .7, 1400, 4200, R, { flat: 1, rip: [88, 80] }); } return B.mouth(o, sr, [[1050, 1500, 4, 1.5], [2100, 2500, 5, 1.1], [3600, 3800, 7, .5]]); } }; }, special: { name: '반가워 깍깍깍', kind: 'rain' }, finish: '희소식 깍!' },

    { id: 'clover', big: ['네잎', '클로버'], name: '네잎클로버', group: '자연', feel: '잎이 한 장씩 톡톡', word: ['톡!', '사뿐!'], rare: 3, radius: d => clover(d), inner: d => clover(d, .07), soften: 0, fit: 1.2, mid: -.1, turn: .55, foot: .42,
      cells: 324, sites: VS, still: 1, jitter: .08, stretch: [1, 1, 1], seg: 3, jag: .1, thick: .07, crumb: .4, crumbSize: .028, pop: 1.25, wobble: 1.15, squish: 1.05, charm: cloverOn,
      crack: { runs: [2, 4], reach: [1, 2.2], crush: .24, shatter: .6, speed: 12, inertia: 2.8, wander: .2, vertical: 0, memory: .92, branch: .15, pass: .9, width: .0085 },
      loosen: { reach: .66, area: .36, share: .17, need: .43 }, fx: { shape: 'star', c: ['#ffe36b', '#ffffff', '#9ff08a'], size: 1.2 },
      look: { wax: '#2fae46', wax2: '#c8f29a', cut: '#d9f7b8', jelly: '#e39bff', glow: '#f7d8ff', rough: .22, metal: 0, bump: .008, freq: 6 }, face: [0, .02, .31],
      paint: `float t = atan(r.y, r.x), u = mod(t, 1.5708) - .7854, s = length(r.xy); vec2 l = vec2(cos(u), abs(sin(u))) * s; float g = smoothstep(.74, .785, abs(u)) * smoothstep(.12, .3, s); base = mix(base, base * vec3(.45, .62, .5), g); float b = abs(l.x - .8 + .3 * l.y + 1.7 * l.y * l.y) - .055 * (1. - 1.2 * l.y); base = mix(base, uWax2, .9 * (1. - g) * (1. - smoothstep(-px, px, b)) * step(l.y, .42));
        float v = abs(sin((l.x - l.y * 1.1) * 26.)); base = mix(base, base * vec3(1.5, 1.3, 1.1), .45 * (1. - smoothstep(.05, .2, v)) * step(.8, l.x + l.y * .2)); base = mix(base, base * vec3(.55, .75, .6), (1. - smoothstep(-px, px, l.y - .012)) * smoothstep(.1, .2, s)); base = mix(base, ${C('#8fdc62')}, 1. - smoothstep(.1, .16, s));`,
      flesh: `vec2 p = r.xy; float t = atan(p.y, p.x), s = length(p); float n = r.z > 0. ? 1. : .6, w = abs(sin(t * 8.)) * .16; float k = fract(s * 3.1 - w * 1.5 + .15); b = mix(b, vec3(1., .95, 1.), .85 * n * calm * smoothstep(.55, .6, k) * (1. - smoothstep(.95, 1., k))); b = mix(b, b * vec3(.82, .5, .95), .6 * smoothstep(.75, 1.1, s));`,
      scenes: [S('#ffe98f', '#f7cf4a', '#3d3000', '#0c4a1c', '#e9f9dc', -.7, 'rays'), S('#ff9ec2', '#ee6f9f', '#4d0a27', '#0d4420', '#eafbe2', .7, 'none'), S('#31479f', '#20317c', '#ffffff', '#101b50', '#e2f7e0', -.4, 'dots')],
      voice: B => { const pluck = (o, sr, t, f, a, R) => { B.tone(o, sr, t, f, f, .075, a); B.tone(o, sr, t, f * 2, f * 2, .03, a * .45); B.tone(o, sr, t, f * 5.8, f * 5.8, .006, a * .4); return B.hiss(o, sr, t, .006, a * .6, 2200, 7000, R); }; return { // 엄지피아노처럼 톡, 잎이 스치는 소리
        crack: (sr, R, i = 0) => { const o = B.pad(sr, .44), n = [0, 2, 4, 1, 3][i % 5]; pluck(o, sr, 0, B.PENTA[n + 2], 1, R); pluck(o, sr, .07, B.PENTA[n + 4], .6, R); return B.hiss(o, sr, .01, .12, .35, 2600, 8000, R, { flat: 1, in: .02, rip: [70, 120] }); },
        tick: (sr, R, i = 0) => { const o = B.pad(sr, .16); B.hiss(o, sr, 0, .05, .6, 3000, 8500, R, { flat: 1, in: .012 }); return B.tone(o, sr, 0, B.PENTA[5 + i % 4] * 2, B.PENTA[5 + i % 4] * 2, .022, .8); },
        snap: (sr, R, i = 0) => { const o = B.pad(sr, .38), n = [3, 5, 4, 6, 2][i % 5]; B.tone(o, sr, 0, 260, 620, .012, .8); return pluck(o, sr, .012, B.PENTA[n + 2], 1, R); },
        land: (sr, R) => { const o = B.pad(sr, .16); B.hiss(o, sr, 0, .09, .8, 1300, 4600, R, { in: .012, flat: 1, sweep: .6 }); return B.tone(o, sr, .03, 520 + R() * 90, 470, .016, .7); },
        squish: (sr, R) => { const o = B.pad(sr, .42), b = B.PENTA[1 + (R() * 3 | 0)]; [1, 1.25, 1.5, 2].forEach((k, j) => B.tone(o, sr, j * .065, b * k, b * k, .1, .8, { len: .16, path: u => b * k * (.88 + .16 * pow(u, .4)), vib: .015, vr: 11, round: .55 })); return o; } }; }, special: { name: '네 잎 싹쓸이', kind: 'cross' }, finish: '찾았다!' },

    { id: 'crane', big: ['두루미'], name: '두루미', group: '자연', feel: '사뿐사뿐 맑게 사르르', word: ['사르르!', '뚜루루!'], rare: 3, radius: d => crane(d), inner: d => crane(d, .03), pins: [CB], soften: 0, fit: 1.24, mid: -.1, turn: .7, foot: .5,
      cells: 400, sites: spread(400, d => 1 + 1.6 * ease(.3, .16, angle(d, CB)) + .4 * ease(.2, .6, d[1])), still: 1, jitter: .5, stretch: [1, 1, 1], seg: 3, jag: .2, thick: .045, crumb: .9, crumbSize: .024, pop: 1.05, wobble: 1.2, squish: 1.1, charm: craneOn, asleep: 1,
      crack: { runs: [3, 5], reach: [1.3, 2.7], crush: .15, shatter: .45, speed: 17, inertia: 1.6, wander: .5, vertical: 0, memory: .8, branch: .24, pass: .6, width: .0055, curl: 1.1 },
      loosen: { reach: .58, area: .26, share: .22, need: .55 }, fx: { shape: 'petal', c: ['#ffffff', '#ffd9e2', '#cfe2ff'], size: 1.25, g: .22 },
      look: { wax: '#fdfaf3', wax2: '#22263c', cut: '#dfe6f7', jelly: '#8db4ff', glow: '#ffe0ea', rough: .26, metal: 0, bump: .008, freq: 6, shiny: .2 }, face: [0, .55, .3],
      paint: `${Q} float t = clamp((.3 - r.y) / .82, 0., 1.), w = mix(.26, .085, smoothstep(.0, .55, t)) * sqrt(clamp((r.y + .56) * 9., 0., 1.)), d = max(abs(r.x - .15 * sin(t * 6.6)) - w, r.y - .3), e = abs(r.y - .2 - .1 * cos(a)) - .115 + .05 * smoothstep(.9, 1.9, abs(a)); d = min(d, max(e, abs(a) - 1.95));
        base = mix(base, uWax2, (1. - smoothstep(-px, px, d))); base = mix(base, base * .9, (1. - z * (1. - smoothstep(-px, px, d))) * step(r.y, .0) * smoothstep(.62, .7, q.x + .2 * r.z * r.z) * step(.42, fract(r.y * 5. + .35 * abs(r.z)))); base = mix(base, ${C('#e8433a')}, (1. - smoothstep(-px, px, acos(clamp(dot(normalize(r), vec3(0., .9527, .3041)), -1., 1.)) - .19))); { vec3 e = normalize(r); float m = step(.3, r.z) * (1. - smoothstep(-px, px, length(e - vec3(0., .4472, .8944)) - .152)); base = mix(base, mix(${C('#b8a878')}, ${C('#efe0a8')}, smoothstep(.42, .47, e.y)), m); rough = mix(rough, .6, m); }
        base = mix(base, ${C('#ffb3b8')}, z * .6 * (1. - smoothstep(.03, .1, length(q - vec2(.3, .45))))); base = mix(base, uWax2, nap(r, uFace, px));`,
      flesh: `b = mix(${C('#ffb3cb')}, b, smoothstep(-.55, .45, r.y)); float s = min(length((fract(vec2(a * 1.1, r.y * 1.7) + .2) - vec2(.5, .42)) * vec2(1., 1.1)) - .17, min(length(fract(vec2(a * 1.1, r.y * 1.7) + .2) - vec2(.3, .36)) - .12, length(fract(vec2(a * 1.1, r.y * 1.7) + .2) - vec2(.7, .36)) - .13)); b = mix(b, vec3(1.), .85 * calm * (1. - smoothstep(-.02, .02, s)));`,
      scenes: [S('#2f5d8f', '#1e4672', '#ffffff', '#0c2745', '#e2efff', -.7, 'cloud'), S('#ffb8a3', '#f58f74', '#4a1408', '#22263c', '#ffeee8', .7, 'none'), S('#8fcf9a', '#5fb06e', '#0c3a18', '#22263c', '#e8f8ea', -.4, 'wave')],
      voice: B => { const chime = (o, sr, t, f, d, a) => { for (const [r, g] of [[1, 1], [2.76, .3], [5.4, .12]]) B.tone(o, sr, t, f * r, f * r, d / sqrt(r), a * g, { in: .004 }); return o; }; return { // 바람에 우는 유리 풍경, 속은 뚜루루
        crack: (sr, R, i = 0) => { const o = B.pad(sr, .6), f = B.PENTA[4 + i % 4] * 2; chime(o, sr, .01, f, .11, .9); chime(o, sr, .075, f * 1.5, .08, .45); return B.hiss(o, sr, 0, .24, .5, 1800, 6500, R, { flat: 1, in: .05, sweep: 1.5 }); },
        tick: (sr, R) => { const o = B.pad(sr, .16), f = 3100 + R() * 900; return B.tone(o, sr, 0, f, f, .03, 1, { in: .003 }); },
        snap: (sr, R, i = 0) => { const o = B.pad(sr, .46); B.hiss(o, sr, 0, .1, .5, 2200, 7000, R, { flat: 1, in: .03 }); return chime(o, sr, .02, B.PENTA[2 + (i * 2) % 6] * 2, .09, 1); },
        land: (sr, R) => { const o = B.pad(sr, .34), f = 2350 + R() * 500; chime(o, sr, 0, f, .05, .8); chime(o, sr, .085, f * 1.12, .045, .4); return B.hiss(o, sr, 0, .1, .4, 1200, 4000, R, { flat: 1, in: .03 }); },
        squish: (sr, R) => { const o = B.pad(sr, .56), b = 700 + R() * 60; B.tone(o, sr, 0, b, b, .1, 1, { len: .54, saw: .3, path: u => b * (.82 + .42 * sin(PI * min(1, u * 1.25))), am: .9, ar: 24, round: .5 }); return B.mouth(o, sr, [[720, 1080, 4, 1.6], [1700, 2200, 6, .8]]); } }; }, special: { name: '외다리 빙그르', kind: 'spin' }, finish: '학수고했다!' },

    { id: 'elephant', big: ['아기', '코끼리'], name: '아기 코끼리', group: '자연', feel: '묵직하게 쿵쿵, 큰 조각', word: ['쿵쿵!', '뿌우!'], rare: 1, radius: d => elephant(d), inner: d => elephant(d, .06), soften: 0, fit: 1.42, mid: .06, turn: .7,
      cells: 300, sites: spread(300, d => 1 + 1.3 * ease(.74, .92, abs(d[0])) + .8 * ease(-.7, -.85, d[1])), still: 1, jitter: .7, stretch: [1, 1, 1], seg: 3, jag: .26, thick: .14, crumb: 1.9, crumbSize: .046, pop: .5, wobble: .4, squish: .75, charm: elephantOn, asleep: 1,
      crack: { runs: [2, 3], reach: [1.7, 3.2], crush: .27, shatter: .34, speed: 4.5, inertia: 1.3, wander: .8, vertical: 0, memory: .65, branch: .3, pass: .75, width: .016 },
      loosen: { reach: .72, area: .42, share: .17, need: 1.12 }, fx: { shape: 'puff', c: ['#dfe9f5', '#ffb3cd', '#ffffff'], size: 1.7, g: .4 },
      look: { wax: '#9fb6cf', wax2: '#ffb9c6', cut: '#e6eef7', jelly: '#ff9cc0', glow: '#ffe0ec', rough: .42, metal: 0, bump: .016, freq: 6 }, face: [0, .2, .36],
      paint: `${Q} vec2 e = q - vec2(.94, .1); base = mix(base, uWax2, step(-.02, r.z) * step(.74, q.x) * (1. - smoothstep(-px, px, (length(e / vec2(.27, .38)) - 1.) * .27))); vec2 t = vec2(abs(q.x - .4) - .1, r.y + .72); base = mix(base, ${C('#eef4fb')}, step(.55, r.z) * max(${oval('t', 0, 0, .048, .06)}, ${oval('vec2(q.x - .4, r.y + .72)', 0, 0, .048, .06)}));
        base = mix(base, ${C('#ff9fb4')}, z * .65 * (1. - smoothstep(.05, .14, length(q - vec2(.42, .04))))); base = mix(base, ${C('#33425c')}, nap(r, uFace, px));`,
      flesh: `float y = r.y * 4.4 + .1 * sin(a * 3.), k = mod(floor(y), 3.); vec3 c = k < .5 ? vec3(1., .96, .86) : k < 1.5 ? ${C('#8fd890')} : b; b = mix(b, c, calm); b = mix(b, b * 1.12, .5 * (1. - smoothstep(.0, .12, abs(fract(y) - .5))));`,
      scenes: [S('#ffc65c', '#f0a42a', '#452a00', '#2b3a55', '#eef4fb', -.7, 'none'), S('#26795c', '#175c44', '#ffffff', '#083a29', '#def5ea', .7, 'dots'), S('#f7a3a0', '#e67c7c', '#4a1012', '#33304f', '#fff0ef', -.4, 'rays')],
      voice: B => { const stomp = (o, sr, t, f, a, R) => { B.tone(o, sr, t, f * 1.9, f, .085, a * 1.3); B.tone(o, sr, t, f * 3.1, f * 2.2, .03, a * .5); return B.hiss(o, sr, t, .05, a * .7, 90, 520, R); }; return { // 발걸음처럼 쿵 쿵, 속은 뿌우
        crack: (sr, R) => { const o = B.pad(sr, .52), f = 58 + R() * 10; stomp(o, sr, 0, f, 1, R); stomp(o, sr, .19 + R() * .02, f * 1.12, .7, R); for (let i = 0; i < 9; i++) B.hiss(o, sr, .02 + R() * .3, .03, .35 + R() * .4, 260, 1300, R, { in: .004 }); return o; },
        tick: (sr, R) => { const o = B.pad(sr, .16); B.hiss(o, sr, 0, .14, 1, 120, 640, R, { rip: [30, 44], flat: 1 }); return B.tone(o, sr, 0, 210 + R() * 40, 160, .015, .4); },
        snap: (sr, R) => { const o = B.pad(sr, .34); stomp(o, sr, 0, 78 + R() * 16, 1, R); B.hiss(o, sr, 0, .02, .8, 500, 2000, R); return B.hiss(o, sr, .03, .2, .5, 180, 900, R, { rip: [24, 40] }); },
        land: (sr, R) => { const o = B.pad(sr, .3); stomp(o, sr, 0, 66 + R() * 14, 1, R); return B.hiss(o, sr, .05, .12, .4, 200, 800, R, { in: .01 }); },
        squish: (sr, R) => { const o = B.pad(sr, .56), b = 330 + R() * 40; B.tone(o, sr, 0, b, b, .1, 1, { len: .54, saw: .75, path: u => b * (.72 + .75 * ease(0, .4, u) - .16 * u), vib: .018, vr: 19, round: .35 }); B.tone(o, sr, 0, b * 1.5, b * 1.5, .1, .35, { len: .5, saw: .8, path: u => b * 1.5 * (.72 + .75 * ease(0, .4, u) - .16 * u), round: .4 }); return B.mouth(o, sr, [[620, 1150, 3, 1.5], [1500, 2300, 4, 1.1], [3100, 3400, 7, .4]]); } }; }, special: { name: '콧바람 뿌우우', kind: 'ring' }, finish: '코가 우뚝!' }
  ];
});
