/* 조물조물 몽글 v12 (jomul-mongle) 서비스 워커 — 캐시 이름 jomul-mongle-v12
   - 새 판은 index.html 파일 하나(약 1.9MB) 안에 그림·글꼴·3D·소리(wax.mp3)·낱말 목소리(words.mp3)가 모두 들어 있음
   - 그래서 캐시하는 것은 이 앱 폴더의 페이지와 PWA 파일(index.html, manifest.json, 아이콘 5종)뿐
   - v4: 상·하단 시스템 바 안전 여백(갤럭시 상태바·3버튼 내비게이션) + 콤보 팝업 제거(빠사삭! ASMR만)
     + '🏰 몽글몽글타운 가기' 글씨 버튼(시계·달력 바 아래) — 외부 /tts 요청은 캐시하지 않음(음성은 메모리 Blob 캐시)
   - v5: '섞기' 5종(무지개·딸기 바나나·바다·민트초코·밤하늘 섞기) 연출 순화 — 자잘한 오각형 파편 → 적은 수의 둥근 젤리 구슬,
     어지러운 소용돌이 → 완만한 파스텔 구름/동그란 젤리 돔 (그 밖의 기능·소리·레이아웃은 v4 그대로)
   - v6: '섞기' 5종(무지개·딸기 바나나·바다·민트초코·밤하늘 섞기) 목록에서 완전 삭제(환공포 제거), 왁뿌 11종·젤리·키캡·뽁뽁이·합치기·낱말·글자와 v4 사항은 그대로
   - v7: 왁스 깨짐 효과음을 보라님이 고른 두꺼운 다크초콜릿 "딱! 우지직"(CC0, 02_thick-dark-chocolate_twist-crumble)으로 교체
     — wax.mp3 팩(big 5·small 8·crumb 8·open 2 + 기존 젤리 squ 5, 총 11.9초)만 새로 구움. 그 밖의 기능·소리는 v6 그대로
   - v8: v1(47bfbd3)에 있던 왁뿌볼 질문·답 보물 카드 142장 + 3박자 파닉스를 되살림 — 하단 탭에 '질문·답'(❓)·'파닉스'(🔤) 두 칸 추가(탭 9칸 한 줄),
     왁뿌를 다 깨면 그 자리에서 질문·답 보물 카드가 한 장 뜨고(🥚 새 왁뿌), 파닉스는 Letter→Sound→Word 3박자(0.32초/0.30초 리듬 간격) 뒤 소리가 끝나야 '다음'이 열림.
     소리는 Worker /tts(coral)을 메모리에 받아 앞뒤 무음을 잘라 재생(다시 듣기는 캐시 재사용) — 외부 /tts 요청은 서비스워커가 캐시하지 않음. 섞기 5종 삭제·딱! 우지직 wax.mp3·그 밖의 기능은 v7 그대로
   - v9: 키캡 탭에 '⌨️ 영단어 타자' 토글(실제 QWERTY 미니 키캡·기초 영단어 50개·다음 키만 반짝·완성 시 원어민 /tts 단어+뜻),
     뽁뽁이 탭에 '↔️ 왼쪽·오른쪽' / '🔢 홀수·짝수' 모드 칩(자유 뽁뽁이는 그대로), 젤리 탭에 영어 형용사 45개 말풍선('영어 · 한글 뜻' 세트 + /tts 캐시),
     파닉스 탭에 '✨ 발음 마법' 칩(자음 vs 모음 5총사·매직 e·a vs an·y 1초 규칙·미니 퀴즈) 추가 — v8 기능·소리·레이아웃은 그대로
   - v9.1: 왼쪽 위 '조물조물' 제목·'N번 조물조물' 카운터 글씨를 CSS(visibility)로 숨김(DOM·좌표 유지),
     'y 1초 규칙'→'y 소리 마법', '톡톡 퀴즈'→'소리 맞히기', '정답!'→'딩동! 찾았어!', '최고 점수예요!'→'최고예요!',
     '시험을 ○○○'→'운동회를 ○○○', '선생님이 수학을 ○○○○'→'아빠가 수영을 ○○○○' 등 교과서 냄새 나는 말을 놀이 말로 다듬음 — 기능·동작·레이아웃은 v9 그대로
   - v9.2: 아이폰 사파리 자동 소리 잠금 해제 핫픽스 — navigator.audioSession.type='playback', 모든 AudioContext 첫 터치(touchstart/pointerdown/click)
     동기 resume()+1샘플 무음 버퍼 재생, 공용 <audio> 무음 WAV 언락, words.mp3/TTS 재생 함수 state!=='running'이면 resume() 보강.
     뽁뽁이 모드 칩(#bmBar)·키캡 칩(#ktBar)을 pointer-events:auto·가운데 정렬(z-index 8)로 바꿔 iOS 터치 가로채기 방지, 홀수·짝수 판 z-index 8.
     기능·소리·레이아웃은 v9.1 그대로
   - v9.3: 뽁뽁이 왼쪽·오른쪽 / 홀수·짝수에서 버블이 터질 때 나던 '삐빅' 전자음(sPop: 480Hz·760Hz triangle/sine)을
     자유 뽁뽁이의 진짜 '톡! 뽁!' 소리(하이패스 노이즈 버스트 1.5k→3.2kHz 30ms + 420→120Hz 피치 드롭 50ms)로 교체.
     + #bmBar/#ktBar를 #town 바로 아래 전체폭·가운데·z-index 20으로 재배치(iOS WebKit 폭 0 붕괴 수정),
       자유 뽁뽁이 3D 판 무대를 칩 바 아래로 내려 겹침 제거, 새 아이콘 세트(?v=2 캐시버스터). 기능·소리 잠금 해제(v9.2)·레이아웃 뼈대는 v9.2 그대로
   - v10: 맨 위 영어 시계·요일·날짜·날씨 바(큐큐=self 목소리 정적 MP3 assets/voice/*.mp3 + 질문→답 문장), 젤리 영어 형용사 45개
     정적 MP3(assets/jelly/*.mp3) 백그라운드 프리로드로 즉시 재생, 키캡 영단어 타자 진짜 타건음(assets/keycap/keycap_1~3.mp3),
     파닉스 3박자 빠른 템포(220/200ms · playbackRate 1.1~1.12 · self 클립), 합치기 소리(merge/tap/pop/win) 복구, 오리 젤리 삭제.
     정적 오디오(assets/)는 캐시 우선(cache-first) · 정상 200 응답만 저장 · 외부(Open-Meteo 날씨·/tts)는 캐시하지 않음
   - v11: 왁뿌 깨짐 연출에서 자잘한 껍질 조각(속왁뿌 130칩·겉왁뿌 140칩)을 모두 없애고 큼직하고 매끄러운 파스텔 5조각이 '톡!' 바깥으로 벌어지며 0.35초 안에 사라지게 변경
     · 시계·요일·날짜·날씨는 질문(q_time·q_day·q_date·q_wx) 먼저 → 0.18초 쉼 → 답(wx_*.mp3 포함) 순서로 재생,
       화면에 Q./A. 한글·영어 말풍선 표시 · '몽글몽글타운 가기' 아래로 3D 무대를 내려 왁뿌 겹침 0
     · 파닉스 3번째 단어 클립 26개를 더 또렷한 목소리로 새로 뽑고, Sound 칸에 한글 소리 가이드(크!)·C 1줄 힌트·3칸 글씨 한 단계 확대
   - v12: 왁뿌 깨짐 효과음(wax.mp3)을 보라님이 고른 '무거운 A'(heavy_A_thick_wax_02 — 다크초콜릿 02 클립을 0.68배로 묵직하게 늘려
     두껍고 무거운 우지직!으로 다듬은 1.544초) 구간으로 새로 구움 — big 5·small 8·crumb 8·open 2 + 기존 젤리 squ 5(15.5초). 그 밖의 기능·소리는 v11 그대로 */
const CACHE = 'jomul-mongle-v12';
const SCOPE = new URL('./', self.location).href;
const ASSET_PREFIX = SCOPE + 'assets/';
const CORE = [
  './', './index.html', './manifest.json', './manifest.json?v=2',
  './icon-192.png?v=2', './icon-512.png?v=2', './icon-maskable-512.png?v=2', './apple-touch-icon.png?v=2', './favicon.ico?v=2',
  './assets/voice/q_time.mp3', './assets/voice/q_day.mp3', './assets/voice/q_date.mp3', './assets/voice/q_wx.mp3'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => Promise.all(CORE.map((u) =>
      fetch(new Request(u, { cache: 'reload' })).then((res) => {
        if (res && res.ok) return c.put(u, res);
      }).catch(() => {})
    ))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k.startsWith('jomul-mongle-') && k !== CACHE).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;

  // 이 앱 폴더 안만 처리. 그 밖(다른 폴더·외부)은 브라우저 기본 처리
  if (!req.url.startsWith(SCOPE)) return;

  // 페이지 열기: 네트워크 우선(reload) → 실패하면 캐시
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'reload' }).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); }
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')).then((r) => r || caches.match('./')))
    );
    return;
  }

  // v10: 정적 오디오(assets/voice·assets/jelly·assets/keycap) — 캐시 있으면 그대로(즉시), 없으면 받아서 정상 200만 저장
  if (req.url.startsWith(ASSET_PREFIX)) {
    e.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return res;
        });
      })
    );
    return;
  }

  // manifest·아이콘: 캐시 먼저 보여주고 뒤에서 새것으로 갱신
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
