/* 검색 로봇과 링크 미리보기, 자바스크립트를 끈 손님도 읽을 수 있게 첫 화면의 머리와 글을 채운다. 게임 소개 쪽, 사이트 지도, robots.txt, 앱 정보(매니페스트), 없는 주소 화면도 여기서 짓는다.
   주소는 언어마다 하나씩: /ko/ /en/ /ja/ /zh-hans/ /zh-hant/. 첫 주소(/)는 손님의 언어를 골라 준다(x-default). 글은 say.js와 web/lang/에 있다. */
import { WakWords, BALL } from '../dist/brain.js';
import { SAY } from './say.js';
const LANGS = WakWords.LANGS.map(l => l.id), ZODIAC = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig'], CODE = 'https://github.com/techkwon/fortune-wakppu';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), pack = l => WakWords.get(l), name = (l, id) => { const b = pack(l).balls; return b && b[id] ? b[id][0] : BALL[id]; };
const home = l => `/${SAY[l].slug}/`, guide = l => `/${SAY[l].slug}/guide/`;
/* 주소 읽기: { kind: 'home' | 'guide', lang } | { to } 옮길 곳 | null */
export function route(path) {
  if (path === '/' || path === '/index.html') return { kind: 'home', lang: null }; const m = /^\/([a-z-]+)(\/guide)?(\/?)$/i.exec(path), l = m && LANGS.find(x => SAY[x].slug === m[1].toLowerCase()); if (!l) return null;
  const at = m[2] ? guide(l) : home(l); return path === at ? { kind: m[2] ? 'guide' : 'home', lang: l } : { to: at };
}
export function choose(req) { // 첫 주소로 온 손님의 언어. 브라우저가 알려 주면 그대로(없는 언어면 영어), 알려 주지 않는 로봇이면 접속한 나라로
  const a = req.headers.get('accept-language'); if (a && a.trim() !== '*') return WakWords.pick(a.split(',').map(x => { const [t, q] = x.split(';q='); return [t.trim(), q ? +q : 1]; }).filter(x => x[0] && x[0] !== '*').sort((x, y) => y[1] - x[1]).map(x => x[0]));
  return { KR: 'ko', JP: 'ja', CN: 'zh-Hans', SG: 'zh-Hans', TW: 'zh-Hant', HK: 'zh-Hant', MO: 'zh-Hant' }[req.cf && req.cf.country] || 'en';
}
function head(l, { origin, path, kind, codes = {} }) {
  const S = SAY[l], T = pack(l), g = kind === 'guide', title = g ? S.gtitle : T.name.page, desc = g ? S.gdesc : S.desc, url = origin + path, img = `${origin}/share/${S.slug}.jpg`, to = g ? guide : home;
  const code = [['google-site-verification', codes.google], ['naver-site-verification', codes.naver]].filter(x => /^[\w-]{10,120}$/.test(x[1] || '')).map(([n, v]) => `<meta name="${n}" content="${v}">\n`).join('');
  const site = { '@type': 'WebSite', '@id': origin + '/#site', url: origin + '/', name: S.brand, alternateName: S.other, inLanguage: LANGS };
  const game = { '@type': ['VideoGame', 'WebApplication'], '@id': origin + '/#game', name: S.brand, alternateName: S.other, url: g ? origin + home(l) : url, description: S.desc, image: img, inLanguage: LANGS, genre: ['Casual', 'Fortune'], gamePlatform: 'Web browser', applicationCategory: 'GameApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript and WebGL', playMode: 'SinglePlayer', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, datePublished: '2026-12-26', isPartOf: { '@id': origin + '/#site' } };
  const more = g ? [{ '@type': 'WebPage', '@id': url, url, name: title, description: desc, inLanguage: T.html, about: { '@id': origin + '/#game' }, isPartOf: { '@id': origin + '/#site' } }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: S.brand, item: origin + home(l) }, { '@type': 'ListItem', position: 2, name: S.guide, item: url }] }] : [];
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
${LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${origin}${to(x)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${origin}${g ? guide('en') : '/'}">
${code}<meta name="theme-color" content="#d9281f">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest/${S.slug}.webmanifest">
<meta name="apple-mobile-web-app-title" content="${esc(S.short)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(S.brand)}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(S.pic)}">
<meta property="og:locale" content="${S.og}">
${LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${SAY[x].og}">`).join('\n')}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
<meta name="twitter:image:alt" content="${esc(S.pic)}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [site, game, ...more] }).replace(/</g, '\\u003c')}</script>`;
}
const css = T => `--round:${T.css.round};--sans:${T.css.sans};--wb:${T.css.wb}`;
/* 게임 화면. html은 build.mjs가 만든 index.html이고 <!--head-->, <!--lead--> 자리가 비어 있다 */
export function game(html, l, o) {
  const S = SAY[l], T = pack(l), U = T.ui, live = T.about.say.map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('');
  const fill = { t: (m, a, k, b) => `${a}${esc(U[k] ?? '')}${b}`, a: (m, k) => `data-a="${k}" aria-label="${esc(U[k] ?? '')}"`, p: (m, k) => `data-p="${k}" placeholder="${esc(U[k] ?? '')}"` };
  return html.replace(/(<[^>]*\sdata-t="(\w+)"[^>]*>)(<\/)/g, (m, a, k, b) => fill.t(m, a, k, b)).replace(/data-a="(\w+)"/g, fill.a).replace(/data-p="(\w+)"/g, fill.p)
    .replace(/(<[^>]*\sdata-play="(\w+)"[^>]*>)(<\/)/g, (_, a, key, b) => a + esc(T.play[key]) + b)
    .replace('<a href="" data-play="reload"', '<a href="' + home(l) + '" data-play="reload"')
    .replace('<html lang="ko">', () => `<html lang="${T.html}" style='${css(T)}'>`).replace('<!--head-->', () => head(l, { ...o, kind: 'home' })).replaceAll('__LANG__', l).replace('__PATH__', o.path)
    .replace('<h1 id="title"></h1>', () => `<h1 id="title" style="--logo:${(92 / WakWords.em(T.name.big)).toFixed(2)}vw">${T.name.two.map(part => `<span>${esc(part)}</span>`).join('')}</h1>\n  <p class="hide">${esc(S.desc)}</p>`)
    .replace('<section id="about" class="over scroll" hidden><div></div></section>', () => `<section id="about" class="over scroll" hidden><div><h2>${esc(T.about.title)}</h2>${live}<a class="more" href="${guide(l)}">${esc(S.guide)}</a></div></section>`)
    .replace('<!--lead-->', () => `<noscript><div class="plain"><h1>${esc(S.h)}</h1><p>${esc(S.intro)}</p><ol>${S.how[1].map(x => `<li>${esc(x)}</li>`).join('')}</ol><p><a href="${guide(l)}">${esc(S.guide)}</a></p><p>${LANGS.map(x => `<a href="${home(x)}" hreflang="${x}" lang="${x}">${esc(WakWords.LANGS.find(y => y.id === x).own)}</a>`).join(' ')}</p></div></noscript>`);
}
const fonts = T => `<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${T.fonts}&display=swap">`;
const shell = (l, top, body, v) => { const T = pack(l); return `<!DOCTYPE html>
<html lang="${T.html}" style='${css(T)}'>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${top}
${fonts(T)}
<link rel="stylesheet" href="/guide.css${v}">
</head>
<body>
${body}
</body>
</html>
`; };
/* 게임 소개 쪽: 하는 법, 풀이법, 띠 볼, 자주 묻는 말. 눌러서 여는 것 없이 다 보인다 */
export function about(l, o) {
  const S = SAY[l], T = pack(l), P = T.topics, say = x => `<p>${esc(x)}</p>`, own = x => WakWords.LANGS.find(y => y.id === x).own;
  return shell(l, head(l, { ...o, kind: 'guide' }), `<header><a class="brand" href="${home(l)}">${esc(S.brand)}</a><a class="go" href="${home(l)}">${esc(S.play)}</a></header>
<main>
<section class="top"><h1>${esc(S.h)}</h1>${say(S.intro)}<a class="go big" href="${home(l)}">${esc(S.play)}</a><img src="/hero.webp" width="640" height="640" alt="${esc(name(l, 'goldpig'))}" fetchpriority="high"></section>
<section><h2>${esc(S.how[0])}</h2><ol class="how">${S.how[1].map(x => `<li>${esc(x)}</li>`).join('')}</ol><p>${esc(T.play.rule)}. ${esc(T.play.recordHelp)}</p></section>
<section><h2>${esc(S.luck[0])}</h2>${say(S.luck[1])}<ul class="luck">${['all', 'money', 'love', 'health'].map(k => `<li>${esc(P[k].luck)}</li>`).join('')}<li>${esc(P.free.name)}</li><li>${esc(S.luck[2])}</li></ul></section>
<section><h2>${esc(S.rule[0])}</h2>${say(S.rule[1])}<table><thead><tr><th scope="col">${esc(S.rule[2])}</th><th scope="col">${esc(S.rule[3])}</th></tr></thead><tbody>${T.way.map(([d, m]) => `<tr><th scope="row">${esc(d)}</th><td>${esc(m)}</td></tr>`).join('')}</tbody></table></section>
<section><h2>${esc(S.ball[0])}</h2>${say(S.ball[1])}<ul class="balls">${ZODIAC.map(id => `<li><img src="/thumbs/${id}.webp" width="160" height="160" loading="lazy" alt="">${esc(name(l, id))}</li>`).join('')}</ul></section>
<section><h2>${esc(S.faq[0])}</h2><dl>${S.faq[1].map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl><a class="go big" href="${home(l)}">${esc(S.play)}</a></section>
</main>
<footer><nav aria-label="${esc(S.langs)}">${LANGS.map(x => x === l ? `<b lang="${x}">${esc(own(x))}</b>` : `<a href="${guide(x)}" hreflang="${x}" lang="${x}">${esc(own(x))}</a>`).join('')}</nav><a href="${CODE}">${esc(S.code)}</a></footer>`, o.v || '');
}
export const lost = (l, v = '') => { const S = SAY[l]; return shell(l, `<title>${esc(S.lost[0])} | ${esc(S.brand)}</title>\n<meta name="robots" content="noindex">\n<link rel="icon" href="/favicon.ico" sizes="32x32">\n<link rel="icon" href="/icon.svg" type="image/svg+xml">`, `<main class="lost"><img src="/thumbs/pig.webp" width="160" height="160" alt=""><h1>${esc(S.lost[0])}</h1><p>${esc(S.lost[1])}</p><a class="go big" href="${home(l)}">${esc(S.lost[2])}</a></main>`, v); };
export const robots = origin => `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`;
export function sitemap(origin, day) {
  const alt = to => LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${origin}${to(x)}"/>`).join('\n'), url = (loc, to, x) => `  <url>\n    <loc>${origin}${loc}</loc>\n    <lastmod>${day}</lastmod>\n${alt(to)}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${x}"/>\n  </url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[url('/', home, '/'), ...LANGS.map(l => url(home(l), home, '/')), ...LANGS.map(l => url(guide(l), guide, guide('en')))].join('\n')}\n</urlset>\n`;
}
export function manifest(slug) {
  const l = LANGS.find(x => SAY[x].slug === slug); if (!l) return null; const S = SAY[l];
  return { id: '/', name: S.brand, short_name: S.short, description: S.desc, lang: pack(l).html, dir: 'ltr', start_url: '/', scope: '/', display: 'standalone', orientation: 'any', theme_color: '#d9281f', background_color: '#d9281f', categories: ['games', 'entertainment'],
    icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' }, { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
}
