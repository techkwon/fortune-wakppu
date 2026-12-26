/* 포춘 왁뿌: 언어 고르기. 화면에 나오는 글은 모두 lang/ 아래의 언어 파일에 있고, 이 파일은 어느 것을 쓸지 정해서 그것 하나만 불러온다.
   고르는 차례: 이 기기에서 직접 고른 언어 → 브라우저 언어 설정에 적힌 차례대로 우리에게 있는 첫 언어 → 없으면 영어.
   쓰는 법: WakWords.t.이름표. 불러올 때가 아니라 쓸 때마다 읽어야 언어를 바꿔도 따라온다. 언어가 바뀔 때 할 일은 WakWords.on(함수)로 건다(걸 때 한 번, 바뀔 때마다 한 번).
   게임 이름을 바꾸려면 언어 파일의 name 한 칸만 고친다. */
(function (root, make) {
  const W = make(root); if (typeof module === 'object' && module.exports) { module.exports = W; const fs = require('fs'); for (const { id } of W.LANGS) if (fs.existsSync(__dirname + '/lang/' + id + '.js')) W.add(id, require('./lang/' + id + '.js')); W.use(process.env.WAKLANG || 'ko'); } else { root.WakWords = W; W.boot(document.currentScript); }
})(this, function (root) {
  'use strict';
  const LANGS = [{ id: 'ko', own: '한국어' }, { id: 'en', own: 'English' }, { id: 'ja', own: '日本語' }, { id: 'zh-Hans', own: '简体中文' }, { id: 'zh-Hant', own: '繁體中文' }], KEY = 'wakppu-lang', packs = {}, hooks = []; let lang = 'en', cut = null;
  const known = id => LANGS.some(l => l.id === id);
  function pick(list) { // 브라우저가 알려 주는 언어 차례에서 고른다. 중국어는 대만, 홍콩, 마카오와 광둥어면 번체, 나머지는 간체
    for (const x of list || []) { const s = String(x).toLowerCase(), a = s.split(/[-_]/)[0]; if (['ko', 'en', 'ja'].includes(a)) return a; if (['zh', 'yue', 'cmn'].includes(a)) return /hans/.test(s) ? 'zh-Hans' : /hant|-tw|-hk|-mo|^yue/.test(s) ? 'zh-Hant' : 'zh-Hans'; } return 'en';
  }
  const saved = () => { try { const v = localStorage.getItem(KEY); return known(v) ? v : null; } catch (e) { return null; } };
  let V = '', deck = null; const src = id => `lang/${id}.js${V}`, tag = (url, ok, no) => { const s = document.createElement('script'); s.src = url; s.async = false; if (ok) s.onload = ok; if (no) s.onerror = no; document.head.append(s); };
  const W = {
    LANGS, pick, get lang() { return lang; }, get t() { return packs[lang]; }, get(id) { return packs[id]; },
    add(id, pack) { packs[id] = pack; if (id === lang) W.use(id); },
    use(id) { lang = id; cut = null; const t = packs[id]; if (!t) return; if (root.document) { document.documentElement.lang = t.html; W.font(t); } for (const f of hooks) f(t); },
    on(f) { hooks.push(f); if (packs[lang]) f(packs[lang]); },
    load(id) { return new Promise((ok, no) => { if (packs[id]) return ok(packs[id]); tag(src(id), () => packs[id] ? ok(packs[id]) : no(), no); }); }, // 다른 언어로 바꿀 때 그 파일만 더 받는다
    keep(id) { try { localStorage.setItem(KEY, id); } catch (e) {} const L = root.location, at = L && L.pathname; if (at && LANGS.some(l => W.path(l.id) === at)) try { root.history.replaceState(null, '', W.path(id)); } catch (e) {} }, // 언어 주소에 있었다면 주소도 같이 바꾼다
    font(t) { const l = document.getElementById('fonts'), u = `https://fonts.googleapis.com/css2?${t.fonts}&display=swap`; if (l && l.getAttribute('href') !== u) l.setAttribute('href', u); deck = null; const st = document.documentElement.style; for (const k in t.css) st.setProperty('--' + k, t.css[k]); }, // 그 언어에서 쓰는 글꼴만 받는다
    path: id => `/${id.toLowerCase()}/`, // 언어마다 있는 주소. 그 주소로 들어오면 그 언어로 연다
    cards() { // 카드에만 쓰는 글꼴표. 처음 화면을 늦추지 않게 나중에 받는다
      if (deck || !root.document || !W.t.fonts2) return deck || Promise.resolve(); let l = document.getElementById('fonts2'); if (!l) { l = document.createElement('link'); l.id = 'fonts2'; l.rel = 'stylesheet'; document.head.append(l); }
      return deck = new Promise(ok => { l.onload = l.onerror = () => ok(); setTimeout(ok, 4000); l.href = `https://fonts.googleapis.com/css2?${W.t.fonts2}&display=swap`; });
    },
    boot(me) { const d = me ? me.dataset : {}; V = d.v ? '?v=' + d.v : ''; lang = d.path && d.path !== '/' && known(d.lang) ? d.lang : saved() || pick(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]); const next = d.then; if (next) { tag(src(lang)); for (const f of next.split(' ')) tag(f); } },
    /* 글자 재기와 자르기 */
    em: s => [...String(s)].reduce((a, c) => a + (/[가-힣]/.test(c) ? .92 : /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uff60\u3000-\u30ff]/.test(c) ? 1 : c === ' ' ? .28 : (/[ilIjt.,:;!'’|]/.test(c) ? .34 : /[mwMW%]/.test(c) ? .85 : /[A-Z]/.test(c) ? .68 : /\d/.test(c) ? .62 : .56) * (W.t && W.t.lat || 1)), 0) || 1, // 큰 글씨가 몇 글자 너비인지 어림한다
    parts(s) { // 줄을 바꿔도 되는 자리에서 나눈다. 한국어와 영어는 띄어쓰기, 일본어와 중국어는 낱말
      if (W.t.split) return s.split(' '); if (!cut) try { cut = new Intl.Segmenter(W.t.html, { granularity: 'word' }); } catch (e) { cut = { segment: x => [...x].map(c => ({ segment: c })) }; } const o = []; let open = false;
      for (const { segment: x } of cut.segment(s)) { const k = o.length - 1; if (k >= 0 && (open || /^[、。，．！？!?,.:;：；…ー）」』”’)%·・\s]+$/.test(x) || W.t.html === 'ja' && /^[ぁ-ん]{1,4}$/.test(x) && !/[、。！？\s]$/.test(o[k]))) o[k] += x; else o.push(x); open = /[（「『“‘(]$/.test(x); } return o.filter(x => x.trim() || o.length < 2); }
  };
  return W;
});
