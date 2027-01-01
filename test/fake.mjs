/* 가짜 Claude: Messages API처럼 글을 조금씩 흘려보낸다. 진짜 키도, 바깥 연결도 쓰지 않는다. /set?mode= 로 다음 대답을 고른다 */
import http from 'node:http';
export const DEEP = { head: '분홍 우산이 손을 흔들어요', lines: ['우체국 앞에서 우산을 빌려주자 귤 한 봉지가 돌아와요.', '서랍을 정리하다 접어 둔 쿠폰이 줄줄이 따라 나와요.', '비둘기가 그 줄 맨 앞에 서서 순서를 알려 줘요.'], item: '낡은 우표', next: ['며칠 뒤에는 그 사람이 따끈한 차까지 들고 다시 찾아옵니다. 벚꽃이 질 무렵이면 둘이 나누는 농담이 하나쯤 늘어 있어요.', '그중 한 장은 날짜가 넉넉해서 장마가 끝날 즈음에 쓰기 딱 좋습니다. 덕분에 여름 내내 어깨가 가볍고 콧노래가 나와요.', '줄을 서던 사람들까지 따라 웃다가 서로 자리를 양보합니다. 첫눈이 오는 날에도 그 이야기를 꺼내며 또 한 번 웃게 돼요.'], sum: '올해는 앞쪽 절반에 반가운 얼굴이 하나씩 돌아오고, 뒤쪽 절반에 그 인연이 작은 덤을 데려오는 해예요. 서두르지 않아도 재미난 일이 먼저 문을 두드립니다. 손님은 문 여는 연습만 해 두시면 되고, 문고리는 비둘기가 닦아 놓았대요.', when: '첫 매미가 우는 아침', mate: '우산을 꼭 챙겨 오는 사람', todo: '서랍 한 칸을 비우고 반가운 물건을 하나 넣어 두어 보세요.' };
const details = {
  me: '친구의 작은 변화를 잘 알아채는 눈썰미 덕분에 즐거운 약속이 생겨요.',
  spring: '우체국 앞에서 오랜 친구와 다시 만나요.', summer: '가방 안에 숨은 차가운 음료 쿠폰을 찾아요.',
  fall: '산책길에 만난 고양이가 새 길을 알려 줘요.', winter: '따끈한 호빵을 나눠 먹을 친구가 생겨요.',
  mood: '좋아하는 향기가 기분을 가볍게 해요.', people: '이웃이 먼저 웃으며 인사를 건네요.',
  task: '메모에 적힌 작은 일부터 마무리해요.', rest: '햇살 드는 창가에서 잠깐 쉬어 가요.'
};
export function fake(port, { gap = 15, answer = DEEP } = {}) {
  const st = { mode: 'ok', seen: [], cut: 0 }; const srv = http.createServer((q, a) => {
    if (q.url.startsWith('/set')) { st.mode = new URL(q.url, 'http://x').searchParams.get('mode'); return a.end('ok'); }
    let b = ''; q.on('data', x => b += x).on('end', async () => {
      const j = JSON.parse(b); st.seen.push({ path: q.url, key: q.headers['x-api-key'] || (q.headers.authorization || '').replace('Bearer ', ''), ver: q.headers['anthropic-version'], body: j }); a.on('close', () => { if (!a.writableEnded) st.cut++; });
      const bad = { limit: [429, 'rate_limit_error'], full: [400, 'invalid_request_error'], key: [401, 'authentication_error'], down: [500, 'api_error'] }[st.mode]; if (bad) { a.writeHead(bad[0], { 'content-type': 'application/json' }); return a.end(JSON.stringify({ type: 'error', error: { type: bad[1], message: 'x' } })); }
      a.writeHead(200, { 'content-type': 'text/event-stream' }); const ev = (t, d) => a.write(`event: ${t}\ndata: ${JSON.stringify({ type: t, ...d })}\n\n`);
      // 요청한 틀에 맞춰 금이 없으면 두 줄, 띠가 있으면 사계절 또는 오늘의 풀이까지 채운다.
      const schema = j.output_config?.format?.schema, fields = (schema?.anyOf?.[0] || schema)?.properties;
      const n = fields?.lines.required.length || 3, row = x => fields ? Object.fromEntries(x.slice(0, n).map((v, i) => [i + 1, v])) : x.slice(0, n);
      const more = Object.fromEntries(Object.entries(details).filter(([key]) => fields?.[key]));
      const text = JSON.stringify({ ...answer, lines: row(answer.lines), next: row(answer.next), ...more });
      ev('message_start', { message: { id: 'm', type: 'message', role: 'assistant', model: 'claude-haiku-5-5', content: [], usage: { input_tokens: 9, output_tokens: 1 } } }); ev('content_block_start', { index: 0, content_block: { type: 'thinking', thinking: '', signature: '' } }); ev('content_block_stop', { index: 0 }); ev('content_block_start', { index: 1, content_block: { type: 'text', text: '' } });
      const end = st.mode === 'cut' ? text.indexOf('"next"') + 60 : st.mode === 'refuse' ? 0 : text.length; for (let i = 0; i < end; i += 24) { ev('content_block_delta', { index: 1, delta: { type: 'text_delta', text: text.slice(i, Math.min(end, i + 24)) } }); await new Promise(ok => setTimeout(ok, gap)); }
      if (st.mode === 'cut') { ev('error', { error: { type: 'overloaded_error', message: 'x' } }); return a.end(); } ev('content_block_stop', { index: 1 }); ev('message_delta', { delta: { stop_reason: st.mode === 'refuse' ? 'refusal' : 'end_turn' }, usage: { output_tokens: 700 } }); ev('message_stop', {}); a.end();
    });
  }); return new Promise(ok => srv.listen(port, '127.0.0.1', () => ok({ st, stop: () => srv.close() })));
}
