/* 포춘 왁뿌: 오늘의 운세. 하루에 한 볼을 부수고 그날의 점괘를 받는다. 모두 이 기기에만 적고 밖으로 보내지 않는다. 알림도, 놓쳤다고 잃는 것도 없다.
   하루는 이 기기의 시계로 자정에 바뀐다. 승부를 시작한 날이 그 판의 날이다(하다가 자정이 넘어가도 그대로).
   볼 뽑기: 도감에 없는 볼과 숨은 볼까지 모두 넣고 똑같은 몫으로 뽑는다. 다만 최근 열흘에 나온 볼은 빼고, 이미 가진 볼이 이틀 이어졌으면 셋째 날은 없는 볼 가운데서 뽑는다.
   그날의 기록(box 'day'): { v, d 날짜, id 볼, had 뽑을 때 가지고 있었는지, seen 뽑는 장면을 봤는지, done { grade, peel, combo, fresh, gift }, pack 부서진 모양, f 점괘, label 고른 운세 }
   이어지는 기록(box 'days'): { v, n 도장 수, list 최근에 나온 볼 [[날짜, 볼]], dry 가진 볼이 이어진 날 수, last 어제 점괘 제목, card 이번 도장판 [[날짜, 볼]] } */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./save.js')); else root.WakDaily = make(root.WakSave); })(this, function (S) {
  'use strict';
  const { ALL } = S, REST = 10, DRY = 2, CARD = 5, two = n => String(n).padStart(2, '0'), keyOf = t => `${t.getFullYear()}-${two(t.getMonth() + 1)}-${two(t.getDate())}`, isDay = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x), pairs = (a, n) => Array.isArray(a) ? a.filter(x => Array.isArray(x) && isDay(x[0]) && ALL.includes(x[1])).slice(-n) : [];
  // 초기화 횟수(epoch)와 수정 순서(rev)가 없던 기록은 0으로 읽는다.
  const same = (a, b) => !!a && !!b && a.d === b.d && a.id === b.id && (a.epoch | 0) === (b.epoch | 0) && (a.rev | 0) === (b.rev | 0) && a.pack?.seed === b.pack?.seed;
  class Daily {
    constructor(save, box = save.box, now = () => new Date()) { this.save = save; this.box = box === save.box ? box : S.buffered(box); this.now = now; }
    json(k) {
      this.save.sync();
      try { const x = JSON.parse(this.box.get(k)); return x && x.v === 1 && (x.epoch | 0) === this.save.epoch ? x : null; } catch (e) { return null; }
    }
    get days() { const x = this.json('days') || {}; return { v: 1, n: Math.max(0, x.n | 0), list: pairs(x.list, REST), dry: Math.max(0, x.dry | 0), last: typeof x.last === 'string' ? x.last : '', card: pairs(x.card, CARD) }; }
    get key() { return keyOf(this.now()); }
    peek() { // 오늘 것이 이미 있으면
      const r = this.json('day');
      if (!r || r.d !== this.key || !ALL.includes(r.id)) return null;
      if (r.done && !Number.isFinite(r.done.peel)) { r.done = null; r.redo = true; }
      if (r.done) {
        r.done.grade = S.Save.grade(r.done.peel);
        r.done.combo = Math.max(0, r.done.combo | 0);
        if (!ALL.includes(r.done.gift)) r.done.gift = null;
      }
      if (!r.done || !Array.isArray(r.f?.lines) || typeof r.f.head !== 'string' || typeof r.f.item !== 'string') delete r.f;
      if (r.f?.more && !Array.isArray(r.f.more.year)) delete r.f.more;
      return r;
    }
    current(r) { const saved = this.peek(); return !!(r?.done && saved?.done && same(r, saved)); }
    get done() { const r = this.peek(); return !!(r && r.done); }
    today(R = Math.random) { // 오늘 처음 열면 볼을 뽑는다. 그 뒤로는 새로고침해도 그대로다
      const old = this.peek(); if (old) return old;
      const D = this.days, d = this.key, drawn = [...D.card, ...D.list].find(x => x[0] === d);
      if (drawn) { // 오늘 기록만 손상돼도 이미 뽑은 볼과 도장을 살린다
        const id = drawn[1], r = { v: 1, d, id, had: this.save.has(id), seen: true, redo: D.card.some(x => x[0] === d) };
        this.put('day', r); return r;
      }
      const has = id => this.save.has(id), rest = new Set(D.list.map(x => x[1])); let pool = ALL.filter(x => !rest.has(x)); const none = ALL.filter(x => !has(x)); if (D.dry >= DRY && none.length) { const far = none.filter(x => !rest.has(x)); pool = far.length ? far : none; }
      const id = pool[Math.min(pool.length - 1, Math.floor(R() * pool.length))], r = { v: 1, d, id, had: has(id), seen: false }; D.list = [...D.list, [r.d, id]].slice(-REST); D.dry = r.had ? D.dry + 1 : 0; this.put('days', D); this.put('day', r); return r;
    }
    put(k, x) {
      x.epoch = this.save.epoch;
      if (k === 'day') x.rev = (x.rev | 0) + 1;
      this.box.set(k, JSON.stringify(x));
    }
    keep(r) { if (!same(r, this.json('day'))) return false; this.put('day', r); return true; }
    finish(r, peel, combo, pack, R = Math.random) { // 부수기가 끝나면 바로 도감에 올리고 도장을 찍는다. 점괘를 못 받아도 그대로 남는다
      const saved = this.json('day'); // 자정을 넘겨도 다음 날의 볼을 뽑기 전이면 시작한 날에 찍는다
      if (!same(r, saved) || (saved.done && !r.redo)) return { stale: true, wins: [], win: null };
      const got = this.save.meet(r.id, peel, combo), D = this.days;
      let gift = null;
      if (!r.redo && !D.card.some(x => x[0] === r.d)) {
        D.n++; D.card = [...(D.card.length >= CARD ? [] : D.card), [r.d, r.id]];
        if (D.card.length >= CARD) gift = this.save.gift(R);
        this.put('days', D);
      }
      r.done = { grade: got.grade, peel, combo: combo | 0, fresh: got.fresh, gift };
      delete r.redo; r.pack = pack; this.put('day', r);
      return { ...got, gift, wins: gift ? [gift] : [], win: gift };
    }
    tell(r, f, label, quiet) { // 점괘를 자정까지 다시 볼 수 있게 남긴다. label은 고른 운세의 번호(all, money …). quiet(직접 적은 주제)면 제목을 내일로 넘기지 않는다
      if (!this.current(r)) return false;
      r.f = f; r.label = label; this.put('day', r);
      if (!quiet) { const D = this.days; D.last = f.head; this.put('days', D); }
      return true;
    }
    reset() { this.box.del('day'); this.box.del('days'); }
  }
  const part = h => h < 5 ? 3 : h < 11 ? 0 : h < 17 ? 1 : h < 21 ? 2 : 3; // 아침, 낮, 저녁, 밤
  const date = d => { const [y, m, n] = d.split('-').map(Number); return { y, m, d: n, w: new Date(y, m - 1, n).getDay() }; };
  function luck(d, born) { // 날짜와 띠, 별자리로 그날의 행운 숫자, 색, 방향을 고른다. 같은 날 같은 띠와 별자리면 늘 같다
    let h = 2166136261; for (const c of d + born.animal + born.star) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const at = n => { h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h ^= h >>> 13; return (h >>> 0) % n; }; return { number: 1 + at(9), color: at(5), way: at(8) }; }
  return { Daily, part, date, luck, keyOf, CARD, REST, DRY };
});
