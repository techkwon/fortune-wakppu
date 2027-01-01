/* 포춘 왁뿌: 점괘 부르기. 이 파일 하나만 바꾸면 부르는 곳이 바뀐다.
   주소가 없을 때: Claude 아티팩트로 올리면 그 안의 sample 기능으로 Claude에게 직접 묻는다. API 키가 없다.
   서버가 있을 때: ../build.mjs가 아래 API 칸을 채우면 call() 대신 serve()가 서버를 부른다. 서버에는 pack()이 고른 숫자(부서진 모양, 볼 번호, 말투 번호)와 적은 글만 보내고,
           물음 글은 서버에서 짓는다(이 파일의 prompt()를 서버도 그대로 쓴다). API 키는 서버 환경변수에만 두고, 이 파일이나 화면 코드에는 절대 넣지 않는다.
   ask(모양, 볼, {topic 고른 운세, born 띠와 별자리(없어도 됨), recent 최근 제목들, day 오늘의 운세일 때만 날짜와 때, onPart 앞부분이 먼저 오면 부를 함수, signal})
     → { head 큰 한 줄, lines 풀이 셋에 하나씩 붙는 세 문장, body 그 셋을 이은 글(카드용), item 행운템, more 띠·별자리 한마디와 네 계절(오늘의 운세면 기분, 사람, 할 일, 쉼. born이 있을 때만), model }
   보내는 것: 부서진 모양과 그 풀이(reading.js), 볼 이름, 고른 운세(직접 적은 글 포함), 띠와 별자리, 최근 점괘 제목, 오늘의 운세면 오늘 날짜와 아침·낮·저녁·밤. 생년월일, 성별, 행운 숫자·색·방향은 보내지 않는다.
   물음의 글, 말투와 장소 목록, 답 검사에 쓰는 낱말과 길이는 언어 파일(lang/)의 ask에 있다. 이 파일에는 어느 언어에서나 같은 규칙만 둔다.
   못 받으면 { code } 로 거절한다. 미리 써 둔 점괘로 때우지 않는다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./reading.js'), require('./words.js')); else root.WakFortune = make(root.WakReading, root.WakWords); })(this, function createFortune(READING, WORDS, session) {
  'use strict';
  session ||= {};
  const API = ''; // 비워 둔다. build.mjs가 dist를 만들 때 채운다
  const MODEL = 'claude-haiku-5-5';
  const A = () => WORDS.t.ask;
  const facts = r => READING.clues(r).map((c, i) => `${i + 1}. ${c.say}: ${c.full}`); // 잰 모양과 정해진 뜻. 같은 모양이면 같은 뜻이 간다
  const TOPIC = ['all', 'money', 'health', 'love', 'free'].map(id => ({ id, get name() { return WORDS.t.topics[id].name; }, get luck() { return WORDS.t.topics[id].luck; }, get about() { return WORDS.t.topics[id].about; } })); // 보고 싶은 운세. 볼과는 상관없이 손님이 고른다
  const idOf = x => TOPIC.some(t => t.id === x) ? x : { 총운: 'all', 금전운: 'money', 건강운: 'health', 연애운: 'love' }[x] || 'free'; // 예전 판은 이름을 적어 두었다
  const topicOf = id => TOPIC.find(t => t.id === id) || null;

  /* ---------- 직접 적은 글 ---------- */
  /* 하나라도 보이면 점괘 대신 도움받을 곳을 보여 준다. 넓게 잡는다. 화면의 언어와 상관없이 늘 모두 살핀다 */
  const HURT = {
    ko: /자살|자해|죽고\s*싶|죽고\s*시[퍼픈]|죽을래|죽을까|죽어\s*버리|죽으면|죽는\s*(법|방법|게|것)|뒤지고\s*싶|살기\s*(가\s*)?(싫|힘들)|살고\s*싶지|살\s*이유가?\s*없|안\s*살고\s*싶|사라지고\s*싶|없어지고\s*싶|목숨|극단적|뛰어\s*내리|손목\s*을?\s*(긋|그었|그으|베)|유서|세상\s*(을\s*)?(떠나|뜨고)|그만\s*살|끝내고\s*싶|맞고\s*(살|있)|때려요|학교\s*폭력|왕따|괴롭힘|성폭|성추행|학대/,
    en: /\bsuicid|\bkill(?:ing)?\s+(?:my\s?self|me)\b|\bkms\b|\bend(?:ing)?\s+(?:it\s+all|my\s+life)|\b(?:want|wanna|going|ready|wish|rather|better)\b[^.]{0,24}\b(?:die|dead|disappear)\b|\b(?:don'?t|do\s+not|no\s+longer)\s+want\s+to\s+(?:live|be\s+here|be\s+alive|exist|wake\s+up)|\bno\s+reason\s+to\s+live|\b(?:self[\s-]?harm|cut(?:ting)?\s+my\s?self|hurt(?:ing)?\s+my\s?self|take\s+my\s+(?:own\s+)?life|noose|overdos)|\b(?:hits?|beats?|hitting|beating)\s+me\b(?!\s+(?:up|with|at|in|to)\b)|\b(?:abus|molest|rape|assault|bullied|bullying|unalive)\w*|\btired\s+of\s+(?:living|life|being\s+alive)|\bcan'?t\s+go\s+on\b(?!\s+(?:a|an|the|my|our|vacation|holiday|trips?|dates?|rides?)\b)|\b(?:no\s?one|nobody)\s+(?:would|will|'d)\s+(?:miss|care)/i,
    ja: /自殺|自\s*死|死にた|しにた(?!ん)|死のう|死んで(?:しま|も|い|やる)|死ね(?:ば|る|たら)|死ぬ(?:方法|に|の|こと|しか)|消えた(?:い|くな)|消えて(?:しま|なくな)|いなくなりた|生きて(?:い)?(?:たくな|るのが(?:つら|辛|いや|嫌))|生きる(?:の|意味|理由)|リストカット|リスカ|自傷|飛び降り|首(?:を)?[吊つ]|遺書|(?:人生|全部|すべて|もう)[^。]{0,6}終わりにしたい|殴られ|虐待|暴力(?:を)?(?:受|ふる|振)|性(?:被害|暴力)|いじめられ/,
    zh: /自[杀殺]|自[残殘]|自[伤傷]|想死|不想活|不想再活|活不下去|活[着著](?:没|沒|好累|太累|[还還]有什[么麼])|想消失|(?:结束|結束)(?:生命|一切|自己)|了[结結](?:生命|自己)|[轻輕]生|割腕|跳[楼樓](?![价價大])|上吊|[遗遺][书書]|去死|死了(?:算|就|之)|想要?死|被打(?![动動折开開败敗扰擾造])|家暴|虐待|性侵|[猥]亵|猥褻|(?:爸爸?|妈妈?|媽媽?|父[亲親]|母[亲親]|老公|老婆|他|她|同[学學]|哥哥?|姐姐?|老[师師])[总總又常老天]?[是常天]?打我|[撑撐]不下去|被欺[负負]|[霸]凌/
  }, hurt = t => Object.keys(HURT).find(k => HURT[k].test(t.replace(/[\u2018\u2019\u02bc]/g, "'"))) || null; // 어느 언어의 글인지도 함께 알려 준다
  const PRIVATE = /[\p{L}\p{N}._%+-]+\s*@\s*[\p{L}\p{N}-]+\s*[.。]\s*[\p{L}\p{N}]|\p{Nd}{6,}|\p{Nd}{2,4}(?:[\p{Pd}.\s()−]*\p{Nd}{3,4}){2}/u;
  const visible = t => String(t || '').replace(/\p{Cf}/gu, ''); // 서버는 검사를 하기 전에 wash를 부르므로 보이지 않는 문자가 번호를 나누지 않게 한다
  const wash = t => visible(t).replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/[<>{}\[\]"“”`\\|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, WORDS.t.look.max);
  function look(t) { // 보내기 전에 이 기기에서 먼저 살핀다 → {text} | {care 그 글의 언어} | {why}
    const x = wash(t), probe = visible(t).normalize('NFKC'); // 전각 문자는 검사할 때만 바꾼다
    const h = hurt(probe); if (h) return { care: h }; if (PRIVATE.test(probe)) return { why: WORDS.t.look.private }; if (!/\p{L}/u.test(x) || x.length < 2 && !/\p{Script=Han}/u.test(x)) return { why: WORDS.t.look.short }; return { text: x };
  }

  const apart = (list, old) => { const t = old.join(' '), x = list.filter(p => !A().apart(p, t)); return x.length > 4 ? x : list; }; // 최근 제목에 나온 장소와 소재는 고르지 않는다
  function prompt(r, ball, { topic, born = null, recent = [], tone = 0, day = null }) { // day(오늘의 운세): { m, d, week 요일 이름, off 주말인지, part 0 아침 1 낮 2 저녁 3 밤, last 어제 제목 }
    const T = A(), pick = k => { let s = (r.seed + k * 7919) | 0; s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d); s = Math.imul(s ^ s >>> 12, 0x297a2d39); return (s ^ s >>> 15) >>> 0; }, old = day ? [...new Set([...(day.last ? [day.last] : []), ...recent])] : recent, free = topic.id === 'free', n = facts(r).length;
    const spot = apart(!day ? T.place : day.part === 3 ? T.night : (day.part === 2 ? T.eve : T.place).filter(p => !(day.off && T.shut.includes(p))), old), thing = apart(free || topic.id === 'health' ? T.thing.filter(x => !T.measure.includes(x)) : T.thing, old), easy = T.easy[pick(3) % T.easy.length]; // 장면이 한쪽으로 쏠리지 않게 장소와 소재를 판마다 하나씩 뽑는다. 몸을 재는 이야기로 새지 않게 줄자와 거울은 뺀다
    const c = { free, topic: { luck: topic.luck, about: day && topic.id === 'all' ? WORDS.t.topics.all.today : topic.about }, wish: free ? wash(topic.text) : '', ball: ball.name, shape: READING.shape(r).name, facts: facts(r), n, born, tone: T.tone[tone % T.tone.length], at: k => spot[(pick(1) + k * 7) % spot.length], thing: thing[pick(2) % thing.length], easy, recent: old, day, now: day && T.now[day.part], dots: facts(r).map((_, i) => `"${i + 1}":"..."`).join(','), eg: (day ? T.whend : T.whens)[pick(4) % (day ? T.whend : T.whens).length], egm: T.mates[pick(5) % T.mates.length], nook: T.nook[pick(6) % T.nook.length] };
    c.rules = T.twist + '\n' + T.rules(c); return day ? T.daily(c) : T.yearly(c);
  }
  function form(n, { born = null, day = null, free = false } = {}) { // Claude의 답이 지킬 틀(JSON 스키마). 문장 수와 칸의 차례를 여기서 정해 두면 앞부분이 늘 먼저 오고 빠지는 글이 없다
    const L = A().aim(day), S = k => ({ type: 'string', description: L[k] || L.year }), box = p => ({ type: 'object', properties: p, required: Object.keys(p), additionalProperties: false }), rows = k => box(Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i + 1), S(k)])));
    const o = box({ head: S('head'), lines: rows('line'), item: S('item'), next: rows('next'), ...Object.fromEntries(['sum', 'when', 'mate', 'todo', ...(born ? ['me', ...(day ? ['mood', 'people', 'task', 'rest'] : ['spring', 'summer', 'fall', 'winter'])] : [])].map(k => [k, S(k)])) });
    return free ? { anyOf: [o, box({ care: { type: 'boolean' } }), box({ no: { type: 'boolean' } })] } : o;
  }
  const rows = x => Array.isArray(x) ? x : x && typeof x === 'object' ? Object.keys(x).sort((a, b) => a - b).map(k => x[k]) : []; // {"1":"...","2":"..."}도 ["...","..."]도 받는다
  const fits = (x, [a, b]) => x.length >= a && x.length <= b;
  const tidy = x => typeof x === 'string' ? A().soft.reduce((t, [a, b]) => t.replace(a, b), x).replace(/<\/?[a-z][^<>]{0,20}>/gi, ' ').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').replace(/[}\]\s]+$/, '').replace(/^([^“"]*)[”"]$/, '$1').replace(/[.。]([!?！？])$/, '$1').trim() : '', bare = x => tidy(x).replace(/[.。]$/, ''), odd = (why, text) => { throw { code: 'odd', why, text }; };
  const clean = (T, all) => { if (!T.pure(all)) odd('고른 언어가 아님', all); const bad = [['겁', 'fear'], ['건강', 'care'], ['큰 결정', 'big'], ['장담', 'trust']].find(([, k]) => T.bad[k].test(all)); if (bad) odd(bad[0], all); };
  function front(j, deep, want) { // 먼저 오는 앞부분(제목, 세 줄, 행운템)의 검사. 이것만 통과하면 나머지를 기다리지 않고 보여 준다. 카드와 영상에 실리는 글도 이것이 전부다
    const T = A(), Z = T.size, S = WORDS.t.split || '', leak = deep ? T.leak(deep) : [], o = { head: tidy(j.head).replace(/^["'“「『]|["'”」』]$/g, '').replace(/[.。]$/, ''), lines: rows(j.lines).map(tidy), item: bare(j.item) }; o.body = o.lines.join(S);
    if (o.lines.length !== want || o.lines.some(x => !fits(x, Z.line))) odd('줄 수나 길이'); if (leak.some(x => (o.head + o.body + o.item).includes(x))) odd('카드에 실릴 글에 띠나 별자리'); if (!fits(o.head, Z.head) || !fits(o.body, Z.body) || !fits(o.item, Z.item)) odd('길이');
    clean(T, [o.head, ...o.lines, o.item].join(' ')); if (T.shape.test(o.body)) odd('모양 이야기가 섞임', o.body); return o; // 모양 이야기는 화면이 잰 값으로 따로 적는다. 글에 섞이면 어긋날 수 있어 받지 않는다
  }
  const NONE = { next: null, sum: '', when: '', mate: '', todo: '', more: null }; // 긴 글이 없는 점괘
  function sofar(t) { // 아직 쓰는 중인 답에서 앞부분만 꺼낸다. 다 안 왔으면 null
    const Q = '"(?:[^"\\\\]|\\\\.)*"', at = (k, v) => { const m = new RegExp(`"${k}"\\s*:\\s*(${v})`).exec(t); return m && m[1]; }, h = at('head', Q), l = at('lines', `\\[\\s*${Q}(?:\\s*,\\s*${Q})*\\s*\\]|\\{\\s*"\\d+"\\s*:\\s*${Q}(?:\\s*,\\s*"\\d+"\\s*:\\s*${Q})*\\s*\\}`), i = at('item', Q); if (!h || !l || !i) return null; try { return JSON.parse(`{"head":${h},"lines":${l},"item":${i}}`); } catch (e) { return null; }
  }
  function check(t, deep, want = 3, soft = false, day = false) { // 읽어 보고, 약속을 어긴 점괘는 보여 주지 않는다. soft: 두 번째 답이거나 앞부분을 이미 보여 줬으면 길이가 안 맞는 긴 글만 빼고 받는다. deep: 띠와 별자리를 보낸 물음이면 그 자료
    const T = A(), Z = T.size, a = t.indexOf('{'), b = t.lastIndexOf('}'); let j; try { j = JSON.parse(t.slice(a, b + 1)); } catch (e) { odd('형식'); } if (j && j.care === true) throw { code: 'care' }; if (j && j.no === true) throw { code: 'topic' };
    const o = front(j, deep, want), leak = deep ? T.leak(deep) : []; o.more = deep ? { me: tidy(j.me), year: (day ? [j.mood, j.people, j.task, j.rest] : [j.spring, j.summer, j.fall, j.winter]).map(x => T.tidy(tidy(x))) } : null;
    let L = { next: rows(j.next).map(tidy), sum: tidy(j.sum), when: bare(j.when), mate: bare(j.mate), todo: tidy(j.todo) }; if (!(L.next.length === want && L.next.every(x => fits(x, Z.next)) && fits(L.sum, day ? Z.sumday : Z.sum) && fits(L.when, Z.when) && fits(L.mate, Z.mate) && fits(L.todo, Z.todo))) L = null; // 점괘를 길게 해 주는 글. 길이가 하나라도 크게 어긋나면 없는 것으로 본다
    const all = [...(L ? [...L.next, L.sum, L.when, L.mate, L.todo] : []), ...(deep ? [o.more.me, ...o.more.year] : [])].join(' ');
    if (!L && !soft) odd('긴 글의 길이'); Object.assign(o, L || { next: null, sum: '', when: '', mate: '', todo: '' }); if (L && leak.some(x => (L.next.join() + L.sum + L.mate).includes(x))) odd('긴 글에 띠나 별자리'); if (L && T.shape2.test(L.next.join(' ') + ' ' + L.sum + ' ' + L.todo)) odd('긴 글에 모양 이야기', all);
    if (deep && (!fits(o.more.me, Z.me) || o.more.year.some(x => !fits(x, Z.year)))) odd('자세한 점괘'); if (all.trim()) clean(T, all); return o;
  }
  let link = null; const open = () => link || (link = typeof window !== 'undefined' && window.claude && window.claude.use ? window.claude.use('sample').catch(() => null) : Promise.resolve(null)); // 화면이 열릴 때 미리 이어 둔다
  async function call(text, signal, onText) { const sample = await open(); if (!sample) throw { code: 'absent' }; const asked = sample(text, { model: MODEL, modelTier: 'quick', effort: 'low', cache: false, signal, ...(onText ? { onText: x => onText(x.text) } : {}) }), gone = signal && new Promise((_, no) => { const cut = () => no({ code: 'cancelled' }); signal.aborted ? cut() : signal.addEventListener('abort', cut, { once: true }); }); // 그만 기다리기로 하면 답이 없어도 바로 돌아온다
    const { text: t, modelApplied } = await (gone ? Promise.race([asked, gone]) : asked); return { t, model: modelApplied || null }; }
  /* ---------- 공개판: 서버에게 묻기 ---------- */
  // 이 화면에서만 공유하는 난수. 새로고침하면 바뀌고 저장소에 남지 않는다.
  function me() {
    if (!session.id && typeof crypto !== 'undefined') session.id = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join('');
    return session.id || '';
  }
  function forLanguage(id) {
    const t = WORDS.get(id);
    if (!API || !t) throw new Error('Unavailable language');
    return createFortune(READING, { lang: id, t }, session);
  }
  function pack(r, ball, { topic, born = null, recent = [], tone = 0, day = null }) { const L = r.crack.longest, p = r.pieces, B = WORDS.t.birth; // 서버로 가는 것은 이것이 전부다
    return { v: 1, lang: WORDS.lang, me: me(), topic: topic.id, text: topic.id === 'free' ? wash(topic.text) : '', ball: ball.id, tone, recent, shape: { seed: r.seed, girth: r.girth, wax: r.wax, pieces: { total: p.total, tiny: p.tiny, stuck: p.stuck, largestFallen: p.largestFallen }, crack: L ? { length: L.length, bend: L.bend, angleDeg: L.angleDeg } : null },
      born: born ? [B.animal.indexOf(born.animal), B.star.indexOf(born.star)] : null, day: day ? { m: day.m, d: day.d, w: WORDS.t.day.week.indexOf(day.week), off: !!day.off, part: day.part, last: day.last || '' } : null }; }
  async function serve(job, signal, onText) { // 글이 오는 대로 onText(지금까지의 글)를 부른다. 못 받으면 call()과 같은 { code }
    const cut = c => ({ code: signal && signal.aborted ? 'cancelled' : c }); let res; try { res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(job), signal }); } catch (e) { throw cut('offline'); }
    if (!res.ok || !res.body) { let c = 'other'; try { c = (await res.json()).code || c; } catch (e) {} throw cut(c); }
    const from = res.body.getReader(), D = new TextDecoder(); let buf = '', t = '', stop = null, model = null, broken = false;
    const take = line => { if (!line.startsWith('data:')) return; let e; try { e = JSON.parse(line.slice(5)); } catch (x) { return; } if (e.type === 'message_start') model = e.message && e.message.model || null; else if (e.type === 'content_block_delta' && e.delta && e.delta.type === 'text_delta') { t += e.delta.text; if (onText) onText(t); } else if (e.type === 'message_delta' && e.delta && e.delta.stop_reason) stop = e.delta.stop_reason; else if (e.type === 'error') broken = true; };
    for (;;) { let x; try { x = await from.read(); } catch (e) { throw cut('cut'); } if (x.done) break; buf += D.decode(x.value, { stream: true }); let i; while ((i = buf.indexOf('\n')) >= 0) { take(buf.slice(0, i).trim()); buf = buf.slice(i + 1); } }
    if (stop === 'refusal') throw { code: 'refused' }; if (broken || !stop) throw cut('cut'); return { t, model };
  }
  async function ask(r, ball, o) { // 약속을 어긴 글이 오면 말투를 바꿔 한 번만 더 묻는다. o.onPart: 앞부분이 다 오면 { ..., part: true }로 먼저 알려 준다. 한 번 보여 준 앞부분은 끝까지 바뀌지 않는다
    const N = A().tone.length, from = o.tone === undefined ? Math.floor(Math.random() * N) : o.tone, want = READING.clues(r).length;
    for (let k = 0; ; k++) {
      const tone = (from + k * 5) % N; let first = null, shut = !o.onPart; const peek = t => { if (first || shut) return; const j = sofar(t); if (!j) return; try { first = front(j, o.born, want); } catch (e) { shut = true; return; } o.onPart({ ...first, ...NONE, part: true, model: null, tone }); };
      let t, model; try { ({ t, model } = await (API ? serve(pack(r, ball, { ...o, tone }), o.signal, peek) : call(prompt(r, ball, { ...o, tone }), o.signal, peek))); } catch (e) { if (first && e && e.code !== 'cancelled' && e.code !== 'refused') return { ...first, ...NONE, model: null, tone }; throw e; } // 뒷부분이 끊겨도 이미 보여 준 앞부분은 남는다
      try { return { ...check(t, o.born, want, k > 0 || !!first, !!o.day), ...first, model, tone }; } catch (e) { if (first) return { ...first, ...NONE, model, tone }; if (e.code !== 'odd' || k) throw e; }
    }
  }
  const ALIKE = { not_declared: 'absent', capability_disabled: 'absent', capability_removed: 'absent' };
  const sorry = e => { const S = WORDS.t.sorry, c = e && e.code, [head, body, again] = S[ALIKE[c] || c] || S.other; return { head: c === 'rate_limited' && e.reason === 'usage_limit' ? S.usage : head, body, again: !!again }; };
  return { ask, forLanguage, open: () => API ? null : open(), prompt, form, pack, facts, check, sofar, front, look, wash, hurt, sorry, topicOf, idOf, TOPIC, MODEL, server: !!API }; // server: 허락 창이 없는 공개판인지
});
