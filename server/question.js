/* 화면이 보낸 숫자를 살피고 Claude에게 보낼 물음으로 바꾼다. 어디에 올리든 같이 쓴다. */
import { WakWords, WakBirth, WakFortune, BALL } from '../dist/brain.js';
const num = (x, lo, hi) => { if (typeof x !== 'number' || !Number.isFinite(x) || x < lo || x > hi) throw 'bad'; return x; }, int = (x, lo, hi) => { num(x, lo, hi); if (x % 1) throw 'bad'; return x; }, line = (x, n) => { if (typeof x !== 'string' || x.length > n * 2) throw 'bad'; return WakFortune.wash(x).slice(0, n); };
export function question(j) { // 화면이 보낸 것 → { prompt } | { code }. 아는 칸과 아는 값만 받고, 물음 글은 여기서 짓는다. 언어를 고르는 것부터 끝까지 한 번에 끝나야 한다(중간에 기다리지 않는다)
  if (!j || j.v !== 1 || !WakWords.get(j.lang) || typeof j.ball !== 'string' || !Object.hasOwn(BALL, j.ball)) throw 'bad'; WakWords.use(j.lang); const T = WakWords.t, s = j.shape, w = s.wax, p = s.pieces, c = s.crack;
  const wax = {}; for (const k of ['left', 'front', 'back', 'leftSide', 'rightSide', 'top', 'bottom']) wax[k] = num(w[k], 0, 1.001);
  const r = { seed: int(s.seed, 0, 4294967295), girth: num(s.girth, .5, 60), wax, pieces: { total: int(p.total, 0, 5000), tiny: int(p.tiny, 0, 5000), stuck: int(p.stuck, 0, 5000), largestFallen: num(p.largestFallen, 0, 1.001) }, crack: { longest: c ? { length: num(c.length, 0, 200), bend: num(c.bend, 0, 200), angleDeg: num(c.angleDeg, -720, 720) } : null } };
  let topic = WakFortune.topicOf(j.topic); if (!topic) throw 'bad';
  if (j.topic === 'free') { const x = WakFortune.look(line(j.text, 200)); if (x.care) return { code: 'care' }; if (x.why) return { code: 'topic' }; topic = { id: 'free', name: topic.name, luck: topic.luck, about: topic.about, text: x.text }; }
  if (!Array.isArray(j.recent) || j.recent.length > 8) throw 'bad'; const recent = j.recent.map(x => line(x, 60)).filter(Boolean);
  let born = null; if (j.born) { const a = int(j.born[0], 0, 11), b = int(j.born[1], 0, 11); born = WakBirth.send({ animal: WakBirth.ANIMAL[a], star: WakBirth.STARS[b] }, r.seed % 9); }
  let day = null; if (j.day) { const d = j.day; day = { m: int(d.m, 1, 12), d: int(d.d, 1, 31), week: T.day.week[int(d.w, 0, 6)], off: !!d.off, part: int(d.part, 0, 3), last: line(d.last || '', 60) }; }
  const x = T.balls && T.balls[j.ball], ball = { id: j.ball, name: x ? x[0] : BALL[j.ball] };
  const o = { topic, born, recent, tone: int(j.tone, 0, 99), day }; return { prompt: WakFortune.prompt(r, ball, o), form: WakFortune.form(WakFortune.facts(r).length, { born, day, free: topic.id === 'free' }) };
}
export const MODEL = WakFortune.MODEL;
// Claude에게 보내는 설정. 생각은 끈다. 켜 두면 생각만 하다 4000칸을 다 쓰고 점괘가 한 글자도 안 나올 때가 있다. 끄면 첫 글도 바로 나온다. 답은 정해 둔 틀(form)대로만 온다
export const ask = (claude, { prompt, form }, signal) => claude.messages.create({ model: MODEL, max_tokens: 4000, stream: true, thinking: { type: 'disabled' }, output_config: { effort: 'low', format: { type: 'json_schema', schema: form } }, messages: [{ role: 'user', content: prompt }] }, { signal }).asResponse();
