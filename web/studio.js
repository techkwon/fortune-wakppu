/* 같은 판의 3D 장면을 다시 써서 쇼츠·세로 표지·자막·게시 문구를 만든다.
   다른 언어의 점괘는 요청 버튼을 눌렀을 때만 받는다. 화면 언어와 저장한 점괘는 바꾸지 않는다. */
function WakStudio(P) {
  'use strict';
  const { $, cover, localized, get, movie, keep, copy } = P;
  const C = WakCreator, text = () => C.strings[WakWords.lang], message = value => { $('studioNote').textContent = value; };
  let edition = null, story = false, task = 0, request = null, scale = 1;
  const options = (id, list) => {
    const el = $(id); el.textContent = '';
    for (const [key, label] of list) el.add(new Option(label, key));
  };
  function quality(value) {
    scale = value;
    for (const b of $('quality').children) b.setAttribute('aria-pressed', Number(b.dataset.scale) === scale);
  }
  for (const b of $('quality').children) b.onclick = () => quality(Number(b.dataset.scale));
  function close() {
    task++; request?.abort(); request = null; edition = null;
    $('poster').getContext('2d').clearRect(0, 0, $('poster').width, $('poster').height);
  }
  function open() {
    const s = get(), t = text();
    if (!s) return;
    if (!s.stories) {
      s.stories = new Map();
      if (s.d.story) s.stories.set(s.d.language, s.d.story);
    }
    story = !!s.d.story;
    $('includeCode').checked = false;
    cover('studio');
    options('output', WakWords.LANGS.map(l => [l.id, l.own]));
    options('audio', t.sounds.map((v,i) => [i, v]));
    $('output').value = story && s.stories.has(s.d.language) ? s.d.language : WakWords.lang;
    $('story').hidden = !story;
    $('editions').hidden = !story;
    quality(scale);
    refresh();
  }
  async function refresh() {
    close();
    const my = task, s = get(), lang = $('output').value, t = text();
    const reading = story && s.stories.get(lang), missing = story && !reading;
    const busy = () => my !== task || get() !== s || $('studio').hidden;
    $('story').setAttribute('aria-pressed', story);
    $('scoreclip').setAttribute('aria-pressed', !story);
    $('localize').hidden = !missing; $('localize').disabled = true;
    $('render').hidden = s.still || missing; $('render').disabled = true;
    $('quality').hidden = $('audio').hidden = s.still;
    document.querySelector('label[for="audio"]').toggleAttribute('hidden', s.still);
    $('assets').hidden = $('publication').hidden = true;
    $('savesrt').hidden = s.still;
    $('explain').textContent = missing ? t.askInfo : s.still ? t.still : t.local;
    message(t.loading);
    try {
      const pack = await WakWords.load(lang);
      if (busy()) return;
      const next = C.edition(s.d, lang, pack, s.d.look, reading, WakCard.LINK, $('includeCode').checked);
      const canvas = $('poster');
      if (missing) {
        next.hook = C.strings[lang].hook(next.ball);
        next.lead = C.strings[lang].first;
      }
      canvas.setAttribute('aria-label', next.hook);
      WakClip.cover(canvas.getContext('2d'), { ...s.d, edition: next }, s.lab);
      message('');
      if (missing) { $('localize').disabled = false; return; }
      edition = next;
      $('publication').lang = lang;
      $('videotitle').textContent = next.title; $('videodesc').textContent = next.description; $('videocode').textContent = next.token;
      $('videocode').hidden = $('codebar').hidden = !next.include;
      $('copylink').textContent = next.url ? t.share : t.copy;
      $('assets').hidden = $('publication').hidden = false; $('render').disabled = false;
    } catch (error) {
      if (!busy()) message(t.failed);
    }
  }
  $('includeCode').onchange = refresh;
  $('output').onchange = refresh;
  $('story').onclick = () => { story = true; refresh(); };
  $('scoreclip').onclick = () => { story = false; refresh(); };
  $('localize').onclick = async () => {
    const lang = $('output').value, s = get(), my = task;
    if (!s || request || !story || s.stories.has(lang)) return;
    const ctl = request = new AbortController();
    const timer = setTimeout(() => ctl.abort('timeout'), 25000);
    $('localize').disabled = true; message(text().loading);
    try {
      const f = await localized(lang, ctl.signal);
      if (my !== task || ctl.signal.aborted) return;
      s.stories.set(lang, { head: f.head, lines: f.lines, item: f.item });
      request = null; refresh();
    } catch (error) {
      if (my === task) {
        message(WakFortune.sorry(ctl.signal.reason === 'timeout' ? { code: 'timeout' } : error).head);
        $('localize').disabled = false;
      }
    } finally { clearTimeout(timer); if (request === ctl) request = null; }
  };
  const save = (blob, ext, current) => {
    if (!blob || !current) return message(text().failed);
    keep(blob, 'Wakppu_' + current.id + (current.include ? '_' + current.token : '') + '.' + ext, msg => { if (edition === current) message(msg); });
  };
  $('saveposter').onclick = () => {
    if (!edition) return;
    const current = edition, s = get(), k = document.createElement('canvas');
    k.width = 1080; k.height = 1920;
    try {
      WakClip.cover(k.getContext('2d'), { ...s.d, edition: current }, s.lab);
      k.toBlob(blob => { k.width = k.height = 1; save(blob, 'jpg', current); }, 'image/jpeg', .94);
    } catch (error) { message(text().failed); }
  };
  $('savesrt').onclick = () => {
    if (edition) save(new Blob([C.srt(edition)], { type: 'text/plain;charset=utf-8' }), 'srt', edition);
  };
  for (const [id, field] of [['copytitle','title'], ['copydesc','description'], ['copylink','url']]) {
    $(id).onclick = () => {
      if (edition) copy(edition[field] || edition.token, $('studio'), ok => message(ok ? text().copied : WakWords.t.share.nocopy));
    };
  }
  $('render').onclick = () => {
    if (edition && !get().still) movie(edition, scale, Number($('audio').value));
  };
  return { open, close };
}
