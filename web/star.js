/* 포춘 왁뿌: 2027년 붉은 양의 해의 주인공, 적양. 처음 온 손님도, 예전부터 하던 손님도 모두 가진 볼이다.
   겉은 자고 있는 빨간 양(왁스), 속은 딸기우유색 털에 크림색 얼굴의 양. 동그란 뿔과 목의 금방울은 끝까지 붙어 있다 */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make; else root.WakBalls.push(...make(root.WakBalls.tool)); })(this, function (T) {
  'use strict';
  const { sin, cos, abs, exp, pow, sqrt, PI } = Math;
  const { TAU, softMax, nrm, angle, fib, egg, flat, lin, Kit, S } = T;
  const side = (d, f) => f([abs(d[0]), d[1], d[2]]), C = h => 'vec3(' + lin(h).map(x => x.toFixed(4)).join() + ')';

  /* ---------- 앉아 있는 아기 양: 큰 머리, 뭉게뭉게 털, 매끈한 얼굴, 짧은 발 ---------- */
  const WOOL = fib(54), FACE = nrm([0, .3, 1]);
  const puffs = d => { let f = 0; for (const p of WOOL) { const a = angle(d, p) / .335; if (a < 1) f = softMax(f, sqrt(1 - a * a), .07); } return f; };
  const sheep = (d, k = 0) => { // k: 안쪽 말랑이는 발을 조금 줄인다
    let r = softMax(egg(d, [0, -.42, -.02], [.7, .54, .64]), egg(d, [0, .27, -.02], [.8, .62, .66]), .16) + .24 * puffs(d);
    r = softMax(r, softMax(egg(d, [0, .8, .36], [.27, .2, .27]), side(d, e => egg(e, [.26, .72, .38], [.2, .17, .24])), .04), .05); // 이마에 얹힌 털 뭉치
    const near = angle(d, FACE); r *= 1 - .13 * exp(-pow(near / .5, 6)); r = softMax(r, egg(d, [0, .24, .36], [.56, .44, .6]), .05); // 털 속에서 쏙 나온 얼굴
    r = softMax(r, side(d, e => egg(e, [.36, -.86, .5], [.23 - k, .2 - k, .34 - k])), .05); // 발
    r = softMax(r, side(d, e => egg(e, [.33, -.42, .7], [.16 - k, .15 - k, .3 - k])), .05); // 가슴에 모은 손
    return flat(r, d, .98, .1);
  };
  const dress = () => { // 뿔, 귀, 리본과 금방울
    const k = new Kit(), gold = '#ffc22e'; for (const s of [-1, 1]) {
      k.tube(t => { const a = -.7 + t * 5.5, r = .27 * (1 - t * .52); return [s * (.84 + r * sin(a) * .95 + .1 * t), .5 + r * cos(a), .34 + .2 * t]; }, t => .135 * pow(1 - t * .84, .8), 28, gold, 10); k.ball([s * .665, .705, .335], .137, gold, 9);
      k.tube(t => [s * (.6 + .5 * t), .2 - .12 * t - .08 * t * t, .56 - .06 * t], t => .03 + .11 * sin(PI * pow(t * .95 + .03, .75)), 11, '#ffd9c2', 9); }
    for (const s of [-1, 1]) { k.tube(t => { const a = t * TAU; return [s * (.03 + .13 * (1 - cos(a))), -.25 + .1 * sin(a) + .035 * (1 - cos(a)), .98 - .05 * (1 - cos(a))]; }, t => .026 + .034 * sin(PI * t), 18, '#fff1d6', 8); } k.ball([0, -.25, 1.0], [.062, .058, .06], '#ffe0b0', 8); // 턱 밑의 작은 리본
    k.ball([0, -.45, .97], [.165, .16, .16], gold, 13); k.tube(t => [.162 * sin(t * TAU), -.46, .97 + .162 * cos(t * TAU)], .021, 22, '#e59a12', 6); k.ball([0, -.55, 1.1], [.034, .034, .02], '#6b3a08', 7); k.tube(t => [0, -.555 - .045 * t, 1.095 - .03 * t], .012, 3, '#6b3a08', 6); return k.o;
  };

  const skin = 'float f = length((r.xy - vec2(0., .24)) / vec2(.515, .405)); float in_ = step(.4, r.z) * (1. - smoothstep(1. - px * 2., 1. + px * 2., f));', hoof = 'float foot = 1. - smoothstep(.0, px * 2., length((vec3(abs(r.x), r.yz) - vec3(.36, -.9, .72)) / vec3(.24, .2, .3)) - 1.); foot = max(foot, 1. - smoothstep(.0, px * 2., length((vec3(abs(r.x), r.yz) - vec3(.31, -.44, .96)) / vec3(.17, .16, .15)) - 1.));';
  return [
    { id: 'sheep', big: ['2027', '적양'], name: '적양', group: '주인공', feel: '포슬포슬 뭉게뭉게', word: ['포스슬!', '뭉게!'], rare: 3, lead: 1, radius: d => sheep(d), inner: d => sheep(d, .03), soften: 0, fit: 1.24, mid: .02, turn: .6, foot: .74,
      cells: 520, stretch: [1, 1, 1], seg: 2, jag: .4, thick: .095, crumb: 2.4, crumbSize: .034, pop: .8, wobble: 1, squish: 1.15, charm: dress, asleep: 1,
      crack: { runs: [4, 7], reach: [.45, 1.3], crush: .24, shatter: .7, speed: 6.5, inertia: .9, wander: 1.2, vertical: 0, memory: .4, branch: .32, pass: .35, width: .01, curl: .8 },
      loosen: { reach: .62, area: .24, share: .24, need: .28 }, fx: { shape: 'puff', c: ['#ffffff', '#ffc9c2', '#ffd45a'], size: 1.8, g: .15 },
      look: { wax: '#e3262a', wax2: '#ffe6cf', cut: '#ffd9d0', jelly: '#ff6f69', glow: '#ff9480', rough: .42, metal: 0, bump: .03, freq: 11 }, face: [0, .25, .4],
      paint: `${skin} ${hoof} base = mix(base, uWax2, in_); rough = mix(rough, .3, in_); base = mix(base, ${C('#ff9a8e')}, in_ * .6 * (1. - smoothstep(.03, .13, length((vec2(abs(r.x), r.y) - vec2(.36, .19)) * vec2(1., 1.25))))); base = mix(base, ${C('#7a2a22')}, foot);
        vec3 ik = ${C('#4a120c')}; base = mix(base, ik, nap(r, uFace, px)); vec2 q = vec2(abs(r.x) - .046, r.y - .17); base = mix(base, ik, in_ * (1. - smoothstep(-px, px, max(abs(length(q) - .046) - .011, q.y)))); base = mix(base, ${C('#ff7f7a')}, in_ * (1. - smoothstep(-px, px, length((r.xy - vec2(0., .205)) / vec2(.042, .028)) * .03 - .03)));`,
      flesh: `${skin} ${hoof} b = mix(b, ${C('#fff0de')}, in_); g = mix(g, ${C('#ffcfa8')}, in_); b = mix(b, ${C('#e8736c')}, foot); vec2 p = (r.xy - uFace.xy) / uFace.z; b = mix(b, ${C('#ff8f8a')}, in_ * (1. - smoothstep(-px, px, (length((p - vec2(0., .03)) / vec2(.1, .065)) - 1.) * .03)));`,
      scenes: [S('#f6c93a', '#e5ab0c', '#4a2f00', '#7c1210', '#fff0cd', -.7, 'cloud'), S('#0f8f79', '#086c5a', '#ffffff', '#043d32', '#d2f4ec', .7, 'rays'), S('#f3e9d6', '#dcc9a5', '#5a1410', '#8c1a16', '#ffefdc', -.4, 'coins')],
      special: { name: '구름 소나기', kind: 'rain' }, finish: '복슬복슬!' }
  ];
});
