/* 포춘 왁뿌의 서버(Cloudflare Workers).
   그림, 소리, 화면 코드는 Cloudflare가 바로 주고, 이 코드는 두 가지만 맡는다. 언어마다 첫 화면과 소개 쪽을 채워 주는 것(pages.js)과 /api/fortune: 화면에서 온 숫자를 살피고 → 짧은 시간의 과도한 요청을 걸러 내고 → 물음을 지어 Claude에게 묻고 → 오는 글을 그대로 흘려보낸다.
   API 키는 Cloudflare의 비밀 칸(ANTHROPIC_API_KEY)에만 있다. 적은 글, 띠와 별자리, 점괘는 어디에도 적어 두지 않는다. */
import Anthropic from '@anthropic-ai/sdk';
import { DurableObject } from 'cloudflare:workers';
import { question, ask } from './question.js';
import { HEAD, sameOrigin } from './head.mjs';
import { route, choose, game, about, lost, robots, sitemap, manifest } from './pages.js';
import { DAY } from './say.js';
import { allowed } from './regions.js';

// 기존 배포의 클래스 이름은 유지해야 한다(Cloudflare 10064). 새 요청에는 METER 바인딩이 없다.
// 구버전이 이미 예약한 한국 자정 만료 처리만 이어받는다. 새 집계나 알람 예약은 하지 않는다.
export class Meter extends DurableObject {
  alarm() {
    const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
    const db = this.ctx.storage.sql;
    db.exec('DELETE FROM n WHERE day < ? AND who <> ?', day, 'all');
    db.exec('DELETE FROM salt WHERE day < ?', day);
  }
}

const say = (code, status = 200) => Response.json({ code }, { status, headers: { 'cache-control': 'no-store', ...(status === 429 ? { 'retry-after': '10' } : {}) } });

// Worker에 기록을 남기지 않는다. Cloudflare의 10초 제한에 쓸 값도 구간마다 바꾼다.
async function withinBurst(env, ip, me) {
  const window = Math.floor(Date.now() / 10000);
  const key = async value => {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(window + ':' + value));
    return btoa(String.fromCharCode(...new Uint8Array(hash)));
  };
  const network = await key(ip);
  const session = typeof me === 'string' && /^[0-9a-f]{24}$/.test(me) ? await key(me) : network;
  // 한 화면에서 몰아 보낸 요청으로 같은 와이파이의 다른 사람까지 막히지 않게 먼저 확인한다.
  if (!(await env.SESSION_BURST.limit({ key: session })).success) return false;
  return (await env.NETWORK_BURST.limit({ key: network })).success;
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

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/api/fortune') return screen(req, env, url);
    if (req.method !== 'POST') return say('other', 405);
    if (!sameOrigin(req.headers, url)) return say('other', 403); // 다른 사이트가 우리 점괘를 가져다 쓰지 못하게
    const key = (env.ANTHROPIC_API_KEY || '').trim(); /* 붙여 넣을 때 딸려 온 빈칸은 뗀다 */ if (env.OPEN === '0' || !key) return say('closed', 503); if (!allowed(req.cf && req.cf.country)) return say('region', 451);
    let q, me;
    try {
      if (Number(req.headers.get('content-length')) > 24000) return say('other', 400);
      const t = await req.text(); if (t.length > 6000) return say('other', 400);
      const input = JSON.parse(t); q = question(input); me = input.me;
    } catch (e) { return say('other', 400); } if (q.code) return say(q.code, 422);
    try {
      if (!await withinBurst(env, req.headers.get('cf-connecting-ip') || 'local', me)) return say('rate_limited', 429);
    } catch { return say('rate_limited', 503); }
    try {
      // 응답 형식이 어긋날 때만 화면에서 다시 묻는다. SDK는 중복 호출하지 않는다.
      const claude = new Anthropic({ apiKey: key, maxRetries: 0, timeout: 60e3, ...(env.TEST_API ? { baseURL: env.TEST_API } : {}) });
      const res = await ask(claude, q, req.signal);
      return new Response(res.body, { headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store' } }); // 풀어 보지 않고 그대로 흘려보낸다. 거절과 끊김은 화면이 알아본다
    } catch (e) {
      const s = e instanceof Anthropic.APIError ? e.status : 0; console.error('claude', s || e && e.name); // 물음이나 글은 남기지 않는다
      return s === 429 || s === 529 ? say('rate_limited', 503) : s === 400 || s === 401 || s === 403 ? say('closed', 503) : say('other', 502); // 400: 콘솔에서 정한 달 한도를 다 쓴 때도 여기로 온다
    }
  }
};
