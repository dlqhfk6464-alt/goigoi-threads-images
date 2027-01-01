/* 영어 말랑꾹 시계 (mongle-clock) 서비스 워커 — 캐시 이름 mongle-clock-v2
   - index.html·manifest·아이콘: 네트워크 우선 → 오프라인은 캐시
   - voice/*.mp3·asmr/*: 한 번 받으면 캐시 재사용(필요할 때만 로드)
   - 다른 폴더(mongle-town-live 등)·외부 요청은 건드리지 않음(캐시 안 함) */
const CACHE = 'mongle-clock-v2';
const SCOPE = new URL('./', self.location).href;
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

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
      keys.filter((k) => k.startsWith('mongle-clock-') && k !== CACHE).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  if (!u.pathname.startsWith(new URL(SCOPE).pathname)) return;

  // 페이지 열기: 네트워크 우선(cache reload) → 실패하면 캐시
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'reload' }).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
        }
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')).then((r) => r || caches.match('./')))
    );
    return;
  }

  const isVoice = /\/voice\/|\/asmr\//.test(u.pathname);
  if (isVoice) {
    // 소리 파일: 캐시 먼저 → 없으면 Range 없는 전체 파일로 받아서 저장(Audio의 206 조각 응답은 캐시 불가)
    e.respondWith(
      caches.match(req.url).then((hit) => hit || fetch(new Request(req.url, { cache: 'reload' })).then((res) => {
        if (res && res.ok && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req.url, copy)).catch(() => {});
        }
        return res;
      }))
    );
    return;
  }

  // 그 밖의 같은 폴더 정적 파일(manifest·아이콘): 캐시 먼저, 오래되면 백그라운드 갱신
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
