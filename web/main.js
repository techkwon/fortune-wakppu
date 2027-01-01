/* 포춘 왁뿌: 화면 흐름. 운세 고르기와 준비 → 10초 → 멈춤 → 기록·점괘 → (성공하면) 새 볼로 놀기 → 준비
   mode: 'year' 2027 운세(몇 번이든), 'day' 같은 볼에 도장은 하루 하나, 'challenge' 시청자 도전 */
{
  'use strict';
  const $ = id => document.getElementById(id), { Game, readShape, BALLS } = WakCore, { Save, GOAL, GREAT, box } = WakSave, M = () => WakWords.t.main, UI = () => WakWords.t.play, creator = () => WakCreator.strings[WakWords.lang], RARE = n => WakWords.t.rare[n], GROUP = g => WakWords.t.groups[g], cv = /** @type {HTMLCanvasElement} */ ($('c')), body = document.body, num = $('num');
  const LIMIT = 10, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, snd = new WakSound.Sound(), music = new WakMusic.Music(), fx = new WakFx.Fx(), save = new Save(), daily = new WakDaily.Daily(save), keep = box.set, TRACK = { '처음 볼': 'play-first', 과일: 'play-fruit', 동물: 'play-animal', 사물: 'play-thing', 행운: 'play-thing', 잔치: 'play-fruit', 자연: 'play-animal', '숨은 볼': 'play-animal', 주인공: 'play-animal' };
  const api = window.wakppu = { result: null, got: null, fortune: null, onResult: null, stats: {}, score: null, why: null, omen: null, only: null, look: null };
  const LEAD = BALLS.find(b => b.lead).id, byId = id => BALLS.find(b => b.id === id), rand = (a, b) => a + Math.random() * (b - a), seed = () => crypto.getRandomValues(new Uint32Array(1))[0] >>> 1; fx.calm = calm;
  let view, game, ball = byId(save.has(box.get('ball')) ? box.get('ball') : LEAD), turn = Math.random() * 3 | 0, phase = 'ready', t0 = 0, next = null, shown = -1, slow = 1, acc = 0, prev = 0, clock = 0, buzz = 0, dpr = Math.min(2, devicePixelRatio || 1), slowFrames = 0, paused = false, playStart = 0;
  let mode = 'year', rec = null, mine = null, dayReel = null, dayT = 0, punch = 0, stopT = 0, boomT = 0, wordT = 0, lost = 0, tier = 0, koT = 0, drop = null, asking = null, round = 0, lastHit = [0, 0], seen = -1;
  let challenge = null, tone = -1;
  const tokenInput = /** @type {HTMLInputElement} */ ($('token'));
  const preferred = () => {
    const saved = WakFortune.topicOf(box.get('topic'));
    return saved && saved.id !== 'free' ? saved : WakFortune.topicOf('all');
  };
  let topic = preferred(), born = null, newBall = false; try { born = WakBirth.clean(JSON.parse(box.get('born'))); } catch (e) {}
  const DW = () => WakWords.t.day, isDay = () => mode === 'day', today = () => WakDaily.date(rec.d); mine = ball; // mine: 2027 운세에서 쓰던 볼. rec: 오늘의 기록
  const debut = () => !!ball.lead && mode === 'year' && box.get('lead') !== '2'; let clear = false; // debut: 2027년의 주인공 적양을 아직 못 깬 손님인가. clear: 지금 판이 그 첫 판인가
  const cam = { size: .86, cy: -.14, lift: .24 }, aim = { ...cam };

  function set(p) {
    if (p === 'result' && phase !== p) $('sheet').scrollTop = 0;
    phase = p; body.dataset.phase = p; t0 = clock;
  }
  function paint(s) { const st = document.documentElement.style; for (const k of ['bg', 'ink', 'text', 'sheet', 'on']) st.setProperty('--' + k, s[k]); $('deco').innerHTML = WakDeco.svg(s); view.scene(s); }
  const pic = id => 'thumbs/' + id + '.webp';

  /* ---------- 준비 ---------- */
  function count() {
    const total = save.own.length + '/' + BALLS.length;
    $('count').textContent = total;
    $('bookb').setAttribute('aria-label', WakWords.t.ui.book + ' ' + total);
  }
  function cycle(step) {
    if (phase !== 'ready' || covered() || isDay() || challenge || guide.on || drop) return;
    snd.wake(); snd.play('sys', 'tap');
    const ids = save.own, i = ids.indexOf(ball.id);
    toYear(byId(ids[(i + step + ids.length) % ids.length]));
  }
  $('previous').onclick = () => cycle(-1);
  $('next').onclick = () => cycle(1);
  $('practice').onclick = () => { snd.wake(); guide.start(ball.id); };
  $('start').onclick = () => {
    if (phase !== 'ready' || covered() || drop || (isDay() && rec.done)) return;
    if (isDay() && rec.d !== daily.key) return toDay();
    snd.wake(); cv.focus({ preventScroll: true }); game.played = 0; game.open = true; intro();
  };

  /* ---------- 운세 고르기 ---------- */
  const icons = {
    all: '<path fill="#ffd94f" stroke="#a85921" d="m16 2 4.5 9 10 1.4-7.2 7 1.7 10-9-4.7-9 4.7 1.7-10-7.2-7 10-1.4Z"/><path stroke="#fff9c1" d="m15 10-2 4-5 .7"/>',
    money: '<circle cx="16" cy="16" r="13" fill="#ffb536" stroke="#aa5a18"/><circle cx="16" cy="16" r="10" fill="#ffdc58" stroke="#ffef90"/><path stroke="#b96c12" d="m16 9 5 7-5 7-5-7Z" fill="#f29525"/>',
    health: '<path fill="#64d6a7" stroke="#247558" d="M11 4h10v7h7v10h-7v7H11v-7H4V11h7Z"/><path stroke="#d9ffea" d="M14 8v6H8"/>',
    love: '<path fill="#ff7490" stroke="#b33257" d="M16 29C11 25 2 19 2 12a7.8 7.8 0 0 1 14-5 7.8 7.8 0 0 1 14 5c0 7-9 13-14 17Z"/><path stroke="#ffe2df" d="M7 13q0-4 4-4"/>',
    free: '<path stroke="#7d51a2" fill="#dec2ff" d="M4 28l2-9L22 3q2-2 4 0l3 3q2 2 0 4L13 26Z"/><path fill="#fff0c2" stroke="#7d51a2" d="m4 28 2-9 7 7Z"/><path stroke="#7d51a2" d="m19 6 7 7"/>'
  };
  function topics() {
    const el = $('topics');
    if (!el.childElementCount) for (const t of WakFortune.TOPIC) {
      const b = document.createElement('button');
      b.dataset.id = t.id;
      b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 32 32">' + icons[t.id] + '</svg><span></span>';
      b.onclick = () => { snd.wake(); snd.play('sys', 'tap'); if (t.id === 'free') askFree(); else choose(t); };
      el.append(b);
    }
    for (const b of el.children) {
      const id = b.dataset.id;
      b.lastElementChild.textContent = id === 'free' ? UI().free : WakFortune.topicOf(id).name;
      b.setAttribute('aria-pressed', topic.id === id);
    }
  }
  function choose(t) { topic = t; if (t.id !== 'free') keep('topic', t.id); topics(); hint(); if (phase === 'ready') { const h = $('hint'); h.className = ''; void h.offsetWidth; h.className = 'beat'; home(); } } // 직접 적은 글은 저장하지 않는다
  function hint() {
    const D = isDay(), done = D && rec.done, W = DW();
    $('strip').hidden = D || !!challenge; $('days').hidden = !D;
    $('topics').hidden = $('choices').hidden = !!(done && rec.f);
    $('toneb').querySelector('span').textContent = tone < 0 ? creator().tone : creator().voices[WakCreator.tones.indexOf(tone)];
    $('start').hidden = !!done; $('again').hidden = !done; modes();
    $('birthb').querySelector('span').textContent = born ? M().born(...who(born)) : UI().birth;
    body.dataset.lead = ball.lead ? 1 : 0; $('practice').hidden = box.get('lead') === '2'; // 튜토리얼 단추는 적양을 깰 때까지만 깜빡인다
    $('tag0').textContent = debut() && topic.id !== 'free' ? WakWords.t.guide.lead : challenge ? creator().target(challenge.target) : done ? (rec.f ? W.got : W.leftsay) : topic.id === 'free' ? topic.text : newBall ? (D ? W.fresh : M().fresh(RARE(ball.rare))) : ball.lead && !D ? WakWords.t.guide.badge : '';
    $('hint').textContent = done ? (rec.f ? rec.f.head : W.left) : ball.name;
    $('again').textContent = done && rec.f ? W.again : W.take;
    $('tagline').textContent = D ? W.date(today()) + ' · ' + WakWords.t.mode.day : creator().intro;
  }
  const who = o => { const x = WakBirth.say(o); return [x.animal, x.star]; };
  const label = () => topic.id === 'free' ? topic.text : topic.luck, labelOf = x => WakFortune.idOf(x) === 'free' ? DW().free : WakFortune.topicOf(WakFortune.idOf(x)).luck, tagline = l => { $('tag').textContent = `${isDay() ? DW().date(today()) + ' ' + (l || label()) : WakWords.t.year.tag(label())} · ${ball.name}`; $('item').firstElementChild.textContent = isDay() ? DW().item : WakWords.t.year.item; };

  /* ---------- 덮는 화면: 생년월일, 직접 적기, 도움받을 곳 ---------- */
  const OVER = ['studio', 'voices', 'invite', 'paused', 'book', 'birth', 'free', 'care', 'card', 'rule', 'tongue', 'about'], covered = () => OVER.some(k => !$(k).hidden); let sex = '', after = null;
  let returnFocus = null, wipeUntil = 0, wipeTimer = 0;
  function disarm() {
    wipeUntil = 0; clearTimeout(wipeTimer); $('wipe').textContent = M().wipe;
  }
  function releaseAll() {
    for (const id of held.keys()) game.release(id);
    held.clear();
  }
  function cover(id) {
    if (!covered()) returnFocus = document.activeElement;
    for (const k of OVER) $(k).hidden = k !== id;
    const el = $(id);
    el.scrollTop = 0; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    if (!el.hasAttribute('data-a') && el.querySelector('h2')) el.setAttribute('aria-label', el.querySelector('h2').textContent);
    disarm(); releaseAll(); guide.hush();
    for (const node of document.querySelectorAll('main > *')) node.toggleAttribute('inert', node !== el && node.id !== 'full');
    const first = el.querySelector('input,button:not([hidden]),a');
    if (first instanceof HTMLElement) first.focus({ preventScroll: true });
  }
  function uncover() {
    if (!covered()) return;
    if (!$('studio').hidden) sharing.closeStudio();
    tokenInput.value = '';
    disarm();
    for (const k of OVER) $(k).hidden = true;
    for (const node of document.querySelectorAll('main > [inert]')) node.removeAttribute('inert');
    $('day').value = $('wish').value = ''; $('seen').textContent = $('why').textContent = ''; sex = ''; after = null;
    if (returnFocus?.isConnected && returnFocus !== body) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }
  function pause() {
    if (paused || guide.on || !['intro','play'].includes(phase)) return;
    paused = true; cover('paused'); music.stop(.04);
    $('resume').focus({ preventScroll: true });
  }
  function resume() {
    if (!paused || document.hidden || $('resume').hasAttribute('disabled')) return;
    paused = false; prev = performance.now(); playStart = prev - 1000 * game.played; uncover(); snd.wake();
    if (phase === 'play') music.play(TRACK[ball.group], () => game.played);
    cv.focus({ preventScroll: true });
  }
  $('pause').onclick = pause;
  $('resume').onclick = resume;
  // 원한 순간에만 다시 요청한다. 이미 끝낸 판의 보상이나 도장은 건드리지 않는다.
  function voices(redraw) {
    const c = creator(), group = $('voiceset');
    group.textContent = ''; $('tonehint').hidden = !redraw;
    WakCreator.tones.forEach((value, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = c.voices[i]; b.setAttribute('aria-pressed', tone === value);
      b.onclick = () => {
        tone = value; uncover(); snd.play('sys', 'tap');
        if (!redraw) { hint(); return; }
        if (isDay() && !daily.current(rec)) return toDay();
        if (isDay()) topic = WakFortune.topicOf(rec.label) && rec.label !== 'free' ? WakFortune.topicOf(rec.label) : topic.id === 'free' ? topic : preferred();
        round++; read(api.result); guard();
      };
      group.append(b);
    });
    cover('voices');
  }
  $('toneb').onclick = () => voices(false);
  $('retell').onclick = () => { if (!asking && performance.now() >= guardT && api.fortune) voices(true); };

  function invite(token = '') {
    if (phase !== 'ready' || guide.on || drop) return;
    $('challengeError').textContent = ''; tokenInput.value = token;
    cover('invite'); if (!token) $('token').focus();
  }
  function join() {
    const data = WakCreator.parse(tokenInput.value, BALLS.length);
    if (!data) { $('challengeError').textContent = creator().invalid; return; }
    uncover(); challenge = data; mode = 'challenge';
    fresh(BALLS[data.no - 1]);
  }
  function linked() {
    const hash = location.hash;
    if (!hash.startsWith('#play=') || covered() || phase !== 'ready') return;
    history.replaceState(null, '', location.pathname + location.search);
    invite(hash.slice(6));
  }
  $('m-challenge').onclick = () => invite();
  $('join').onclick = join;
  $('token').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); join(); } };
  window.addEventListener('hashchange', linked);
  function pickSex(v) { sex = v; for (const b of $('sex').children) b.setAttribute('aria-pressed', b.dataset.v === v); }
  function askBirth() { cover('birth'); $('day').value = ''; pickSex(''); $('seen').className = 'live'; $('seen').textContent = born ? M().now(...who(born)) : ''; $('forget').hidden = !born; $('day').focus({ preventScroll: true }); }
  const seenDay = () => { const p = WakBirth.parse($('day').value), el = $('seen'), n = $('day').value.replace(/\D/g, '').length; el.className = 'live'; if (p.why === undefined) { const { out, before } = WakBirth.read(p, ''); el.textContent = M().seen(p.y, p.m, p.d, ...who(out), before); } else el.textContent = n >= 8 ? p.why : ''; return p; };
  function birthDone() { const p = seenDay(); if (p.why !== undefined) { if (!p.why && born) return uncover(); $('seen').textContent = p.why || M().eight; $('seen').className = 'live bad'; return; } born = WakBirth.read(p, sex).out; keep('born', JSON.stringify(born)); uncover(); hint(); snd.play('sys', 'word'); }
  $('birthb').onclick = () => { snd.wake(); snd.play('sys', 'tap'); askBirth(); }; $('day').oninput = seenDay; $('dayok').onclick = birthDone; for (const b of $('sex').children) b.onclick = () => pickSex(b.dataset.v);
  $('forget').onclick = () => { born = null; box.del('born'); { const x = daily.peek(); if (x && x.who) { delete x.who; if (x.f) x.f.more = null; daily.keep(x); if (rec && rec.d === x.d) rec = x; } } $('forget').hidden = true; $('seen').className = 'live'; $('seen').textContent = M().gone; hint(); };
  function askFree(then) { cover('free'); after = then || null; $('why').textContent = ''; $('wish').value = topic && topic.id === 'free' ? topic.text : ''; $('wish').focus({ preventScroll: true }); }
  function freeDone(text) { const x = WakFortune.look(text); if (x.care) return care(x.care); if (x.why) { $('why').textContent = x.why; $('why').className = 'live bad'; return; } const f = after; uncover(); choose({ ...WakFortune.topicOf('free'), text: x.text }); snd.play('sys', 'word'); if (f) f(); }
  function helpers(t) { // 도움받을 수 있는 곳. 전화번호는 나라마다 공식 누리집에서 확인한 것만 언어 파일에 적는다
    const C = t.care, el = $('care').firstElementChild, mk = (k, x, c) => { const e = document.createElement(k); if (x) e.textContent = x; if (c) e.className = c; return e; }; el.textContent = ''; el.lang = t.html; const u = mk('ul'), ok = mk('button', C.back, 'yes'); el.append(mk('h2', C.title), mk('p', C.say), u, mk('p', C.now), ok); for (const [n, name, note] of C.list) { const li = mk('li', '', n.length > 5 ? 'long' : ''), a = mk('a', n), p = mk('p'); a.href = 'tel:' + n.replace(/[^\d+]/g, ''); p.append(mk('b', name), note); li.append(a, p); u.append(li); } ok.id = 'careok'; ok.onclick = () => { uncover(); if (phase === 'ready' || phase === 'result') music.play('lobby'); };
  }
  function about() { const A = WakWords.t.about, el = $('about').firstElementChild, more = document.createElement('a'), mk = (k, x, c) => { const e = document.createElement(k); e.textContent = x; if (c) e.className = c; return e; }, ok = mk('button', A.back, 'yes'); el.textContent = ''; el.append(mk('h2', A.title)); for (const [h, p, live] of A.say) if (!live || WakFortune.server) el.append(mk('h3', h), mk('p', p)); ok.type = 'button'; ok.onclick = () => { snd.play('sys', 'tap'); cover('book'); }; el.append(ok); if (WakFortune.server) { more.textContent = A.guide; more.href = WakWords.path(WakWords.lang) + 'guide/'; more.className = 'more'; el.append(more); } cover('about'); } // 누가 쓰고, 무엇을 보내고, 무엇이 남는지
  function care(id) { helpers(WakWords.t); if (id && WakWords.t.html.slice(0, 2) !== id) WakWords.load(id === 'zh' ? 'zh-Hans' : id).then(helpers, () => {}); uncover(); topic = preferred(); topics(); hint(); music.stop(.4); cover('care'); } // 점괘도 농담도 하지 않고, 이야기를 들어 줄 곳만 보여 준다. 적은 글이 다른 언어면 그 언어의 안내를 보여 준다
  $('wishok').onclick = () => freeDone($('wish').value); for (const b of document.querySelectorAll('.shut')) b.onclick = uncover;
  for (const [k, f] of [['day', birthDone], ['wish', () => freeDone($('wish').value)]]) $(k).addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); f(); } });

  function fresh(b, won) { // 새 판, 새 장면. won: 방금 뽑은 볼
    round++; if (asking) { asking.abort(); asking = null; } omen.stop(); proof.stop(); const D = isDay(); if (b !== ball) { ball = b; next = null; } if (!D && !challenge) { mine = b; keep('ball', b.id); } newBall = D ? !rec.had && !rec.done : !b.lead && (!!won || save.unseen.includes(b.id)); clear = false; if (!D && !challenge) save.see(b.id);
    const old = D && rec.done ? WakCore.unpack(ball, rec.pack) : null; if (D && rec.done && !old) { rec.done = rec.f = null; rec.redo = true; } // 접어 둔 모양을 못 읽으면 오늘 몫을 다시 부수게 한다
    game = challenge ? new Game(ball, challenge.seed) : old || (next && next.ball === ball ? next : new Game(ball, seed())); next = null; turn = D ? today().d + today().m : turn + 1; api.result = api.got = api.fortune = api.score = api.why = null; $('grade').hidden = $('verscore').hidden = $('retained').hidden = true; if (old) { const x = api.result = readShape(game, null); x.name = WakReading.shape(x); api.got = rec.done; }
    view.load(game); paint(ball.scenes[turn % ball.scenes.length]); snd.warm(ball.id); fx.clear(); $('words').textContent = '';
    game.sv = 2.6; game.ov = [0, 2.2, 0]; if (!old) game.yaw = calm ? 0 : won ? .5 : -.26; slow = 1; acc = 0; shown = -1; tier = 0; koT = 0; seen = -1; lost = 0; body.dataset.rush = body.dataset.hero = 0; punch = 0; body.dataset.hot = 0; body.dataset.wait = 0; body.dataset.bad = 0; deep(null); sharing.forget(); $('share').hidden = $('shorts').hidden = $('retell').hidden = true; $('share').classList.remove('call'); $('sheet').classList.remove('open');
    num.hidden = true; num.className = ''; num.style.fontSize = '';
    const T = $('title'); T.textContent = '';
    for (const part of WakWords.t.name.two) {
      const span = document.createElement('span'); span.textContent = part; T.append(span);
    }
    T.hidden = false;
    $('hint').className = $('topics').className = ''; topics(); hint(); count(); stamps(); set('ready'); home();
    if (!won) music.play('lobby');
  }

  function meet(fall) { // 2027년의 주인공 적양을 세운다. fall: 튜토리얼이 끝난 뒤에는 하늘에서 통 떨어진다
    challenge = null; mode = 'year'; keep('mode', 'year'); if (!box.get('lead')) keep('lead', '1'); turn = -1; /* 늘 첫 장면 */ fresh(byId(LEAD), !!fall); if (!fall) return; drop = calm ? null : { y: 2.1, v: 0 }; if (!drop) land();
  }

  /* ---------- 오늘의 운세 ---------- */
  function modes() { const W = WakWords.t.mode, D = isDay(), done = daily.done, b = $('m-day'); $('mode').setAttribute('aria-label', W.label); $('m-year').textContent = W.year; b.firstElementChild.textContent = W.day; b.className = done ? 'done' : 'new'; b.lastElementChild.innerHTML = done ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.6 4.6L19 7.6"/></svg>' : ''; b.setAttribute('aria-label', W.day + (done ? ', ' + DW().got : '')); $('m-challenge').setAttribute('aria-pressed', !!challenge); $('m-year').setAttribute('aria-pressed', !D && !challenge); b.setAttribute('aria-pressed', D); }
  function stamps() { // 도장판: 부순 날마다 그 볼이 찍힌다. 끊겨도 줄지 않는다
    if (!isDay()) return; const D = daily.days, W = DW(), el = $('days').firstElementChild, N = WakDaily.CARD, full = D.card.length >= N && !rec.done, card = full ? [] : D.card; el.textContent = ''; for (let i = 0; i < N; i++) { const li = document.createElement('li'), x = card[i]; if (x) { const im = new Image(), t = document.createElement('span'), k = WakDaily.date(x[0]); im.src = pic(x[1]); im.alt = byId(x[1]).name; t.textContent = `${k.m}.${k.d}`; li.append(im, t); if (x[0] === rec.d) li.className = 'now'; } else if (i === N - 1) { li.className = 'gift'; li.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4.5 11h15v9h-15zM3.5 7.5h17V11h-17zM12 7.5V20M12 7.5C9 7.5 7.4 6.4 7.8 4.9S11 4 12 7.5c1-3.5 3.8-4.1 4.2-2.6S15 7.5 12 7.5z"/></svg>'; } el.append(li); }
    $('days').lastElementChild.textContent = save.locked.length || card.length >= N ? W.stamp(D.n, N - card.length) : W.stampAll(D.n);
  }
  function toYear(b) { challenge = null; mode = 'year'; keep('mode', 'year'); fresh(b || mine); }
  function toDay() { // 오늘 처음이면 볼을 뽑는 장면부터
    challenge = null; mode = 'day'; keep('mode', 'day'); rec = daily.today(); if (rec.seen) return fresh(byId(rec.id)); rec.seen = true; daily.keep(rec); round++; const W = DW(); $('spinsay').textContent = W.draw; $('odds').textContent = W.pool(BALLS.length); const my = round; roll(BALLS.map(b => b.id), rec.id, 21, () => setTimeout(() => { if (my === round) open(rec.id); }, 420)); }
  $('m-year').onclick = () => { snd.wake(); if ((!isDay() && !challenge) || phase !== 'ready') return; snd.play('sys', 'tap'); toYear(); }; $('m-day').onclick = () => { snd.wake(); if (isDay() || phase !== 'ready') return; snd.play('sys', 'tap'); if (guide.on) return guide.end(true); toDay(); };
  function enter() { snd.wake(); if (!isDay()) return; if (!daily.current(rec)) return toDay(); if (rec.f) { snd.play('sys', 'word'); return reopen(); } snd.play('sys', 'tap'); round++; music.stop(.1); $('title').hidden = true; dayActs(null); measure(api.result, rec.done); $('note').textContent = ''; tell(api.result); guard(); } // 부순 볼이나 단추를 누르면 점괘를 다시 펼치거나 이어서 받는다
  $('again').onclick = enter;
  function dayActs(gift) { const W = DW(); if (gift) { act('go', UI().use, () => { mode = 'year'; keep('mode', 'year'); open(gift); }, 'win'); act('alt', W.toYear, () => toYear(ball)); } else { act('go', W.toYear, () => toYear(ball)); act('alt', W.home, toDay); } }
  function reopen() { // 오늘 받은 점괘를 그대로 다시 펼친다. 새로 묻지 않는다
    const r = api.result, f = api.fortune = rec.f; round++; $('title').hidden = true; dayActs(null); measure(r, rec.done); tagline(labelOf(rec.label)); $('note').textContent = DW().next; set('result'); body.dataset.wait = body.dataset.bad = 0; $('body').textContent = ''; $('head').textContent = f.head; $('lucky').textContent = f.item; proof.show(r, f); proof.seal(); proof.all(); if (f.more && rec.who) deep(f.more, rec.who); $('share').hidden = $('shorts').hidden = false; $('retell').hidden = !api.fortune; void $('sheet').offsetWidth; $('sheet').classList.add('open'); view.unline(); music.play('lobby'); guard(); lay(); }
  function enroll(own, then) { // 처음 만난 볼이 도감에 올라가는 순간
    const my = round, W = DW(), el = $('reg'), [im, a, b] = el.children; set('reg'); im.src = pic(ball.id); a.textContent = W.reg; b.textContent = `${ball.name} · ${ball.group === '숨은 볼' ? GROUP(ball.group) : RARE(ball.rare)}`; el.hidden = false; el.className = ''; void el.offsetWidth; el.className = calm ? 'still' : 'go'; snd.play('sys', 'tada'); hum(50); fx.party([...ball.fx.c, '#ffffff', '#ffe14d'], 1.2, 60 + ball.rare * 24); let over = false; const end = () => { if (over || my !== round) return; over = true; el.hidden = true; $('count').textContent = `${save.own.length}/${BALLS.length}`; then(); }; el.onclick = () => { if (clock - t0 > .5) end(); };
    setTimeout(() => { if (my !== round || over) return; $('count').textContent = `${save.own.length}/${BALLS.length}`; b.textContent = W.regsay(own, BALLS.length); snd.play('sys', 'stamp'); hum(30); const k = $('bookb'); k.classList.remove('pop'); void k.offsetWidth; k.classList.add('pop'); }, 1150); setTimeout(end, 2100); }

  /* ---------- 10초 ---------- */
  function intro() { // 승부가 시작되는 짧은 연출. 또 누르면 바로 시작한다
    $('title').hidden = true; music.stop(.05); if (calm) return begin(); set('intro'); home(); $('vsa').textContent = ball.name; for (const [k, m] of [['vsa', 43], ['vsb', 26]]) $(k).style.fontSize = `min(12vw,56px,${(m / WakWords.em($(k).textContent)).toFixed(1)}vw)`; const v = $('versus'); v.hidden = false; v.className = ''; void v.offsetWidth; v.className = 'go'; snd.play('sys', 'go'); game.ov = [0, 1.7, 0]; game.sv = 2.4; hum(25);
  }
  function begin() { playStart = performance.now(); $('versus').hidden = true; clear = debut(); if (clear) game.ease = .7; /* 적양과의 첫 판은 조금 무르게 */ reel = new WakFilm.Film(); if (isDay()) dayReel = { d: rec.d, seed: game.seed, reel }; game.face = undefined; $('title').hidden = true; num.hidden = false; fight.start(); set('play'); home(); tick(); if (!calm) fight.shout(M().go, '', 480); music.play(TRACK[ball.group], () => game.played); }
  function tick() { const n = Math.max(0, Math.ceil(LIMIT - game.played)); if (n === shown) return; shown = n; num.textContent = n; $('seconds').textContent = n + UI().seconds; body.dataset.hot = n <= 3 ? 1 : 0; if (n <= 3 || n === LIMIT) { num.className = ''; void num.offsetWidth; num.className = 'beat'; } }
  const goal = p => { if (challenge) return creator().target(challenge.target); if (isDay()) return DW().goal[Save.grade(p)]; const more = save.locked.length, G = M().goal; return p < GOAL ? G.less[more ? 1 : 0] : p < GREAT ? G.good[more ? 1 : 0] : p < .9 ? G.great[more > 1 ? 1 : 0] : G.full; }; // 끝에 재는 값과 같은 값을 쓴다
  function grade() {
    const peel = game.peeled, g = Save.grade(peel);
    const points = WakScore.score(Math.round(peel * 1000) / 10, fight.state.best);
    if (points !== seen) { $('livepoints').textContent = points; seen = points; }
    if (g > tier && phase === 'play') { tier = g; snd.play('sys', g > 1 ? 'great' : 'goal'); if (g < 3) fight.shout(M().grade[g]); fx.up([0, .3, 0], ['#ffffff', '#ffe14d', ball.fx.c[0]], 12 + g * 6); hum(40); } }
  function word(t, dir, must) { // 볼 뒤에서 튀어나오는 만화 소리 글자
    if (!must && clock - wordT < .5) return; wordT = clock; const w = $('words'), W = cv.clientWidth, H = cv.clientHeight; let el = [...w.children].find(x => clock - x.at > .7); if (!el) { if (w.children.length > 4) return; el = document.createElement('b'); w.append(el); }
    const a = Math.atan2(dir[1], dir[0]) + rand(-.35, .35), r = cam.size * W * .5 * Math.min(1, .52 / (W / H)), x = Math.max(W * .17, Math.min(W * .83, W / 2 + Math.cos(a) * r * 1.02)), y = Math.max(H * .13, Math.min(H * .74, H * (1 - cam.cy) / 2 + Math.sin(a) * r * 1.18)); el.at = clock; el.textContent = t; el.style.left = x + 'px'; el.style.top = y + 'px'; const tilt = rand(-15, 15); el.style.setProperty('--r', tilt + 'deg'); if (phase === 'play') reel.word(game.played, t, x / W, y / H * .85 + .03, tilt / 57.3); el.className = ''; void el.offsetWidth; el.className = 'go';
  }
  let healed = false; let tally = { combo: 0 }, hero = 0, stretch = 0; // hero: 완파한 뒤 속 캐릭터가 앞을 보고 크게 나오는 순간. 1 나오는 중, 2 폴짝
  const nose = () => { const f = ball.face; return WakCore.norm([f[0], f[1], Math.sqrt(Math.max(.05, 1 - f[0] * f[0] - f[1] * f[1]))]); };
  const stampOf = g => clear && g ? WakWords.t.guide.clear : M().grade[g];
  function bare(n) { // 적양과의 첫 판: 얼굴 쪽부터 벗겨서 절반을 꼭 넘긴다. 돌려주는 값은 벗길 자리의 코사인
    const A = game.shell.area, on = game.shell.cells.filter(c => game.on[c.id]), k = [.8, .6, .4, .2, 0, -.2, -.4, -.6].find(k => game.peeled + on.reduce((a, c) => a + (WakCore.dot(c.d, n) > k ? c.area : 0), 0) / A > GOAL + .06);
    return k === undefined ? -2 : k;
  }
  function cheer() { const H = cv.clientHeight; mid(place(H * .17, H * .88, .98)); aim.lift = .14; hero = 1; const n = nose(), w = clear ? bare(n) : .8; game.blast(c => { const k = WakCore.dot(c, n); return k > w ? (1 - k) * .3 : -1; }, .03, 1.1); game.strip(n, w, .3); } // 얼굴을 덮은 왁스는 마지막 한 방에 같이 떨어진다. 모양은 그 뒤에 읽는다
  function finish(ko) { if (!ko) game.played = LIMIT; game.stop(); held.clear(); tally = fight.end(); num.textContent = ''; body.dataset.hot = 0; slow = .3; music.stop(.03); if (!ko) { const g = clear ? Math.max(1, Save.grade(game.peeled)) : Save.grade(game.peeled); fight.shout(g ? ball.finish : M().stop, g ? 'big' : '', 900); snd.play('sys', 'over'); if (g) { fx.party([...ball.fx.c, '#ffffff', '#ffe14d'], 1.2, 30 + g * 12); if (!calm) { game.ov = [0, 2.8, 0]; game.sv += 3; } } } game.face = 0; hero = 0; healed = false; if (clear || Save.grade(game.peeled) === 3) cheer(); else game.tidy(.12); set('over'); hum(30); }

  /* ---------- 점괘 ---------- */
  function showScore(r, got) {
    const grade = $('grade'), rewards = $('rewards');
    grade.hidden = !api.got;
    if (grade.hidden) return;
    const result = api.score = WakScore.summary(r, got, tally.combo, isDay());
    $('points').textContent = result.score.toLocaleString(WakWords.lang);
    $('best').textContent = result.combo;
    $('percent').textContent = result.peel + '%';
    grade.title = UI().rule;
    rewards.hidden = !result.wins.length; rewards.textContent = UI().rewards;
    for (const id of result.wins) {
      const image = new Image(); image.src = pic(id); image.alt = '';
      const name = document.createElement('b'); name.append(image, byId(id).name);
      rewards.append(name);
    }
  }
  function measure(r, got) { // 잰 것들을 화면에 적는다
    showScore(r, got);
    const top = isDay() && rec.done ? rec.done.combo : tally.combo, L = r.crack.longest, pc = WakReading.pct(r); num.textContent = stampOf(got.grade); stamped(); num.className = clear ? 'stamp long beat' : 'stamp beat'; num.hidden = false; $('mk-crack').hidden = !L; if (L) { $('arrow').style.transform = `rotate(${-L.angleDeg}deg)`; $('mk-crack').lastElementChild.textContent = M().crack(WakReading.way(r)); } $('mk-peel').textContent = M().peel(pc); $('mk-pieces').textContent = M().pieces(r.pieces.total); $('mk-combo').textContent = M().combo(top); $('mk-combo').hidden = top < 2; $('words').textContent = ''; mark(null);
  }
  const stamped = () => num.style.setProperty('--label-width', (84 / WakWords.em(num.textContent)).toFixed(1) + 'vw'); // 긴 말도 한 줄에
  function little() { set('result'); body.dataset.wait = 0; body.dataset.bad = 1; proof.stop(); deep(null); measure(api.result, { grade: 0 }); num.textContent = ''; $('share').hidden = $('shorts').hidden = $('retell').hidden = true; $('tag').textContent = ''; $('head').textContent = DW().little; $('body').textContent = DW().littlesay; $('note').textContent = ''; act('go', DW().retry, toDay); act('alt', '', null); void $('sheet').offsetWidth; $('sheet').classList.add('open'); music.play('lobby'); guard(); lay(); } // 거의 안 벗겨졌으면 오늘 몫을 쓰지 않는다
  function report() {
    slow = 1; body.dataset.hero = 0; if (guide.on) return guide.done(); let was = null;
    try { was = JSON.parse(box.get('last')); } catch (e) { /* 손상된 비교값만 건너뛴다 */ }
    const r = api.result = readShape(game, topic.id); r.name = WakReading.shape(r);
    if (!challenge) keep('last', JSON.stringify(WakReading.note(r))); const L = r.crack.longest, peel = 1 - r.wax.left, D = isDay(); if (D && peel < .01) return little(); if (clear) keep('lead', '2'); const got = api.got = challenge ? { grade: Save.grade(peel), wins: [] } : D ? daily.finish(rec, peel, tally.combo, WakCore.pack(game)) : save.finish(ball.id, peel, tally.combo);
    if (got.stale) return toDay();
    count(); measure(r, got); tagline();
    const vs = WakReading.versus(r, was); if (D) { const S = daily.days, W = DW(); $('note').textContent = got.gift ? W.giftSay : got.record ? M().record : save.locked.length ? W.stamp(S.n, WakDaily.CARD - S.card.length) : W.stampAll(S.n); dayActs(got.gift); } else $('note').textContent = got.win ? (got.record ? M().record : vs) : got.grade ? (got.star ? M().star(got.grade) : '') + M().all : M().short(Math.max(1, Math.ceil(50 - peel * 100))) + (save.locked.length ? M().short2 : '');
    if (challenge) {
      const delta = api.score.score - challenge.target, t = creator();
      $('verscore').hidden = false;
      $('verscore').textContent = t.target(challenge.target) + ' · ' + (delta === 0 ? t.tie : delta > 0 ? t.won : t.left(-delta));
      $('note').textContent = '';
      act('go', t.again, () => fresh(ball)); act('alt', t.exit, () => toYear());
    } else if (!D) {
      if (got.win) { act('go', UI().use, () => open(got.wins[got.wins.length - 1]), 'win'); act('alt', M().same, () => fresh(ball)); }
      else { act('go', M().again, () => fresh(ball)); act('alt', '', null); }
    }
    if (L) view.ribbon(L.path); game.face = 0; // 속 캐릭터는 늘 앞을 본다. 금은 근거를 짚을 때만 잠깐 돌려 보여 준다
    if (got.grade) fx.up([0, .2, 0], ['#ffffff', '#ffe14d', ball.fx.c[0]], 18); if (D && got.fresh) enroll(save.own.length - (got.gift ? 1 : 0), () => { tell(r); guard(); }); else tell(r); guard();
    dispatchEvent(new CustomEvent('wakppu:shape', { detail: r })); if (api.onResult) api.onResult(r);
  }
  const turnTo = a => { const home = Math.abs(a) > Math.PI / 2 ? Math.sign(a) * Math.PI : 0, most = ball.turn || 9; return -(home + Math.max(-most, Math.min(most, a - home))); }; // 그 경도가 보이게 볼을 돌릴 각도
  const ready2 = my => setTimeout(() => { if (my === round && phase === 'result' && !next && !challenge) next = new Game(ball, seed()); }, 5600); // 다음 판의 볼을 미리 만들어 둔다. 연출이 끝난 뒤라 끊겨 보이지 않는다
  let guardT = 0; const guard = () => { guardT = performance.now() + 600; }; // 막 두드리던 손가락이 단추를 잘못 누르지 않게
  function act(id, text, f, cls = '') { const b = $(id); b.textContent = text; b.className = cls; b.onclick = () => { if (performance.now() < guardT) return; snd.wake(); snd.play('sys', 'tap'); f && f(); }; }
  const mark = m => { for (const k of ['crack', 'peel', 'pieces']) $('mk-' + k).classList.toggle('hit', k === m); };
  function seat(W, H, top, bottom, most) { // 볼이 top과 bottom(위에서부터 픽셀) 사이에 다 들어오는 크기와 높이
    const w = W * Math.min(1, .52 / (W / H)), mid = ball.mid === undefined ? .05 : ball.mid, tall = (game.high - game.floor) * 1.1, px = Math.min(most * w / 2 / ball.fit, Math.max(60, bottom - top) / tall); return { size: px * 2 * ball.fit / w, y: bottom - (mid - game.floor) * 1.03 * px, height: tall * px };
  }
  const place = (top, bottom, most) => { const s = seat(cv.clientWidth, cv.clientHeight, top, bottom, most); aim.size = s.size; return s.y; };
  const mid = y => { aim.cy = 1 - 2 * y / cv.clientHeight; };
  function home() {
    const H = cv.clientHeight, W = cv.clientWidth, intro = guide.on, ready = phase === 'ready';
    const side = ready && !intro && W < body.clientWidth * .75;
    const top = side ? 64 : ready ? (intro ? $('brand') : $('mode')).getBoundingClientRect().bottom + 10 : Math.min(165, H * .24);
    const bottom = side ? $('say').getBoundingClientRect().top - 12 : ready ? H - (intro ? H * .21 : $('foot').offsetHeight + (H < 740 ? 14 : 7)) : H - Math.min(106, H * .2);
    const limit = ready && isDay() && rec.done ? .70 : ready && !intro && !isDay() ? Math.min(1.04, Math.max(.56, (W - 98) / Math.min(W, .52 * H))) : .94;
    const pos = seat(W, H, top, bottom, limit);
    const y = (top + bottom) / 2;
    aim.size = pos.size; aim.lift = .21; const offset = ready && !intro && !side ? Math.min(25, pos.height * .075) : 0;
    mid(pos.y - (bottom - top - pos.height) / 2 - offset);
    body.style.setProperty('--stage', y + 'px');
  }
  function lay() {
    if (cv.clientWidth < body.clientWidth * .75) {
      const top = 65, bottom = cv.clientHeight - 18, pos = seat(cv.clientWidth, cv.clientHeight, top, bottom, 1.23);
      aim.size = pos.size; mid(pos.y - (bottom - top - pos.height) / 2); aim.lift = .19; return;
    }
    const H = cv.clientHeight, s = $('sheet').offsetHeight;
    const top = Math.max(52, $('top').getBoundingClientRect().bottom) + (body.dataset.proof === '1' || H <= 620 ? 0 : H * .08);
    const bottom = H - s - 8, pos = seat(cv.clientWidth, H, top, bottom, .83);
    aim.size = pos.size;
    mid(pos.y - Math.max(0, bottom - top - pos.height) / 2);
    aim.lift = .2; } // 아래 판이 가리지 않는 자리에 볼을 둔다
  const WHO = who;
  function deep(more, who = born) { // 띠와 별자리를 넣은 손님에게만: 한마디, 네 계절, 이 기기에서 셈한 행운 세 가지
    $('deep').hidden = !more; body.dataset.deep = more ? 1 : 0; if (!more) return; const D = isDay(), four = D ? DW().four : WakWords.t.year.four; $('who').textContent = WHO(who).join(' · '); $('metext').textContent = more.me; [...$('year').children].forEach((d, i) => { d.firstElementChild.textContent = four[i]; d.lastElementChild.textContent = more.year[i]; });
    const u = $('luck'); u.textContent = ''; const N = D && WakDaily.luck(rec.d, who), S = WakBirth.say(D ? { ...who, number: N.number, color: WakBirth.COLOR[N.color], way: WakBirth.WAYS[N.way] } : who), K = M().luck[D ? 1 : 0], rows = [[K[0], S.number], [K[1], S.color, S.ink], [K[2], S.way]]; for (const [k, v, ink] of rows) if (v) { const li = document.createElement('li'), b = document.createElement('b'); li.append(k + ' '); if (ink) { const i = document.createElement('i'); i.style.background = ink; li.append(i); } b.textContent = v; li.append(b); u.append(li); }
  }
  function wide(on) { // 아래 판을 넓혀 긴 점괘를 읽기 좋게. 볼은 위에서 작게 앞을 본다
    body.dataset.wide = on ? 1 : 0; const d = $('down'), W = WakWords.t.long; d.setAttribute('aria-expanded', String(on)); d.firstElementChild.textContent = on ? W.shut : W.open; d.className = on ? 'up' : ''; stretch = clock + .5; if (phase === 'result') lay();
  }
  $('down').onclick = () => { if (performance.now() < guardT) return; snd.play('sys', 'tap'); const on = body.dataset.wide !== '1'; wide(on); if (!on) { $('sheet').scrollTop = 0; try { $('talk').scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } catch (e) { $('talk').scrollTop = 0; } } };

  /* ---------- 공유 카드: 10초를 적어 둔 것(film.js)으로 볼을 다시 찍어 이 기기에서 그린다 ---------- */
  let reel = new WakFilm.Film();
  const film = () => {
    if (!isDay()) return reel;
    const P = rec.pack;
    if (dayReel?.d === rec.d && dayReel.seed === P.seed && dayReel.reel.f.length) return dayReel.reel;
    const F = new WakFilm.Film(); dayReel = { d: rec.d, seed: P.seed, reel: F }; F.still = true; F.f = [0, .3, .62].map((k, i) => WakFilm.freeze(k ? WakCore.unpack(ball, WakCore.early(P, k), false) : new Game(ball, P.seed), i * 3)); F.f.push(WakFilm.freeze(game, 10)); return F; }; // 새로고침한 뒤에 여는 오늘의 볼: 적어 둔 모양으로 네 장면만 다시 만든다. 영상은 만들 수 없다
  const resize = (w, h) => { const W = cv.width, H = cv.height; if (W !== w || H !== h) { cv.width = w; cv.height = h; } return () => { if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } view.scene(ball.scenes[turn % ball.scenes.length]); view.draw([0, 0]); }; };
  const grab = (im, w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; const q = t.getContext('2d'); q.drawImage(im, 0, 0); return q.getImageData(0, 0, w, h); };
  const cardData = () => { const f = api.fortune, r = api.result, s = ball.scenes[turn % ball.scenes.length], D = isDay(), id = D ? WakFortune.idOf(rec.label) : topic.id, t = id === 'free' ? WakWords.t.topics.free.card[D ? 1 : 0] : WakFortune.topicOf(id).luck, K = WakWords.t.card, now = D && today(); return {
    language: D && rec.lang || WakWords.lang, story: f && { head: f.head, lines: f.lines, item: f.item },
    record: { ball: ball.name, score: api.score.score, combo: api.score.combo, peel: api.score.peel, rewards: api.score.wins.map(id => byId(id).name) },
    day: D ? DW().date(now) : '', md: D ? [now.m, now.d] : null, topic: id, label: t, head: f?.head, body: f?.body, item: f?.item, line: f?.lines[0], shape: r.name, stamp: stampOf(api.got.grade), grade: api.got.grade, peel: Math.floor(100 - r.wax.left * 100 + 1e-6), pieces: r.pieces.total, way: WakReading.way(r), ball: ball.name, no: BALLS.indexOf(ball) + 1, rare: ball.rare, word: ball.word, scene: s, look: ball, path: r.crack.longest && r.crack.longest.path, deco: WakDeco.svg(s), spot: ball.look.jelly, seed: r.seed, call: K.call[turn % K.call.length], luckWord: K.charm.luck[id] }; }; // 직접 적은 글, 생년월일, 띠, 별자리는 여기에 없다
  async function localized(id, signal) {
    const service = WakFortune.forLanguage(id);
    const key = isDay() ? rec.label : topic.id;
    const selected = key === 'free' ? 'all' : key;
    const d = isDay() && today();
    return service.ask(api.result, ball, {
      topic: service.topicOf(selected) || service.topicOf('all'), signal,
      tone: tone < 0 ? undefined : tone,
      day: d ? { m: d.m, d: d.d, week: WakWords.get(id).day.week[d.w], off: d.w === 0 || d.w === 6, part: WakDaily.part(new Date().getHours()), last: '' } : null
    });
  }
  const sharing = WakShare({ localized, $, snd, music, calm, box: { get: box.get, set: keep }, cover, round: () => round, data: cardData, film, voice: () => ball.id, track: () => TRACK[ball.group], lab: () => WakFilm.lab({ view, game, film: film(), shape: api.result, canvas: cv, resize, pixels: grab }) });
  $('share').onclick = () => { if (performance.now() < guardT) return; snd.wake(); $('share').classList.remove('call'); snd.play('sys', 'word'); sharing.open(); };
  $('shorts').onclick = () => {
    if (performance.now() < guardT) return;
    snd.wake(); snd.play('sys', 'tap'); sharing.studio();
  };
  function tell(r) { // 처음 한 번은 눌러서 부르고, 그다음부터는 바로 부른다
    if (WakFortune.server || box.get('asked') === '1') return read(r); set('result'); body.dataset.wait = 1; $('head').textContent = M().set; $('body').textContent = M().setsay(topic.id === 'free', !!born); const go = $('go'), keepGo = [go.textContent, go.onclick, go.className], keepAlt = [$('alt').textContent, $('alt').onclick];
    act('go', M().see, () => { [go.textContent, go.onclick, go.className] = keepGo; [$('alt').textContent, $('alt').onclick] = keepAlt; read(r); lay(); }); if (isDay()) act('alt', DW().later, toDay); else if (keepAlt[0]) act('alt', M().skipone, keepGo[1]); else act('alt', M().skipagain, keepGo[1]); music.play('read'); lay();
  }
  const omen = WakOmen({ $, snd, music, fx, box: { get: box.get, set: keep }, canvas: cv, aim, topic: () => topic && topic.id, view: () => view, game: () => game, ball: () => ball, hum: ms => hum(ms), shake: (k, z) => { if (calm) return; view.cam.shake = [rand(-1, 1) * .034 * k, -.034 * k]; punch = Math.max(punch, z); }, beat: z => { punch = Math.max(punch, z); }, lab: () => WakFilm.lab({ view, game, film: film(), shape: api.result, canvas: cv, resize, pixels: grab }), scene: () => ball.scenes[turn % ball.scenes.length], bg: () => ball.scenes[turn % ball.scenes.length].bg, ink: () => ball.scenes[turn % ball.scenes.length].text });
  api.omen = omen; api.look = () => ({ yaw: game.yaw, pitch: game.pitch, face: game.face, lite: view.lite || 0, dpr }); // 살펴볼 때 쓴다: 볼이 보는 쪽과 화면 촘촘함
  const proof = WakProof({ $, snd, fx, calm, aim, wide, words: () => isDay() ? DW().long : null, view: () => view, game: () => game, ball: () => ball, turnTo, cover, hum: ms => hum(ms), shake: (k, z) => { if (calm) return; view.cam.shake = [rand(-1, 1) * .034 * k, -.034 * k]; punch = Math.max(punch, z); } });
  $('ruleb').onclick = () => { snd.wake(); snd.play('sys', 'tap'); proof.rule(api.result); }; $('oleave').onclick = () => { if (performance.now() < guardT) return; snd.play('sys', 'tap'); asking?.abort('left'); }; $('ohop').onclick = () => { snd.wake(); omen.skip(); }; $('talk').addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) return; proof.all(); });
  function dress(t) { // 처음부터 화면에 있던 글을 고른 언어로 바꾼다
    const U = t.ui, D = document; for (const [k, put] of [['t', (e, x) => { e.textContent = x; }], ['a', (e, x) => e.setAttribute('aria-label', x)], ['p', (e, x) => { e.placeholder = x; }]]) for (const e of D.querySelectorAll(`[data-${k}]`)) put(e, U[e.getAttribute('data-' + k)]);
    for (const el of D.querySelectorAll('[data-creator]')) el.textContent = creator()[el.getAttribute('data-creator')];
    for (const el of D.querySelectorAll('[data-play]')) el.textContent = t.play[el.getAttribute('data-play')];
    for (const [id, label] of Object.entries({ practice: t.play.practice, previous: t.play.prev, next: t.play.next, pause: t.play.paused, paused: t.play.paused, grade: t.play.result })) {
      $(id).setAttribute('aria-label', label); $(id).title = label;
    }
    const st = D.documentElement.style;
    $('title').style.setProperty('--logo', (92 / WakWords.em(t.name.big)).toFixed(2) + 'vw');
    st.setProperty('--new', JSON.stringify(U.newest)); D.title = t.name.page; $('aboutb').textContent = t.about.open; $('langb').lastElementChild.textContent = WakWords.LANGS.find(l => l.id === WakWords.lang).own; $('wish').maxLength = t.look.max; $('ruleb').textContent = t.rule.open; $('ruleh').textContent = t.rule.title; $('rulesay').textContent = t.rule.say; $('ohop').firstElementChild.textContent = t.guide.skip; $('oleave').textContent = t.leave; $('fun').textContent = t.fun; helpers(t);
    $('ideas').textContent = ''; for (const x of t.main.ideas) { const b = D.createElement('button'); b.textContent = x; b.onclick = () => freeDone(x); $('ideas').append(b); }
    const L = $('tongues'); L.textContent = ''; for (const { id, own } of WakWords.LANGS) { const b = D.createElement('button'); b.type = 'button'; b.textContent = own; b.lang = id; b.setAttribute('aria-pressed', id === WakWords.lang); b.onclick = () => { snd.play('sys', 'tap'); speak(id); }; L.append(b); }
  }
  function speak(id) { // 언어 바꾸기. 고른 언어는 이 기기에 남는다. 오늘 이미 받은 점괘는 받을 때의 언어 그대로다
    if (id === WakWords.lang) return uncover(); const my = round; WakWords.load(id).then(() => { if (my !== round) return; WakWords.keep(id); WakWords.use(id); uncover(); if (topic.id === 'free') topic = preferred(); sharing.forget(); if (guide.on) guide.again(); else if (isDay()) toDay(); else fresh(ball); }, () => { $('tonguesay').textContent = '...'; setTimeout(() => { $('tonguesay').textContent = ''; }, 1500); }); }
  WakWords.on(dress); $('aboutb').onclick = () => { snd.wake(); snd.play('sys', 'tap'); about(); }; $('langb').onclick = () => { snd.wake(); snd.play('sys', 'tap'); if (phase === 'ready' && !drop) cover('tongue'); };
  const swap = f => { const g = $('go'), a = $('alt'), old = [g.textContent, g.onclick, g.className, a.textContent, a.onclick]; f(old, () => { [g.textContent, g.onclick, g.className, a.textContent, a.onclick] = old; }); };
  async function read(r) { guide.tip('read'); // 점괘를 부르고, 온 만큼 바로 보여 준다: 기다리는 연출 → (건너뛰면 쓰는 중) → 앞부분(제목, 세 줄) → 긴 글
    const my = round, epoch = save.epoch, L = r.crack.longest, ctl = asking = new AbortController(), T = topic, B = born, D = isDay() && rec, when = D && today(), W = WakWords.t.wait, first = !WakFortune.server && box.get('asked') !== '1', show = !calm && !first, pc = WakReading.pct(r), here = () => my === round;
    const line = [M().open(T.id === 'free' ? '' : T.luck, !!D), ...(B ? [W.born(...who(B))] : []), W.count(r.pieces.total), L ? W.crack(WakReading.way(r)) : W.noCrack, W.bare(pc)];
    body.dataset.wait = 1; body.dataset.bad = 0; deep(null); proof.stop(); sharing.forget(); $('share').hidden = $('shorts').hidden = $('retell').hidden = true; $('oleave').hidden = true; tagline(); $('sheet').classList.remove('open'); $('body').textContent = first ? WakWords.t.allow : ''; mark(null); music.play('read'); let scene = null, beat = 0, i = 0, how = null;
    let f = null, bad = null, ring; const news = new Promise(ok => { ring = ok; }), talk = () => { set('result'); const say = () => { $('head').textContent = line[i++ % line.length]; }; say(); beat = setInterval(() => { if (here()) say(); else clearInterval(beat); }, 1300); lay(); };
    $('retained').hidden = true;
    const prior = api.fortune;
    const kept = x => { if (!D || !here() || !daily.current(D)) return;
      D.lang = WakWords.lang; if (B) D.who = { animal: B.animal, star: B.star }; daily.tell(D, { ...x, part: false }, T.id, T.id === 'free'); }; // 오늘의 점괘는 앞부분이 온 때부터 적어 둔다. 다 안 보고 나가도 남는다
    if (show) { set('omen'); scene = omen.start(r, { lines: line, only: api.only }); } else talk();
    // 애니메이션을 꺼도 취소와 시간 제한은 동일하다.
    let deadline = setTimeout(() => ctl.abort('timeout'), 20000);
    const offerExit = setTimeout(() => {
      if (!here() || f || bad) return;
      if (scene) omen.skip();
      $('oleave').hidden = false; lay();
    }, 7000);
    const from = clock, job = WakFortune.ask(r, ball, { topic: T, tone: tone < 0 ? undefined : tone, born: WakBirth.send(B, r.seed % 9), recent: save.recent.filter(WakWords.t.ask.mine), day: D ? { m: when.m, d: when.d, week: DW().week[when.w], off: when.w === 0 || when.w === 6, part: D.d === daily.key ? WakDaily.part(new Date().getHours()) : 3, last: WakWords.t.ask.mine(daily.days.last) ? daily.days.last : '' } : null, signal: ctl.signal,
      onPart: x => { if (!here()) return; f = x; box.set('asked', '1'); kept(x); if (scene) omen.arrive(true); ring(); clearTimeout(deadline); deadline = setTimeout(() => { if (f === x) ctl.abort('enough'); }, 25000); } }) // 뒷부분이 너무 늦으면 앞부분만으로 마친다
      .then(x => { f = x; box.set('asked', '1'); kept(x); }, e => { if (ctl.signal.reason === 'enough' && f) f = { ...f, part: false };
        else {
          if (f && D && here() && daily.current(D)) { D.f = prior; daily.keep(D); }
          f = null; bad = ctl.signal.reason === 'timeout' ? { code: 'timeout' } : e || {};
        }
      }).finally(() => {
        clearTimeout(deadline); clearTimeout(offerExit);
        if (asking === ctl) asking = null;
        if (here()) { $('oleave').hidden = true; if (scene) omen.arrive(!!f); }
        ring();
      });
    if (scene) { how = await scene; scene = null; } else { await news; clearInterval(beat); if (!here()) return; if (f && !calm) { set('omen'); how = await omen.start(r, { quick: true }); } else if (clock - from < .7) await new Promise(ok => setTimeout(ok, (.7 - clock + from) * 1000)); } if (!here()) return;
    set('result'); body.dataset.wait = 0; $('body').textContent = ''; guard(); ready2(my); const put = () => { $('head').textContent = f.head; $('lucky').textContent = f.item; $('item').hidden = false; save.sync(); if (epoch === save.epoch) save.say(f.head, T.id !== 'free'); }, up = () => { void $('sheet').offsetWidth; $('sheet').classList.add('open'); music.play('lobby'); lay(); };
    if (!f && !bad) { // 건너뛰었는데 아직 한 줄도 안 왔을 때: 잰 근거는 바로 보여 주고, 글 자리는 쓰는 중이라고 알린다
      body.dataset.wait = 1; $('head').textContent = WakWords.t.write; $('item').hidden = true; proof.show(r, null); up(); await news; if (!here()) return; body.dataset.wait = 0; $('oleave').hidden = true; if (f) { put(); proof.fill(f); snd.play('sys', 'word'); fx.up([0, .2, 0], ['#ffffff', '#ffe14d', ball.fx.c[0]], 16); lay(); }
    } else if (f) { put(); proof.show(r, f, how === 'skip'); up(); if (calm) snd.play('sys', 'word'); }
    if (f) { await job; if (!here()) return; }
    if (f) { api.fortune = f; proof.fill(f); if (f.more) deep(f.more); $('share').hidden = $('shorts').hidden = false; $('retell').hidden = !api.fortune; lay(); return; } // 공유는 글이 다 온 다음에. 카드와 영상은 먼저 온 앞부분과 같은 글을 쓴다
    bad ||= { code: 'other' };
    if (prior && !['care', 'topic'].includes(bad.code)) {
      const reason = WakFortune.sorry(bad);
      $('retained').textContent = reason.head + ' · ' + creator().kept;
      $('retained').hidden = false; $('head').textContent = prior.head;
      $('lucky').textContent = prior.item; $('item').hidden = false; proof.show(r, prior); proof.all();
      if (prior.more) deep(prior.more, D?.who || B);
      $('share').hidden = $('shorts').hidden = $('retell').hidden = false; up(); return;
    }
    api.fortune = null;
    proof.stop(); $('item').hidden = false; $('lucky').textContent = ''; if (bad.code === 'cancelled' && ctl.signal.reason === 'left') bad = { code: 'left' };
    if (bad.code === 'care') { body.dataset.bad = 1; $('grade').hidden = true; $('tag').textContent = ''; $('head').textContent = M().rest; $('body').textContent = M().restsay; care(); }
    else {
      const s = WakFortune.sorry(bad); api.why = bad; body.dataset.bad = 1;
      $('share').hidden = $('shorts').hidden = false; $('retell').hidden = !api.fortune; $('tag').textContent = UI().ai;
      $('head').textContent = s.head; $('body').textContent = s.body; if (s.again) swap((old, back) => { act('go', M().redraw, () => { back(); read(r); }); if (D) act('alt', DW().later, toDay); else act('alt', old[0], old[1]); }); else if (bad.code === 'topic') swap((old, back) => { act('go', M().reword, () => askFree(() => { back(); read(r); })); if (D) act('alt', DW().later, toDay); else act('alt', old[0], old[1]); }); }
    up();
  }

  /* ---------- 새 볼 뽑기 ---------- */
  function roll(pool, win, total, then) { // 그림자를 돌리다가 정해진 볼에서 멈춘다
    if (asking) { asking.abort(); asking = null; }
    omen.stop(); proof.stop();
    const my = round, el = $('spin'), ghost = $('ghost');
    if (calm || pool.length < 2) total = 3;
    // 한 이미지의 주소를 빠르게 바꾸면 느린 연결에서 매번 로딩이 취소된다.
    // 당첨 볼을 먼저 받고 준비된 그림만 교체한다. 연결이 끊겨도 추첨 시간은 그대로다.
    const load = id => { const img = new Image(); img.alt = ''; img.src = pic(id); return img; };
    const winner = load(win), rest = pool.filter(id => id !== win), pictures = [];
    while (rest.length && pictures.length < Math.min(7, total - 1)) {
      pictures.push(load(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]));
    }
    ghost.replaceChildren();
    set('spin'); music.stop(.1); el.hidden = false; el.className = ''; el.style.clipPath = '';
    const ready = img => img.complete && img.naturalWidth > 0;
    let k = 0;
    function step() {
      if (my !== round) return;
      if (k === total - 1) {
        if (ready(winner)) ghost.replaceChildren(winner);
        else {
          ghost.replaceChildren();
          winner.onload = () => { if (my === round) ghost.replaceChildren(winner); };
        }
      } else if (k >= total) {
        el.className = 'stop'; return then(el);
      } else {
        const options = pictures.filter(img => ready(img) && img !== ghost.firstChild);
        if (options.length) ghost.replaceChildren(options[Math.floor(Math.random() * options.length)]);
      }
      snd.play('sys', 'spin', .5 + .5 * k / total); hum(6);
      k++; setTimeout(step, 74 + Math.pow(k / total, 3) * 300);
    }
    step();
  }
  function open(win) {
    const b = byId(win), el = $('spin'); fresh(b, true); set('ready'); drop = calm ? null : { y: 2.1, v: 0 }; if (!drop) land();
    if (el.hidden || calm || !el.animate) { el.hidden = true; return; } const a = el.animate([{ clipPath: 'circle(120% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)' }], { duration: 340, easing: 'cubic-bezier(.5,0,.2,1)' }); a.onfinish = a.oncancel = () => { el.hidden = true; };
  }
  function land() { game.sv = 3.6; game.yv = -3.2; punch = .07; snd.play('sys', 'land2'); setTimeout(() => snd.play('sys', 'tada'), 90); snd.play(ball.id, 'squish', 1, 0); fx.party([...ball.fx.c, '#ffffff', '#ffe14d'], 1.2, 80 + ball.rare * 30); fx.ring([0, game.floor + .1, .6], 1.5, '#ffffff', .5); if (!calm) view.cam.shake = [0, -.05]; hum(60); setTimeout(() => { if (phase === 'ready') music.play('lobby'); }, 1500); }

  /* ---------- 도감 ---------- */
  function book() {
    save.sync(); count();
    $('temporary').hidden = !box.temporary;
    const runs = WakWords.lang === 'en' && save.runs === 1 ? '1 round' : save.runs + (WakWords.lang === 'en' ? ' ' : '') + UI().runs;
    $('inventory').textContent = [runs, M().stars(Object.values(save.stars).reduce((a, b) => a + b, 0)), M().combo(Math.max(...Object.values(save.combo)))].join('  ·  ');
    const el = $('shelf'); el.textContent = ''; $('count2').textContent = `${save.own.length}/${BALLS.length}`; $('all77').textContent = M().all77(BALLS.length); const tabs = $('tabs'); tabs.textContent = ''; const star = on => `<svg viewBox="0 0 24 24"${on ? ' class="on"' : ''}><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z"/></svg>`;
    for (const g of new Set([byId(LEAD), ...BALLS].map(b => b.group))) { const h = document.createElement('h3'), u = document.createElement('ul'); const all = BALLS.filter(x => x.group === g); h.textContent = `${GROUP(g)} ${all.filter(b => save.has(b.id)).length}/${all.length}`; for (const b of BALLS.filter(x => x.group === g)) { const own = save.has(b.id), li = document.createElement('li'), x = document.createElement(own ? 'button' : 'div'), i = new Image(), s = document.createElement('small'), t = document.createElement('div'); i.loading = 'lazy'; i.src = pic(b.id); i.alt = ''; const kind = g === '숨은 볼' ? GROUP(g) : RARE(b.rare); if (own) { s.textContent = kind; t.className = 'st'; t.innerHTML = [1, 2, 3].map(k => star(save.stars[b.id] >= k)).join(''); t.setAttribute('role', 'img'); t.setAttribute('aria-label', M().stars(save.stars[b.id])); x.append(i, b.name, s, t); if (save.unseen.includes(b.id)) x.className = 'new'; x.onclick = () => { snd.play('sys', 'tap'); uncover(); toYear(b); }; } else { x.className = 'off'; s.textContent = kind; x.append(i, '?', s); } li.append(x); u.append(li); } el.append(h, u); const tab = document.createElement('button'); tab.type = 'button'; tab.textContent = GROUP(g); tab.onclick = () => { snd.play('sys', 'tap'); const B = $('book'), y = h.offsetTop - tabs.offsetHeight - 12; try { B.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); } catch (e) { B.scrollTop = y; } }; tabs.append(tab); }
    $('wipe').textContent = M().wipe; cover('book'); $('shut').focus({ preventScroll: true });
  }
  $('bookb').onclick = () => { snd.wake(); snd.play('sys', 'tap'); if (performance.now() >= guardT) book(); };
  $('shut').onclick = uncover;
  $('wipe').onclick = () => {
    if (!wipeUntil || performance.now() >= wipeUntil) {
      wipeUntil = performance.now() + 5000;
      $('wipe').textContent = UI().reset; wipeTimer = window.setTimeout(disarm, 5000); return;
    }
    uncover(); save.reset(); daily.reset(); guide.forget(); box.del('last'); box.del('lead'); dayReel = null; meet();
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!$('full').hidden) $('full').click();
      else if (paused) resume();
      else if (covered()) uncover();
      else pause();
      return;
    }
    if (e.key === 'Tab' && covered()) {
      const panel = !$('full').hidden ? $('full') : $(OVER.find(k => !$(k).hidden));
      const items = [...panel.querySelectorAll('a[href], input, select, button:not(:disabled), [tabindex="0"]')].filter(el => el.getClientRects().length);
      if (!items.length) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1];
      if (!items.includes(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        const target = e.shiftKey ? last : first;
        if (target instanceof HTMLElement) target.focus({ preventScroll: true });
      }
    } else if (!covered() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) cycle(e.key === 'ArrowLeft' ? -1 : 1);
  });

  /* ---------- 손가락 ---------- */
  const held = new Map(), at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; };
  const hit = p => { view.camera(); return game.pick(...view.ray(...p)); };
  const near = p => { let h = hit(p); const c = view.cam, a = c.w / c.h; if (!h && Math.hypot(p[0] - c.cx, (p[1] - c.cy) / a) < c.size * Math.min(1, .52 / a) * .66) for (const k of [.12, .24, .38, .52, .68]) if (h = hit([p[0] + (c.cx - p[0]) * k, p[1] + (c.cy + .06 - p[1]) * k])) break; return h; }; // 부채나 매듭처럼 빈 데가 있는 볼은 살짝 빗나가도 가까운 곳을 누른 것으로 친다
  function down(id, p) {
    if (covered()) return;
    if (phase === 'omen') return omen.tap(); if (phase === 'result') return performance.now() < guardT ? undefined : proof.all(); if (!['ready', 'intro', 'play'].includes(phase) || drop) return; const h = near(p); held.set(id, p); if (phase !== 'play' && !h) return; lastHit = p; if (phase === 'ready' && guide.on) { game.played = 0; game.open = true; guide.go(); } else if (phase === 'ready') { if (isDay() && (rec.done || rec.d !== daily.key)) { held.clear(); return enter(); } game.played = 0; game.open = true; begin(); } else if (phase === 'intro') begin();
    fight.hit(h, p); if (!h) return; game.press(id, h); if (!calm) { view.cam.shake = [view.cam.shake[0] + (Math.random() - .5) * .026, view.cam.shake[1] - .016]; punch = Math.max(punch, .014); }
  }
  const guide = WakGuide({ $, snd, music, fx, calm, save, box: { get: box.get, set: keep }, PIG: 'goldpig', pic, hum: ms => hum(ms), fight: () => fight, ball: () => ball, game: () => game, slow: k => { slow = k; }, home, lay, act, shut: uncover, toDay, meet: () => meet(true), lead: () => box.get('lead') !== '2', toYear: id => { if (guide.on) turn = -1; toYear(byId(id)); }, /* 안내에서는 늘 첫 장면(붉은 바탕) */ begin() { $('title').hidden = true; num.hidden = true; num.textContent = ''; game.played = 0; game.open = true; game.face = 0; fight.start(); set('play'); }, size: () => [cv.clientWidth, cv.clientHeight], mid: () => [(view.cam.cx + 1) / 2, (1 - view.cam.cy) / 2], count: () => `${save.own.length}/${BALLS.length}`, poke(x, y) { if (x === undefined) { held.delete('paw'); game.release('paw'); } else down('paw', [x / cv.clientWidth * 2 - 1, 1 - y / cv.clientHeight * 2]); } });
  const fight = WakFight({ knows: k => guide.knows(k), learnt: k => guide.once(k), learn: () => guide.on ? guide.fight() : null, cry: t => reel.cry(game.played, t), $, snd, music, fx, calm, goal, clock: () => clock, view: () => view, game: () => game, ball: () => ball, phase: () => phase, size: () => [cv.clientWidth, cv.clientHeight], hum: ms => hum(ms), slow: k => { slow = k; }, stop: t => { if (!calm) stopT = Math.max(stopT, view.lite ? t * .6 : t); }, shake: (k, z) => { if (calm) return; view.cam.shake = [rand(-1, 1) * .034 * k, -.034 * k]; punch = Math.max(punch, z); }, film: t => reel.word(game.played, t, .5, .34, -.05) });
  cv.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} down(e.pointerId, at(e)); });
  cv.addEventListener('pointermove', e => { const a = held.get(e.pointerId); if (!a) return; const p = at(e), dx = (p[0] - a[0]) * view.cam.w / view.cam.h * 1.6; held.set(e.pointerId, p); if (phase !== 'play') return; const h = hit(p); if (h) lastHit = p; if (h && !game.grip.has(e.pointerId)) game.press(e.pointerId, h); else game.move(e.pointerId, h, dx); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => { snd.wake(); held.delete(e.pointerId); game.release(e.pointerId); });
  cv.addEventListener('keydown', e => { if (covered() || e.key !== ' ' && e.key !== 'Enter' || e.repeat) return; e.preventDefault(); snd.wake(); if (e.key === 'Enter' && phase === 'play' && fight.state.gauge >= 1) return fight.special();
    const a = Math.random() * 6.28, c = view.cam;
    const r = (phase === 'play' ? Math.sqrt(Math.random()) * .55 : 0) * c.size * Math.min(1, .52 * c.h / c.w);
    down('key', [c.cx + Math.cos(a) * r, c.cy + Math.sin(a) * r * c.w / c.h]); setTimeout(() => { held.delete('key'); game.release('key'); }, 90); });
  for (const n of ['touchstart', 'touchmove', 'gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => { if (e.cancelable && !(e.target.closest && e.target.closest(n === 'touchmove' ? '.scroll,input' : 'button,.scroll,input,label,a,#full'))) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchend', () => snd.wake(), { passive: true });

  /* ---------- 소리 단추 ---------- */
  const old = box.get('sound'), sfx = on => { snd.on = on; $('snd').setAttribute('aria-pressed', on); keep('sound', on ? '1' : '0'); }, song = on => { music.mute(on); $('bgm').setAttribute('aria-pressed', on); keep('music', on ? '1' : '0'); }; sfx(old !== '0'); song(box.get('music') !== '0');
  $('snd').onclick = () => { snd.wake(); sfx(!snd.on); snd.play('sys', 'tap'); }; $('bgm').onclick = () => { snd.wake(); song(!music.on); };
  snd.onReady = (ac, end) => music.attach(ac, end); snd.onHit = p => music.duck(p); snd.onRun = () => { const w = music.want; if (w && w.late) music.play(w.n, w.late); }; { const early = () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(() => music.fetch('lobby', TRACK[ball.group])); if (document.readyState === 'complete') early(); else window.addEventListener('load', early); } // 첫 화면이 다 뜬 다음에
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); releaseAll(); }
    if (!snd.ac) return; if (document.hidden) snd.ac.suspend(); else snd.ac.resume().then(() => { const w = music.want; if (w && w.late) music.play(w.n, w.late); }).catch(() => {}); });

  /* ---------- 매 장면 ---------- */
  let vib = box.get('vib') !== '0'; if (navigator.vibrate) { const b = $('vib'), show = () => b.setAttribute('aria-pressed', String(vib)); b.hidden = false; show(); b.onclick = () => { vib = !vib; keep('vib', vib ? '1' : '0'); show(); hum(30); }; }
  const hum = ms => { const n = performance.now(); if (!vib || n - buzz < 45 || navigator.userActivation && !navigator.userActivation.hasBeenActive) return; buzz = n; /* 한 번도 안 만진 화면은 떨 수 없다 */ try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
  function events() {
    for (const e of game.events) {
      if (e.type === 'plop' || e.type === 'plump') { const big = e.type === 'plump'; snd.play(ball.id, 'squish', big ? .9 : .5, e.x); hum(big ? 26 : 9); if (big) { fx.up([0, .1, .3], [ball.look.glow, '#ffffff', ball.look.jelly], 14); fx.ring([0, 0, .2], 1.15, '#ffffff', .4); } else fx.pop(e.p, e.n, [ball.look.glow, '#ffffff', '#ff9db5']); continue; } // 속살이 차오르는 소리와 작은 하트
      snd.play(ball.id, e.type, e.power, e.x); if (phase === 'play' && e.type !== 'land') reel.beat(game.played, e.type, e.power); if (e.type === 'crack') { fx.hit(e.p, e.n, ball.fx, e.power); hum(10 + e.power * 8 | 0); } else if (e.type === 'squish') fx.hit(e.p, e.n, { ...ball.fx, c: [ball.look.jelly, ball.look.glow] }, .35);
      else if (e.type === 'snap') { hum(6); lost += e.area; if (lost > .05 && clock - boomT > .55 && phase === 'play') { const k = Math.min(1.3, .55 + lost * 5); boomT = clock; fx.boom(e.p, ball.fx, k); word(ball.word[Math.random() * ball.word.length | 0], [lastHit[0] || .01, -(lastHit[1] - cam.cy)]); if (!calm) { view.cam.shake = [rand(-1, 1) * .05 * k, -.04 * k]; punch = .05 * k; stopT = .055; } hum(28); } }
    }
    game.events.length = 0;
  }
  function size() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr)) cv.width = Math.round(w * dpr);
    if (cv.height !== Math.round(h * dpr)) cv.height = Math.round(h * dpr);
    view.cam.w = cv.width; view.cam.h = cv.height; if (phase === 'result') lay(); else if (game && ['ready','intro','play'].includes(phase)) home(); }

  function frame(now) {
    requestAnimationFrame(frame);
    if (paused || document.hidden || covered() || phase === 'spin') { prev = now; return; }
    const raw = (now - prev) / 1000;
    // 정지된 결과나 대기 중인 캐릭터에 매 프레임 GPU를 쓰지 않는다.
    const idle = phase === 'ready' && !guide.on && !drop || phase === 'result' && !proof.busy && clock >= stretch;
    if (idle && clock - t0 > 1.5 && raw < (calm ? .08 : .032)) return;
    prev = now;
    const dt = Math.min(.05, Math.max(0, raw));
    clock += dt; if (!dt) return;
    if (phase === 'play' && raw < .2) { const s = api.stats; s.frames = (s.frames || 0) + 1; s.sum = (s.sum || 0) + raw; s.worst = Math.max(s.worst || 0, raw); if (raw > .024) { if (++slowFrames > 24 && view.lite !== 2) { if (dpr > 1) { dpr = Math.max(1, dpr - .35); view.lite = 1; size(); } else { view.lite = 2; WakCore.BREAK.light(true); } slowFrames = 0; } } else if (slowFrames > 0) slowFrames -= .5; }
    if (phase === 'ready' && guide.on && !drop) guide.wake(dt); if (phase === 'ready' && !(isDay() && rec.done)) game.face = calm ? 0 : Math.sin(clock * .9) * .22;
    if (phase === 'ready' && clock - dayT > 2) { dayT = clock; if (isDay() && rec.d !== daily.key && !covered()) toDay(); else if (!isDay()) modes(); } // 자정이 지나면 새 볼로
    stopT = Math.max(0, stopT - dt); acc += dt * slow * (stopT > 0 ? .18 : 1); while (acc >= 1 / 120) { game.step(1 / 120); acc -= 1 / 120; } events(); lost *= Math.exp(-dt * 5); fx.step(dt * (phase === 'over' ? .4 : 1), game.floor); view.fx = fx;
    if (phase === 'play' && guide.on) { guide.tick(dt, [...game.grip.keys()].some(k => k !== 'paw')); if (fight.step(dt) === 'ko') koT = clock; if (koT && clock - koT > .3) { koT = 0; finish(true); } } else if (phase === 'play') { reel.roll(game); if (!koT) game.played = Math.min(LIMIT, Math.max(0, (now - playStart) / 1000)); tick(); const w = fight.step(dt); grade(); if (w === 'ko') koT = clock; if (koT && clock - koT > .55) { koT = 0; finish(true); } else if (!koT && game.played >= LIMIT) finish(); }
    if (phase === 'intro' && clock - t0 > .36) begin();
    if (phase === 'over') { const e = clock - t0; if (!hero && Save.grade(game.peeled) === 3) cheer(); if (!healed && e > (guide.on ? .25 : hero ? .72 : .5)) { healed = true; slow = 1; game.heal(calm); } if (hero && (guide.on || e > .3)) slow = 1; if (hero === 1 && e > (guide.on ? .25 : .72)) { hero = 2; body.dataset.hero = '1'; $('words').textContent = ''; num.textContent = stampOf(3); stamped(); num.className = clear ? 'stamp long beat' : 'stamp beat'; snd.play('sys', 'great'); hum(35); if (!calm) { game.sv += 4.2; punch = .05; } fx.ring([0, 0, .2], 1.5, '#ffffff', .5); fx.up([0, .5, .4], ['#ffffff', '#ffe14d', ball.fx.c[0]], 26); } if (e > (guide.on ? 1.6 : hero ? 1.85 : calm ? .85 : 1.45)) report(); }
    omen.step(dt); if (phase === 'result') { proof.step(dt); if (clock < stretch) lay(); } if (phase === 'result') view.go = Math.min(1, Math.max(0, (clock - t0 - .45) / .7));
    if (drop) { drop.v -= 15 * dt; drop.y += drop.v * dt; if (drop.y <= 0) { drop = null; land(); } }
    const push = phase === 'play' ? .045 * game.played / LIMIT : phase === 'intro' ? .05 : 0, k = 1 - Math.exp(-dt * 7), c = view.cam; for (const n in cam) { cam[n] += (aim[n] - cam[n]) * k; c[n] = cam[n]; } punch *= Math.exp(-dt * 9); c.size = cam.size * (1 + push + punch); if (drop) c.cy += drop.y; c.shake = c.shake.map(x => x * Math.exp(-dt * 14));
    if (phase !== 'spin') { view.draw(omen.mood() || (phase === 'play' || phase === 'intro' || phase === 'ready' ? game.mood() : [phase === 'over' && !hero ? game.pain : 0, phase === 'over' || phase === 'result' && clock - t0 < .9 ? 1 : 0])); omen.paint(); }
  }
  const viewport = window.visualViewport;
  function fitKeyboard() {
    if (!viewport || viewport.scale !== 1) return;
    const style = document.documentElement.style;
    style.setProperty('--visible', viewport.height + 'px');
    style.setProperty('--offset', viewport.offsetTop + 'px');
  }
  viewport?.addEventListener('resize', fitKeyboard);
  viewport?.addEventListener('scroll', fitKeyboard);
  fitKeyboard();
  const boot = () => { const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw new Error(M().nogl); view = new WakView.View(gl, WakCore); size(); };
  try {
    boot();
    if (!box.get('lead') && !location.hash.startsWith('#play=')) meet(); // 처음 온 손님도, 새 판을 처음 여는 손님도 열자마자 적양
    else if (box.get('mode') === 'day' && !location.hash.startsWith('#play=')) { fresh(ball); toDay(); }
    else { if (ball.id === 'goldpig' || ball.lead) turn = -1; fresh(ball); }
    const observer = new ResizeObserver(size); observer.observe(cv); observer.observe($('foot')); observer.observe($('brand'));
    document.fonts?.ready.then(size); WakFortune.open(); $('loading').remove();
    if (box.get('me')) box.del('me');
    linked();
    cv.addEventListener('webglcontextlost', e => {
      e.preventDefault(); pause(); $('resume').setAttribute('disabled', '');
    });
    cv.addEventListener('webglcontextrestored', () => {
      boot(); view.load(game); paint(ball.scenes[turn % ball.scenes.length]);
      $('resume').removeAttribute('disabled');
    });
    requestAnimationFrame(t => { prev = t; requestAnimationFrame(frame); }); setTimeout(() => snd.warm('sys'), 700);
  } catch (e) { const n = document.querySelector('noscript'), f = $('fail'); f.hidden = false; f.textContent = M().fail(e.message); if (n && n.textContent) { const d = document.createElement('main'); d.innerHTML = n.textContent; d.firstElementChild.prepend(f); $('c').closest('main').replaceWith(d); } } // 3D가 안 되는 브라우저와 검색 로봇에게는 게임 소개와 소개 쪽 길을 보여 준다
}
