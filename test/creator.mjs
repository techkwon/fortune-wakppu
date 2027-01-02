import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../web/creator.js';
import W from '../web/words.js';
import { createRequire } from 'node:module';
const { BALLS } = createRequire(import.meta.url)('../web/core.js');
const round = { no: 1, seed: 2147483647, grade: 2, pieces: 21, topic: 'free', day: '', head: 'SECRET', label: 'PRIVATE', record: { score: 885, combo: 21, peel: 78, rewards: [] } };

test('도전 코드는 77개 볼과 처음 모양, 목표 점수만 담는다', () => {
  for (let no = 1; no <= BALLS.length; no++) {
    const code = C.code({ ...round, no });
    const expected = { no, seed: round.seed, target: round.record.score };
    assert.deepEqual(C.parse(code.toLowerCase(), BALLS.length), expected);
    assert.deepEqual(C.parse('#play=' + code, BALLS.length), expected);
    assert.doesNotMatch(code, /SECRET|PRIVATE/);
  }
  for (const text of ['W1-00-1-1','W1-78-1-100','W1-01-ZZZZZZZ-10','W1-01-1-99999999','W1-01-1-32','W1-01-1-10&text=foo','W1-01-1-10\nX','https://invalid.test/?private=123','']) assert.equal(C.parse(text, BALLS.length), null);
});

test('다국어 쇼츠는 선택한 언어의 볼·점괘·행운템을 사용하고 기록 전용이면 점괘를 섞지 않는다', () => {
  for (const { id } of W.LANGS) {
    const pack = W.get(id), ball = BALLS[0], raw = { head: 'Headline', lines: ['A','Surprise'], item: 'Umbrella', more: { me: 'PRIVATE' } };
    const record = C.edition(round, id, pack, ball, null, 'http://127.0.0.1:8787');
    const story = C.edition(round, id, pack, ball, raw, 'https://game.example', true);
    assert.match(story.description, new RegExp('/' + id.toLowerCase() + '/#play=W1-'));
    assert.ok(story.title.includes(story.ball));
    assert.ok(story.title.length <= 100);
    assert.ok(!record.description.includes('127.0.0.1'));
    const plain = C.edition(round, id, pack, ball, raw, 'https://game.example');
    assert.doesNotMatch(plain.description + C.srt(plain), /W1-|#play=/);
    assert.equal(plain.token, '');
    assert.equal(story.ball, id === 'ko' ? ball.ko[0] : pack.balls[ball.id][0]);
    assert.ok(C.srt(story).includes('Surprise'));
    assert.ok(story.cues.some(c => c[2] === 'A'));
    assert.ok(story.end > record.end);
    assert.equal(record.end, 12.4);
    assert.ok(C.srt(story).includes('Umbrella'));
    assert.match(C.srt(story), /00:00:00,000 --> /);
    assert.ok(C.srt(record).includes('885'));
    assert.doesNotMatch(JSON.stringify(record), /Headline|Umbrella|Surprise|PRIVATE|SECRET/);
    assert.doesNotMatch(JSON.stringify(story), /PRIVATE|SECRET/);
    assert.ok(story.cues.every(([from,to,text],i,a) => from < to && to <= story.end && (!i || from >= a[i-1][1]) && text.length));
  }
});

test('모든 언어의 선택한 말투와 반전 요청을 2027·오늘 프롬프트에 넣는다', () => {
  const require = createRequire(import.meta.url);
  const { Game, readShape } = require('../web/core.js'), F = require('../web/fortune.js');
  const shape = readShape(new Game(BALLS[0], 343), 'all');
  const original = W.lang;
  try {
    for (const { id } of W.LANGS) {
      W.use(id);
      const ui = C.strings[id];
      assert.deepEqual(Object.keys(ui).sort(), Object.keys(C.strings.ko).sort());
      assert.equal(ui.voices.length, C.tones.length);
      for (const tone of C.tones.filter(n => n >= 0)) {
        const day = { m: 12, d: 29, week: W.t.day.week[2], off: false, part: 1, last: '' };
        for (const period of [null, day]) {
          const message = F.prompt(shape, BALLS[0], { topic: F.topicOf('all'), tone, day: period });
          assert.ok(message.includes(W.t.ask.twist), id);
          assert.ok(message.includes(W.t.ask.tone[tone]), id + '/' + tone);
          assert.doesNotMatch(message, /undefined|\[object Object\]/);
        }
      }
    }
  } finally { W.use(original); }
});

test('점괘의 버릇과 줄거리는 고른 운세에서만 짝을 맞춰 하나를 뽑고, 직접 적은 주제에는 넣지 않는다', () => {
  const require = createRequire(import.meta.url);
  const { Game, readShape } = require('../web/core.js'), F = require('../web/fortune.js');
  const shape = readShape(new Game(BALLS[0], 343), 'all'), original = W.lang;
  try {
    for (const { id } of W.LANGS) {
      W.use(id);
      const { hook, turn, whens } = W.t.ask;
      assert.deepEqual(Object.keys(hook).sort(), ['all', 'health', 'love', 'money'], id);
      assert.equal(whens.length, 12);
      const { show } = W.t.ask;
      assert.ok(show.length > 2 && show.every(x => x.length === 4), id);
      assert.equal(new Set(Array.from({ length: 40 }, (_, seed) => show.findIndex(x => F.prompt({ ...shape, seed }, BALLS[0], { topic: F.topicOf('all'), day: null }).includes(x[3])))).size, show.length, id);
      assert.deepEqual(Object.keys(turn).sort(), Object.keys(hook).sort(), id);
      for (const list of [...Object.values(hook), ...Object.values(turn)]) { assert.equal(list.length, 16, id); assert.equal(new Set(list).size, 16, id); }
      for (const x of Object.values(turn).flat()) { for (const k of ['fear', 'care', 'big', 'trust']) assert.doesNotMatch(x, W.t.ask.bad[k], id); assert.doesNotMatch(x, W.t.ask.shape, id); }
      const day = { m: 1, d: 1, week: W.t.day.week[5], off: false, part: 1, last: '' };
      for (const topic of Object.keys(hook)) for (const period of [null, day]) {
        const seen = new Set();
        for (let seed = 1; seed < 60; seed++) {
          const message = F.prompt({ ...shape, seed }, BALLS[0], { topic: F.topicOf(topic), day: period });
          const row = turn[topic].flatMap((x, i) => message.includes(x) ? [i] : []);
          assert.equal(row.length, 1, id + '/' + topic + '/' + seed);
          assert.ok(message.includes(hook[topic][row[0]]), id + '/' + topic + '/' + seed);
          row.forEach(x => seen.add(x));
          assert.doesNotMatch(message, /undefined|NaN|\[object Object\]/);
        }
        assert.ok(seen.size > 12, id + '/' + topic);
      }
      const free = F.prompt(shape, BALLS[0], { topic: { ...F.topicOf('free'), text: id === 'ko' ? '우리 집 고양이' : id === 'en' ? 'my cat' : '猫' }, day: null });
      assert.ok([...Object.values(hook), ...Object.values(turn)].flat().every(x => !free.includes(x)), id);
      assert.doesNotMatch(free, /undefined|NaN|\[object Object\]/);
    }
    W.use('ko');
    for (const ok of ['잊고 있던 적립금이 돌아와요', '지금이 딱 좋아요']) assert.doesNotMatch(ok, W.t.ask.shape);
    for (const no of ['긴 금이 뻗었어요', '볼에 금이 갔어요', '왁스가 벗겨졌어요']) assert.match(no, W.t.ask.shape);
  } finally { W.use(original); }
});

test('도전 코드의 볼과 시드로 같은 왁스 껍질을 만든다', () => {
  const { Game } = createRequire(import.meta.url)('../web/core.js');
  const c = C.parse(C.code(round), BALLS.length);
  const a = new Game(BALLS[round.no - 1], round.seed);
  const b = new Game(BALLS[c.no - 1], c.seed);
  assert.deepEqual(a.shell.cells.map(x => x.p), b.shell.cells.map(x => x.p));
  assert.equal(C.edition(round, 'en', W.get('en'), BALLS[0], null, 'http://127.0.0.1:8787', true).url, '');
  assert.equal(C.edition(round, 'ja', W.get('ja'), BALLS[0], null, 'https://game.example/ko/?secret=1', true).url, 'https://game.example/ja/#play=' + C.code(round));
});

test('AI 영상 길이와 효과음이 언어별 자막에 맞고 하이라이트는 원본 프레임 수로 갱신된다', () => {
  const clip = createRequire(import.meta.url)('../web/clip.js');
  const film = { f: [{ t: 0, peel: 0 }, { t: .3, peel: .5 }], beats: [], cries: [] };
  for (const { id } of W.LANGS) {
    const d = C.edition(round, id, W.get(id), BALLS[0], { head: 'A', lines: ['B', 'C', 'D'], item: 'E' });
    const music = clip.score(film, 'play-first', d);
    assert.equal(film.topN, film.f.length);
    assert.ok(music.every(([, , start]) => start >= 0 && start < d.end));
    assert.equal(music.find(([, name]) => name === 'brush')[2], d.end - .42);
    assert.ok(d.cues.at(-1)[1] <= d.end);
    film.f.push({ t: film.f.at(-1).t + .3, peel: .8 });
  }
});
