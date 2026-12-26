/* 볼 하나 = 모양 + 깨지는 방식 + 색 + 무늬 + 달린 것 + 장면. 새 볼은 이 배열에 한 칸을 더한다. 소리는 sound.js에 같은 id로 더한다. */
(function (root, make) { if (typeof module === 'object' && module.exports) { const L = module.exports = make(), fs = require('fs'); for (const f of ['fruits', 'animals', 'things', 'goods1', 'goods2', 'feast1', 'feast2', 'lucky1', 'lucky2']) if (fs.existsSync(__dirname + '/' + f + '.js')) L.push(...require('./' + f + '.js')(L.tool)); L.fit(); } else root.WakBalls = make(); })(this, function () {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, acos } = Math;
  const TAU = PI * 2;
  const ease = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;
  const soft = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; }; // 둥글게 이은 작은 값
  const softMax = (a, b, k) => -soft(-a, -b, k);
  const nrm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const angle = (a, b) => acos(max(-1, min(1, dot(a, b))));
  const fib = n => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, s = sqrt(1 - y * y), a = i * 2.399963; return [s * cos(a), y, s * sin(a)]; });
  const egg = (d, c, R) => { // 중심에서 쏜 선이 타원 공을 빠져나가는 거리(안 닿으면 0)
    const D = d.map((x, i) => x / R[i]), C = c.map((x, i) => x / R[i]), a = dot(D, D), b = dot(D, C), q = b * b - a * (dot(C, C) - 1); return q < 0 ? 0 : max(0, (b + sqrt(q)) / a);
  };
  const flat = (r, d, y, k) => d[1] < -.2 ? soft(r, y / -d[1], k) : r; // 바닥을 살짝 눌러 세운다

  /* ---------- 겉모양 ---------- */
  const heart = d => { // 통통한 하트
    const f = t => { const x = d[0] * t, y = d[1] * t, z = d[2] * t; return (x * x + 1.55 * z * z + y * y - 1) ** 3 - x * x * y * y * y - .1 * z * z * y * y * y; };
    let a = .4, b = .4; while (b < 1.8 && f(b) < 0) { a = b; b += .06; } for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return a * .98;
  };
  const pouch = (d, phi, lon) => { // 복주머니: 통통한 몸, 잘록한 목, 벌어진 주름
    const pleat = cos(lon * 9), body = mix(.8, 1.03, ease(.5, 1.25, phi)) * (1 + .022 * pleat * exp(-pow((phi - .62) / .4, 2)));
    const rim = mix(1.12, 1.31, ease(.05, .36, phi)) * (1 + .034 * pleat * ease(.1, .36, phi)), r = mix(rim, body, ease(.4, .54, phi));
    return flat(r, d, .84, .12);
  };
  const garlic = (d, phi, lon) => { // 통마늘: 여섯 쪽과 꼭지
    const l = lon + .45 * exp(-phi * 2.2) * 2, lobe = pow(abs(cos(l * 3)), .55), s = sin(phi), r = (.92 + .13 * lobe * ease(.15, .7, s)) / hypot(s, d[1] * 1.14) + .6 * exp(-pow(phi / .17, 4)) + .13 * exp(-pow(phi / .5, 2));
    return flat(r, d, .76, .16);
  };
  const melon = (d, phi) => flat(egg(d, [0, 0, 0], [1.06, .98, 1.02]) - .05 * exp(-pow(phi / .2, 2)), d, .93, .1);
  const tangerine = (d, phi, lon) => flat(egg(d, [0, 0, 0], [1.1, .84, 1.08]) * (1 + .012 * cos(lon * 10)) - .12 * exp(-pow(phi / .3, 2)) + .03 * exp(-pow((phi - .5) / .2, 2)), d, .74, .12);
  const EYES = fib(150);
  const pineapple = d => { // 비늘 하나가 조각 하나와 딱 맞는다
    let c = -1; for (const p of EYES) { const k = dot(d, p); if (k > c) c = k; } const a = acos(min(1, c)) / .19;
    return flat(egg(d, [0, 0, 0], [.84, 1.02, .84]) * (.965 + .075 * max(0, 1 - a * a) + .03 * exp(-a * a * 14)), d, .96, .06);
  };
  const EARS = [-1, 1].map(s => nrm([s * .66, .8, .02]));
  const cat = d => { // 옆으로 퍼진 얼굴과 세모 귀
    let r = egg(d, [0, -.03, 0], [1.08, .87, .88]); r = softMax(r, egg(d, [0, -.2, .42], [.5, .3, .5]), .12);
    for (const e of EARS) { const a = angle(d, e), f = max(0, 1 - a / .43); r += .5 * pow(f, .92) - (d[2] > 0 ? .13 * exp(-pow(angle(d, nrm([e[0], e[1] - .03, .3])) / .13, 2)) : 0); }
    return flat(r, d, .8, .1);
  };
  const SPIKES = fib(62).filter(p => !(p[2] > .62 && abs(p[0]) < .62 && p[1] < .42 && p[1] > -.5) && p[1] > -.86);
  const puffer = d => { // 복어: 가시와 볼록한 배
    let r = egg(d, [0, 0, 0], [1.0, .88, .96]); let h = 0; for (const p of SPIKES) { const f = 1 - angle(d, p) / .15; if (f > h) h = f; } r += .24 * pow(h, 1.1);
    return r;
  };
  const belly = d => egg(d, [0, 0, 0], [1.0, .88, .96]);
  const WOOL = fib(58);
  const sheep = d => { // 뭉게뭉게 털과 앞으로 나온 얼굴
    let f = 0; for (const p of WOOL) { const a = angle(d, p) / .31; if (a < 1) f = softMax(f, sqrt(1 - a * a), .12); }
    const r = egg(d, [0, 0, -.04], [.86, .8, .84]) + .17 * f, face = egg(d, [0, -.08, .34], [.46, .5, .72]);
    return flat(softMax(r * (1 - .16 * exp(-pow(angle(d, nrm([0, -.06, 1])) / .5, 6))), face, .05), d, .82, .08);
  };
  const drum = d => pow(pow(hypot(d[0], d[1]), 10) + pow(abs(d[2]) / .52, 10), -.1) * .98; // 알람시계: 앞이 납작한 북
  const bulb = d => { const top = egg(d, [0, .16, 0], [.93, .93, .93]), neck = 1 / pow(pow(hypot(d[0], d[2]) / .4, 9) + pow(abs(d[1]) / .92, 9), 1 / 9); return softMax(top, d[1] < 0 ? neck : 0, .3); };
  const box = d => .9 * pow(pow(abs(d[0]), 9) + pow(abs(d[1]) / .94, 9) + pow(abs(d[2]), 9), -1 / 9);
  const tiles = n => { const o = []; for (let f = 0; f < 6; f++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = (i + .5) / n * 2 - 1, v = (j + .5) / n * 2 - 1, s = f % 2 ? 1 : -1, a = f >> 1; o.push(nrm(a === 0 ? [s, u, v] : a === 1 ? [u, s, v] : [u, v, s])); } return o; };

  /* ---------- 달린 것: 줄기, 잎, 끈, 종, 리본. 왁스가 아니라 끝까지 붙어 있다 ---------- */
  const lin = h => [1, 3, 5].map(i => pow(parseInt(h.substr(i, 2), 16) / 255, 2.2));
  class Kit {
    constructor() { this.o = []; }
    tri(a, b, c) { this.o.push(a, b, c); }
    grid(n, m, at, col) { const c = lin(col), g = []; for (let i = 0; i <= n; i++) { g.push([]); for (let k = 0; k <= m; k++) { const v = at(i / n, k / m); g[i].push({ p: v[0], n: nrm(v[1]), c }); } } for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { this.tri(g[i][k], g[i + 1][k], g[i][k + 1]); this.tri(g[i][k + 1], g[i + 1][k], g[i + 1][k + 1]); } return this; }
    tube(pt, rad, n, col, m = 9) { // 길을 따라가는 관
      const R = typeof rad === 'function' ? rad : () => rad; let side = null;
      const frames = Array.from({ length: n + 1 }, (_, i) => { const p = pt(i / n), q = pt(i / n + .004), a = nrm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]); if (!side) side = abs(a[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; const v = nrm(cross(a, side)); const u = cross(v, a); side = u; return { p, u, v, r: R(i / n) }; });
      return this.grid(n, m, (i, k) => { const f = frames[Math.round(i * n)], s = k * TAU, N = [0, 1, 2].map(j => f.v[j] * cos(s) + f.u[j] * sin(s)); return [[0, 1, 2].map(j => f.p[j] + N[j] * f.r), N]; }, col);
    }
    ball(c, r, col, n = 14) { const R = typeof r === 'number' ? [r, r, r] : r; return this.grid(n, n + 4, (i, k) => { const a = i * PI, b = k * TAU, d = [sin(a) * sin(b), cos(a), sin(a) * cos(b)]; return [[0, 1, 2].map(j => c[j] + d[j] * R[j]), d.map((x, j) => x / R[j])]; }, col); }
    spin(pts, col, m = 26, at = [0, 0, 0], tilt = 0) { // 돌려 깎은 것. pts: [반지름, 높이]
      const n = pts.length - 1, ct = cos(tilt), st = sin(tilt), turn = v => [v[0] * ct - v[1] * st, v[0] * st + v[1] * ct, v[2]];
      return this.grid(n, m, (i, k) => { const j = Math.round(i * n), a = pts[max(0, j - 1)], b = pts[min(n, j + 1)], s = k * TAU, t = [b[0] - a[0], b[1] - a[1]], p = turn([pts[j][0] * sin(s), pts[j][1], pts[j][0] * cos(s)]); return [[p[0] + at[0], p[1] + at[1], p[2] + at[2]], turn([t[1] * sin(s) * -1, t[0], t[1] * cos(s) * -1]).map(x => x)]; }, col);
    }
    leaf(at, out, up, long, wide, bend, col, thick = .012) { // 휘어지는 잎 한 장(앞뒤 두 겹)
      const f = nrm(out), s = nrm(cross(up, f)), mid = t => [0, 1, 2].map(j => at[j] + f[j] * long * sin(t * bend) / bend + up[j] * long * (1 - cos(t * bend)) / bend);
      for (const z of [1, -1]) this.grid(8, 4, (t, k) => { const a = mid(t), b = mid(t + .01), g = nrm([0, 1, 2].map(j => b[j] - a[j])), n = nrm(cross(g, s)), w = wide * sin(PI * pow(min(1, t * .94 + .06), .75)) * (k * 2 - 1), c = abs(k * 2 - 1); return [[0, 1, 2].map(j => a[j] + s[j] * w + n[j] * (z * thick * (1 - c * c) - .25 * c * wide * .5)), n.map((x, j) => x * z + s[j] * (k * 2 - 1) * .5)]; }, col);
      return this;
    }
  }
  const cord = () => { // 복주머니 끈: 목을 감은 고리와 매듭
    const k = new Kit(), c = '#c41f2c'; for (const y of [.655, .735]) k.tube(t => [.435 * sin(t * TAU), y, .435 * cos(t * TAU)], .05, 44, c);
    for (const s of [-1, 1]) { k.tube(t => [s * (.02 + .27 * sin(t * PI)), .69 + .11 * sin(t * TAU) + .02, .5 + .1 * sin(t * PI)], .036, 22, c); k.tube(t => [s * (.03 + .15 * t + .03 * sin(t * 5)), .68 - .44 * t, .5 + .42 * sin(t * 1.25)], t => t > .99 ? .051 : .034, 14, c); }
    k.tube(t => [.05 * cos(t * TAU), .69 + .05 * sin(t * TAU), .52], .05, 14, c); return k.o;
  };
  const vine = () => { const k = new Kit(); k.tube(t => [.02 + .2 * t * t + .05 * sin(t * 7), .88 + .3 * t - .1 * t * t, .05 * sin(t * 6)], t => .062 - .022 * t, 14, '#5d7f2a'); k.tube(t => [.1 + .3 * t, 1.0 + .16 * sin(t * 3), .08 + .13 * sin(t * 15) * t], .016, 34, '#6f9a35', 6); return k.o; };
  const sprig = () => { const k = new Kit(); k.tube(t => [.05 * t * t, .66 + .36 * t, 0], t => .055 - .012 * t, 8, '#7a6a30'); k.leaf([.02, .9, .02], [.8, .62, .3], nrm([-.35, .5, .8]), .86, .24, -.9, '#2f8f3e', .02); k.leaf([-.01, .86, .02], [-.85, .5, .1], nrm([.3, .5, .8]), .56, .17, -.9, '#45ad52', .02); return k.o; };
  const crown = () => { const k = new Kit(); let n = 0; for (const [r, m, len, up, w] of [[.2, 9, .52, .75, .095], [.13, 7, .66, 1.5, .09], [.06, 5, .74, 3.2, .075]]) for (let i = 0; i < m; i++) { const a = (i + n * .5) / m * TAU + n, o = [sin(a), up, cos(a)]; k.leaf([sin(a) * r, .9 + n * .03, cos(a) * r], o, nrm([-sin(a) * up, 1, -cos(a) * up]), len, w, n < 2 ? -.95 : -.5, ['#2f7d3a', '#3c9447', '#56ad57'][n], .02); if (i === m - 1) n++; } return k.o; };
  const whisker = () => { const k = new Kit(); for (const s of [-1, 1]) for (const i of [-1, 0, 1]) k.tube(t => [s * (.52 + .62 * t), -.17 + i * .07 + i * .13 * t - .05 * t * t, .74 - .12 * t], t => .013 * (1 - t * .7), 8, '#fff3e0', 5); return k.o; };
  const fins = () => { const k = new Kit(), c = '#ffb52e'; for (const s of [-1, 1]) for (const i of [-1, 0, 1]) k.leaf([s * .9, -.06, .2], [s, i * .5 + .1, -.25], [0, 0, 1], .5, .13, .5, c, .02); for (const i of [-1, 0, 1]) k.leaf([0, .02, -.9], [0, i * .75, -1], [1, 0, 0], .52, .14, .1, c, .02); k.leaf([0, .84, -.1], [0, .8, -.5], [0, 1, 0], .4, .14, .5, c, .02); k.tube(t => [.1 * sin(t * TAU), -.2 + .065 * cos(t * TAU), .955], .04, 20, '#ff8f7a'); return k.o; };
  const horns = () => { const k = new Kit(); for (const s of [-1, 1]) { k.tube(t => { const a = -.9 + t * 5.6, r = .25 * (1 - t * .5); return [s * (.55 + r * sin(a) * .95 + .1 * t), .36 + r * cos(a), .74 + .16 * t]; }, t => .115 * pow(1 - t * .86, .8), 40, '#f0b429', 10); k.tube(t => [s * (.4 + .4 * t), -.03 - .13 * t - .05 * t * t, .86 - .08 * t], t => .02 + .085 * sin(PI * pow(t * .96 + .02, .75)), 12, '#ffd2b4', 10); } return k.o; };
  const bells = () => { // 종 두 개, 망치, 손잡이, 다리
    const k = new Kit(), gold = '#ffc53a', steel = '#d8dde6', dome = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI / 2; dome.push([.36 * sin(a), .3 * cos(a)]); } dome.push([.33, -.03], [.02, -.03]);
    for (const s of [-1, 1]) { k.spin(dome, gold, 26, [s * .56, .87, 0], -s * .56); k.ball([s * .74, 1.17, 0], .06, steel, 8); k.tube(t => [s * (.5 + .2 * t), -.72 - .3 * t, .05], t => .085 + (t > .85 ? .035 : 0), 7, steel); }
    k.tube(t => [0, .9 + .26 * t, 0], .032, 5, steel); k.ball([0, 1.16, 0], [.085, .062, .062], steel, 10); k.tube(t => { const a = (t - .5) * 2.5; return [.42 * sin(a), 1.02 + .4 * cos(a), 0]; }, .036, 22, steel);
    k.tube(t => [.79 * sin(t * TAU), .79 * cos(t * TAU), .515], .045, 48, gold); return k.o;
  };
  const socket = () => { const k = new Kit(), p = [[.36, -.7], [.42, -.74]]; for (let i = 0; i < 5; i++) p.push([.425, -.78 - i * .085], [.375, -.82 - i * .085]); p.push([.36, -1.2], [.22, -1.27]); k.spin(p, '#b9c0cc', 30); k.spin([[.22, -1.27], [.13, -1.33], [.001, -1.33]], '#3b3f4a', 20); return k.o; };
  const bow = () => { // 리본 매듭
    const k = new Kit(), c = '#ffd02e'; for (const s of [-1, 1]) { k.tube(t => { const a = t * TAU; return [s * (.06 + .3 * (1 - cos(a))), .93 + .24 * sin(a) + .16 * (1 - cos(a)), .1 * sin(a * .5)]; }, t => .05 + .062 * sin(PI * t), 30, c, 10); k.tube(t => [s * (.05 + .5 * t), .93 - .05 * t + .06 * sin(t * PI), .08 + .62 * t], t => .05 + .035 * t, 12, c, 8); } k.ball([0, .97, .03], [.135, .125, .14], '#ffbe1c', 12); return k.o;
  };

  const S = (bg, ink, text, sheet, on, sun, deco) => ({ bg, ink, text, sheet, on, sun, deco });
  const LIST = [
    { id: 'heart', special: { name: '심쿵 두 조각', kind: 'split' }, finish: '심쿵!', big: ['하트'], name: '하트', group: '처음 볼', feel: '유리처럼 길게 쫙', word: ['쨍!', '쫘악!'], rare: 0, radius: heart, soften: .13, fit: 1.2, turn: .75,
      cells: 430, stretch: [1, 1, 1], seg: 3, jag: .34, thick: .062, crumb: .8, crumbSize: .026, pop: 1.15, wobble: 1, squish: 1.05,
      crack: { runs: [4, 6], reach: [1.1, 2.9], crush: .1, shatter: .3, speed: 13, inertia: 1.5, wander: .5, vertical: 0, memory: .72, branch: .17, pass: .5, width: .0065 },
      loosen: { reach: .56, area: .27, share: .24, need: .34 }, fx: { shape: 'heart', c: ['#ff5d78', '#ffd0d8', '#ffffff'], size: 1 },
      look: { wax: '#d8102f', cut: '#ff8f9c', jelly: '#ffb79c', glow: '#ff6a5e', rough: .1, metal: 0, bump: .012, freq: 5 }, face: [0, .1, .3],
      scenes: [S('#ffbccb', '#ef8aa4', '#5e0b1d', '#5e0b1d', '#ffe3e9', -.7, 'rays'), S('#ffd93b', '#f0b400', '#4a2b00', '#a30d26', '#fff1c4', .75, 'none'), S('#a9dcf2', '#6fbfe3', '#0d3b55', '#0d3b55', '#dff4fd', -.35, 'cloud')] },
    { id: 'pouch', special: { name: '복 터뜨리기', kind: 'pop' }, finish: '복 터졌다!', big: ['복주','머니'], name: '복주머니', group: '처음 볼', feel: '두툼하게 와드득', word: ['와드득!', '우수수!'], rare: 0, radius: pouch, soften: 0, fit: 1.12, tuck: .9,
      cells: 560, stretch: [1, 1, 1], seg: 2, jag: .3, thick: .105, crumb: 2.1, crumbSize: .042, pop: .85, wobble: .75, squish: .9, charm: cord, rope: 1,
      crack: { runs: [4, 7], reach: [.3, 1.1], crush: .27, shatter: .86, speed: 7, inertia: .8, wander: 1.3, vertical: 0, memory: .4, branch: .34, pass: .3, width: .0095 },
      loosen: { reach: .6, area: .22, share: .24, need: .15 }, fx: { shape: 'coin', c: ['#ffd84a', '#ffb21c', '#fff2b8'], size: 1.15 },
      look: { wax: '#ffc02e', cut: '#ffe79a', jelly: '#39b88f', glow: '#7ff0c0', rough: .2, metal: .92, bump: .045, freq: 6 }, face: [0, -.12, .32],
      scenes: [S('#d5301d', '#ab1c0d', '#fff0cf', '#3a0a06', '#ffe7b8', -.7, 'coins'), S('#11808a', '#075e68', '#fff3d1', '#06363c', '#ffe9b0', .7, 'wave'), S('#2c44b8', '#1b2c8c', '#fff3d1', '#0f1a57', '#ffe9b0', -.4, 'none')] },
    { id: 'garlic', special: { name: '마늘 까기 한판', kind: 'peel' }, finish: '다 깠다!', big: ['통','마늘'], name: '통마늘', group: '처음 볼', feel: '결대로 사사삭', word: ['사사삭!', '훌러덩!'], rare: 0, radius: garlic, soften: .05, fit: 1.12,
      cells: 480, stretch: [1, .36, 1], seg: 3, jag: .16, thick: .04, crumb: .5, crumbSize: .024, pop: .8, wobble: 1.15, squish: 1.2,
      crack: { runs: [4, 6], reach: [.9, 2.1], crush: .2, shatter: .45, speed: 6.5, inertia: .9, wander: .5, vertical: 1.7, memory: .5, branch: .1, pass: .6, width: .006 },
      loosen: { reach: .54, area: .25, share: .24, need: .3 }, fx: { shape: 'petal', c: ['#fffaf0', '#e9c7d6', '#ffe3b0'], size: 1 },
      look: { wax: '#f3e8d8', cut: '#fffaf0', jelly: '#ff9a4d', glow: '#ffd06b', rough: .5, metal: 0, bump: .03, freq: 7, pat: 10 }, face: [0, -.05, .32],
      scenes: [S('#3b78ec', '#2359c8', '#ffffff', '#0d2b6b', '#dbe8ff', -.7, 'none'), S('#2f9b67', '#1b7a4e', '#ffffff', '#0a3d27', '#d9f5e6', .75, 'stripe'), S('#ee5a3a', '#cf3c1e', '#ffffff', '#5b1405', '#ffe2d8', -.4, 'rays')] },

    { id: 'melon', special: { name: '통수박 쩌억', kind: 'split' }, finish: '잘 익었다!', big: ['수박'], name: '수박', group: '과일', feel: '쩍! 하고 크게 갈라져요', word: ['쩌억!', '쩍!'], rare: 1, radius: melon, soften: 0, fit: 1.12,
      cells: 330, stretch: [1, 1, 1], seg: 3, jag: .26, thick: .15, crumb: .9, crumbSize: .034, pop: .95, wobble: .7, squish: .95, charm: vine,
      crack: { runs: [2, 4], reach: [2.4, 4.4], crush: .1, shatter: .35, speed: 17, inertia: 2.3, wander: .32, vertical: 1.0, memory: .8, branch: .13, pass: .92, width: .012 },
      loosen: { reach: .74, area: .42, share: .15, need: 1.05 }, fx: { shape: 'drop', c: ['#ff5964', '#ff8f93', '#2a1a16'], size: 1.1, g: 1.3 },
      look: { wax: '#7fc455', wax2: '#0f4a2a', cut: '#eaf6c8', jelly: '#ff4753', glow: '#ff9a8a', rough: .22, metal: 0, bump: .01, freq: 4, pat: 1, jpat: 1 }, face: [0, .02, .32],
      scenes: [S('#ffe07a', '#f3bf32', '#4b3300', '#0f4a2a', '#eaf8d0', -.7, 'wave'), S('#ff7f6b', '#e9563f', '#430d05', '#43100c', '#ffe3dc', .7, 'rays'), S('#86d6f2', '#4fb8de', '#06374c', '#06405a', '#dcf4fd', -.4, 'cloud')] },
    { id: 'tangerine', special: { name: '이불 속 귤까기', kind: 'peel' }, finish: '새콤해!', big: ['귤'], name: '귤', group: '과일', feel: '껍질이 훌렁훌렁', word: ['훌렁!', '찌이익!'], rare: 1, radius: tangerine, soften: 0, fit: 1.14,
      cells: 210, stretch: [1, .78, 1], seg: 4, jag: .5, thick: .07, crumb: .35, crumbSize: .026, pop: .75, wobble: 1.1, squish: 1.15, charm: sprig,
      crack: { runs: [2, 4], reach: [.8, 1.6], crush: .12, shatter: .2, speed: 6, inertia: 1.1, wander: .8, vertical: .35, memory: .6, branch: .3, pass: .55, width: .009 },
      loosen: { reach: .8, area: .5, share: .12, need: .62 }, fx: { shape: 'drop', c: ['#ffb02e', '#ffd98a', '#ff8a14'], size: .8, g: .8 },
      look: { wax: '#ff7d0f', cut: '#ffe9bf', jelly: '#ffa51f', glow: '#ffe07a', rough: .36, metal: 0, bump: .055, freq: 15, pat: 2, jpat: 2 }, face: [0, .0, .32],
      scenes: [S('#1f7a63', '#125845', '#ffffff', '#08362a', '#d6f3e8', -.7, 'dots'), S('#ffd6de', '#f5a9b8', '#5c1a2a', '#7a2338', '#ffe9ee', .7, 'none'), S('#4a5fdc', '#3345b8', '#ffffff', '#161f66', '#dfe4ff', -.4, 'stripe')] },
    { id: 'pineapple', special: { name: '비늘 빙글빙글', kind: 'spin' }, finish: '상큼해!', big: ['파인','애플'], name: '파인애플', group: '과일', feel: '비늘이 하나씩 톡톡톡', word: ['톡!', '토도독!'], rare: 2, radius: pineapple, soften: 0, fit: 1.2, mid: .28,
      cells: 150, still: 1, jitter: 0, stretch: [1, 1, 1], seg: 2, jag: .05, thick: .1, crumb: .5, crumbSize: .03, pop: 1.35, wobble: .9, squish: 1, charm: crown,
      crack: { runs: [1, 3], reach: [.4, .9], crush: .3, shatter: 1, speed: 8, inertia: .8, wander: .6, vertical: 0, memory: .5, branch: 0, pass: .9, width: .011 },
      loosen: { reach: .62, area: .3, share: .2, need: .3 }, fx: { shape: 'star', c: ['#ffe14d', '#fff6b0', '#8fd05a'], size: 1.1 },
      look: { wax: '#f2a51d', wax2: '#8a5410', cut: '#ffeeb0', jelly: '#ffe34f', glow: '#fff3a0', rough: .3, metal: 0, bump: .02, freq: 8, pat: 3, jpat: 3 }, face: [0, 0, .3],
      scenes: [S('#ff6f97', '#e8457a', '#4b0720', '#5a0b2c', '#ffe1ea', -.7, 'check'), S('#17908c', '#0b6c69', '#ffffff', '#053c3a', '#d4f4f1', .7, 'rays'), S('#6a4bd0', '#4f33ad', '#ffffff', '#24115e', '#e6ddff', -.4, 'none')] },

    { id: 'cat', special: { name: '솜방망이 냥냥', kind: 'claw' }, finish: '냐하하!', big: ['까만','고양이'], name: '까만 고양이', group: '동물', feel: '할퀸 듯 세 줄로 촤악', word: ['촤악!', '냥!'], rare: 1, radius: cat, pins: EARS, soften: 0, fit: 1.12, mid: .1, turn: .8,
      cells: 440, stretch: [1, 1, 1], seg: 3, jag: .24, thick: .055, crumb: .8, crumbSize: .026, pop: 1.05, wobble: 1.05, squish: 1.1, charm: whisker, asleep: 1,
      crack: { runs: [1, 2], reach: [.6, 1.2], crush: .11, shatter: .4, speed: 14, inertia: 2.4, wander: .25, vertical: 0, memory: .9, branch: .08, pass: .9, width: .008, claw: 3, clawReach: [1.3, 2.3] },
      loosen: { reach: .58, area: .27, share: .24, need: .2 }, fx: { shape: 'streak', c: ['#ffffff', '#ffd3c4', '#c9c4ff'], size: 1.2 },
      look: { wax: '#23233a', wax2: '#fff3e0', cut: '#8f8fc0', jelly: '#ffa9b0', glow: '#ff8fa0', rough: .16, metal: 0, bump: .008, freq: 5, pat: 4 }, face: [0, -.05, .36],
      scenes: [S('#f8bb3c', '#e59a10', '#3d2400', '#23233a', '#fff0cf', -.7, 'none'), S('#ff9576', '#ee6d49', '#431103', '#3a1430', '#ffe4da', .7, 'dots'), S('#b5e4c8', '#80c9a0', '#0f3d29', '#123c34', '#e0f7ea', -.4, 'stripe')] },
    { id: 'puffer', special: { name: '빵빵하게 펑', kind: 'pop' }, finish: '뽀잉!', big: ['복어'], name: '복어', group: '동물', feel: '누를수록 부풀다가 뽁', word: ['뽁!', '뿌풉!'], rare: 2, radius: puffer, inner: belly, pins: SPIKES, soften: 0, fit: 1.24, mid: .08, turn: .8,
      cells: 460, stretch: [1, 1, 1], seg: 2, jag: .2, thick: .05, crumb: .7, crumbSize: .026, pop: 1.5, wobble: 1.4, squish: 1.2, charm: fins, asleep: 1, swell: 1,
      crack: { runs: [3, 5], reach: [.5, 1.3], crush: .19, shatter: .7, speed: 11, inertia: 1, wander: .9, vertical: 0, memory: .5, branch: .22, pass: .5, width: .0065, curl: .7 },
      loosen: { reach: .6, area: .25, share: .24, need: .3 }, fx: { shape: 'bubble', c: ['#ffffff', '#bff1ff', '#fff3a0'], size: 1.5, g: -.25 },
      look: { wax: '#18a7a0', wax2: '#fff2d6', cut: '#c9f3ec', jelly: '#ffe667', glow: '#fff6b8', rough: .2, metal: 0, bump: .012, freq: 6, pat: 5 }, face: [0, .1, .32],
      scenes: [S('#ffa04a', '#ee7f1c', '#472000', '#5a2503', '#ffeeda', -.7, 'wave'), S('#1d4aa8', '#12337f', '#ffffff', '#091d4f', '#d9e6ff', .7, 'bubbles'), S('#f5a8c9', '#e37dab', '#521031', '#5c1238', '#ffe6f1', -.4, 'none')] },
    { id: 'sheep', special: { name: '구름 소나기', kind: 'rain' }, finish: '복슬복슬!', big: ['붉은','양'], name: '붉은 양', group: '동물', feel: '포슬포슬 뭉게뭉게', word: ['포스슬!', '뭉게!'], rare: 3, radius: sheep, soften: 0, fit: 1.1, turn: .7,
      cells: 520, stretch: [1, 1, 1], seg: 2, jag: .4, thick: .11, crumb: 3, crumbSize: .036, pop: .7, wobble: .85, squish: 1.1, charm: horns, asleep: 1,
      crack: { runs: [4, 7], reach: [.35, 1], crush: .24, shatter: .75, speed: 5.5, inertia: .8, wander: 1.4, vertical: 0, memory: .35, branch: .35, pass: .3, width: .01, curl: .9 },
      loosen: { reach: .6, area: .24, share: .24, need: .29 }, fx: { shape: 'puff', c: ['#ffffff', '#ffd9d0', '#ffcf6a'], size: 1.9, g: .15 },
      look: { wax: '#e02b26', wax2: '#ffe2c8', cut: '#fff0e2', jelly: '#fff0df', glow: '#ffcfa8', rough: .55, metal: 0, bump: .05, freq: 11, pat: 6 }, face: [0, -.06, .3],
      scenes: [S('#f6c93a', '#e5ab0c', '#4a2f00', '#7c1210', '#fff0cd', -.7, 'cloud'), S('#0f8f79', '#086c5a', '#ffffff', '#043d32', '#d2f4ec', .7, 'rays'), S('#f3e9d6', '#dcc9a5', '#5a1410', '#8c1a16', '#ffefdc', -.4, 'coins')] },

    { id: 'clock', special: { name: '일어나 땡땡땡', kind: 'ring' }, finish: '지각이다!', big: ['알람','시계'], name: '알람시계', group: '사물', feel: '얇은 쇠가 땡그랑', word: ['땡그랑!', '깡!'], rare: 2, radius: drum, inner: d => drum(d) * .955, soften: 0, fit: 1.12, mid: .17, turn: .5, foot: .5,
      cells: 300, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .035, crumb: .5, crumbSize: .026, pop: 1.7, wobble: 1.3, squish: 1, charm: bells,
      crack: { runs: [4, 6], reach: [.7, 1.7], crush: .15, shatter: .5, speed: 15, inertia: 2.6, wander: .2, vertical: 0, memory: .9, branch: .14, pass: .7, width: .008 },
      loosen: { reach: .62, area: .3, share: .12, need: .44 }, fx: { shape: 'bolt', c: ['#ffd24a', '#e6ebf5', '#ffffff'], size: 1.05 },
      look: { wax: '#13b0a4', wax2: '#fff6e2', cut: '#d6e2ee', jelly: '#ff94b2', glow: '#ffc2d2', rough: .16, metal: .3, bump: .006, freq: 4, pat: 7, jpat: 7 }, face: [0, 0, .34],
      scenes: [S('#ff7657', '#e85130', '#430f02', '#4c1406', '#ffe5dd', -.6, 'rays'), S('#ffe08a', '#f4c040', '#4a3300', '#0b5a55', '#e0f7f3', .6, 'none'), S('#3d3a9c', '#2a2878', '#ffffff', '#14124a', '#e3e2ff', -.4, 'dots')] },
    { id: 'bulb', special: { name: '번뜩 회오리', kind: 'drill' }, finish: '생각났다!', big: ['전구'], name: '전구', group: '사물', feel: '한 번에 와장창', word: ['와장창!', '쨍그랑!'], rare: 2, radius: bulb, soften: 0, fit: 1.06, mid: -.08, foot: .42,
      cells: 640, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .024, crumb: 1.6, crumbSize: .022, pop: 1.3, wobble: .8, squish: 1, charm: socket,
      crack: { runs: [6, 9], reach: [1.2, 2.6], crush: .15, shatter: .7, speed: 24, inertia: 1.9, wander: .35, vertical: 0, memory: .8, branch: .3, pass: .55, width: .0045 },
      loosen: { reach: .6, area: .22, share: .24, need: .6 }, fx: { shape: 'star', c: ['#fff6c0', '#ffffff', '#ffe14d'], size: 1.2 },
      look: { wax: '#fff4d2', cut: '#ffffff', jelly: '#ffc811', glow: '#fff08a', rough: .05, metal: 0, bump: .004, freq: 3, jpat: 5 }, face: [0, .2, .3],
      scenes: [S('#2b3a86', '#1c2867', '#ffffff', '#0e1640', '#dfe5ff', -.7, 'rays'), S('#c93b72', '#a7225a', '#ffffff', '#4a0a27', '#ffe0ec', .7, 'none'), S('#0f7f6c', '#075f50', '#ffffff', '#03372e', '#cdf3ea', -.4, 'check')] },
    { id: 'gift', special: { name: '포장지 엑스', kind: 'cross' }, finish: '생일이다!', big: ['선물','상자'], name: '선물상자', group: '사물', feel: '네모나게 툭툭', word: ['툭툭!', '부욱!'], rare: 1, radius: box, inner: d => box(d) * .985, soften: 0, fit: 1.18, mid: .13, turn: .55, foot: .8,
      cells: 294, sites: () => tiles(7), jitter: .16, still: 1, stretch: [1, 1, 1], seg: 1, jag: 0, thick: .09, crumb: .6, crumbSize: .034, pop: 1.1, wobble: 1, squish: 1.05, charm: bow,
      crack: { runs: [3, 5], reach: [.5, 1.5], crush: .27, shatter: .8, speed: 9, inertia: 2.6, wander: .2, vertical: 0, memory: .95, branch: .2, pass: .9, width: .009 },
      loosen: { reach: .62, area: .28, share: .3, need: .2 }, fx: { shape: 'paper', c: ['#ff5d8f', '#ffd02e', '#36c2ff', '#7be07b'], size: 1.25, g: .5 },
      look: { wax: '#7a55f0', wax2: '#ffd02e', cut: '#e5dbff', jelly: '#a9f2da', glow: '#d9fff2', rough: .3, metal: 0, bump: .006, freq: 4, pat: 9, jpat: 4 }, face: [0, -.05, .32],
      scenes: [S('#ffd74a', '#f3b80f', '#4a3000', '#3a1f94', '#eee6ff', -.7, 'confetti'), S('#9ee8d2', '#62cfb0', '#0a4030', '#2f1a78', '#ece4ff', .7, 'none'), S('#ff8fb1', '#ee6390', '#4d0a22', '#40117a', '#f3e4ff', -.4, 'stripe')] }
  ];
  // 새 볼 묶음(fruits.js, animals.js, things.js, goods1·2.js, feast1·2.js, lucky1·2.js)이 쓰는 연장. 묶음은 연장을 받아 볼 배열을 돌려준다
  const TOUGH = {rabbit: 0.87, dragon: 1.09, snake: 1.38, horse: 1.02, monkey: 0.96, rooster: 0.94, coconut: 1.08, dragonfruit: 0.96, avocado: 1.75, rat: 0.75, ox: 1.36, tiger: 0.76, camera: 1.08, kettle: 1.93, snowman: 1.0, egg: 0.69, robot: 0.86, heart: 1.05, pouch: 0.92, garlic: 0.6, melon: 0.9, tangerine: 0.98, pineapple: 1.33, dog: 0.9, pig: 1.0, jar: 0.67, soccer: 1.0, gem: 1.7, rocket: 0.94, cat: 0.69, puffer: 1.13, sheep: 1.04, clock: 1.0, bulb: 1.02, gift: 0.9, strawberry: 0.6, grape: 1.1, banana: 2.24, peach: 1.35, pomegranate: 1.0, durian: 0.72, lantern: 1.13, fan: 1.9, ingot: 1.07, luckcat: 1.13, mallet: 1.47, knot: 1.1, bokjori: 1.91, spintop: 1.15, gourd: 1.35, yeopjeon: 2.28, kite: 1.7, cracker: 1.04, tteokguk: 1.41, dumpling: 2.21, mooncake: 1.12, songpyeon: 2.48, yakgwa: 0.95, dango: 0.93, taiyaki: 2.09, springroll: 2.45, fortunecookie: 1.37, banhchung: 1.61, ketupat: 1.27, noodle: 1.78, koi: 1.7, turtle: 1.43, magpie: 1.43, frog: 2.75, elephant: 1.35, panda: 2.03, crane: 1.39, clover: 1.29, peony: 2.34, bamboo: 2.48, fullmoon: 1.75, goldpig: 1.91}; // 볼마다 비슷하게 벗겨지게 맞춘 단단함(../tools/power.js로 잼). 복돼지는 처음 온 손님이 부수니 조금 무르게 두었다
  LIST.tool = { TAU, ease, mix, soft, softMax, nrm, dot, cross, angle, fib, egg, flat, tiles, lin, Kit, S };
  const ORDER = 'heart pouch garlic melon tangerine pineapple strawberry grape banana peach pomegranate durian coconut dragonfruit avocado rat ox tiger rabbit dragon snake horse sheep monkey rooster dog pig clock bulb gift jar soccer gem rocket camera kettle snowman egg robot lantern fan ingot luckcat mallet knot bokjori spintop gourd yeopjeon kite cracker tteokguk dumpling mooncake songpyeon yakgwa dango taiyaki springroll fortunecookie banhchung ketupat noodle goldpig koi turtle magpie frog elephant panda crane clover peony bamboo fullmoon cat puffer'.split(' '); // 도감 차례. 동물은 십이지 차례이고, 맨 뒤 둘은 숨은 볼
  LIST.fit = () => { for (const b of LIST) { b.tough = TOUGH[b.id] || 1; if (b.id === 'cat' || b.id === 'puffer') { b.group = '숨은 볼'; b.rare = 3; } } LIST.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)); }; LIST.fit(); // 묶음을 더한 뒤에 한 번 더 부른다
  LIST.dress = t => { for (const b of LIST) { const k = b.ko = b.ko || [b.name, b.feel, b.word, b.special.name, b.finish], x = t.balls && t.balls[b.id] || k; b.name = x[0]; b.feel = x[1]; b.word = x[2]; b.special.name = x[3]; b.finish = x[4]; } }; // 언어가 바뀌면 볼 이름, 깨지는 느낌, 소리 글자, 필살기 이름, 완파 말을 그 언어로 바꿔 입힌다. 한국어는 이 파일들에 적힌 그대로다
  return LIST;
});
