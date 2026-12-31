/* 포춘 왁뿌: 모은 볼. 이 기기의 브라우저에만 적는다(밖으로 보내지 않는다). 돈이 드는 뽑기는 없다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./balls.js')); else root.WakSave = make(root.WakBalls); })(this, function (BALLS) {
  'use strict';
  const GOAL = .5, GREAT = .75, FULL = .9; // 벗겨진 왁스의 몫: 성공, 대성공, 완파
  const FIRST = BALLS.filter(b => !b.rare || b.lead).map(b => b.id), ALL = BALLS.map(b => b.id);
  const ODDS = { good: [0, 6, 3, 1], great: [0, 3, 4, 3] }; // 귀한 정도마다 뽑힐 무게. 대성공이면 귀한 볼이 더 잘 나온다
  const box = { get(k) { try { return localStorage.getItem('wakppu-' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('wakppu-' + k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem('wakppu-' + k); } catch (e) {} } };
  const clean = s => { s = s && typeof s === 'object' ? s : {}; const own = Array.isArray(s.own) ? s.own.filter(x => ALL.includes(x)) : []; return { v: 1, own: ALL.filter(x => FIRST.includes(x) || own.includes(x)), stars: Object.fromEntries(ALL.map(x => [x, Math.max(0, Math.min(3, (s.stars && s.stars[x]) | 0))])), unseen: Array.isArray(s.unseen) ? s.unseen.filter(x => own.includes(x)) : [], heads: Array.isArray(s.heads) ? s.heads.filter(x => typeof x === 'string').slice(-8) : [], runs: s.runs | 0, combo: Object.fromEntries(ALL.map(x => [x, Math.max(0, (s.combo && s.combo[x]) | 0)])) }; }; // 예전 판에 적힌 것도 그대로 읽는다. 없던 칸은 빈 값으로 채운다
  class Save {
    constructor(store = box) { this.box = store; let s = null; try { s = JSON.parse(store.get('save')); } catch (e) {} Object.assign(this, clean(s)); this.loose = []; }
    write() { this.box.set('save', JSON.stringify({ v: 1, own: this.own, stars: this.stars, unseen: this.unseen, heads: this.heads, runs: this.runs, combo: this.combo })); }
    has(id) { return this.own.includes(id); }
    get locked() { return ALL.filter(x => !this.own.includes(x)); }
    static grade(peeled) { return peeled >= FULL ? 3 : peeled >= GREAT ? 2 : peeled >= GOAL ? 1 : 0; }
    finish(id, peeled, combo = 0, R = Math.random) { // 한 판이 끝날 때. 성공하면 없는 볼 하나, 완파하면 둘이 반드시 나온다
      const g = Save.grade(peeled), old = this.stars[id], top = this.combo[id] || 0; this.runs++; this.stars[id] = Math.max(old, g); this.combo[id] = Math.max(top, combo | 0); const wins = [];
      for (let n = g === 3 ? 2 : g ? 1 : 0; n > 0 && this.locked.length; n--) { const win = this.draw(this.locked, g > 1 ? ODDS.great : ODDS.good, R); this.add(win); wins.push(win); }
      this.write(); return { grade: g, wins, win: wins[0] || null, star: this.stars[id] > old, record: combo > top && top > 0 };
    }
    meet(id, peeled, combo = 0) { // 오늘의 볼. 얼마나 벗겼든 부수면 도감에 올린다. 별과 콤보 기록은 똑같이 남긴다
      const g = Save.grade(peeled), old = this.stars[id], top = this.combo[id] || 0, fresh = this.add(id); if (fresh) this.unseen = this.unseen.filter(x => x !== id); this.runs++; this.stars[id] = Math.max(old, g); this.combo[id] = Math.max(top, combo | 0); this.write(); return { grade: g, fresh, star: this.stars[id] > old, record: combo > top && top > 0 }; }
    gift(R = Math.random) { const left = this.locked; if (!left.length) return null; const id = this.draw(left, ODDS.good, R); this.add(id); this.write(); return id; } // 도장판을 다 채운 선물
    draw(left, odds, R) { const w = left.map(x => odds[BALLS.find(b => b.id === x).rare]); let r = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < left.length; i++) { r -= w[i]; if (r < 0) return left[i]; } return left[left.length - 1]; }
    add(id) { if (this.has(id)) return false; this.own = ALL.filter(x => this.own.includes(x) || x === id); this.unseen.push(id); return true; } // 도감에 등록
    see(id) { if (this.unseen.includes(id)) { this.unseen = this.unseen.filter(x => x !== id); this.write(); } }
    say(head, note = true) { if (!note) { this.loose = [...this.loose, head].slice(-4); return; } this.heads = [...this.heads, head].slice(-8); this.write(); } // note가 거짓이면(직접 적은 주제) 적어 두지 않고 이 화면에서만 기억한다
    get recent() { return [...this.heads, ...this.loose].slice(-8); }
    reset() { Object.assign(this, clean(null)); this.write(); }
  }
  return { Save, GOAL, GREAT, FULL, FIRST, ALL, ODDS, box };
});
