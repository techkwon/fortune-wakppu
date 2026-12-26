/* 올릴 것 만들기: npm run build
   web/과 art/를 읽어 dist/에 두 가지를 만든다. web/은 고치지 않는다.
     dist/public/  누구나 받는 화면. 빨리 뜨게 화면 코드를 한 파일(game.js)로 묶는다. 점괘는 /api/fortune으로 부른다. 공유 카드·글·영상에는 지금 열려 있는 주소가 저절로 들어간다.
     dist/brain.js 서버에서만 쓰는 것: 물음 글, 말 목록, 풀이법. 화면에서 온 숫자를 물음으로 바꾼다. */
import { HEAD } from './server/head.mjs'; import { screen, headers } from './pack.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = path.join(HERE, 'web'), OUT = path.join(HERE, 'dist'), PUB = path.join(OUT, 'public');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8'), ART = path.join(HERE, 'art');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(PUB, { recursive: true });

/* ---------- 화면 ---------- */
const skip = /\.md$/, walk = d => fs.readdirSync(path.join(SRC, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk('.')) { if (skip.test(f) || /\.(js|html)$/.test(f)) continue; fs.mkdirSync(path.dirname(path.join(PUB, f)), { recursive: true }); fs.copyFileSync(path.join(SRC, f), path.join(PUB, f)); }
for (const f of fs.readdirSync(ART, { recursive: true })) if (fs.statSync(path.join(ART, f)).isFile()) { fs.mkdirSync(path.dirname(path.join(PUB, f)), { recursive: true }); fs.copyFileSync(path.join(ART, f), path.join(PUB, f)); }
const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(PUB, f)), { recursive: true }); fs.writeFileSync(path.join(PUB, f), t); };
for (const [f, t] of Object.entries(screen(read, fs.readdirSync(path.join(SRC, 'lang')).filter(f => f.endsWith('.js'))))) put(f, t);
put('_headers', headers(HEAD));

/* ---------- 서버의 머리 ---------- */
const wrap = f => `(function (module, document) {\n${read(f).replace('W.boot(document.currentScript);', '').replace(/\brequire\(/g, 'need(')}\n}).call(root);`;
const langs = fs.readdirSync(path.join(SRC, 'lang')).filter(f => f.endsWith('.js'));
const names = {}; { const { createRequire } = await import('node:module'); const need = createRequire(import.meta.url); for (const b of need(path.join(SRC, 'core.js')).BALLS) names[b.id] = b.name; }
fs.writeFileSync(path.join(OUT, 'brain.js'), `// build.mjs가 만든 파일. 고치지 않는다.\nconst root = {}, need = () => null; // 화면에서 쓰는 파일을 그대로 넣는다. 서로는 root로 찾는다\n${['words.js', ...langs.map(l => 'lang/' + l), 'reading.js', 'birth.js', 'fortune.js'].map(wrap).join('\n')}\nexport const BALL = ${JSON.stringify(names)};\nexport const { WakWords, WakReading, WakBirth, WakFortune } = root;\n`);
const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log('화면', (size(PUB) / 1048576).toFixed(1) + 'MB', walk('.').length + '개, 머리', (fs.statSync(path.join(OUT, 'brain.js')).size / 1024 | 0) + 'KB', '');
