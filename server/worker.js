/* 포춘 왁뿌의 서버(Cloudflare Workers).
   그림, 소리, 화면 코드는 Cloudflare가 바로 주고, 이 코드는 두 가지만 맡는다. 언어마다 첫 화면과 소개 쪽을 채워 주는 것(pages.js)과 /api/fortune: 화면에서 온 숫자를 살피고 → 오늘 몫이 남았는지 세고 → 물음을 지어 Claude에게 묻고 → 오는 글을 그대로 흘려보낸다.
   API 키는 Cloudflare의 비밀 칸(ANTHROPIC_API_KEY)에만 있다. 적은 글, 띠와 별자리, 점괘는 어디에도 적어 두지 않는다. */
import Anthropic from '@anthropic-ai/sdk';
import { DurableObject } from 'cloudflare:workers';
import { question, ask } from './question.js';
import { HEAD } from './head.mjs';
import { route, choose, game, about, lost, robots, sitemap, manifest } from './pages.js';
import { DAY } from './say.js';
import { allowed } from './regions.js';

const say = (code, status = 200) => Response.json({ code }, { status, headers: { 'cache-control': 'no-store' } });

/* ---------- 오늘 몫 세기 ---------- */
export class Meter extends DurableObject { // 온 세상에 하나. 날마다(한국 자정) 새로 센다. IP는 그날만 쓰는 소금을 섞어 알아볼 수 없게 바꾼 값만 하루 두고, 다음 날 소금과 함께 지운다
  constructor(ctx, env) { super(ctx, env); this.db = ctx.storage.sql; this.db.exec('CREATE TABLE IF NOT EXISTS n (day TEXT, who TEXT, c INTEGER, PRIMARY KEY (day, who)) WITHOUT ROWID'); this.db.exec('CREATE TABLE IF NOT EXISTS salt (day TEXT PRIMARY KEY, s TEXT)'); this.lately = new Map(); }
  static day = (t = Date.now()) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
  get(day, who) { const x = [...this.db.exec('SELECT c FROM n WHERE day = ? AND who = ?', day, who)]; return x.length ? x[0].c : 0; }
  add(day, who, k) { this.db.exec('INSERT INTO n VALUES (?, ?, ?) ON CONFLICT (day, who) DO UPDATE SET c = max(0, c + ?)', day, who, Math.max(0, k), k); }
  salt(day) { const x = [...this.db.exec('SELECT s FROM salt WHERE day = ?', day)]; if (x.length) return x[0].s; const s = [...crypto.getRandomValues(new Uint8Array(16))].map(v => v.toString(16).padStart(2, '0')).join(''); this.db.exec('INSERT INTO salt VALUES (?, ?)', day, s); this.sweep(day); return s; }
  sweep(day) { this.db.exec('DELETE FROM n WHERE day < ? AND who <> ?', day, 'all'); this.db.exec('DELETE FROM salt WHERE day < ?', day); this.ctx.storage.setAlarm(Date.parse(day + 'T00:00:00+09:00') + 86400e3 + 1000); }
  alarm() { const day = Meter.day(); this.db.exec('DELETE FROM n WHERE day < ? AND who <> ?', day, 'all'); this.db.exec('DELETE FROM salt WHERE day < ?', day); this.lately.clear(); } // 아무도 안 와도 자정이 지나면 지운다. 날마다의 모두 합친 수만 남는다
  async take(ip, me, max) { // → { day, who } 세었음 | { code }
    const day = Meter.day(), hash = async v => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(this.salt(day) + v)))].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''), who = ['i' + await hash('ip' + ip), ...(me ? ['m' + await hash('me' + me)] : [])];
    if (this.get(day, 'all') >= max.all) return { code: 'day_full' }; const now = Date.now(), k = who[0], near = (this.lately.get(k) || []).filter(t => now - t < 60e3);
    if (near.length >= max.minute) return { code: 'rate_limited' }; if (this.get(day, who[0]) >= max.ip || who[1] && this.get(day, who[1]) >= max.me) return { code: 'too_many' };
    near.push(now); this.lately.set(k, near); if (this.lately.size > 5000) this.lately.clear(); for (const w of ['all', ...who]) this.add(day, w, 1); return { day, who };
  }
  back({ day, who }) { for (const w of ['all', ...who]) this.add(day, w, -1); } // Claude가 시작도 못 했으면 돌려준다
  today() { const day = Meter.day(); return { day, all: this.get(day, 'all') }; }
}

/* ---------- 화면 ---------- */
async function screen(req, env, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return say('other', 405); const p = url.pathname, o = url.origin, send = (body, type, more = {}, status = 200) => new Response(req.method === 'HEAD' ? null : body, { status, headers: { ...HEAD, 'content-type': type + '; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', ...more } });
  if (p === '/robots.txt') return send(robots(o), 'text/plain', { 'cache-control': 'public, max-age=3600' }); if (p === '/sitemap.xml') return send(sitemap(o, DAY), 'application/xml', { 'cache-control': 'public, max-age=3600' });
  const proof = [env.GOOGLE_FILE, env.NAVER_FILE].find(f => /^(google|naver)[0-9a-z]{8,64}\.html$/.test(f || '') && p === '/' + f); if (proof) return send(`${proof.slice(0, proof[0] === 'g' ? 6 : 5)}-site-verification: ${proof}`, 'text/html'); // 검색 회사의 확인 파일. 이름만 설정에 적으면 된다
  if (p === '/share.jpg' || p === '/icon.png') return Response.redirect(o + (p === '/icon.png' ? '/icon-512.png' : '/share/' + choose(req).toLowerCase() + '.jpg'), 301); // 예전 그림 주소
  const m = /^\/manifest\/([a-z-]+)\.webmanifest$/.exec(p), app = m && manifest(m[1]); if (app) return send(JSON.stringify(app), 'application/manifest+json', { 'cache-control': 'public, max-age=3600' });
  const at = route(p); if (!at) return p.startsWith('/api/') || /\.\w+$/.test(p) ? say('other', 404) : send(lost(choose(req)), 'text/html', {}, 404); if (at.to) return Response.redirect(o + at.to + url.search, 301);
  const lang = at.lang || choose(req), info = { origin: o, path: at.lang ? p : '/', codes: { google: env.GOOGLE_CODE, naver: env.NAVER_CODE } }, extra = { 'content-language': lang, ...(at.lang ? {} : { vary: 'Accept-Language' }) };
  if (at.kind === 'guide') return send(about(lang, info), 'text/html', extra); const page = await env.ASSETS.fetch(new Request(o + '/')); return page.ok ? send(game(await page.text(), lang, info), 'text/html', extra) : page;
}

const limits = env => { const n = (k, d) => { const v = parseInt(env[k], 10); return v >= 0 ? v : d; }; return { all: n('DAY_MAX', 500), me: n('PERSON_MAX', 30), ip: n('PLACE_MAX', 300), minute: n('MINUTE_MAX', 40) }; };
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/api/fortune') return screen(req, env, url);
    if (req.method !== 'POST') return say('other', 405);
    const from = req.headers.get('origin'); if (!from || new URL(from).host !== url.host) return say('other', 403); // 다른 사이트가 우리 점괘를 가져다 쓰지 못하게
    const key = (env.ANTHROPIC_API_KEY || '').trim(); /* 붙여 넣을 때 딸려 온 빈칸은 뗀다 */ if (env.OPEN === '0' || !key) return say('closed', 503); if (!allowed(req.cf && req.cf.country)) return say('region', 451);
    let q; try { const t = await req.text(); if (t.length > 6000) throw 'bad'; q = question(JSON.parse(t)); q.me = JSON.parse(t).me; } catch (e) { return say('other', 400); } if (q.code) return say(q.code, 422);
    const meter = env.METER.get(env.METER.idFromName('one'), { locationHint: 'apac' }); let ok; try { ok = await meter.take(req.headers.get('cf-connecting-ip') || 'local', /^[0-9a-f]{24}$/.test(q.me || '') ? q.me : '', limits(env)); } catch (e) { return say('rate_limited', 503); } if (ok.code) return say(ok.code, 429); // 셀 수 없으면 부르지도 않는다
    try {
      const claude = new Anthropic({ apiKey: key, maxRetries: 1, timeout: 60e3, ...(env.TEST_API ? { baseURL: env.TEST_API } : {}) });
      const res = await ask(claude, q, req.signal);
      return new Response(res.body, { headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store' } }); // 풀어 보지 않고 그대로 흘려보낸다. 거절과 끊김은 화면이 알아본다
    } catch (e) {
      try { await meter.back(ok); } catch (x) {} const s = e instanceof Anthropic.APIError ? e.status : 0; console.error('claude', s || e && e.name); // 물음이나 글은 남기지 않는다
      return s === 429 || s === 529 ? say('rate_limited', 503) : s === 400 || s === 401 || s === 403 ? say('closed', 503) : say('other', 502); // 400: 콘솔에서 정한 달 한도를 다 쓴 때도 여기로 온다
    }
  }
};
