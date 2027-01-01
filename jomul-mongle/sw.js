/* 조물조물 몽글 (jomul-mongle) 서비스 워커 — 캐시 이름 jomul-mongle-v1
   - 이 폴더(jomul-mongle/)의 페이지·코드·아이콘·폰트: 설치 때 미리 받고, 그 뒤엔 네트워크 우선/캐시 우선으로 최신 유지
   - 같은 사이트의 ../mongle-clock/asmr/*.mp3 (실제 CC0 효과음) 와 ../mongle-clock/voice/*.mp3 (구어체 영어 음성): 한 번 받으면 캐시 재사용
   - 다른 폴더(mongle-town-live 등)·외부 요청은 건드리지 않음(캐시 안 함) */
const CACHE = 'jomul-mongle-v1';
const SCOPE = new URL('./', self.location).href;
const SIB = new URL('../mongle-clock/', self.location).href;
const CORE = [
  './', './index.html', './manifest.json',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.ico',
  './main.js', './extra.js', './soft.js', './play.js', './merge.js', './learn.js', './words.js', './snd.js',
  './lib/three.js', './lib/jua.css'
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

  // 1) 이 앱 폴더 안
  if (req.url.startsWith(SCOPE)) {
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
    // 코드·폰트·아이콘: 캐시 먼저 보여주고 뒤에서 새것으로 갱신
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }

  // 2) 같은 사이트의 mongle-clock/asmr·voice: 한 번 받으면 캐시 재사용(없으면 받아서 저장)
  if (req.url.startsWith(SIB) && /\/asmr\/|\/voice\//.test(u.pathname)) {
    e.respondWith(
      caches.match(req.url).then((hit) => hit || fetch(new Request(req.url, { cache: 'reload' })).then((res) => {
        if (res && res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req.url, copy)).catch(() => {}); }
        return res;
      }))
    );
    return;
  }
  // 3) 그 밖(다른 폴더·mongle-town-live 이동 등)은 브라우저 기본 처리
});
