import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { score, summary, caption: makeCaption } = require('../web/score.js');
const words = require('../web/words.js');

test('벗긴 정수 퍼센트와 최고 콤보만 점수에 합산한다', () => {
  assert.equal(score(0, 0), 0);
  assert.equal(score(49.99, 2), 500);
  assert.equal(score(75, 22), 860);
  assert.equal(score(100, 50), 1250);
  assert.equal(score(100.1, -3), 1000);
});

test('연간 보상, 일일 신규 등록 및 도장 선물, 다시 보기를 같은 방식으로 표현한다', () => {
  const make = (got, daily) => summary({ ball: 'heart', wax: { left: .23 } }, got, 18, daily);
  assert.deepEqual(make({ wins: ['melon', 'cat'] }, false), { peel: 77, combo: 18, score: 860, wins: ['melon', 'cat'] });
  const done = { fresh: true, gift: 'cat', combo: 10, peel: .77 };
  const first = make({ ...done, wins: ['cat'] }, true);
  assert.deepEqual(first, { peel: 77, combo: 10, score: 820, wins: ['heart', 'cat'] });
  assert.deepEqual(first, make(done, true));
  assert.deepEqual(make({}, true).wins, []);
});

test('다섯 언어의 기록 공유 문구에서 점괘와 사용자 입력을 제외한다', () => {
  for (const { id } of words.LANGS) {
    const labels = words.get(id).play;
    const result = { ball: 'Panda', score: 854, combo: 23, peel: 70, rewards: ['Berry'], head: 'PRIVATE', topic: 'PRIVATE', item: 'PRIVATE' };
    const caption = makeCaption(result, labels);
    for (const s of ['Panda', '854', '23', '70%', 'Berry']) assert.ok(caption.includes(s), id + ' ' + s);
    assert.doesNotMatch(caption, /PRIVATE|undefined/);
    assert.doesNotMatch(makeCaption({ ...result, rewards: [] }, labels), /Berry|undefined/);
  }
});
