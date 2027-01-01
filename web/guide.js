/* 포춘 왁뿌: 물음표나 도감에서 여는 5초 연습. 첫 화면에는 2027년의 주인공 적양이 바로 나오고(main.js), 적양을 깰 때까지 위의 튜토리얼 단추가 깜빡인다.
   끝나거나 건너뛰면 복돼지는 도감에 오르고, 적양을 아직 못 깼으면 적양이 통 떨어진다.
   톡톡 → 꾹 → 와르르. 2.2초 동안 누르지 않으면 고양이 손이 시범을 보인다.
   언제든 건너뛸 수 있다. 연습은 점괘를 요청하거나 일일 도장을 쓰지 않는다. */
{
  'use strict';
  const IDLE = 2.2, TAP = 1.9, HOLD = 3, TAPS = 5, PRESS = .5; // 초, 번
  window.WakGuide = function (P) { // P: main.js가 빌려주는 것들
    const { $, snd, music, fx, calm, save, box, PIG, hum } = P, body = document.body, G = () => WakWords.t.guide, S = () => P.fight().state;
    let on = false, step = '', back = null, had = false, idle = 0, T = 0, base = 0, held = 0, rest = 0, seen = 0, burst = 0, press = 0;
    /* ---------- 고양이 손: 어디를 어떻게 누르는지 보여 주고, 손님이 쉬면 대신 누른다 ---------- */
    const paw = $('paw'), spot = [0, 0];
    function reach(x, y) { spot[0] = x; spot[1] = y; paw.style.left = x + 'px'; paw.style.top = y + 'px'; }
    function rove() { const [W, H] = P.size(), c = P.mid(), a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * W * .2; reach(W * c[0] + Math.cos(a) * r, H * c[1] + Math.sin(a) * r); }
    const push = v => { if (v === !!press) return; press = v ? 1 : 0; paw.className = v ? 'down' : calm ? '' : 'up'; if (v) P.poke(...spot); else P.poke(); };
    function say(k) { step = k; body.dataset.step = k; const el = $('coach'); el.textContent = k ? G()[k] : ''; el.hidden = !k; el.className = ''; void el.offsetWidth; el.className = 'go'; }
    function dress() { $('gskip').firstElementChild.textContent = G().skip; $('replay').textContent = G().again; }
    function start(from) { // from: 다시 보기 전에 쓰던 볼
      if (!on) { back = from || null; had = save.has(PIG); } on = true; idle = T = 0; body.dataset.guide = 1; hush(); P.toYear(PIG); $('gskip').hidden = false; dress(); say('tap'); paw.hidden = false; paw.className = calm ? '' : 'call'; const [W, H] = P.size(), c = P.mid(); reach(W * (c[0] + .1), H * (c[1] + .03)); }
    function wake(dt) { idle += dt; if (idle > IDLE) go(true); } // 첫 터치를 기다리는 동안
    function go(self) { P.begin(); T = base = held = seen = 0; rest = self ? 9 : 0; paw.className = ''; } // 여기서부터 5초
    function tick(dt, down) { // 부수는 동안 매 장면. down: 손님이 지금 누르고 있는가
      const s = S(); T += dt; if (s.ko) { P.slow(1); burst -= dt; if (burst < 0) { burst = .09; P.game().shatter(); } return; }
      const own = s.hits - seen > 0 && !press; seen = s.hits; rest = down || own ? 0 : rest + dt; const help = rest > .5; paw.classList.toggle('away', !help);
      if (step === 'tap') { if (help) { const k = (T * 3.6) % 1; if (k < .45 && !press) { rove(); push(true); } else if (k >= .45) push(false); } else push(false); if (s.hits - base >= TAPS && T > .8 || T > TAP) { push(false); base = s.hits; held = 0; snd.play('sys', 'goal'); hum(25); say('hold'); if (rest > .5) { const [W, H] = P.size(), c = P.mid(); reach(W * c[0], H * (c[1] + .05)); } } }
      else if (step === 'hold') { if (help) push(true); held += down || press ? dt : 0; if (held >= PRESS || s.hits - base > 5 || T > HOLD) { push(false); paw.hidden = true; say(''); P.game().strip([0, 0, 1], -2, .12); s.used = 1; s.last = -9; } } // 와르르: 껍질을 남김없이 벗겨 웃는 얼굴이 깨끗하게 보인다
    }
    function done() { end(); const W = WakWords.t.day; toast('reg', P.lead() ? G().next : W.reg, 1900); snd.play('sys', 'stamp'); hum(30); const k = $('bookb'); k.classList.remove('pop'); void k.offsetWidth; k.classList.add('pop'); fx.up([0, .3, 0], ['#ffffff', '#ffe14d', ...P.ball().fx.c], 22); }
    function end(day) { if (!on) return; push(false); const got = !save.has(PIG) || !had; if (!save.has(PIG)) save.add(PIG); save.see(PIG); save.write(); box.set('guide', '1'); on = false; say(''); body.dataset.guide = 0; paw.hidden = $('gskip').hidden = true; P.shut(); if (day) P.toDay(); else if (P.lead()) P.meet(); else P.toYear(got || !back ? PIG : back); $('count').textContent = P.count(); }
    /* ---------- 처음 만날 때 한 줄 ---------- */
    let off = 0; const been = () => (box.get('tips') || '').split(','), hush = () => { clearTimeout(off); $('tip').hidden = true; };
    function toast(k, t, ms) { const el = $('tip'); clearTimeout(off); el.textContent = t; el.dataset.k = k; el.hidden = false; el.className = ''; void el.offsetWidth; el.className = 'go'; off = setTimeout(hush, ms); }
    const once = k => { if (on || been().includes(k)) return false; box.set('tips', [...been().filter(Boolean), k].join(',')); return true; };
    const knows = k => been().includes(k), tip = (k, t) => { if (once(k)) toast(k, t || G()[k], 2800); };
    $('gskip').onclick = () => { snd.wake(); snd.play('sys', 'tap'); end(); }; $('replay').onclick = () => { snd.wake(); snd.play('sys', 'tap'); P.shut(); start(P.ball().id); };
    WakWords.on(() => dress());
    return { start, again: () => start(), wake, go, tick, done, end, tip, once, knows, hush, forget: () => box.set('tips', ''), get on() { return on; }, get step() { return step; }, get time() { return T; }, fight: () => ({ weak: false, cap: 0, last: false }) };
  };
}
