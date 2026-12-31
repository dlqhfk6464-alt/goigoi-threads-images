/* 몽글몽글타운 service worker — 한 번 연 뒤에는 인터넷이 없어도 열리게 */
const CACHE = 'mongle-town-v6';
const CORE = [
  './', 'index.html', 'style.css?v=6', 'app.js?v=6', 'world.js?v=6', 'data.js?v=6', 'manifest.json', 'manifest.json?v=6',
  'logo.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'av_bora.jpg', 'av_robin.jpg', 'sprite_bora.png', 'sprite_robin.png',
  'img_day.jpg', 'img_night.jpg', 'img_dance.jpg', 'img_lookbook.jpg',
  'look1.jpg', 'look2.jpg', 'look3.jpg', 'look4.jpg',
  'look5.jpg', 'look6.jpg', 'look7.jpg', 'look8.jpg',
  'pet_chick.jpg', 'pet_cloud.jpg', 'pet_bunny.jpg', 'pet_puppy.jpg', 'pet_leaf.jpg', 'pet_cat.jpg', 'pet_wolf.jpg', 'pet_fish.jpg', 'pet_phoenix.jpg',
  'veh_plane.jpg', 'veh_mini_scooter.jpg', 'veh_balloon.jpg', 'veh_board.jpg', 'veh_bike.jpg', 'veh_scooter.jpg', 'veh_car.jpg',
  'bgm_calm.mp3', 'bgm_healing.mp3', 'bunny_voice.mp3', 'rpd_beat.mp3'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* HTTP 캐시(GitHub Pages 10분)를 건너뛰고 새 파일을 받아 옛 data.js가 섞이지 않게 */
      return Promise.all(CORE.map(function (u) {
        return fetch(new Request(u, { cache: 'reload' })).then(function (res) {
          if (!res || !res.ok) throw new Error('precache failed: ' + u);
          return c.put(u, res);
        });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;      /* Firebase 실시간 가족방(RTDB) 등 외부 요청은 건드리지 않는다 = 캐시 안 함 */
  if (/firebasedatabase\.app$/.test(u.hostname)) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (r) { return r || caches.match('./'); });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
