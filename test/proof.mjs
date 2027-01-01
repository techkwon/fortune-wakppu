/* 실제 점괘 표시 코드를 작은 DOM으로 실행한다. 네트워크·WebGL 없이 공개 순서와 늦게 온 응답을 확인한다. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import WakWords from '../web/words.js';

const source = readFileSync(new URL('../web/proof.js', import.meta.url), 'utf8');
function screen({ calm = false, count = 3 } = {}) {
  function element() {
    const classes = new Set(), children = [], events = {};
    return {
      children, events, dataset: {}, scrollTop: 0, offsetTop: 0, offsetHeight: 40, clientHeight: 240,
      classList: { add: name => classes.add(name), remove: name => classes.delete(name), toggle() {}, contains: name => classes.has(name) },
      addEventListener(name, handler) { events[name] = handler; },
      append(...items) { children.push(...items); },
      querySelector(selector) { return children.find(x => x.className === selector.slice(1)) || children[0]?.querySelector?.(selector); },
      querySelectorAll() { return Array.from({ length: 3 }, () => ({ firstElementChild: element(), lastElementChild: element() })); }
    };
  }
  const nodes = {}, $ = id => nodes[id] ||= element();
  $('long').firstElementChild = element();
  $('gauge').firstElementChild = element(); $('gauge').lastElementChild = element();
  const shape = { name: { name: '반달', tier: 1 } };
  const clues = Array.from({ length: count }, () => ({ by: 'pieces', num: 7, sign: '', say: '조각', mean: '재미', unit: '개' }));
  const ctx = { document: { body: element(), createElement: element }, window: {}, matchMedia: () => ({ matches: true }), WakWords, WakReading: { clues: () => clues } };
  runInNewContext(source, ctx);
  const changes = [];
  const proof = ctx.window.WakProof({
    $, calm, snd: { play() {} }, aim: {}, view: () => ({ unline() {} }),
    game: () => ({ raise() {}, sink() {} }), shake() {}, hum() {}, wide: on => changes.push(on)
  });
  const short = { lines: clues.map((x, i) => '고양이가 책을 골라요 ' + i), part: true };
  const full = { ...short, part: false, next: clues.map(() => '다음 이야기'), sum: '반가운 얼굴을 만나요.' };
  function advance(seconds) { for (let i = 0; i < Math.round(seconds * 50); i++) proof.step(.02); }
  const visible = () => $('lines').children.filter(li => li.classList.contains('open')).length;
  return { $, proof, shape, short, full, advance, visible, changes };
}

for (const count of [2, 3]) test('모바일에서 짧은 ' + count + '줄을 다 보여 준 뒤에만 자동으로 펼친다', () => {
  const v = screen({ count });
  v.proof.show(v.shape, v.full);
  assert.equal(v.visible(), 0);
  const sequence = [0];
  for (let i = 0; i < 100; i++) {
    v.advance(.1);
    if (v.visible() !== sequence.at(-1)) {
      assert.equal(v.changes.at(-1), false);
      sequence.push(v.visible());
    }
  }
  assert.deepEqual(sequence, Array.from({ length: count + 1 }, (_, i) => i));
  assert.deepEqual(v.changes, [false, true]);
  assert.equal(v.$('down').hidden, false);
  assert.equal(v.$('sum').textContent, v.full.sum);
});

test('늦게 온 상세 풀이는 한 번만 열고 직접 접은 뒤에는 다시 열지 않는다', () => {
  const v = screen();
  v.proof.show(v.shape, v.short); v.advance(10);
  assert.equal(v.changes.at(-1), false);
  assert.equal(v.$('down').hidden, true);
  v.proof.fill(v.full); v.advance(1);
  assert.equal(v.changes.at(-1), true);
  v.changes.push(false); // 사용자가 접음
  v.proof.fill(v.full); v.proof.all(); v.advance(10);
  assert.deepEqual(v.changes, [false, true, false]);
});

test('동작 줄이기와 연출 건너뛰기에서도 요약을 읽을 시간을 둔다', () => {
  for (const calm of [true, false]) {
    const v = screen({ calm });
    v.proof.show(v.shape, v.full, !calm);
    assert.equal(v.visible(), 3);
    assert.equal(v.changes.at(-1), false);
    v.advance(3);
    assert.equal(v.changes.at(-1), true);
  }
});

test('상세가 없는 응답과 이미 끝난 판은 펼치지 않는다', () => {
  const v = screen();
  v.proof.show(v.shape, { ...v.short, part: false }); v.advance(10);
  assert.equal(v.$('down').hidden, true);
  v.proof.stop(); v.proof.fill(v.full); v.advance(10);
  assert.deepEqual(v.changes, [false]);
});

test('건너뛴 뒤 응답이 늦어져도 실제 첫 문장부터 요약 시간을 잰다', () => {
  const v = screen();
  v.proof.show(v.shape, null);
  v.advance(8); v.proof.all();
  v.proof.fill(v.full); v.advance(1);
  assert.deepEqual(v.changes, [false]);
  v.advance(1);
  assert.deepEqual(v.changes, [false, true]);
});

test('스크롤 중이면 조금 기다린 뒤 읽던 위치에서 상세 풀이를 연다', () => {
  const v = screen({ calm: true });
  v.proof.show(v.shape, v.full); v.advance(1.6);
  v.$('talk').scrollTop = 80;
  v.$('sheet').events.touchmove();
  v.advance(.4); assert.equal(v.changes.at(-1), false);
  v.advance(.6); assert.equal(v.changes.at(-1), true);
  assert.equal(v.$('talk').scrollTop, 80);
});
