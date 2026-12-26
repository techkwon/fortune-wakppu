/* 올릴 것 만들기: npm run build
   web/을 그대로 읽어 dist/에 두 가지를 만든다. web/은 고치지 않는다.
     dist/public/  누구나 받는 화면. 점괘는 /api/fortune으로 부른다. 공유 카드·글·영상에는 지금 열려 있는 주소가 저절로 들어간다.
     dist/brain.js 서버에서만 쓰는 것: 물음 글, 말 목록, 풀이법. 화면에서 온 숫자를 물음으로 바꾼다. */
import { HEAD } from './server/head.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = path.join(HERE, 'web'), OUT = path.join(HERE, 'dist'), PUB = path.join(OUT, 'public');
const site = '__SITE__'; // 링크 미리보기에 쓸 주소. 첫 화면을 줄 때 서버가 실제 주소로 바꾼다
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8'), swap = (text, a, b, what) => { if (text.split(a).length !== 2) throw new Error('바꿀 곳을 못 찾음: ' + what); return text.replace(a, () => b); };
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(PUB, { recursive: true });

/* ---------- 화면 ---------- */
const skip = /\.md$/, walk = d => fs.readdirSync(path.join(SRC, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk('.')) { if (skip.test(f)) continue; fs.mkdirSync(path.dirname(path.join(PUB, f)), { recursive: true }); fs.copyFileSync(path.join(SRC, f), path.join(PUB, f)); }
const put = (f, t) => fs.writeFileSync(path.join(PUB, f), t);
put('fortune.js', swap(read('fortune.js'), "const API = '';", "const API = '/api/fortune';", 'fortune.js의 API'));
put('card.js', swap(read('card.js'), "const LINK = '',", "const LINK = location.origin,", 'card.js의 LINK'));
const title = '포춘 왁뿌', say = '10초 부수고 보는 2027 운세. 볼 77개를 부숴 도감을 채워요.', og = `
<link rel="canonical" href="${site}/">
<meta property="og:type" content="website"><meta property="og:site_name" content="${title}"><meta property="og:url" content="${site}/"><meta property="og:title" content="${title}: 10초 부수고 보는 2027 운세"><meta property="og:description" content="귀여운 볼을 부수면 부서진 모양으로 점괘가 나와요. Smash a squishy, read your 2027."><meta property="og:image" content="${site}/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`;
let html = read('index.html'); html = swap(html, '<title>포춘 왁뿌</title>', `<title>${title}</title>\n<meta name="description" content="${say}">\n<meta name="theme-color" content="#c81e1e">\n<link rel="icon" href="icon.png" type="image/png">\n<link rel="apple-touch-icon" href="icon.png">${og}`, 'index.html의 title'); html = html.replace(/<meta name="claude:[^>]*>\n?/g, ''); put('index.html', html);
for (const f of ['share.jpg', 'icon.png']) if (fs.existsSync(path.join(HERE, 'art', f))) fs.copyFileSync(path.join(HERE, 'art', f), path.join(PUB, f)); else throw new Error('그림이 없음: art/' + f);
put('_headers', `/*\n${Object.entries(HEAD).map(([k, v]) => `  ${k}: ${v}`).join('\n')}\n/thumbs/*\n  Cache-Control: public, max-age=604800\n/bgm/*\n  Cache-Control: public, max-age=604800\n`);

/* ---------- 서버의 머리 ---------- */
const wrap = f => `(function (module, document) {\n${read(f).replace('W.boot(document.currentScript);', '').replace(/\brequire\(/g, 'need(')}\n}).call(root);`;
const langs = fs.readdirSync(path.join(SRC, 'lang')).filter(f => f.endsWith('.js'));
const names = {}; { const { createRequire } = await import('node:module'); const need = createRequire(import.meta.url); for (const b of need(path.join(SRC, 'core.js')).BALLS) names[b.id] = b.name; }
fs.writeFileSync(path.join(OUT, 'brain.js'), `// build.mjs가 만든 파일. 고치지 않는다.\nconst root = {}, need = () => null; // 화면에서 쓰는 파일을 그대로 넣는다. 서로는 root로 찾는다\n${['words.js', ...langs.map(l => 'lang/' + l), 'reading.js', 'birth.js', 'fortune.js'].map(wrap).join('\n')}\nexport const BALL = ${JSON.stringify(names)};\nexport const { WakWords, WakReading, WakBirth, WakFortune } = root;\n`);
const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log('화면', (size(PUB) / 1048576).toFixed(1) + 'MB', walk('.').length + '개, 머리', (fs.statSync(path.join(OUT, 'brain.js')).size / 1024 | 0) + 'KB', '');
