/* 포춘 왁뿌: 세로 영상(틱톡, 릴스, 쇼츠). 적어 둔 10초(film.js)를 다시 그리고 소리를 얹어 이 기기에서 영상 파일로 만든다. 어디에도 올리지 않는다.
   차례: 가장 센 순간(HOOK) → 되감기 → 10초를 빨리 → 속 캐릭터 → 점괘 → 첫 장면으로 이어지며 끝. 그래서 되풀이해도 끊기지 않는다.
   읽을 글은 모두 SAFE 안에만 둔다. 틱톡 안내 틀(720×1280)에서 위 160, 아래 440, 왼쪽 80, 오른쪽 아래 단추 자리 120이 가려진다.
   score()는 소리의 차례표다. 화면에서도, 시험 도구에서도 같은 표를 쓴다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./card.js'), require('./words.js')); else root.WakClip = make(root.WakCard, root.WakWords); })(this, function (Card, WORDS) {
  'use strict';
  const { min, max, exp, sin, cos, PI, floor, ceil } = Math, W = 720, H = 1280, HOOK = .95, A = 1.3, B = 5.9, C = 6.9, END = 12.4, TURN = .42, SAFE = { l: 80, r: 600, t: 164, b: 836 }, MX = (SAFE.l + SAFE.r) / 2;
  const TX = () => WORDS.t.clip, ease = x => 1 - (1 - min(1, max(0, x))) ** 3, pop = x => { x = min(1, max(0, x)); return 1 + 1.7 * (x - 1) ** 3 + .7 * (x - 1) ** 2 + (x < .001 ? 1e-3 : 0); };
  const { fit, put, say, pill, deco } = Card.kit, { F, V } = Card;
  const last = film => max(1, film.f.length ? film.f[film.f.length - 1].t : 10); // 일찍 완파하면 거기까지만
  function peak(film) { // 0.45초 사이에 왁스가 가장 많이 떨어진 때
    if (film.top !== undefined && film.topN === film.f.length) return film.top; const A = film.f; let best = -1, at = last(film) / 2; for (let i = 0, j = 0; i < A.length; i++) { while (A[i].t - A[j].t > .45) j++; const k = A[i].peel - A[j].peel + (A[i].t < 1 ? -.05 : 0); if (k > best) { best = k; at = (A[i].t + A[j].t) / 2; } } film.top = at; film.topN = F.length; return at;
  }
  const when = (t, film) => { const p = peak(film), L = last(film); return t < HOOK ? max(0, min(L, p - .3 + t * .82)) : t < A ? max(0, (p + .48) * (1 - ease((t - HOOK) / (A - HOOK - .04)))) : min(L, (t - A) / (B - A) * L); }; // 영상의 때 → 부수던 때
  const box = (c, x, y, w, h, r) => { Card.kit.round(c, x, y, w, h, r); c.fill(); };
  function loud(c, t, x, y, size, wide, fill, edge, k = 1, turn = 0) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); c.textAlign = 'center'; c.lineJoin = 'round'; let z = size; c.font = `${V.ROUND} ${z}px ${F.ROUND}`; const w = c.measureText(t).width; if (w > wide) { z = floor(size * wide / w); c.font = `${V.ROUND} ${z}px ${F.ROUND}`; } c.lineWidth = z * .26; c.strokeStyle = edge; c.strokeText(t, 0, 0); c.fillStyle = fill; c.fillText(t, 0, 0); c.restore(); }
  function rays(c, s, t, k) { c.save(); c.translate(W / 2, 760); c.fillStyle = s.ink; c.globalAlpha = .8 * k; for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2 + (i % 3) * .05 + floor(t * 14) * .7, r = 300 + (i * 53 % 90), w = .02 + (i * 31 % 10) * .003; c.beginPath(); c.moveTo(cos(a) * r, sin(a) * r); c.lineTo(cos(a - w) * 1200, sin(a - w) * 1200); c.lineTo(cos(a + w) * 1200, sin(a + w) * 1200); c.fill(); } c.restore(); }
  function draw(c, t, d, lab, film, inner) { // t초의 한 장면
    const s = d.scene, end = t >= B, hook = t < HOOK, back = !hook && t < A, T = end ? last(film) : when(t, film), f = end ? lab.end : film.at(T), late = ease((t - C) / .5), n = max(1, ceil(10 - T));
    c.save(); c.fillStyle = s.bg; c.fillRect(0, 0, W, H); deco(c, W, H, d.deco, s.bg); c.textAlign = 'center'; c.fillStyle = s.ink;
    if (hook) rays(c, s, t, 1); else if (!back && !end) { const u = (10 - T) % 1, k = 1 + .2 * max(0, u - .75) * 4; c.save(); c.translate(W / 2, 470); c.scale(k, k); c.font = `${V.ROUND} 440px ${F.ROUND}`; c.fillText(n, 0, 160); c.restore(); }
    const jolt = end ? 0 : max(f.hit || 0, hook ? .9 * exp(-abs1(t - .36) * 7) : 0), yaw = end ? f.yaw + (lab.yaw - f.yaw) * ease((t - B) / .5) : f.yaw, big = hook ? 1.1 + .12 * exp(-abs1(t - .36) * 5) : end ? (t < C ? 1.06 + .08 * exp(-(t - B) * 6) : 1) : 1 + .05 * T / 10, low = end ? late : 0;
    lab.shot(W, H, { top: 420 + 430 * low, bottom: 1080 + 150 * low, most: min(1.02, .92 * big), lift: .2, frame: f, yaw, squash: !end, scene: s, ribbon: t > C, mood: end ? 1 : 0 }, im => c.drawImage(im, jolt ? sin(t * 90) * 11 * jolt : 0, jolt ? cos(t * 71) * 7 * jolt : 0));
    if (hook) { loud(c, TX().hook(d)[0], W / 2, 246, 96, 560, '#ffe14d', s.sheet, 1, -.03); loud(c, TX().hook(d)[1], W / 2, 342, 74, 560, '#ffffff', s.sheet, 1, -.03); for (const w of near(film, T)) loud(c, w.w, w.x * W, max(470, w.y * H), 104, 420, s.text, s.bg, pop((T - w.t + .12) / .2), w.r); }
    else if (back) { c.fillStyle = s.text; c.globalAlpha = .16; for (let i = 0; i < 9; i++) c.fillRect(0, (i * 151 + t * 2600) % H, W, 5 + i % 3 * 5); c.globalAlpha = 1; c.font = `${V.ROUND} 66px ${F.ROUND}`; const e = W / 2 - 15 - c.measureText(TX().back).width / 2; for (const x of [-1, 0]) { c.beginPath(); c.moveTo(e - 46 + x * 46, 282); c.lineTo(e + x * 46, 250); c.lineTo(e + x * 46, 314); c.fill(); } say(c, TX().back, W / 2 + 26, 306, `${V.ROUND} 66px ${F.ROUND}`, s.text, 'center'); }
    else if (!end) {
      const p = min(1, f.peel); c.fillStyle = s.text; box(c, 80, 176, 560, 78, 39); c.fillStyle = s.bg; c.globalAlpha = .3; box(c, 100, 222, 520, 16, 8); c.globalAlpha = 1; if (p > .01) box(c, 100, 222, max(16, 520 * p), 16, 8); say(c, TX().bar, 106, 211, `${V.ROUND} 26px ${F.ROUND}`, s.bg); say(c, floor(p * 100) + '%', 614, 211, `${V.ROUND} 28px ${F.ROUND}`, s.bg, 'right');
      const v = last(film) / (B - A); for (const w of film.words) { const u = (T - w.t) / v; if (u < 0 || u > .7) continue; c.save(); c.globalAlpha = min(1, (.7 - u) * 6); loud(c, w.w, w.x * W, w.y * H, 92, 420, s.text, s.bg, pop(u / .16), w.r); c.restore(); }
      for (const w of film.cries || []) { const u = (T - w.t) / v; if (u < 0 || u > .85) continue; c.save(); c.globalAlpha = min(1, (.85 - u) * 6); loud(c, w.w, W / 2, 356, 88, 540, '#ffe14d', s.sheet, pop(u / .18), -.04); c.restore(); }
    } else {
      if (late < 1) { c.save(); c.globalAlpha = 1 - late; loud(c, d.stamp, W / 2, 290, 136, 540, '#ffe14d', s.sheet, pop((t - B) / .26), -.03); if (t > B + .22) { say(c, TX().pieces(d.peel, d.pieces), W / 2, 362, `${V.ROUND} 42px ${F.ROUND}`, s.text, 'center'); if (d.shape) say(c, TX().shape(d.shape.name), W / 2, 412, `${V.ROUND} 38px ${F.ROUND}`, s.text, 'center', 520); } c.restore(); }
      const show = (at, dy, fn) => { const k = ease((t - C - at) / .4); if (k <= 0) return; c.save(); c.globalAlpha = k; c.translate(0, dy * (1 - k)); fn(); c.restore(); };
      show(0, 26, () => { pill(c, `${Card.Y(d)} ${d.label}`, MX, 172, `${V.ROUND} 34px ${F.ROUND}`, 60, s.text, s.bg, 'center'); const h = fit(c, d.head, `${V.ROUND} $ ${F.ROUND}`, SAFE.r - SAFE.l, 3, 94, 50, 208), st = h.s * 1.12; c.fillStyle = s.text; c.textAlign = 'center'; put(c, h.L, MX, 248 + h.s * .82 + (208 - h.L.length * st) / 2, st); });
      show(.75, 20, () => { const h = fit(c, d.line || '', `700 $ ${F.SANS}`, SAFE.r - SAFE.l, 3, 37, 27, 136, 1.3), st = h.s * 1.34; c.fillStyle = s.text; c.textAlign = 'center'; put(c, h.L, MX, 470 + h.s * .82 + (136 - h.L.length * st) / 2, st); });
      show(1.5, 16, () => say(c, Card.lucky(d), MX, 644, `${V.ROUND} 38px ${F.ROUND}`, s.text, 'center', SAFE.r - SAFE.l));
      show(2.1, 16, () => { c.fillStyle = s.text; box(c, SAFE.l, 668, SAFE.r - SAFE.l, 116, 32); say(c, WORDS.t.name.word, MX, 718, `${V.ROUND} 44px ${F.ROUND}`, s.bg, 'center'); say(c, Card.what(d), MX, 762, `${V.ROUND} 32px ${F.ROUND}`, s.bg, 'center', SAFE.r - SAFE.l - 40); say(c, Card.LINK ? Card.LINK.replace(/^https:\/\//, '') : WORDS.t.card.fun, MX, 820, `700 24px ${F.SANS}`, s.text, 'center', SAFE.r - SAFE.l); });
      if (!inner && t > END - TURN) { const k = min(1, (t - END + TURN) / (TURN - .04)), r = 1400 * k * k; c.save(); c.beginPath(); c.arc(W / 2, 820, r, 0, PI * 2); c.clip(); draw(c, 0, d, lab, film, true); c.restore(); } // 첫 장면이 동그랗게 열리며 처음으로 이어진다
    }
    c.restore();
  }
  const abs1 = x => (x < 0 ? -x * 2.2 : x); // 센 순간은 빨리 다가오고 천천히 가라앉는다
  const near = (film, T) => film.words.filter(w => T - w.t > -.1 && T - w.t < .7).slice(-2);

  /* ---------- 소리: [무엇, 이름, 언제, 크기, 어디서부터, 길이, 끝에서 줄이기]. 무엇은 'song' | 'sys' | 'ball' ---------- */
  function score(film, track) {
    const out = [['song', track, 0, .5, 10 - B, B, .05], ['song', 'lobby', C, .42, .3, END - C, .3], ['sys', 'boom', .3, .85], ['sys', 'down', HOOK - .06, .5], ['sys', 'go', A - .06, .5], ['sys', 'over', B - .02, .7], ['sys', 'great', B + .12, .6], ['sys', 'stamp', C, .6], ['sys', 'glint', C + .75, .45], ['sys', 'glint', C + 1.5, .4], ['sys', 'word', C + 2.1, .4], ['sys', 'brush', END - TURN, .5]], p = peak(film), L = last(film); let was = -1;
    for (const e of film.beats) { const h = (e.t - p + .3) / .82; if (h >= 0 && h < HOOK - .05) out.push(['ball', e.k, h, .3 + .6 * e.p]); }
    for (const e of film.beats) { const at = A + e.t / L * (B - A); if (e.t > L + .01 || at - was < .042) continue; was = at; out.push(['ball', e.k, at, .25 + .6 * e.p]); }
    for (const w of film.cries || []) out.push(['sys', 'power', A + w.t / L * (B - A), .6]); return out;
  }

  const TYPES = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const type = () => typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream ? '' : TYPES.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || '';
  function run({ canvas, d, lab, film, snd, music, voice, track, onTime, stop }) { // 화면에 보여 주면서 동시에 담는다. 담을 수 없는 기기면 보여 주기만 한다. 돌려주는 것: {blob, sound} 또는 null
    return new Promise((ok, no) => {
      canvas.width = W; canvas.height = H; const c = canvas.getContext('2d'), kind = type(), live = snd.ac && snd.ac.state === 'running'; let rec = null, parts = [], dest = null, on = [], from = 0, dead = false;
      try { if (kind) { const st = canvas.captureStream(30); if (live) { dest = snd.ac.createMediaStreamDestination(); for (const tr of dest.stream.getAudioTracks()) st.addTrack(tr); } rec = new MediaRecorder(st, { mimeType: kind, videoBitsPerSecond: 7e6, audioBitsPerSecond: 160e3 }); rec.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); }; rec.onstop = () => { on.forEach(s => { try { s.stop(); } catch (e) {} }); ok(dead ? null : { blob: new Blob(parts, { type: kind.split(';')[0] }), sound: !!dest }); }; rec.onerror = () => { dead = true; }; } } catch (e) { rec = null; }
      const sound = () => { // 소리를 꺼 두었으면 휴대폰에서는 조용하고, 영상에는 그대로 들어간다
        if (!live) return; const ac = snd.ac, t0 = ac.currentTime + .05, mix = ac.createDynamicsCompressor(); mix.threshold.value = -12; mix.ratio.value = 5; mix.attack.value = .002; mix.release.value = .08; if (dest) mix.connect(dest); const bus = {}; for (const [k, open] of [['song', music.on], ['sfx', snd.on]]) { const g = bus[k] = ac.createGain(), out = ac.createGain(); out.gain.value = open ? .9 : 0; g.connect(mix); g.connect(out); out.connect(ac.destination); }
        for (const [kind, name, at, g, off = 0, len, fade] of score(film, track)) { let b; if (kind === 'song') { b = music.buf[name]; if (!b || b === 'wait') continue; } else { const set = snd.set(kind === 'sys' ? 'sys' : voice, name); b = set[Math.random() * set.length | 0]; } if (!b) continue; const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; v.gain.value = g; if (fade) { v.gain.setValueAtTime(g, t0 + at + len - fade); v.gain.linearRampToValueAtTime(0, t0 + at + len); } s.connect(v); v.connect(bus[kind === 'song' ? 'song' : 'sfx']); len ? s.start(t0 + at, off, len) : s.start(t0 + at, off); on.push(s); }
      };
      const tick = now => { if (!from) from = now; const t = (now - from) / 1000; if (stop && stop()) { dead = true; if (rec && rec.state !== 'inactive') rec.stop(); else ok(null); return; } try { draw(c, min(END - .01, t), d, lab, film); } catch (e) { return no(e); } if (onTime) onTime(min(1, t / END)); if (t < END) requestAnimationFrame(tick); else if (rec) rec.stop(); else ok(null); };
      try { draw(c, 0, d, lab, film); if (rec) rec.start(500); sound(); requestAnimationFrame(tick); } catch (e) { no(e); }
    });
  }
  return { draw, run, type, score, W, H, END, A, B, C, HOOK, SAFE };
});
