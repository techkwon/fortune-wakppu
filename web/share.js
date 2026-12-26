/* 포춘 왁뿌: 공유 화면. 올리는 곳(피드, 스토리, 대화방)을 고르고 카드 아홉 가지를 넘겨 보다가 저장한다. 소리가 든 세로 영상(틱톡, 릴스, 쇼츠)도 여기서 만든다. */
{
  'use strict';
  const { FORMAT, STYLE, LINK } = WakCard, S = () => WakWords.t.share, NAME = () => WakWords.t.name.file, rest = ms => new Promise(ok => setTimeout(ok, ms));
  window.WakShare = function (P) { // P: main.js가 빌려주는 것들
    const { $, snd, music, calm, box, cover } = P, reel = $('reel'), tabs = $('styles'), sizes = $('sizes'); let set = null, picked = 0, form = FORMAT.some(f => f.id === box.get('form')) ? box.get('form') : 'feed', order = [], saver = null, said = 0, making = false, film = null;
    const drop = () => { if (!set) return; for (const u of set.urls) URL.revokeObjectURL(u); set = null; }, now = () => set && set.got[form + order[picked]];
    const mark = () => set && set.d.day ? set.d.day.replace(/\s/g, '') : '2027'; const tell = (t, bad) => { $('cnote').className = 'live' + (bad ? ' bad' : ''); $('cnote').textContent = t; };
    function shuffle() { // 처음 보이는 모양이 판마다 다르고, 지난번과 같은 것이 맨 앞에 오지 않는다
      const last = box.get('style'), ids = STYLE.map(s => s.id), i = Math.max(0, ids.indexOf(last)), k = 1 + (Math.random() * (ids.length - 1) | 0), a = (i + k) % ids.length; order = [...ids.slice(a), ...ids.slice(0, a)]; box.set('style', order[0]);
    }
    async function open() {
      cover('card'); tell(''); if (set && set.round === P.round()) return; drop(); shuffle(); said = Math.random() * WakCard.words().length | 0; film = null; const g = P.lab(); set = { round: P.round(), d: P.data(), lab: g, still: !!P.film().still, got: {}, urls: [], faces: {} }; lay(); if (set.still) tell(S().noclip); await fill();
    }
    function lay() {
      $('movie').hidden = !!set.still; // 새로고침한 뒤에 다시 연 오늘의 볼은 부수던 장면이 없어서 카드만 만든다
      const f = FORMAT.find(x => x.id === form); $('card').style.setProperty('--ar', f.w / f.h); sizes.textContent = tabs.textContent = reel.textContent = ''; picked = 0; reel.scrollLeft = 0;
      for (const x of FORMAT) { const b = document.createElement('button'); b.textContent = x.name; b.setAttribute('aria-pressed', x.id === form); b.onclick = () => { if (x.id === form) return; snd.play('sys', 'tap'); const keep = order[picked]; form = x.id; box.set('form', form); lay(); go(order.indexOf(keep), true); fill(); }; sizes.append(b); }
      order.forEach((id, i) => { const st = STYLE.find(s => s.id === id), g = document.createElement('figure'), p = document.createElement('p'), b = document.createElement('button'); p.textContent = S().drawing; g.append(p); g.onclick = () => picked === i ? big() : go(i); reel.append(g); b.textContent = st.name; b.onclick = () => { snd.play('sys', 'tap'); go(i); }; tabs.append(b); const c = set.got[form + id]; if (c) show(g, c); }); pick(0);
    }
    const show = (g, c) => { const im = new Image(); im.alt = S().alt(c.name, set.d.head); im.onload = () => { g.textContent = ''; g.append(im); }; im.src = c.url; };
    async function face(ids) { // 고른 글꼴은 카드를 열 때 처음 받는다
      const s = set, need = WakCard.fonts(ids).filter(f => !s.faces[f]); for (const f of need) s.faces[f] = 1; if (!need.length || !document.fonts || !document.fonts.load) return; await WakWords.cards(); const all = WakCard.letters(s.d); await Promise.race([Promise.all(need.map(f => document.fonts.load(f, all).catch(() => 0))), rest(5000)]);
    }
    async function fill() { // 보고 있는 것부터 그리고, 옆의 것을 차례로 그린다
      const s = set, at = form; for (;;) {
        if (set !== s || form !== at || $('card').hidden) return; const near = order.map((id, i) => [Math.abs(i - picked), id]).sort((a, b) => a[0] - b[0]).find(([, id]) => !s.got[at + id]); if (!near) return; const id = near[1]; await face([id]); if (set !== s || form !== at) return; if (making) { await rest(300); continue; }
        const f = FORMAT.find(x => x.id === at), k = document.createElement('canvas'); k.width = f.w; k.height = f.h; WakCard.draw(id, at, k.getContext('2d'), s.d, s.lab); const blob = await new Promise(ok => k.toBlob(ok, 'image/jpeg', .93)); if (set !== s) return; const url = URL.createObjectURL(blob); s.urls.push(url); s.got[at + id] = { name: STYLE.find(x => x.id === id).name, size: f.name, blob, url }; if (form === at) { const i = order.indexOf(id); show(reel.children[i], s.got[at + id]); if (i === picked) pick(i); } await rest(40);
      }
    }
    function pick(i) { picked = i; [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('savecard').disabled = !now(); const b = tabs.children[i]; if (b && tabs.scrollWidth > tabs.clientWidth) { const x = b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2; try { tabs.scrollTo({ left: x, behavior: calm ? 'auto' : 'smooth' }); } catch (e) { tabs.scrollLeft = x; } } }
    function go(i, still) { const f = reel.children[i]; if (!f) return; const x = f.offsetLeft - (reel.clientWidth - f.offsetWidth) / 2; try { reel.scrollTo({ left: x, behavior: calm || still ? 'auto' : 'smooth' }); } catch (e) { reel.scrollLeft = x; } pick(i); }
    let wait = 0; reel.addEventListener('scroll', () => { const m = reel.scrollLeft + reel.clientWidth / 2; let best = 0, gap = 1e9; [...reel.children].forEach((f, i) => { const x = Math.abs(f.offsetLeft + f.offsetWidth / 2 - m); if (x < gap) { gap = x; best = i; } }); clearTimeout(wait); wait = setTimeout(() => { if (best !== picked) pick(best); }, 60); }, { passive: true });
    function big() { const c = now(); if (!c) return; const im = new Image(), f = FORMAT.find(x => x.id === form); im.alt = S().alt(c.name, set.d.head); im.src = c.url; $('big').style.setProperty('--ar', f.w / f.h); $('big').textContent = ''; $('big').append(im); $('bigsay').textContent = S().big; $('filmacts').hidden = true; $('full').hidden = false; }
    $('full').onclick = e => { if (e.target.closest && e.target.closest('#filmacts')) return; $('full').hidden = true; if (making) making = 'stop'; };

    /* ---------- 저장과 복사 ---------- */
    function keep(blob, name, done) { // done(알릴 글, 저장이 막혔는지, 저장됐는지)
      // 누른 그 순간에 저장을 부른다. 공유 창은 따로 단추가 있다(send). 공유 창이 떠도 파일 없이 링크만 넘어가는 기기가 있어서, 저장은 늘 저장으로 남겨 둔다
      const hand = () => done(S().hand, true);
      if (saver) { let over = false; const end = done, slow = setTimeout(() => { if (!over) end(S().slow); }, 6000); done = (...a) => { over = true; clearTimeout(slow); end(...a); }; end(S().saving); saver.save({ filename: name, data: blob }).then(() => done(S().saved, false, true), e => { const k = e && e.code; if (k === 'declined') done(''); else if (k === 'rate_limited') done(S().busy); else { if (k !== 'too_large' && k !== 'bad_request') saver = null; hand(); } }); }
      else if (LINK) { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); done(S().saved2, false, true); } else hand();
    }
    $('savecard').onclick = () => { const c = now(); if (!c) return; snd.play('sys', 'tap'); keep(c.blob, `${NAME()}_${mark()}_${c.name}_${c.size}.jpg`, (t, hand) => { tell(t); if (hand) big(); }); };
    const send = c => { let f = null; try { f = new File([c.blob], `${NAME()}_${mark()}_${c.name}.jpg`, { type: c.blob.type }); } catch (e) { return; } if (!navigator.canShare || !navigator.canShare({ files: [f] })) return tell(S().nosend, true); tell(S().onlylink); navigator.share({ files: [f], text: WakCard.words()[said][1](set.d) }).catch(e => { if (!e || e.name !== 'AbortError') tell(S().nosend, true); }); };
    $('sendcard').hidden = !(LINK && navigator.canShare); $('sendcard').onclick = () => { const c = now(); if (!c) return; snd.play('sys', 'tap'); send(c); }; // 공개판에서만 나온다
    $('copycard').onclick = () => { if (!set) return; snd.play('sys', 'tap'); said = (said + 1) % WakCard.words().length; const [name, make] = WakCard.words()[said], t = make(set.d), ok = () => tell(S().copied(name)), no = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:-99px;top:0'; document.body.append(a); a.select(); let y = false; try { y = document.execCommand('copy'); } catch (e) {} a.remove(); y ? ok() : tell(S().nocopy, true); }; try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); } };

    /* ---------- 세로 영상: 틱톡, 릴스, 쇼츠 ---------- */
    const mp4 = b => /mp4/.test(b.type), title = b => `${NAME()}_${mark()}_${S().clip}.${mp4(b) ? 'mp4' : 'webm'}`, noShare = () => { const p = document.permissionsPolicy || document.featurePolicy; try { return !!(p && p.allowsFeature && !p.allowsFeature('web-share')); } catch (e) { return false; } };
    function store(blob, why) { keep(blob, title(blob), (t, hand, good) => { if (hand) return stuck(); $('bigsay').textContent = !t ? S().cancel : good ? (why ? why() : '') || S().store : t; }); }
    function stuck() { // 공유도 저장도 막힌 곳. 막다른 길로 두지 않고, 화면 녹화로 담는 길을 단추로 준다
      $('bigsay').textContent = S().stuck; const b = $('filmsave'); $('filmacts').hidden = false; b.textContent = S().replay;
      b.onclick = () => { const v = $('big').querySelector('video'); if (!v) return; $('filmacts').hidden = true; $('bigsay').textContent = ''; music.stop(.1); v.loop = false; v.muted = false; try { v.currentTime = 0; } catch (e) {} v.play().catch(() => {}); v.onended = () => { v.onended = null; v.muted = v.loop = true; v.play().catch(() => {}); $('filmacts').hidden = false; $('bigsay').textContent = S().recorded; music.play('lobby'); }; };
    }
    function post(blob) { // 주소가 없을 때(Claude 아티팩트): 영상을 저장하고 틱톡에서 고르는 길을 알려 준다(안드로이드에서 공유 창에 '링크 복사'만 나온 일이 있었다). 주소가 있을 때: 공유 창을 열고, 저장 단추를 늘 옆에 둔다
      let copied = false; try { const p = navigator.clipboard.writeText(WakCard.caption(set.d)); if (p && p.then) p.then(() => { copied = true; }, () => {}); } catch (e) {}
      const how = () => store(blob, () => S().how(copied)); if (!LINK) return how(); let f = null; try { f = new File([blob], title(blob), { type: blob.type }); } catch (e) {}
      let ok = false; try { ok = !noShare() && !!(f && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) {} if (!ok) return how(); $('bigsay').textContent = S().pick;
      navigator.share({ files: [f] }).then(() => { $('bigsay').textContent = S().shared(copied); }, e => { if (!e || e.name !== 'AbortError') how(); });
    }
    async function movie() {
      if (!set || making) return; snd.wake(); snd.play('sys', 'tap'); const s = set, can = WakClip.type(), view = $('big'), k = document.createElement('canvas'), note = $('bigsay'), acts = $('filmacts'); view.style.setProperty('--ar', WakClip.W / WakClip.H); view.textContent = ''; k.width = WakClip.W; k.height = WakClip.H; view.append(k); $('full').hidden = false; acts.hidden = true;
      const again = o => { acts.hidden = false; $('filmpost').textContent = S().post[LINK ? 1 : 0]; $('filmpost').hidden = false; $('filmsave').textContent = S().save[LINK ? 1 : 0]; $('filmpost').onclick = () => { snd.play('sys', 'tap'); post(o.blob); }; $('filmsave').onclick = () => { snd.play('sys', 'tap'); store(o.blob); }; note.textContent = !mp4(o.blob) ? S().webm : o.sound ? S().done : S().mute; };
      if (film) { const v = document.createElement('video'); v.src = film.url; v.controls = false; v.loop = v.playsInline = v.muted = true; v.play().catch(() => {}); view.textContent = ''; view.append(v); return again(film); }
      making = true; music.stop(.1); note.textContent = S().making; await face(['poster']); const free = s.lab.keep(WakClip.W, WakClip.H); let out = null, quiet = !snd.on && !music.on;
      try { out = await WakClip.run({ canvas: k, d: s.d, lab: s.lab, film: P.film(), snd, music, voice: P.voice(), track: P.track(), stop: () => making === 'stop' || set !== s || document.hidden, onTime: u => { note.textContent = can ? S().step(Math.floor(u * 100), quiet) : S().norec; } }); } catch (e) { note.textContent = S().broke; }
      free(); const stopped = making === 'stop'; making = false; music.play('lobby'); if (stopped || set !== s) { $('full').hidden = true; return; } if (out && out.blob.size > 1000) { const u = URL.createObjectURL(out.blob); s.urls.push(u); film = { blob: out.blob, sound: out.sound, url: u }; again(film); const v = document.createElement('video'); v.src = u; v.loop = v.playsInline = v.muted = true; v.oncanplay = () => { if (!$('full').hidden && film && film.url === u) { view.textContent = ''; view.append(v); } }; v.play().catch(() => {}); } else { note.textContent = can ? S().halt : S().norec2; acts.hidden = false; $('filmpost').hidden = true; $('filmsave').textContent = can ? S().remake : S().replay; $('filmsave').onclick = movie; }
    }
    $('movie').onclick = movie;
    if (window.claude && window.claude.use) window.claude.use('downloads').then(x => { saver = x; }).catch(() => {});
    return { open, forget() { drop(); if (making) making = 'stop'; }, get busy() { return !!making; } };
  };
}
