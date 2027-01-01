/* 포춘 왁뿌: 모은 볼. 이 기기의 브라우저에만 적는다(밖으로 보내지 않는다). 돈이 드는 뽑기는 없다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./balls.js')); else root.WakSave = make(root.WakBalls); })(this, function (BALLS) {
  'use strict';
  const GOAL = .5, GREAT = .75, FULL = .9; // 벗겨진 왁스의 몫: 성공, 대성공, 완파
  const FIRST = BALLS.filter(b => !b.rare || b.lead).map(b => b.id), ALL = BALLS.map(b => b.id);
  const ODDS = { good: [0, 6, 3, 1], great: [0, 3, 4, 3] }; // 귀한 정도마다 뽑힐 무게. 대성공이면 귀한 볼이 더 잘 나온다
  // 저장이 막혀도 이 탭에서는 새 값을 쓴다. 다른 탭에서 바꾼 값(특히 초기화)은 가리지 않는다.
  function buffered(store) {
    const cache = new Map();
    function read(k) { try { return store.get(k) ?? null; } catch (e) { return cache.get(k)?.stored ?? null; } }
    function get(k) {
      const stored = read(k), p = cache.get(k);
      if (p && p.stored === stored) return p.value;
      cache.set(k, { stored, value: stored });
      return stored;
    }
    function write(k, value) {
      try { if (value === null) store.del(k); else store.set(k, value); } catch (e) {}
      cache.set(k, { stored: read(k), value });
    }
    return { get, set: (k, v) => write(k, String(v)), del: k => write(k, null),
      get temporary() { for (const x of cache.values()) if (x.stored !== x.value) return true; return false; } };
  }
  const box = buffered({ get: k => localStorage.getItem('wakppu-' + k), set: (k, v) => localStorage.setItem('wakppu-' + k, v), del: k => localStorage.removeItem('wakppu-' + k) });
  const clean = s => { s = s && typeof s === 'object' ? s : {}; const own = Array.isArray(s.own) ? s.own.filter(x => ALL.includes(x)) : []; return { v: 1, own: ALL.filter(x => FIRST.includes(x) || own.includes(x)), stars: Object.fromEntries(ALL.map(x => [x, Math.max(0, Math.min(3, (s.stars && s.stars[x]) | 0))])), unseen: Array.isArray(s.unseen) ? s.unseen.filter(x => own.includes(x)) : [], heads: Array.isArray(s.heads) ? s.heads.filter(x => typeof x === 'string').slice(-8) : [], runs: s.runs | 0, combo: Object.fromEntries(ALL.map(x => [x, Math.max(0, (s.combo && s.combo[x]) | 0)])) }; }; // 예전 판에 적힌 것도 그대로 읽는다. 없던 칸은 빈 값으로 채운다
  class Save {
    // sync()와 reset()에서 clean()한 기록 전체를 한꺼번에 읽는다.
    /** @type {Record<string, number>} */ stars;
    /** @type {Record<string, number>} */ combo;
    /** @type {number} */ runs;
    /** @param {Pick<typeof box, 'get' | 'set' | 'del'>} [store] */
    constructor(store = box) { this.box = store === box ? box : buffered(store); this.sync(); }
    sync() { // 다른 탭에서 얻은 볼과 별을 먼저 읽고 이번 판의 기록만 더한다
      const text = this.box.get('save');
      if (text === this.text) return false;
      let s = null; try { s = JSON.parse(text); } catch (e) {}
      const epoch = s?.epoch | 0;
      if (this.epoch !== epoch) this.loose = [];
      this.text = text; this.epoch = epoch;
      Object.assign(this, clean(s));
      return true;
    }
    write() {
      if (this.sync()) return; // 오래 열어 둔 화면의 사본으로 새 도감을 덮지 않는다
      this.text = JSON.stringify({ v: 1, epoch: this.epoch, own: this.own, stars: this.stars, unseen: this.unseen, heads: this.heads, runs: this.runs, combo: this.combo });
      this.box.set('save', this.text);
    }
    has(id) { return this.own.includes(id); }
    get locked() { return ALL.filter(x => !this.own.includes(x)); }
    static grade(peeled) { return peeled >= FULL ? 3 : peeled >= GREAT ? 2 : peeled >= GOAL ? 1 : 0; }
    finish(id, peeled, combo = 0, R = Math.random) { // 한 판이 끝날 때. 성공하면 없는 볼 하나, 완파하면 둘이 반드시 나온다
      this.sync();
      const g = Save.grade(peeled), old = this.stars[id], top = this.combo[id] || 0; this.runs++; this.stars[id] = Math.max(old, g); this.combo[id] = Math.max(top, combo | 0); const wins = [];
      for (let n = g === 3 ? 2 : g ? 1 : 0; n > 0 && this.locked.length; n--) { const win = this.draw(this.locked, g > 1 ? ODDS.great : ODDS.good, R); this.add(win); wins.push(win); }
      this.write(); return { grade: g, wins, win: wins[0] || null, star: this.stars[id] > old, record: combo > top && top > 0 };
    }
    meet(id, peeled, combo = 0) { // 오늘의 볼. 얼마나 벗겼든 부수면 도감에 올린다. 별과 콤보 기록은 똑같이 남긴다
      this.sync();
      const g = Save.grade(peeled), old = this.stars[id], top = this.combo[id] || 0, fresh = this.add(id); if (fresh) this.unseen = this.unseen.filter(x => x !== id); this.runs++; this.stars[id] = Math.max(old, g); this.combo[id] = Math.max(top, combo | 0); this.write(); return { grade: g, fresh, star: this.stars[id] > old, record: combo > top && top > 0 }; }
    gift(R = Math.random) { this.sync(); const left = this.locked; if (!left.length) return null; const id = this.draw(left, ODDS.good, R); this.add(id); this.write(); return id; } // 도장판을 다 채운 선물
    draw(left, odds, R) { const w = left.map(x => odds[BALLS.find(b => b.id === x).rare]); let r = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < left.length; i++) { r -= w[i]; if (r < 0) return left[i]; } return left[left.length - 1]; }
    add(id) { this.sync(); if (this.has(id)) return false; this.own = ALL.filter(x => this.own.includes(x) || x === id); this.unseen.push(id); return true; } // 도감에 등록
    see(id) { this.sync(); if (this.unseen.includes(id)) { this.unseen = this.unseen.filter(x => x !== id); this.write(); } }
    say(head, note = true) { const epoch = this.epoch; this.sync(); if (this.epoch !== epoch) return; if (!note) { this.loose = [...this.loose, head].slice(-4); return; } this.heads = [...this.heads, head].slice(-8); this.write(); } // note가 거짓이면(직접 적은 주제) 적어 두지 않고 이 화면에서만 기억한다
    get recent() { this.sync(); return [...this.heads, ...this.loose].slice(-8); }
    reset() { this.sync(); this.epoch++; this.loose = []; Object.assign(this, clean(null)); this.write(); }
  }
  return { Save, GOAL, GREAT, FULL, FIRST, ALL, ODDS, box, buffered };
});
