/* 포춘 왁뿌: 세로 영상(틱톡, 릴스, 쇼츠). 적어 둔 10초(film.js)를 다시 그리고 소리를 얹어 이 기기에서 영상 파일로 만든다. 어디에도 올리지 않는다.
   차례: 가장 센 순간(HOOK) → 되감기 → 10초를 빨리 → 속 캐릭터 → 점괘 → 첫 장면으로 이어지며 끝. 그래서 되풀이해도 끊기지 않는다.
   읽을 글은 모두 SAFE 안에만 둔다. 틱톡 안내 틀(720×1280)에서 위 160, 아래 440, 왼쪽 80, 오른쪽 아래 단추 자리 120이 가려진다.
   score()는 소리의 차례표다. 화면에서도, 시험 도구에서도 같은 표를 쓴다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./card.js')); else root.WakClip = make(root.WakCard); })(this, function (Card) {
  'use strict';
  const { min, max, exp, sin, cos, PI, floor, ceil } = Math, W = 720, H = 1280, HOOK = .95, A = 1.3, B = 5.9, C = 6.9, END = 12.4, TURN = .42, SAFE = { l: 80, r: 600, t: 164, b: 836 }, MX = (SAFE.l + SAFE.r) / 2;
  const ease = x => 1 - (1 - min(1, max(0, x))) ** 3, pop = x => { x = min(1, max(0, x)); return 1 + 1.7 * (x - 1) ** 3 + .7 * (x - 1) ** 2 + (x < .001 ? 1e-3 : 0); };
  const { say, deco } = Card.kit;
  const last = film => max(1, film.f.length ? film.f[film.f.length - 1].t : 10); // 일찍 완파하면 거기까지만
  function peak(film) { // 0.45초 사이에 왁스가 가장 많이 떨어진 때
    if (film.top !== undefined && film.topN === film.f.length) return film.top; const A = film.f; let best = -1, at = last(film) / 2; for (let i = 0, j = 0; i < A.length; i++) { while (A[i].t - A[j].t > .45) j++; const k = A[i].peel - A[j].peel + (A[i].t < 1 ? -.05 : 0); if (k > best) { best = k; at = (A[i].t + A[j].t) / 2; } } film.top = at; film.topN = A.length; return at;
  }
  const when = (t, film) => { const p = peak(film), L = last(film); return t < HOOK ? max(0, min(L, p - .3 + t * .82)) : t < A ? max(0, (p + .48) * (1 - ease((t - HOOK) / (A - HOOK - .04)))) : min(L, (t - A) / (B - A) * L); }; // 영상의 때 → 부수던 때
  const box = (c, x, y, w, h, r) => { Card.kit.round(c, x, y, w, h, r); c.fill(); };
  function loud(c, t, x, y, size, wide, fill, edge, k = 1, turn = 0, font) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); c.textAlign = 'center'; c.lineJoin = 'round'; let z = size; c.font = '400 ' + z + 'px ' + font; const w = c.measureText(t).width; if (w > wide) { z = floor(size * wide / w); c.font = '400 ' + z + 'px ' + font; } c.lineWidth = z * .26; c.strokeStyle = edge; c.strokeText(t, 0, 0); c.fillStyle = fill; c.fillText(t, 0, 0); c.restore(); }
  function rays(c, s, t, k) { c.save(); c.translate(W / 2, 760); c.fillStyle = s.ink; c.globalAlpha = .8 * k; for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2 + (i % 3) * .05 + floor(t * 14) * .7, r = 300 + (i * 53 % 90), w = .02 + (i * 31 % 10) * .003; c.beginPath(); c.moveTo(cos(a) * r, sin(a) * r); c.lineTo(cos(a - w) * 1200, sin(a - w) * 1200); c.lineTo(cos(a + w) * 1200, sin(a + w) * 1200); c.fill(); } c.restore(); }
  // 언어를 바꾼 영상도 같은 게임 장면을 쓴다. 시청자에게 보일 문장은 화면 언어와 독립적이다.
  const roundFont = (e, n) => '400 ' + n + 'px ' + e.font;
  const sans = (e, n) => '700 ' + n + 'px ' + e.sans;
  const width = SAFE.r - SAFE.l;
  const layouts = new WeakMap();
  function tokens(text, id) {
    if (id === 'en' || id === 'ko') return text.split(/(\s+)/);
    const words = [];
    const parts = typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter(id, { granularity: 'word' }).segment(text), x => x.segment)
      : Array.from(text);
    for (const token of parts) {
      const i = words.length - 1;
      if (i >= 0 && (/^[、。，．！？!?」』）】…・：ー]/u.test(token) || /[「『（【]$/u.test(words[i]))) words[i] += token;
      else words.push(token);
    }
    return words;
  }
  // 같은 장면의 수십 프레임에서 문장을 다시 나누고 재지 않는다.
  function lines(c, e, text, y, size, count, ink, bold = false) {
    if (!layouts.has(e)) layouts.set(e, new Map());
    const cache = layouts.get(e), key = [size, count, bold, text].join('|');
    const font = bold ? sans : roundFont;
    if (!cache.has(key)) {
      const units = tokens(text, e.id);
      let rows;
      for (; size >= 18; size -= 2) {
        c.font = font(e, size); rows = [''];
        for (const word of units) {
          const i = rows.length - 1;
          if (rows[i] && c.measureText(rows[i] + word).width > width - 18) rows.push(word.trimStart());
          else rows[i] += word;
        }
        rows = rows.map(x => x.trim()).filter(Boolean);
        if (rows.length <= count && rows.every(x => c.measureText(x).width <= width - 18)) break;
      }
      cache.set(key, { rows, size });
    }
    const layout = cache.get(key);
    c.font = font(e, layout.size); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    layout.rows.forEach((line,i) => c.fillText(line, MX, y + (i - (layout.rows.length - 1) / 2) * layout.size * 1.21, width - 18));
    c.textBaseline = 'alphabetic';
  }
  function shot(c, lab, scene, options) {
    const scale = c.canvas.width / W;
    lab.shot(W * scale, H * scale, { ...options, scene, top: options.top * scale, bottom: options.bottom * scale },
      im => c.drawImage(im, 0, 0, W, H));
  }
  function background(c, d) {
    c.fillStyle = d.scene.bg; c.fillRect(0, 0, W, H);
    deco(c, W, H, d.deco, d.scene.bg);
  }
  function cover(c, d, lab) {
    const e = d.edition, s = d.scene;
    c.save(); c.scale(c.canvas.width / W, c.canvas.height / H); background(c, d); rays(c, s, .23, .65);
    shot(c, lab, s, { top: 430, bottom: 1060, most: .88, alone: true, mood: 1, lift: .17 });
    c.fillStyle = s.sheet; box(c, SAFE.l, 122, width, 73, 36);
    say(c, e.lead, MX, 171, roundFont(e, 40), s.on, 'center', width - 44);
    lines(c, e, e.hook, 315, 87, 2, s.text);
    say(c, e.brand, MX, 1160, roundFont(e, 53), s.text, 'center', width);
    c.restore();
  }
  function draw(c, t, d, lab, film, inner) {
    const e = d.edition, s = d.scene, end = t >= B, hook = t < HOOK, back = !hook && t < A;
    const T = end ? last(film) : when(t, film), f = end ? lab.end : film.at(T);
    c.save(); background(c, d);
    if (hook) rays(c, s, t, 1);
    else if (!back && !end) {
      const n = max(1, ceil(10 - T)), k = 1 + .2 * max(0, (10 - T) % 1 - .75) * 4;
      c.save(); c.translate(W / 2, 470); c.scale(k, k);
      say(c, String(n), 0, 160, roundFont(e, 440), s.ink, 'center', 660); c.restore();
    }
    const low = end ? ease((t - C + .22) / .5) : 0;
    const yaw = end ? f.yaw + (lab.yaw - f.yaw) * ease((t - B) / .5) + .16 * sin((t - B) * 1.7) : f.yaw;
    shot(c, lab, s, { top: 415 + 393 * low, bottom: 1080 + 114 * low, most: hook ? 1.04 : .94, lift: .2, frame: f, yaw, squash: !end, mood: end ? 1 : 0 });
    if (hook) {
      c.fillStyle = s.sheet; box(c, SAFE.l, 164, width, 61, 32);
      say(c, e.lead, MX, 206, roundFont(e, 34), s.on, 'center', width - 44);
      lines(c, e, e.hook, 320, 75, 2, s.text);
    } else if (back) {
      c.save(); c.globalAlpha = .14; c.fillStyle = s.text;
      for (let i = 0; i < 9; i++) c.fillRect(0, (i * 151 + t * 2600) % H, W, 5 + i % 3 * 5);
      c.restore(); say(c, '◀◀  ' + e.back, MX, 315, roundFont(e, 65), s.text, 'center', width);
    } else if (!end) {
      const pct = min(1, f.peel);
      c.fillStyle = s.text; box(c, SAFE.l, 175, width, 78, 38);
      c.fillStyle = s.bg; c.globalAlpha = .3; box(c, 100, 222, width - 40, 15, 8); c.globalAlpha = 1;
      if (pct > .01) box(c, 100, 222, max(16, (width - 40) * pct), 15, 8);
      say(c, e.bar, 106, 211, roundFont(e, 26), s.bg, 'left', width - 135);
      say(c, floor(pct * 100) + '%', SAFE.r - 24, 211, roundFont(e, 28), s.bg, 'right');
      say(c, t < 3.6 ? e.cues[1][2] : e.ball, MX, 321, roundFont(e, 48), s.text, 'center', width);
    }
    if (!end && !back) {
      const speed = hook ? .82 : last(film) / (B - A);
      const word = film.words.filter(w => T >= w.t && T - w.t < speed * .56).at(-1);
      if (word) {
        const i = d.word.indexOf(word.w);
        const text = i >= 0 ? e.words[i] : word.w === d.look.finish ? e.finish : e.special + '!';
        const u = (T - word.t) / speed;
        c.save(); c.globalAlpha = min(1, (.56 - u) * 6);
        loud(c, text, MX, min(790, max(425, word.y * H)), 82, width - 112, s.on, s.sheet, pop(u / .15), word.r, e.font);
        c.restore();
      }
    } else if (end) {
      if (t < C) {
        loud(c, e.stamp, MX, 295, 112, width - 90, '#ffe14d', s.sheet, pop((t - B) / .23), -.025, e.font);
        say(c, e.stats, MX, 380, sans(e, 39), s.text, 'center', width);
      } else if (t < e.cues.at(-1)[0]) {
        c.fillStyle = s.sheet; box(c, SAFE.l, 164, width, 62, 31);
        say(c, e.lead + ' · ' + e.ball, MX, 206, roundFont(e, 35), s.on, 'center', width - 44);
        const part = e.cues.findIndex(([,to]) => t < to);
        const [from, , phrase] = e.cues[part];
        const slide = ease((t - from - (part === 4 ? .12 : 0)) / .23);
        c.save(); c.globalAlpha = slide; c.translate(0, 26 * (1 - slide));
        if (!e.ai) {
          lines(c, e, e.stamp, 389, 94, 2, s.text);
          lines(c, e, e.stats, 614, 45, 3, s.text, true);
        } else if (part === 4) {
          lines(c, e, e.head, 472, 92, 4, s.text);
        } else if (part === e.cues.length - 2) {
          c.fillStyle = s.sheet; box(c, SAFE.l, 296, width, 354, 55);
          say(c, e.itemLabel, MX, 388, roundFont(e, 41), s.on, 'center', width - 70);
          lines(c, e, e.lucky, 511, 80, 2, '#ffe14d');
        } else {
          const count = e.cues.length - 7;
          for (let i = 0; i < count; i++) {
            c.fillStyle = i === part - 5 ? s.text : s.ink;
            box(c, MX + (i - (count - 1) / 2) * 59 - 24, 288, 48, 12, 6);
          }
          lines(c, e, phrase, 527, 65, 5, s.text, true);
        }
        c.restore();
      } else {
        say(c, e.brand, MX, 224, roundFont(e, 50), s.text, 'center', width);
        lines(c, e, e.call, 369, 78, 2, s.text);
        c.fillStyle = s.sheet; box(c, SAFE.l, 530, width, 191, 39);
        say(c, e.points + '  ' + e.score, MX, 609, roundFont(e, 62), '#ffe14d', 'center', width - 52);
        say(c, e.include ? e.token : e.best + ' · ' + e.peel + '%', MX, 685, e.include ? 'bold 42px monospace' : roundFont(e, 41), s.on, 'center', width - 42);
        if (!inner && t > e.end - TURN) {
          const k = min(1, (t - e.end + TURN) / (TURN - .04));
          c.save(); c.beginPath(); c.arc(W / 2, 820, 1400 * k * k, 0, PI * 2); c.clip(); draw(c, 0, d, lab, film, true); c.restore();
        }
      }
    }
    c.restore();
  }

  /* ---------- 소리: [무엇, 이름, 언제, 크기, 어디서부터, 길이, 끝에서 줄이기]. 무엇은 'song' | 'sys' | 'ball' ---------- */
  function score(film, track, edition) {
    const duration = edition?.end || END;
    const out = [['song', track, 0, .5, 10 - B, B, .05], ['song', 'lobby', C, .42, .3, duration - C, .3], ['sys', 'boom', .3, .85], ['sys', 'down', HOOK - .06, .5], ['sys', 'go', A - .06, .5], ['sys', 'over', B - .02, .7], ['sys', 'great', B + .12, .6], ['sys', 'stamp', C, .6], ['sys', 'glint', C + .75, .45], ['sys', 'glint', C + 1.5, .4], ['sys', 'word', C + 2.1, .4], ['sys', 'brush', duration - TURN, .5]], p = peak(film), L = last(film); let was = -1;
    if (edition?.ai) {
      for (const [start] of edition.cues.slice(5, -2)) out.push(['sys','tap',start,.42]);
      out.push(['sys','tada',edition.cues.at(-2)[0],.55]);
    }
    for (const e of film.beats) { const h = (e.t - p + .3) / .82; if (h >= 0 && h < HOOK - .05) out.push(['ball', e.k, h, .3 + .6 * e.p]); }
    for (const e of film.beats) { const at = A + e.t / L * (B - A); if (e.t > L + .01 || at - was < .042) continue; was = at; out.push(['ball', e.k, at, .25 + .6 * e.p]); }
    for (const w of film.cries || []) out.push(['sys', 'power', A + w.t / L * (B - A), .6]); return out;
  }

  const TYPES = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const type = () => typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream ? '' : TYPES.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || '';
  function run({ canvas, d, lab, film, snd, music, voice, track, onTime, stop, scale = 1, audio = 0 }) { // 화면에 보여 주면서 동시에 담는다. 담을 수 없는 기기면 보여 주기만 한다. 돌려주는 것: {blob, sound} 또는 null
    return new Promise((ok, no) => {
      canvas.width = W * scale; canvas.height = H * scale;
      const c = canvas.getContext('2d'), kind = type(), live = audio !== 2 && snd.ac?.state === 'running';
      c.scale(scale, scale);
      let rec, stream, dest, from, frame, finished = false;
      const on = [], parts = [];
      function finish(blob = null, error = null) {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(frame);
        document.removeEventListener('visibilitychange', hidden);
        if (rec && rec.state !== 'inactive') { try { rec.stop(); } catch (e) {} }
        for (const s of on) { try { s.stop(); } catch (e) {} }
        stream?.getTracks().forEach(t => t.stop());
        if (error) no(error);
        else ok(blob && { blob, sound: !!dest });
      }
      function hidden() { if (document.hidden) finish(); }
      document.addEventListener('visibilitychange', hidden);
      if (kind) {
        try {
          stream = canvas.captureStream(30);
          if (live) {
            dest = snd.ac.createMediaStreamDestination();
            for (const t of dest.stream.getAudioTracks()) stream.addTrack(t);
          }
          rec = new MediaRecorder(stream, { mimeType: kind, videoBitsPerSecond: scale > 1 ? 10000000 : 7000000, audioBitsPerSecond: 160000 });
          rec.ondataavailable = e => { if (e.data?.size && !finished) parts.push(e.data); };
          rec.onstop = () => { if (!finished) finish(new Blob(parts, { type: kind.split(';')[0] })); };
          rec.onerror = () => finish();
        } catch (e) { finish(null, e); return; }
      }
      const sound = () => { // 소리를 꺼 두었으면 휴대폰에서는 조용하고, 영상에는 그대로 들어간다
        if (!live) return; const ac = snd.ac, t0 = ac.currentTime + .05, mix = ac.createDynamicsCompressor(); mix.threshold.value = -12; mix.ratio.value = 5; mix.attack.value = .002; mix.release.value = .08; if (dest) mix.connect(dest); const bus = {}; for (const [k, open] of [['song', music.on], ['sfx', snd.on]]) { const g = bus[k] = ac.createGain(), out = ac.createGain(); out.gain.value = open ? .9 : 0; g.connect(mix); g.connect(out); out.connect(ac.destination); }
        for (const [kind, name, at, g, off = 0, len, fade] of score(film, track, d.edition)) { let b; if (kind === 'song') { if (audio === 1) continue; b = music.buf[name]; if (!b || b === 'wait') continue; } else { const set = snd.set(kind === 'sys' ? 'sys' : voice, name); b = set[Math.random() * set.length | 0]; } if (!b) continue; const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; v.gain.value = g; if (fade) { v.gain.setValueAtTime(g, t0 + at + len - fade); v.gain.linearRampToValueAtTime(0, t0 + at + len); } s.connect(v); v.connect(bus[kind === 'song' ? 'song' : 'sfx']); len ? s.start(t0 + at, off, len) : s.start(t0 + at, off); on.push(s); }
      };
      function tick(now) {
        if (finished) return;
        if (stop?.()) return finish();
        const elapsed = (now - from) / 1000, end = d.edition.end;
        try {
          draw(c, min(end - .01, elapsed), d, lab, film);
          onTime?.(min(1, elapsed / end));
          if (elapsed < end) frame = requestAnimationFrame(tick);
          else if (rec) rec.stop();
          else finish();
        } catch (error) { finish(null, error); }
      }
      try {
        draw(c, 0, d, lab, film);
        rec?.start(500); from = performance.now(); sound();
        frame = requestAnimationFrame(tick);
      } catch (error) { finish(null, error); }
    });
  }
  return { draw, cover, run, type, score, W, H, END, A, B, C, HOOK, SAFE };
});
