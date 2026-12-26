/* 포춘 왁뿌: 행운 동물과 자연 볼 묶음. 황금 복돼지, 복개구리, 판다, 모란, 대나무, 보름달. 볼마다 모양, 깨지는 방식, 무늬, 소리를 한 칸에 둔다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, acos, atan2 } = Math;
  const { TAU, ease, mix, soft, softMax, nrm, dot, cross, angle, fib, egg, flat, Kit, S } = T;

  /* ---------- 같이 쓰는 연장 ---------- */
  const DUST = fib(7000), spread = (n, w, M = [1, 1, 1]) => { // 귀나 발처럼 작은 데는 촘촘히, 넓은 데는 성기게 조각 자리를 뿌린다. M: 결(stretch)
    let got; return () => { if (got) return got; const W = DUST.map(p => w(nrm(p.map((x, i) => x / M[i])))), far = new Float32Array(DUST.length).fill(9); let k = 40; got = []; while (got.length < n) { const p = DUST[k]; got.push(p); let b = -1; for (let i = 0; i < far.length; i++) { const q = DUST[i], d = (1 - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]) * W[i] * W[i]; if (d < far[i]) far[i] = d; if (far[i] > b) { b = far[i]; k = i; } } } return got; };
  };
  const side = (d, f) => f([abs(d[0]), d[1], d[2]]); // 양쪽에 똑같이
  const close = (d, L) => { let a = 9; const e = [abs(d[0]), d[1], d[2]]; for (const p of L) a = min(a, angle(e, p)); return a; };
  const tri = (u, v, P) => { // 세모 안이면 음수. 꼭짓점은 시계 반대 방향
    let m = -9; for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3], x = b[0] - a[0], y = b[1] - a[1]; m = softMax(m, ((u - a[0]) * y - (v - a[1]) * x) / hypot(x, y), .05); } return m;
  };
  // 무늬 연장: F는 셰이더 숫자, C는 색, oval은 앞에서 본 타원 칠
  const F = x => (+x).toFixed(4), C = h => 'vec3(' + T.lin(h).map(F).join() + ')';
  const oval = (p, x, y, a, b) => `(1. - smoothstep(-px, px, (length((${p} - vec2(${F(x)}, ${F(y)})) / vec2(${F(a)}, ${F(b)})) - 1.) * ${F(min(a, b))}))`;
  const V = v => 'vec3(' + v.map(F).join() + ')', edge = (P, i) => { const a = P[i], b = P[(i + 1) % 3], x = b[0] - a[0], y = b[1] - a[1], l = hypot(x, y); return `((u.x - ${F(a[0])}) * ${F(y / l)} - (u.y - ${F(a[1])}) * ${F(x / l)})`; }; // tri와 같은 것을 셰이더로
  const Q = 'vec2 q = vec2(abs(r.x), r.y); float z = step(.2, r.z);';
  const P = 'vec2 p = (r.xy - uFace.xy) / uFace.z; float z = step(.2, r.z), pp = px / uFace.z;'; // 속살에서 얼굴 자리

  /* ---------- 황금 복돼지: 통통하게 앉아 복주머니를 안았다. 귀는 앞으로 접혔고 꼬리는 달팽이처럼 말렸다 ---------- */
  const GE = nrm([.6, .95, .34]), GX = nrm(cross([0, .3, -1], GE)), GY = cross(GE, GX), GEAR = [[-.27, .16], [.13, -.36], [.33, .2]]; // 귀 하나: 가운데 방향과 두 축, 접힌 세모
  const flap = d => { const c = dot(d, GE); if (c < .7) return [9, 0]; const p = d.map((x, i) => x / c - GE[i]), v = dot(p, GY); return [tri(dot(p, GX), v, GEAR), v]; };
  const goldpig = (d, k = 0) => {
    let r = softMax(egg(d, [0, -.36, 0], [1.0, .71, .9]), egg(d, [0, .4, .08], [.87, .67, .76]), .24);
    r = softMax(r, side(d, e => egg(e, [.53, -.78, .6], [.25 - k * .5, .22 - k * .5, .34 - k])), .08); // 뒷발
    r = softMax(r, side(d, e => softMax(egg(e, [.6, -.22, .6], [.21 - k, .19 - k, .24 - k]), egg(e, [.4, -.33, .84], [.2 - k * .7, .15 - k * .5, .24 - k]), .12)), .1); // 앞발
    if (!k) { const n = egg(d, [0, .22, .6], [.33, .245, .5]); if (n > .5) r = softMax(r, soft(n, 1.04 / d[2], .06) - side(d, e => .06 * exp(-pow(hypot((e[0] / e[2] - .115) / .055, (e[1] / e[2] - .213) / .08), 4))), .05); } // 납작하고 큰 코와 콧구멍
    r += side(d, e => { const [t, v] = flap(e); return (.14 + .16 * ease(-.35, .2, v)) * (1 - k * 3) * ease(.035, -.12, t); });
    return flat(r, d, .97, .1);
  };
  const hug = () => { // 안고 있는 복주머니와 꼬리
    const k = new Kit(), red = '#d3202c', g = '#ffd45a', at = [0, -.43, .93];
    k.spin([[.001, -.27], [.13, -.262], [.225, -.215], [.275, -.13], [.28, -.04], [.235, .06], [.15, .125], [.105, .155], [.12, .19], [.175, .245], [.2, .27], [.17, .268], [.001, .235]], red, 26, at);
    for (const y of [.145, .175]) k.tube(t => [at[0] + .125 * sin(t * TAU), at[1] + y, at[2] + .125 * cos(t * TAU)], .024, 22, g, 7);
    for (const s of [-1, 1]) { k.tube(t => [s * (.015 + .1 * sin(t * PI)), at[1] + .16 + .055 * sin(t * TAU), at[2] + .15 + .03 * sin(t * PI)], .018, 14, g, 6); k.tube(t => [s * (.01 + .06 * t), at[1] + .15 - .17 * t, at[2] + .15 + .14 * sin(t * 1.5)], .017, 7, g, 6); k.ball([s * .072, at[1] - .035, at[2] + .29], .034, g, 7); }
    k.ball([0, at[1] + .16, at[2] + .155], .038, g, 8);
    k.tube(t => { const w = min(1, t / .35), a = -2.1 + max(0, t - .35) / .65 * 9.2, r = .19 * (1 - max(0, t - .35) * 1.05); return t < .35 ? [mix(.3, 1.03 + .19 * cos(-2.1), w), mix(-.6, -.42 + .19 * sin(-2.1), w), mix(-.62, -.5, w)] : [1.03 + r * cos(a), -.42 + r * sin(a), -.5 + .1 * (t - .35)]; }, t => .062 * (1.12 - t * .55), 46, '#ffd64a', 9); return k.o;
  };

  /* ---------- 복개구리: 납작 넓적하게 엎드려 머리 위로 눈이 볼록 ---------- */
  const frog = (d, k = 0) => {
    let r = softMax(egg(d, [0, -.3, -.06], [.98, .52, .86]), egg(d, [0, -.02, .16], [.98, .5, .8]), .16);
    r = softMax(r, side(d, e => egg(e, [.86, -.46, -.14], [.36 - k, .34 - k, .5 - k])), .08); // 접은 뒷다리
    r = softMax(r, side(d, e => egg(e, [.47, .44, .24], [.3 - k * .5, .3 - k * .5, .3 - k * .5])), .05); // 눈두덩
    r = softMax(r, side(d, e => softMax(egg(e, [.52, -.64, .74], [.2 - k, .15 - k, .26 - k]), egg(e, [.66, -.44, .56], [.2 - k, .28 - k, .24 - k]), .1)), .06); // 앞발
    return flat(r, d, .8, .08);
  };
  const luckyCoin = () => { const k = new Kit(), n = nrm([0, .5, 1]), at = [0, -.535, 1.05], u = [1, 0, 0], v = cross(n, u), g = '#ffc62e'; // 앞발 앞에 기대 세운 무늬 없는 금화
    const put = (r, h, a) => [0, 1, 2].map(j => at[j] + (u[j] * sin(a) + v[j] * cos(a)) * r + n[j] * h), prof = [[.001, -.05], [.22, -.05], [.27, -.035], [.275, .02], [.262, .052], [.225, .052], [.205, .026], [.001, .026]];
    k.grid(7, 30, (t, b) => { const i = Math.round(t * 7), p = prof[i], a = b * TAU, m = prof[max(0, i - 1)], q = prof[min(7, i + 1)], x = q[1] - m[1], y = m[0] - q[0]; return [put(p[0], p[1], a), [0, 1, 2].map(j => (u[j] * sin(a) + v[j] * cos(a)) * x + n[j] * (y || .001))]; }, g); return k.o; };

  /* ---------- 판다: 배를 내밀고 털썩 앉아 댓잎을 물었다 ---------- */
  const panda = (d, k = 0) => {
    let r = softMax(egg(d, [0, -.5, .06], [.84, .58, .84]), egg(d, [0, .34, .06], [.98, .68, .76]), .1);
    r = softMax(r, egg(d, [0, .16, .62 - k], [.27, .19, .3]), .1); // 주둥이
    r = softMax(r, side(d, e => egg(e, [.68, .84, -.04], [.27 - k * .5, .27 - k * .5, .18 - k * .5]) - .05 * exp(-pow(angle(e, nrm([.68, .84, .14])) / .13, 4)) * (1 - k * 5)), .03); // 귀
    r = softMax(r, side(d, e => egg(e, [.7, -.38, .42], [.26 - k * .7, .3 - k * .7, .34 - k])), .06); r = softMax(r, side(d, e => egg(e, [.6, -.8, .62], [.29 - k * .7, .26 - k * .7, .42 - k])), .05); // 팔과 다리
    return flat(r, d, .98, .1);
  };
  const bite = () => { const k = new Kit(), stem = '#8dbb3f'; k.tube(t => [-.1 + .84 * t, .1 - .02 * t - .12 * sin(t * PI) * .6, .93 + .1 * sin(t * 2.4)], t => .032 - .012 * t, 10, stem, 7); // 가지 하나와 잎 넷
    for (const [x, y, z, ox, oy, l, w, c] of [[.68, .07, .99, 1, .42, .52, .1, '#3f9a3a'], [.52, .03, 1.02, .7, -.62, .42, .085, '#55b045'], [.42, .02, 1.02, .5, .95, .3, .07, '#66bd4c'], [.66, .06, 1, 1, -.2, .44, .085, '#4aa63f']]) k.leaf([x, y, z], [ox, oy, .12], nrm([-.1, .15, 1]), l, w, -.5, c, .016); return k.o; };

  /* ---------- 모란: 꽃잎 네 겹이 층층이. 겹마다 바깥 가장자리가 도드라진다 ---------- */
  const PX = nrm([0, .46, 1]), PU = [1, 0, 0], PV = cross(PX, PU), LAYER = [[.27, 9, .06, 0], [.58, 5, .2, .4], [.93, 6, .18, 1.1], [1.3, 7, .15, .2], [1.74, 8, .12, .9]]; // 가장자리 각도, 꽃잎 수, 물결 깊이, 돌림
  const rim = ([T0, n, w, o], a) => T0 * (1 - w * (1 - pow(abs(cos(n * a / 2 + o)), .55)));
  const peony = (d, k = 0) => {
    const c = dot(d, PX), th = acos(max(-1, min(1, c))), a = atan2(dot(d, PU), dot(d, PV)), base = 1 / hypot(sin(th) / .94, c / (c > 0 ? .8 : .72)); if (k) return base * .93;
    let last = 0, up = 0; const H = [0, .2, .22, .24, .26]; for (let i = 0; i < 5; i++) { const L = LAYER[i], R = rim(L, a), fall = up * (1 - ease(0, .1, th - last)); if (th < R) { const t = (th - last) / (R - last), lobe = .5 + .5 * pow(abs(cos(L[1] * a / 2 + L[3])), .5); return i ? base * .93 + max(fall, H[i] * lobe * pow(t, 1.3)) : base * (.98 + .05 * cos(a * 9) * t) + .07 * (1 - t * t); } last = R; up = H[i] * (.5 + .5 * pow(abs(cos(L[1] * a / 2 + L[3])), .5)); }
    return max(mix(base * .95, base * 1.02, ease(1.8, 2.4, th)), base * .93 + up * (1 - ease(0, .12, th - last)));
  };
  const at3 = (th, a) => nrm([0, 1, 2].map(j => PX[j] * cos(th) + (PU[j] * sin(a) + PV[j] * cos(a)) * sin(th)));
  const PETAL = (() => { // 조각 자리: 꽃잎 가장자리 양옆에 짝을 지어 놓아 금이 꽃잎을 따라가게 한다
    const o = [], far = (p, g) => o.every(q => angle(p, q) > g); for (const L of LAYER) { const n = Math.round(TAU * sin(min(1.57, L[0])) / .155); for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, R = rim(L, a), two = [-.062, .062].map(e => at3(R + e, a)); if (two.every(q => far(q, .085))) o.push(...two); } } for (const p of fib(1300)) if (far(p, .165)) o.push(p); return o; })();
  const leaves = () => { const k = new Kit(); // 아래를 받친 잎
    for (const [x, z, ox, oy, oz, l, w, c] of [[-.42, .25, -1, -.12, .5, .86, .2, '#2f9148'], [.42, .25, 1, -.12, .5, .86, .2, '#2f9148'], [-.2, .42, -.42, -.3, 1, .7, .17, '#46ab58'], [.24, .42, .5, -.3, 1, .7, .17, '#46ab58'], [-.4, -.3, -1, .02, -.5, .8, .2, '#3a9c4e'], [.4, -.3, 1, .02, -.5, .8, .2, '#3a9c4e']]) k.leaf([x, -.7, z], [ox, oy, oz], nrm([0, 1, .15]), l, w, -.7, c, .03);
    k.tube(t => [0, -.6 - .42 * t, -.08], t => .1 + .03 * t, 5, '#5c9a3f', 10); return k.o; };

  /* ---------- 대나무: 마디 셋을 붉은 끈으로 묶었다. 가운데가 굵고 앞에 선다 ---------- */
  const CANE = [[0, .2, .48, -1.0, 1.08, [-.42, .62]], [-.68, -.04, .37, -1.0, .66, [-.62, .2]], [.68, -.04, .37, -1.0, .86, [-.12, .5]]]; // x, z, 굵기, 바닥, 꼭대기, 마디 높이
  const cane = (p, k) => CANE.some(([x, z, R, lo, hi, N]) => { const q = hypot(p[0] - x, p[2] - z); if (q > R * 1.1) return false; const y = p[1] + .3 * (p[2] - z), c = (lo + hi) / 2, H = (hi - lo) / 2; let g = R - k; if (!k) for (const n of N) g += R * (.1 * exp(-pow((p[1] - n) / .04, 2)) - .045 * exp(-pow((p[1] - n + .1) / .05, 2))); return pow(q / g, 12) + pow(abs(y - c) / (H - k), 14) < 1; });
  const bamboo = (d, k = 0) => { const s = hypot(d[0], d[2]); let t = min(1.65, 1.08 / max(.01, s), 1.3 / max(.01, abs(d[1]))); const on = t => cane([d[0] * t, d[1] * t, d[2] * t], k); while (t > .3 && !on(t)) t -= .045; let a = t, b = t + .045; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (on(m)) a = m; else b = m; } return a; };
  const BRIM = CANE.flatMap(([x, z, R, , hi]) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU; return nrm([x + R * sin(a), hi - .3 * R * cos(a), z + R * cos(a)]); })), GRAIN = [1, .3, 1]; // 잘린 가장자리는 촘촘히
  const tie = () => { const k = new Kit(), red = '#d3202c', round = (y, r) => t => { const a = t * TAU, n = [sin(a), cos(a)]; let b = -9, w = CANE[0]; for (const c of CANE) { const h = c[0] * n[0] + c[1] * n[1] + c[2]; if (h > b) { b = h; w = c; } } return [w[0] + n[0] * (w[2] + r), y, w[1] + n[1] * (w[2] + r)]; };
    for (const y of [-.2, -.29, -.38]) k.tube(round(y - .02, .02), .045, 42, red, 6); // 묶은 끈 세 줄과 매듭
    for (const s of [-1, 1]) { k.tube(t => [s * (.02 + .24 * sin(t * PI)), -.28 + .12 * sin(t * TAU) + .03, .76 + .1 * sin(t * PI)], .036, 18, red, 7); k.tube(t => [s * (.03 + .13 * t), -.3 - .4 * t, .77 + .05 * sin(t * 3)], .032, 9, red, 7); k.ball([s * .16, -.71, .78], .05, red, 7); } k.ball([0, -.28, .79], [.075, .065, .06], '#ffc93a', 9);
    for (const [x, y, z, ox, oy, l, w, c] of [[-1.0, .24, .1, -.8, .75, .56, .1, '#3c9a3a'], [-1.0, .22, .12, -1, -.05, .44, .085, '#54b045'], [1.02, .52, .1, .7, .8, .54, .1, '#3c9a3a'], [1.02, .5, .12, 1, .02, .46, .085, '#54b045'], [.44, .66, .42, .6, .85, .42, .08, '#54b045']]) k.leaf([x, y, z], [ox, oy, .25], nrm([-.1, .2, 1]), l, w, -.6, c, .015); return k.o; };

  /* ---------- 보름달: 얕은 구덩이가 난 달을 구름 한 자락이 감쌌다 ---------- */
  const PIT = [[-.66, .5, .58, .24], [.7, .1, .7, .2], [-.6, -.2, .76, .17], [.34, .84, .44, .21], [.3, -.32, .9, .15], [.86, .62, .1, .2], [-.95, .1, .1, .2], [-.2, .9, .3, .14], [.2, .3, -.93, .26], [-.5, .5, -.7, .18], [.6, -.2, -.76, .16]].map(([x, y, z, r]) => [nrm([x, y, z]), r]);
  const moon = (d, k = 0) => { let r = egg(d, [0, .1, 0], [.98, .98, .96]); if (!k) for (const [p, w] of PIT) { const a = angle(d, p) / w; if (a < 1.5) r -= .06 * ease(1.15, .35, a); } return r; };
  const cloud = () => { const k = new Kit();
    for (const [x, y, z, r, h] of [[-.52, -.56, .66, .4, .92], [-.08, -.74, .82, .34, .85], [.38, -.6, .74, .44, .88], [.84, -.7, .42, .36, .84], [1.12, -.84, .3, .22, .8], [-.95, -.72, .36, .34, .84], [-1.18, -.86, .24, .2, .8], [.72, -.4, .6, .23, 1], [-.84, -.44, .5, .22, 1], [-.46, -.76, -.56, .34, .8], [.42, -.78, -.6, .36, .8]]) k.ball([x, y, z], [r, r * h, r * .9], '#ffffff', 10); k.ball([0, -.9, .42], [1.12, .19, .5], '#e6ecff', 11); // 뭉게뭉게 솟은 데와 납작한 바닥
    const lamp = (at, R, t, col) => { const c = T.lin(col), v = i => { const a = i / 10 * TAU + t, r = i % 2 ? R * .52 : R; return [at[0] + r * sin(a), at[1] + r * cos(a), at[2]]; }; for (const z of [1, -1]) for (let i = 0; i < 10; i++) { const m = [at[0], at[1], at[2] + z * R * .42], a = v(i), b = v(i + 1), n = nrm(cross([0, 1, 2].map(j => a[j] - m[j]), [0, 1, 2].map(j => b[j] - m[j]))).map((x, _, q) => q[2] * z < 0 ? -x : x); k.tri(...[m, a, b].map(p => ({ p, n, c }))); } }; // 통통한 별
    lamp([1.04, .86, .3], .21, .25, '#ffe04a'); lamp([-1.08, .5, .25], .12, -.3, '#fff3b0'); return k.o; };

  return [
    { id: 'goldpig', big: ['황금', '복돼지'], name: '황금 복돼지', group: '자연', feel: '금박이 쫙, 금화가 와르르', word: ['짤랑!', '와르르!'], rare: 1, radius: d => goldpig(d), inner: d => goldpig(d, .1), soften: 0, fit: 1.24, mid: .1, turn: .6, foot: .8,
      cells: 545, sites: spread(545, d => 1 + 1.1 * ease(.54, .34, close(d, [GE])) + .8 * ease(.42, .26, angle(d, [0, .21, .978])) + .75 * ease(.5, .3, close(d, [nrm([.45, -.3, .8]), nrm([.53, -.78, .65])]))), still: 1, jitter: .3, stretch: [1, 1, 1], seg: 2, jag: .2, thick: .055, crumb: 1.3, crumbSize: .032, pop: 1.25, wobble: .9, squish: 1.1, charm: hug, asleep: 1,
      crack: { runs: [5, 7], reach: [1.7, 3.2], crush: .17, shatter: .34, speed: 16, inertia: 2.1, wander: .35, vertical: 0, memory: .8, branch: .18, pass: .6, width: .011 },
      loosen: { reach: .86, area: .3, share: .18, need: .24 }, fx: { shape: 'coin', c: ['#ffd23a', '#fff0a8', '#ff5a4a'], size: 1.35 },
      look: { wax: '#ffc430', wax2: '#ff8f86', cut: '#fff3bf', jelly: '#ffb48c', glow: '#ff9a72', rough: .17, metal: .95, bump: .006, freq: 4, shiny: .35 }, face: [0, .43, .42],
      paint: `${Q} float n = step(.93, r.z) * ${oval('q', .117, .219, .058, .086)}; base = mix(base, ${C('#7a3408')}, n); metal *= 1. - n;
        float c = z * (1. - smoothstep(.04, .17, length((q - vec2(.53, .3)) * vec2(1., 1.25)))); base = mix(base, uWax2, c * .95); metal *= 1. - c * .8; rough = mix(rough, .3, c);
        vec3 g = vec3(q.x, r.yz) / max(.3, dot(vec3(q.x, r.yz), ${V(GE)})) - ${V(GE)}; vec2 u = vec2(dot(g, ${V(GX)}), dot(g, ${V(GY)})); float t = max(max(${edge(GEAR, 0)}, ${edge(GEAR, 1)}), ${edge(GEAR, 2)}); base *= 1. - .5 * smoothstep(-.035, .02, t) * smoothstep(.1, .03, t) * step(u.y, .12) * step(.0, r.y); base = mix(base, base * vec3(1., .74, .55), smoothstep(-.09, -.12, t) * step(.0, r.y));
        float e = nap(r, vec3(0., .53, .4), px); base = mix(base, ${C('#4a1c06')}, e); metal *= 1. - e;`,
      flesh: `vec2 c = vec2(a * 2.4, r.y * 3.2), f = fract(c) - .5; float h = hash(vec3(floor(c), 2.)); f = (f + (h - .5) * .3) * vec2(1.3 * max(.4, length(r.xz)), 1.); f = sqrt(abs(f)); b = mix(b, vec3(1., .93, .6), calm * step(.3, h) * (1. - smoothstep(-px * 3., px * 3., f.x + f.y - .52)));
        ${P} float ok = z * (1. - step(.5, uMood.z)), m = max(length(p - vec2(0., -.1)) - .33, p.y + .11); b = mix(b, vec3(.06, .02, .025), ok * (1. - smoothstep(-pp, pp, m))); b = mix(b, vec3(1., .22, .2), ok * (1. - smoothstep(-pp, pp, max(m + .03, length((p - vec2(0., -.44)) * vec2(.8, 1.)) - .17))));
        float s = length((p - vec2(0., .03)) / vec2(.2, .12)) - 1.; b = mix(b, b * vec3(1., .6, .55), z * (1. - smoothstep(-pp * 5., pp * 5., s))); b = mix(b, vec3(.45, .06, .04), z * (1. - smoothstep(-pp, pp, length((vec2(abs(p.x), p.y) - vec2(.075, .03)) * vec2(1.4, 1.)) - .045)));`,
      scenes: [S('#c9211e', '#9f1210', '#ffe9b0', '#4a0806', '#ffeab8', -.7, 'coins'), S('#0f6b5c', '#084f43', '#fff0c4', '#04332b', '#ffefc0', .7, 'cloud'), S('#5b2a86', '#431b67', '#ffeec2', '#260d3f', '#ffecba', -.4, 'confetti')],
      voice: B => { const coin = (o, sr, t, f, a, d = .045) => { for (const [r, g] of [[1, 1], [1.47, .75], [2.3, .45]]) B.tone(o, sr, t, f * r, f * r, d / r, a * g); return o; }; return { // 금박이 착 갈라지고 금화가 와르르, 속은 짧게 꿀
        crack: (sr, R) => { const o = B.pad(sr, .52); B.hiss(o, sr, 0, .05, 1.1, 1400, 7000, R, { sweep: 1.6 }); B.tone(o, sr, 0, 420, 230, .018, .9); for (let i = 0; i < 8; i++) coin(o, sr, .012 + pow(i / 8, .8) * .3 + R() * .02, 2500 + R() * 1700, .75 * pow(.86, i), .032); return o; },
        tick: (sr, R) => { const o = B.pad(sr, .12); B.hiss(o, sr, 0, .02, .7, 3000, 9000, R); return coin(o, sr, .004, 3900 + R() * 900, .8, .02); },
        snap: (sr, R) => { const o = B.pad(sr, .34), f = 2100 + R() * 500; B.hiss(o, sr, 0, .03, .8, 1600, 6500, R); [0, .055, .1].forEach((t, i) => coin(o, sr, t, f * [1, 1.26, 1.5][i], [1, .7, .5][i], .06)); return o; },
        land: (sr, R) => { const o = B.pad(sr, .42), f = 2300 + R() * 600; let t = 0; for (let i = 0; i < 7; i++) { coin(o, sr, t, f * (1 + i * .012), .9 * pow(.78, i), .04 - i * .004); t += .09 * pow(.74, i); } return o; }, // 동전이 바닥에서 뱅그르르
        squish: (sr, R) => { const o = B.pad(sr, .2), b = 300 + R() * 50; B.hiss(o, sr, 0, .14, .8, 500, 2300, R, { rip: [70, 52], flat: 1 }); B.tone(o, sr, 0, b, b, .1, 1, { len: .17, saw: .75, path: u => b * (1 + .55 * sin(PI * pow(u, .7))), am: .45, ar: 58, round: .5 }); return B.mouth(o, sr, [[620, 980, 3, 1.5], [1700, 2100, 5, 1.1], [2900, 3000, 7, .4]]); } }; }, special: { name: '금화 와르르', kind: 'rain' }, finish: '돈꿀돈꿀!' },

    { id: 'frog', big: ['복', '개구리'], name: '복개구리', group: '자연', feel: '통통 튀다가 찹! 붙어요', word: ['찹찹!', '개굴!'], rare: 2, radius: d => frog(d), inner: d => frog(d, .06), soften: 0, fit: 1.3, mid: -.1, turn: .7, foot: .95,
      cells: 330, sites: spread(330, d => 1 + 1.1 * ease(.5, .3, close(d, [nrm([.47, .46, .3])])) + .6 * ease(.42, .24, close(d, [nrm([.55, -.6, .72])]))), still: 1, jitter: .5, stretch: [1, 1, 1], seg: 3, jag: .4, thick: .085, crumb: .7, crumbSize: .034, pop: 1.6, wobble: 1.6, squish: 1.45, charm: luckyCoin, asleep: 1,
      crack: { runs: [4, 6], reach: [.6, 1.5], crush: .23, shatter: .5, speed: 8, inertia: .9, wander: .7, vertical: 0, memory: .5, branch: .22, pass: .55, width: .009, curl: 1.3 },
      loosen: { reach: .72, area: .28, share: .2, need: .24 }, fx: { shape: 'drop', c: ['#7fdcff', '#d6f8ff', '#ffd84a'], size: 1.05, g: 1.1 },
      look: { wax: '#4fbf2b', wax2: '#fff3c4', cut: '#d9ff9a', jelly: '#5cc4f5', glow: '#c4f2ff', rough: .09, metal: 0, bump: .008, freq: 5, shiny: .85 }, face: [0, .3, .7],
      paint: `${Q} float lip = .0 + .3 * r.x * r.x, y = r.y - lip; base = mix(base, base * vec3(.45, .62, .5), step(.02, y) * (1. - smoothstep(-px, px, min(min(length(vec2(q.x - .2, r.z - .1)) - .11, length(vec2(q.x - .55, r.z + .35)) - .14), length(vec2(r.x, r.z + .45)) - .12)))); vec3 m = vec3(q.x, r.yz); float paw = min(length((m - vec3(.52, -.66, .78)) / vec3(.22, .17, .3)), length((m - vec3(.68, -.44, .56)) / vec3(.23, .3, .28))) - 1.; base = mix(base, uWax2, step(.1, r.z) * smoothstep(px, -px, y) * smoothstep(.8, .74, q.x + max(0., -r.y - .25) * .7) * smoothstep(.0, .05, paw)); base = mix(base, base * .62, step(.9, r.z) * smoothstep(-.52, -.56, r.y) * smoothstep(px, -px, abs(abs(q.x - .52) - .055) - .012));
        base = mix(base, ${C('#ff9a5c')}, z * .75 * (1. - smoothstep(.04, .13, length((q - vec2(.74, .3)) * vec2(1., 1.2))))); vec3 ik = ${C('#1c4a14')}; base = mix(base, ik, step(.2, r.z) * (1. - smoothstep(-px, px, max(abs(y) - .015, q.x - .7)))); base = mix(base, ik, step(.6, r.z) * ${oval('q', .07, .16, .022, .016)}); base = mix(base, ik, nap(r, vec3(0., .39, .72), px));`,
      flesh: `vec2 c = vec2(a * 1.5, r.y * 2.4 + .3), i = floor(c), f = (c - i - .5 + (hash(vec3(i, 3.)) - .5) * .2) * vec2(1.6 * max(.5, length(r.xz)), 1.); float R = length(f); b = mix(b, vec3(.86, .98, 1.), .75 * calm * max(1. - smoothstep(.0, px * 4., abs(R - .36) - .022), 1. - smoothstep(.0, px * 4., abs(R - .2) - .02)));`,
      scenes: [S('#ffb0c4', '#f0829e', '#5a0d28', '#174a12', '#e6ffd4', -.7, 'bubbles'), S('#1c5f8f', '#0f4872', '#ffffff', '#092c49', '#d6efff', .7, 'wave'), S('#cdb8ff', '#ad92f2', '#2a1262', '#17420f', '#ecffd8', -.4, 'dots')],
      voice: B => ({ // 젖은 손바닥으로 찹, 속은 개굴
        crack: (sr, R) => { const o = B.pad(sr, .3), b = 190 + R() * 50; B.hiss(o, sr, 0, .055, 1.9, 320, 2400, R, { sweep: .5 }); B.tone(o, sr, 0, 260, 120, .02, 1); return B.tone(o, sr, .035, b, b, .1, .9, { len: .24, path: u => b * (1 + 1.5 * u - .5 * u * u), vib: .1, vr: 19, round: .35 }); },
        tick: (sr, R) => { const o = B.pad(sr, .09), f = 780 + R() * 500; return B.tone(o, sr, 0, f, f * 1.9, .012, 1, { in: .003 }); }, // 물방울
        snap: (sr, R) => { const o = B.pad(sr, .2), f = 260 + R() * 90; B.tone(o, sr, 0, f, f * 3.4, .022, 1.2, { in: .004 }); B.hiss(o, sr, .035, .04, 1.2, 500, 3000, R); return B.tone(o, sr, .05, f * 1.4, f * 1.2, .016, .5); },
        land: (sr, R) => { const o = B.pad(sr, .18); for (const [t, g] of [[0, 1], [.07, .55]]) { B.hiss(o, sr, t, .04, 1.2 * g, 380, 1900, R, { sweep: .6 }); B.tone(o, sr, t, 230 + R() * 40, 130, .014, .8 * g); } return o; },
        squish: (sr, R) => { const o = B.pad(sr, .42), b = 205 + R() * 25; B.tone(o, sr, 0, b, b, .1, 1, { len: .13, saw: .6, path: u => b * (1 + .3 * u), am: .85, ar: 44, round: .4 }); B.tone(o, sr, .15, b * 1.4, b, .1, 1.1, { len: .26, saw: .6, path: u => b * (1.45 - .35 * u), am: .85, ar: 38, round: .4 }); return B.mouth(o, sr, [[520, 900, 4, 1.6], [1150, 1500, 5, 1.2], [2600, 2600, 7, .4]]); } }), special: { name: '연못 배치기', kind: 'slam' }, finish: '돈 왔개굴!' },

    { id: 'panda', big: ['판다'], name: '판다', group: '자연', feel: '솜이불처럼 폭신하게', word: ['폭!', '푸욱!'], rare: 2, radius: d => panda(d), inner: d => panda(d, .08), soften: 0, fit: 1.28, mid: .02, turn: .65, foot: .85,
      cells: 380, sites: spread(380, d => 1 + 1.2 * ease(.42, .26, close(d, [nrm([.68, .84, -.04])])) + .6 * ease(.4, .22, angle(d, nrm([0, .16, .9]))) + .6 * ease(.45, .25, close(d, [nrm([.6, -.8, .7]), nrm([.72, -.38, .5])]))), still: 1, jitter: .6, stretch: [1, 1, 1], seg: 3, jag: .36, thick: .125, crumb: 3, crumbSize: .046, pop: .6, wobble: .7, squish: 1.35, charm: bite, asleep: 1,
      crack: { runs: [4, 7], reach: [.7, 1.7], crush: .28, shatter: .5, speed: 4.5, inertia: .8, wander: 1.2, vertical: 0, memory: .4, branch: .3, pass: .4, width: .013, curl: .4 },
      loosen: { reach: .8, area: .3, share: .2, need: .24 }, fx: { shape: 'petal', c: ['#6fc04e', '#ffffff', '#b6e58a'], size: 1.2, g: .35 },
      look: { wax: '#fbf7ef', wax2: '#2b2b38', cut: '#fffaf2', jelly: '#b2ec96', glow: '#e6ffc4', rough: .62, metal: 0, bump: .03, freq: 13 }, face: [0, .4, .4],
      paint: `${Q} vec3 m = vec3(q.x, r.yz); float ear = smoothstep(.02, -.02, length((m - vec3(.68, .86, -.04)) * vec3(1., 1., .8)) - .27), arm = smoothstep(.03, -.03, length((m - vec3(.72, -.36, .42)) / vec3(.3, .33, .4)) - 1.), leg = smoothstep(.03, -.03, length((m - vec3(.6, -.8, .64)) / vec3(.33, .29, .45)) - 1.), band = smoothstep(.13, .1, abs(r.y + .2)) * smoothstep(.3, .1, r.z);
        vec2 e = q - vec2(.36, .41); e = mat2(.83, -.56, .56, .83) * e; float eye = z * smoothstep(px, -px, (length(e / vec2(.15, .22)) - 1.) * .15); base = mix(base, uWax2, max(max(max(ear, arm), max(leg, band)), eye));
        float sole = leg * step(.8, r.z) * smoothstep(px, -px, min(length((q - vec2(.6, -.85)) * vec2(1., 1.15)) - .115, min(length((q - vec2(.46, -.7)) * vec2(1., .8)) - .042, min(length((q - vec2(.6, -.665)) * vec2(1., .8)) - .042, length((q - vec2(.74, -.7)) * vec2(1., .8)) - .042)))); base = mix(base, ${C('#ffb0b8')}, sole);
        base = mix(base, ${C('#ffb3b3')}, z * .7 * (1. - smoothstep(.04, .13, length(q - vec2(.62, .2))))); base = mix(base, uWax2, step(.5, r.z) * ${oval('r.xy', 0, .245, .075, .045)}); { vec2 l = vec2(q.x - .055, r.y - .165); base = mix(base, uWax2, step(.5, r.z) * smoothstep(px, -px, max(abs(length(l) - .055) - .011, l.y))); } { vec2 l = vec2(q.x - .345, r.y - .435); base = mix(base, uWax, step(.3, r.z) * smoothstep(px, -px, max(abs(length(l) - .072) - .015, l.y + .012))); }`,
      flesh: `vec2 c = vec2(a * 1.9, r.y * 2.7), i = floor(c); float h = hash(vec3(i, 5.)), t = h * 6.28; vec2 f = (c - i - .5) * vec2(1.4 * max(.5, length(r.xz)), 1.); f = mat2(cos(t), sin(t), -sin(t), cos(t)) * f; float w = .13 * (1. - f.x * f.x * 6.5); b = mix(b, vec3(.1, .42, .1), calm * step(abs(f.x), .39) * smoothstep(px * 3., -px * 3., abs(f.y) - w)); b = mix(b, vec3(.55, .85, .4), calm * step(abs(f.x), .32) * smoothstep(px * 3., -px * 3., abs(f.y) - .012));`,
      scenes: [S('#8ad0f3', '#57afdd', '#08324a', '#23323c', '#e9f8ff', -.7, 'cloud'), S('#ff9d8a', '#ec7862', '#47110a', '#2b2b38', '#ffeae5', .7, 'dots'), S('#1f6b46', '#115033', '#ffffff', '#07301c', '#dff6e4', -.4, 'stripe')],
      voice: B => ({ // 솜이불에 푸욱, 속은 음냐
        crack: (sr, R) => { const o = B.pad(sr, .4); B.tone(o, sr, 0, 105 + R() * 20, 58, .07, .9, { in: .012 }); B.hiss(o, sr, 0, .34, 1.9, 90, 620, R, { in: .025, flat: 1, sweep: .55 }); return B.hiss(o, sr, .05, .22, .22, 1200, 3800, R, { in: .05, flat: 1 }); },
        tick: (sr, R) => { const o = B.pad(sr, .12); return B.hiss(o, sr, 0, .11, 1, 180, 850, R, { in: .025, flat: 1 }); },
        snap: (sr, R) => { const o = B.pad(sr, .24); B.tone(o, sr, 0, 150 + R() * 40, 82, .04, .8, { in: .008 }); B.hiss(o, sr, 0, .2, 1.5, 140, 900, R, { in: .012, sweep: .6 }); for (let i = 0; i < 6; i++) B.hiss(o, sr, .03 + R() * .12, .018, .3, 900, 2600, R, { in: .005 }); return o; },
        land: (sr, R) => { const o = B.pad(sr, .2); B.hiss(o, sr, 0, .15, 1.3, 80, 420, R, { in: .018, flat: 1 }); return B.tone(o, sr, 0, 88, 64, .035, .5, { in: .008 }); },
        squish: (sr, R) => { const o = B.pad(sr, .5), b = 170 + R() * 22; B.tone(o, sr, 0, b, b, .1, .7, { len: .2, saw: .35, path: u => b * (1 + .12 * u), round: .5 }); B.tone(o, sr, .17, b, b, .1, 1.1, { len: .32, saw: .4, path: u => b * (1.15 + .35 * sin(PI * u) - .1 * u), round: .5 }); return B.mouth(o, sr, [[300, 820, 3, 1.6], [1000, 1900, 5, 1], [2500, 2700, 7, .3]]); } }), special: { name: '뒹굴뒹굴 한판', kind: 'spin' }, finish: '판다 깼다!' },

    { id: 'peony', big: ['모란'], name: '모란', group: '자연', feel: '꽃잎이 한 겹씩 사르르', word: ['사르륵!', '팔랑!'], rare: 1, radius: d => peony(d), inner: d => peony(d, 1), soften: 0, fit: 1.3, mid: .06, turn: .6, foot: .8,
      cells: PETAL.length, sites: () => PETAL, still: 1, jitter: .12, stretch: [1, 1, 1], seg: 2, jag: .16, thick: .05, crumb: .5, crumbSize: .026, pop: .7, wobble: 1.1, squish: 1.1, charm: leaves,
      crack: { runs: [4, 6], reach: [.7, 1.8], crush: .19, shatter: .4, speed: 6, inertia: .8, wander: .6, vertical: 0, memory: .55, branch: .16, pass: .6, width: .007, curl: .9 },
      loosen: { reach: .74, area: .28, share: .22, need: .24 }, fx: { shape: 'petal', c: ['#ff8fc0', '#ffd3e6', '#ffd24a'], size: 1.7, g: .3 },
      look: { wax: '#ff6fae', wax2: '#ffe2ef', cut: '#ffc4de', jelly: '#ffcb3d', glow: '#fff0a0', rough: .4, metal: 0, bump: .01, freq: 6 }, face: [0, .12, .38],
      paint: `vec3 n = normalize(r); float c = dot(n, ${V(PX)}), th = acos(clamp(c, -1., 1.)), s = atan(n.x, dot(n, ${V(PV)})), lo = 0., t = -1., m = 0., w = 1.;
        ${LAYER.map(([t0, n, w, o], i) => `{ float k = abs(cos(${F(n / 2)} * s + ${F(o)})), R = ${F(t0)} * (1. - ${F(w)} * (1. - pow(k, .55))); if (t < 0. && th < R) { t = (th - lo) / (R - lo); m = ${F(i)}; w = k; } lo = R; }`).join(' ')}
        if (t < 0.) { base = mix(base * vec3(.95, .62, .8), ${C('#4fa045')}, smoothstep(2.35, 2.5, th + .12 * cos(s * 5.))); } else if (m < .5) { base = mix(${C('#ffc21a')}, ${C('#ff9a0a')}, smoothstep(.2, .8, length(fract(vec2(s * 4.5 / 3.1416 * 2., th * 11.)) - .5))); }
        else { base = mix(base * vec3(.82, .26, .5), uWax2, smoothstep(.02, .95, t) * (.2 + .09 * m)); base = mix(base, uWax2, smoothstep(.8, .98, t) * .75); base *= .94 + .06 * sin(s * 54.); base = mix(base, base * vec3(.72, .3, .5), smoothstep(.24, .0, w) * smoothstep(.15, .5, t)); }`,
      flesh: `vec3 c = floor(r * 6.), f = fract(r * 6.) - .5; float h = hash(c); f += (vec3(hash(c + 1.), hash(c + 2.), hash(c + 3.)) - .5) * .5; b = mix(b, vec3(1., .45, .05), .8 * calm * step(.45, h) * (1. - smoothstep(.13, .19, length(f)))); g *= 1.2;`,
      scenes: [S('#1f7f74', '#10635a', '#ffffff', '#07403a', '#ffe3ef', -.7, 'none'), S('#ffe59a', '#f3c757', '#4a3200', '#7a1c4a', '#ffe6f1', .7, 'wave'), S('#5566cf', '#3f4fb4', '#ffffff', '#1b2668', '#ffe4f0', -.4, 'dots')],
      voice: B => { const pluck = (o, sr, t, f, a, d = .085) => { B.tone(o, sr, t, f * 1.03, f, d, a); B.tone(o, sr, t, f * 2.01, f * 2, d * .6, a * .45); B.tone(o, sr, t, f * 3.02, f * 3, d * .3, a * .3); return o; }; return { // 비단이 스치고 줄을 퉁긴다
        crack: (sr, R, i) => { const o = B.pad(sr, .42); B.hiss(o, sr, 0, .17, .75, 2600, 7000, R, { in: .04, flat: 1, sweep: .7 }); pluck(o, sr, .01, B.PENTA[i % 5] * .5, 1); return pluck(o, sr, .075, B.PENTA[(i + 2) % 6] * .5, .6); },
        tick: (sr, R) => { const o = B.pad(sr, .1); return B.hiss(o, sr, 0, .09, 1, 3200, 8000, R, { in: .02, flat: 1, sweep: .75 }); },
        snap: (sr, R, i) => { const o = B.pad(sr, .36); B.hiss(o, sr, 0, .13, .7, 2000, 6000, R, { in: .025, flat: 1, sweep: 1.4 }); return pluck(o, sr, .02, B.PENTA[2 + (i * 2) % 5], .9, .07); },
        land: (sr, R) => { const o = B.pad(sr, .2); return B.hiss(o, sr, 0, .18, 1, 1500, 4200, R, { in: .05, flat: 1, sweep: .6 }); }, // 꽃잎이 내려앉음
        squish: (sr, R, i) => { const o = B.pad(sr, .42), f = B.PENTA[i * 2] * .5; pluck(o, sr, 0, f, .5, .06); return B.tone(o, sr, .01, f, f, .1, .9, { len: .38, path: u => f * (1 + .19 * ease(.1, .4, u)), vib: .02, vr: 8, round: .4, saw: .12 }); } }; }, special: { name: '꽃잎 한 겹 더', kind: 'peel' }, finish: '활짝 폈다!' },

    { id: 'bamboo', big: ['대나무'], name: '대나무', group: '자연', feel: '결대로 쪼개지며 따악', word: ['따악!', '쩌저적!'], rare: 1, radius: d => bamboo(d), inner: d => bamboo(d, .05), soften: 0, fit: 1.34, mid: .06, turn: .6, foot: .8,
      cells: 470, sites: spread(470, d => { let c = -1; for (const p of BRIM) c = max(c, dot(d, p)); return 1 + .9 * ease(.965, .992, c); }, GRAIN), jitter: .4, still: 1, stretch: GRAIN, seg: 2, jag: .08, thick: .075, crumb: .9, crumbSize: .03, pop: 1.35, wobble: .6, squish: .85, charm: tie,
      crack: { runs: [5, 7], reach: [1.4, 2.8], crush: .2, shatter: .45, speed: 26, inertia: 1.2, wander: .2, vertical: 2.6, memory: .3, branch: .16, pass: .85, width: .008 },
      loosen: { reach: .95, area: .24, share: .2, need: .19 }, fx: { shape: 'streak', c: ['#b9e06a', '#4faa3c', '#fff4c0'], size: 1.25 },
      look: { wax: '#62b83a', wax2: '#f7ecb4', cut: '#fff3c4', jelly: '#ffe08a', glow: '#fff6c8', rough: .26, metal: 0, bump: .004, freq: 6 }, face: [0, .3, .36],
      paint: `float s = step(.41, abs(r.x)) * sign(r.x); s *= step(r.y + .3 * (r.z + .04), s < 0. ? .69 : .89); float x = r.x - .68 * s, zc = abs(s) > .5 ? -.04 : .2, R = abs(s) > .5 ? .37 : .48, hi = s < -.5 ? .66 : s > .5 ? .86 : 1.08, q = length(vec2(x, r.z - zc)), top = smoothstep(-.03, -.018, r.y + .3 * (r.z - zc) - hi) * step(q, R * .985);
        base = s < -.5 ? ${C('#3f9d48')} : s > .5 ? ${C('#93c23a')} : base; vec2 nd = s < -.5 ? vec2(-.62, .2) : s > .5 ? vec2(-.12, .5) : vec2(-.42, .62); float d = abs(r.y - nd.x) < abs(r.y - nd.y) ? r.y - nd.x : r.y - nd.y;
        base *= .93 + .07 * sin(atan(x, r.z - zc) * 26. + 2. * sin(r.y * 3.)); base = mix(base, base * vec3(.62, .7, .6), smoothstep(.05, .0, abs(d + .055))); base = mix(base, uWax2, .75 * smoothstep(.03, .012, abs(d - .012))); base = mix(base, base + .12, .5 * smoothstep(-.02, -.16, d) * step(-.22, d));
        base = mix(base, uWax2, top); base = mix(base, ${C('#5a5a22')}, top * smoothstep(.02, -.02, q - R * .62)); rough = mix(rough, .7, top);`,
      flesh: `float y = abs(fract(r.y * 1.55 + .28) - .5); b = mix(b, vec3(.93, .62, .22), .7 * calm * smoothstep(.045 + px * 2., .045 - px * 2., y)); b *= mix(1., .93 + .07 * sin(a * 40.), calm); b = mix(b, vec3(.7, .88, .4), .75 * smoothstep(.62, .95, r.y));`,
      scenes: [S('#ffc9a3', '#f2a06c', '#4b1d06', '#1f4a1a', '#eefbd8', -.7, 'none'), S('#b8323c', '#96202b', '#ffffff', '#470b11', '#f0fbd6', .7, 'stripe'), S('#7ccbe8', '#4fabcf', '#06303f', '#123f24', '#eafbdc', -.4, 'cloud')],
      voice: B => { const tube = (o, sr, t, f, a, d) => { for (const [k, g, q] of [[1, 1, 1], [2.97, .7, .5], [4.86, .4, .3], [7.1, .25, .15]]) B.tone(o, sr, t, f * k, f * k * .985, d * q, a * g); return o; }; return { // 속 빈 통이 따악, 속은 피리
        crack: (sr, R) => { const o = B.pad(sr, .34), f = 430 + R() * 130; B.hiss(o, sr, 0, .008, 1.6, 1500, 8000, R); tube(o, sr, 0, f, 1.1, .035); return B.hiss(o, sr, .012, .2, .9, 900, 3600, R, { rip: [120, 46], sweep: .8 }); },
        tick: (sr, R) => { const o = B.pad(sr, .07); B.hiss(o, sr, 0, .05, .9, 1400, 5000, R, { rip: [160, 90] }); return tube(o, sr, 0, 1050 + R() * 350, .6, .007); },
        snap: (sr, R) => { const o = B.pad(sr, .24), f = 620 + R() * 220; B.hiss(o, sr, 0, .006, 1.2, 2000, 9000, R); tube(o, sr, 0, f, 1, .028); return tube(o, sr, .045 + R() * .015, f * 1.22, .5, .02); },
        land: (sr, R) => { const o = B.pad(sr, .3), f = 540 + R() * 200; [0, .075, .125, .16].forEach((t, i) => tube(o, sr, t, f * (1 + i * .06), .9 * pow(.6, i), .018)); return o; }, // 또르르
        squish: (sr, R, i) => { const o = B.pad(sr, .46), f = [587.33, 659.26, 783.99][i % 3]; B.hiss(o, sr, 0, .42, .35, 1400, 4200, R, { in: .03, flat: 1 }); B.tone(o, sr, 0, f, f, .1, 1, { len: .42, path: u => f * (.94 + .06 * ease(0, .18, u)), vib: .012, vr: 5.5, round: .4, in: .03 }); return B.tone(o, sr, 0, f * 2, f * 2, .1, .22, { len: .4, round: .5, in: .04 }); } }; }, special: { name: '대쪽 쪼개기', kind: 'split' }, finish: '쭉쭉 컸다!' },

    { id: 'fullmoon', big: ['보름달'], name: '보름달', group: '자연', feel: '달 껍질이 사각사각', word: ['서걱!', '디잉!'], rare: 3, radius: d => moon(d), inner: d => moon(d, 1), soften: 0, fit: 1.36, mid: .02, turn: .55, foot: .9,
      cells: 430, sites: spread(430, d => { let k = 0; for (const [p, w] of PIT) k = max(k, ease(w * 1.7, w * .9, angle(d, p))); return 1 + .8 * k; }), still: 1, jitter: .6, stretch: [1, 1, 1], seg: 2, jag: .3, thick: .115, crumb: 2.2, crumbSize: .034, pop: .9, wobble: .8, squish: 1.05, charm: cloud,
      crack: { runs: [3, 6], reach: [1, 2.3], crush: .17, shatter: .5, speed: 10, inertia: 1.3, wander: .8, vertical: 0, memory: .6, branch: .26, pass: .55, width: .0085 },
      loosen: { reach: .64, area: .3, share: .22, need: .4 }, fx: { shape: 'star', c: ['#fff3a6', '#ffffff', '#ffd23a'], size: 1.25, g: .3 },
      look: { wax: '#ffd64a', wax2: '#eba92a', cut: '#fff6cc', jelly: '#8a92ff', glow: '#c9ccff', rough: .5, metal: 0, bump: .022, freq: 9 }, face: [0, .2, .38],
      paint: `vec3 n = normalize(r); float h = 0.; ${PIT.map(([p, w]) => `h = max(h, smoothstep(${F(cos(w * .98))}, ${F(cos(w * .7))}, dot(n, ${V(p)})));`).join(' ')} base = mix(base, uWax2, h * .62);
        vec2 u = r.xy - vec2(.02, .06); float t = min((length((u - vec2(.12, -.04)) / vec2(.3, .22)) - 1.) * .22, (length((u - vec2(-.2, .16)) / vec2(.15, .14)) - 1.) * .14); vec2 e = mat2(.94, .34, -.34, .94) * (u - vec2(-.12, .42)); t = min(t, (length(e / vec2(.055, .19)) - 1.) * .055); e = mat2(.99, .1, -.1, .99) * (u - vec2(-.28, .43)); t = min(t, (length(e / vec2(.055, .19)) - 1.) * .055); t = min(t, length(u - vec2(.44, -.0)) - .07); base = mix(base, uWax2, step(.1, r.z) * .6 * smoothstep(.02, -.02, t));
        base = mix(base, vec3(1., .97, .75), .35 * smoothstep(.2, 1., r.y));`,
      flesh: `vec2 c = vec2(a * 2.6, r.y * 3.6), i = floor(c), f = c - i - .5; float h = hash(vec3(i, 7.)); f = (f + (vec2(h, hash(vec3(i, 9.))) - .5) * .4) * vec2(1.35 * max(.45, length(r.xz)), 1.); float k = atan(f.x, f.y), s = length(f) * (1. + .32 * cos(k * 5.)) - (.09 + .1 * h); b = mix(b, vec3(1., .9, .4), calm * step(.35, h) * smoothstep(px * 4., -px * 4., s)); b = mix(b, vec3(.93, .94, 1.), calm * step(h, .35) * smoothstep(px * 4., -px * 4., length(f) - .05));`,
      scenes: [S('#232a6b', '#161c50', '#ffffff', '#0b1034', '#fff2c0', -.7, 'cloud'), S('#e8709a', '#cf4d7d', '#2e0515', '#4a0c27', '#fff0c8', .7, 'none'), S('#23757a', '#125a5e', '#ffffff', '#083a38', '#fff3c6', -.4, 'bubbles')],
      voice: B => { const bell = (o, sr, t, f, a, d = .15) => { B.tone(o, sr, t, f, f, d, a); B.tone(o, sr, t, f * 1.004, f * 1.004, d, a * .5); B.tone(o, sr, t, f * 2.76, f * 2.76, d * .4, a * .3); return B.tone(o, sr, t, f * 5.4, f * 5.4, d * .12, a * .2); }; return { // 바삭한 껍질이 사각, 그 위로 맑은 종
        crack: (sr, R, i) => { const o = B.pad(sr, .66); for (let k = 0; k < 11; k++) B.hiss(o, sr, pow(R(), 1.4) * .13, .008 + R() * .014, .5 + R() * .7, 1700 + R() * 900, 5200, R); return bell(o, sr, .012, B.PENTA[4 + i % 5], .55); },
        tick: (sr, R) => { const o = B.pad(sr, .08); for (let k = 0; k < 4; k++) B.hiss(o, sr, k * .014, .012, .8, 2200, 6000, R); return o; },
        snap: (sr, R, i) => { const o = B.pad(sr, .5); for (let k = 0; k < 5; k++) B.hiss(o, sr, R() * .05, .012, .8, 1300, 4600, R); return bell(o, sr, .006, B.PENTA[5 + i % 4] * 1.5, .6, .12); },
        land: (sr, R) => { const o = B.pad(sr, .2); B.tone(o, sr, 0, 520 + R() * 160, 470, .012, .7); for (let k = 0; k < 5; k++) B.hiss(o, sr, k * .016, .014, .7 * pow(.75, k), 1100, 3800, R); return o; },
        squish: (sr, R, i) => { const o = B.pad(sr, .7), f = [659.26, 783.99, 880][i % 3]; bell(o, sr, 0, f, .7, .14); return B.tone(bell(o, sr, .11, f * 1.5, .6, .14), sr, 0, 300, 520, .06, .5, { in: .01 }); } }; }, special: { name: '별똥별 세 줄', kind: 'claw' }, finish: '소원 성취!' }
  ];
});
