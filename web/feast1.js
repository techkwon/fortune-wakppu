/* 포춘 왁뿌: 잔치 먹거리 볼 묶음 하나. 떡국, 왕만두, 월병, 송편, 약과, 삼색 경단. 볼마다 모양, 깨지는 방식, 무늬, 소리를 한 칸에 둔다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, min, max, pow, sqrt, PI, hypot, acos, atan2 } = Math;
  const { TAU, ease, mix, soft, softMax, nrm, dot, cross, angle, fib, egg, flat, Kit, S } = T;
  const lazy = f => { let v; return () => v || (v = f()); }; // 처음 부술 때 한 번만 셈한다. 첫 화면을 늦추지 않으려고

  /* ---------- 조각 자리: 선 양옆에 짝을 지어 놓으면 금이 그 선을 따라간다. 남는 데는 고르게 채운다 ---------- */
  const lay = (lines, gap, wide = .42, own = () => gap) => { // own(방향): 자리마다 다른 조각 크기
    const o = [], far = (p, k) => o.every(q => angle(p, q) > k);
    for (const [a, b] of lines) { const m = max(1, Math.round(angle(a, b) / gap)); for (let i = 0; i < m; i++) { const t = (i + .5) / m, p = nrm([0, 1, 2].map(j => mix(a[j], b[j], t))), s = nrm(cross(p, [0, 1, 2].map(j => b[j] - a[j]))), two = [1, -1].map(k => nrm(p.map((x, j) => x + s[j] * k * gap * wide))); if (two.every(q => far(q, gap * .5))) o.push(...two); } }
    for (const p of fib(2200)) if (far(p, own(p) * .86)) o.push(p); return o;
  };
  const loop = (n, at) => Array.from({ length: n }, (_, i) => [nrm(at(i / n)), nrm(at((i + 1) / n))]);
  const chip = (k, c, R, turn, col, p = 5, n = 4) => { // 기울여 놓는 납작한 토막. turn: [옆, 위, 앞] 세 방향
    const [X, Y, Z] = turn, go = v => [0, 1, 2].map(j => X[j] * v[0] + Y[j] * v[1] + Z[j] * v[2]);
    return k.grid(n, n + 5, (i, j) => { const a = i * PI, b = j * TAU, d = [sin(a) * sin(b), cos(a), sin(a) * cos(b)], r = pow(d.reduce((s, x) => s + pow(abs(x), p), 0), -1 / p); const q = go(d.map((x, m) => x * r * R[m])); return [q.map((x, m) => x + c[m]), go(d.map((x, m) => Math.sign(x) * pow(abs(x * r), p - 1) / R[m] + 1e-6))]; }, col); };
  const lie = (n, spin) => { const Y = nrm(n), a = nrm(cross(Y, [sin(spin), .01, cos(spin)])); return [a, Y, cross(a, Y)]; }; // 겉면에 눕히는 방향

  /* ---------- 떡국: 놋그릇과 볼록 솟은 국물 ---------- */
  const RIM = 1.13, RY = .2;
  const bowl = (d, wide = RIM) => { const h = max(1e-4, hypot(d[0], d[2])); if (d[1] >= 0) return min(wide / h, (RY + .05) / max(1e-4, d[1])); const k = 1 / pow(pow(h / wide, 2.5) + pow(-d[1] / .96, 2.5), .4), y = d[1] * k; return k + .035 * exp(-pow((y - .02) / .1, 2)); };
  const broth = d => egg(d, [0, .12, 0], [1.0, .56, 1.0]);
  const tteokguk = d => flat(softMax(bowl(d), broth(d), .03), d, .8, .1);
  const SOUP = lazy(() => lay([...loop(20, t => [RIM * sin(t * TAU), RY + .03, RIM * cos(t * TAU)]), ...loop(16, t => [RIM * .93 * sin(t * TAU), RY + .07, RIM * .93 * cos(t * TAU)])], .25, .34, p => p[1] < .2 ? .3 : .2));
  const garnish = () => { const k = new Kit(), up = (x, z, h = .0) => { const y = .12 + .56 * sqrt(max(0, 1 - x * x - z * z)); return [[x, y + h, z], nrm([x, (y - .12) / .3136, z])]; };
    for (const [x, z, s, r, w] of [[-.5, .62, .5, .2, .03], [.06, .8, -.35, .3, .03], [.6, .52, .9, .3, .03], [-.12, .5, .9, .5, .05], [.36, .22, -.5, .4, .05], [-.5, .12, 1.5, .3, .04], [-.86, .1, 1.3, .2, .03], [.8, -.12, 1.2, .3, .03], [.1, -.62, .4, .3, .03], [-.5, -.55, 2.2, .3, .03]]) { const [p, n] = up(x, z, w), q = [n[0] + r * .3 * sin(s * 3), n[1], n[2] + r * .3 * cos(s * 5)]; chip(k, p, [.225, .06, .145], lie(q, s), '#ffffff', 2.6, 6); } // 어슷하게 썬 흰 떡
    for (const [x, z, s, c] of [[-.26, .34, .5, 0], [.14, .42, 1.1, 0], [-.02, .14, 2.4, 0], [.62, .1, .9, 0], [-.7, .34, -.5, 0], [.34, .66, .2, 0], [-.2, -.4, .8, 0]]) { const [p, n] = up(x, z, .075); chip(k, p, [.15, .028, .06], lie(n, s), '#ffc61f', 6, 4); } // 노란 지단
    for (const [x, z] of [[.3, .5], [-.3, .7], [-.1, .28], [.68, .3], [-.62, .28], [.1, -.3]]) { const [p, n] = up(x, z, .075), [a, , b] = lie(n, 0); k.tube(t => [0, 1, 2].map(j => p[j] + (a[j] * cos(t * TAU) + b[j] * sin(t * TAU)) * .06), .03, 9, '#4fae3a', 5); } // 송송 썬 파
    for (const [x, z, s] of [[.1, .24, 2.2], [-.14, .02, .7], [.22, .02, 1.4], [-.4, .3, 1.2]]) { const [p, n] = up(x, z, .095); chip(k, p, [.17, .014, .036], lie([n[0] + .2 * sin(s), n[1], n[2]], s), '#1f2f2a', 6, 4); } // 김
    k.spin([[.52, -.72], [.5, -.84], [.55, -.93], [.5, -.95], [.001, -.93]], '#c98f2c', 28); return k.o; };

  /* ---------- 왕만두: 낮고 넓은 몸, 돌려 모은 주름 ---------- */
  const PLEAT = 14, twist = phi => 1.5 * exp(-phi * 1.6);
  const dumpling = (d, phi, lon, deep = 1) => { let r = egg(d, [0, -.06, 0], [1.18, .74, 1.14]); const c = abs(cos((lon + twist(phi)) * PLEAT / 2)); // 골에서 0, 등에서 1
    r += deep * .15 * (pow(c, .8) - .55) * ease(.08, .42, phi) * (1 - ease(.95, 1.6, phi)); r += .15 * exp(-pow(phi / .17, 4)) - .1 * exp(-pow((phi - .34) / .14, 2)); return flat(r, d, .66, .14); };
  const FOLD = [[0, 1, 0]]; for (const [p, m] of [[.26, 7], [.48, 14], [.74, 28], [1.0, 28], [1.27, 28], [1.56, 28], [1.9, 24], [2.25, 16], [2.62, 8]]) for (let i = 0; i < m; i++) { const l = (i + (m > 20 ? .5 : 0)) / m * TAU - twist(p); FOLD.push([sin(p) * sin(l), cos(p), sin(p) * cos(l)]); } FOLD.push([0, -1, 0]); // 금이 주름의 골과 등을 따라간다
  const steamer = () => { const k = new Kit(), c = '#e0b063', b = '#b67d35'; // 대나무 찜판
    k.spin([[.9, -.66], [1.12, -.66], [1.12, -.69], [.001, -.7]].reverse(), '#f0d096', 34); k.spin([[1.09, -.62], [1.13, -.585], [1.2, -.6], [1.2, -.98], [1.14, -1.0], [.001, -1.0]], c, 40); for (const y of [-.645, -.95]) k.tube(t => [1.2 * sin(t * TAU), y, 1.2 * cos(t * TAU)], .042, 40, b, 6);
    for (let i = 0; i < 4; i++) { const a = (i + .5) * PI / 2; for (const h of [-.06, .06]) k.tube(t => [1.235 * sin(a + h), -.62 - .36 * t, 1.235 * cos(a + h)], .026, 1, '#8f5a22', 5); } return k.o; };

  /* ---------- 월병: 톱니 골이 난 두툼한 원통을 세웠다 ---------- */
  const TOOTH = 18, MZ = .54, tooth = (t, deep) => 1.0 - deep + deep * pow(abs(cos(t * TOOTH / 2)), .6);
  const mooncake = (d, phi, lon, deep = .1, p = 14) => { const s = hypot(d[0], d[1]), t = atan2(d[0], d[1]), r = pow(pow(s / tooth(t, deep), p) + pow(abs(d[2]) / MZ, p), -1 / p); return r; };
  const at2 = (R, t, z) => nrm([R * sin(t), R * cos(t), z]), leafR = t => .3 + .36 * pow(abs(cos(t * 4)), .55); // 꽃잎 여덟 장의 테두리
  const MOLD = lazy(() => lay([...loop(36, t => [.95 * sin(t * TAU), .95 * cos(t * TAU), MZ]), ...loop(36, t => [.95 * sin(t * TAU), .95 * cos(t * TAU), -MZ]), ...loop(28, t => [.78 * sin(t * TAU), .78 * cos(t * TAU), MZ]), ...loop(10, t => [.2 * sin(t * TAU), .2 * cos(t * TAU), MZ]), ...loop(48, t => { const a = t * TAU, R = leafR(a); return [R * sin(a), R * cos(a), MZ]; }), ...Array.from({ length: TOOTH }, (_, i) => { const t = (i + .5) / TOOTH * TAU; return [at2(.93, t, MZ * .9), at2(.93, t, -MZ * .9)]; })], .19, .4));
  const cradle = () => { const k = new Kit(), w = '#7b3f22', v = '#9c5a30'; // 나무 받침과 계수나무 꽃
    for (const z of [-.36, .36]) { k.tube(t => { const a = (t - .5) * 1.75; return [1.1 * sin(a), -1.1 * cos(a), z]; }, t => .075 + .02 * abs(t * 2 - 1), 16, w, 8); for (const s of [-1, 1]) k.tube(t => [s * (.62 + .1 * t), -.86 - .36 * t, z], .065, 2, w, 7); }
    for (const s of [-1, 1]) k.tube(t => [s * .73, -1.2, -.5 + t], .06, 3, v, 7); k.leaf([.72, -.92, .5], [.9, .5, .3], [-.3, .5, .8], .5, .14, -.7, '#3f8f4a', .02); k.leaf([.7, -.95, .5], [.75, -.12, .5], [-.1, .8, .6], .4, .12, -.6, '#57a858', .02);
    for (const [x, y, z, s] of [[.74, -.86, .58, 1], [.9, -.95, .6, .8], [.6, -.99, .64, .85]]) { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5 + x * 3; k.ball([x + .075 * s * cos(a), y + .075 * s * sin(a), z], [.055 * s, .055 * s, .035], '#ffc83d', 5); } k.ball([x, y, z + .03], .026, '#ff8f1f', 4); } return k.o; };

  /* ---------- 송편: 반달, 꾹 눌러 붙인 가장자리 ---------- */
  const moon = (x, y) => { const q = [x, y, 0]; return soft(egg(q, [0, -.36, 0], [1.3, 1.1, 1]), egg(q, [0, .75, 0], [1.75, 1.32, 1]), .1); };
  const songpyeon = (d, phi, lon, seam = 1) => { const s = max(1e-4, hypot(d[0], d[1])), R = moon(d[0] / s, d[1] / s), t = atan2(d[0], d[1]), top = ease(1.85, 1.35, abs(t)), p = 2.3 - .5 * top;
    let r = pow(pow(s / R, p) + pow(abs(d[2]) / .64, p), -1 / p); const rho = s * r / R, f = .5 + .5 * cos(t * 10.47); // 손가락 자국: 가장자리 바로 안쪽이 쏙쏙 들어간다
    r += seam * top * (.12 - .04 * cos(t * 10.47)) * exp(-pow(d[2] / .16, 2)); return r - seam * top * .12 * f * exp(-pow((rho - .74) / .15, 2)); };
  const SEAM = lazy(() => lay([...loop(22, t => { const a = (t - .5) * 3.5, R = moon(sin(a), cos(a)); return [R * sin(a), R * cos(a), 0]; }).slice(0, 22), ...[-1, 1].flatMap(z => loop(16, t => { const a = (t - .5) * 3.0, R = moon(sin(a), cos(a)); return [R * .86 * sin(a), R * .86 * cos(a), z * .25]; }))], .2, .42));
  const pine = () => { const k = new Kit(), c = ['#2f7a3f', '#3f9350', '#256533', '#58a85c']; for (let i = 0; i < 28; i++) { const h = (i * .618) % 1, g = (i * .377) % 1, x = -1.05 + 1.8 * h, z = -.35 + 1.05 * g, l = .58 + .3 * g, y = -.56 - .05 * (i % 3), b = i * 1.3, o = [cos(sin(b) * .9), 0, sin(sin(b) * .9)]; for (const s of [-1, 1]) k.tube(t => [x + o[0] * l * (t - .3) + s * .06 * t * o[2], y + .05 * sin(t * 3) + .04 * t * (i % 4 - 1), z + o[2] * l * (t - .3) - s * .06 * t * o[0]], t => .023 * (1.1 - t * .75), 3, c[i % 4], 4); k.ball([x - o[0] * l * .3, y, z - o[2] * l * .3], .034, '#8a5a2c', 3); } return k.o; };

  /* ---------- 약과: 꽃잎 여덟 장 ---------- */
  const petal = t => { const a = ((t / (PI / 4) + .5) % 1 + 1) % 1 - .5, x = .75 * sin(a * PI / 4), k = .345; return .75 * cos(a * PI / 4) + sqrt(max(0, k * k - x * x)); }, YZ = .54;
  const yakgwa = (d, phi, lon, deep = 1) => { const s = hypot(d[0], d[1]), t = atan2(d[0], d[1]); let r = pow(pow(s / petal(t), 5) + pow(abs(d[2]) / YZ, 5), -.2); const x = abs(sin((t + PI / 8) * 4)) * s, R = s * r; r -= deep * .06 * exp(-pow(x / .22, 2)) * ease(.2, .5, R); r -= deep * .05 * exp(-pow(R / .24, 4)); return r; };
  const LAYER = lazy(() => lay([...[-.3, .0, .3].flatMap(z => loop(56, t => { const a = t * TAU, R = petal(a); return [R * sin(a), R * cos(a), z]; })), ...[1, -1].flatMap(f => Array.from({ length: 8 }, (_, i) => { const t = (i + .5) * PI / 4; return [at2(.34, t, f * YZ), at2(.78, t, f * YZ)]; })), ...loop(16, t => [.33 * sin(t * TAU), .33 * cos(t * TAU), YZ])], .2, .38));
  const honey = () => { const k = new Kit(), c = '#ffa91a', e = '#ffc14a'; // 흘러내린 꿀과 고인 꿀
    k.ball([0, -1.1, .06], [.86, .07, .6], c, 12); k.ball([.72, -1.12, .34], [.3, .05, .22], c, 8); k.ball([-.7, -1.12, .4], [.2, .045, .16], e, 7);
    k.grid(12, 8, (u, v) => { const g = (u - .5) * 2.5, z = (v - .5) * 1.12, e = pow(1 - pow(abs(z / .58), 5), .2), R = (.345 + .04 * sqrt(max(0, 1 - pow(abs(u * 2 - 1), 4)))) * e; return [[R * sin(g), .75 * (.35 + .65 * e) + R * cos(g), z], [sin(g), cos(g), .9 * pow(z / .53, 5)]]; }, c); // 맨 위 꽃잎을 덮은 꿀
    for (const [x, y, z, l, w] of [[-.2, .95, .46, .2, .07], [.0, 1.0, .47, .36, .085], [.19, .95, .46, .14, .065], [.06, 1.0, -.47, .3, .08]]) k.tube(t => [x, y - l * t, z + (z > 0 ? 1 : -1) * .1 * sin(t * 1.6)], t => w * (.8 + .4 * t * t) * (t > .97 ? .5 : 1), 7, c, 8);
    k.ball([.0, -.99, .66], .06, e, 7); return k.o; };

  /* ---------- 삼색 경단: 가운데가 가장 큰 셋 ---------- */
  const DC = .94, DR = .62, DM = .82, NECK = .64;
  const dango = d => { let r = DM; for (const s of [-1, 1]) r = max(r, egg(d, [0, s * DC, 0], [DR * 1.04, DR, DR * 1.04])); return r; };
  const BITE = lazy(() => lay([-1, 1].flatMap(s => loop(14, t => [.52 * sin(t * TAU), s * NECK, .52 * cos(t * TAU)])), .25, .46));
  const skewer = () => { const k = new Kit(), w = '#e2b777'; k.tube(t => [0, 1.5 + .28 * t, 0], t => .05 * (1 - .75 * t * t) , 5, w, 8); k.tube(t => [0, -1.5 - .4 * t, 0], .05, 4, w, 8); k.ball([0, -1.9, 0], [.05, .02, .05], '#c99a58', 5);
    const c = [.5, -.56, .5], n = nrm([.62, .12, .78]), x = nrm(cross([0, 1, 0], n)), y = cross(n, x); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, o = [0, 1, 2].map(j => x[j] * cos(a) + y[j] * sin(a)); k.leaf(c.map((v, j) => v + o[j] * .02 + n[j] * .02), o.map((v, j) => v + n[j] * .35), n, .22, .1, .6, '#ff8fb3', .022); } k.ball(c.map((v, j) => v + n[j] * .05), .038, '#ffd84a', 6); return k.o; }; // 벚꽃 한 송이

  return [
    { id: 'tteokguk', big: ['떡국'], name: '떡국', group: '잔치', feel: '놋그릇은 챙, 국물은 보글', word: ['챙!', '보글!'], rare: 2, radius: tteokguk, soften: 0, fit: 1.24, mid: .0, turn: .6, foot: .62,
      cells: 214, sites: SOUP, jitter: .12, still: 1, stretch: [1, 1, 1], seg: 2, jag: .16, thick: .085, crumb: .4, crumbSize: .032, pop: 1.25, wobble: .8, squish: 1.1, charm: garnish,
      crack: { runs: [2, 4], reach: [1.2, 2.8], crush: .15, shatter: .5, speed: 18, inertia: 1.9, wander: .4, vertical: .3, memory: .75, branch: .2, pass: .85, width: .009 },
      loosen: { reach: .74, area: .4, share: .18, need: .55 }, fx: { shape: 'coin', c: ['#ffffff', '#ffcb2e', '#5fbf45'], size: .9, g: .8 },
      look: { wax: '#d6a13c', wax2: '#f3d9a6', cut: '#f7e3b0', jelly: '#fff4dc', glow: '#ffdca0', rough: .2, metal: .85, bump: .03, freq: 9, shiny: 0 }, face: [0, -.24, .32],
      paint: `float s = smoothstep(.2 - px, .2 + px, r.y) * (1. - smoothstep(1.0, 1.02 + px, length(r.xz))); base = mix(base, uWax2, s); metal *= 1. - s; rough = mix(rough, .16, s); vec2 q = r.xz * 3.1; vec2 c = floor(q), f = fract(q) - .5; float h = hash(vec3(c, 2.)), t = h * 6.3; f = vec2(f.x * cos(t) + f.y * sin(t), f.y * cos(t) - f.x * sin(t)) * vec2(1., 1.6); float e = length(f) - .36; base = mix(base, vec3(1., .99, .95), s * (1. - smoothstep(-px * 3., px * 3., e))); base = mix(base, vec3(.93, .78, .5), s * .5 * (1. - smoothstep(.0, .06, abs(e)))); base = mix(base, base * .5, (1. - s) * (1. - smoothstep(.0, .008 + px, min(abs(r.y - .06), abs(r.y + .0)) - .004))); base *= 1. - (1. - s) * .25 * smoothstep(.0, -.8, r.y);`,
      flesh: `vec2 q = vec2(a * 2.6, r.y * 3.4 + a); vec2 c = floor(q); float h = hash(vec3(c, 4.)); vec2 f = fract(q) - .5 + (vec2(hash(vec3(c, 7.)), hash(vec3(c, 9.))) - .5) * .3; float t = h * 6.3; f = vec2(f.x * cos(t) + f.y * sin(t), f.y * cos(t) - f.x * sin(t)); vec3 k = h < .4 ? vec3(1., .7, .06) : h < .72 ? vec3(.3, .68, .2) : vec3(.07, .14, .13); float d = h < .4 ? max(abs(f.x) + abs(f.y) * 1.7 - .22, -1.) : h < .72 ? abs(length(f) - .12) - .05 : max(abs(f.x) - .2, abs(f.y) - .035); b = mix(b, k, .92 * calm * (1. - smoothstep(-px * 3., px * 3., d)));`,
      voice: ({ pad, tone, hiss }) => { // 두드려 만든 놋쇠가 챙 하고 길게 운다. 두 음이 살짝 어긋나 웅웅거린다
        const brass = (o, sr, at, f, d, a, R) => { for (const [r, g, q] of [[1, 1, 1], [1.004, .7, 1], [2.71, .75, .5], [5.08, .4, .3], [8.1, .22, .14]]) tone(o, sr, at, f * r, f * r, d * q, a * g); return hiss(o, sr, at, .005, a * .8, 2200, 8000, R); };
        return { crack: (sr, R) => { const o = pad(sr, .7); brass(o, sr, 0, 610 + R() * 70, .15, .6, R); return hiss(o, sr, .02, .09, .35, 300, 1500, R); },
          tick: (sr, R) => { const o = pad(sr, .16), f = 1850 + R() * 300; tone(o, sr, 0, f, f, .03, .8); return tone(o, sr, 0, f * 2.71, f * 2.71, .012, .5); },
          snap: (sr, R) => { const o = pad(sr, .5); brass(o, sr, 0, 880 + R() * 160, .085, .6, R); tone(o, sr, .03, 260 + R() * 40, 420, .025, .7); return o; }, // 챙 하고 말랑한 떡이 톡
          land: (sr, R) => { const o = pad(sr, .5), f = 760 + R() * 120; for (let i = 0, t = 0; i < 5; i++) { for (const [r, g] of [[1, 1], [2.71, .6], [5.08, .3]]) tone(o, sr, t, f * r * (1 + .012 * i), f * r, .04 / sqrt(r), .6 * g * pow(.72, i)); t += .1 * pow(.78, i); } return o; }, // 놋쇠 뚜껑이 뱅그르
          squish: (sr, R) => { const o = pad(sr, .42), f = 300 + R() * 50; for (let i = 0; i < 7; i++) { const b = 210 + R() * 190; tone(o, sr, i * .036 + R() * .012, b, b * 2.1, .013, .5 + .4 * R()); } hiss(o, sr, 0, .28, .35, 250, 1100, R, { flat: 1, in: .02 }); return tone(o, sr, .28, f, f, .1, 1, { len: .12, round: .6, path: u => f * (1 - .5 * sin(PI * min(1, u * 1.25)) + .5 * u * u) }); } }; }, // 보글보글 꿀꺽
      special: { name: '나이 두 그릇', kind: 'drill' }, finish: '한 살 추가!',
      scenes: [S('#b8322a', '#94211a', '#fff3dc', '#4a0f0a', '#ffeccb', -.7, 'coins'), S('#9bd3e6', '#63b3cf', '#07303f', '#5a3405', '#fff0cf', .7, 'cloud'), S('#2f6b57', '#1f5242', '#ffffff', '#0d3226', '#e0f4ea', -.4, 'none')] },

    { id: 'dumpling', big: ['왕만두'], name: '왕만두', group: '잔치', feel: '주름 결대로 폭신하게', word: ['폭신!', '모락!'], rare: 1, radius: dumpling, inner: (d, phi, lon) => dumpling(d, phi, lon, .35), soften: 0, fit: 1.36, mid: -.02, turn: .6, foot: .95,
      cells: FOLD.length, sites: () => FOLD, pins: [[0, 1, 0]], jitter: .1, still: 1, stretch: [1, 1, 1], seg: 4, jag: .22, thick: .13, crumb: .25, crumbSize: .034, pop: .6, wobble: 1.25, squish: 1.3, charm: steamer, rope: 1,
      crack: { runs: [3, 5], reach: [.7, 1.7], crush: .14, shatter: .46, speed: 4, inertia: .9, wander: .5, vertical: 1.3, memory: .55, branch: .16, pass: .7, width: .012 },
      loosen: { reach: .8, area: .46, share: .24, need: .16 }, fx: { shape: 'puff', c: ['#ffffff', '#fff4e0', '#ffe3b8'], size: 1.7, g: -.35 },
      look: { wax: '#fbecd3', cut: '#fffaf0', jelly: '#f6b48f', glow: '#ffd9a8', rough: .42, metal: 0, bump: .012, freq: 5 }, face: [0, -.12, .33],
      paint: `float p = acos(clamp(r.y / length(r), -1., 1.)), v = abs(cos((a + 1.5 * exp(-p * 1.6)) * 7.)), z = smoothstep(.12, .3, p) * (1. - smoothstep(1.0, 1.55, p)); base = mix(base, vec3(.8, .47, .22), .85 * z * (1. - smoothstep(.0, .6, v))); base = mix(base, vec3(1., .97, .9), .6 * z * smoothstep(.6, 1., v)); base = mix(base, vec3(.95, .72, .5), .22 * smoothstep(.1, .9, wob(r * 1.3).x) + .3 * smoothstep(-.25, -.62, r.y)); base = mix(base, vec3(1., .85, .5), .35 * (1. - smoothstep(.0, .2, p)));`,
      flesh: `vec2 q = vec2(a * 3.4, r.y * 5.2 + a * .8); vec2 c = floor(q); float h = hash(vec3(c, 1.)), t = hash(vec3(c, 5.)) * 6.3; vec2 f = fract(q) - .5 + (vec2(hash(vec3(c, 2.)), hash(vec3(c, 3.))) - .5) * .3; f = vec2(f.x * cos(t) + f.y * sin(t), f.y * cos(t) - f.x * sin(t)); vec3 k = h < .5 ? vec3(.2, .56, .16) : h < .75 ? vec3(1., .45, .08) : vec3(1., .96, .86); float d = h < .5 ? max(abs(f.x) - .27, abs(f.y) - .06) : length(max(abs(f) - .08, 0.)) - .05; b = mix(b, k, .9 * calm * (1. - smoothstep(-px * 3., px * 3., d)));`,
      voice: ({ pad, tone, hiss, mouth }) => { // 폭신한 반죽이 포옥 눌리고 결대로 쭈욱, 김이 푸슈
        const dough = (o, sr, at, len, a, f, R) => { hiss(o, sr, at, len, a, 160, 900, R, { flat: 1, rip: [30, 58], in: .01 }); return tone(o, sr, at, f, f, .1, a * .5, { len, round: .8, path: u => f * (1 - .35 * u) }); };
        return { crack: (sr, R) => { const o = pad(sr, .42), f = 170 + R() * 30; tone(o, sr, 0, f * 1.1, f * .55, .045, 1.1); dough(o, sr, .02, .26, 1.6, f * 1.3, R); return hiss(o, sr, .1, .3, .55, 2600, 7000, R, { in: .08, flat: 1, sweep: .7 }); },
          tick: (sr, R) => { const o = pad(sr, .13); return hiss(o, sr, 0, .11, 1.2, 420, 1900, R, { rip: [48, 82], flat: 1, in: .006 }); },
          snap: (sr, R) => { const o = pad(sr, .3), f = 210 + R() * 40; dough(o, sr, 0, .14, 1.5, f, R); tone(o, sr, .13, f * 1.1, f * 1.9, .022, 1); return hiss(o, sr, .13, .12, .5, 2200, 6000, R, { in: .01 }); },
          land: (sr, R) => { const o = pad(sr, .22), f = 125 + R() * 25; tone(o, sr, 0, f, f * .6, .035, 1); tone(o, sr, .085, f * .95, f * .65, .022, .4); return hiss(o, sr, 0, .05, .7, 140, 700, R, { in: .004 }); }, // 털썩
          squish: (sr, R, i) => { const o = pad(sr, .4), b = 230 + R() * 40 + i * 18; tone(o, sr, 0, b, b, .1, .9, { len: .3, saw: .3, round: .7, path: u => b * (1.25 - .5 * u + .3 * u * u) }); const m = mouth(o, sr, [[380, 700, 4, 1.5], [950, 1300, 6, .8]]); return hiss(m, sr, .12, .26, .22, 3000, 8000, R, { flat: 1, in: .05, sweep: 1.4 }); } }; }, // 뭉게, 푸슈
      special: { name: '배꼽 비틀기', kind: 'spin' }, finish: '육즙 팡!',
      scenes: [S('#f07560', '#d9553f', '#3a0a02', '#5a1a0c', '#ffeadb', -.7, 'none'), S('#2c7f86', '#1c656c', '#ffffff', '#0c3a3f', '#dcf3f4', .7, 'cloud'), S('#f7cf5c', '#e5b32c', '#45300a', '#6b3f10', '#fff3d6', -.4, 'check')] },

    { id: 'mooncake', big: ['월병'], name: '월병', group: '잔치', feel: '찍은 무늬대로 오도독', word: ['오도독!', '와삭!'], rare: 2, radius: mooncake, inner: d => mooncake(d, 0, 0, .05, 7) * .985, soften: 0, fit: 1.24, mid: -.06, turn: .5, foot: .5,
      cells: 377, sites: MOLD, jitter: .05, still: 1, stretch: [1, 1, 1], seg: 2, jag: .1, thick: .1, crumb: 1.7, crumbSize: .03, pop: .95, wobble: .65, squish: .95, charm: cradle,
      crack: { runs: [4, 6], reach: [.6, 1.6], crush: .19, shatter: .66, speed: 10, inertia: 1.5, wander: .6, vertical: 0, memory: .55, branch: .26, pass: .8, width: .0085 },
      loosen: { reach: .62, area: .26, share: .22, need: .32 }, fx: { shape: 'petal', c: ['#ffc83d', '#ffe9a8', '#e79a3c'], size: .8, g: .6 },
      look: { wax: '#dd9238', wax2: '#a65218', cut: '#ffe2ae', jelly: '#c7a2ea', glow: '#efd2ff', rough: .3, metal: 0, bump: .008, freq: 8 }, face: [0, .0, .33],
      paint: `float R = length(r.xy), t = atan(r.x, r.y), z = smoothstep(.44, .5, r.z); vec2 o = r.xy + vec2(.014, -.014); float Q = length(o), u = atan(o.x, o.y);
        vec4 A = vec4(R - .79, R - (.3 + .36 * pow(abs(cos(t * 4.)), .55)), R - .2, R - (.13 + .3 * pow(abs(cos(t * 4.)), 1.6))), B = vec4(Q - .79, Q - (.3 + .36 * pow(abs(cos(u * 4.)), .55)), Q - .2, Q - (.13 + .3 * pow(abs(cos(u * 4.)), 1.6))); A = abs(A) * vec4(1., .6, 1., .5); B = abs(B) * vec4(1., .6, 1., .5); if (R < .2) { A.w = 1.; A.y = 1.; } if (Q < .2) { B.w = 1.; B.y = 1.; } float e = min(min(A.x, A.y), min(A.z, A.w + .006)), g = min(min(B.x, B.y), min(B.z, B.w + .006));
        float n = (fract(t / 6.28318 * 18.) - .5) * .349 * R, m = length(vec2(n, R - .715)) - .03; e = min(e, abs(m)); base = mix(base, uWax2, z * .55 * step(R, .79)); base = mix(base, base * 1.7 + .03, z * (1. - smoothstep(.008, .016 + px, g))); base = mix(base, base * .3, z * (1. - smoothstep(.009, .017 + px, e))); base = mix(base, vec3(.95, .66, .28), z * (1. - smoothstep(-px, px, m)) * .8); base = mix(base, vec3(.95, .7, .36), .7 * (1. - smoothstep(.2, .42, abs(r.z)))); float v = abs(cos(t * 9.)); base *= 1. - .42 * (1. - z) * (1. - smoothstep(.0, .4, v));`,
      flesh: `vec3 c = floor(r * 6.), f = fract(r * 6.) - .5; float h = hash(c); f.xy += (vec2(hash(c + 2.), hash(c + 5.)) - .5) * .4; float d = length(f.xy * vec2(1., .72)) - .17; b = mix(b, h < .4 ? vec3(1., .95, .84) : vec3(.36, .18, .5), .85 * calm * step(h, .72) * (1. - smoothstep(-px * 5., px * 5., h < .4 ? d : d + .07))); b = mix(b, b * vec3(.86, .78, .95), .5 + .5 * sin(r.y * 9. + 3. * sin(r.x * 4.)));`,
      voice: ({ pad, tone, hiss, PENTA }) => { // 잘 구운 껍질이 바사삭, 나무 틀이 또각, 속은 줄을 뜯는 소리
        const crust = (o, sr, at, n, span, a, R) => { for (let i = 0; i < n; i++) { const t = at + span * pow(R(), 1.2), g = a * (.3 + .7 * R()); hiss(o, sr, t, .005 + R() * .009, g, 1100 + R() * 1200, 4600 + R() * 1500, R); if (i % 3 === 0) tone(o, sr, t, 950 + R() * 700, 700, .0035, g * .8); } return o; };
        const knock = (o, sr, at, f, a) => { tone(o, sr, at, f, f * .96, .018, a); return tone(o, sr, at, f * 2.6, f * 2.5, .008, a * .6); };
        const pluck = (o, sr, at, f, a) => { for (let i = 1; i < 6; i++) tone(o, sr, at, f * i * 1.012, f * i, .16 / i, a / i, { in: .0008 }); return o; };
        return { crack: (sr, R) => { const o = pad(sr, .34); knock(o, sr, 0, 480 + R() * 80, .9); return crust(o, sr, .006, 26, .2, 1.1, R); },
          tick: (sr, R) => crust(pad(sr, .1), sr, 0, 6, .065, 1, R),
          snap: (sr, R) => { const o = pad(sr, .24); knock(o, sr, 0, 760 + R() * 160, 1); knock(o, sr, .05, 640 + R() * 90, .55); return crust(o, sr, .004, 10, .1, .9, R); },
          land: (sr, R) => { const o = pad(sr, .2), f = 540 + R() * 140; [0, .052, .088].forEach((t, i) => knock(o, sr, t, f * (1 + .05 * i), .9 * pow(.55, i))); return hiss(o, sr, 0, .02, .5, 900, 3600, R); },
          squish: (sr, R, i) => { const o = pad(sr, .6); [[2, 4], [3, 5], [0, 3]][i % 3].forEach((n, k) => pluck(o, sr, k * .1, PENTA[n] * .5, .6)); return o; } }; },
      special: { name: '공평하게 싹둑', kind: 'cross' }, finish: '달달해!',
      scenes: [S('#23306b', '#17214e', '#ffffff', '#101a44', '#e6eaff', -.7, 'cloud'), S('#a9dcc0', '#76c199', '#0b3a24', '#4d260a', '#ffeed6', .7, 'wave'), S('#f2a6b4', '#e17d90', '#4c0f1d', '#5a2410', '#ffeede', -.4, 'dots')] },

    { id: 'songpyeon', big: ['송편'], name: '송편', group: '잔치', feel: '쫄깃하게 주욱 늘어져요', word: ['쫄깃!', '주우욱!'], rare: 1, radius: songpyeon, inner: (d, phi, lon) => songpyeon(d, phi, lon, .25), soften: 0, fit: 1.35, mid: .05, turn: .55, foot: .85,
      cells: 330, sites: SEAM, jitter: .25, still: 1, stretch: [1, 1, 1], seg: 3, jag: .34, thick: .11, crumb: .12, crumbSize: .034, pop: .5, wobble: 1.5, squish: 1.35, charm: pine,
      crack: { runs: [2, 3], reach: [.9, 2.0], crush: .14, shatter: .32, speed: 3.2, inertia: 1.2, wander: .8, vertical: -.9, memory: .7, branch: .14, pass: .6, width: .013, curl: .6 },
      loosen: { reach: .76, area: .42, share: .18, need: .5 }, fx: { shape: 'drop', c: ['#ffd1da', '#ffffff', '#f3c56a'], size: .85, g: .9 },
      look: { wax: '#f6a6b6', wax2: '#fff0ea', cut: '#fff3f0', jelly: '#b4dc92', glow: '#e6ffc4', rough: .16, metal: 0, bump: .01, freq: 5 }, face: [0, .02, .32],
      paint: `float t = atan(r.x, r.y), up = smoothstep(1.85, 1.4, abs(t)), f = .5 + .5 * cos(t * 10.47), e = length(vec2(r.x / 1.3, (r.y + .36) / 1.1)); base = mix(base, uWax2, .5 * smoothstep(.3, .9, wob(r * 1.2 + .7).x)); float m = (e - .8) / .13; base = mix(base, vec3(.8, .26, .4), .62 * up * f * exp(-m * m)); base = mix(base, uWax2, .75 * up * smoothstep(.95, 1.04, e)); base = mix(base, vec3(.88, .4, .5), .4 * smoothstep(-.15, -.55, r.y));`,
      flesh: `vec2 q = vec2(a * 3.8, r.y * 5.6); vec2 c = floor(q); float h = hash(vec3(c, 6.)), t = h * 6.3; vec2 f = fract(q) - .5 + (vec2(hash(vec3(c, 2.)), hash(vec3(c, 8.))) - .5) * .4; f = vec2(f.x * cos(t) + f.y * sin(t), f.y * cos(t) - f.x * sin(t)); float d = length(f * vec2(1. + f.y * 1.6, .58)) - .085; b = mix(b, h < .6 ? vec3(1., .9, .62) : vec3(.1, .08, .07), .95 * calm * step(.12, h) * (1. - smoothstep(-px * 3., px * 3., d))); b = mix(b, vec3(.93, .72, .3), .45 * smoothstep(-.1, -.5, r.y));`,
      voice: ({ pad, tone, hiss }) => { // 찰진 떡이 쭈욱 늘어지다 쩍 떨어진다
        const pull = (o, sr, at, len, f, a, R) => { tone(o, sr, at, f, f, .1, a, { len, saw: .2, round: .5, am: .5, ar: 44, path: u => f * (1 + .9 * u * u) }); return hiss(o, sr, at, len, a * .9, 500, 1900, R, { flat: 1, rip: [90, 34], sweep: 1.5, in: .01 }); };
        const pat = (o, sr, at, f, a, R) => { tone(o, sr, at, f, f * .6, .02, a); return hiss(o, sr, at, .016, a, 500, 2600, R); };
        return { crack: (sr, R) => { const o = pad(sr, .4), f = 260 + R() * 50, l = .2 + R() * .05; pat(o, sr, 0, f * .9, .8, R); pull(o, sr, .02, l, f, .8, R); return pat(o, sr, .02 + l, f * 1.9, 1.1, R); },
          tick: (sr, R) => { const o = pad(sr, .12); return pull(o, sr, 0, .1, 420 + R() * 120, 1, R); },
          snap: (sr, R) => { const o = pad(sr, .26), f = 340 + R() * 70; pull(o, sr, 0, .1, f, .8, R); pat(o, sr, .1, f * 1.8, 1.2, R); return tone(o, sr, .1, 1250 + R() * 200, 500, .009, .7); },
          land: (sr, R) => { const o = pad(sr, .18), f = 235 + R() * 40; pat(o, sr, 0, f, 1, R); return tone(o, sr, .05, f * .8, f * 1.3, .018, .4); }, // 철썩
          squish: (sr, R, i) => { const o = pad(sr, .38), f = [392, 440, 523.25][i % 3] * .75; tone(o, sr, 0, f, f, .1, 1, { len: .32, round: .55, vib: .05, vr: 13, path: u => f * (.7 + .8 * u - .35 * u * u) }); return tone(o, sr, .3, f * 2.2, f * 3.4, .014, .7); } }; }, // 말캉, 뽁
      special: { name: '참기름 미끄덩', kind: 'peel' }, finish: '깨 쏟아진다!',
      scenes: [S('#fbe3a3', '#ecc766', '#4a3308', '#1f5230', '#eaf7e2', -.7, 'none'), S('#3a4f9e', '#293a7e', '#ffffff', '#16224f', '#e6ebff', .7, 'cloud'), S('#a6d9d2', '#73bfb5', '#0a3833', '#6a1f33', '#ffe9ee', -.4, 'wave')] },

    { id: 'yakgwa', big: ['약과'], name: '약과', group: '잔치', feel: '켜켜이 파삭, 꿀은 끈적', word: ['파삭!', '바스스!'], rare: 1, radius: yakgwa, inner: (d, phi, lon) => yakgwa(d, phi, lon, .5), soften: 0, fit: 1.24, mid: -.04, turn: .5, foot: .72,
      cells: 403, sites: LAYER, jitter: .15, still: 1, stretch: [1, 1, 1], seg: 3, jag: .34, thick: .07, crumb: 2.6, crumbSize: .026, pop: .8, wobble: .8, squish: 1, charm: honey,
      crack: { runs: [3, 6], reach: [.5, 1.3], crush: .2, shatter: .72, speed: 7.5, inertia: 1.1, wander: 1, vertical: 0, memory: .5, branch: .32, pass: .6, width: .0075 },
      loosen: { reach: .62, area: .27, share: .24, need: .12 }, fx: { shape: 'drop', c: ['#ffb52e', '#ffe08a', '#fff4d0'], size: 1, g: .7 },
      look: { wax: '#a34c12', wax2: '#ffe8bf', cut: '#e0a058', jelly: '#ffc24a', glow: '#ffef9c', rough: .1, metal: 0, bump: .02, freq: 12, shiny: .35 }, face: [0, .0, .32],
      paint: `float R = length(r.xy), t = atan(r.x, r.y), z = smoothstep(.34, .46, abs(r.z)), g = abs(sin((t + .3927) * 4.)) * R * .25; base = mix(base, vec3(.3, .1, .015), .8 * z * smoothstep(.26, .4, R) * (1. - smoothstep(.0, .05, g))); base = mix(base, base * vec3(1.5, 1.6, 1.7), .7 * z * smoothstep(.08, .17, g) * smoothstep(.35, .7, R)); base = mix(base, vec3(.3, .1, .015), .75 * z * (1. - smoothstep(.0, .035, abs(R - .33)))); float n = (fract((t + .3927) / .7854) - .5) * .7854 * R; base = mix(base, vec3(.2, .06, .01), z * (1. - smoothstep(.016, .016 + px * 2., length(vec2(abs(n) - .07, R - .76))))); base = mix(base, vec3(.2, .06, .01), z * (1. - smoothstep(.016, .016 + px * 2., length(vec2(n, R - .6)))));
        base = mix(base, vec3(.95, .62, .26), (1. - z) * .5 * smoothstep(-.2, .9, sin(r.z * 58. + 2.2 * sin(t * 5.) + sin(t * 17.)))); if (r.z > .3) { float u = mod(t + 6.28318, 1.25664) - .62832; vec2 q = vec2(sin(u), cos(u)) * R - vec2(0., .165); float d = length(q * vec2(1.75 - q.y * 4.5, 1.)) - .088; base = mix(base, base * .45, 1. - smoothstep(.0, .03, d)); base = mix(base, uWax2, 1. - smoothstep(-px, px, d)); base = mix(base, vec3(.85, .6, .3), .5 * (1. - smoothstep(-px, px, d)) * smoothstep(-.02, .03, -q.y - .03)); }`,
      flesh: `b = mix(b, vec3(1., .5, .06), .55 * smoothstep(.1, -.9, r.y)); vec3 c = floor(r * 4.2), f = fract(r * 4.2) - .5; float h = hash(c); f.xy += (vec2(hash(c + 1.), hash(c + 6.)) - .5) * .4; float R = .1 + .16 * h, d = length(f.xy) - R; b = mix(b, vec3(1., .95, .7), calm * step(.35, h) * .8 * (1. - smoothstep(.0, .06, abs(d)))); b = mix(b, vec3(1.), calm * step(.35, h) * (1. - smoothstep(.02, .06, length(f.xy + R * vec2(.4, -.4))))); g *= 1.3;`,
      voice: ({ pad, tone, hiss }) => { // 얇은 켜가 위에서부터 차례로 파삭, 꿀이 끈적하게 늘어진다
        const layer = (o, sr, at, a, k, R) => { hiss(o, sr, at, .02, a, 1500 - k * 170, 5600 - k * 560, R, { rip: [190, 120] }); return tone(o, sr, at, 1350 - k * 150, 900 - k * 110, .005, a * .7); };
        const goo = (o, sr, at, len, f, a, R) => { tone(o, sr, at, f, f, .1, a, { len, round: .7, am: .6, ar: 23, path: u => f * (1.3 - .7 * u) }); return hiss(o, sr, at, len, a * .7, 300, 1300, R, { flat: 1, rip: [40, 18], in: .02 }); };
        return { crack: (sr, R) => { const o = pad(sr, .36); for (let k = 0; k < 6; k++) layer(o, sr, k * (.022 + R() * .008), 1.1 - k * .11, k, R); for (let i = 0; i < 8; i++) hiss(o, sr, .1 + R() * .14, .006, .35, 2400, 6500, R); return goo(o, sr, .1, .22, 190 + R() * 30, .5, R); },
          tick: (sr, R) => { const o = pad(sr, .1); for (let k = 0; k < 3; k++) layer(o, sr, k * .021, .9, k * .6, R); return o; },
          snap: (sr, R) => { const o = pad(sr, .24); for (let k = 0; k < 3; k++) layer(o, sr, k * .017, 1 - k * .2, 2 + k, R); goo(o, sr, .03, .13, 250 + R() * 40, .7, R); return tone(o, sr, .16, 520, 900, .012, .8); },
          land: (sr, R) => { const o = pad(sr, .18); layer(o, sr, 0, 1, 3, R); layer(o, sr, .045, .5, 1, R); for (let i = 0; i < 6; i++) hiss(o, sr, .02 + R() * .1, .005, .35 * R() + .1, 2000, 5600, R); return tone(o, sr, 0, 300 + R() * 60, 190, .014, .7); },
          squish: (sr, R, i) => { const o = pad(sr, .44), f = 150 + R() * 25 + i * 12; goo(o, sr, 0, .3, f * 1.6, .8, R); for (const [t, k] of [[.05, 1.9], [.17, 2.3], [.28, 2.9]]) tone(o, sr, t, f * k, f * k * 1.75, .02, .6); return o; } }; }, // 꿀렁, 뽀글
      special: { name: '꿀벼락 후두둑', kind: 'rain' }, finish: '이쯤은 약과!',
      scenes: [S('#ffe2a8', '#f2c36a', '#4d2606', '#4a2208', '#ffedcc', -.7, 'dots'), S('#1f6f6a', '#135752', '#ffffff', '#08302d', '#d9f2ee', .7, 'none'), S('#c9b6ee', '#a88fdd', '#2a1352', '#3a1c08', '#ffeccf', -.4, 'stripe')] },

    { id: 'dango', big: ['삼색', '경단'], name: '삼색 경단', group: '잔치', feel: '경단이 하나씩 뾱뾱', word: ['뾱!', '쏙!'], rare: 1, radius: dango, inner: d => dango(d) * .99, soften: 0, fit: 1.42, mid: -.08, turn: .5, foot: .4,
      cells: 203, sites: BITE, jitter: .2, still: 1, stretch: [1, 1, 1], seg: 3, jag: .3, thick: .1, crumb: .2, crumbSize: .03, pop: 1.1, wobble: 1.7, squish: 1.25, charm: skewer,
      crack: { runs: [2, 4], reach: [.8, 1.9], crush: .16, shatter: .4, speed: 6, inertia: 1.3, wander: .5, vertical: -.7, memory: .6, branch: .2, pass: .75, width: .011, curl: .4 },
      loosen: { reach: .78, area: .52, share: .16, need: .24 }, fx: { shape: 'petal', c: ['#ff9dbb', '#ffffff', '#a9d982'], size: 1.05, g: .25 },
      look: { wax: '#fff6e8', wax2: '#ff93b0', cut: '#fffdf8', jelly: '#a9dcf7', glow: '#e3f7ff', rough: .2, metal: 0, bump: .012, freq: 5 }, face: [0, .0, .33],
      paint: `float s = .64; base = mix(base, uWax2, smoothstep(s - px, s + px, r.y)); base = mix(base, vec3(.36, .64, .2), smoothstep(s - px, s + px, -r.y)); float n = abs(abs(r.y) - s); base *= 1. - .3 * (1. - smoothstep(.0, .09, n)); base = mix(base, vec3(1.), .3 * smoothstep(.2, 1., wob(r * 1.4 + 2.).y)); vec3 c = floor(r * 15.); base = mix(base, vec3(.2, .42, .1), step(r.y, -s) * .55 * step(.8, hash(c)) * (1. - smoothstep(.15, .4, length(fract(r * 15.) - .5))));`,
      flesh: `vec2 q = vec2(a * 2.5, r.y * 2.9 + .4 * a); vec2 c = floor(q); float h = hash(vec3(c, 3.)); vec2 f = fract(q) - .5 + (vec2(hash(vec3(c, 1.)), hash(vec3(c, 7.))) - .5) * .25; float t = atan(f.x, f.y) + h * 6., R = length(f), p = abs(fract(t / 1.25664) - .5) * 2.; float d = R - (.13 + .13 * h) * (.55 + .6 * sqrt(1. - p) - .22 * smoothstep(.82, 1., 1. - p)); b = mix(b, h < .55 ? vec3(1., .55, .72) : vec3(1.), calm * step(.15, h) * (1. - smoothstep(-px * 3., px * 3., d))); b = mix(b, vec3(1., .85, .3), calm * step(.15, h) * (1. - smoothstep(.02, .045, R)));`,
      voice: ({ pad, tone, hiss, wood, PENTA }) => { // 병마개처럼 뾱, 꼬치가 딱
        const plop = (o, sr, at, f, a, R) => { tone(o, sr, at, f * .55, f * 1.7, .022, a); tone(o, sr, at, f * 1.4, f * 3.2, .008, a * .5); return hiss(o, sr, at, .008, a * .5, 900, 3800, R); };
        return { crack: (sr, R, i) => { const o = pad(sr, .34), f = PENTA[[0, 2, 3, 1, 4][i % 5]]; plop(o, sr, 0, f, 1.1, R); plop(o, sr, .085, f * 1.2, .7, R); return hiss(o, sr, .01, .1, .5, 300, 1300, R, { rip: [40, 70], flat: 1 }); },
          tick: (sr, R, i) => plop(pad(sr, .1), sr, 0, PENTA[4 + i % 4], 1, R),
          snap: (sr, R, i) => { const o = pad(sr, .32); [0, 1, 2].forEach(k => plop(o, sr, k * .062, PENTA[(i + k * 2) % 9] * .9, 1 - k * .22, R)); return o; }, // 뾱뾱뾱 셋이 차례로
          land: (sr, R) => { const o = pad(sr, .3), f = 190 + R() * 40; [0, .11, .185, .23].forEach((t, i) => tone(o, sr, t, f * (1 + .08 * i), f * 1.5, .02, pow(.6, i))); return o; }, // 통통 튄다
          squish: (sr, R, i) => { const o = pad(sr, .4); wood(o, sr, 0, 1180 + i * 130, .3, R); const f = PENTA[[1, 3, 4][i % 3]] * .5; return tone(o, sr, .01, f, f, .1, 1, { len: .3, round: .6, vib: .09, vr: 9, path: u => f * (1 + .5 * sin(PI * u)) }); } }; }, // 딱, 몰랑
      special: { name: '꼬치 쏙 빼기', kind: 'pop' }, finish: '꼬치만 남음!',
      scenes: [S('#8fd6c4', '#5cb9a3', '#073a2e', '#7a1f42', '#ffe8f0', -.7, 'confetti'), S('#6b4a9e', '#523482', '#ffffff', '#2a1650', '#f0e6ff', .7, 'none'), S('#ffb98a', '#f0935a', '#4a1c04', '#2c4a18', '#eef8e2', -.4, 'cloud')] }
  ];
});
