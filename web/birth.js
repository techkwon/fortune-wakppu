/* 포춘 왁뿌: 생년월일을 이 기기 안에서만 띠, 별자리, 행운 숫자·색·방향으로 바꾼다.
   넣은 날짜와 성별은 돌려주지도, 적어 두지도, 보내지도 않는다. 바꾼 결과만 남는다.
   띠가 바뀌는 날은 언어마다 다르다: 한국어는 한국 설날, 중국어와 영어는 중국 춘절, 일본어는 양력 1월 1일. 입춘 기준이 아니다.
   이 파일 안과 저장하는 글에서는 한국어 이름을 열쇠로 쓰고, 보여 주거나 보낼 때만 say()와 send()로 그 언어의 이름으로 바꾼다. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./words.js')); else root.WakBirth = make(root.WakWords); })(this, function (WORDS) {
  'use strict';
  const FROM = 1920, YEAR = 2027;
  // 해마다 설날의 양력 날짜(월*100+일), 1920년부터. 한국 음력 기준(이웃 나라와 하루 다른 해가 있다)
  const NEW = [220,208,128,216,205,124,213,202,123,210,130,217,206,126,214,204,124,211,131,219,208,127,215,205,126,213,202,122,210,129,217,206,127,214,204,124,212,131,219,208,128,215,205,125,213,202,122,209,130,217,206,127,215,203,123,211,131,218,207,128,216,205,125,213,202,220,209,129,218,206,127,215,204,123,210,131,219,208,128,216,205,124,212,201,122,209,129,218,207,126,214,203,123,210,131,219,208,128,216,205,125,212,201,122,210,129,217,207];
  const ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'].map(x => x + '띠');
  const CHINA = { 1944: 125, 1954: 203, 1958: 218, 1966: 121, 1988: 217, 1997: 207, 2027: 206 }; // 중국 춘절이 한국 설날과 하루 다른 해(ICU의 두 음력을 견주어 찾음)
  const STAR = [[120, '물병자리'], [219, '물고기자리'], [321, '양자리'], [420, '황소자리'], [521, '쌍둥이자리'], [622, '게자리'], [723, '사자자리'], [823, '처녀자리'], [923, '천칭자리'], [1023, '전갈자리'], [1123, '궁수자리'], [1222, '염소자리']];
  const STARS = STAR.map(x => x[1]), COLOR = ['하양', '남색', '초록', '빨강', '노랑'], SWATCH = { 하양: '#ffffff', 남색: '#23346e', 초록: '#2f9e44', 빨강: '#e03131', 노랑: '#ffd43b' }, WAY = [null, '남동쪽', '북동쪽', '남쪽', '북쪽', null, '서쪽', '북서쪽', '남서쪽', '동쪽'], WAYS = WAY.filter(Boolean);
  const root9 = n => (n - 1) % 9 + 1; // 자릿수를 한 자리가 될 때까지 더한 값
  function parse(text, now = new Date()) { // 숫자만 여덟 자리, 또는 점이나 빼기로 나눈 날짜. 되면 {y,m,d}, 안 되면 {why}
    const t = String(text).trim(), n = t.replace(/\D/g, ''), p = /^\d{8}$/.test(n) && !/\d\D+\d/.test(t) ? [n.slice(0, 4), n.slice(4, 6), n.slice(6)] : t.split(/\D+/).filter(Boolean);
    if (!n) return { why: '' }; if (p.length !== 3 || p[0].length !== 4) return { why: WORDS.t.main.eight };
    const [y, m, d] = p.map(Number), x = new Date(y, m - 1, d); if (x.getFullYear() !== y || x.getMonth() !== m - 1 || x.getDate() !== d) return { why: WORDS.t.main.nodate }; if (y < FROM || x > now) return { why: WORDS.t.main.range(FROM) }; return { y, m, d };
  }
  function read({ y, m, d }, sex) { // sex: 'm' | 'f' | ''. 방향을 셈할 때만 쓰고 버린다
    const md = m * 100 + d, kind = WORDS.t.birth.year, before = kind !== 'solar' && md < (kind === 'china' && CHINA[y] || NEW[y - FROM]), Y = before ? y - 1 : y, cut = WORDS.t.birth.from || {}, s = STAR.filter((x, i) => md >= (cut[i] || x[0])).pop();
    const o = { animal: ANIMAL[((Y - 4) % 12 + 12) % 12], star: s ? s[1] : '염소자리', number: root9(root9(m + d) + root9(YEAR)), color: COLOR[(Y % 10) >> 1], way: null };
    if (sex === 'm' || sex === 'f') { const k = root9(Y); let g = sex === 'm' ? root9(20 - k) : root9(k + 4); if (g === 5) g = sex === 'm' ? 2 : 8; o.way = WAY[g]; } return { out: o, before };
  }
  const clean = o => o && ANIMAL.includes(o.animal) && STARS.includes(o.star) && o.number >= 1 && o.number <= 9 && COLOR.includes(o.color) ? { animal: o.animal, star: o.star, number: o.number | 0, color: o.color, way: WAYS.includes(o.way) ? o.way : null } : null; // 저장해 둔 것을 다시 읽을 때
  const say = o => { const T = WORDS.t.birth, c = COLOR.indexOf(o.color), w = WAYS.indexOf(o.way); return { animal: T.animal[ANIMAL.indexOf(o.animal)], star: T.star[STARS.indexOf(o.star)], number: o.number, color: T.color[c], way: w < 0 ? null : T.way[w], ink: SWATCH[o.color] }; }; // 화면에 보일 이름
  const send = (o, n = 0) => { if (!o) return o; const T = WORDS.t.birth, a = ANIMAL.indexOf(o.animal), s = STARS.indexOf(o.star); return { animal: T.animal[a], star: T.star[s], tie: T.tie[a], habit: [T.habit.animal[a][n % 3], T.habit.star[s][(n / 3 | 0) % 3]] }; }; // Claude에게 보내는 것은 이것뿐이다. 버릇은 판마다 하나씩 뽑아서 같은 띠여도 이야기가 달라진다
  return { parse, read, clean, say, send, NEW, CHINA, FROM, ANIMAL, STARS, COLOR, SWATCH, WAYS };
});
