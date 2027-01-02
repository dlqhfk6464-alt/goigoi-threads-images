/* 우당탕 거실 운동회(sports) 서비스 워커 — 앱 설치(PWA) 조건을 채우는 최소 패스스루 (2027-01-02)
   - sports/ 안의 같은 주소 GET 요청만 다룬다. 밖(상위 몽글몽글타운·Firebase·폰트)은 건드리지 않는다.
   - 네트워크 우선: 인터넷이 되면 늘 새 파일을 받는다. 받은 응답은 오프라인 대비로만 남긴다.
   - 오프라인용으로 남기는 것은 페이지(html)·manifest·아이콘 정도만. 큰 동작인식 파일(pose.json·wasm)과 bgm/*.mp3 는 남기지 않는다(필요할 때 그때그때 받는다).
   - 상위 mongle-town-live/sw.js 와 캐시 이름·범위가 겹치지 않는다. */
const CACHE = 'sports-pwa-v5';
const SCOPE = new URL('./', self.location).href;
const KEEP = /\.html?$|manifest\.json$|icon-\d+\.png$|\/$/i;

self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || !req.url.startsWith(SCOPE)) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok && (req.mode === 'navigate' || KEEP.test(u.pathname))) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || new Response('오프라인이에요. 인터넷을 확인해 주세요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })))
  );
});
