import test from 'node:test';
import assert from 'node:assert/strict';
import saved from '../web/save.js';
import daily from '../web/daily.js';
import core from '../web/core.js';

const { Save, FIRST, ALL } = saved, { Daily } = daily;
const zero = () => 0, pack = seed => ({ v: 1, seed });
const fortune = head => ({ head, item: '우표', lines: ['가', '나', '다'] });
function browser() {
  const data = new Map();
  return {
    day: 1,
    get(k) {
      if (this.denied) throw new Error('저장소 접근 불가');
      return data.get(k) ?? null;
    },
    set(k, v) {
      if (this.full) throw new Error('저장 공간 부족');
      if (!this.blocked && !this.denied) data.set(k, v);
    },
    del(k) { if (!this.blocked && !this.denied) data.delete(k); },
    tab() { return new Daily(new Save(this), undefined, () => new Date(2027, 0, this.day)); }
  };
}

test('기존 도감과 당일 판을 보존하고 잘못된 볼과 깨진 JSON은 건너뛴다', () => {
  const b = browser();
  b.set('save', JSON.stringify({ own: ['melon', 'unknown'], stars: { melon: 2 }, runs: 8 }));
  b.set('day', JSON.stringify({ v: 1, d: '2027-01-01', id: 'melon', seen: true, pack: pack(9),
    done: { grade: 2, combo: 7, peel: .8 }, f: fortune('저장한 점괘'), label: 'money' }));
  const d = b.tab(), r = d.today();
  assert.deepEqual([...d.save.own].sort(), [...FIRST, 'melon'].sort()); // 저장은 도감 차례라서 주인공 적양이 멜론 뒤에 온다
  assert.equal(d.save.stars.melon, 2);
  assert.equal(d.save.combo.melon, 0);
  assert.equal(d.save.runs, 8);
  assert.equal(r.f.head, '저장한 점괘');
  assert.equal(r.pack.seed, 9);
  assert.equal(r.done.combo, 7);
  b.set('day', '{');
  b.set('save', '{');
  const fresh = b.tab();
  assert.deepEqual(fresh.save.own, FIRST);
  assert.equal(fresh.done, false);
});

test('연간 운세의 등급 경계와 보상 개수, 마지막 볼 중복 방지', () => {
  const { save } = browser().tab();
  for (const [p, grade, n] of [[.499, 0, 0], [.5, 1, 1], [.75, 2, 1], [.9, 3, 2]]) {
    const result = save.finish('heart', p, 3, zero);
    assert.equal(result.grade, grade);
    assert.equal(new Set(result.wins).size, n);
  }
  for (const id of save.locked.slice(1)) save.add(id);
  assert.equal(save.finish('heart', 1, 5, zero).wins.length, 1);
  assert.equal(save.finish('heart', 1, 2, zero).wins.length, 0);
  assert.equal(save.own.length, ALL.length);
  assert.equal(save.combo.heart, 5);
});

test('여러 탭의 보상, 최고 기록과 읽음 표시가 다음 쓰기에도 남는다', () => {
  const b = browser(), a = b.tab().save, c = b.tab().save;
  const first = a.finish('heart', .8, 11, zero);
  const second = c.finish('heart', .5, 4, zero);
  a.see(first.win);
  c.say('보관하는 제목');
  a.say('직접 적은 운세는 이 탭에서만', false);
  assert.notEqual(first.win, second.win);
  const { save } = b.tab();
  assert.equal(save.runs, 2);
  assert.equal(save.stars.heart, 2);
  assert.equal(save.combo.heart, 11);
  assert.deepEqual(save.unseen, [second.win]);
  assert.deepEqual(save.recent, ['보관하는 제목']);
});

test('초기화 뒤 다른 탭의 옛 도감·제목·점괘가 복구되지 않는다', () => {
  const b = browser(), d = b.tab(), r = d.today(zero);
  d.finish(r, .85, 8, pack(1));
  d.save.finish('heart', .9, 17, zero);
  d.save.say('임시', false);
  const other = b.tab();
  other.save.reset();
  other.reset();
  d.save.write();
  d.tell(r, fortune('늦은 응답'), 'all');
  d.save.finish('pouch', .3, 2);
  const current = b.tab();
  assert.deepEqual(current.save.own, FIRST);
  assert.equal(current.save.runs, 1);
  assert.equal(current.save.combo.heart, 0);
  assert.deepEqual(d.save.recent, []);
  assert.equal(current.peek(), null);
  assert.equal(current.days.n, 0);
});

for (const mode of ['full', 'blocked']) test('저장이 막히면 이 화면에서는 새 판과 도장을 유지한다 · ' + mode, () => {
  const b = browser(), d = b.tab(), r = d.today(zero);
  b[mode] = true;
  d.finish(r, .6, 9, pack(2));
  d.tell(r, fortune('방금 받은 글'), 'all');
  assert.equal(d.days.n, 1);
  assert.equal(d.peek().f.head, '방금 받은 글');
  assert.equal(d.peek().done.combo, 9);
  assert.equal(d.save.runs, 1);
  assert.equal(d.save.box.temporary, true);
  d.save.reset();
  d.reset();
  assert.equal(d.peek(), null);
  assert.equal(d.days.n, 0);
  assert.equal(d.save.runs, 0);
});

test('같은 날 여러 탭에서 완료해도 첫 판만 저장되고 다섯째 도장 선물도 한 번이다', () => {
  const b = browser(), d = b.tab();
  for (; b.day < 5; b.day++) d.finish(d.today(zero), .6, 3, pack(b.day));
  const a = d.today(zero), other = b.tab(), c = other.today();
  const first = d.finish(a, .9, 12, pack(10), zero);
  assert.ok(first.gift);
  const size = d.save.own.length;
  assert.equal(other.finish(c, .5, 1, pack(20), zero).stale, true);
  assert.equal(d.finish(a, .6, 2, pack(30), zero).stale, true);
  const latest = b.tab();
  assert.equal(latest.days.n, 5);
  assert.equal(latest.days.card.length, 5);
  assert.equal(latest.save.runs, 5);
  assert.equal(latest.save.own.length, size);
  assert.equal(latest.peek().pack.seed, 10);
  assert.equal(latest.peek().done.gift, first.gift);
});

test('판 도중 저장소 읽기까지 막혀도 이미 읽은 볼을 이어서 부수고 다음 쓰기 때 보존한다', () => {
  const b = browser(), d = b.tab(), r = d.today(zero);
  d.save.finish('heart', .6, 11, zero);
  b.denied = true;
  const result = d.finish(r, .91, 12, pack(100));
  assert.equal(result.grade, 3);
  assert.equal(d.save.runs, 2);
  assert.equal(d.days.n, 1);
  assert.equal(d.save.box.temporary, true);
  b.denied = false;
  d.tell(r, fortune('하루 한 번'), 'all');
  d.save.say('하루 한 번');
  assert.equal(d.save.box.temporary, false);
  assert.equal(b.tab().peek().done.combo, 12);
  assert.equal(b.tab().save.runs, 2);
});

test('오늘 판 하나만 깨졌다면 기존 도장의 볼을 불러오고 다시 뽑지 않는다', () => {
  const b = browser(), d = b.tab(), r = d.today(zero);
  d.finish(r, .6, 5, pack(5));
  b.set('day', '{');
  const other = b.tab(), recovered = other.today(() => .95);
  assert.equal(recovered.id, r.id);
  other.finish(recovered, .8, 10, pack(6));
  assert.deepEqual(other.days.card, [[r.d, r.id]]);
  assert.equal(other.days.n, 1);
  assert.equal(other.days.list.length, 1);
});

test('손상된 콤보와 선물 정보는 다시 볼 때 잘못된 볼을 가리키지 않는다', () => {
  const b = browser(), d = b.tab(), r = d.today(zero);
  d.finish(r, .8, 5, pack(7));
  const broken = d.peek();
  Object.assign(broken.done, { combo: 'x', grade: 7, gift: 'unknown' });
  broken.f = { head: '뒷줄이 사라졌어요' };
  b.set('day', JSON.stringify(broken));
  const next = d.peek();
  assert.equal(next.done.combo, 0);
  assert.equal(next.done.grade, 2);
  assert.equal(next.done.gift, null);
  assert.ok(!next.f);
  assert.ok(d.current(next));
});

test('접어 둔 모양이 깨져 다시 플레이하면 도장을 더 찍지 않고 새 판으로 재개한다', () => {
  const b = browser(), d = b.tab(), r = d.today(zero);
  const ball = core.BALLS.find(x => x.id === r.id);
  d.finish(r, .5, 3, { v: 1, n: 0, seed: 7 });
  const redo = b.tab().today();
  assert.equal(core.unpack(ball, redo.pack), null);
  redo.done = redo.f = null;
  redo.redo = true;
  const game = new core.Game(ball, 32);
  game.blast(p => p[2] > -.5 ? 0 : -1, .02, 1);
  for (let i = 0; i < 60; i++) game.step(1 / 120);
  game.stop();
  const shape = core.readShape(game), peel = 1 - shape.wax.left;
  const result = d.finish(redo, peel, 11, core.pack(game));
  const restored = core.readShape(core.unpack(ball, b.tab().today().pack));
  assert.equal(result.grade, Save.grade(peel));
  assert.equal(restored.wax.left, shape.wax.left);
  assert.equal(restored.pieces.total, shape.pieces.total);
  assert.equal(d.days.n, 1);
  assert.equal(d.peek().pack.seed, 32);
  assert.equal(d.peek().done.combo, 11);
  assert.ok(!d.peek().redo);
  assert.ok(d.current(redo));
  assert.ok(!d.current(r));
});

test('날짜와 판이 같아도 삭제 전의 늦은 응답은 건너뛴다', () => {
  const b = browser(), d = b.tab(), r = d.today(zero);
  d.finish(r, .8, 8, pack(8));
  r.who = { animal: '말', star: '사자' };
  d.tell(r, fortune('앞부분'), 'all');
  assert.ok(d.current(r));
  const other = b.tab(), edited = other.peek();
  delete edited.who;
  other.keep(edited);
  assert.equal(d.current(r), false);
  d.tell(r, fortune('늦은 뒷부분'), 'all');
  assert.equal(d.peek().who, undefined);
  assert.equal(d.peek().f.head, '앞부분');
  assert.equal(d.days.last, '앞부분');
});

test('자정 직전에 시작한 판은 시작일에 기록하고 새 날짜에 옛 점괘를 쓰지 않는다', () => {
  const b = browser(), d = b.tab(), r = d.today(zero);
  b.day++;
  d.finish(r, .5, 7, pack(8));
  assert.deepEqual(d.days.card, [[r.d, r.id]]);
  assert.equal(d.current(r), false);
  const next = d.today(zero);
  d.tell(r, fortune('지난 날'), 'all');
  assert.deepEqual(d.peek(), next);
  assert.equal(d.days.last, '');
  b.day++;
  const third = b.tab().today(zero);
  assert.equal(d.finish(next, .7, 2, pack(9)).stale, true);
  assert.deepEqual(d.peek(), third);
});
