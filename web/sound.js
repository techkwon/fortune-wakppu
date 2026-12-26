/* 포춘 왁뿌: 효과음. 파일 없이 만들어 낸다. make()는 숫자 배열만 돌려주므로 화면 없이도 잴 수 있다.
   볼마다 crack(누름) tick(금이 달림) snap(떨어짐) land(바닥) squish(말랑이) 다섯 가지. 배경음악은 music.js. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./balls.js')); else root.WakSound = make(root.WakBalls); })(this, function (BALLS) {
  'use strict';
  const { sin, cos, exp, PI, random, pow, min, max, abs, tanh, round } = Math, TAU = PI * 2;
  const VOICE = { // 처음 세 볼: 알갱이를 쌓는 방식
    heart: { crack: { n: [6, 10], span: .085, f: [2300, 7600], ring: [.004, .02], noise: .55, body: 0 }, tick: { n: [2, 4], span: .035, f: [3800, 8800], ring: [.003, .012], noise: .35, body: 0 }, snap: { n: [4, 7], span: .05, f: [1700, 5600], ring: [.006, .03], noise: .5, body: 220 }, land: { n: [3, 5], span: .07, f: [3200, 7800], ring: [.012, .05], noise: .12, body: 0 } },
    pouch: { crack: { n: [16, 26], span: .15, f: [420, 2300], ring: [.003, .011], noise: 1, body: 115 }, tick: { n: [4, 8], span: .05, f: [700, 2900], ring: [.002, .008], noise: .9, body: 0 }, snap: { n: [7, 12], span: .07, f: [380, 1700], ring: [.004, .013], noise: .9, body: 150 }, land: { n: [2, 4], span: .04, f: [320, 1300], ring: [.005, .016], noise: .6, body: 130 } },
    garlic: { crack: { n: [30, 46], span: .2, f: [1500, 5400], ring: [.001, .004], noise: 1.5, body: 0 }, tick: { n: [7, 12], span: .07, f: [2300, 6400], ring: [.001, .003], noise: 1.4, body: 0 }, snap: { n: [14, 22], span: .1, f: [1100, 4200], ring: [.001, .005], noise: 1.4, body: 0 }, land: { n: [3, 6], span: .05, f: [1700, 4800], ring: [.001, .004], noise: 1, body: 0 } },
    bulb: { crack: { n: [16, 24], span: .17, f: [3000, 9800], ring: [.02, .085], noise: .2, body: 0 }, tick: { n: [3, 5], span: .05, f: [5200, 11000], ring: [.02, .07], noise: .1, body: 0 }, snap: { n: [5, 8], span: .08, f: [2600, 8000], ring: [.02, .075], noise: .2, body: 0 }, land: { n: [3, 6], span: .12, f: [2800, 7000], ring: [.03, .1], noise: .05, body: 0 } },
    sheep: { crack: { n: [44, 60], span: .24, f: [260, 1500], ring: [.002, .006], noise: 1.3, body: 0 }, tick: { n: [8, 14], span: .09, f: [320, 1700], ring: [.001, .005], noise: 1.3, body: 0 }, snap: { n: [18, 26], span: .13, f: [220, 1100], ring: [.002, .007], noise: 1.2, body: 95 }, land: { n: [5, 8], span: .07, f: [200, 900], ring: [.002, .007], noise: 1, body: 80 } }
  };
  const LOW = { heart: 1, pouch: .42, garlic: .5, bulb: 1, sheep: .16 }, DRIVE = { heart: 1.6, pouch: 2, garlic: 2.4, bulb: 1.1, sheep: 3 }, WET = { heart: 330, pouch: 230, garlic: 400 };
  const PEAK = { crack: .8, tick: .34, snap: .62, land: .36, squish: .6 };
  const TYPES = [['crack', 5], ['tick', 4], ['snap', 5], ['land', 4], ['squish', 3]];

  /* ---------- 소리 붓: o라는 종이에 겹쳐 칠한다 ---------- */
  const pad = (sr, s) => new Float32Array(sr * s | 0);
  const tone = (o, sr, at, f0, f1, d, a, k = {}) => { // 음 하나. f0에서 f1로 미끄러지고 d초에 걸쳐 사라진다
    let p = 0; const n = min(o.length - (at * sr | 0), (k.len || d * 5.5) * sr | 0), q = at * sr | 0, T = k.len || d * 3; for (let i = 0; i < n; i++) { const t = i / sr, u = min(1, t / T), f = (k.path ? k.path(u) : f0 * pow(f1 / f0, u)) * (1 + (k.vib || 0) * sin(TAU * (k.vr || 6) * t)); p += f / sr; const x = p % 1, w = k.saw ? (2 * x - 1) * (1 - k.saw) + k.saw * (x < .5 ? 1 : -1) * .6 : sin(TAU * p); const e = (k.len ? pow(sin(PI * min(1, u)), k.round || .5) : exp(-t / d)) * min(1, t / (k.in || .0012)); o[q + i] += w * e * a * (k.am ? 1 - k.am * (.5 - .5 * cos(TAU * k.ar * t)) : 1); } return o;
  };
  const hiss = (o, sr, at, len, a, lo, hi, R, k = {}) => { // 거친 바람 소리. lo~hi 사이만 남긴다
    let x = 0, x2 = 0, y = 0; const q = at * sr | 0, n = min(o.length - q, len * sr | 0); for (let i = 0; i < n; i++) { const t = i / sr, u = t / len, s = k.sweep ? pow(k.sweep, u) : 1, L = 1 - exp(-TAU * lo * s / sr), H = 1 - exp(-TAU * hi * s / sr), w = R() * 2 - 1; x += (w - x) * H; x2 += (x - x2) * H; y += (x2 - y) * L; let e = min(1, t / (k.in || .001)) * (k.flat ? pow(sin(PI * min(1, u)), .5) : exp(-u * 4)); if (k.rip) { const z = (k.rip[0] * t + (k.rip[1] - k.rip[0]) * t * t / (2 * len)) % 1; e *= pow(1 - z, 5) * 1.6; } o[q + i] += (x2 - y) * e * a * 1.7; } return o;
  };
  const mouth = (o, sr, list) => { // 목소리 울림: 좁은 띠 몇 개만 키운다. list: [처음 높이, 끝 높이, 좁기, 크기]
    const out = new Float32Array(o.length); for (const [f0, f1, q, g] of list) { let a1 = 0, a2 = 0, x1 = 0, x2 = 0; for (let i = 0; i < o.length; i++) { const f = f0 + (f1 - f0) * sin(PI * i / o.length), w = TAU * f / sr, al = sin(w) / (2 * q), y = (al * (o[i] - x2) + 2 * cos(w) * a1 - (1 - al) * a2) / (1 + al); x2 = x1; x1 = o[i]; a2 = a1; a1 = y; out[i] += y * g; } } return out;
  };
  const metal = (o, sr, at, f, d, a, R) => { [[1, 1], [2.32, .7], [3.91, .5], [5.43, .32], [6.79, .2]].forEach(([r, g], i) => tone(o, sr, at, f * r * (1 + (R() - .5) * .01), f * r, d / (1 + i * .5), a * g)); return o; };
  const PENTA = [440, 523.25, 587.33, 659.26, 783.99, 880, 1046.5, 1174.66, 1318.5]; // 배경음악과 같은 음계라 눌러도 어울린다
  const wood = (o, sr, at, f, a, R) => { tone(o, sr, at, f, f, .1, a); tone(o, sr, at, f * 3.93, f * 3.93, .025, a * .5); tone(o, sr, at, f * 9.2, f * 9.2, .006, a * .35); return hiss(o, sr, at, .008, a * .5, 1500, 6000, R); };

  const HAND = { // 볼마다 손으로 짠 소리
    melon: { // 속이 꽉 찬 통을 쩍 가르는 소리
      crack: (sr, R) => { const o = pad(sr, .36), f = 150 + R() * 40; tone(o, sr, 0, f * 1.5, f * .7, .06, 1.1); tone(o, sr, 0, f * 4.2, f * 2.2, .035, .7); hiss(o, sr, .004, .24, 1.7, 420, 2100, R, { rip: [70, 28], sweep: .55 }); hiss(o, sr, 0, .012, 1.3, 900, 5000, R); return o; },
      tick: (sr, R) => { const o = pad(sr, .1); return hiss(o, sr, 0, .08, 1, 350, 1700, R, { rip: [90, 50] }); },
      snap: (sr, R) => { const o = pad(sr, .26), f = 190 + R() * 60; tone(o, sr, 0, f, f * .5, .045, 1); return hiss(o, sr, 0, .13, 1.4, 500, 2600, R, { rip: [60, 30] }); },
      land: (sr, R) => { const o = pad(sr, .2); tone(o, sr, 0, 175 + R() * 40, 90, .035, 1); return hiss(o, sr, 0, .02, .4, 300, 1500, R); },
      squish: (sr, R) => { const o = pad(sr, .26); hiss(o, sr, 0, .24, 1.6, 300, 1500, R, { flat: 1, rip: [34, 22] }); return tone(o, sr, 0, 300 + R() * 60, 130, .06, .8); } },
    tangerine: { // 껍질을 찌이익 벗기는 소리
      crack: (sr, R) => { const o = pad(sr, .3); hiss(o, sr, 0, .27, 1.8, 1100, 4200, R, { rip: [58 + R() * 20, 190], flat: 1, sweep: 1.7 }); return hiss(o, sr, 0, .06, .5, 3000, 9000, R); },
      tick: (sr, R) => { const o = pad(sr, .1); return hiss(o, sr, 0, .09, 1, 1300, 4600, R, { rip: [90, 210], flat: 1 }); },
      snap: (sr, R) => { const o = pad(sr, .2); hiss(o, sr, 0, .11, 1.1, 1000, 3800, R, { rip: [120, 240], flat: 1, sweep: 1.6 }); return tone(o, sr, .1, 330, 760, .018, 1.1); },
      land: (sr, R) => { const o = pad(sr, .12); hiss(o, sr, 0, .05, 1, 250, 1000, R); return tone(o, sr, 0, 260 + R() * 40, 190, .018, .5); },
      squish: (sr, R) => { const o = pad(sr, .26); tone(o, sr, 0, 240, 720 + R() * 160, .03, 1); hiss(o, sr, .03, .2, 1.5, 4200, 11000, R, { sweep: .7 }); return o; } },
    pineapple: { // 나무 실로폰처럼 톡톡
      crack: (sr, R, i) => wood(pad(sr, .4), sr, 0, PENTA[(i * 2) % 5], 1, R), tick: (sr, R, i) => wood(pad(sr, .25), sr, 0, PENTA[5 + i % 4], .8, R),
      snap: (sr, R, i) => { const o = wood(pad(sr, .4), sr, 0, PENTA[2 + (i * 2) % 6], 1, R); return wood(o, sr, .07, PENTA[4 + (i * 2) % 5], .7, R); },
      land: (sr, R) => { const o = pad(sr, .14); tone(o, sr, 0, 330 + R() * 90, 300, .02, 1); return tone(o, sr, 0, 1250, 1200, .006, .5); },
      squish: (sr, R) => { const o = pad(sr, .2), f = 260 + R() * 60; tone(o, sr, 0, f, f * 2.4, .035, 1); return tone(o, sr, .07, f * 1.3, f * 3.1, .025, .7); } },
    cat: { // 발톱 세 번 긁고, 속살은 냥
      crack: (sr, R) => { const o = pad(sr, .3), g = .06 + R() * .012; for (let i = 0; i < 3; i++) hiss(o, sr, i * g, .062, 1.5 - i * .25, 2000, 4600, R, { sweep: 1.7, in: .012, flat: 1 }); return tone(o, sr, 0, 2100, 1900, .02, .35); },
      tick: (sr, R) => { const o = pad(sr, .08); return hiss(o, sr, 0, .05, 1, 2400, 5600, R, { sweep: 1.5, in: .01, flat: 1 }); },
      snap: (sr, R) => { const o = pad(sr, .2), f = 1500 + R() * 500; tone(o, sr, 0, f, f, .022, 1); tone(o, sr, 0, f * 1.62, f * 1.62, .016, .7); return hiss(o, sr, 0, .01, .8, 2000, 7000, R); },
      land: (sr, R) => { const o = pad(sr, .16), f = 1100 + R() * 400; tone(o, sr, 0, f, f, .016, 1); return tone(o, sr, .04, f * 1.2, f * 1.2, .01, .4); },
      squish: (sr, R) => { const o = pad(sr, .34), b = 560 + R() * 90; tone(o, sr, 0, b, b, .1, 1, { len: .33, saw: .25, path: u => b * (1 + .55 * sin(PI * pow(u, .7)) - .12 * u), vib: .012, vr: 14, round: .7 }); return mouth(o, sr, [[700, 1500, 5, 1.6], [2300, 3100, 7, 1], [4200, 4600, 8, .4]]); } },
    puffer: { // 고무 풍선이 뽀드득, 뽁
      crack: (sr, R) => { const o = pad(sr, .24), b = 620 + R() * 160; tone(o, sr, 0, b, b, .1, .75, { len: .13, saw: .6, path: u => b * (1 + 1.1 * u + .16 * sin(u * 40)), round: .4 }); tone(o, sr, .125, 1500, 260, .016, 1.6); return hiss(o, sr, .125, .02, .8, 800, 4000, R); },
      tick: (sr, R) => { const o = pad(sr, .08), b = 900 + R() * 500; return tone(o, sr, 0, b, b, .05, 1, { len: .06, saw: .6, path: u => b * (1 + .5 * u), round: .4 }); },
      snap: (sr, R) => { const o = pad(sr, .12), b = 1150 + R() * 700; tone(o, sr, 0, b, b * .2, .014, 1.3); return hiss(o, sr, 0, .012, .7, 900, 5000, R); },
      land: (sr, R) => { const o = pad(sr, .14); return tone(o, sr, 0, 210 + R() * 40, 400, .025, 1); },
      squish: (sr, R) => { const o = pad(sr, .36), b = 330 + R() * 60; hiss(o, sr, 0, .33, 1.1, 900, 3600, R, { flat: 1, sweep: .4 }); return tone(o, sr, 0, b, b, .1, .8, { len: .3, saw: .8, path: u => b * (1 - .45 * u), am: .75, ar: 34, round: .5 }); } },
    clock: { // 얇은 쇠가 땡그랑, 속은 따르릉
      crack: (sr, R) => { const o = pad(sr, .75), f = 560 + R() * 180; metal(o, sr, 0, f, .16, .9, R); metal(o, sr, .055, f * 1.5, .09, .45, R); return hiss(o, sr, 0, .01, 1, 1800, 8000, R); },
      tick: (sr, R) => { const o = pad(sr, .12); tone(o, sr, 0, 2500 + R() * 700, 2400, .014, 1); return tone(o, sr, 0, 5200, 5200, .006, .6); },
      snap: (sr, R) => { const o = pad(sr, .5); metal(o, sr, 0, 980 + R() * 420, .11, .9, R); return hiss(o, sr, 0, .008, .7, 2500, 9000, R); },
      land: (sr, R) => { const o = pad(sr, .4), f = 760 + R() * 300; [0, .07, .12, .155].forEach((t, i) => metal(o, sr, t, f * (1 + i * .03), .035, .9 * pow(.6, i), R)); return o; },
      squish: (sr, R) => { const o = pad(sr, .42), f = 1720 + R() * 160; for (const [r, g] of [[1, 1], [1.34, .8], [2.71, .4]]) tone(o, sr, 0, f * r, f * r, .1, g * .7, { len: .4, am: .92, ar: 23, round: .35 }); return o; } },
    gift: { // 종이 상자 툭, 속은 뾱
      crack: (sr, R) => { const o = pad(sr, .3); tone(o, sr, 0, 170 + R() * 30, 85, .05, 1.2); hiss(o, sr, 0, .03, 1.3, 250, 1600, R); for (let i = 0; i < 9; i++) hiss(o, sr, .02 + R() * .2, .008 + R() * .014, .35 + R() * .7, 1500 + R() * 1500, 5200, R); return o; },
      tick: (sr, R) => { const o = pad(sr, .1); for (let i = 0; i < 4; i++) hiss(o, sr, R() * .06, .006 + R() * .01, .5 + R() * .5, 2200, 6500, R); return o; },
      snap: (sr, R) => { const o = pad(sr, .2); tone(o, sr, 0, 240 + R() * 60, 130, .03, 1); hiss(o, sr, 0, .02, 1, 400, 2600, R); for (let i = 0; i < 4; i++) hiss(o, sr, .02 + R() * .08, .01, .5, 1800, 5200, R); return o; },
      land: (sr, R) => { const o = pad(sr, .16); tone(o, sr, 0, 200 + R() * 50, 120, .028, 1); return hiss(o, sr, 0, .014, .8, 500, 2500, R); },
      squish: (sr, R) => { const o = pad(sr, .26), b = 980 + R() * 140; for (const [t, g] of [[0, 1], [.13, .7]]) tone(o, sr, t, b, b, .1, g, { len: .11, saw: .5, path: u => b * (1 + .75 * sin(PI * u)), round: .4 }); return mouth(o, sr, [[1300, 2100, 3, 1.5], [3300, 4000, 5, .6]]); } }
  };
  HAND.bulb = { squish: (sr, R) => { const o = pad(sr, .3); for (const [f, g] of [[120, .5], [240, .6], [360, .35], [600, .25]]) tone(o, sr, 0, f, f, .1, g, { len: .28, round: .6 }); return tone(o, sr, .02, 760 + R() * 120, 1900, .05, .55); } }; // 지잉 하고 불 켜지는 소리
  HAND.sheep = { squish: (sr, R) => { const o = pad(sr, .46), b = 300 + R() * 40; tone(o, sr, 0, b, b, .1, 1, { len: .45, saw: .15, path: u => b * (1 + .16 * sin(PI * u) - .14 * u), am: .7, ar: 11, vib: .03, vr: 11, round: .4 }); return mouth(o, sr, [[640, 900, 5, 1.6], [1650, 1900, 7, 1], [2700, 2700, 8, .5]]); } }; // 매에
  const BRUSH = { pad, tone, hiss, mouth, metal, wood, PENTA }; // 새 볼 묶음이 소리를 짤 때 쓰는 붓
  for (const b of BALLS) if (b.voice) HAND[b.id] = b.voice(BRUSH);
  const SYS = { // 판을 알리는 소리
    goal: (sr, R) => { const o = pad(sr, .9); [659.26, 880, 1318.5].forEach((f, i) => { tone(o, sr, i * .07, f, f, .16, .7); tone(o, sr, i * .07, f * 2, f * 2, .09, .3); }); return o; }, // 띠로링: 성공
    great: (sr, R) => { const o = pad(sr, 1.1); [880, 1108.7, 1318.5, 1760].forEach((f, i) => { tone(o, sr, i * .055, f, f, .2, .6); tone(o, sr, i * .055, f * 3, f * 3, .06, .2); }); return o; },
    over: (sr, R) => { const o = pad(sr, 2.4); for (const [r, g, d] of [[1, 1, .75], [1.48, .6, .5], [2.03, .5, .4], [2.71, .35, .28], [3.6, .2, .16]]) tone(o, sr, 0, 98 * r * 1.03, 98 * r, d, g, { vib: .004, vr: 4.5 }); hiss(o, sr, 0, .5, .7, 200, 2600, R, { in: .004 }); return o; }, // 징
    spin: (sr, R) => { const o = pad(sr, .06); tone(o, sr, 0, 1400, 900, .008, 1); return hiss(o, sr, 0, .006, .6, 1500, 6000, R); },
    land2: (sr, R) => { const o = pad(sr, .5); tone(o, sr, 0, 150, 52, .09, 1.2); hiss(o, sr, 0, .09, .8, 200, 2200, R); return o; }, // 새 볼이 쿵
    tada: (sr, R) => { const o = pad(sr, 1.8); const hit = (t, fs, d) => fs.forEach(f => { tone(o, sr, t, f, f, d, .32, { saw: .3, in: .008 }); tone(o, sr, t, f * 2, f * 2, d * .6, .18); }); hit(0, [440, 554.37, 659.26], .05); hit(.11, [440, 554.37, 659.26], .05); hit(.22, [554.37, 659.26, 880, 1108.7], .34); for (let i = 0; i < 10; i++) tone(o, sr, .3 + i * .05, 1760 * pow(2, (i * 5 % 12) / 12), 1760 * pow(2, (i * 5 % 12) / 12), .09, .12); return o; }, // 빰빰 빠암
    word: (sr, R) => { const o = pad(sr, 1.2); [440, 659.26, 880, 1108.7].forEach((f, i) => tone(o, sr, i * .03, f, f, .3, .4)); hiss(o, sr, 0, .5, .35, 5000, 12000, R, { in: .05 }); return o; }, // 점괘가 펼쳐짐
    note: (sr, R) => { const o = pad(sr, .3); tone(o, sr, 0, 880, 880, .06, .8); tone(o, sr, 0, 1760, 1760, .03, .4); return tone(o, sr, 0, 2640, 2640, .012, .25); }, // 콤보가 쌓이는 음
    weak: (sr, R) => { const o = pad(sr, .5); tone(o, sr, 0, 190, 58, .07, 1.3); hiss(o, sr, 0, .07, 1.2, 500, 5200, R); metal(o, sr, .004, 1180 + R() * 80, .09, .4, R); return tone(o, sr, .03, 1320, 2640, .05, .35); }, // 약점을 맞힘
    ready: (sr, R) => { const o = pad(sr, .7); [659.26, 880, 1108.7, 1318.5].forEach((f, i) => tone(o, sr, i * .05, f, f, .1, .5, { saw: .3 })); return hiss(o, sr, 0, .4, .4, 3000, 11000, R, { sweep: 1.8, in: .2 }); }, // 필살기가 찼다
    power: (sr, R) => { const o = pad(sr, 1.5); hiss(o, sr, 0, .27, 1.1, 300, 2600, R, { sweep: 6, in: .2, flat: 1 }); tone(o, sr, 0, 110, 620, .2, .6, { len: .26, saw: .4, round: .3 }); tone(o, sr, .27, 170, 34, .22, 1.7); tone(o, sr, .27, 90, 40, .3, .8); hiss(o, sr, .27, .5, 1.6, 120, 3800, R, { in: .001 }); hiss(o, sr, .27, .06, 1.2, 2500, 10000, R); return o; }, // 숨을 고르고 쾅
    ko: (sr, R) => { const o = pad(sr, 2.2); tone(o, sr, 0, 150, 30, .32, 1.8); hiss(o, sr, 0, .8, 1.5, 100, 3200, R, { in: .001 }); [[0, 440], [.13, 554.37], [.26, 659.26], [.39, 880]].forEach(([t, f]) => { for (const k of [1, 1.26, 1.5]) tone(o, sr, .12 + t, f * k, f * k, t > .3 ? .5 : .07, .24, { saw: .3, in: .006 }); }); hiss(o, sr, .5, 1.2, .5, 700, 5200, R, { in: .25, flat: 1 }); return o; }, // 산산조각과 환호
    hey: (sr, R) => { const o = pad(sr, .42); for (const [f, t] of [[175, 0], [220, .012], [262, .02], [330, .008]]) tone(o, sr, t, f, f, .1, .4, { len: .3, saw: .2, path: u => f * (1 + .18 * sin(PI * min(1, u * 1.3))), vib: .01, round: .45 }); return hiss(mouth(o, sr, [[620, 480, 4, 1.4], [1700, 2100, 6, 1.1], [2600, 2900, 7, .5]]), sr, 0, .05, .1, 2000, 7000, R); }, // 헤이!
    go: (sr, R) => { const o = pad(sr, .9); for (const t of [0, .09, .18]) { tone(o, sr, t, 160, 70, .05, .9); hiss(o, sr, t, .03, .6, 200, 2400, R); } tone(o, sr, .3, 130, 44, .16, 1.5); hiss(o, sr, .3, .16, 1.1, 300, 5000, R); return metal(o, sr, .3, 420, .2, .4, R); }, // 둥둥둥 쿵: 시작
    beat: (sr, R) => { const o = pad(sr, .5); tone(o, sr, 0, 74, 42, .075, 1.3); hiss(o, sr, 0, .03, .25, 90, 900, R); tone(o, sr, .15, 66, 40, .08, .8); return o; }, // 두근
    rise: (sr, R) => { const o = pad(sr, .8); hiss(o, sr, 0, .78, .7, 260, 1500, R, { sweep: 9, in: .6, flat: 1 }); for (const [k, g] of [[1, .34], [1.5, .22], [2, .16]]) tone(o, sr, 0, 196 * k, 784 * k, 9, g, { len: .78, saw: .35, vib: .012, vr: 11 }); for (let i = 0; i < 14; i++) { const u = i / 14, t = .74 * (1 - (1 - u) * (1 - u)); tone(o, sr, t, 170, 80, .022, .5 + .5 * u); } return o; }, // 점괘가 터지기 직전까지 치솟는다
    boom: (sr, R) => { const o = pad(sr, 2.1); tone(o, sr, 0, 150, 34, .24, 1.7); hiss(o, sr, 0, .5, 1.1, 140, 4200, R, { in: .001 }); [440, 659.26, 880, 1108.7, 1318.5].forEach((f, i) => { tone(o, sr, .01 + i * .02, f, f, .5, .3, { saw: .12 }); tone(o, sr, .01 + i * .02, f * 2, f * 2, .28, .12); }); for (let i = 0; i < 9; i++) tone(o, sr, .16 + i * .06, 1760 * pow(2, (i * 7 % 12) / 12), 1760 * pow(2, (i * 7 % 12) / 12), .09, .1); return o; }, // 점괘가 터지는 순간
    stamp: (sr, R) => { const o = pad(sr, .5); tone(o, sr, 0, 210, 58, .055, 1.4); hiss(o, sr, 0, .045, 1.2, 300, 3400, R); return hiss(o, sr, .03, .16, .3, 700, 2600, R); }, // 도장 쾅
    brush: (sr, R) => { const o = pad(sr, .34); return hiss(o, sr, 0, .3, .7, 900, 3300, R, { sweep: 1.7, in: .06 }); }, // 붓이 종이를 스침
    mumble: (sr, R) => { const o = pad(sr, .36), f = 150 + R() * 40; tone(o, sr, 0, f, f * .9, .2, .8, { len: .28, saw: .5, vib: .02, vr: 7 }); tone(o, sr, 0, f * 1.5, f * 1.45, .2, .4, { len: .28, saw: .5 }); return mouth(o, sr, [[320 + R() * 160, 560, 5, 1.5], [900 + R() * 500, 1300, 6, 1]]); }, // 중얼
    glint: (sr, R) => { const o = pad(sr, .5); [1318.5, 1760, 2637].forEach((f, i) => tone(o, sr, i * .035, f, f, .12, .5)); return o; }, // 반짝 짚음
    down: (sr, R) => { const o = pad(sr, .8); tone(o, sr, 0, 392, 196, .3, .7, { len: .55, vib: .01 }); return hiss(o, sr, .1, .5, .2, 200, 900, R, { in: .1 }); }, // 스르르 가라앉음
    tap: (sr, R) => { const o = pad(sr, .08); tone(o, sr, 0, 620, 880, .012, 1); return o; }
  };
  const SYSPEAK = { goal: .5, great: .55, over: .75, spin: .4, land2: .85, tada: .6, word: .45, note: .3, weak: .8, ready: .5, power: .95, ko: .95, hey: .5, go: .8, tap: .3, beat: .8, rise: .62, boom: .95, stamp: .85, brush: .3, mumble: .42, glint: .36, down: .4 };

  function make(ball, type, sr = 44100, R = random, i = 0) {
    let o; const hand = ball === 'sys' ? SYS[type] : HAND[ball] && HAND[ball][type], peak = ball === 'sys' ? SYSPEAK[type] : PEAK[type] * (type === 'squish' && (ball === 'cat' || ball === 'sheep') ? .8 : 1);
    if (hand) { o = hand(sr, R, i); for (let k = 0; k < o.length; k++) o[k] = tanh(o[k] * 1.15); }
    else {
      if (type === 'squish') { // 말랑이: 아래로 꺼졌다 올라오는 젖은 소리
        const n = sr * .2 | 0; o = new Float32Array(n); let ph = 0, lp = 0, top = WET[ball] * (.85 + R() * .3);
        for (let i = 0; i < n; i++) { const t = i / sr, u = t / .2, f = top * (1 - .62 * sin(min(1, u * 1.5) * PI)) + 60; ph += TAU * f / sr; lp += (R() * 2 - 1 - lp) * .12; o[i] = (sin(ph) * .7 + lp * 1.1 * exp(-u * 5)) * sin(PI * pow(u, .45)) * exp(-u * 2.6); }
      } else {
        const v = VOICE[ball][type], n = (v.span + .12 + (ball === 'bulb' ? .3 : 0)) * sr | 0, k = v.n[0] + R() * (v.n[1] - v.n[0]) | 0; o = new Float32Array(n);
        for (let g = 0; g < k; g++) {
          const at = (g ? pow(R(), 1.5) * v.span : 0) * sr | 0, a = g ? .15 + pow(R(), 2.2) * .85 : 1, f = v.f[0] * pow(v.f[1] / v.f[0], R()), d = v.ring[0] + R() * (v.ring[1] - v.ring[0]), f2 = f * (1.4 + R() * .9), p = R() * 6; let hp = 0;
          for (let i = 0, m = min(n - at, d * 5.5 * sr + 90 | 0); i < m; i++) { const t = i / sr, e = exp(-t / d), w = R() * 2 - 1, nz = w - hp; hp += (w - hp) * .45; o[at + i] += a * (e * (sin(TAU * f * t + p) * .6 + sin(TAU * f2 * t) * .35) + nz * v.noise * exp(-t / (d * .35 + .0007))); }
        }
        if (v.body) for (let i = 0; i < n; i++) { const t = i / sr; o[i] += sin(TAU * v.body * t * (1 - t * 1.6)) * exp(-t / .028) * 1.1; }
      }
      const L = LOW[ball], K = type === 'squish' ? 1 : DRIVE[ball]; let lo = 0; for (let i = 0; i < o.length; i++) { lo += (o[i] - lo) * L; o[i] = tanh(lo * K); }
    }
    let pk = 0; for (const x of o) pk = max(pk, abs(x)); const e = sr * .004 | 0; for (let i = 0; i < o.length; i++) { o[i] *= peak / (pk || 1); if (i > o.length - e) o[i] *= (o.length - i) / e; } return o;
  }

  class Sound {
    constructor() { this.on = true; this.bank = {}; this.raw = {}; this.busy = 0; this.wait = []; this.last = {}; this.played = 0; this.onHit = null; }
    wake() { // 손가락이 닿고 떨어질 때마다 부른다(아이폰은 떨어질 때 풀린다)
      try {
        if (!this.ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; this.ac = new A({ latencyHint: 'interactive' }); const c = this.ac.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 5; c.attack.value = .002; c.release.value = .08; this.end = c; this.out = this.ac.createGain(); this.out.gain.value = 1.15; this.out.connect(c); c.connect(this.ac.destination); if (this.onReady) this.onReady(this.ac, c); }
        if (this.ac.state !== 'running') this.ac.resume().then(() => { const t = performance.now(); this.wait.splice(0).forEach(w => { if (t - w.t < 260) this.play(...w.a); }); if (this.onRun) this.onRun(); }).catch(() => {});
      } catch (e) { this.dead = true; }
    }
    warm(ball) { // 화면이 멈칫하지 않게 소리를 조금씩 미리 만든다. 다 만들기 전에 눌러도 만든 것부터 쓴다
      if (this.raw[ball]) return; const got = this.raw[ball] = {}, job = ball === 'sys' ? Object.keys(SYS).map(t => [t, 0]) : TYPES.flatMap(([t, n]) => Array.from({ length: n }, (_, i) => [t, i])).sort((a, b) => a[1] - b[1]);
      const go = () => { const j = job.shift(); if (!j) return; (got[j[0]] = got[j[0]] || []).push(make(ball, j[0], 44100, random, j[1])); setTimeout(go, 12); }; go();
    }
    set(ball, type) {
      const raw = this.raw[ball] || (this.raw[ball] = {}), list = raw[type] || (raw[type] = []), out = this.bank[ball + type] || (this.bank[ball + type] = []); if (!list.length) list.push(make(ball, type));
      while (out.length < list.length) { const d = list[out.length], q = this.ac.createBuffer(1, d.length, 44100); q.getChannelData(0).set(d); out.push(q); } return out;
    }
    play(ball, type, power = 1, x = 0, rate = 1) {
      if (!this.on || !this.ac) return; if (this.ac.state !== 'running') { if (this.wait.length < 3) this.wait.push({ t: performance.now(), a: [ball, type, power, x] }); return; }
      const sys = ball === 'sys', t = this.ac.currentTime, gap = { crack: .02, tick: .028, snap: .022, land: .03, squish: .05 }[type] || .01; if (!sys && this.busy > 22 || t - (this.last[type] || -1) < gap) return; this.last[type] = t;
      const set = this.set(ball, type), s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = set[random() * set.length | 0]; s.playbackRate.value = sys ? rate : ball === 'pineapple' && type !== 'land' ? 1 : (ball === 'clock' || ball === 'cat' ? .93 + random() * .16 : .86 + random() * .3) + (type === 'land' ? .2 * (1 - power) : 0); g.gain.value = sys ? power : .25 + .75 * power; s.connect(g);
      if (this.ac.createStereoPanner) { const p = this.ac.createStereoPanner(); p.pan.value = max(-.6, min(.6, x * .5)); g.connect(p); p.connect(this.out); } else g.connect(this.out);
      this.busy++; this.played++; s.onended = () => { this.busy--; }; s.start(); if (this.onHit && !sys && (type === 'crack' || type === 'snap' || type === 'squish')) this.onHit(type === 'crack' ? 1 : .55 * power);
    }
  }
  return { Sound, make, VOICE, HAND, SYS, TYPES, BRUSH };
});
