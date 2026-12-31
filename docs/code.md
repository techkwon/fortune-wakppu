# 코드 안내

## 어떻게 움직이나요

1. `web/`의 화면이 볼을 부수고, 10초가 끝나면 부서진 모양을 숫자로 읽어요(`core.js`의 `readShape()`).
2. 화면은 그 숫자만 `/api/fortune`으로 보내요. 물음 글은 보내지 않아요.
3. `server/worker.js`가 숫자를 살피고, 오늘 몫을 세고, `server/question.js`가 물음 글을 지어 Claude에게 물어요.
4. 오는 글은 그대로 화면으로 흘러가요. 앞부분(제목, 세 줄, 행운템)이 먼저 나오고 긴 풀이가 이어져요.

`npm run build`(= `build.mjs`)는 `web/`과 `art/`를 `dist/public`으로 옮기고(화면 코드는 `game.js` 하나로 묶어요), 물음 글에 쓰는 파일만 묶어 `dist/brain.js`를 만들어요. `web/`은 고치지 않아요.

## 파일

| 파일 | 하는 일 |
|---|---|
| `web/index.html`, `style.css`, `main.js` | 화면과 흐름 |
| `web/core.js` | 금, 조각, 말랑이 계산과 모양 읽기 |
| `web/view.js`, `fx.js`, `deco.js` | 3D 그리기, 튀는 것들, 배경 무늬 |
| `web/balls.js`와 볼 묶음(`fruits`, `animals`, `things`, `goods1·2`, `feast1·2`, `lucky1·2`) | 볼 77개 가운데 76개 |
| `web/star.js` | 2027년의 주인공 적양 |
| `web/break.js` | 볼마다 부서지는 방식과 조각 모양 |
| `web/fight.js` | 체력 바, 콤보, 약점, 필살기 |
| `web/reading.js`, `proof.js`, `omen.js`, `charm.js` | 왁뿌 풀이법, 근거 짚기, 기다리는 애니메이션, 그림 부적 |
| `web/fortune.js` | 물음 글, 답 살피기, 서버 부르기 |
| `web/birth.js` | 생년월일을 기기 안에서 띠와 별자리로 바꾸기 |
| `web/daily.js`, `save.js`, `guide.js` | 오늘의 운세, 모은 볼, 5초 안내 |
| `web/card.js`, `film.js`, `clip.js`, `share.js` | 공유 카드, 다시 찍기, 세로 영상, 공유 화면 |
| `web/sound.js`, `music.js`, `bgm/` | 효과음과 배경음악 |
| `web/words.js`, `lang/` | 언어 고르기와 언어마다의 글 |
| `server/worker.js` | Cloudflare에서 도는 서버. 하루 횟수는 Durable Object `Meter`가 세요 |
| `server/question.js` | 받은 숫자를 살피고 물음 글로 바꾸기 |
| `server/pages.js`, `say.js` | 언어마다의 주소, 제목과 소개 글, 소개 쪽, 사이트 지도, 앱 정보 |
| `server/regions.js` | 점괘를 불러도 되는 나라 |
| `server/head.mjs` | 보안 머리글 |
| `web/guide.css` | 소개 쪽과 없는 주소 화면의 모양 |
| `art/` | 링크 미리보기 그림, 파비콘과 앱 아이콘 |
| `build.mjs`, `pack.mjs` | 올릴 파일 만들기 |
| `test/` | 가짜 Claude로 서버 시험하기(`npm test`) |
| `tools/` | 볼 그림, 음악, 번체 바꾸기, 단단함과 모양 비율 재기 |

## 처음 온 손님이 가는 길

1. 황금 복돼지가 5초 안에 두드리고 누르는 법을 보여 줘요(`guide.js`). 건너뛸 수 있어요.
2. 바로 적양이 떨어져요(`main.js`의 `meet()`). 보고 싶은 운세를 고르고 적양을 부숴요.
3. 적양과의 첫 판은 조금 무르고, 덜 부쉈어도 마지막 한 방에 얼굴 쪽부터 절반 넘게 벗겨져요. 그래서 누구나 '적양 클리어!'를 보고 점괘로 가요. 점괘는 그 뒤의 모양을 읽어요.
4. 적양을 한 번 깨면 다음부터는 다른 볼과 똑같은 판이에요. 예전부터 하던 손님도 새 판을 처음 열 때 한 번 적양을 만나요.

기기에 남는 표시는 `wakppu-lead` 하나예요. `1`은 만났음, `2`는 깼음이에요. 내년에 주인공을 바꾸려면 `star.js`의 볼과 언어 파일의 `guide`(`lead`, `next`, `clear`, `badge`)를 바꿔요.

## 점괘 규칙

- 겁주는 말, 병과 약, 투자와 큰돈, 고백이나 퇴사 같은 큰 결정을 부추기는 말은 쓰지 않게 하고, 온 글도 다시 살펴요. 어기면 말투를 바꿔 한 번만 더 물어요. 그것도 하루 횟수에 들어가요.
- 풀이법(모양마다의 뜻)은 이 게임이 재미로 정한 약속이에요. 전통이나 과학이 아니에요. 모양이 귀한 정도는 컴퓨터로 1,540판을 돌려 센 것이고 사람들의 통계가 아니에요.
- 점괘를 못 받으면 미리 써 둔 글을 점괘처럼 보여 주지 않고 '점괘 다시 뽑기'를 보여 줘요.

## 서버가 돌려주는 까닭

화면은 까닭에 맞는 안내를 보여 줘요. 글은 언어 파일의 `sorry`에 있어요.

| 값 | 뜻 |
|---|---|
| `closed` | 키가 없거나 틀림, 달 한도를 다 씀, `OPEN`이 0 |
| `day_full` | 모두의 하루 몫을 다 씀 |
| `too_many` | 한 기기나 한 인터넷의 하루 몫을 다 씀 |
| `rate_limited` | 잠깐 몰림 |
| `region` | 점괘를 부를 수 없는 지역 |
| `care`, `topic` | 직접 적은 글에 힘든 마음이 보임, 볼 수 없는 주제 |

주인은 Cloudflare의 실시간 로그에서 `claude 401`(키가 틀림), `claude 400`(달 한도 등), `claude 429`(몰림)를 볼 수 있어요. 손님이 적은 글은 로그에 남기지 않아요.

## 볼 더하기

1. 가장 비슷한 볼을 베껴 고치면 쉬워요. 볼 하나에 겉모양(`radius`), 조각 수(`cells`), 금이 가는 방식(`crack`), 무늬(`paint`, `flesh`), 소리(`voice`), 필살기(`special`)가 들어 있어요.
2. `balls.js`의 `ORDER`와 `TOUGH`(단단함), `break.js`의 `PICK`(부서지는 방식)에 이름을 더해요. 단단함은 `node tools/power.js 볼이름`으로 재요.
3. 언어 파일마다 이름을 더해요. `zh-Hant.js`는 직접 고치지 않고, `zh-Hans.js`를 고친 뒤 `node tools/hant.js`로 만들어요.
4. 작은 그림을 `web/thumbs/볼이름.webp`로 넣어요. `tools/thumbs.js`가 게임과 같은 코드로 그려 줘요.

## 언어 더하기

`web/lang/en.js`를 베껴 옮기고, `web/words.js`의 언어 목록에 더해요. 점괘는 번역하지 않고 그 언어로 새로 써요. 물음과 길이, 걸러 낼 말은 언어 파일의 `ask`에 있어요. 지금의 영어, 일본어, 중국어 글은 아직 그 나라 사람이 읽어 보지 않았어요. 어색한 곳을 알려 주시면 고칠게요.
