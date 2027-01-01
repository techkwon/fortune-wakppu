/* 영상용 문구와 시청자 도전. 원문 질문, 생년월일, 기기 번호는 내보내지 않는다. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.WakCreator = make();
})(this, function () {
  'use strict';
  const tones = [-1, 0, 10, 9, 2, 12];
  const strings = {
    ko: {
      tone: 'AI 말투', voices: ['랜덤', '결승전 중계', '명탐정', '먹방 진행자', '사극 도사', '심야 라디오'],
      intro: '말랑이를 깨면 AI가 운세를 읽어 줘요', redraw: '다시 뽑기', choose: '누가 점괘를 읽어 줄까요?', replay: '같은 모양으로 새 점괘를 받아요. 점수와 보상은 그대로예요.',
      challenge: '도전', enter: '시청자 도전', join: '도전하기', input: '영상 속 도전 코드', invalid: '코드를 다시 확인해 주세요.', include: '도전 코드 넣기', kept: '이전 점괘를 그대로 보여 드려요.', info: '볼 번호와 시작 모양, 목표 점수만 코드에 담아요. 이 기기에서 바로 열고, 도감과 도장은 바뀌지 않아요.',
      target: n => '목표 ' + n + '점', won: '기록 돌파!', tie: '동점!', left: n => n + '점 차이!', again: '다시 도전', exit: '도전 나가기',
      shorts: '쇼츠', studio: '쇼츠 만들기', language: '영상 언어', audio: '영상 소리', sounds: ['음악과 효과음', '효과음만', '무음'],
      story: 'AI 점괘', record: '기록 도전', create: '세로 영상 만들기', cover: '표지 저장', srt: '자막 저장', title: '제목', desc: '설명', copy: '복사', copied: '복사했어요.', code: '도전 코드', share: '도전 링크 복사',
      local: '이 기기에서 편집해요. 직접 쓴 질문과 생년월일은 넣지 않아요.',
      ask: '이 언어로 AI 점괘 뽑기', askInfo: '같은 모양으로 새로운 점괘를 받아요. 직접 적은 주제는 총운으로 바꾸고 띠와 별자리는 보내지 않아요.',
      loading: '불러오는 중…', failed: '불러오지 못했어요. 다시 시도해 주세요.', still: '다시 연 판은 표지와 도전 코드만 만들 수 있어요.',
      hook: b => b + ' 속에 숨은 운세는?', first: 'AI가 읽은 내 운세', crack: '10초 안에 깨워 봐!', reveal: '운세 공개!', item: '행운템', end: '같은 볼, 네 운세는?', beat: n => n + '점 넘길 수 있어요?',
      titleAI: (b,h) => b + ' 부쉈더니 AI가 한 말｜' + h, titleScore: (b,n) => b + ' 10초 챌린지｜' + n + '점 넘길 수 있어요?',
      reply: '같은 볼로 도전하고 행운템이나 점수를 댓글로 남겨 주세요!', fun: 'AI가 쓴 재미 운세', tag: '#쇼츠 #운세게임'
    },
    en: {
      tone: 'AI style', voices: ['Surprise me', 'Sports caster', 'Detective', 'Food critic', 'Royal oracle', 'Late-night DJ'],
      intro: 'Smash a squishy. Let AI read your luck!', redraw: 'Read again', choose: 'Who reads your fortune?', replay: 'Get a new reading from the same shape. Your score and rewards stay the same.',
      challenge: 'Challenge', enter: 'Viewer challenge', join: 'Take the challenge', input: 'Code from the video', invalid: 'Check the challenge code.', include: 'Add challenge code', kept: 'Your previous fortune is still here.', info: 'Your device reads the ball, starting shape and target score directly from the code. Your collection and stamps stay the same.',
      target: n => 'Target ' + n, won: 'You beat it!', tie: 'A tie!', left: n => n + ' points away!', again: 'Try again', exit: 'Leave challenge',
      shorts: 'Shorts', studio: 'Make a Short', language: 'Video language', audio: 'Video audio', sounds: ['Music & effects', 'Effects only', 'Silent'],
      story: 'AI fortune', record: 'Score challenge', create: 'Make vertical video', cover: 'Save cover', srt: 'Save captions', title: 'Title', desc: 'Description', copy: 'Copy', copied: 'Copied.', code: 'Challenge code', share: 'Copy challenge link',
      local: 'Made on this device. Your original question and birthday stay off the video.',
      ask: 'Read in this language', askInfo: 'AI writes a fresh reading from the same shape. Custom questions become general luck. Zodiac signs are left out.',
      loading: 'Loading…', failed: 'Couldn’t load that. Try again.', still: 'You can save a cover and share a code for this replay.',
      hook: b => 'What’s inside ' + b + '?', first: 'AI reads my luck', crack: '10 seconds to smash it!', reveal: 'The verdict!', item: 'Lucky item', end: 'Same ball. Your fortune?', beat: n => 'Can you beat ' + n + '?',
      titleAI: (b,h) => 'I smashed ' + b + ' and AI said… ' + h, titleScore: (b,n) => b + ' in 10 seconds — can you beat ' + n + '?',
      reply: 'Try the same ball and comment with your lucky item or score!', fun: 'An AI fortune, just for fun', tag: '#Squishy #FortuneGame'
    },
    ja: {
      tone: 'AIの語り口', voices: ['おまかせ', 'スポーツ実況', '名探偵', 'グルメレポーター', '宮廷の占い師', '深夜ラジオ'],
      intro: 'ぷにぷにを割って、AIに占ってもらおう！', redraw: '占い直す', choose: '誰に占ってもらう？', replay: '同じ形から新しく占います。スコアとごほうびは変わりません。',
      challenge: '挑戦', enter: '視聴者チャレンジ', join: '挑戦する', input: '動画のチャレンジコード', invalid: 'コードを確認してください。', include: '挑戦コードを入れる', kept: '前の占いを表示しています。', info: '端末がコードからボールと最初の形、目標点を読み取ります。図鑑とスタンプは変わりません。',
      target: n => '目標 ' + n + '点', won: '記録更新！', tie: '同点！', left: n => 'あと' + n + '点！', again: 'もう一度挑戦', exit: '挑戦をやめる',
      shorts: 'ショート', studio: 'ショート動画を作る', language: '動画の言語', audio: '動画の音声', sounds: ['音楽と効果音', '効果音のみ', '無音'],
      story: 'AI占い', record: 'スコア対決', create: '縦動画を作る', cover: '表紙を保存', srt: '字幕を保存', title: 'タイトル', desc: '説明文', copy: 'コピー', copied: 'コピーしました。', code: '挑戦コード', share: '挑戦リンクをコピー',
      local: 'この端末で作成します。入力した質問や誕生日は動画に入りません。',
      ask: 'この言語で占う', askInfo: '同じ形からAIが新たに占います。自由入力は総合運に置き換え、干支と星座は送りません。',
      loading: '読み込み中…', failed: '読み込めませんでした。もう一度お試しください。', still: '開き直した記録では表紙と挑戦コードを使えます。',
      hook: b => b + 'の中にどんな運勢が？', first: 'AIが占ってみた', crack: '10秒で割れる？', reveal: '結果発表！', item: 'ラッキーアイテム', end: '同じボールで、あなたの運勢は？', beat: n => n + '点を超えられる？',
      titleAI: (b,h) => b + 'を割ったらAIの答えが… ' + h, titleScore: (b,n) => b + 'で10秒対決！' + n + '点を超えられる？',
      reply: '同じボールに挑戦して、ラッキーアイテムやスコアをコメントで教えてね！', fun: 'お楽しみのAI占い', tag: '#ショート #占いゲーム'
    },
    'zh-Hans': {
      tone: 'AI 口吻', voices: ['随机', '体育解说', '大侦探', '美食主播', '宫廷术士', '深夜电台'],
      intro: '敲开软软球，让 AI 看看你的运势！', redraw: '再抽一次', choose: '想听谁来解签？', replay: '用相同的形状重新解签，得分和奖励不变。',
      challenge: '挑战', enter: '观众挑战', join: '开始挑战', input: '视频里的挑战码', invalid: '请检查挑战码。', include: '添加挑战码', kept: '已保留上一次的签文。', info: '设备直接读取挑战码中的球、初始形状和目标分数，图鉴和印章不变。',
      target: n => '目标 ' + n + ' 分', won: '挑战成功！', tie: '平分！', left: n => '还差 ' + n + ' 分！', again: '再次挑战', exit: '退出挑战',
      shorts: '短视频', studio: '制作短视频', language: '视频语言', audio: '视频声音', sounds: ['音乐和音效', '仅音效', '静音'],
      story: 'AI 运势', record: '分数挑战', create: '生成竖屏视频', cover: '保存封面', srt: '保存字幕', title: '标题', desc: '简介', copy: '复制', copied: '已复制。', code: '挑战码', share: '复制挑战链接',
      local: '视频在本机制作，不含你输入的问题和生日。',
      ask: '用这种语言解签', askInfo: 'AI 会根据相同的形状重新解签。自填主题改为综合运，不发送生肖和星座。',
      loading: '加载中…', failed: '加载失败，请重试。', still: '重新打开的记录只能生成封面和挑战码。',
      hook: b => '敲开' + b + '会有什么好运？', first: 'AI 看运势', crack: '10 秒能敲开吗？', reveal: '揭晓运势！', item: '幸运物', end: '同一个球，你的运势呢？', beat: n => '能超过 ' + n + ' 分吗？',
      titleAI: (b,h) => '敲开' + b + '后，AI 居然说… ' + h, titleScore: (b,n) => b + ' 10 秒挑战！能超过 ' + n + ' 分吗？',
      reply: '来挑战同一个球，在评论区分享你的幸运物或得分吧！', fun: 'AI 娱乐运势', tag: '#短视频 #运势游戏'
    },
    'zh-Hant': {
      tone: 'AI 口吻', voices: ['隨機', '球賽主播', '名偵探', '美食主播', '宮廷術士', '深夜電台'],
      intro: '敲開軟軟球，讓 AI 看看你的運勢！', redraw: '再抽一次', choose: '想聽誰來解籤？', replay: '用相同的形狀重新解籤，分數和獎勵不變。',
      challenge: '挑戰', enter: '觀眾挑戰', join: '開始挑戰', input: '影片裡的挑戰碼', invalid: '請檢查挑戰碼。', include: '加入挑戰碼', kept: '已保留上次的籤文。', info: '裝置直接讀取挑戰碼中的球、初始形狀和目標分數，圖鑑和印章不變。',
      target: n => '目標 ' + n + ' 分', won: '挑戰成功！', tie: '平手！', left: n => '還差 ' + n + ' 分！', again: '再挑戰一次', exit: '離開挑戰',
      shorts: '短影音', studio: '製作短影音', language: '影片語言', audio: '影片聲音', sounds: ['音樂和音效', '只有音效', '靜音'],
      story: 'AI 運勢', record: '分數挑戰', create: '製作直式影片', cover: '儲存封面', srt: '儲存字幕', title: '標題', desc: '說明', copy: '複製', copied: '已複製。', code: '挑戰碼', share: '複製挑戰連結',
      local: '影片在這台裝置上製作，不含你輸入的問題和生日。',
      ask: '用這個語言解籤', askInfo: 'AI 會依照相同的形狀重新解籤。自填主題改成綜合運，不傳送生肖和星座。',
      loading: '載入中…', failed: '無法載入，請再試一次。', still: '重新開啟的紀錄只能製作封面和挑戰碼。',
      hook: b => '敲開' + b + '會有什麼好運？', first: 'AI 看運勢', crack: '10 秒能敲開嗎？', reveal: '運勢揭曉！', item: '幸運小物', end: '同一顆球，你的運勢呢？', beat: n => '能超過 ' + n + ' 分嗎？',
      titleAI: (b,h) => '敲開' + b + '後，AI 竟然說… ' + h, titleScore: (b,n) => b + ' 10 秒挑戰！能超過 ' + n + ' 分嗎？',
      reply: '挑戰同一顆球，在留言區分享你的幸運小物或分數吧！', fun: '趣味 AI 運勢', tag: '#短影音 #運勢遊戲'
    }
  };
  function code(d) {
    return ['W1', String(d.no).padStart(2, '0'), d.seed.toString(36).toUpperCase(), d.record.score].join('-');
  }
  function parse(text, total) {
    const m = /^(?:#play=)?W1-(\d{2})-([\da-z]{1,7})-(\d{1,5})$/i.exec(String(text).trim());
    if (!m) return null;
    const no = Number(m[1]), seed = parseInt(m[2], 36), target = Number(m[3]);
    if (no < 1 || no > total || seed > 0x7fffffff || target % 5) return null;
    return { no, seed, target };
  }
  function link(origin, lang, token) {
    if (!origin) return '';
    const url = new URL(origin);
    if (url.protocol !== 'https:' || ['localhost','127.0.0.1','[::1]'].includes(url.hostname)) return '';
    return url.origin + '/' + lang.toLowerCase() + '/#play=' + token;
  }
  function edition(d, id, pack, model, fortune, origin, include = false) {
    const t = strings[id], token = include ? code(d) : '', url = include ? link(origin, id, token) : '';
    const [ball, , words, special, finish] = pack.balls?.[model.id] || model.ko;
    const { score, peel, combo } = d.record, stamp = pack.main.grade[d.grade];
    const ai = !!fortune, head = ai ? fortune.head : stamp;
    const item = ai ? t.item + ' · ' + fortune.item : pack.main.combo(combo);
    const hook = ai ? t.hook(ball) : t.beat(score);
    const call = ai ? t.end : t.beat(score);
    const stats = [pack.play.points + ' ' + score, pack.play.best + ' ' + combo, peel + '%'].join(' · ');
    const title = [...(ai ? t.titleAI(ball, head) : t.titleScore(ball, score))].slice(0, 96).join('');
    const description = [ai ? t.fun + ' · ' + head : ball, ai && fortune.lines.join(pack.split || ''), ai && item, stats, '', t.reply, include && t.code + ' ' + token, url || null, '#Shorts ' + pack.name.tag + ' ' + t.tag].filter(x => typeof x === 'string').join('\n');
    const cues = [[0,1.3,hook],[1.3,3.6,t.crack],[3.6,5.9,ball],[5.9,6.9,stamp]];
    let end = 12.4;
    if (ai) {
      cues.push([6.9,8.9,head]);
      let time = 8.9;
      for (const line of fortune.lines) {
        // 문장이 길수록 조금 더 머문다. 영상과 SRT가 같은 시계를 쓴다.
        const span = Math.max(2.6, Math.min(5.4, [...line].length / (id === 'en' ? 17 : 9)));
        const next = Math.round((time + span) * 100) / 100;
        cues.push([time, next, line]); time = next;
      }
      cues.push([time,time + 2.1,item]); time += 2.1;
      end = time + 3.1;
    } else cues.push([6.9, 10.8, stats + '\n' + item]);
    cues.push([cues.at(-1)[1], end - .45, call + (include ? '\n' + token : '')]);
    return { id, ai, include, itemLabel: t.item, lucky: ai ? fortune.item : '', best: pack.main.combo(combo), ball, words, special, finish, score, peel, combo, stamp, hook, head, end, item, call, stats, title, description, token, url, cues, brand: pack.name.word, lead: ai ? t.first : t.record, points: pack.play.points, bar: pack.clip.bar, back: pack.clip.back, font: pack.css.round, sans: pack.css.sans };
  }
  const time = n => '00:00:' + n.toFixed(3).padStart(6, '0').replace('.', ',');
  function srt(e) {
    return e.cues.map(([start,end,text], i) => (i + 1) + '\n' + time(start) + ' --> ' + time(end) + '\n' + text).join('\n\n') + '\n';
  }
  return { strings, tones, code, parse, edition, srt };
});
