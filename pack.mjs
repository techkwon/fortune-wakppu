/* 화면 코드를 가볍게: 주석과 들여쓰기만 덜어 낸다. 이름과 순서는 그대로라서 고칠 때 web/의 파일과 견주기 쉽다. 따로 까는 도구가 없다.
   글자열, 템플릿, 정규식 안은 건드리지 않는다. */
export function strip(src) {
  let out = '', i = 0, last = '', word = ''; const n = src.length, stack = []; // stack: 템플릿 안의 ${ }가 어디서 닫히는지
  const put = s => { out += s; for (const c of s) { if (/[\w$]/.test(c)) word = /[\w$]/.test(last) ? word + c : c; else if (/\S/.test(c)) word = ''; if (/\S/.test(c) || /[\w$]/.test(last)) last = c; } };
  const quote = q => { let j = i + 1; while (src[j] !== q) j += src[j] === '\\' ? 2 : 1; put(src.slice(i, j + 1)); last = q; word = ''; i = j + 1; };
  const tmpl = () => { let j = i; for (;;) { const c = src[j]; if (c === '\\') { j += 2; continue; } if (c === '`') { out += src.slice(i, j + 1); i = j + 1; last = '`'; word = ''; return; } if (c === '$' && src[j + 1] === '{') { out += src.slice(i, j + 2); i = j + 2; last = '{'; word = ''; stack.push(0); return; } j++; } };
  const regexNow = () => { const w = /[\w$]/.test(last) ? word : ''; return w ? /^(return|typeof|case|in|of|delete|void|throw|new|else|do)$/.test(w) : !last || !/[)\]}'"`]/.test(last); };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const j = src.indexOf('*/', i + 2) + 2; if (src.slice(i, j).includes('\n')) out += '\n'; else out += ' '; i = j; continue; }
    if (c === '\'' || c === '"') { quote(c); continue; }
    if (c === '`') { out += '`'; i++; tmpl(); continue; }
    if (c === '/' && regexNow()) { let j = i + 1, set = false; for (; ; j++) { const x = src[j]; if (x === '\\') j++; else if (x === '[') set = true; else if (x === ']') set = false; else if (x === '/' && !set) break; } j++; while (/[a-z]/.test(src[j] || '')) j++; out += src.slice(i, j); i = j; last = ')'; word = ''; continue; }
    if (c === '{' && stack.length) stack[stack.length - 1]++;
    if (c === '}' && stack.length) { if (stack[stack.length - 1] === 0) { stack.pop(); out += '}'; i++; tmpl(); continue; } stack[stack.length - 1]--; }
    if (/\s/.test(c)) { let j = i, nl = false; while (j < n && /\s/.test(src[j])) { if (src[j] === '\n') nl = true; j++; } i = j; const end = out[out.length - 1]; if (nl) { if (end !== '\n') out = out.replace(/ $/, '') + '\n'; } else if (end !== ' ' && end !== '\n') out += ' '; if (/[\w$]/.test(last)) last = /[\w$]/.test(src[i] || '') ? ' ' : last; continue; }
    put(c); i++;
  }
  return out.trim() + '\n';
}

/* 화면 파일 만들기: read(파일 이름)으로 web/의 글을 읽어 { 파일: 글 }을 돌려준다. 컴퓨터의 파일도, 바깥 연결도 쓰지 않는다 */
const swap = (text, a, b, what) => { if (text.split(a).length !== 2) throw new Error('바꿀 곳을 못 찾음: ' + what); return text.replace(a, () => b); };
const mark = parts => { let a = 0x811c9dc5, b = 0x1000193; for (const t of parts) for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b + c, 0x5bd1e995) ^ b >>> 13; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }; // 내용이 바뀌면 이름표가 바뀐다. 그래서 브라우저가 오래 갖고 있어도 된다
export function screen(read, langs) {
  const out = {}, html = read('index.html'), tag = html.match(/<script src="words\.js" data-then="([^"]+)"><\/script>/); if (!tag) throw new Error('index.html에서 화면 코드 목록을 못 찾음');
  const code = f => { let t = read(f); if (f === 'fortune.js') t = swap(t, "const API = '';", "const API = '/api/fortune';", f); if (f === 'card.js') t = swap(t, "const LINK = '',", "const LINK = location.origin,", f); return strip(t); };
  out['words.js'] = code('words.js'); for (const l of langs) out['lang/' + l] = code('lang/' + l); out['game.js'] = tag[1].split(' ').map(code).join(';\n');
  const v = mark([...Object.values(out), read('style.css')]);
  let t = swap(html, '<title>포춘 왁뿌</title>', `<base href="/">\n<!--head-->\n<link rel="preload" href="/lang/__LANG__.js?v=${v}" as="script">\n<link rel="preload" href="/game.js?v=${v}" as="script">`, 'index.html의 title').replace(/<meta name="claude:[^>]*>\n?/g, '');
  t = swap(t, '<link rel="stylesheet" href="style.css">', `<link rel="stylesheet" href="/style.css?v=${v}">`, 'style.css'); t = swap(t, tag[0], `<!--lead-->\n<script src="/words.js?v=${v}" data-v="${v}" data-lang="__LANG__" data-path="__PATH__" data-then="/game.js?v=${v}"></script>`, 'words.js');
  out['index.html'] = t; return out;
}
export const headers = HEAD => `/*\n${Object.entries(HEAD).map(([k, v]) => `  ${k}: ${v}`).join('\n')}\n${['/words.js', '/game.js', '/style.css', '/lang/*'].map(p => `${p}\n  Cache-Control: public, max-age=31536000, immutable\n`).join('')}${['/thumbs/*', '/bgm/*', '/share/*'].map(p => `${p}\n  Cache-Control: public, max-age=604800\n`).join('')}`;
