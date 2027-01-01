/* 화면의 점괘 모듈을 공개판으로 묶어 로컬 Worker와 연결한다. 브라우저나 실제 API 키가 필요 없다. */
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { screen } from '../pack.mjs';
import WakWords from '../web/words.js';
import WakReading from '../web/reading.js';
import WakBirth from '../web/birth.js';

export async function testFortune(url, mock, job, ok) {
  const read = file => {
    const src = readFileSync(new URL('../web/' + file, import.meta.url), 'utf8');
    return file === 'index.html' ? src.replace(/data-then="[^"]+"/, 'data-then="fortune.js"') : src;
  };
  WakWords.use('ko');
  const source = screen(read, [])['game.js'], stored = new Map();
  const localStorage = { getItem: k => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, v), removeItem: k => stored.delete(k) };
  const ctx = { WakWords, WakReading, TextDecoder, crypto, localStorage, fetch: (path, init) => fetch(url + path, { ...init, headers: { ...init.headers, origin: url } }) };
  const open = () => runInNewContext(source + '\nthis.WakFortune', { ...ctx });
  const F = open(), before = mock.seen.length;
  const contacts = { 전각전화: '０１０－１２３４－５６７８ 여행운', 괄호전화: '(415) 555-0132 luck', 구분기호: '연락처 02) 123‑4567', 전각메일: 'amy＠example．org 운세', 한글메일: '메일 한글@예시.한국', 긴번호: '학번 １２３４５６', 무폭문자: '학번 １２３\u200b４５６' };
  for (const [name, text] of Object.entries(contacts)) {
    const r = await ctx.fetch('/api/fortune', { method: 'POST', body: JSON.stringify(job({ topic: 'free', text })) });
    ok(name + ' 화면과 서버에서 차단', F.look(text).why === WakWords.t.look.private && r.status === 422 && (await r.json()).code === 'topic');
  }
  ok('차단된 입력은 모델 호출 없음', mock.seen.length === before);
  const normal = ['2027-12-24 여행 운', '2박 3일 캠핑', 'My 3rd race', '４月の旅行', '周末看电影', '第２次面試'];
  ok('일상 문장과 짧은 숫자 보존', normal.every(text => F.look(text).text === text));
  ok('긴급 도움 안내 우선', F.look('죽고 싶어 ０１０１２３４５６７８').care === 'ko');

  const { shape, ball } = job(), r = { ...shape, crack: { longest: shape.crack } };
  const date = WakBirth.parse('2000-12-20');
  if ('why' in date) throw new Error('테스트용 생년월일이 올바르지 않음');
  const birth = WakBirth.read(date, 'f').out;
  const options = { topic: F.topicOf('money'), born: WakBirth.send(birth), tone: 3 };
  const ask = (extra = {}, result = r) => F.ask(result, { id: ball }, { ...options, ...extra });
  const { me, ...payload } = F.pack(r, { id: ball }, options);
  const again = F.pack(r, { id: ball }, options), fresh = open().pack(r, { id: ball }, options);
  ok('임시 번호는 같은 화면에서만 사용하고 저장하지 않음', /^[0-9a-f]{24}$/.test(me) && me === again.me && me !== fresh.me && stored.size === 0);
  ok('생년월일과 성별 없이 띠·별자리 번호만 전송', payload.born.join() === [WakBirth.ANIMAL.indexOf(birth.animal), WakBirth.STARS.indexOf(birth.star)].join() && !('sex' in payload) && !JSON.stringify(payload).includes('2000'));
  let parts = [];
  const onPart = x => parts.push(x), year = await ask({ onPart });
  ok('점괘 앞부분 한 번 표시 후 사계절 상세 풀이', parts.length === 1 && parts[0].part && parts[0].head === year.head && year.sum && year.more?.year.length === 4);
  const day = await ask({ day: { m: 12, d: 26, week: WakWords.t.day.week[6], off: true, part: 2 } }, { ...r, crack: { longest: null } });
  ok('금 없는 오늘의 볼은 두 줄과 오늘의 상세 풀이', day.lines.length === 2 && day.next?.length === 2 && day.more?.year.length === 4 && day.more.year[0] !== year.more?.year[0]);
  mock.mode = 'cut'; parts = [];
  const short = await ask({ onPart });
  ok('풀이 중단 시 검증된 앞부분만 유지', parts.length === 1 && short.head === parts[0].head && !short.next && !short.more);
  mock.mode = 'refuse'; parts = [];
  const reason = await ask({ onPart }).then(() => null, e => e.code);
  ok('거절된 응답은 표시·재요청하지 않음', reason === 'refused' && parts.length === 0 && mock.seen.length === before + 4);
  mock.mode = 'ok';
}
