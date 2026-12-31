# 포춘 왁뿌

**[데모 바로가기](https://fortune-wakppu.quizpang-techkwon.workers.dev/)**

![10초 부수고 보는 2027 운세, 포춘 왁뿌](art/share/ko.jpg)

왁스를 입힌 말랑이 볼을 10초 동안 부수면, 부서진 모양으로 2027년 운세를 봐 주는 게임이에요.

- 2027년 붉은 양의 해, 주인공은 **적양**이에요. 5초 안내가 끝나면 적양이 떨어지고, 적양을 깨면 운세가 나와요.
- 볼 77개가 저마다 다르게 부서지고 소리도 달라요. 부수면 안에서 말랑이가 깨어나요.
- 점괘는 Claude Haiku 5.5가 그때그때 새로 써요. 맞히는 점이 아니라 웃으려고 보는 점이에요.
- 오늘의 운세, 도감, 공유 카드 아홉 가지, 세로 영상까지 있어요.
- 한국어, English, 日本語, 简体中文, 繁體中文으로 나와요.

[English](#english)

![볼 77개가 부서진 모습](docs/balls.jpg)

## 내 게임으로 열기

API 키 하나만 있으면 돼요. 휴대폰으로도 할 수 있어요.

1. **키 만들기:** [Claude Console](https://platform.claude.com/)에서 결제를 등록하고 API 키를 만들어요. [달 한도](https://platform.claude.com/spending/spend-limits)도 꼭 정해 두세요.
2. **단추 누르기:** 아래 단추를 누르고 깃헙과 Cloudflare에 로그인해요.

   [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/techkwon/fortune-wakppu)
3. **키 붙이기:** `ANTHROPIC_API_KEY` 칸에 키를 붙여 넣어요. 나머지는 그대로 두면 돼요.
4. **확인하기:** 다 되면 나오는 주소를 열어, 볼 하나를 부수고 점괘가 나오는지 봐요.

주소는 따로 적지 않아도 돼요. 공유 글, 카드, 영상, 링크 미리보기에 내 게임 주소가 저절로 들어가요.

단추를 누르면 내 깃헙에 이 저장소의 사본이 생겨요. 그 사본을 고치면 게임도 따라 바뀌어요.

> **키는 3번의 칸에만 넣으세요.** 코드, 깃헙, 채팅에는 적지 마세요. 키가 새어 나갔으면 Console에서 바로 지우고 새로 만드세요.

## 드는 돈

- 점괘 한 번에 0.0008달러쯤 들어요(약 1원). 2026년 12월에 진짜로 여러 번 돌려 보고 어림한 값이에요.
- 처음 한도는 하루 500번이라, 다 써도 하루 1달러를 넘지 않게 잡았어요.
- 한도를 넘으면 "오늘 점괘가 다 나갔어요"가 나오고, 부수기와 도감은 그대로 돼요. 한국 시각 자정에 다시 열려요.
- Cloudflare는 무료 요금제로 시작할 수 있어요. 한도와 요금은 [Cloudflare 안내](https://developers.cloudflare.com/workers/platform/pricing/)에서 확인하세요.

## 바꾸거나 멈추기

| 하고 싶은 일 | 하는 곳 |
|---|---|
| 하루 점괘 수 바꾸기 | 내 저장소의 `wrangler.jsonc`에서 `DAY_MAX` |
| 점괘만 멈추기 | 같은 파일의 `OPEN`을 `"0"`으로. 급하면 Cloudflare에서 이 Worker의 설정에 있는 변수 `OPEN`을 0으로(다음에 고쳐 올리면 파일의 값으로 돌아가요) |
| 키 바꾸기 | Cloudflare에서 이 Worker의 설정에 있는 비밀 값 `ANTHROPIC_API_KEY` |
| 검색에 나오는 제목과 소개 글 바꾸기 | `server/say.js`와 `web/lang/`의 `name.page` |
| 아이콘 바꾸기 | `art/`의 `favicon.ico`, `icon.svg`, `apple-touch-icon.png`, `icon-*.png` |

점괘 자리에 **"점집이 잠깐 쉬어요"** 만 나오면 셋 중 하나예요. 손님에게는 까닭이 보이지 않아요.

1. 키가 비었거나 틀렸어요. 키를 다시 붙여 보세요.
2. Console에서 정한 달 한도를 다 썼거나 결제가 안 돼 있어요.
3. `OPEN`이 0이에요.

## 검색에 나오게 하기

언어마다 주소(`/ko/` `/en/` `/ja/` `/zh-hans/` `/zh-hant/`)와 소개 쪽(`/ko/guide/`)이 있고, 사이트 지도(`/sitemap.xml`)와 `robots.txt`도 저절로 나와요. 검색 회사에 알리는 일만 직접 하면 돼요.

1. [구글 서치 콘솔](https://search.google.com/search-console)이나 [네이버 서치어드바이저](https://searchadvisor.naver.com/)에 내 게임 주소를 넣고, 'HTML 파일'로 확인하기를 골라요.
2. 받은 파일의 이름만 `wrangler.jsonc`의 `GOOGLE_FILE`이나 `NAVER_FILE`에 적어요. 'HTML 태그'를 골랐으면 `content` 안의 글자를 `GOOGLE_CODE`나 `NAVER_CODE`에 적어요. 둘 다 비밀이 아니에요.
3. 확인되면 사이트맵 칸에 `sitemap.xml`을 넣어요.

## 개인정보

- **기기에만 남는 것:** 도감, 별, 도장, 오늘의 점괘. 생년월일은 기기에서 띠와 별자리로 바꾼 뒤 바로 버려요.
- **Claude에게 가는 것:** 고른 운세, 부서진 모양의 숫자, 지난 점괘 제목, 띠와 별자리(넣었을 때만), 직접 적은 글(적었을 때만).
- **서버에 하루만 있는 것:** 횟수를 세려고 기기 번호와 인터넷 주소를 알아볼 수 없게 바꾼 값. 다음 날 지워요. 적은 글과 점괘는 저장하지 않아요.
- 전화번호나 메일처럼 보이는 글은 보내기 전에 막아요. 힘든 마음이 보이는 글에는 점괘 대신 도움받을 곳을 보여 줘요.

## 학교에서 쓸 때

- 학생에게 이름, 학교, 학번, 전화번호를 적지 않게 알려 주세요. 안내는 글을 적는 칸 바로 아래와 도감 맨 아래 '이 게임은요'에도 있어요.
- 한 반이 같은 와이파이로 함께 해도 1분에 40번까지 돼요.
- 14세 미만이 쓰는 곳이라면 보호자 동의가 필요한지 먼저 확인하세요. [Anthropic의 미성년자 관련 안내(영어)](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors)도 함께 봐 주세요.
- API 키는 선생님만 가지고 있어야 해요. 학생에게 나눠 주지 마세요.

## 점괘가 안 되는 곳

Claude API를 쓸 수 없는 나라와 지역(중국 본토, 홍콩, 마카오 등)에서는 부수기와 도감만 돼요. 목록은 `server/regions.js`에 있어요.

## 내 컴퓨터에서 돌리기

Node.js 22 이상이 필요해요.

```sh
npm install
cp .dev.vars.example .dev.vars   # 이 파일에만 키를 적어요
npm run dev
```

키 없이 서버를 시험하려면 `npm test`를 돌려요. 가짜 Claude로 확인하니 돈이 들지 않아요. 코드가 어떻게 되어 있는지, 볼을 더하는 법은 [docs/code.md](docs/code.md)에 있어요.

## 사용 조건

- 코드, 볼 그림, 음악: [MIT](LICENSE). 누구나 쓰고, 고치고, 나눌 수 있어요.
- 글꼴과 라이브러리는 저마다 조건이 따로 있어요. [CREDITS.md](CREDITS.md)에 적어 두었어요.
- 이 게임은 Claude와 함께 만들었어요. Anthropic이나 Cloudflare가 만들거나 보증한 게임이 아니에요.

![공유 카드](docs/cards.jpg)

## English

**Fortune Wakppu** is a tiny 3D web game. Smash a wax-coated squishy for 10 seconds, and Claude Haiku 5.5 writes a playful 2027 fortune from the shape you broke. There are 77 squishies to collect. It is just for fun and does not predict anything.

**Run your own** (you only need an Anthropic API key):

1. Create a key in the [Claude Console](https://platform.claude.com/) and set a [monthly spend limit](https://platform.claude.com/spending/spend-limits).
2. Press the **Deploy to Cloudflare** button above.
3. Paste the key into `ANTHROPIC_API_KEY` and leave everything else as it is.
4. Open the address you get and smash one squishy to check that a fortune appears.

Never put the key in code or in the repository. The default cap is 500 fortunes a day (`DAY_MAX` in `wrangler.jsonc`), and setting `OPEN` to `"0"` pauses fortunes only. If the game says the fortune shop is taking a break, check the key, your Console balance and spend limit, and `OPEN`.

Code, art and music are under the [MIT license](LICENSE). Fonts and libraries keep their own licenses, listed in [CREDITS.md](CREDITS.md).
