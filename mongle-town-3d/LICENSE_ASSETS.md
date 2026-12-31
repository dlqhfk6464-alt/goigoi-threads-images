# 몽글몽글타운 3D (mongle-town-3d) — 에셋 출처·라이선스

최종 갱신: 2026-12-31 (KST) · 대상: `mongle-town-3d/` (GitHub Pages `dlqhfk6464-alt/goigoi-threads-images` main)

## 1. Petalwick Fairy Village — 3D 모델 10개 (상업용 가능 · CC0 1.0)

- **팩 이름**: Petalwick Fairy Village (제작: Carve, getcarve.app)
- **출처**: https://www.getcarve.app/assets/collections/petalwick — ZIP(`petalwick.zip`, 4,095,298 B, 66 GLB + `models.csv` + `README.txt`)을 2026-12-31 내려받아 그중 10개만 선별
- **라이선스**: **CC0 1.0 Universal (Public Domain Dedication)** — https://creativecommons.org/publicdomain/zero/1.0/
  - 원문 README: *"All 66 GLB models are released under CC0 1.0 Universal. Free for commercial use. No credit required. Carve branding is separate. Created with AI-assisted procedural modeling."*
- **상업용 가능 여부**: **가능** (출처 표기 의무 없음 · 개명·수정·재배포 자유. "Carve" 브랜드/로고 자체는 라이선스 대상 아님 → 로고·브랜드는 사용하지 않음)
- **형식**: glTF 2.0 바이너리(.glb), 외부 텍스처 없음(버텍스 컬러 `COLOR_0`만), 확장(extension) 미사용, 미터·Y-up, 29종에 애니메이션 클립 포함
- **우리 앱에서 쓴 것(10개 · 합계 3,868,660 B ≈ 3.69 MiB · 5MB 이하)**:

| 파일 | 내용 | 크기(B) | SHA-256(앞 12자) | 배치(광장 기준 좌표 x,z) | 애니메이션 |
|---|---|---:|---|---|---|
| `petalwick-pinecone-tower.glb` | 솔방울 요정 탑 | 674,088 | `35d2e3eff53e` | (-11.2, -8.6) 분수대 뒤 왼쪽 | `Open`(문)은 정지 |
| `petalwick-teapot-house.glb` | 찻주전자 집 | 532,768 | `8bec9ad3e3fe` | (-14.6, 1.2) 광장 왼쪽 | `Steam`(김이 오름) 반복 재생 |
| `petalwick-acorn-house.glb` | 도토리 집 | 611,204 | `8adf119104eb` | (11.2, -2.4) 광장 오른쪽 | `Open`만 있음(정지) |
| `petalwick-cap-wide.glb` | 버섯 집 지붕 | 192,588 | `d479fb2f9931` | (-7.6, 13.6) 몸통 위 y=2.8 | — |
| `petalwick-stem-door.glb` | 버섯 집 몸통(문) | 172,300 | `056c117ea014` | (-7.6, 13.6) 남서쪽 길가 | `Open`(문)은 정지 |
| `petalwick-petal-windmill.glb` | 꽃잎 풍차 | 369,492 | `066056563852` | (-6.4, -16.6) 북쪽 아치 뒤 | `Turn`(날개 회전) 반복 재생 |
| `petalwick-leaf-watermill.glb` | 물레방아 | 410,296 | `5a760fdfe1d6` | (16.4, 0.6) 광장 동쪽 길가 | `Turn`(물레 회전) 반복 재생 |
| `petalwick-petal-bridge.glb` | 꽃잎 다리 | 257,940 | `c955765b70eb` | (-4.5, 9.5) 남서쪽 길가 | — |
| `petalwick-foxglove.glb` | 키 큰 꽃(디기탈리스) | 344,780 | `8b06c3a727d7` | 5그루 (복제 배치) | — |
| `petalwick-bluebells.glb` | 파란 종꽃 | 303,204 | `f58d140f2c0f` | 6그루 (복제 배치) | — |

- 체크섬은 팩에 함께 들어 있던 `models.csv`의 SHA-256과 일치함을 확인함.
- 원본 ZIP(받은 그대로)은 `work/mongle_3d_orbit/assets/petalwick.zip`에 보관(배포하지 않음).

## 2. GLTFLoader.js — three.js r128 예제 로더 (MIT)

- 파일: `GLTFLoader.js` (96,550 B)
- 출처: https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js (three.js r128 공식 배포본의 `examples/js` 클래식 스크립트판)
- 라이선스: **three.js MIT License** (Copyright © 2010-2021 three.js authors) — 상업용 가능
- 앱이 이미 쓰는 `three.min.js r128`(cdnjs, 실패 시 jsdelivr)과 같은 버전이라 `THREE.GLTFLoader`로 바로 붙음

## 3. 소리 파일 3종 (직접 만든 파일 · 제3자 저작물 아님)

| 파일 | 크기 | 출처 | 쓰임 |
|---|---:|---|---|
| `bgm_healing.mp3` | 722,904 | 2026-12-31 큐큐가 `music`(media-generation)로 생성한 60.17초 오르골·첼레스타 힐링 연주곡 — 기존 `work/mongle_web_deploy/`에서 그대로 복사 | 낮 BGM (`isNight()` 거짓일 때) |
| `bgm_calm.mp3` | 723,531 | 같은 날 생성한 60.22초 별빛·펠트 피아노 잔잔곡 — `work/mongle_web_deploy/`에서 복사 | 밤 BGM (`S.time > .78` 또는 `< .22`) |
| `bunny_voice.mp3` | 119,276 | 구름 토끼 몽글이의 귀여운 AI 인사 음성(14.81초) — `downloads/mongle_bunny_voice_cute.mp3` → v2 미니앱을 거쳐 `work/mongle_web_deploy/`에서 복사 | 첫 인사 대화, 친구에게 첫 말 걸기 |

- 셋 다 이 앱을 위해 생성된 자체 파일이며, 외부 음원·저작물을 포함하지 않는다.
- 원본 앱이 찾던 `bgm.mp3`(404)은 쓰지 않고 위 두 곡으로 대체했다.

## 4. 곁들인 작은 파일

- `kid.json` (11 B, `{"x":null}`) — 원본 앱이 찾던 Supertonic 3 단어 음성 사전(`kid.json`/`kid0.mp3`/`kid1.mp3`)이 이 배포본에는 없어서, "음성 사전 없음"을 알리는 최소 스텁만 두었다. 있으면 콘솔 404가 났고, 값이 `null`이면 원본 코드가 자동으로 기존 Web Speech(TTS) 쪽으로 넘어간다(동작 변화 없음).
- `index.html` — 원본 `work/mongle_inspect/index_src.html`(보라님 소유)에 360도 시점(orbit360) · Petalwick 배치 · BGM · 토끼 목소리 · 공부 목소리 10종만 덧붙인 것. (2026-12-31 4차에서 각진 CC0 휴먼 캐릭터 3명과 `assets/characters/` 4개 파일을 빼냈다 — 캐릭터 관련 코드·에셋 없음.) `mongle-town/`(v6)과 원본은 건드리지 않았다.
- 여전히 남는 404: `talkpal.js`(몽글이랑 수다 모듈). 이 배포본에는 원래부터 없던 파일이며(직전 배포에서도 404), 이번 작업 범위 밖이라 손대지 않았다.

---

## 5. 공부 목소리 10종 — `voices/01_start.mp3` ~ `voices/10_finish.mp3` (보라님 목소리로 만든 반응 음성)

- **출처**: `downloads/mongle_study_voices/`의 10개 MP3를 그대로 복사(같은 폴더 `README_클로드연결.txt`에 파일별 대사·용도가 적혀 있음. 목소리: 보라님 목소리 `--voice self`)
- **상업용 가능 여부**: **가능** — 보라님 본인 목소리로 이 앱을 위해 만든 자체 음성(제3자 음원·저작물 없음)
- **형식**: MP3 24kHz 모노 64kbps · 10개 합계 264,804 B ≈ 33.7초

| 파일 | 크기(B) | SHA-256(앞 12자) | 대사 | 앱에서 언제 |
|---|---:|---|---|---|
| `voices/01_start.mp3` | 30,380 | `88e1db9b2dd2` | “자, 준비됐지? 재밌게 하나만 해보자!” | 몬스터 밥 주기·같은 것 찾기·영어로 말하기·의대반·구운 계란·심술이 수학·구름 타워 퀴즈 시작 |
| `voices/02_ok1.mp3` | 28,652 | `4f4c80a21f3e` | “우와, 정답이야! 진짜 똑똑한데?” | 정답(첫 시도 ok1→ok2→ok3 순환 / 재도전 끝 정답 ok1·ok2) |
| `voices/03_ok2.mp3` | 24,620 | `4c610e99e841` | “딩동댕! 완전 멋져, 최고야!” | 〃 |
| `voices/04_ok3.mp3` | 25,772 | `c314b78c696d` | “오! 한 번에 맞혔어! 코인 쏙 챙겨!” | 〃 |
| `voices/05_streak.mp3` | 30,380 | `99c131e541b5` | “대박, 연속 정답! 오늘 집중력 장난 아닌데?” | 2연속 이상 정답 |
| `voices/06_retry1.mp3` | 27,500 | `27fed7b8f65b` | “아깝다! 괜찮아, 한 번 더 해보자!” | 오답( retry1↔retry2 번갈아) |
| `voices/07_retry2.mp3` | 25,196 | `ce06fd962a6d` | “조금만 더 생각해 볼까? 넌 할 수 있어!” | 〃 |
| `voices/08_listen.mp3` | 22,316 | `9d184b981607` | “귀 쫑긋! 잘 듣고 골라 보자!” | 영어 단어 듣고 뜻 고르는 문제·구름 퀴즈 듣기 문제 |
| `voices/09_coin.mp3` | 27,500 | `8dbdd6c40cd2` | “반짝반짝! 열심히 해서 코인 모았다!” | 코인 보상 화면(`pour`: 5입·10입 보너스 등) |
| `voices/10_finish.mp3` | 34,988 | `ae4fc7ca3b1e` | “오늘 미션 끝! 수고했어, 이제 신나게 놀자!” | 몬스터 밥 주기·같은 것 찾기·영어로 말하기·의대반·심술이 수학 세트 끝, 구름 타워 정복 |

- 앱에서의 처리: 첫 터치로 `AudioContext`가 깨어나면 400ms 인터벌에서 10곡을 미리 `decodeAudioData` → 재생은 `mst`(마스터 gain)로, 재생 중에는 `spE`로 BGM을 0.22로 낮춤(더킹). **음소거·미로드·실패면 0을 돌려주고 기존 `speak()`/효과음이 그대로 이어짐(fallback)**. mp3가 재생된 자리에서는 기존 TTS `speak()`를 건너뛰거나 음성이 끝난 뒤로 미룬다.

## 6. 이번 작업에서 손대지 않은 것

- `mongle-town/`(v6), `README.md`, `go/`, `images/`, 원본 `index_src.html` — 수정하지 않음(배포 후 `mongle-town/` 트리 SHA 불변 확인).
