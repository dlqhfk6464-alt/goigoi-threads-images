/* 몽글몽글타운 3D (mongle-town-live) 서비스 워커
   - index.html·manifest·아이콘: 네트워크 우선(새 버전을 바로 받음) → 오프라인은 캐시
   - assets/(음성·소리·talkpal.js): 한 번 받으면 캐시 재사용 → 없으면 받아서 저장
   - 다른 폴더(mongle-town, mongle-town-3d ...)와 외부 요청(Firebase 실시간 가족방 RTDB·폰트·CDN)은 건드리지 않음 = 캐시 안 함 */
const CACHE = 'mongle-town-live-v8-5';
const SCOPE = new URL('./', self.location).href;
const CORE = ['./', './index.html', './manifest.json?v=4', './favicon.ico?v=4', './icon-192.png?v=4', './icon-512.png?v=4', './icon-maskable-512.png?v=4', './apple-touch-icon.png?v=4',
  './assets/history/dangun.svg', './assets/history/gwanggaeto.svg', './assets/history/eulji.svg', './assets/history/seondeok.svg', './assets/history/jangbogo.svg', './assets/history/wanggeon.svg', './assets/history/taejo.svg', './assets/history/sejong.svg', './assets/history/jangyeong.svg', './assets/history/leeshinsun.svg', './assets/history/heojun.svg', './assets/history/saimdang.svg', './assets/history/jeongyak.svg', './assets/history/kimjeongho.svg', './assets/history/anjunggn.svg', './assets/history/anchangho.svg', './assets/history/yugwansun.svg',
  './assets/buddies/harin.png', './assets/buddies/yuna.png', './assets/buddies/doyun.png', './assets/buddies/ujin.png',
  './assets/buddies/emma.png', './assets/buddies/maya.png', './assets/buddies/leo.png', './assets/buddies/noah.png'];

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
      keys.filter((k) => k.startsWith('mongle-town-live-') && k !== CACHE).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;      /* Firebase 실시간 가족방(RTDB) 등 외부 요청은 건드리지 않는다 = 캐시 안 함 */
  if (/firebasedatabase\.app$/.test(u.hostname)) return;
  if (!u.pathname.startsWith(new URL(SCOPE).pathname)) return;

  // 페이지 열기: 네트워크 우선(cache: 'reload') → 실패하면 캐시
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'reload' }).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html') || caches.match('./')))
    );
    return;
  }

  // 큰 음성/소리/스크립트 에셋: 캐시 우선
  if (u.pathname.startsWith(new URL('./assets/', SCOPE).pathname)) {
    if (req.headers.has('range')) return;
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }))
    );
    return;
  }

  // 그 밖의 같은 폴더 파일: 네트워크 우선(ETag 재검증) → 캐시
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
