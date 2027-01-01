/* 점괘 응답과 화면을 검사할 때만 쓰는 예시. 실제 게임과 배포 파일에는 넣지 않는다. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import words from '../web/words.js';
import core from '../web/core.js';
import birth from '../web/birth.js';
import reading from '../web/reading.js';
import fortune from '../web/fortune.js';
import card from '../web/card.js';

const stories = {
  ko: {
    head: ['서점 고양이가 골라 준 한 해', '오늘의 책은 고양이가 골라요'],
    lines: ['서점 고양이가 앞발로 콕 짚은 책이 마음에 쏙 들어요.', '책갈피에 그려진 골목을 따라가면 작은 빵집이 나와요.', '계산대엔 아까 그 고양이가 앞치마를 두르고 있어요.'],
    item: '파란 책갈피',
    next: ['첫 장을 펼치자마자 잊고 있던 친구의 별명이 나와요. 고양이는 벌써 다음 권을 베고 자고 있어요.', '오븐에서 갓 꺼낸 빵 냄새가 골목을 가득 채워요. 가게 앞 작은 의자가 마침 비어 있네요.', '친구가 건넨 휴지에 고양이 수염이 그려져 있어요. 서로 얼굴에 대 보니 영락없는 서점 주인이에요.'],
    sum: ['올해는 평소에 지나치던 작은 가게에서 재미난 이야기가 시작돼요. 봄에 찾은 책 한 권이 여름의 산책길을 바꾸고, 겨울에는 그 길을 함께 걷는 친구가 생겨요.', '오늘은 조금 돌아가는 길에서 좋은 냄새와 반가운 얼굴을 만나요. 잠깐 쉬어 가도 좋아요.'],
    when: ['벚꽃이 피는 주말', '오후 햇살이 길어질 때'],
    mate: '책에 쪽지를 끼워 두는 친구', todo: '읽던 책에서 마음에 드는 한 줄을 골라 보세요.',
    me: '작은 단서를 잘 찾아내는 눈썰미가 산책을 즐겁게 해 줘요.',
    year: ['골목에서 새 서점을 발견해요.', '그늘에서 시원한 차를 나눠 마셔요.', '친구가 손으로 만든 책갈피를 건네요.', '눈 오는 날 읽을 책을 함께 골라요.'],
    day: ['책 냄새에 마음이 편안해져요.', '같은 책을 고른 사람과 웃음을 나눠요.', '마음에 든 문장을 적어 봐요.', '창가에서 잠시 햇볕을 쬐어요.']
  },
  en: {
    head: ['A year of picks from the bookshop cat', 'The bookshop cat picks your next read'],
    lines: ['A sleepy cat puts a paw on a book you end up loving.', 'The alley on your bookmark leads to a tiny bakery.', 'At the register, the very same cat is wearing an apron.'],
    item: 'A blue bookmark',
    next: ['The very first page mentions an old friend’s nickname. The cat is already asleep on the sequel.', 'The smell of fresh bread drifts out the door. Two chairs by the window have just opened up.', 'Your friend has drawn whiskers on a napkin. Hold it up to your face and you could run the bookshop.'],
    sum: ['This year, a little shop you usually walk past gives you a new story to tell. A book you find in spring changes your summer walks. By winter you have company on your favorite route.', 'Take the scenic route today. There might be a warm roll and a friendly face waiting around the corner.'],
    when: ['The first warm weekend of spring', 'When the afternoon shadows stretch out'],
    mate: 'A friend who leaves notes in books', todo: 'Pick a favorite line from a book you have nearby.',
    me: 'You notice small details that can turn a quiet walk into quite an adventure.',
    year: ['You discover a new bookshop down a side street.', 'You share iced tea under a shady tree.', 'A friend gives you a handmade bookmark.', 'You pick out a book to read together on a snowy day.'],
    day: ['The scent of old books puts you at ease.', 'You smile at someone reaching for the same book.', 'Write down a sentence you love.', 'Take a short break by a sunny window.']
  },
  ja: {
    head: ['本屋の猫が選ぶ、とっておきの一年', '今日の一冊は本屋の猫におまかせ'],
    lines: ['本屋の猫が前足でちょんと触れた本が、お気に入りの一冊になりそう。', 'しおりに描かれた路地を歩いていくと、小さなパン屋さんに出会えます。', 'レジにいるのは、エプロン姿のさっきの猫です。'],
    item: '青いしおり',
    next: ['最初のページに、懐かしい友だちのあだ名が出てきます。猫はもう続きの本を枕にして、すやすや。', '焼きたてのパンのいい香りが、路地いっぱいに広がります。窓ぎわの席もちょうど空いたところです。', '友だちが紙ナプキンに猫のひげを描いてくれました。顔に当ててみたら、あの猫にそっくりです。'],
    sum: ['今年はいつも通り過ぎていた小さなお店から、楽しいお話が始まりそうです。春に見つけた一冊のおかげで夏の散歩道が変わり、冬には一緒に歩く仲間ができそうです。', '今日はちょっと遠回りをしてみると、いい香りと懐かしい笑顔に出会えそうです。ひと休みもお忘れなく。'],
    when: ['桜が咲くころの週末', '午後の日差しがやわらぐころ'],
    mate: '本にメモをはさむ友だち', todo: '読みかけの本から好きな一文を選んでみてください。',
    me: '小さな変化に気づくあなたの目が、いつもの散歩を楽しくしてくれます。',
    year: ['路地裏で新しい本屋さんを見つけます。', '木陰で冷たいお茶を飲みます。', '友だちが手作りのしおりをくれます。', '雪の日に一緒に読む本を選びます。'],
    day: ['本のにおいにほっとします。', '同じ本を手に取った人と笑い合えます。', '好きな一文を書き留めてみましょう。', '窓ぎわで少し日なたぼっこ。']
  },
  'zh-Hans': {
    head: ['书店的猫选出了这一年的惊喜', '今天读什么，书店的猫说了算'],
    lines: ['书店的猫把爪子搭在一本书上，没想到你一翻就看入了迷。', '沿着书签上画的小巷走，竟然发现了一家小面包店。', '收银台后面，刚才那只书店猫正系着围裙等你呢。'],
    item: '蓝色书签',
    next: ['翻开第一页，老朋友的小名就蹦了出来。那只猫已经枕着续集睡着了。', '刚出炉的面包香飘满了整条小巷。靠窗的两个座位也正好空了出来。', '朋友在餐巾纸上画了几根猫胡须。你往脸上一比，简直跟书店的猫一模一样。'],
    sum: ['今年的有趣故事，可能就从一家平时路过的小店开始。春天找到的一本书让你换了条散步路线，到了冬天，还会多一个陪你走这条路的朋友。', '今天稍微绕个路，说不定就能闻到面包香，遇到熟悉的笑脸。别忘了坐下来歇一会儿。'],
    when: ['春天花开的那个周末', '午后的阳光变柔和时'],
    mate: '喜欢在书里夹纸条的朋友', todo: '从手边的书里挑一句你喜欢的话吧。',
    me: '你总能发现小细节，让平常的散步也变得有趣。',
    year: ['在小巷里发现一家新书店。', '在树荫下和朋友喝冰茶。', '收到朋友亲手做的书签。', '一起选本下雪天读的书。'],
    day: ['闻到书香，心情也放松了。', '和挑中同一本书的人相视一笑。', '记下你喜欢的一句话。', '坐在窗边晒一会儿太阳。']
  },
  'zh-Hant': {
    head: ['書店的貓挑出了這一年的驚喜', '今天讀什麼，讓書店的貓來挑'],
    lines: ['書店的貓把腳掌搭在一本書上，沒想到你一翻就看得入迷。', '沿著書籤上畫的小巷散步，竟然發現了一間小麵包店。', '收銀台後面，剛剛那隻書店貓正繫著圍裙等你呢。'],
    item: '藍色書籤',
    next: ['翻開第一頁，老朋友的小名就蹦了出來。那隻貓已經枕著續集睡著了。', '剛出爐的麵包香飄滿了整條巷子。靠窗的兩個位子也剛好空了出來。', '朋友在餐巾紙上畫了幾根貓鬍鬚。你往臉上一比，簡直跟書店的貓一模一樣。'],
    sum: ['今年的有趣故事，說不定就從一間平常路過的小店開始。春天找到的一本書讓你換了條散步路線，到了冬天，還會多一個陪你走這條路的朋友。', '今天稍微繞個路，說不定就能聞到麵包香，遇見熟悉的笑臉。別忘了坐下來歇一會兒。'],
    when: ['春暖花開的週末', '午後的陽光變柔和時'],
    mate: '喜歡在書裡夾紙條的朋友', todo: '從手邊的書裡挑一句你喜歡的話吧。',
    me: '你總能發現小細節，讓平常的散步也變得有趣。',
    year: ['在巷子裡發現一間新書店。', '在樹蔭下跟朋友喝冰茶。', '收到朋友親手做的書籤。', '一起挑本下雪天讀的書。'],
    day: ['聞到書香，心情也放鬆了。', '跟挑中同一本書的人相視一笑。', '記下你喜歡的一句話。', '坐在窗邊曬一會兒太陽。']
  }
};

export function sample(lang, n = 3, daily = false, born = false) {
  if (!Object.hasOwn(stories, lang) || ![2, 3].includes(n)) throw new RangeError('점괘 언어 또는 줄 수 오류');
  const t = stories[lang], i = daily ? 1 : 0;
  const rows = values => Object.fromEntries(values.slice(0, n).map((value, k) => [k + 1, value]));
  const fields = daily ? ['mood', 'people', 'task', 'rest'] : ['spring', 'summer', 'fall', 'winter'];
  const details = Object.fromEntries(fields.map((key, k) => [key, (daily ? t.day : t.year)[k]]));
  return {
    head: t.head[i], lines: rows(t.lines), item: t.item, next: rows(t.next),
    sum: t.sum[i], when: t.when[i], mate: t.mate, todo: t.todo,
    ...(born ? { me: t.me, ...details } : {})
  };
}

// 고유명사와 숫자가 섞이는 화면에서는 점괘의 글자 비율 규칙을 적용하지 않는다.
// 중국어 두 표기는 이 게임에 자주 나오는 글자를 추가로 구별한다.
const unexpected = {
  ko: /[ぁ-んァ-ヶ一-龯]/,
  en: /[가-힣ぁ-んァ-ヶ一-龯]/,
  ja: /[가-힣]/,
  'zh-Hans': /[가-힣ぁ-んァ-ヶ繪擊獲籤舊裡錢開錦樂蓮蘋餅貓黃這豬蠟綠國圖請條雙儲製錄體]/,
  'zh-Hant': /[가-힣ぁ-んァ-ヶ绘击获签旧钱开锦乐莲苹饼猫黄这猪蜡绿国图请条双储录体]/
};

function translated(id, values) {
  for (const value of values) {
    assert.ok(typeof value === 'string' && value.trim(), id + ' 비어 있는 문구');
    assert.doesNotMatch(value, unexpected[id]);
    assert.doesNotMatch(value, /undefined|\[object Object\]|\bNaN\b|\uFFFD/);
  }
}

function checkReading(id, n, daily, born) {
  const input = sample(id, n, daily, born);
  const deep = born ? birth.send(birth.read({ y: 2000, m: 12, d: 20 }, 'f').out) : null;
  const schema = fortune.form(n, { day: daily, born: deep });
  assert.deepEqual(Object.keys(input), schema.required);
  const raw = JSON.stringify(input);
  const prefix = fortune.sofar(raw.slice(0, raw.indexOf('"next"')));
  assert.ok(prefix);
  const start = fortune.front(prefix, deep, n);
  const result = fortune.check(raw, deep, n, false, daily);
  assert.equal(result.head, start.head);
  assert.deepEqual(result.lines, start.lines);
  assert.equal(result.item, start.item);
  assert.equal(result.next.length, n);
  assert.equal(result.sum, input.sum);
  if (born) {
    assert.equal(result.more.me, input.me);
    assert.deepEqual(result.more.year, daily ? stories[id].day : stories[id].year);
  } else assert.equal(result.more, null);

  const shape = { wax: { left: .28 }, pieces: { total: 123 }, crack: { longest: n === 3 ? { length: 2.3, angleDeg: 90, bend: 1.6 } : null } };
  const clues = reading.clues(shape);
  assert.equal(clues.length, result.lines.length);
  translated(id, clues.flatMap(c => [c.say, c.mean, c.unit]));
  const t = words.t;
  const data = { ...result, day: daily ? t.day.date({ m: 12, d: 26 }) : '', ball: core.BALLS[0].name, shape: reading.shape(shape),
    label: t.topics.all.luck, topic: 'all', peel: 72, pieces: 123, stamp: t.main.grade[1], call: t.card.call[0] };
  const caption = card.caption(data);
  assert.ok(caption.includes(result.head));
  translated(id, [caption, ...card.words().map(([, make]) => make(data)), ...t.clip.hook(data), t.clip.pieces(72, 123)]);
}

// 브라우저 검사 도구에서 sample만 가져오면 테스트를 실행하지 않는다.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  test('지원 언어와 브라우저의 지역별 중국어 선택', () => {
    assert.deepEqual(words.LANGS.map(l => l.id).sort(), Object.keys(stories).sort());
    for (const [language, expected] of [['ko-KR', 'ko'], ['en-US', 'en'], ['ja-JP', 'ja'], ['zh-CN', 'zh-Hans'], ['zh-TW', 'zh-Hant'], ['zh-HK', 'zh-Hant'], ['zh-Hans-HK', 'zh-Hans']]) {
      assert.equal(words.pick([language]), expected);
    }
  });

  for (const id of Object.keys(stories)) {
    test(id + ' 도감 77개와 이름·질감·필살기·효과음 전환', () => {
      words.use(id);
      const balls = core.BALLS;
      assert.equal(balls.length, 77);
      assert.equal(new Set(balls.map(b => b.name)).size, 77);
      if (id !== 'ko') assert.deepEqual(Object.keys(words.t.balls).sort(), balls.map(b => b.id).sort());
      for (const b of balls) {
        const strings = [b.name, b.feel, b.word, b.special.name, b.finish];
        assert.deepEqual(strings, id === 'ko' ? b.ko : words.t.balls[b.id], b.id);
        assert.equal(b.word.length, 2, b.id);
        translated(id, [...strings.flat(), words.t.groups[b.group], words.t.rare[b.rare]]);
      }
    });

    test(id + ' 게임·기록·공유·카드 언어팩', () => {
      words.use(id);
      const t = words.t, ko = words.get('ko');
      for (const key of ['ui', 'play', 'share']) {
        assert.deepEqual(Object.keys(t[key]).sort(), Object.keys(ko[key]).sort());
        translated(id, Object.values(t[key]).flat().filter(v => typeof v !== 'function'));
      }
      assert.deepEqual(Object.keys(t.card.format).sort(), card.FORMAT.map(f => f.id).sort());
      assert.deepEqual(Object.keys(t.card.style).sort(), card.STYLE.map(s => s.id).sort());
      translated(id, [t.name.page, t.mode.year, t.mode.day, ...t.main.grade, ...card.STYLE.map(s => s.name), ...card.FORMAT.map(f => f.name)]);
    });

    for (const daily of [false, true]) for (const n of [2, 3]) for (const born of [false, true]) {
      test([id, daily ? '오늘' : '연간', n + '줄', born ? '상세' : '기본'].join(' '), () => {
        words.use(id);
        checkReading(id, n, daily, born);
      });
    }
  }
}
