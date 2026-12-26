/* 포춘 왁뿌: 왁뿌 풀이법. 잰 모양을 풀이표(lang/의 언어 파일)의 칸에 넣는다. 같은 모양이면 언제나 같은 뜻이 나온다.
   이 게임에서 재미로 정한 규칙이고, 전통이나 과학이 아니다. 화면에도 그렇게 적는다.
   clues(r) → 근거 세 가지 [{ by crack|peel|pieces, key 풀이표의 칸, say 잰 것, mean 짧은 뜻, full 점괘를 쓸 때 보내는 뜻, num, unit 크게 보여 주는 숫자 }]
   shape(r) → { id, name, why, rate, tier 1 흔함 2 드묾 3 아주 드묾 }
   귀한 정도(rate)는 ../tools/shape.js로 볼 77개를 솜씨 네 가지로 1,540판 돌려 센 몫(%)이다. 사람들의 통계가 아니다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./words.js')); else root.WakReading = make(root.WakWords); })(this, function (WORDS) {
  'use strict';
  const { abs, round, floor } = Math, BEND = [1.4, 1.8], COUNT = [105, 185], BIG = .15;
  const pct = r => floor(100 - r.wax.left * 100 + 1e-6), long = r => r.crack.longest, len = r => long(r) ? long(r).length : 0, bend = r => long(r) ? long(r).bend : 9;
  const dir = r => long(r) ? round(long(r).angleDeg / 45) % 8 : -1, around = r => round(len(r) / (r.girth || 6.283) * 100); // 가장 긴 금이 볼 둘레의 몇 %인지
  function place(w) { if (w.left < .03) return 'all'; if (w.left > .5) return 'much'; const D = [['left', w.rightSide - w.leftSide], ['right', w.leftSide - w.rightSide], ['top', w.bottom - w.top], ['bottom', w.top - w.bottom], ['front', w.back - w.front], ['back', w.front - w.back]].sort((a, b) => b[1] - a[1]); return D[0][1] > .12 ? D[0][0] : 'even'; }
  const curve = r => bend(r) < BEND[0] ? 0 : bend(r) < BEND[1] ? 1 : 2, bits = r => r.pieces.largestFallen > BIG ? 'big' : r.pieces.total < COUNT[0] ? 'few' : r.pieces.total < COUNT[1] ? 'mid' : 'many';
  function clues(r) {
    const T = WORDS.t, o = [], n = r.pieces.total, p = place(r.wax), k = bits(r);
    if (long(r)) { const w = T.way[dir(r)], b = T.bend[curve(r)]; o.push({ by: 'crack', key: dir(r), curve: curve(r), say: T.crackSay(w[0], b[0]), mean: w[1], full: b[1] + (T.join || ' ') + w[2], num: around(r), sign: '%', unit: T.unit.crack }); }
    o.push({ by: 'peel', key: p, say: T.place[p][0], mean: T.place[p][1], full: T.place[p][2], num: pct(r), sign: '%', unit: T.unit.peel });
    o.push({ by: 'pieces', key: k, say: T.piecesSay(T.count[k][0], n), mean: T.count[k][1], full: T.count[k][2], num: n, sign: '', unit: T.unit.pieces }); return o;
  }
  const SHAPE = [ // [번호, 조건, 붙은 몫(%)]. 맞는 판이 드문 것부터 늘어놓고, 처음 맞는 이름을 붙인다
    ['bare', r => r.wax.left < .03, 4.8], ['bamboo', r => len(r) > 2 && bend(r) < 1.4, 2.1], ['dragon', r => len(r) > 2 && dir(r) === 2, 3.7], ['door', r => r.pieces.largestFallen > .2, 5.3], ['sprout', r => long(r) && len(r) < 1.15, 5.6], ['isles', r => r.pieces.stuck > 60, 4.2], ['back', r => r.wax.front - r.wax.back > .12, 9.3], ['bolt', r => len(r) > 3 && bend(r) > 1.8, 7.8],
    ['lid', r => r.wax.bottom - r.wax.top > .22, 7.9], ['river', r => len(r) > 2.4 && bend(r) < 1.8, 7], ['snow', r => r.pieces.total > 185 && r.pieces.tiny / r.pieces.total > .66, 7.7], ['armor', r => r.wax.left > .6, 1.9], ['hat', r => r.wax.top - r.wax.bottom > .22, 6], ['half', r => abs(r.wax.leftSide - r.wax.rightSide) > .3, 4.1], ['patch', () => true, 22.5]];
  const tier = q => q < 4 ? 3 : q < 6.5 ? 2 : 1;
  function shape(r) { const T = WORDS.t, h = SHAPE.find(s => s[1](r)), [name, why] = T.shape[h[0]], side = h[0] === 'half' ? T.sides[r.wax.leftSide < r.wax.rightSide ? 0 : 1] : h[0] === 'bolt' ? T.way[dir(r)][0] : ''; return { id: h[0], name: side ? T.sided(side, name) : name, short: name, why, rate: h[2], tier: tier(h[2]) }; }
  const note = r => ({ pieces: r.pieces.total, peel: pct(r), around: around(r) });
  function versus(r, old) { // 이 기기에 남은 바로 앞 판과 견준다. 기록이 없으면 말하지 않는다
    if (!old || !(old.pieces > 0)) return ''; const V = WORDS.t.vs, m = note(r), n = m.pieces - old.pieces, p = m.peel - old.peel, a = m.around - old.around, o = [[abs(n) / 60, n > 0 ? V.more(n) : V.less(-n)], [abs(p) / 15, p > 0 ? V.up(p) : V.down(-p)], [abs(a) / 12, a > 0 ? V.longer : V.shorter]].sort((x, y) => y[0] - x[0])[0]; return o[0] > .3 ? o[1] : '';
  }
  return { clues, shape, way: r => long(r) ? WORDS.t.way[dir(r)][0] : '', place, pct, around, dir, curve, bits, versus, note, tier, SHAPE };
});
