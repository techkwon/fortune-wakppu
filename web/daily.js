/* 포춘 왁뿌: 오늘의 운세. 하루에 한 볼을 부수고 그날의 점괘를 받는다. 모두 이 기기에만 적고 밖으로 보내지 않는다. 알림도, 놓쳤다고 잃는 것도 없다.
   하루는 이 기기의 시계로 자정에 바뀐다. 승부를 시작한 날이 그 판의 날이다(하다가 자정이 넘어가도 그대로).
   볼 뽑기: 도감에 없는 볼과 숨은 볼까지 모두 넣고 똑같은 몫으로 뽑는다. 다만 최근 열흘에 나온 볼은 빼고, 이미 가진 볼이 이틀 이어졌으면 셋째 날은 없는 볼 가운데서 뽑는다.
   그날의 기록(box 'day'): { v, d 날짜, id 볼, had 뽑을 때 가지고 있었는지, seen 뽑는 장면을 봤는지, done { grade, peel, combo, fresh, gift }, pack 부서진 모양, f 점괘, label 고른 운세 }
   이어지는 기록(box 'days'): { v, n 도장 수, list 최근에 나온 볼 [[날짜, 볼]], dry 가진 볼이 이어진 날 수, last 어제 점괘 제목, card 이번 도장판 [[날짜, 볼]] } */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./save.js')); else root.WakDaily = make(root.WakSave); })(this, function (S) {
  'use strict';
  const { ALL } = S, REST = 10, DRY = 2, CARD = 5, two = n => String(n).padStart(2, '0'), keyOf = t => `${t.getFullYear()}-${two(t.getMonth() + 1)}-${two(t.getDate())}`, isDay = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x), pairs = (a, n) => Array.isArray(a) ? a.filter(x => Array.isArray(x) && isDay(x[0]) && ALL.includes(x[1])).slice(-n) : [];
  class Daily {
    constructor(save, box = S.box, now = () => new Date()) { this.save = save; this.box = box; this.now = now; this.mem = {}; } // mem: 저장이 막힌 브라우저에서도 이 화면이 열려 있는 동안은 그대로
    json(k) { try { const x = JSON.parse(this.box.get(k) || this.mem[k] || 'null'); return x && typeof x === 'object' && x.v === 1 ? x : null; } catch (e) { return null; } }
    get days() { const x = this.json('days') || {}; return { v: 1, n: Math.max(0, x.n | 0), list: pairs(x.list, REST), dry: Math.max(0, x.dry | 0), last: typeof x.last === 'string' ? x.last : '', card: pairs(x.card, CARD) }; }
    get key() { return keyOf(this.now()); }
    peek() { const r = this.json('day'); return r && r.d === this.key && ALL.includes(r.id) ? r : null; } // 오늘 것이 이미 있으면
    get done() { const r = this.peek(); return !!(r && r.done); }
    today(R = Math.random) { // 오늘 처음 열면 볼을 뽑는다. 그 뒤로는 새로고침해도 그대로다
      const old = this.peek(); if (old) return old; const D = this.days, has = id => this.save.has(id), rest = new Set(D.list.map(x => x[1])); let pool = ALL.filter(x => !rest.has(x)); const none = ALL.filter(x => !has(x)); if (D.dry >= DRY && none.length) { const far = none.filter(x => !rest.has(x)); pool = far.length ? far : none; }
      const id = pool[Math.min(pool.length - 1, Math.floor(R() * pool.length))], r = { v: 1, d: this.key, id, had: has(id), seen: false }; D.list = [...D.list, [r.d, id]].slice(-REST); D.dry = r.had ? D.dry + 1 : 0; this.put('days', D); this.keep(r); return r;
    }
    put(k, x) { const t = this.mem[k] = JSON.stringify(x); this.box.set(k, t); }
    keep(r) { this.put('day', r); }
    finish(r, peel, combo, pack, R = Math.random) { // 부수기가 끝나면 바로 도감에 올리고 도장을 찍는다. 점괘를 못 받아도 그대로 남는다
      const got = this.save.meet(r.id, peel, combo), D = this.days; let gift = null; if (!r.redo) { D.n++; D.card = [...(D.card.length >= CARD ? [] : D.card), [r.d, r.id]]; if (D.card.length >= CARD) gift = this.save.gift(R); } r.done = { grade: got.grade, peel, combo: combo | 0, fresh: got.fresh, gift }; r.pack = pack; this.put('days', D); this.keep(r); return { ...got, gift, wins: gift ? [gift] : [], win: gift };
    }
    tell(r, f, label, quiet) { // 점괘를 자정까지 다시 볼 수 있게 남긴다. label은 고른 운세의 번호(all, money …). quiet(직접 적은 주제)면 제목을 내일로 넘기지 않는다
      r.f = f; r.label = label; this.keep(r); if (!quiet) { const D = this.days; D.last = f.head; this.put('days', D); } }
    reset() { this.mem = {}; this.box.del('day'); this.box.del('days'); }
  }
  const part = h => h < 5 ? 3 : h < 11 ? 0 : h < 17 ? 1 : h < 21 ? 2 : 3; // 아침, 낮, 저녁, 밤
  const date = d => { const [y, m, n] = d.split('-').map(Number); return { y, m, d: n, w: new Date(y, m - 1, n).getDay() }; };
  function luck(d, born) { // 날짜와 띠, 별자리로 그날의 행운 숫자, 색, 방향을 고른다. 같은 날 같은 띠와 별자리면 늘 같다
    let h = 2166136261; for (const c of d + born.animal + born.star) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const at = n => { h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h ^= h >>> 13; return (h >>> 0) % n; }; return { number: 1 + at(9), color: at(5), way: at(8) }; }
  return { Daily, part, date, luck, keyOf, CARD, REST, DRY };
});
