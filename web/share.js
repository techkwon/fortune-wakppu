/* 포춘 왁뿌: 공유 화면. 올리는 곳(피드, 스토리, 대화방)을 고르고 카드 아홉 가지를 넘겨 보다가 저장한다. 소리가 든 세로 영상(틱톡, 릴스, 쇼츠)도 여기서 만든다. */
{
  'use strict';
  const { FORMAT, STYLE, LINK } = WakCard, S = () => WakWords.t.share, NAME = () => WakWords.t.name.file, rest = ms => new Promise(ok => setTimeout(ok, ms));
  window.WakShare = function (P) { // P: main.js가 빌려주는 것들
    const { $, snd, music, calm, box, cover } = P, reel = $('reel'), tabs = $('styles'), sizes = $('sizes'); let set = null, picked = 0, task = 0, form = FORMAT.some(f => f.id === box.get('form')) ? box.get('form') : 'feed', order = [], saver = null, said = 0, making = false, film = null;
    const drop = () => { if (!set) return; film = null; for (const u of set.urls) URL.revokeObjectURL(u); set = null; }, now = () => set && set.got[form + order[picked]];
    const mark = () => set && set.d.day ? set.d.day.replace(/\s/g, '') : '2027'; const tell = (t, bad) => { $('cnote').className = 'live' + (bad ? ' bad' : ''); $('cnote').textContent = t; };
    function shuffle() { // 처음 보이는 모양이 판마다 다르고, 지난번과 같은 것이 맨 앞에 오지 않는다
      const last = box.get('style'), ids = STYLE.map(s => s.id), i = Math.max(0, ids.indexOf(last)), k = 1 + (Math.random() * (ids.length - 1) | 0), a = (i + k) % ids.length; order = [...ids.slice(a), ...ids.slice(0, a)]; box.set('style', order[0]);
    }
    const play = () => WakWords.t.play;
    const nameOf = id => id === 'record' ? play().record : STYLE.find(x => x.id === id).name;
    const caption = () => [WakWords.t.name.word, WakScore.caption(set.d.record, play()), LINK].filter(Boolean).join('\n');
    const alt = c => c.record ? WakScore.caption(set.d.record, play()) : S().alt(c.name, set.d.head);
    function prepare() {
      if (set && set.round === P.round()) return;
      drop(); shuffle(); said = Math.random() * WakCard.words().length | 0; film = null;
      set = { round: P.round(), d: P.data(), lab: P.lab(), still: !!P.film().still, got: {}, urls: [], faces: {}, styles: order };
    }
    function open() {
      prepare(); cover('card'); tell('');
      if (set.record !== undefined) { fill(); return; }
      $('kinds').hidden = !set.d.head;
      $('card').querySelector('h2').textContent = set.d.head ? WakWords.t.ui.card : play().record;
      select(true);
    }
    function select(record) {
      set.record = record;
      order = record ? ['record'] : set.styles;
      [...$('kinds').children].forEach((b, i) => b.setAttribute('aria-pressed', i === (record ? 0 : 1)));
      tell(!record && set.still ? S().noclip : '');
      lay(); fill();
    }
    $('kinds').firstElementChild.onclick = () => select(true);
    $('kinds').lastElementChild.onclick = () => select(false);
    function lay() {
      clearTimeout(wait);
      $('movie').hidden = set.still || set.record;
      tabs.hidden = set.record;
      $('card').dataset.record = set.record ? 1 : 0;
      $('retrycard').hidden = true;
      const f = FORMAT.find(x => x.id === form); $('card').style.setProperty('--ar', f.w / f.h); sizes.textContent = tabs.textContent = reel.textContent = ''; picked = 0; reel.scrollLeft = 0;
      for (const x of FORMAT) { const b = document.createElement('button'); b.textContent = x.name; b.setAttribute('aria-pressed', x.id === form); b.onclick = () => { if (x.id === form) return; snd.play('sys', 'tap'); const keep = order[picked]; form = x.id; box.set('form', form); lay(); go(order.indexOf(keep), true); fill(); }; sizes.append(b); }
      order.forEach((id, i) => { const g = document.createElement('figure'), p = document.createElement('p'), b = document.createElement('button'); p.textContent = S().drawing; g.append(p); g.tabIndex = 0; g.setAttribute('role', 'button'); g.setAttribute('aria-label', nameOf(id) + ' · ' + WakWords.t.ui.full);
        g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.click(); } };
        g.onclick = () => picked === i ? big() : go(i); reel.append(g); b.textContent = nameOf(id); b.onclick = () => { snd.play('sys', 'tap'); go(i); }; tabs.append(b); const c = set.got[form + id]; if (c) show(g, c); }); pick(0);
    }
    const show = (g, c) => { const im = new Image(); im.alt = alt(c); im.onload = () => { g.textContent = ''; g.append(im); }; im.src = c.url; };
    async function face(ids) { // 고른 글꼴은 카드를 열 때 처음 받는다
      const s = set, need = WakCard.fonts(ids).filter(f => !s.faces[f]); for (const f of need) s.faces[f] = 1; if (!need.length || !document.fonts || !document.fonts.load) return; await WakWords.cards(); const all = WakCard.letters(s.d); await Promise.race([Promise.all(need.map(f => document.fonts.load(f, all).catch(() => 0))), rest(5000)]);
    }
    // 한 번에 한 장씩. 화면을 닫거나 크기·카드 종류를 바꾸면 예전 작업은 버린다.
    async function fill() {
      const s = set, at = form, my = ++task;
      const live = () => set === s && my === task && !$('card').hidden;
      $('retrycard').hidden = true;
      try {
        while (live()) {
          const near = order.map((id, i) => [Math.abs(i - picked), id]).sort((a, b) => a[0] - b[0]).find(([, id]) => !s.got[at + id]);
          if (!near) return;
          const id = near[1], record = id === 'record';
          if (record) await Promise.race([document.fonts?.ready, rest(650)]);
          else await face([id]);
          if (!live()) return;
          if (making) { await rest(300); continue; }
          const f = FORMAT.find(x => x.id === at), k = document.createElement('canvas');
          k.width = f.w; k.height = f.h;
          let blob;
          try {
            WakCard.draw(id, at, k.getContext('2d'), s.d, s.lab);
            blob = await new Promise(ok => k.toBlob(ok, 'image/jpeg', .93));
          } finally { k.width = k.height = 1; }
          if (!live()) return;
          if (!blob) throw new Error('JPEG');
          const url = URL.createObjectURL(blob); s.urls.push(url);
          const card = s.got[at + id] = { record, name: nameOf(id), size: f.name, blob, url };
          const i = order.indexOf(id);
          show(reel.children[i], card);
          if (i === picked) pick(i);
          await rest(60);
        }
      } catch (e) {
        if (live()) { tell(play().failed, true); $('retrycard').hidden = false; }
      }
    }
    $('retrycard').onclick = () => { tell(''); fill(); };
    function pick(i) { if (i < 0 || i >= order.length) return; picked = i; [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('sendcard').disabled = $('savecard').disabled = !now(); const b = tabs.children[i]; if (b && tabs.scrollWidth > tabs.clientWidth) { const x = b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2; try { tabs.scrollTo({ left: x, behavior: calm ? 'auto' : 'smooth' }); } catch (e) { tabs.scrollLeft = x; } } }
    function go(i, still) { const f = reel.children[i]; if (!f) return; const x = f.offsetLeft - (reel.clientWidth - f.offsetWidth) / 2; try { reel.scrollTo({ left: x, behavior: calm || still ? 'auto' : 'smooth' }); } catch (e) { reel.scrollLeft = x; } pick(i); }
    let wait = 0; reel.addEventListener('scroll', () => { const m = reel.scrollLeft + reel.clientWidth / 2; let best = 0, gap = 1e9; [...reel.children].forEach((f, i) => { const x = Math.abs(f.offsetLeft + f.offsetWidth / 2 - m); if (x < gap) { gap = x; best = i; } }); clearTimeout(wait); wait = setTimeout(() => { if (best !== picked) pick(best); }, 60); }, { passive: true });
    function big() { const c = now(); if (!c) return; const im = new Image(), f = FORMAT.find(x => x.id === form); im.alt = alt(c); im.src = c.url; $('big').style.setProperty('--ar', f.w / f.h); $('big').textContent = ''; $('big').append(im); $('bigsay').textContent = S().big; $('filmacts').hidden = true; $('full').hidden = false; }
    $('full').onclick = e => { if (e.target.closest && e.target.closest('#filmacts,video')) return; $('full').hidden = true; if (making) making = 'stop'; const v = $('big').querySelector('video'); if (v) { v.pause(); v.remove(); } if (!$('studio').hidden) $('render').focus({ preventScroll: true }); };

    /* ---------- 저장과 복사 ---------- */
    function keep(blob, name, done) { // done(알릴 글, 저장이 막혔는지, 저장됐는지)
      // 누른 그 순간에 저장을 부른다. 공유 창은 따로 단추가 있다(send). 공유 창이 떠도 파일 없이 링크만 넘어가는 기기가 있어서, 저장은 늘 저장으로 남겨 둔다
      const hand = () => done(S().hand, true);
      if (saver) { let over = false; const end = done, slow = setTimeout(() => { if (!over) end(S().slow); }, 6000); done = (...a) => { over = true; clearTimeout(slow); end(...a); }; end(S().saving); saver.save({ filename: name, data: blob }).then(() => done(S().saved, false, true), e => { const k = e && e.code; if (k === 'declined') done(''); else if (k === 'rate_limited') done(S().busy); else { if (k !== 'too_large' && k !== 'bad_request') saver = null; hand(); } }); }
      else if (LINK) { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); done(S().saved2, false, true); } else hand();
    }
    $('savecard').onclick = () => { const c = now(); if (!c) return; snd.play('sys', 'tap'); keep(c.blob, `${NAME()}_${mark()}_${c.name}_${c.size}.jpg`, (t, hand) => { tell(t); if (hand) big(); }); };
    function send(c) {
      try {
        const file = new File([c.blob], NAME() + '_' + mark() + '_' + c.name + '.jpg', { type: c.blob.type });
        if (!navigator.canShare?.({ files: [file] })) return tell(S().nosend, true);
        tell(S().onlylink);
        navigator.share({ files: [file], text: c.record ? caption() : WakCard.words()[said][1](set.d) })
          .catch(e => { if (e?.name !== 'AbortError') tell(S().nosend, true); else tell(''); });
      } catch (e) { tell(S().nosend, true); }
    }
    $('sendcard').hidden = !(LINK && navigator.canShare && navigator.share); $('sendcard').onclick = () => { const c = now(); if (!c) return; snd.play('sys', 'tap'); send(c); }; // 공개판에서만 나온다
    function copy(text, parent, done) {
      const fallback = () => {
        const a = document.createElement('textarea'); a.value = text;
        a.style.cssText = 'position:fixed;left:-999px;top:0'; parent.append(a); a.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        a.remove(); done(ok);
      };
      try { navigator.clipboard.writeText(text).then(() => done(true), fallback); } catch (e) { fallback(); }
    }
    $('copycard').onclick = () => {
      if (!set) return;
      snd.play('sys', 'tap'); said = (said + 1) % WakCard.words().length;
      const [name, make] = WakCard.words()[said], s = set, record = s.record;
      copy(record ? caption() : make(s.d), $('card'), ok => {
        if (s === set) tell(!ok ? S().nocopy : record ? play().copied : S().copied(name), !ok);
      });
    };

    /* ---------- 세로 영상: 틱톡, 릴스, 쇼츠 ---------- */
    const mp4 = b => /mp4/.test(b.type), title = b => `Wakppu_${film.edition.id}${film.edition.include ? '_' + film.edition.token : ''}.${mp4(b) ? 'mp4' : 'webm'}`, noShare = () => { const p = document.permissionsPolicy || document.featurePolicy; try { return !!(p && p.allowsFeature && !p.allowsFeature('web-share')); } catch (e) { return false; } };
    function store(blob, why) { keep(blob, title(blob), (t, hand, good) => { if (hand) return stuck(); $('bigsay').textContent = !t ? S().cancel : good ? (why ? why() : '') || S().store : t; }); }
    function stuck() { // 공유도 저장도 막힌 곳. 막다른 길로 두지 않고, 화면 녹화로 담는 길을 단추로 준다
      $('bigsay').textContent = S().stuck; const b = $('filmsave'); $('filmacts').hidden = false; b.textContent = S().replay;
      b.onclick = () => { const v = $('big').querySelector('video'); if (!v) return; $('filmacts').hidden = true; $('bigsay').textContent = ''; music.stop(.1); v.loop = false; v.muted = false; try { v.currentTime = 0; } catch (e) {} v.play().catch(() => {}); v.onended = () => { v.onended = null; v.muted = v.loop = true; v.play().catch(() => {}); $('filmacts').hidden = false; $('bigsay').textContent = S().recorded; music.play('lobby'); }; };
    }
    function post(blob) { // 직접 누른 공유와 저장만 실행한다.
      let copied = false; try { const p = navigator.clipboard.writeText(film.edition.description); if (p && p.then) p.then(() => { copied = true; }, () => {}); } catch (e) {}
      const how = () => store(blob, () => S().how(copied)); if (!LINK) return how(); let f = null; try { f = new File([blob], title(blob), { type: blob.type }); } catch (e) {}
      let ok = false; try { ok = !noShare() && !!(f && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) {} if (!ok) return how(); $('bigsay').textContent = S().pick;
      navigator.share({ files: [f] }).then(() => { $('bigsay').textContent = S().shared(copied); }, e => { if (!e || e.name !== 'AbortError') how(); });
    }
    async function movie(edition, scale, audio) {
      const key = [edition.id, edition.ai, edition.include, scale, audio].join('-');
      if (!set || making) return; snd.wake(); snd.play('sys', 'tap'); const s = set, can = WakClip.type(), view = $('big'), k = document.createElement('canvas'), note = $('bigsay'), acts = $('filmacts'); view.style.setProperty('--ar', WakClip.W / WakClip.H); view.textContent = ''; k.width = WakClip.W * scale; k.height = WakClip.H * scale;
      view.append(k); $('full').hidden = false; acts.hidden = true;
      $('fullclose').focus({ preventScroll: true });
      const again = o => { acts.hidden = false; $('filmpost').textContent = S().post[LINK ? 1 : 0]; $('filmpost').hidden = false; $('filmsave').textContent = S().save[LINK ? 1 : 0]; $('filmpost').onclick = () => { snd.play('sys', 'tap'); post(o.blob); }; $('filmsave').onclick = () => { snd.play('sys', 'tap'); store(o.blob); }; note.textContent = !mp4(o.blob) ? S().webm : audio === 2 ? playText().sounds[2] : o.sound ? S().done : S().mute; };
      if (film && film.key === key) { const v = document.createElement('video'); v.src = film.url; v.controls = true; v.loop = v.playsInline = v.muted = true; v.play().catch(() => {}); view.textContent = ''; view.append(v); return again(film); }
      if (film) { URL.revokeObjectURL(film.url); s.urls = s.urls.filter(x => x !== film.url); film = null; }
      making = true; music.stop(.1); note.textContent = S().making;
      const free = s.lab.keep(k.width, k.height);
      let out = null, quiet = !snd.on && !music.on && audio !== 2;
      try { out = await WakClip.run({ canvas: k, d: { ...s.d, edition }, scale, audio, lab: s.lab, film: P.film(), snd, music, voice: P.voice(), track: P.track(), stop: () => making === 'stop' || set !== s || document.hidden, onTime: u => { note.textContent = can ? S().step(Math.floor(u * 100), quiet) : S().norec; } }); } catch (e) { note.textContent = S().broke; }
      free(); const stopped = making === 'stop'; making = false; music.play('lobby'); if (stopped || set !== s) { $('full').hidden = true; return; } if (out && out.blob.size > 1000) { const u = URL.createObjectURL(out.blob); s.urls.push(u); film = { blob: out.blob, sound: out.sound, url: u, edition, key }; again(film); const v = document.createElement('video'); v.src = u; v.controls = true; v.loop = v.playsInline = v.muted = true; v.oncanplay = () => { if (!$('full').hidden && film && film.url === u) { view.textContent = ''; view.append(v); } }; v.play().catch(() => {}); } else { note.textContent = can ? S().halt : S().norec2; acts.hidden = false; $('filmpost').hidden = true; $('filmsave').textContent = can ? S().remake : S().replay; $('filmsave').onclick = () => movie(edition, scale, audio); }
    }
    const playText = () => WakCreator.strings[WakWords.lang];
    const studio = WakStudio({ $, cover, localized: P.localized, get: () => set, movie, keep, copy });
    const edit = () => { prepare(); studio.open(); };
    $('movie').onclick = edit;
    if (window.claude && window.claude.use) window.claude.use('downloads').then(x => { saver = x; }).catch(() => {});
    return { open, studio: edit, closeStudio: studio.close, forget() { studio.close(); drop(); if (making) making = 'stop'; }, get busy() { return !!making; } };
  };
}
