# 포춘 왁뿌

**[데모 바로가기](https://fortune-wakppu.quizpang-techkwon.workers.dev/)**

![10초 부수고 보는 2027 운세, 포춘 왁뿌](art/share/ko.jpg)

왁스를 입힌 말랑이 볼을 10초 동안 부수면, 부서진 모양으로 2027년 운세를 봐 주는 게임이에요.

- 2027년 붉은 양의 해, 주인공은 **적양**이에요. 5초 안내가 끝나면 적양이 떨어지고, 적양을 깨면 운세가 나와요.
- 볼 77개가 저마다 다르게 부서지고 소리도 달라요. 부수면 안에서 말랑이가 깨어나요.
- 점괘는 Claude Haiku 5.5가 그때그때 새로 써요. 맞히는 점이 아니라 웃으려고 보는 점이에요.
- 명탐정이나 결승전 해설자처럼 AI가 운세를 들려줄 말투를 고를 수 있어요.
- 오늘의 운세, 도감, 기록 카드, 운세 카드 아홉 가지, 다국어 쇼츠를 만들 수 있어요.
- 한국어, English, 日本語, 简体中文, 繁體中文으로 나와요.

[English](#english)

![볼 77개가 부서진 모습](docs/balls.jpg)

## 휴대폰으로 한 판 하기

1. 좌우 화살표로 볼을 고르고, 보고 싶은 운세와 **AI 말투**를 골라요. 처음에는 2027년의 주인공 적양과 총운이 선택돼 있어요. 깜빡이는 **튜토리얼**을 누르면 점괘 요청 없이 연습할 수 있고, 적양을 깨면 이 단추는 사라져요.
2. 볼을 누르거나 **10초 부수기**를 눌러요. 반짝이는 약점을 노리고 필살기가 차면 아래 단추를 누르세요. 다른 앱에 다녀왔을 때는 **이어 하기**를 누르면 돼요.
3. 벗긴 왁스 1%마다 10점, 최고 콤보 1회마다 5점을 받아요. 72%를 벗기고 최고 콤보가 20이면 820점이에요.
4. 제목과 짧은 점괘를 읽고 나면 휴대폰에서도 뒷이야기와 총평이 자동으로 펼쳐져요. **접기**로 짧게 보거나 **모두 펼치기**로 다시 읽을 수 있어요. **다시 뽑기**에서 말투를 바꾸면 같은 모양으로 새 점괘를 받아요. 오늘의 볼도 다시 뽑을 수 있어요. 이미 얻은 점수와 보상은 그대로이고 도장은 하루 하나예요.
5. **공유**에서 기록 카드와 운세 카드를 고를 수 있어요. 점괘가 쉬는 중에도 기록 카드는 만들 수 있어요.

도감에 저장 경고가 보이면 이 창을 닫을 때 새 기록이 사라질 수 있어요. 간직하고 싶은 기록 카드는 먼저 이미지로 저장하세요.

## 쇼츠 만들기

1. 결과에서 **쇼츠**를 눌러요. AI 점괘가 있으면 점괘 영상부터 열려요. 첫 장면은 실제로 왁스가 가장 많이 깨진 순간이에요. 점괘 제목, 이야기, 행운템이 이어져요.
2. 영상 언어를 골라요. 한국어, 영어, 일본어, 중국어 간체와 번체를 지원해요. 다른 언어의 점괘는 **이 언어로 AI 점괘 뽑기**를 눌러야 새로 요청해요. 같은 모양에 대한 새로운 이야기라 언어마다 내용이 달라질 수 있어요. 같은 편집 화면에서 이미 받은 언어로 돌아오면 다시 호출하지 않아요.
3. 720p나 1080p, 음악과 효과음·효과음만·무음 중 원하는 조합을 고르세요. 편집 화면의 소리 선택은 플레이 중 음소거와 별개예요. 영상이 완성될 때까지 창을 열어 두세요. 브라우저에 따라 MP4 또는 WebM으로 저장돼요.
4. 세로 표지와 자막 파일(SRT)을 저장하고 제목·설명을 복사할 수 있어요. 자막은 영상에 표시되는 문구와 같은 시간표를 써요. 업로드할 때는 직접 내용을 확인하세요.

AI 점괘가 쉬는 동안에는 실제 점수와 최고 콤보를 보여 주는 기록 영상을 만들 수 있어요. 새로고침 후 다시 연 오늘의 점괘에는 원본 플레이 장면이 없어 표지와 게시 문구만 만들 수 있어요.

### 선택 기능인 시청자 도전

**도전 코드 넣기**는 기본으로 꺼져 있어요. 선택하면 볼 번호와 처음 껍질을 만드는 숫자, 목표 점수만 영상과 설명에 들어가요. 시청자는 첫 화면의 **도전**에서 코드를 입력해 같은 볼에 도전할 수 있어요. 공개 HTTPS 주소에서는 도전 링크도 복사할 수 있어요.

코드는 브라우저가 직접 해석해요. 계정이나 점수 서버가 없고, 게임은 순위나 기록의 진위를 인증하지 않아요. 커스텀 모드는 도감과 도장을 바꾸지 않아요. 평소처럼 AI 점괘를 요청하면 점괘에 필요한 정보만 전송돼요.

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

## AI 이용량과 비용

게임에는 하루 점괘 수 상한이 없어요. 점괘를 다시 뽑거나 다른 언어로 새로 요청하면 AI 이용량에 포함돼요. 실제 이용료는 호출량에 따라 달라지므로 운영자는 [Claude Console의 지출 설정](https://platform.claude.com/spending/spend-limits)을 확인하세요.

짧은 시간에 비정상적으로 몰린 요청에만 잠시 대기를 안내해요. 앱이 사용하는 서버 데이터베이스는 없어요. [Cloudflare의 호출 제한](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)은 접속 위치별로 계산되며 비용 상한을 보장하지 않아요.

## 바꾸거나 멈추기

| 하고 싶은 일 | 하는 곳 |
|---|---|
| 짧은 시간에 몰리는 호출 조정 | `wrangler.jsonc`의 `ratelimits`. 기본값은 10초 동안 한 화면 5회, 같은 인터넷 100회 |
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
- 게임 서버는 질문·점괘·영상·순위를 DB에 저장하지 않아요. Cloudflare에서 짧은 시간의 과다 호출을 확인하려고 10초 구간마다 바뀌는 값을 사용해요. 화면을 새로 열면 임시 번호도 달라져요. Claude에 보낸 정보에는 Anthropic의 처리 정책이 적용돼요.
- 영상과 표지는 브라우저에서 만들어요. 영상 언어를 바꿔 점괘를 새로 뽑을 때는 직접 쓴 주제 대신 총운을 사용하며 띠·별자리와 이전 점괘 제목은 보내지 않아요.
- 전화번호나 메일처럼 보이는 글은 보내기 전에 막아요. 힘든 마음이 보이는 글에는 점괘 대신 도움받을 곳을 보여 줘요.

## 학교에서 쓸 때

- 학생에게 이름, 학교, 학번, 전화번호를 적지 않게 알려 주세요. 안내는 글을 적는 칸 바로 아래와 도감 맨 아래 '이 게임은요'에도 있어요.
- 같은 와이파이의 여러 학생이 함께 플레이할 수 있어요. 짧은 시간에 많은 요청이 몰리면 잠시 뒤 다시 시도하세요.
- 14세 미만이 쓰는 곳이라면 보호자 동의가 필요한지 먼저 확인하세요. [Anthropic의 미성년자 관련 안내(영어)](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors)도 함께 봐 주세요.
- API 키는 선생님만 가지고 있어야 해요. 학생에게 나눠 주지 마세요.

## 점괘가 안 되는 곳

Claude API를 쓸 수 없는 나라와 지역(중국 본토, 홍콩, 마카오 등)에서는 부수기와 도감, 기록 카드 공유를 할 수 있어요. 목록은 `server/regions.js`에 있어요.

## 내 컴퓨터에서 돌리기

Node.js 22 이상이 필요해요.

```sh
npm ci
npm run dev
```

키 없이도 플레이와 기록 카드 저장을 확인할 수 있어요. 이때 AI 점괘 자리에는 휴식 안내가 나와요. `npm test`는 점수·저장·다국어·도전 코드·과다 요청과 모의 점괘 응답을 검사해요. 실제 Claude를 호출하지 않아요. 코드가 어떻게 되어 있는지, 볼을 더하는 법은 [docs/code.md](docs/code.md)에 있어요.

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

Never put the key in code or in the repository. The game has no daily quota. Short bursts of abnormal traffic are throttled. Setting `OPEN` to `"0"` pauses AI readings only. Scores, collections, Shorts and challenge codes stay on the device. New AI readings use the configured API. If the game says the fortune shop is taking a break, check the key, your Console balance and spend limit, and `OPEN`.

Code, art and music are under the [MIT license](LICENSE). Fonts and libraries keep their own licenses, listed in [CREDITS.md](CREDITS.md).
