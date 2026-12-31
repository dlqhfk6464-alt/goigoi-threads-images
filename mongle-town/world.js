/* 몽글몽글타운 v2 — world.js
   걸어 다니는 넓은 2.5D 동화 마을 (Canvas 2200×1500).
   홈(#scr-home)에서 풀스크린 마을을 그리고, 조이스틱·바닥 톡·WASD·점프·단어 풍선·미니맵·공부 알림 팝업을 담당한다.
   앱 본체(app.js)와는 window.MT2 / window.MT2World 로만 느슨하게 연결된다. */
(function(){
'use strict';

if(typeof document === 'undefined') return;
var cv = document.getElementById('worldCanvas');
var wrap = document.getElementById('worldWrap');
if(!cv || !wrap){
  window.MT2World = { enter: function(){}, leave: function(){}, refresh: function(){}, studyDone: function(){} };
  return;
}
var mini = document.getElementById('worldMini');
var miniCtx = mini ? mini.getContext('2d') : null;
var joyEl = document.getElementById('worldJoy');
var joyKnob = document.getElementById('worldJoyKnob');
var jumpBtn = document.getElementById('worldJump');
var enterBtn = document.getElementById('worldEnter');
var popupEl = document.getElementById('worldPopup');
var wpTitle = document.getElementById('wpTitle');
var wpGo = document.getElementById('wpGo');
var wpLater = document.getElementById('wpLater');
var menuEl = document.getElementById('worldMenu');
var btnMenu = document.getElementById('btnMenu');
var wmClose = document.getElementById('wmClose');
var wmActs = document.getElementById('wmActivities');

var WW = 2200, WH = 1500, TAU = Math.PI * 2;
var ctx = cv.getContext('2d');

/* ───────── 작은 유틸 ───────── */
function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
function lerp(a, b, t){ return a + (b - a) * t; }
function hyp(x, y){ return Math.sqrt(x * x + y * y); }
function rng(seed){
  var s = seed | 0;
  return function(){
    s = (s + 0x6D2B79F5) | 0;
    var t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
var LSW = {
  get: function(k, d){ try{ var v = localStorage.getItem(k); return v === null ? d : v; }catch(e){ return d; } },
  set: function(k, v){ try{ localStorage.setItem(k, String(v)); }catch(e){} }
};
function todayStr(){
  var d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate();
}
function toast(m, ms){ if(window.MT2 && MT2.toast){ try{ MT2.toast(m, ms); }catch(e){} } }
function sfx(k){ if(window.MT2 && MT2.sfx){ try{ MT2.sfx(k); }catch(e){} } }
function openScreen(id){ if(window.MT2 && MT2.show){ try{ MT2.show(id); }catch(e){} } }

/* ───────── 8개 명소 ───────── */
var PLACES = [
  { id: 'quiz',   screen: 'quiz',     emoji: '🌿', name: '비눗방울 온실',     desc: '비눗방울 퀴즈',     x: 430,  y: 450,  plate: 230, color: '#5fd6c8', glow: '#9ff3e4' },
  { id: 'write',  screen: 'write',    emoji: '✍️', name: '글씨 공방',         desc: '반짝이 글씨 쓰기',  x: 800,  y: 430,  plate: 216, color: '#ffb02e', glow: '#ffe3a3' },
  { id: 'space',  screen: 'space',    emoji: '✂️', name: '띄어쓰기 정원',     desc: '띄어쓰기 톡톡',     x: 330,  y: 860,  plate: 208, color: '#7ed48a', glow: '#c9f7d0' },
  { id: 'talk',   screen: 'talk',     emoji: '🐰', name: '구름토끼 수다 벤치', desc: '몽글이랑 수다 18',  x: 840,  y: 840,  plate: 218, color: '#ff8fbd', glow: '#ffd1e6' },
  { id: 'story',  screen: 'story',    emoji: '📚', name: '나선 도서관 탑',    desc: '1분 미니 동화 3편', x: 1850, y: 560,  plate: 292, color: '#8f7cf0', glow: '#d9d0ff' },
  { id: 'dance',  screen: 'dance',    emoji: '💃', name: '별빛 랜플댄 무대',  desc: '3-2-1 랜플댄',      x: 1830, y: 1090, plate: 210, color: '#ff6fd8', glow: '#ffd0f4' },
  { id: 'shop',   screen: 'wardrobe', emoji: '🛍️', name: '트렌디 코인 상점',  desc: '옷장 · 펫 · 탈것',  x: 660,  y: 1250, plate: 210, color: '#ffa94d', glow: '#ffe0b8' },
  { id: 'habits', screen: 'habits',   emoji: '🏠', name: '우리 집',           desc: '오늘의 생활습관',   x: 1170, y: 1210, plate: 214, color: '#ff6f6f', glow: '#ffd0d0' }
];
var PLACE_BY_SCREEN = {};
PLACES.forEach(function(p){ PLACE_BY_SCREEN[p.screen] = p; });

var START = { x: 1120, y: 930 };
var BRIDGE_Y = 860;
function streamX(y){ return 1500 + 55 * Math.sin(y / 160); }

/* ───────── 구불구불 산책로 ───────── */
var PATHS = [
  [[1120,930],[1040,900],[900,850],[840,840],[700,860],[580,900],[470,900],[330,860],[300,990],[360,1130],[480,1220],[660,1250],[800,1280],[1000,1280],[1130,1250],[1170,1210],[1320,1160],[1320,1050],[1120,930]],
  [[1120,930],[1080,800],[1050,660],[1000,540],[900,470],[800,430],[690,490],[580,500],[480,480],[430,450],[500,540],[560,650],[560,780],[470,860],[330,860]],
  [[1120,930],[1280,915],[1380,885],[1457,860],[1550,845],[1660,810],[1760,740],[1830,660],[1850,560]],
  [[1660,810],[1685,950],[1700,1070],[1830,1090]]
];
function sampleCurve(pts, step){
  var out = [];
  for(var i = 0; i < pts.length - 1; i++){
    var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    var segLen = hyp(p2[0] - p1[0], p2[1] - p1[1]);
    var n = Math.max(2, Math.ceil(segLen / step));
    for(var j = 0; j < n; j++){
      var t = j / n, t2 = t * t, t3 = t2 * t;
      var x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      var y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  out.push([pts[pts.length - 1][0], pts[pts.length - 1][1]]);
  return out;
}
var PATH_SEGS = PATHS.map(function(p){ return sampleCurve(p, 22); });
var ALLPATH = [];
PATH_SEGS.forEach(function(seg){ seg.forEach(function(pt){ ALLPATH.push(pt); }); });
function distToPath(x, y){
  var m = 1e9;
  for(var i = 0; i < ALLPATH.length; i++){
    var dx = x - ALLPATH[i][0], dy = y - ALLPATH[i][1];
    var d = dx * dx + dy * dy;
    if(d < m) m = d;
  }
  return Math.sqrt(m);
}

/* ───────── 자유 지면 판별 (길·냇물·건물·광장 피하기) ───────── */
function freeSpot(x, y, r){
  if(x < 60 + r || x > WW - 60 - r || y < 290 + r || y > WH - 40 - r) return false;
  if(Math.abs(x - streamX(y)) < 66 + r) return false;
  if(distToPath(x, y) < 44 + r) return false;
  if(hyp(x - START.x, y - START.y) < 122 + r) return false;
  for(var i = 0; i < PLACES.length; i++){
    var p = PLACES[i];
    if(hyp(x - p.x, y - (p.y - 76)) < 118 + r) return false;
    if(hyp(x - p.x, y - p.y) < 112 + r) return false;
  }
  return true;
}
function balloonSpot(x, y){
  if(x < 90 || x > WW - 90 || y < 320 || y > WH - 110) return false;
  if(Math.abs(x - streamX(y)) < 74) return false;
  if(hyp(x - START.x, y - START.y) < 150) return false;
  for(var i = 0; i < PLACES.length; i++){
    var p = PLACES[i];
    if(hyp(x - p.x, y - (p.y - 74)) < 128) return false;
  }
  return true;
}

/* ───────── 지면 데코(꽃·풀·데이지) ───────── */
var DECOR = [];
(function(){
  var r = rng(4101), tries = 0;
  while(DECOR.length < 150 && tries < 4000){
    tries++;
    var x = 80 + r() * (WW - 160), y = 290 + r() * (WH - 340);
    if(!freeSpot(x, y, 10)) continue;
    var k = r() < 0.56 ? 0 : (r() < 0.7 ? 1 : 2);
    var d = { k: k, x: x, y: y, v: Math.floor(r() * 1000), n: 0, ox: [], oy: [] };
    if(k === 0){
      d.n = 3 + Math.floor(r() * 4);
      for(var i = 0; i < d.n; i++){ d.ox.push((r() - 0.5) * 30); d.oy.push((r() - 0.5) * 16); }
    }
    DECOR.push(d);
  }
})();

/* ───────── 나무·덤불·바위·버섯·가로등 ───────── */
var SCENERY = [];
(function(){
  var kinds = [
    { kind: 'cherry', count: 18, r: 48, s0: 0.82, s1: 1.22 },
    { kind: 'pine',   count: 14, r: 42, s0: 0.8,  s1: 1.22 },
    { kind: 'round',  count: 15, r: 42, s0: 0.76, s1: 1.1 },
    { kind: 'bush',   count: 26, r: 26, s0: 0.7,  s1: 1.2 },
    { kind: 'rock',   count: 11, r: 22, s0: 0.6,  s1: 1.1 },
    { kind: 'mush',   count: 10, r: 14, s0: 0.7,  s1: 1.15 }
  ];
  function farFromAll(x, y, r){
    for(var i = 0; i < SCENERY.length; i++){
      var o = SCENERY[i];
      if(hyp(x - o.x, y - o.y) < r + 44 + 26 * (o.s || 1)) return false;
    }
    return true;
  }
  kinds.forEach(function(kd, ki){
    var r = rng(9001 + ki * 137), tries = 0, placed = 0;
    while(placed < kd.count && tries < kd.count * 90){
      tries++;
      var x = 80 + r() * (WW - 160), y = 300 + r() * (WH - 360);
      if(!freeSpot(x, y, kd.r)) continue;
      if(!farFromAll(x, y, kd.r)) continue;
      SCENERY.push({ kind: kd.kind, x: x, y: y, s: kd.s0 + r() * (kd.s1 - kd.s0), v: r() });
      placed++;
    }
  });
  /* 길가 가로등: 길 샘플을 따라 양옆에 번갈아 */
  var sideToggle = 1;
  PATH_SEGS.forEach(function(seg){
    for(var i = 6; i < seg.length - 4; i += 11){
      sideToggle = -sideToggle;
      var a = seg[i - 2], b = seg[i + 2];
      var tx = b[0] - a[0], ty = b[1] - a[1];
      var len = hyp(tx, ty) || 1;
      var nx = -ty / len, ny = tx / len;
      var lx = seg[i][0] + nx * 56 * sideToggle, ly = seg[i][1] + ny * 56 * sideToggle;
      if(lx < 50 || lx > WW - 50 || ly < 300 || ly > WH - 50) continue;
      if(Math.abs(lx - streamX(ly)) < 74) continue;
      var bad = false;
      for(var j = 0; j < PLACES.length; j++){
        var p = PLACES[j];
        if(hyp(lx - p.x, ly - (p.y - 76)) < 116 || hyp(lx - p.x, ly - p.y) < 82){ bad = true; break; }
      }
      if(bad) continue;
      for(var k = 0; k < SCENERY.length; k++){ if(hyp(lx - SCENERY[k].x, ly - SCENERY[k].y) < 46){ bad = true; break; } }
      if(bad) continue;
      SCENERY.push({ kind: 'lamp', x: lx, y: ly, s: 0.95, v: 0.5 });
    }
  });
})();

/* ───────── 말풍선 단어 20개 ───────── */
var WORDS = [
  ['HAPPY', '행복'], ['DREAM', '꿈'], ['STAR', '별'], ['FRIEND', '친구'], ['CLOUD', '구름'],
  ['SMILE', '미소'], ['BRAVE', '용감한'], ['KIND', '다정한'], ['PEACE', '평화'], ['MUSIC', '음악'],
  ['BOOK', '책'], ['APPLE', '사과'], ['FLOWER', '꽃'], ['SUNSHINE', '햇살'], ['RAINBOW', '무지개'],
  ['BUTTERFLY', '나비'], ['OCEAN', '바다'], ['MAGIC', '마법'], ['CANDY', '사탕'], ['MOON', '달']
];
var BALLOON_COLORS = [
  ['#ffd1e6', '#ff8fbd', '#e0558a'], ['#d6ecff', '#7fb8ff', '#3d7fd6'], ['#d9f7d0', '#7ed48a', '#3f9a55'],
  ['#fff3c4', '#ffc94d', '#c98f1e'], ['#e8dcff', '#b392ff', '#6f52c9'], ['#ffe0cc', '#ff9a66', '#c4602c'],
  ['#d4f7f2', '#5fd6c8', '#2c9a90'], ['#ffe4f0', '#f78fd0', '#c256a0']
];

/* ───────── 캔버스 그리기 도우미 ───────── */
function rr(c, x, y, w, h, r){
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r){ c.beginPath(); c.arc(x, y, r, 0, TAU); }
function ell(c, x, y, rx, ry){ c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); }
function linGrad(c, x0, y0, x1, y1, stops){
  var g = c.createLinearGradient(x0, y0, x1, y1);
  for(var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
  return g;
}
function radGrad(c, x0, y0, r0, x1, y1, r1, stops){
  var g = c.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for(var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
  return g;
}
function starPath(c, x, y, ro, n, ri){
  c.beginPath();
  for(var i = 0; i < n * 2; i++){
    var a = -Math.PI / 2 + i * Math.PI / n;
    var r = i % 2 ? ri : ro;
    var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if(i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
}
function heartPath(c, x, y, s){
  c.beginPath();
  c.moveTo(x, y + s * 0.85);
  c.bezierCurveTo(x - s * 1.5, y - s * 0.3, x - s * 0.6, y - s * 1.1, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.5, y - s * 0.3, x, y + s * 0.85);
  c.closePath();
}
var FONT_JUA = 'Jua, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
function txt(c, str, x, y, font, fill, stroke, lw){
  c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
  if(stroke){ c.lineJoin = 'round'; c.lineWidth = lw || 4; c.strokeStyle = stroke; c.strokeText(str, x, y); }
  c.fillStyle = fill; c.fillText(str, x, y);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
}
function cloudBlob(c, x, y, s, fill){
  c.fillStyle = fill;
  circ(c, x - 44 * s, y + 6 * s, 26 * s); c.fill();
  circ(c, x - 10 * s, y - 10 * s, 34 * s); c.fill();
  circ(c, x + 32 * s, y - 2 * s, 28 * s); c.fill();
  circ(c, x + 62 * s, y + 10 * s, 20 * s); c.fill();
  rr(c, x - 66 * s, y + 6 * s, 148 * s, 26 * s, 13 * s); c.fill();
}

/* ───────── 배경(정적 지도) 캔버스 ───────── */
var bgCache = { day: null, night: null };

/* ───────── 패럴랙스 원경(동화 일러스트 img_day / img_night 윗 밴드) ───────── */
var farCache = { day: null, night: null };
var FAR_W = WW + 240, FAR_H = 407, FAR_MX = 120;
var FAR_SX = 180, FAR_SY = 0, FAR_SW = 1020, FAR_SH = 170;
function buildFar(night){
  var im = loadImg(night ? 'img_night.jpg' : 'img_day.jpg');
  if(!im || !im.complete || !im.naturalWidth) return null;
  var far = document.createElement('canvas');
  far.width = FAR_W; far.height = FAR_H;
  var c = far.getContext('2d');
  /* 하늘·탑 윗부분만 잘라(왼쪽 코인·이름표는 제외) 가로로 꽉 채운 원경 */
  c.save();
  c.globalAlpha = night ? 0.88 : 0.82;
  c.drawImage(im, FAR_SX, FAR_SY, FAR_SW, FAR_SH, 0, 0, FAR_W, FAR_H);
  c.restore();
  /* 아래는 지평선으로 부드럽게 녹이고, 위 가장자리도 살짝 페더 */
  c.save();
  c.globalCompositeOperation = 'destination-out';
  var fadeB = c.createLinearGradient(0, FAR_H * 0.55, 0, FAR_H);
  fadeB.addColorStop(0, 'rgba(0,0,0,0)'); fadeB.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = fadeB; c.fillRect(0, 0, FAR_W, FAR_H);
  var fadeT = c.createLinearGradient(0, 0, 0, 28);
  fadeT.addColorStop(0, 'rgba(0,0,0,.5)'); fadeT.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = fadeT; c.fillRect(0, 0, FAR_W, 28);
  c.restore();
  return far;
}
function getFar(night){
  var key = night ? 'night' : 'day';
  if(!farCache[key]) farCache[key] = buildFar(night);
  return farCache[key];
}

function drawGrass(c, night){
  var g = linGrad(c, 0, 0, 0, WH, night
    ? [[0, '#31437f'], [0.45, '#28386c'], [1, '#1d2b59']]
    : [[0, '#c8efa2'], [0.42, '#b3e48c'], [1, '#97d276']]);
  c.fillStyle = g; c.fillRect(0, 236, WW, WH - 236);
  c.save();
  c.beginPath(); c.rect(0, 240, WW, WH - 240); c.clip();
  /* 햇살·달빛이 번지는 큰 색면 — 동화책 지면처럼 풍성한 명암 */
  var r = rng(77);
  for(var i = 0; i < 34; i++){
    var x = r() * WW, y = 280 + r() * (WH - 320), rx = 190 + r() * 280, ry = 90 + r() * 160;
    var R = Math.max(rx, ry);
    c.save(); c.translate(x, y); c.scale(rx / R, ry / R);
    var g2 = c.createRadialGradient(0, 0, 10, 0, 0, R);
    if(!night){
      var pk = r();
      g2.addColorStop(0, pk > 0.66 ? 'rgba(255,248,196,.58)' : (pk > 0.33 ? 'rgba(238,252,200,.46)' : 'rgba(126,204,118,.30)'));
      g2.addColorStop(1, 'rgba(255,255,255,0)');
    } else {
      var pk2 = r();
      g2.addColorStop(0, pk2 > 0.5 ? 'rgba(104,136,224,.30)' : 'rgba(120,88,196,.22)');
      g2.addColorStop(1, 'rgba(92,122,208,0)');
    }
    c.fillStyle = g2; circ(c, 0, 0, R); c.fill();
    c.restore();
  }
  var r2 = rng(31);
  for(var j = 0; j < 640; j++){
    var gx = r2() * WW, gy = 270 + r2() * (WH - 290);
    c.fillStyle = night ? 'rgba(150,180,255,.17)' : (j % 3 ? 'rgba(96,176,98,.24)' : 'rgba(232,252,196,.36)');
    c.beginPath(); c.ellipse(gx, gy, 4 + r2() * 3.4, 2 + r2() * 1.6, 0, 0, TAU); c.fill();
  }
  /* 잔디 숱 */
  var r3 = rng(613);
  c.lineCap = 'round';
  for(var k = 0; k < 340; k++){
    var tx = r3() * WW, ty = 292 + r3() * (WH - 316), s = 0.8 + r3() * 0.7;
    c.strokeStyle = night ? 'rgba(134,166,240,.28)' : 'rgba(84,164,94,.42)';
    c.lineWidth = 2.2 * s;
    c.beginPath();
    c.moveTo(tx, ty); c.lineTo(tx - 4 * s, ty - 9 * s);
    c.moveTo(tx + 1, ty); c.lineTo(tx + 2 * s, ty - 11 * s);
    c.moveTo(tx + 2, ty); c.lineTo(tx + 7 * s, ty - 8 * s);
    c.stroke();
  }
  c.restore();
}

/* 일러스트를 지면 전체에 아주 옅게(소프트라이트) 겹쳐 동화책 질감을 입힌다 */
function drawArtWash(c, night){
  var im = loadImg(night ? 'img_night.jpg' : 'img_day.jpg');
  if(!im || !im.complete || !im.naturalWidth) return;
  var iw = im.naturalWidth, ih = im.naturalHeight;
  var sc = Math.max(WW / iw, WH / ih);
  var dw = iw * sc, dh = ih * sc;
  c.save();
  c.beginPath(); c.rect(0, 190, WW, WH - 190); c.clip();
  c.globalCompositeOperation = 'soft-light';
  c.globalAlpha = night ? 0.24 : 0.20;
  c.drawImage(im, (WW - dw) / 2, (WH - dh) / 2, dw, dh);
  c.restore();
  /* 따뜻한 햇살 / 달빛 결 */
  c.save();
  c.beginPath(); c.rect(0, 190, WW, WH - 190); c.clip();
  c.globalCompositeOperation = 'soft-light';
  c.fillStyle = radGrad(c, WW * 0.70, 160, 20, WW * 0.70, 160, WW * 0.85, night
    ? [[0, 'rgba(120,150,255,.40)'], [1, 'rgba(120,150,255,0)']]
    : [[0, 'rgba(255,236,166,.46)'], [1, 'rgba(255,236,166,0)']]);
  c.fillRect(0, 190, WW, WH - 190);
  c.restore();
}

function drawSkyRibbon(c, night){
  /* 패럴랙스 일러스트 원경 위에 얹는 부드러운 하늘 색 유리막(반투명) */
  var sg = linGrad(c, 0, 0, 0, 240, night
    ? [[0, 'rgba(13,18,64,.32)'], [0.55, 'rgba(35,42,110,.20)'], [1, 'rgba(59,63,143,.06)']]
    : [[0, 'rgba(143,211,255,.22)'], [0.55, 'rgba(200,236,255,.14)'], [1, 'rgba(236,249,255,.06)']]);
  c.fillStyle = sg; c.fillRect(0, 0, WW, 240);

  if(night){
    var r = rng(909);
    for(var i = 0; i < 150; i++){
      var x = r() * WW, y = r() * 160, s = 1 + r() * 2.1;
      c.fillStyle = 'rgba(255,255,240,' + (0.2 + r() * 0.55).toFixed(2) + ')';
      circ(c, x, y, s); c.fill();
    }
    c.save(); c.globalCompositeOperation = 'lighter';
    for(var k = 0; k < 3; k++){
      var yBase = 46 + k * 24;
      var g = linGrad(c, 0, yBase - 30, 0, yBase + 108, [
        [0, 'rgba(120,255,210,0)'],
        [0.45, k === 1 ? 'rgba(150,140,255,.24)' : 'rgba(110,255,200,.24)'],
        [1, 'rgba(130,140,255,0)']
      ]);
      c.fillStyle = g;
      c.beginPath(); c.moveTo(0, yBase + 108);
      for(var ax = 0; ax <= WW; ax += 40){
        var yy = yBase + Math.sin(ax / 210 + k * 1.9) * 26 + Math.sin(ax / 77 + k) * 9;
        c.lineTo(ax, yy);
      }
      c.lineTo(WW, yBase + 108); c.closePath(); c.fill();
    }
    c.restore();
    var mx = 1830, my = 64;
    c.fillStyle = radGrad(c, mx, my, 8, mx, my, 100, [[0, 'rgba(255,245,200,.45)'], [1, 'rgba(255,245,200,0)']]);
    circ(c, mx, my, 100); c.fill();
    c.fillStyle = '#fff6cf'; circ(c, mx, my, 30); c.fill();
    c.fillStyle = 'rgba(236,214,150,.6)'; circ(c, mx - 10, my - 6, 7); c.fill(); circ(c, mx + 9, my + 8, 5); c.fill(); circ(c, mx + 6, my - 12, 3.5); c.fill();
  } else {
    var sx = 1780, sy = 70;
    c.fillStyle = radGrad(c, sx, sy, 10, sx, sy, 112, [[0, 'rgba(255,250,200,.95)'], [0.35, 'rgba(255,240,170,.5)'], [1, 'rgba(255,240,170,0)']]);
    circ(c, sx, sy, 112); c.fill();
    c.fillStyle = '#fff4b0'; circ(c, sx, sy, 34); c.fill();
    cloudBlob(c, 290, 74, 1.05, 'rgba(255,255,255,.62)');
    cloudBlob(c, 720, 112, 0.72, 'rgba(255,255,255,.52)');
    cloudBlob(c, 1230, 66, 0.9, 'rgba(255,255,255,.56)');
    cloudBlob(c, 1460, 128, 0.6, 'rgba(255,255,255,.46)');
  }

  /* 먼 언덕 2겹 */
  function hill(baseY, amp, color, ph){
    c.beginPath(); c.moveTo(0, 342);
    for(var x = 0; x <= WW; x += 30){
      var y = baseY + Math.sin(x / 230 + ph) * amp + Math.sin(x / 71 + ph * 3) * amp * 0.35;
      c.lineTo(x, y);
    }
    c.lineTo(WW, 342); c.closePath(); c.fillStyle = color; c.fill();
  }
  hill(212, 20, night ? '#2f3f80' : '#a2dd9b', 1.2);
  hill(242, 16, night ? '#374986' : '#8ed78c', 3.1);
  /* 먼 동산 윗선 햇살 하이라이트 */
  c.save();
  c.strokeStyle = night ? 'rgba(150,175,255,.28)' : 'rgba(240,255,216,.62)'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath();
  for(var hx = 0; hx <= WW; hx += 30){
    var hy = 242 + Math.sin(hx / 230 + 3.1) * 16 + Math.sin(hx / 71 + 9.3) * 5.6;
    if(hx === 0) c.moveTo(hx, hy); else c.lineTo(hx, hy);
  }
  c.stroke(); c.restore();
  /* 먼 동산의 동그란 나무들 */
  var rt = rng(55);
  for(var t = 0; t < 26; t++){
    var tx = rt() * WW, ty = 248 + rt() * 22;
    c.fillStyle = night ? '#2b3a74' : '#6fc27c';
    circ(c, tx, ty, 8 + rt() * 7); c.fill();
  }
  /* 언덕 → 잔디 자연스럽게 이어 주기 (언덕 끝까지 덮어 이음새 없게) */
  var fade = linGrad(c, 0, 238, 0, 336, night
    ? [[0, 'rgba(45,62,118,0)'], [0.55, 'rgba(45,62,118,.72)'], [1, 'rgba(45,62,118,1)']]
    : [[0, 'rgba(189,233,148,0)'], [0.55, 'rgba(189,233,148,.72)'], [1, 'rgba(189,233,148,1)']]);
  c.fillStyle = fade; c.fillRect(0, 238, WW, 104);
  /* 잔디 잔망 잔틈이 드러나도록 아래로 부드럽게 걷히는 안개 그라데이션 */
  var fade2 = linGrad(c, 0, 338, 0, 490, night
    ? [[0, 'rgba(45,62,118,1)'], [1, 'rgba(45,62,118,0)']]
    : [[0, 'rgba(189,233,148,1)'], [1, 'rgba(189,233,148,0)']]);
  c.fillStyle = fade2; c.fillRect(0, 338, WW, 152);
}

function drawStream(c, night){
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  function path(){
    c.beginPath();
    for(var y = -20; y <= WH + 20; y += 14){
      var x = streamX(y);
      if(y === -20) c.moveTo(x, y); else c.lineTo(x, y);
    }
  }
  path(); c.strokeStyle = night ? '#1a2650' : '#d9bd8c'; c.lineWidth = 108; c.stroke();
  path(); c.strokeStyle = night ? '#243366' : '#f3e2ba'; c.lineWidth = 90; c.stroke();
  path(); c.strokeStyle = night ? '#3455bd' : '#59bfeb'; c.lineWidth = 80; c.stroke();
  path(); c.strokeStyle = night ? '#4a72dc' : '#86dbf8'; c.lineWidth = 62; c.stroke();
  path(); c.strokeStyle = night ? '#7fa6f5' : '#c4f1ff'; c.lineWidth = 34; c.stroke();
  path(); c.strokeStyle = night ? 'rgba(200,222,255,.55)' : 'rgba(255,255,255,.82)'; c.lineWidth = 8; c.setLineDash([26, 46]); c.stroke(); c.setLineDash([]);
  /* 냇가 돌 & 수련잎 */
  var r = rng(303);
  for(var y2 = 30; y2 < WH; y2 += 96){
    var sx = streamX(y2);
    [-46, 46].forEach(function(off){
      c.fillStyle = night ? 'rgba(140,160,230,.6)' : 'rgba(210,190,155,.85)';
      ell(c, sx + off + (r() - 0.5) * 10, y2 + (r() - 0.5) * 30, 9 + r() * 5, 5 + r() * 3); c.fill();
    });
    if(y2 % 192 === 30 && Math.abs(y2 - BRIDGE_Y) > 80){
      var lx = sx + (r() - 0.5) * 40, ly = y2 + 40;
      c.fillStyle = night ? '#2f7a6a' : '#7ed48a'; ell(c, lx, ly, 12, 6); c.fill();
      c.fillStyle = '#ffc2dc'; circ(c, lx + 3, ly - 2, 3.5); c.fill();
    }
  }
  c.restore();
}

function drawPaths(c, night){
  var sh = night ? 'rgba(4,6,40,.34)' : 'rgba(120,88,96,.20)';
  var base = night ? '#3f4d92' : '#e6c99c';
  var inner = night ? '#5669b2' : '#fff3da';
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  function strokeSeg(seg, w, col, dy){
    c.beginPath();
    for(var i = 0; i < seg.length; i++){
      if(i === 0) c.moveTo(seg[i][0], seg[i][1] + dy); else c.lineTo(seg[i][0], seg[i][1] + dy);
    }
    c.strokeStyle = col; c.lineWidth = w; c.stroke();
  }
  PATH_SEGS.forEach(function(seg){
    strokeSeg(seg, 50, sh, 6);
    strokeSeg(seg, 46, base, 0);
    strokeSeg(seg, 38, inner, 0);
    strokeSeg(seg, 24, night ? '#6679c4' : '#fffaf0', 0);
  });
  /* 자갈 조약돌 점박이 */
  var r = rng(9);
  PATH_SEGS.forEach(function(seg){
    for(var i = 1; i < seg.length - 1; i += 2){
      var a = seg[i - 1], b = seg[i + 1];
      var tx = b[0] - a[0], ty = b[1] - a[1];
      var len = hyp(tx, ty) || 1;
      var nx = -ty / len, ny = tx / len;
      var off = (r() - 0.5) * 24;
      var px = seg[i][0] + nx * off, py = seg[i][1] + ny * off;
      c.fillStyle = night ? 'rgba(160,180,240,.4)' : 'rgba(186,146,104,.62)';
      ell(c, px, py, 3 + r() * 3, 2 + r() * 1.5); c.fill();
      if(i % 6 === 1){
        c.fillStyle = night ? 'rgba(190,210,255,.35)' : 'rgba(255,255,255,.65)';
        circ(c, seg[i][0] + nx * 20, seg[i][1] + ny * 20, 2.5); c.fill();
        circ(c, seg[i][0] - nx * 20, seg[i][1] - ny * 20, 2.5); c.fill();
      }
    }
  });
  c.restore();
}

function drawBridge(c, night){
  var cx = streamX(BRIDGE_Y), cy = BRIDGE_Y;
  c.save(); c.translate(cx, cy);
  c.fillStyle = 'rgba(20,20,70,.20)'; ell(c, 0, 30, 104, 36); c.fill();
  if(!night){
    rr(c, -88, -32, 176, 64, 28);
    c.fillStyle = linGrad(c, 0, -32, 0, 32, [[0, '#fff6e2'], [0.55, '#f1dcb8'], [1, '#d6bb90']]); c.fill();
    c.strokeStyle = '#a97f55'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = 'rgba(150,110,70,.36)'; c.lineWidth = 2;
    for(var i = -3; i <= 3; i++){ c.beginPath(); c.moveTo(i * 22, -22); c.lineTo(i * 22, 22); c.stroke(); }
    c.strokeStyle = '#e0548e'; c.lineWidth = 1;
    c.lineCap = 'round';
    c.strokeStyle = '#fffaf0'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(-88, -30); c.quadraticCurveTo(0, -62, 88, -30); c.stroke();
    c.beginPath(); c.moveTo(-88, 30); c.quadraticCurveTo(0, 62, 88, 30); c.stroke();
    c.strokeStyle = '#c59a6c'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-88, -30); c.quadraticCurveTo(0, -62, 88, -30); c.stroke();
    c.beginPath(); c.moveTo(-88, 30); c.quadraticCurveTo(0, 62, 88, 30); c.stroke();
    [[-88, -30], [88, -30], [-88, 30], [88, 30]].forEach(function(p){
      c.fillStyle = '#fff6e2'; circ(c, p[0], p[1], 7); c.fill(); c.strokeStyle = '#a97f55'; c.lineWidth = 3; c.stroke();
    });
  } else {
    /* 밤: 반투명 유리빛 다리 */
    c.save();
    c.shadowColor = 'rgba(120,230,255,.95)'; c.shadowBlur = 28;
    rr(c, -88, -32, 176, 64, 28);
    c.fillStyle = linGrad(c, 0, -32, 0, 32, [[0, 'rgba(170,240,255,.64)'], [0.5, 'rgba(214,232,255,.36)'], [1, 'rgba(160,170,255,.58)']]);
    c.fill();
    c.restore();
    c.strokeStyle = 'rgba(220,250,255,.95)'; c.lineWidth = 4;
    rr(c, -88, -32, 176, 64, 28); c.stroke();
    c.strokeStyle = 'rgba(190,245,255,.9)'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-88, -30); c.quadraticCurveTo(0, -62, 88, -30); c.stroke();
    c.beginPath(); c.moveTo(-88, 30); c.quadraticCurveTo(0, 62, 88, 30); c.stroke();
    var r = rng(5);
    for(var s = 0; s < 12; s++){
      var px = (r() - 0.5) * 160, py = (r() - 0.5) * 48;
      c.fillStyle = 'rgba(255,255,255,' + (0.45 + r() * 0.5).toFixed(2) + ')';
      starPath(c, px, py, 3 + r() * 4, 4, 1.4); c.fill();
    }
    [[-88, -30], [88, -30], [-88, 30], [88, 30]].forEach(function(p){
      c.fillStyle = 'rgba(230,250,255,.95)'; circ(c, p[0], p[1], 7); c.fill();
    });
  }
  c.restore();
}

function drawPlaza(c, night){
  var x = START.x, y = START.y;
  c.save();
  ell(c, x, y, 112, 52); c.fillStyle = night ? '#46508f' : '#f6e4be'; c.fill();
  c.strokeStyle = night ? '#6e7cc6' : '#d2ad7c'; c.lineWidth = 5; c.stroke();
  ell(c, x, y, 82, 36); c.strokeStyle = night ? 'rgba(170,190,255,.5)' : 'rgba(255,248,230,.9)'; c.lineWidth = 3; c.stroke();
  ell(c, x, y, 46, 19); c.fillStyle = night ? '#3d4784' : '#cdeeb2'; c.fill();
  c.strokeStyle = night ? '#7d8ad8' : '#a7d98f'; c.lineWidth = 3; c.stroke();
  var cols = ['#ff7fb2', '#ffc84a', '#a98bff', '#63c9f2', '#ff7a7a'];
  for(var i = 0; i < 5; i++){
    var a = i / 5 * TAU - Math.PI / 2;
    var fx = x + Math.cos(a) * 24, fy = y + Math.sin(a) * 9;
    c.fillStyle = cols[i]; circ(c, fx, fy, 5); c.fill();
    c.fillStyle = '#fff3c4'; circ(c, fx, fy, 2); c.fill();
  }
  c.restore();
}

function drawDecor(c, night){
  for(var i = 0; i < DECOR.length; i++){
    var d = DECOR[i];
    if(d.k === 0){
      var cols = ['#ff7fb2', '#ffc84a', '#a98bff', '#63c9f2', '#ff7a7a', '#ffffff'];
      for(var j = 0; j < d.n; j++){
        var fx = d.x + d.ox[j], fy = d.y + d.oy[j];
        c.strokeStyle = night ? 'rgba(100,140,200,.85)' : '#3fa257'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(fx, fy + 7); c.lineTo(fx, fy); c.stroke();
        c.fillStyle = cols[(d.v + j) % cols.length]; circ(c, fx, fy - 2, 4.5); c.fill();
        c.fillStyle = '#ffe9a3'; circ(c, fx, fy - 2, 1.8); c.fill();
      }
    } else if(d.k === 1){
      c.strokeStyle = night ? 'rgba(120,160,230,.75)' : '#4fae63'; c.lineWidth = 2.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x - 5, d.y - 12);
      c.moveTo(d.x, d.y); c.lineTo(d.x, d.y - 15);
      c.moveTo(d.x, d.y); c.lineTo(d.x + 6, d.y - 11); c.stroke();
    } else {
      c.fillStyle = night ? 'rgba(220,230,255,.85)' : '#ffffff';
      for(var k = 0; k < 3; k++){ circ(c, d.x + (k - 1) * 9, d.y + (k % 2 ? 4 : -2), 4); c.fill(); }
      c.fillStyle = '#ffd36e'; circ(c, d.x, d.y, 2.5); c.fill();
    }
  }
}

function drawPads(c, night){
  for(var i = 0; i < PLACES.length; i++){
    var p = PLACES[i];
    c.save(); c.translate(p.x, p.y);
    c.fillStyle = radGrad(c, 0, 0, 6, 0, 0, 88, [[0, p.glow], [0.55, p.glow + '99'], [1, p.glow + '00']]);
    c.globalAlpha = 0.9;
    ell(c, 0, 0, 90, 42); c.fill();
    c.globalAlpha = 1;
    ell(c, 0, 0, 56, 23); c.fillStyle = night ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.55)'; c.fill();
    c.strokeStyle = p.color; c.lineWidth = 5; c.stroke();
    ell(c, 0, 0, 40, 16); c.strokeStyle = night ? 'rgba(220,230,255,.7)' : 'rgba(255,255,255,.9)'; c.lineWidth = 2.5; c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]);
    c.restore();
  }
}

function buildBg(night, art){
  var bg = document.createElement('canvas');
  bg.width = WW; bg.height = WH;
  var c = bg.getContext('2d');
  drawGrass(c, night);
  drawSkyRibbon(c, night);
  if(art) drawArtWash(c, night);
  drawStream(c, night);
  drawPaths(c, night);
  drawBridge(c, night);
  drawPlaza(c, night);
  drawDecor(c, night);
  drawPads(c, night);
  return { cv: bg, art: !!art };
}
function getBg(night){
  var key = night ? 'night' : 'day';
  var im = loadImg(night ? 'img_night.jpg' : 'img_day.jpg');
  var art = !!(im && im.complete && im.naturalWidth);
  var slot = bgCache[key];
  if(!slot || slot.art !== art) slot = bgCache[key] = buildBg(night, art);
  return slot.cv;
}

/* ───────── 나무·덤불·바위·버섯·가로등 그리기 ───────── */
function drawCherry(c, x, y, s, v, night){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = night ? 'rgba(8,8,36,.34)' : 'rgba(40,70,40,.16)'; ell(c, 0, 4, 36, 12); c.fill();
  c.fillStyle = night ? '#6b5a86' : '#9c6644';
  rr(c, -7, -42, 14, 46, 6); c.fill();
  c.fillStyle = night ? '#7d6b9b' : '#c08a5f';
  rr(c, -3, -38, 5, 34, 2); c.fill();
  c.strokeStyle = night ? '#6b5a86' : '#9c6644'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -34); c.lineTo(-14, -52); c.moveTo(0, -38); c.lineTo(14, -56); c.stroke();
  var b1 = [[0, -74, 34], [-27, -58, 24], [27, -58, 24], [-16, -92, 22], [18, -90, 22], [0, -104, 18]];
  c.fillStyle = night ? '#b96b9e' : '#ff8fbe';
  b1.forEach(function(b){ circ(c, b[0], b[1], b[2]); c.fill(); });
  c.fillStyle = night ? '#d086b6' : '#ffafd2';
  [[-6, -82, 28], [-30, -62, 16], [22, -64, 17], [-14, -96, 15], [14, -94, 15]].forEach(function(b){ circ(c, b[0], b[1], b[2]); c.fill(); });
  c.fillStyle = night ? '#efb3d6' : '#ffd3e6';
  [[-14, -90, 9], [8, -98, 7], [-30, -66, 7], [24, -70, 6], [0, -76, 10]].forEach(function(b){ circ(c, b[0], b[1], b[2]); c.fill(); });
  c.fillStyle = night ? 'rgba(255,235,250,.85)' : 'rgba(255,255,255,.9)';
  var r = rng(Math.floor(v * 9973) + 17);
  for(var i = 0; i < 9; i++){ circ(c, (r() - 0.5) * 66, -96 + r() * 52, 2 + r() * 1.6); c.fill(); }
  c.restore();
}

function drawPine(c, x, y, s, v, night){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = night ? 'rgba(8,8,36,.34)' : 'rgba(40,70,40,.16)'; ell(c, 0, 4, 32, 11); c.fill();
  c.fillStyle = night ? '#5c5480' : '#8b5e43';
  rr(c, -6, -30, 12, 34, 5); c.fill();
  function tri(w, y0, h, col){
    c.beginPath();
    c.moveTo(0, y0 - h);
    c.quadraticCurveTo(w * 0.55, y0 - h * 0.35, w, y0);
    c.quadraticCurveTo(0, y0 + 7, -w, y0);
    c.quadraticCurveTo(-w * 0.55, y0 - h * 0.35, 0, y0 - h);
    c.closePath(); c.fillStyle = col; c.fill();
  }
  tri(38, -26, 40, night ? '#2c6e5e' : '#2f9660');
  tri(32, -52, 40, night ? '#34806c' : '#41ab6f');
  tri(25, -78, 40, night ? '#3d917c' : '#57bd7f');
  tri(16, -100, 34, night ? '#4aa28c' : '#72d393');
  c.fillStyle = night ? 'rgba(190,245,220,.35)' : 'rgba(255,255,255,.35)';
  circ(c, -8, -96, 5); c.fill();
  c.restore();
}

function drawRoundTree(c, x, y, s, v, night){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = night ? 'rgba(8,8,36,.34)' : 'rgba(40,70,40,.16)'; ell(c, 0, 4, 34, 11); c.fill();
  c.fillStyle = night ? '#5c5480' : '#9a6444';
  rr(c, -7, -40, 14, 44, 6); c.fill();
  c.fillStyle = night ? '#37806a' : '#48b56a';
  [[0, -66, 34], [-24, -52, 22], [24, -52, 22]].forEach(function(b){ circ(c, b[0], b[1], b[2]); c.fill(); });
  c.fillStyle = night ? '#469a7f' : '#79d385';
  [[-8, -72, 26], [-26, -54, 14], [22, -58, 15]].forEach(function(b){ circ(c, b[0], b[1], b[2]); c.fill(); });
  c.fillStyle = night ? '#63b89a' : '#a8e9a4';
  [[-14, -80, 10], [8, -78, 8], [26, -62, 6]].forEach(function(b){ circ(c, b[0], b[1], b[2]); c.fill(); });
  c.fillStyle = night ? '#ffd6e8' : '#ff7f8e';
  var r = rng(Math.floor(v * 6101) + 3);
  for(var i = 0; i < 4; i++){ circ(c, (r() - 0.5) * 40, -70 + r() * 30, 3.2); c.fill(); }
  c.restore();
}

function drawBush(c, x, y, s, v, night){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = night ? 'rgba(8,8,36,.30)' : 'rgba(40,70,40,.14)'; ell(c, 0, 2, 30, 9); c.fill();
  c.fillStyle = night ? '#37806a' : '#4fb96a';
  [[-16, -12, 16], [16, -12, 16], [0, -20, 20]].forEach(function(b){ circ(c, b[0], b[1], b[2]); c.fill(); });
  c.fillStyle = night ? '#469a7f' : '#84d98f';
  [[-8, -22, 12], [10, -16, 11]].forEach(function(b){ circ(c, b[0], b[1], b[2]); c.fill(); });
  var r = rng(Math.floor(v * 4409) + 11);
  for(var i = 0; i < 3; i++){
    c.fillStyle = i % 2 ? '#fff3c4' : '#ffc2dc';
    circ(c, (r() - 0.5) * 30, -20 + r() * 12, 3); c.fill();
  }
  c.restore();
}

function drawRock(c, x, y, s, v, night){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = night ? 'rgba(8,8,36,.30)' : 'rgba(60,70,90,.14)'; ell(c, 0, 2, 22, 7); c.fill();
  c.fillStyle = night ? '#6a74a8' : '#c7ccd8';
  c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-22, -18, -6, -22); c.quadraticCurveTo(10, -28, 18, -12); c.quadraticCurveTo(24, 0, 0, 2); c.closePath(); c.fill();
  c.fillStyle = night ? '#8a94c8' : '#e6e9f2';
  c.beginPath(); c.moveTo(-12, -14); c.quadraticCurveTo(-4, -22, 8, -18); c.quadraticCurveTo(0, -14, -12, -14); c.closePath(); c.fill();
  c.restore();
}

function drawMush(c, x, y, s, v, night){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(40,40,70,.16)'; ell(c, 0, 2, 12, 4); c.fill();
  c.fillStyle = night ? '#d9d2f5' : '#fff7ea'; rr(c, -5, -14, 10, 15, 4); c.fill();
  c.fillStyle = night ? '#c85a80' : '#ff7f8f';
  c.beginPath(); c.moveTo(-16, -13); c.quadraticCurveTo(-14, -30, 0, -30); c.quadraticCurveTo(14, -30, 16, -13); c.quadraticCurveTo(0, -8, -16, -13); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)';
  circ(c, -6, -22, 3); c.fill(); circ(c, 5, -24, 2.5); c.fill(); circ(c, 8, -16, 2); c.fill();
  c.restore();
}

function drawLamp(c, x, y, s, night, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(20,20,60,.20)'; ell(c, 0, 2, 14, 5); c.fill();
  c.fillStyle = night ? '#55609e' : '#7f8bb5';
  rr(c, -3, -74, 6, 76, 3); c.fill();
  rr(c, -9, -4, 18, 7, 3); c.fill();
  c.strokeStyle = night ? '#55609e' : '#7f8bb5'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -72); c.quadraticCurveTo(2, -86, 12, -86); c.stroke();
  /* 등잔 */
  c.fillStyle = night ? '#ffe9a3' : '#fffbe8';
  c.beginPath(); c.moveTo(6, -90); c.lineTo(18, -90); c.lineTo(16, -72); c.lineTo(8, -72); c.closePath(); c.fill();
  c.strokeStyle = night ? '#ffd36e' : '#b9c2e0'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = night ? '#5a64a4' : '#95a0c8';
  c.beginPath(); c.moveTo(4, -90); c.lineTo(20, -90); c.lineTo(12, -99); c.closePath(); c.fill();
  if(!night){ c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, 10, -84, 1.6, 3.4); c.fill(); }
  c.restore();
}

function drawScenery(c, o, night, t){
  switch(o.kind){
    case 'cherry': drawCherry(c, o.x, o.y, o.s, o.v, night); break;
    case 'pine': drawPine(c, o.x, o.y, o.s, o.v, night); break;
    case 'round': drawRoundTree(c, o.x, o.y, o.s, o.v, night); break;
    case 'bush': drawBush(c, o.x, o.y, o.s, o.v, night); break;
    case 'rock': drawRock(c, o.x, o.y, o.s, o.v, night); break;
    case 'mush': drawMush(c, o.x, o.y, o.s, o.v, night); break;
    case 'lamp': drawLamp(c, o.x, o.y, o.s, night, t); break;
  }
}

/* ───────── 8개 명소 건물 그리기 ───────── */
function drawGreenhouse(c, night, t){
  c.fillStyle = 'rgba(30,70,70,.16)'; ell(c, 0, -22, 86, 24); c.fill();
  rr(c, -82, -78, 164, 58, 16);
  c.fillStyle = linGrad(c, 0, -78, 0, -20, [[0, night ? '#9fe6d8' : '#d9fbf2'], [1, night ? '#6fc7c0' : '#a7ecdf']]); c.fill();
  c.strokeStyle = night ? '#79c9c9' : '#7fc7bf'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(-82, -74); c.quadraticCurveTo(-78, -170, 0, -172); c.quadraticCurveTo(78, -170, 82, -74); c.closePath();
  c.fillStyle = linGrad(c, 0, -172, 0, -74, [[0, night ? 'rgba(150,235,225,.92)' : 'rgba(228,253,247,.96)'], [1, night ? 'rgba(90,190,190,.9)' : 'rgba(160,232,222,.92)']]);
  c.fill(); c.strokeStyle = night ? '#7fd2d2' : '#7fc7bf'; c.lineWidth = 4; c.stroke();
  c.save();
  c.beginPath(); c.moveTo(-82, -74); c.quadraticCurveTo(-78, -170, 0, -172); c.quadraticCurveTo(78, -170, 82, -74); c.closePath(); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4;
  [-46, 0, 46].forEach(function(x){ c.beginPath(); c.moveTo(x, -172); c.quadraticCurveTo(x * 1.3, -120, x * 1.05, -74); c.stroke(); });
  [[-150, 52], [-118, 68], [-92, 78]].forEach(function(h){ c.beginPath(); c.moveTo(-h[1], h[0]); c.quadraticCurveTo(0, h[0] - 18, h[1], h[0]); c.stroke(); });
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-40, -134, 16, 30, -0.5, 0, TAU); c.fill();
  c.restore();
  c.beginPath(); c.moveTo(-20, -20); c.lineTo(-20, -52); c.quadraticCurveTo(0, -74, 20, -52); c.lineTo(20, -20); c.closePath();
  c.fillStyle = night ? 'rgba(255,225,150,.9)' : '#ffffff'; c.fill(); c.strokeStyle = night ? '#ffd98a' : '#7fc7bf'; c.lineWidth = 3; c.stroke();
  c.fillStyle = night ? '#ffd98a' : '#ff9cc4'; circ(c, 0, -176, 7); c.fill();
  c.strokeStyle = '#c9a27a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -180); c.lineTo(0, -206); c.stroke();
  c.fillStyle = '#ff9cc4'; c.beginPath(); c.moveTo(0, -206); c.lineTo(26, -198); c.lineTo(0, -190); c.closePath(); c.fill();
  /* 둥둥 비눗방울 */
  for(var i = 0; i < 5; i++){
    var bx = -100 + i * 50 + Math.sin(t * 0.9 + i * 1.3) * 8;
    var by = -122 - ((t * 16 + i * 47) % 96);
    var br = 8 + (i % 3) * 4;
    c.globalAlpha = 0.85;
    c.fillStyle = 'rgba(255,255,255,.32)'; circ(c, bx, by, br); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.92)'; circ(c, bx - br * 0.3, by - br * 0.3, br * 0.22); c.fill();
    c.globalAlpha = 1;
  }
}

function drawWriteShop(c, night, t){
  c.fillStyle = 'rgba(60,40,60,.16)'; ell(c, 0, -22, 84, 22); c.fill();
  rr(c, -66, -116, 132, 96, 10);
  c.fillStyle = linGrad(c, 0, -116, 0, -20, [[0, night ? '#d9cbf0' : '#fff7e6'], [1, night ? '#b9a8dd' : '#ffe9c9']]); c.fill();
  c.strokeStyle = night ? '#9c8cc7' : '#c9a27a'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(-82, -112); c.lineTo(0, -168); c.lineTo(82, -112); c.closePath();
  c.fillStyle = linGrad(c, 0, -168, 0, -112, [[0, '#ffb0d0'], [1, '#ff6fa6']]); c.fill();
  c.strokeStyle = night ? '#c76a9a' : '#e0548e'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
  for(var i = -2; i <= 2; i++){ c.beginPath(); c.moveTo(i * 20, -116); c.lineTo(i * 20 * 0.4, -158 + Math.abs(i) * 8); c.stroke(); }
  /* 지붕 위 연필 */
  c.save(); c.translate(16, -148); c.rotate(-0.55);
  rr(c, -34, -7, 52, 14, 5); c.fillStyle = night ? '#ffe08a' : '#ffd36e'; c.fill(); c.strokeStyle = '#d9a43a'; c.lineWidth = 2; c.stroke();
  rr(c, -42, -7, 10, 14, 4); c.fillStyle = '#ff9cc4'; c.fill();
  c.beginPath(); c.moveTo(18, -7); c.lineTo(34, 0); c.lineTo(18, 7); c.closePath(); c.fillStyle = '#ffe9c2'; c.fill();
  c.beginPath(); c.moveTo(28, -3); c.lineTo(34, 0); c.lineTo(28, 3); c.closePath(); c.fillStyle = '#5a4a6b'; c.fill();
  c.restore();
  rr(c, 44, -164, 16, 34, 4); c.fillStyle = night ? '#a58ecb' : '#e8c7a6'; c.fill(); c.strokeStyle = night ? '#8d7ab5' : '#c9a27a'; c.lineWidth = 3; c.stroke();
  rr(c, -16, -64, 32, 44, 12); c.fillStyle = night ? '#ffdf9e' : '#b98560'; c.fill(); c.strokeStyle = '#8a5f43'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#ffd36e'; circ(c, 8, -42, 3); c.fill();
  circ(c, -42, -86, 15); c.fillStyle = night ? '#ffe9a3' : '#cdefff'; c.fill(); c.strokeStyle = night ? '#ffd98a' : '#c9a27a'; c.lineWidth = 3.5; c.stroke();
  c.strokeStyle = night ? '#e0b96e' : '#c9a27a'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(-56, -86); c.lineTo(-28, -86); c.moveTo(-42, -100); c.lineTo(-42, -72); c.stroke();
  rr(c, 22, -92, 42, 26, 8); c.fillStyle = night ? '#3d4a8a' : '#fff2c2'; c.fill(); c.strokeStyle = '#c9a27a'; c.lineWidth = 2.5; c.stroke();
  txt(c, '가나다', 43, -78, 'bold 13px ' + FONT_JUA, night ? '#ffe9a3' : '#8a5f43');
  rr(c, 58, -36, 16, 18, 4); c.fillStyle = night ? '#8fa0e0' : '#b0d8ff'; c.fill();
  c.strokeStyle = '#ff9cc4'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(63, -36); c.lineTo(60, -56); c.moveTo(69, -36); c.lineTo(72, -54); c.stroke();
}

function drawSpaceGarden(c, night, t){
  c.fillStyle = 'rgba(40,80,40,.16)'; ell(c, 0, -14, 96, 26); c.fill();
  /* 양옆 꽃밭 */
  [-64, 64].forEach(function(bx, bi){
    ell(c, bx, -22, 30, 14); c.fillStyle = night ? '#3f4c86' : '#c99a72'; c.fill();
    c.strokeStyle = night ? '#5d6cb0' : '#a77a55'; c.lineWidth = 3; c.stroke();
    var cols = ['#ff9cc4', '#ffd36e', '#b89cff', '#8fe0c4', '#ff8f8f'];
    for(var i = 0; i < 6; i++){
      var fx = bx - 20 + i * 8, fy = -30 - (i % 2) * 6 + Math.sin(t * 1.5 + i + bi) * 1.5;
      c.strokeStyle = '#5bbf6e'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, fy + 8); c.lineTo(fx, fy); c.stroke();
      c.fillStyle = cols[(i + bi) % 5]; circ(c, fx, fy - 2, 4.5); c.fill();
      c.fillStyle = '#ffe9a3'; circ(c, fx, fy - 2, 1.8); c.fill();
    }
  });
  /* 꽃 아치 */
  c.strokeStyle = night ? '#e6d7ff' : '#ffffff'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-44, -14); c.lineTo(-44, -118); c.quadraticCurveTo(0, -168, 44, -118); c.lineTo(44, -14); c.stroke();
  c.strokeStyle = night ? '#c3b0f0' : '#ffc2dc'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-44, -14); c.lineTo(-44, -118); c.quadraticCurveTo(0, -168, 44, -118); c.lineTo(44, -14); c.stroke();
  var dots = [[-44, -110], [-30, -136], [-10, -152], [12, -150], [32, -134], [44, -108], [-40, -70], [40, -66], [-20, -146], [20, -146]];
  dots.forEach(function(d, i){
    var dx = d[0] + Math.sin(t + i) * 2;
    c.fillStyle = ['#ff9cc4', '#ffd36e', '#b89cff'][i % 3]; circ(c, dx, d[1], 6); c.fill();
    c.fillStyle = '#fff'; circ(c, dx, d[1], 2.2); c.fill();
  });
  /* 가위 모양 토피어리 (아치 위에 얹어서 캐릭터를 가리지 않게) */
  c.save(); c.translate(0, -202); c.scale(0.9, 0.9);
  c.fillStyle = night ? '#58b07a' : '#6fd08a'; c.strokeStyle = night ? '#3f8c61' : '#4aa66a'; c.lineWidth = 3;
  c.save(); c.rotate(0.38); rr(c, -34, -9, 54, 18, 9); c.fill(); c.stroke(); c.restore();
  c.save(); c.rotate(-0.38); rr(c, -34, -9, 54, 18, 9); c.fill(); c.stroke(); c.restore();
  circ(c, -24, 22, 15); c.fill(); c.stroke();
  c.fillStyle = night ? '#2c3d78' : '#cdeeb0'; circ(c, -24, 22, 7); c.fill();
  c.fillStyle = night ? '#58b07a' : '#6fd08a'; circ(c, 24, 22, 15); c.fill(); c.stroke();
  c.fillStyle = night ? '#2c3d78' : '#cdeeb0'; circ(c, 24, 22, 7); c.fill();
  c.fillStyle = '#ffd36e'; circ(c, 0, 0, 4); c.fill();
  c.restore();
  /* 하얀 울타리 */
  c.strokeStyle = night ? '#d9d2f5' : '#fffaf0'; c.lineWidth = 5; c.lineCap = 'round';
  [-96, 94].forEach(function(fx){
    for(var i = 0; i < 3; i++){ c.beginPath(); c.moveTo(fx + i * 10, -30); c.lineTo(fx + i * 10, -6); c.stroke(); }
    c.beginPath(); c.moveTo(fx - 4, -21); c.lineTo(fx + 24, -21); c.stroke();
  });
  /* 작은 나무 팻말 '잘·쓴·다' */
  rr(c, 52, -60, 46, 24, 8); c.fillStyle = night ? '#3d4a8a' : '#fff2c2'; c.fill(); c.strokeStyle = '#c9a27a'; c.lineWidth = 2.5; c.stroke();
  txt(c, '잘·쓴·다', 75, -47, 'bold 12px ' + FONT_JUA, night ? '#ffe9a3' : '#8a5f43');
}

function drawTalkBunny(c, night, t){
  c.fillStyle = 'rgba(40,40,90,.16)'; ell(c, 0, -20, 86, 22); c.fill();
  /* 벤치 */
  c.fillStyle = night ? '#c79a78' : '#c98f62';
  rr(c, -70, -66, 140, 14, 6); c.fill(); rr(c, -70, -46, 140, 12, 6); c.fill(); rr(c, -76, -12, 152, 16, 7); c.fill();
  c.fillStyle = night ? '#a67b5e' : '#a8744c';
  rr(c, -66, -12, 10, 28, 4); c.fill(); rr(c, 56, -12, 10, 28, 4); c.fill();
  c.strokeStyle = 'rgba(90,60,40,.35)'; c.lineWidth = 2; rr(c, -70, -66, 140, 14, 6); c.stroke();
  /* 구름 토끼 */
  var bob = Math.sin(t * 1.6) * 2;
  c.fillStyle = night ? '#dfe1ff' : '#ffffff';
  var puff = [[0, -112, 44], [-38, -96, 28], [38, -96, 28], [-18, -84, 26], [20, -84, 26], [0, -74, 34]];
  puff.forEach(function(p){ circ(c, p[0], p[1] + bob, p[2]); c.fill(); });
  /* 귀 */
  c.save(); c.translate(-18, -150 + bob); c.rotate(-0.16);
  ell(c, 0, -6, 13, 34); c.fillStyle = night ? '#dfe1ff' : '#ffffff'; c.fill(); c.strokeStyle = night ? '#c8cbf5' : '#e8e4f7'; c.lineWidth = 3; c.stroke();
  ell(c, 0, -4, 6, 22); c.fillStyle = night ? '#ffb7d6' : '#ffc2dc'; c.fill();
  c.restore();
  c.save(); c.translate(18, -150 + bob); c.rotate(0.16);
  ell(c, 0, -6, 13, 34); c.fillStyle = night ? '#dfe1ff' : '#ffffff'; c.fill(); c.strokeStyle = night ? '#c8cbf5' : '#e8e4f7'; c.lineWidth = 3; c.stroke();
  ell(c, 0, -4, 6, 22); c.fillStyle = night ? '#ffb7d6' : '#ffc2dc'; c.fill();
  c.restore();
  /* 얼굴 */
  c.strokeStyle = '#6a5a8c'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.arc(-13, -104 + bob, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.beginPath(); c.arc(13, -104 + bob, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.fillStyle = 'rgba(255,150,190,.55)'; circ(c, -25, -94 + bob, 7); c.fill(); circ(c, 25, -94 + bob, 7); c.fill();
  c.fillStyle = '#ff9cc4'; ell(c, 0, -96 + bob, 3.5, 2.5); c.fill();
  c.strokeStyle = '#6a5a8c'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(-4, -92 + bob, 4, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
  c.beginPath(); c.arc(4, -92 + bob, 4, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
  /* 말풍선 */
  var by = -176 + Math.sin(t * 2) * 4;
  rr(c, 34, by, 64, 40, 18); c.fillStyle = night ? 'rgba(60,66,140,.95)' : '#ffffff'; c.fill();
  c.strokeStyle = night ? '#8f96ec' : '#ffc2dc'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(44, by + 36); c.lineTo(36, by + 52); c.lineTo(58, by + 38); c.closePath();
  c.fillStyle = night ? 'rgba(60,66,140,.95)' : '#ffffff'; c.fill();
  txt(c, '안녕?', 66, by + 20, 'bold 15px ' + FONT_JUA, night ? '#ffe3f0' : '#e0558a');
}

function drawStoryTower(c, night, t){
  c.fillStyle = 'rgba(50,40,90,.18)'; ell(c, 0, -20, 74, 20); c.fill();
  function towerPath(){
    c.beginPath(); c.moveTo(-52, -30); c.lineTo(-42, -176); c.quadraticCurveTo(0, -192, 42, -176); c.lineTo(52, -30); c.closePath();
  }
  towerPath();
  c.fillStyle = linGrad(c, -52, 0, 52, 0, [[0, night ? '#8f86d6' : '#e9e1ff'], [0.5, night ? '#b1a7ee' : '#f4efff'], [1, night ? '#7f76c4' : '#d3c8f7']]);
  c.fill(); c.strokeStyle = night ? '#6f66b8' : '#a99aec'; c.lineWidth = 4; c.stroke();
  c.save(); towerPath(); c.clip();
  for(var i = 0; i < 6; i++){
    var y0 = -40 - i * 28;
    c.strokeStyle = i % 2 ? 'rgba(255,204,232,.85)' : 'rgba(143,124,240,.5)';
    c.lineWidth = 10; c.beginPath(); c.moveTo(-60, y0 + 16); c.quadraticCurveTo(0, y0 - 12, 60, y0 + 16); c.stroke();
  }
  c.restore();
  [[-16, -150], [12, -122], [-14, -92], [14, -62]].forEach(function(w){
    circ(c, w[0], w[1], 9); c.fillStyle = night ? '#ffe08a' : '#cdefff'; c.fill();
    c.strokeStyle = night ? '#ffd98a' : '#a99aec'; c.lineWidth = 2.5; c.stroke();
  });
  c.beginPath(); c.moveTo(-50, -176); c.lineTo(0, -238); c.lineTo(50, -176); c.closePath();
  c.fillStyle = linGrad(c, 0, -238, 0, -176, [[0, '#a797ff'], [1, '#7b68e8']]); c.fill();
  c.strokeStyle = night ? '#6a5ad0' : '#5f4ed0'; c.lineWidth = 4; c.stroke();
  starPath(c, 0, -252, 15, 5, 6.5);
  c.fillStyle = '#ffd36e'; c.fill(); c.strokeStyle = '#e0a93a'; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.moveTo(-18, -30); c.lineTo(-18, -62); c.quadraticCurveTo(0, -86, 18, -62); c.lineTo(18, -30); c.closePath();
  c.fillStyle = night ? '#ffdf9e' : '#b98560'; c.fill(); c.strokeStyle = night ? '#e0b96e' : '#8a5f43'; c.lineWidth = 3; c.stroke();
  [[-72, -30, '#ff9cc4', 26, 10], [-70, -40, '#8fd9f2', 22, 9], [-68, -49, '#ffd36e', 18, 9]].forEach(function(b){
    rr(c, b[0], b[1], b[3], b[4], 3); c.fillStyle = b[2]; c.fill(); c.strokeStyle = 'rgba(80,60,90,.4)'; c.lineWidth = 2; c.stroke();
  });
  [[48, -30, '#b89cff', 28, 10], [50, -40, '#8fe0c4', 22, 9]].forEach(function(b){
    rr(c, b[0], b[1], b[3], b[4], 3); c.fillStyle = b[2]; c.fill(); c.strokeStyle = 'rgba(80,60,90,.4)'; c.lineWidth = 2; c.stroke();
  });
}

function drawDanceStage(c, night, t){
  c.fillStyle = 'rgba(40,30,90,.18)'; ell(c, 0, -6, 100, 30); c.fill();
  ell(c, 0, -18, 96, 36);
  c.fillStyle = linGrad(c, 0, -54, 0, 18, [[0, night ? '#7c6be0' : '#ffd6ec'], [1, night ? '#4c3fb0' : '#c86bd8']]); c.fill();
  c.strokeStyle = night ? '#b3a4ff' : '#ffffff'; c.lineWidth = 5; c.stroke();
  ell(c, 0, -18, 74, 26); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.setLineDash([8, 8]); c.stroke(); c.setLineDash([]);
  for(var i = 0; i < 10; i++){
    var a = i / 10 * TAU;
    c.fillStyle = (Math.floor(t * 4) + i) % 2 ? '#fff3a8' : '#ff9cc4';
    circ(c, Math.cos(a) * 84, -18 + Math.sin(a) * 30, 4); c.fill();
  }
  /* 스피커 */
  [[-92, -34], [70, -34]].forEach(function(sp){
    rr(c, sp[0], sp[1], 26, 42, 6); c.fillStyle = night ? '#3a3f86' : '#6b5fb0'; c.fill();
    c.strokeStyle = night ? '#7d84d8' : '#9c90dd'; c.lineWidth = 2.5; c.stroke();
    circ(c, sp[0] + 13, sp[1] + 13, 7); c.fillStyle = '#ffd6ec'; c.fill();
    circ(c, sp[0] + 13, sp[1] + 31, 5); c.fillStyle = '#c8b8ff'; c.fill();
  });
  /* 조명 빔 */
  c.save(); c.globalCompositeOperation = 'lighter';
  c.fillStyle = 'rgba(255,230,150,.14)';
  c.beginPath(); c.moveTo(-84, -160); c.lineTo(-30, -10); c.lineTo(10, -10); c.closePath(); c.fill();
  c.fillStyle = 'rgba(190,160,255,.14)';
  c.beginPath(); c.moveTo(84, -160); c.lineTo(30, -10); c.lineTo(-10, -10); c.closePath(); c.fill();
  c.restore();
  /* 기둥 + 미러볼 */
  c.strokeStyle = night ? '#c9c0ff' : '#d8c8f0'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -36); c.lineTo(0, -152); c.stroke();
  var ballY = -148 + Math.sin(t * 2) * 4;
  circ(c, 0, ballY, 24);
  c.fillStyle = radGrad(c, -8, ballY - 10, 3, 0, ballY, 26, [[0, '#ffffff'], [0.4, '#ffd9f0'], [1, night ? '#8f8cff' : '#c9a4f0']]); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5;
  for(var k = -1; k <= 1; k++){ c.beginPath(); c.ellipse(0, ballY, Math.abs(24 * Math.cos(k * 0.6 + 0.4)), 24, 0, 0, TAU); c.stroke(); }
  c.beginPath(); c.moveTo(-24, ballY); c.lineTo(24, ballY); c.moveTo(-17, ballY - 17); c.lineTo(17, ballY + 17); c.moveTo(17, ballY - 17); c.lineTo(-17, ballY + 17); c.stroke();
  for(var s = 0; s < 6; s++){
    var sa = t * 1.3 + s;
    c.fillStyle = 'rgba(255,250,200,' + (0.4 + 0.5 * Math.abs(Math.sin(sa * 2))).toFixed(2) + ')';
    starPath(c, Math.cos(sa * 1.7) * 42, ballY + Math.sin(sa * 2.3) * 30, 5 + 3 * Math.abs(Math.sin(sa)), 4, 2); c.fill();
  }
  for(var n = 0; n < 3; n++){
    var ny = -64 - ((t * 22 + n * 40) % 92), nx = -54 + n * 52 + Math.sin(t + n) * 8;
    txt(c, n % 2 ? '♪' : '♫', nx, ny, '22px sans-serif', night ? '#ffe9a3' : '#7b68e8');
  }
}

function drawShop(c, night, t){
  c.fillStyle = 'rgba(60,40,70,.16)'; ell(c, 0, -20, 88, 22); c.fill();
  rr(c, -74, -124, 148, 104, 12);
  c.fillStyle = linGrad(c, 0, -124, 0, -20, [[0, night ? '#b9a3dd' : '#fff3f8'], [1, night ? '#9c86c8' : '#ffe1ee']]); c.fill();
  c.strokeStyle = night ? '#8f7cc0' : '#e6a8c8'; c.lineWidth = 4; c.stroke();
  rr(c, -82, -138, 164, 26, 12);
  c.fillStyle = linGrad(c, 0, -138, 0, -112, [[0, '#ffb0d0'], [1, '#ff7fae']]); c.fill();
  c.strokeStyle = '#e0548e'; c.lineWidth = 3; c.stroke();
  var cy = -152 + Math.sin(t * 2) * 2;
  circ(c, 0, cy, 22); c.fillStyle = linGrad(c, 0, cy - 22, 0, cy + 22, [[0, '#fff3b0'], [1, '#ffc94d']]); c.fill();
  c.strokeStyle = '#d99a1e'; c.lineWidth = 3; c.stroke();
  circ(c, 0, cy, 15); c.strokeStyle = 'rgba(217,154,30,.6)'; c.lineWidth = 2; c.stroke();
  txt(c, '🪙', 0, cy + 1, '18px sans-serif', '#7a4d00');
  for(var i = 0; i < 6; i++){
    var ax = -72 + i * 24;
    c.fillStyle = i % 2 ? '#ffffff' : '#ff9cc4';
    c.beginPath(); c.moveTo(ax, -102); c.lineTo(ax + 24, -102); c.lineTo(ax + 24, -84); c.quadraticCurveTo(ax + 12, -76, ax, -84); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(224,84,142,.35)'; c.lineWidth = 1.5; c.stroke();
  }
  rr(c, -58, -64, 44, 40, 8); c.fillStyle = night ? 'rgba(255,230,150,.9)' : '#d6f3ff'; c.fill();
  c.strokeStyle = night ? '#ffd98a' : '#e6a8c8'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#ff9cc4'; c.beginPath(); c.moveTo(-40, -58); c.lineTo(-32, -58); c.lineTo(-24, -34); c.lineTo(-48, -34); c.closePath(); c.fill();
  circ(c, -36, -61, 5); c.fill();
  rr(c, 14, -62, 34, 42, 10); c.fillStyle = night ? '#ffdf9e' : '#ffd6ec'; c.fill();
  c.strokeStyle = night ? '#e0b96e' : '#e6a8c8'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#ffd36e'; circ(c, 22, -42, 3); c.fill();
  rr(c, -96, -30, 22, 26, 5); c.fillStyle = '#ffd36e'; c.fill(); c.strokeStyle = 'rgba(120,80,30,.5)'; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.arc(-85, -30, 6, Math.PI, 0); c.strokeStyle = '#c98f4a'; c.lineWidth = 2.5; c.stroke();
  rr(c, 72, -26, 20, 22, 5); c.fillStyle = '#b89cff'; c.fill(); c.strokeStyle = 'rgba(80,60,140,.5)'; c.lineWidth = 2; c.stroke();
  for(var f = 0; f < 7; f++){
    var fx = -66 + f * 22;
    c.fillStyle = ['#ffd36e', '#8fd9f2', '#ff9cc4', '#8fe0c4'][f % 4];
    c.beginPath(); c.moveTo(fx, -136); c.lineTo(fx + 14, -136); c.lineTo(fx + 7, -122); c.closePath(); c.fill();
  }
}

function drawHome(c, night, t){
  c.fillStyle = 'rgba(60,40,60,.16)'; ell(c, 0, -20, 84, 22); c.fill();
  rr(c, -68, -116, 136, 96, 10);
  c.fillStyle = linGrad(c, 0, -116, 0, -20, [[0, night ? '#f0dcc0' : '#fff8ec'], [1, night ? '#d9bfa0' : '#ffe8cc']]); c.fill();
  c.strokeStyle = '#c9a27a'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(-86, -112); c.lineTo(0, -176); c.lineTo(86, -112); c.closePath();
  c.fillStyle = linGrad(c, 0, -176, 0, -112, [[0, '#ff8f7a'], [1, '#e8604c']]); c.fill();
  c.strokeStyle = '#c74a3a'; c.lineWidth = 4; c.stroke();
  rr(c, 40, -168, 18, 42, 4); c.fillStyle = '#e8a58e'; c.fill(); c.strokeStyle = '#c74a3a'; c.lineWidth = 3; c.stroke();
  for(var i = 0; i < 3; i++){
    var sy = -178 - ((t * 14 + i * 30) % 70), sx = 50 + Math.sin(t * 1.2 + i) * 8 + i * 4;
    c.fillStyle = 'rgba(255,255,255,' + (0.5 - i * 0.1).toFixed(2) + ')';
    circ(c, sx, sy, 8 + i * 3); c.fill();
  }
  heartPath(c, -36, -78, 13 + Math.sin(t * 2) * 0.6);
  c.fillStyle = night ? '#ffe08a' : '#ffd6ec'; c.fill(); c.strokeStyle = night ? '#ffd98a' : '#e6a8c8'; c.lineWidth = 3; c.stroke();
  rr(c, -16, -62, 34, 46, 12); c.fillStyle = night ? '#ffdf9e' : '#b98560'; c.fill();
  c.strokeStyle = '#8a5f43'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#ffd36e'; circ(c, 10, -40, 3); c.fill();
  circ(c, 38, -78, 13); c.fillStyle = night ? '#ffe9a3' : '#cdefff'; c.fill();
  c.strokeStyle = night ? '#ffd98a' : '#c9a27a'; c.lineWidth = 3; c.stroke();
  [[-80, -24], [-64, -20]].forEach(function(pot, i){
    rr(c, pot[0], pot[1] - 12, 14, 14, 3); c.fillStyle = '#d98e6a'; c.fill();
    c.fillStyle = ['#ff9cc4', '#ffd36e'][i]; circ(c, pot[0] + 7, pot[1] - 18, 6); c.fill();
    c.fillStyle = '#5bbf6e'; circ(c, pot[0] + 7, pot[1] - 14, 3); c.fill();
  });
  c.strokeStyle = night ? '#d9d2f5' : '#fffaf0'; c.lineWidth = 5; c.lineCap = 'round';
  [62, -104].forEach(function(fx){
    for(var j = 0; j < 3; j++){ c.beginPath(); c.moveTo(fx + j * 12, -36); c.lineTo(fx + j * 12, -8); c.stroke(); }
    c.beginPath(); c.moveTo(fx - 4, -26); c.lineTo(fx + 32, -26); c.stroke();
  });
}

function drawPlace(c, p, night, t, near){
  c.save(); c.translate(p.x, p.y);
  switch(p.id){
    case 'quiz': drawGreenhouse(c, night, t); break;
    case 'write': drawWriteShop(c, night, t); break;
    case 'space': drawSpaceGarden(c, night, t); break;
    case 'talk': drawTalkBunny(c, night, t); break;
    case 'story': drawStoryTower(c, night, t); break;
    case 'dance': drawDanceStage(c, night, t); break;
    case 'shop': drawShop(c, night, t); break;
    case 'habits': drawHome(c, night, t); break;
  }
  c.restore();
}

function drawNameplate(c, p, t, near, night){
  var label = p.emoji + ' ' + p.name;
  var font = 'bold 17px ' + FONT_JUA;
  c.font = font;
  if(!p._lw){
    try{ p._lw = Math.max(128, c.measureText(label).width + 34); }catch(e){ p._lw = 170; }
  }
  var w = p._lw;
  var y = p.y - p.plate;
  var pop = near ? 1 + Math.sin(t * 6) * 0.045 : 1;
  c.save(); c.translate(p.x, y); c.scale(pop, pop);
  var bgc = night ? 'rgba(46,50,120,.92)' : 'rgba(255,255,255,.94)';
  var edge = near ? (night ? '#ffb0d8' : '#ff6fa6') : (night ? '#8f96ec' : '#ffc2dc');
  c.fillStyle = bgc;
  circ(c, -w / 2 + 12, -11, 10); c.fill();
  circ(c, w / 2 - 12, -12, 9); c.fill();
  circ(c, w / 2 - 24, 11, 7); c.fill();
  rr(c, -w / 2, -17, w, 34, 17); c.fill();
  c.strokeStyle = edge; c.lineWidth = near ? 4 : 3; rr(c, -w / 2, -17, w, 34, 17); c.stroke();
  c.beginPath(); c.moveTo(-9, 16); c.lineTo(0, 29); c.lineTo(9, 16); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-9, 17); c.lineTo(0, 29); c.lineTo(9, 17); c.stroke();
  txt(c, label, 0, 2, font, night ? '#ffe3f0' : '#463a7c');
  c.restore();
}

/* ───────── 이미지 로더 ───────── */
var IMG = {};
function loadImg(src){
  if(!src) return null;
  if(!IMG[src]){
    var im = new Image();
    im.src = src;
    IMG[src] = im;
  }
  return IMG[src];
}

/* ───────── 월드 상태 ───────── */
var W = {
  active: false, raf: 0, last: 0, t: 0,
  vw: 800, vh: 400, dpr: 1,
  cam: { x: START.x, y: START.y, zoom: 1 },
  player: { x: START.x, y: START.y, vx: 0, vy: 0, face: 1, moving: false, walkT: 0, hop: -1 },
  pet: { x: START.x - 40, y: START.y + 10 },
  keys: {}, joy: { x: 0, y: 0 },
  target: null, ripples: [], particles: [], balloons: [], wordDeck: [], deckI: 0,
  near: null, hint: null, stuckT: 0,
  popupOpen: false, menuOpen: false, roomOpen: false, lastStudy: 0, eqT: 0,
  avatarSrc: 'sprite_bora.png', petItem: null, vehItem: null, petStrong: false, strongAny: false, speed: 210
};
var STUDY = ['quiz', 'write', 'space', 'talk', 'talkplay', 'story'];

function getNick(){
  if(window.MT2 && MT2.state) return MT2.state.nick || (MT2.state.char === 'robin' ? '로빈' : '보라');
  return '보라';
}
function speedFor(veh){
  if(!veh) return 210;
  var tier = veh.tier || 'common';
  if(tier === 'common') return 260;
  if(tier === 'special') return 280;
  if(tier === 'rare') return 320;
  if(tier === 'legend' || tier === 'myth') return 390;
  return 210;
}
function refreshEquip(){
  if(!window.MT2) return;
  var st = MT2.state || {};
  var pet = MT2.getEquippedCompanion ? MT2.getEquippedCompanion('pet') : null;
  var veh = MT2.getEquippedCompanion ? MT2.getEquippedCompanion('veh') : null;
  if((pet && pet.id) !== (W.petItem && W.petItem.id)){ W.petItem = pet || null; if(pet) loadImg(pet.img); }
  if((veh && veh.id) !== (W.vehItem && W.vehItem.id)){ W.vehItem = veh || null; if(veh) loadImg(veh.img); }
  W.petStrong = !!(pet && MT2.isStrongCompanion && MT2.isStrongCompanion('pet', pet));
  var vehStrong = !!(veh && MT2.isStrongCompanion && MT2.isStrongCompanion('veh', veh));
  W.strongAny = W.petStrong || vehStrong;
  W.speed = speedFor(veh);
  W.avatarSrc = (st.char === 'robin') ? 'sprite_robin.png' : 'sprite_bora.png';
  loadImg(W.avatarSrc);
  /* 전신 스프라이트·원경 일러스트 미리 불러 두기 */
  loadImg('sprite_bora.png'); loadImg('sprite_robin.png');
  loadImg('img_day.jpg'); loadImg('img_night.jpg');
}

/* ───────── 풍선 ───────── */
function shuffleDeck(a){
  for(var i = a.length - 1; i > 0; i--){
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function makeDeck(){
  W.wordDeck = [];
  for(var i = 0; i < WORDS.length; i++) W.wordDeck.push(i);
  shuffleDeck(W.wordDeck);
  W.deckI = 0;
}
function nextWord(){
  if(!W.wordDeck.length) makeDeck();
  for(var t = 0; t < WORDS.length; t++){
    if(W.deckI >= W.wordDeck.length){ makeDeck(); }
    var idx = W.wordDeck[W.deckI++];
    var used = false;
    for(var i = 0; i < W.balloons.length; i++){
      if(W.balloons[i].wi === idx && W.balloons[i].respawn <= 0){ used = true; break; }
    }
    if(!used) return idx;
  }
  return W.wordDeck[0] || 0;
}
function findBalloonSpot(minFromPlayer){
  var r = rng((Math.floor((window.performance && performance.now ? performance.now() : Date.now()) * 7) ^ (W.balloons.length * 7919)) | 0);
  for(var i = 0; i < 100; i++){
    var x = 110 + r() * (WW - 220), y = 340 + r() * (WH - 470);
    if(!balloonSpot(x, y)) continue;
    if(hyp(x - W.player.x, y - W.player.y) < (minFromPlayer || 240)) continue;
    var ok = true;
    for(var j = 0; j < W.balloons.length; j++){
      var b = W.balloons[j];
      if(b.respawn <= 0 && hyp(x - b.x, y - b.y) < 120){ ok = false; break; }
    }
    if(ok) return { x: x, y: y };
  }
  return { x: 640 + r() * 1500, y: 400 + r() * 700 };
}
function initBalloons(){
  W.balloons = [];
  makeDeck();
  for(var i = 0; i < 12; i++){
    var spot = findBalloonSpot(250);
    var wi = nextWord();
    W.balloons.push({ wi: wi, x: spot.x, y: spot.y, phase: i * 1.73, ci: (i + Math.floor(Math.random() * 3)) % BALLOON_COLORS.length, respawn: -1 });
  }
}

/* ───────── 파티클·물결 ───────── */
function addParticle(p){ if(W.particles.length < 280) W.particles.push(p); }
function burst(x, y, colors, n, power){
  for(var i = 0; i < n; i++){
    var a = Math.random() * TAU, sp = 40 + Math.random() * (power || 170);
    addParticle({
      type: Math.random() < 0.42 ? 'star' : 'dot', x: x, y: y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, g: 170,
      life: 0.55 + Math.random() * 0.35, max: 0.9,
      size: (Math.random() < 0.42 ? 8 : 2.5) + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}
function updateFx(dt){
  for(var i = W.ripples.length - 1; i >= 0; i--){
    var r = W.ripples[i]; r.age += dt;
    if(r.age >= r.max) W.ripples.splice(i, 1);
  }
  for(var j = W.particles.length - 1; j >= 0; j--){
    var q = W.particles[j];
    q.life -= dt;
    if(q.life <= 0){ W.particles.splice(j, 1); continue; }
    q.x += q.vx * dt; q.y += q.vy * dt;
    q.vy += (q.g || 0) * dt;
    q.vx *= (1 - 1.1 * dt);
  }
}

/* ───────── 사운드: 영어 단어 발음 1회 ───────── */
function speakWord(w){
  try{
    if(typeof window.speechSynthesis === 'undefined' || typeof window.SpeechSynthesisUtterance === 'undefined') return;
    var u = new window.SpeechSynthesisUtterance(String(w).toLowerCase());
    u.lang = 'en-US'; u.rate = 0.82; u.pitch = 1.15; u.volume = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }catch(e){}
}

function popBalloon(b){
  var w = WORDS[b.wi], col = BALLOON_COLORS[b.ci];
  b.respawn = W.t + 0.65;
  var bx = b.x, by = b.y - 52;
  burst(bx, by, [col[0], col[1], '#ffffff', '#fff3c4'], 20, 190);
  addParticle({ type: 'emoji', x: bx, y: by - 8, vx: 0, vy: -46, g: 0, life: 0.95, max: 0.95, size: 32, color: col[2], txt: w[0] });
  W.ripples.push({ x: b.x, y: b.y, age: 0, max: 0.5, col: col[1] });
  /* 하루 풍선 코인 상한 20코인 */
  var ds = todayStr();
  if(LSW.get('mt2.balloon.date', '') !== ds){ LSW.set('mt2.balloon.date', ds); LSW.set('mt2.balloon.coins', '0'); }
  var got = parseInt(LSW.get('mt2.balloon.coins', '0'), 10) || 0;
  if(got < 20){
    LSW.set('mt2.balloon.coins', String(got + 1));
    if(window.MT2 && MT2.addCoins) MT2.addCoins(1, w[0] + ' · ' + w[1] + '!');
    else toast(w[0] + ' · ' + w[1] + '! +1코인');
  } else {
    toast(w[0] + ' · ' + w[1] + '! 오늘 풍선 코인은 다 모았어 (내일 또 +20🪙)', 1900);
    sfx('pop');
  }
  speakWord(w[0]);
}

/* ───────── 점프 ───────── */
function doJump(){
  if(!W.active || W.popupOpen || W.menuOpen || W.roomOpen) return;
  var p = W.player;
  if(p.hop >= 0) return;
  p.hop = 0;
  sfx('pop');
  W.ripples.push({ x: p.x, y: p.y, age: 0, max: 0.55, col: 'rgba(255,255,255,.9)' });
  for(var i = 0; i < 10; i++){
    addParticle({
      type: i % 2 ? 'star' : 'dot', x: p.x + (Math.random() - 0.5) * 36, y: p.y + (Math.random() - 0.5) * 12,
      vx: (Math.random() - 0.5) * 170, vy: -70 - Math.random() * 150, g: 250,
      life: 0.62, max: 0.62, size: i % 2 ? 9 + Math.random() * 8 : 3 + Math.random() * 3,
      color: i % 2 ? '#fff3a8' : '#ffc2dc'
    });
  }
}

/* ───────── 충돌 ───────── */
function collide(nx, ny){
  nx = clamp(nx, 64, WW - 64);
  ny = clamp(ny, 296, WH - 56);
  var sx = streamX(ny);
  var inBridge = Math.abs(ny - BRIDGE_Y) < 48;
  if(Math.abs(nx - sx) < 52){
    if(inBridge){ ny = clamp(ny, BRIDGE_Y - 48, BRIDGE_Y + 48); }
    else { nx = sx + (nx >= sx ? 52 : -52); }
  }
  for(var i = 0; i < PLACES.length; i++){
    var p = PLACES[i];
    var cx = p.x, cy = p.y - 76, r = 58;
    var dx = nx - cx, dy = ny - cy, d = hyp(dx, dy);
    if(d < r){
      if(d < 0.01){ nx = cx; ny = cy + r; }
      else { nx = cx + dx / d * r; ny = cy + dy / d * r; }
    }
  }
  return [nx, ny];
}

/* ───────── 접근한 명소 표시 ───────── */
function setNear(p){
  if(W.near === p) return;
  W.near = p;
  if(!enterBtn) return;
  if(p){
    enterBtn.textContent = p.emoji + ' ' + p.name + ' · 들어가기!';
    enterBtn.classList.remove('hidden');
  } else {
    enterBtn.classList.add('hidden');
  }
}
function openPlace(p){
  if(!p || W.popupOpen) return;
  W.target = null;
  sfx('pop');
  openScreen(p.screen);
}

/* ───────── 업데이트 ───────── */
function update(dt){
  var p = W.player;

  W.eqT += dt;
  if(W.eqT > 0.5){ W.eqT = 0; refreshEquip(); }

  if(!W.popupOpen && !W.menuOpen && !W.roomOpen && !document.hidden && W.lastStudy && (Date.now() - W.lastStudy >= 150000)){
    showStudyPopup();
  }

  var mx = 0, my = 0;
  if(!W.popupOpen && !W.menuOpen && !W.roomOpen){
    var k = W.keys;
    if(k['ArrowLeft'] || k['a'] || k['A']) mx -= 1;
    if(k['ArrowRight'] || k['d'] || k['D']) mx += 1;
    if(k['ArrowUp'] || k['w'] || k['W']) my -= 1;
    if(k['ArrowDown'] || k['s'] || k['S']) my += 1;
    if(Math.abs(W.joy.x) > 0.12 || Math.abs(W.joy.y) > 0.12){ mx += W.joy.x; my += W.joy.y; }
    if(Math.abs(mx) + Math.abs(my) > 0.05){
      W.target = null;
    } else if(W.target){
      var tdx = W.target.x - p.x, tdy = W.target.y - p.y;
      var td = hyp(tdx, tdy);
      if(td < 9){ W.target = null; }
      else { mx = tdx / td; my = tdy / td; }
    }
  } else {
    W.target = null;
  }
  var ml = hyp(mx, my);
  if(ml > 1){ mx /= ml; my /= ml; }

  var sp = W.speed;
  var acc = 1 - Math.exp(-dt * 14);
  p.vx = lerp(p.vx, mx * sp, acc);
  p.vy = lerp(p.vy, my * sp, acc);
  if(Math.abs(p.vx) < 4) p.vx = 0;
  if(Math.abs(p.vy) < 4) p.vy = 0;

  var col = collide(p.x + p.vx * dt, p.y + p.vy * dt);
  var moved = hyp(col[0] - p.x, col[1] - p.y);
  p.x = col[0]; p.y = col[1];

  if(W.target){
    if(moved < sp * dt * 0.25){ W.stuckT += dt; if(W.stuckT > 0.45){ W.target = null; W.stuckT = 0; } }
    else W.stuckT = 0;
  } else W.stuckT = 0;

  p.moving = moved > sp * dt * 0.3 && (Math.abs(p.vx) + Math.abs(p.vy) > 30);
  if(p.moving) p.walkT += dt;
  if(Math.abs(p.vx) > 25) p.face = p.vx < 0 ? -1 : 1;

  if(p.hop >= 0){
    p.hop += dt / 0.58;
    if(p.hop >= 1){
      p.hop = -1;
      W.ripples.push({ x: p.x, y: p.y, age: 0, max: 0.45, col: 'rgba(255,255,255,.85)' });
      for(var s = 0; s < 6; s++){
        addParticle({ type: 'star', x: p.x + (Math.random() - 0.5) * 30, y: p.y - 4, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 60, g: 180, life: 0.45, max: 0.45, size: 8 + Math.random() * 5, color: '#fff3a8' });
      }
    }
  }

  if(W.petItem){
    var tx = p.x - p.face * 40, ty = p.y + 10;
    var ddx = tx - W.pet.x, ddy = ty - W.pet.y;
    var pd = hyp(ddx, ddy);
    if(pd > 620){ W.pet.x = tx; W.pet.y = ty; }
    else if(pd > 1.5){
      var step = Math.min(pd, (70 + pd * 3.4) * dt);
      W.pet.x += ddx / pd * step;
      W.pet.y += ddy / pd * step;
    }
  }

  for(var i = 0; i < W.balloons.length; i++){
    var b = W.balloons[i];
    if(b.respawn > 0){
      if(W.t >= b.respawn){
        var spot = findBalloonSpot(280);
        b.x = spot.x; b.y = spot.y; b.wi = nextWord(); b.respawn = -1; b.phase = Math.random() * 6;
      }
      continue;
    }
    if(!W.popupOpen && hyp(p.x - b.x, p.y - b.y) < 42) popBalloon(b);
  }

  updateFx(dt);
  roomTick(dt);

  var best = null, bestD = 96;
  for(var j = 0; j < PLACES.length; j++){
    var pl = PLACES[j];
    var d2 = hyp(p.x - pl.x, p.y - pl.y);
    if(d2 < bestD){ bestD = d2; best = pl; }
  }
  setNear(best);

  if(W.hint && W.hint.until < W.t) W.hint = null;

  var z = W.cam.zoom, hw = W.vw / 2 / z, hh = W.vh / 2 / z;
  var cx = WW <= hw * 2 ? WW / 2 : clamp(p.x, hw, WW - hw);
  var cy = WH <= hh * 2 ? WH / 2 : clamp(p.y - 24, hh, WH - hh);
  var cf = 1 - Math.exp(-dt * 7);
  W.cam.x = lerp(W.cam.x, cx, cf);
  W.cam.y = lerp(W.cam.y, cy, cf);
}

/* ───────── 그리기: 동적 지면 ───────── */
function drawPadPulses(c, left, top, right, bottom, night, t){
  for(var i = 0; i < PLACES.length; i++){
    var p = PLACES[i];
    if(p.x < left - 120 || p.x > right + 120 || p.y < top - 20 || p.y > bottom + 120) continue;
    for(var k = 0; k < 2; k++){
      var f = (t * 0.55 + k * 0.5 + i * 0.13) % 1;
      c.globalAlpha = (1 - f) * 0.6;
      c.strokeStyle = p.color; c.lineWidth = 4;
      ell(c, p.x, p.y, 56 + f * 34, 23 + f * 14); c.stroke();
    }
    c.globalAlpha = 1;
  }
}
function drawStreamSparkles(c, left, top, right, bottom, night, t){
  var y0 = Math.max(0, Math.floor(top / 44) * 44);
  for(var y = y0; y < bottom + 44; y += 44){
    var sx = streamX(y);
    if(sx < left - 60 || sx > right + 60) continue;
    for(var k = 0; k < 2; k++){
      var a = Math.abs(Math.sin(t * 1.6 + y * 0.05 + k * 2.1));
      var px = sx + Math.sin(y * 0.7 + k * 3 + t * 0.4) * 22, py = y + k * 22 + 10;
      c.fillStyle = night ? 'rgba(200,225,255,' + (0.25 + a * 0.6).toFixed(2) + ')' : 'rgba(255,255,255,' + (0.25 + a * 0.65).toFixed(2) + ')';
      if(k === 0){ circ(c, px, py, 2.4 + a * 1.6); c.fill(); }
      else { starPath(c, px, py, 3.5 + a * 3, 4, 1.1); c.fill(); }
    }
  }
}
function drawCloudShadows(c, left, top, right, bottom, night, t){
  for(var i = 0; i < 4; i++){
    var x = ((t * 14 + i * 720) % (WW + 700)) - 300;
    var y = 420 + i * 290;
    if(y < top - 120 || y > bottom + 120) continue;
    c.fillStyle = night ? 'rgba(4,8,34,.20)' : 'rgba(70,110,70,.07)';
    ell(c, x, y, 190, 74); c.fill();
    ell(c, x + 120, y + 30, 130, 52); c.fill();
  }
}

/* ───────── 그리기: 풍선·캐릭터·펫·탈것 ───────── */
function drawBalloon(c, b, night, t){
  var w = WORDS[b.wi], col = BALLOON_COLORS[b.ci];
  var bob = Math.sin(t * 1.6 + b.phase) * 7;
  var sway = Math.sin(t * 0.9 + b.phase * 1.3) * 6;
  var cx = b.x + sway, cy = b.y - 52 + bob;
  c.fillStyle = 'rgba(30,30,80,.16)'; ell(c, b.x, b.y + 4, 16, 6); c.fill();
  c.strokeStyle = night ? 'rgba(210,220,255,.75)' : 'rgba(255,255,255,.95)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(cx, cy + 34); c.quadraticCurveTo(cx + 10, cy + 56, b.x, b.y + 2); c.stroke();
  c.save();
  c.shadowColor = night ? 'rgba(160,190,255,.5)' : 'rgba(120,120,180,.3)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
  ell(c, cx, cy, 31, 36);
  c.fillStyle = radGrad(c, cx - 10, cy - 12, 4, cx, cy, 40, [[0, '#ffffff'], [0.35, col[0]], [1, col[1]]]); c.fill();
  c.restore();
  c.strokeStyle = col[2]; c.lineWidth = 2.5; ell(c, cx, cy, 31, 36); c.stroke();
  c.fillStyle = col[1];
  c.beginPath(); c.moveTo(cx - 6, cy + 35); c.lineTo(cx + 6, cy + 35); c.lineTo(cx, cy + 44); c.closePath(); c.fill();
  c.save(); c.translate(cx - 13, cy - 17); c.rotate(-0.5); c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, 0, 0, 6, 11); c.fill(); c.restore();
  var en = w[0], kr = w[1];
  var fs = en.length >= 9 ? 12 : (en.length >= 7 ? 14 : 16);
  txt(c, en, cx, cy - 6, 'bold ' + fs + 'px ' + FONT_JUA, col[2]);
  txt(c, kr, cx, cy + 13, 'bold 11px ' + FONT_JUA, 'rgba(60,50,90,.9)');
}

function drawPlayer(c, night, t){
  var p = W.player;
  var hopOff = p.hop >= 0 ? Math.sin(Math.PI * p.hop) * 30 : 0;
  var walk = p.moving ? Math.sin(p.walkT * 11) : 0;
  var bounce = p.moving ? Math.abs(Math.sin(p.walkT * 11)) * 7 : Math.sin(t * 2.2) * 1.6;
  var waddle = p.moving ? walk * 0.075 : Math.sin(t * 1.6) * 0.018;
  /* 땅에 부드러운 타원 그림자 (점프하면 작아지고 옅어진다) */
  c.fillStyle = 'rgba(34,26,84,' + (0.27 - (hopOff / 30) * 0.13).toFixed(2) + ')';
  ell(c, p.x, p.y + 2, 26 - hopOff * 0.18, 8.5 - hopOff * 0.05); c.fill();
  if(!night){
    c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, p.x, p.y + 1, 15 - hopOff * 0.12, 4.5 - hopOff * 0.03); c.fill();
  }
  var feetY = p.y - hopOff - bounce;
  var im = loadImg(W.avatarSrc);
  var drawn = false;
  if(im && im.complete && im.naturalWidth){
    /* 전신 투명 스프라이트: 발바닥을 지면에 붙이고, 걸으면 통통 튀며 좌우로 살짝 기운다 */
    var iw = im.naturalWidth, ih = im.naturalHeight;
    var SH = 104, SW = SH * iw / ih;
    c.save();
    c.translate(p.x, feetY);
    if(p.face < 0) c.scale(-1, 1);
    c.rotate(waddle);
    c.shadowColor = night ? 'rgba(186,204,255,.9)' : 'rgba(255,252,240,.95)';
    c.shadowBlur = night ? 18 : 10;
    c.drawImage(im, -SW / 2, -SH, SW, SH);
    c.restore();
    drawn = true;
  }
  if(!drawn){
    /* 스프라이트 로드 전 임시 그래픽 */
    c.save();
    c.shadowColor = night ? 'rgba(190,205,255,.9)' : 'rgba(255,255,255,.95)'; c.shadowBlur = night ? 16 : 8;
    circ(c, p.x, feetY - 52, 34); c.fillStyle = night ? 'rgba(240,243,255,.96)' : '#ffffff'; c.fill();
    c.restore();
    c.strokeStyle = night ? '#a9b4ff' : '#ffc2dc'; c.lineWidth = 4; circ(c, p.x, feetY - 52, 34); c.stroke();
    txt(c, '🙂', p.x, feetY - 51, '30px sans-serif', '#ff9cc4');
  }
  /* 머리 꼭대기 기준: 👑 왕관은 머리 위에, 구름 이름표는 그 위에 */
  var headTop = feetY - 104;
  if(W.strongAny) txt(c, '👑', p.x, headTop + 2 + Math.sin(t * 3) * 2, '22px sans-serif', '#ffd36e', 'rgba(255,248,220,.92)', 4);
  drawNameCloud(c, p.x, headTop - (W.strongAny ? 30 : 22), getNick() + ' ♥★', night, true, t);
}

/* 구름 이름표: 본인은 핑크/하늘, 다른 가족·친구는 민트·라벤더 글로우 */
function drawNameCloud(c, x, ty, nm, night, isSelf, t){
  c.font = 'bold 15px ' + FONT_JUA;
  var tw = Math.max(isSelf ? 74 : 54, c.measureText(nm).width + 30);
  c.save();
  if(!isSelf){
    c.shadowColor = night ? 'rgba(120,240,210,.9)' : 'rgba(70,214,176,.8)';
    c.shadowBlur = 12;
  }
  c.fillStyle = isSelf ? (night ? 'rgba(46,50,120,.92)' : 'rgba(255,255,255,.95)') : (night ? 'rgba(42,86,110,.95)' : 'rgba(236,255,248,.96)');
  circ(c, x - tw / 2 + 13, ty - 11, 10); c.fill();
  circ(c, x + tw / 2 - 13, ty - 12, 9); c.fill();
  circ(c, x + tw / 2 - 24, ty + 10, 7); c.fill();
  rr(c, x - tw / 2, ty - 16, tw, 32, 16); c.fill();
  c.restore();
  c.strokeStyle = isSelf ? (night ? '#8f96ec' : '#ffc2dc') : (night ? '#7ae3c2' : '#6fdcb8');
  c.lineWidth = 3;
  rr(c, x - tw / 2, ty - 16, tw, 32, 16); c.stroke();
  txt(c, nm, x, ty + 1, 'bold 15px ' + FONT_JUA, isSelf ? (night ? '#ffe3f0' : '#e0558a') : (night ? '#d8fff2' : '#0f7a5c'));
}

function drawPet(c, night, t){
  if(!W.petItem) return;
  drawPetAt(c, W.pet.x, W.pet.y, W.petItem, W.petStrong, night, t);
}

function drawPetAt(c, sx, sy, it, strong, night, t){
  var bob = Math.sin(t * 3 + 1) * 3;
  c.fillStyle = 'rgba(30,30,80,.20)'; ell(c, sx, sy + 2, 13, 5); c.fill();
  var cy = sy - 26 - bob;
  if(it.tier === 'legend' || it.tier === 'myth'){
    c.fillStyle = radGrad(c, sx, cy, 3, sx, cy, 32, [[0, it.tier === 'myth' ? 'rgba(200,170,255,.55)' : 'rgba(255,225,140,.55)'], [1, 'rgba(255,255,255,0)']]);
    circ(c, sx, cy, 32); c.fill();
  }
  circ(c, sx, cy, 16); c.fillStyle = night ? 'rgba(250,250,255,.94)' : '#ffffff'; c.fill();
  c.strokeStyle = it.tier === 'myth' ? '#b89cff' : (it.tier === 'legend' ? '#ffd36e' : '#cfe3ff'); c.lineWidth = 2.5; c.stroke();
  var im = loadImg(it.img);
  if(im && im.complete && im.naturalWidth){
    c.save(); circ(c, sx, cy, 14); c.clip();
    c.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight, sx - 14, cy - 14, 28, 28);
    c.restore();
  }
  if(strong){
    txt(c, '👑', sx + 8, cy - 21 + Math.sin(t * 4) * 2, '12px sans-serif', '#ffd36e', 'rgba(255,255,255,.85)', 3);
    for(var i = 0; i < 3; i++){
      var a = t * 2 + i * 2.1;
      txt(c, '✦', sx + Math.cos(a) * 21, cy + Math.sin(a * 1.3) * 17, '9px sans-serif', 'rgba(255,240,170,' + (0.5 + 0.5 * Math.sin(a * 2)).toFixed(2) + ')');
    }
  }
}

function drawVeh(c, night, t){
  if(!W.vehItem) return;
  var pl = W.player;
  var hopOff = pl.hop >= 0 ? Math.sin(Math.PI * pl.hop) * 30 : 0;
  drawVehAt(c, pl.x + pl.face * 32, pl.y, W.vehItem, pl.face, pl.moving, hopOff, night, t);
}

function drawVehAt(c, vx, groundY, it, face, moving, hopOff, night, t){
  var wob = moving ? Math.sin(t * 13) * 2 : Math.sin(t * 2.5) * 1.5;
  var vy = groundY - 15 - hopOff + wob;
  c.fillStyle = 'rgba(30,30,80,.18)'; ell(c, vx, groundY + 4, 14, 5); c.fill();
  circ(c, vx, vy, 17); c.fillStyle = 'rgba(255,255,255,.94)'; c.fill();
  c.strokeStyle = it.tier === 'legend' ? '#ffd36e' : (it.tier === 'rare' ? '#ffb7da' : '#cfe3ff'); c.lineWidth = 2.5; c.stroke();
  var im = loadImg(it.img);
  if(im && im.complete && im.naturalWidth){
    c.save(); circ(c, vx, vy, 15); c.clip();
    c.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight, vx - 15, vy - 15, 30, 30);
    c.restore();
  }
  if(moving && (it.tier === 'rare' || it.tier === 'legend' || it.tier === 'myth')){
    for(var i = 0; i < 3; i++){
      c.fillStyle = 'rgba(255,255,255,.55)';
      circ(c, vx - face * (18 + i * 7), vy + 4 + Math.sin(t * 9 + i) * 3, 2.6 - i * 0.5); c.fill();
    }
  }
}

/* 다른 가족·친구: 본인과 같은 전신 스프라이트 + 펫·탈것 + 왕관 + 민트 구름 이름표 */
function drawPeer(c, q, night, t){
  var petIt = q.pet ? findPetItem(q.pet) : null;
  var vehIt = q.veh ? findVehItem(q.veh) : null;
  var petStrong = !!(petIt && (petIt.tier === 'legend' || petIt.tier === 'myth'));
  var vehStrong = !!(vehIt && (vehIt.tier === 'legend' || vehIt.id === 'car'));
  var strong = petStrong || vehStrong;
  var px = q.dx, py = q.dy;
  var hopOff = q.hop >= 0 ? Math.sin(Math.PI * q.hop) * 30 : 0;
  var walk = q.moving ? Math.sin(q.walkT * 11) : 0;
  var bounce = q.moving ? Math.abs(Math.sin(q.walkT * 11)) * 7 : Math.sin(t * 2.2 + q.phase) * 1.6;
  var waddle = q.moving ? walk * 0.075 : Math.sin(t * 1.6 + q.phase) * 0.018;
  if(vehIt) drawVehAt(c, px + q.face * 32, py, vehIt, q.face, q.moving, hopOff, night, t);
  c.fillStyle = 'rgba(34,26,84,' + (0.27 - (hopOff / 30) * 0.13).toFixed(2) + ')';
  ell(c, px, py + 2, 26 - hopOff * 0.18, 8.5 - hopOff * 0.05); c.fill();
  if(!night){
    c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, px, py + 1, 15 - hopOff * 0.12, 4.5 - hopOff * 0.03); c.fill();
  }
  var feetY = py - hopOff - bounce;
  var im = loadImg(q.char === 'robin' ? 'sprite_robin.png' : 'sprite_bora.png');
  var drawn = false;
  if(im && im.complete && im.naturalWidth){
    var iw = im.naturalWidth, ih = im.naturalHeight;
    var SH = 104, SW = SH * iw / ih;
    c.save();
    c.translate(px, feetY);
    if(q.face < 0) c.scale(-1, 1);
    c.rotate(waddle);
    c.shadowColor = night ? 'rgba(150,245,220,.95)' : 'rgba(110,235,200,.9)';
    c.shadowBlur = night ? 20 : 12;
    c.drawImage(im, -SW / 2, -SH, SW, SH);
    c.restore();
    drawn = true;
  }
  if(!drawn){
    c.save();
    c.shadowColor = night ? 'rgba(170,255,230,.9)' : 'rgba(120,235,200,.9)'; c.shadowBlur = night ? 16 : 8;
    circ(c, px, feetY - 52, 34); c.fillStyle = night ? 'rgba(240,255,250,.96)' : '#ffffff'; c.fill();
    c.restore();
    c.strokeStyle = night ? '#7ae3c2' : '#6fdcb8'; c.lineWidth = 4; circ(c, px, feetY - 52, 34); c.stroke();
    txt(c, '🙂', px, feetY - 51, '30px sans-serif', '#2ebf97');
  }
  if(petIt) drawPetAt(c, px - q.face * 40, py + 10, petIt, petStrong, night, t);
  var headTop = feetY - 104;
  if(strong) txt(c, '👑', px, headTop + 2 + Math.sin(t * 3 + q.phase) * 2, '22px sans-serif', '#ffd36e', 'rgba(255,248,220,.92)', 4);
  drawNameCloud(c, px, headTop - (strong ? 30 : 22), q.name || '친구', night, false, t);
}

function drawParticles(c){
  for(var i = 0; i < W.particles.length; i++){
    var q = W.particles[i];
    var al = clamp(q.life / q.max, 0, 1);
    c.globalAlpha = al;
    if(q.type === 'dot'){
      c.fillStyle = q.color; circ(c, q.x, q.y, q.size * (0.5 + al * 0.6)); c.fill();
    } else if(q.type === 'star'){
      c.fillStyle = q.color; starPath(c, q.x, q.y, q.size * (0.5 + al * 0.6), 4, q.size * 0.28); c.fill();
    } else if(q.type === 'emoji'){
      txt(c, q.txt, q.x, q.y, 'bold ' + Math.round(q.size) + 'px ' + FONT_JUA, q.color, 'rgba(60,50,110,.6)', 5);
    }
  }
  c.globalAlpha = 1;
}
function drawRipples(c){
  for(var i = 0; i < W.ripples.length; i++){
    var r = W.ripples[i];
    var k = clamp(r.age / r.max, 0, 1);
    c.globalAlpha = (1 - k) * 0.85;
    c.strokeStyle = r.col || 'rgba(255,255,255,.9)';
    c.lineWidth = 4 - k * 2;
    ell(c, r.x, r.y, 12 + k * 44, 5 + k * 19); c.stroke();
    c.globalAlpha = 1;
  }
}
function drawHint(c, night, t){
  if(!W.hint) return;
  var hp = W.hint.p;
  var pulse = 1 + Math.sin(t * 5) * 0.08;
  c.save();
  c.strokeStyle = 'rgba(255,214,90,.95)'; c.lineWidth = 5;
  ell(c, hp.x, hp.y, 64 * pulse, 26 * pulse); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2;
  ell(c, hp.x, hp.y, 76 * pulse, 31 * pulse); c.stroke();
  c.restore();
  var dx = hp.x - W.player.x, dy = hp.y - W.player.y;
  var d = hyp(dx, dy);
  if(d > 170){
    var ux = dx / d, uy = dy / d;
    var ax = W.player.x + ux * 96, ay = (W.player.y - 56) + uy * 96 + Math.sin(t * 6) * 4;
    c.save(); c.translate(ax, ay); c.rotate(Math.atan2(uy, ux));
    c.beginPath(); c.moveTo(16, 0); c.lineTo(-10, -10); c.lineTo(-4, 0); c.lineTo(-10, 10); c.closePath();
    c.fillStyle = '#ffd35e'; c.fill(); c.strokeStyle = '#c98f1e'; c.lineWidth = 2.5; c.stroke();
    c.restore();
  }
}

function hexAlpha(hex, a){
  var h = String(hex || '#ffffff').replace('#', '');
  if(h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  var r = parseInt(h.slice(0, 2), 16) || 255, g = parseInt(h.slice(2, 4), 16) || 255, b = parseInt(h.slice(4, 6), 16) || 255;
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
function drawGlowLayer(c, left, top, right, bottom, t){
  for(var i = 0; i < SCENERY.length; i++){
    var o = SCENERY[i];
    if(o.kind !== 'lamp') continue;
    if(o.x < left - 160 || o.x > right + 160 || o.y < top - 40 || o.y > bottom + 220) continue;
    var lx = o.x + 11 * o.s, ly = o.y - 82 * o.s, rad = 120 * o.s;
    c.fillStyle = radGrad(c, lx, ly, 2, lx, ly, rad, [[0, 'rgba(255,214,130,.46)'], [0.4, 'rgba(255,200,110,.14)'], [1, 'rgba(255,200,110,0)']]);
    circ(c, lx, ly, rad); c.fill();
  }
  for(var j = 0; j < PLACES.length; j++){
    var p = PLACES[j];
    if(p.x < left - 240 || p.x > right + 240 || p.y < top - 60 || p.y > bottom + 300) continue;
    c.fillStyle = radGrad(c, p.x, p.y - 76, 8, p.x, p.y - 76, 150, [[0, 'rgba(255,214,140,.15)'], [1, 'rgba(255,214,140,0)']]);
    circ(c, p.x, p.y - 76, 150); c.fill();
    c.fillStyle = radGrad(c, p.x, p.y, 4, p.x, p.y, 92, [[0, hexAlpha(p.glow, 0.20)], [1, hexAlpha(p.glow, 0)]]);
    ell(c, p.x, p.y, 92, 42); c.fill();
  }
  var bx = streamX(BRIDGE_Y), by = BRIDGE_Y;
  if(bx > left - 180 && bx < right + 180 && by > top - 120 && by < bottom + 120){
    c.fillStyle = radGrad(c, bx, by, 10, bx, by, 150, [[0, 'rgba(130,225,255,.30)'], [1, 'rgba(130,225,255,0)']]);
    ell(c, bx, by, 150, 120); c.fill();
  }
  for(var k = 0; k < W.balloons.length; k++){
    var b = W.balloons[k];
    if(b.respawn > 0) continue;
    if(b.x < left - 80 || b.x > right + 80 || b.y < top - 140 || b.y > bottom + 100) continue;
    var col = BALLOON_COLORS[b.ci];
    c.fillStyle = radGrad(c, b.x, b.y - 52, 3, b.x, b.y - 52, 58, [[0, hexAlpha(col[1], 0.20)], [1, hexAlpha(col[1], 0)]]);
    circ(c, b.x, b.y - 52, 58); c.fill();
  }
  c.fillStyle = radGrad(c, W.player.x, W.player.y - 52, 4, W.player.x, W.player.y - 52, 72, [[0, 'rgba(200,220,255,.16)'], [1, 'rgba(200,220,255,0)']]);
  circ(c, W.player.x, W.player.y - 52, 72); c.fill();
  var rs = rng(808);
  for(var s = 0; s < 28; s++){
    var sx = rs() * WW, sy = 18 + rs() * 172;
    var tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + s * 1.9));
    if(sx > left - 20 && sx < right + 20 && sy > top - 20 && sy < bottom + 20){
      starPath(c, sx, sy, 5 + 3 * tw, 4, 1.4);
      c.fillStyle = 'rgba(255,250,220,' + (tw * 0.9).toFixed(2) + ')'; c.fill();
    }
  }
  var rf = rng(404);
  for(var f = 0; f < 34; f++){
    var fx0 = rf() * WW, fy0 = 320 + rf() * (WH - 380), ph = rf() * 6;
    var fx = fx0 + Math.sin(t * 0.5 + ph) * 46, fy = fy0 + Math.cos(t * 0.42 + ph * 1.7) * 32;
    if(fx < left - 20 || fx > right + 20 || fy < top - 20 || fy > bottom + 20) continue;
    var al = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + ph * 2));
    c.fillStyle = radGrad(c, fx, fy, 0, fx, fy, 10, [[0, 'rgba(230,255,170,' + (al * 0.6).toFixed(2) + ')'], [1, 'rgba(230,255,170,0)']]);
    circ(c, fx, fy, 10); c.fill();
    c.fillStyle = 'rgba(250,255,210,' + (al * 0.9).toFixed(2) + ')'; circ(c, fx, fy, 2.2); c.fill();
  }
}

function drawFloatingClouds(c, vw, vh, t, night){
  c.save();
  c.globalAlpha = night ? 0.07 : 0.26;
  for(var i = 0; i < 3; i++){
    var span = vw + 420;
    var x = ((t * (7 + i * 2) + i * 310) % span) - 210;
    var y = 12 + (i % 2) * 30 + 12 * i;
    cloudBlob(c, x, y, 0.62 + (i % 3) * 0.14, night ? '#c6d0ff' : '#ffffff');
  }
  c.restore();
}

/* ───────── 미니맵 레이더 ───────── */
var MM_SC = 0.093333;
function drawMini(){
  if(!miniCtx) return;
  var c = miniCtx, MW = 240, MH = 164;
  var mw = WW * MM_SC, mh = WH * MM_SC, ox = (MW - mw) / 2, oy = (MH - mh) / 2;
  var night = document.body.classList.contains('night');
  c.clearRect(0, 0, MW, MH);
  rr(c, ox, oy, mw, mh, 12);
  c.fillStyle = night ? 'rgba(40,50,120,.55)' : 'rgba(190,232,165,.62)'; c.fill();
  c.strokeStyle = night ? 'rgba(150,170,255,.75)' : 'rgba(255,255,255,.95)'; c.lineWidth = 2.5; c.stroke();
  c.strokeStyle = night ? 'rgba(110,160,255,.85)' : 'rgba(120,200,240,.95)'; c.lineWidth = 3.5;
  c.beginPath();
  for(var y = 0; y <= WH; y += 60){
    var x = ox + streamX(y) * MM_SC, yy = oy + y * MM_SC;
    if(y === 0) c.moveTo(x, yy); else c.lineTo(x, yy);
  }
  c.stroke();
  c.strokeStyle = night ? 'rgba(190,200,255,.45)' : 'rgba(255,255,255,.85)'; c.lineWidth = 2.5;
  PATH_SEGS.forEach(function(seg){
    c.beginPath();
    for(var i = 0; i < seg.length; i += 3){
      var px = ox + seg[i][0] * MM_SC, py = oy + seg[i][1] * MM_SC;
      if(i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
  });
  for(var j = 0; j < PLACES.length; j++){
    var p = PLACES[j];
    var px2 = ox + p.x * MM_SC, py2 = oy + p.y * MM_SC;
    circ(c, px2, py2, W.near === p ? 7 : 5); c.fillStyle = p.color; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  }
  if(W.hint){
    var hp = W.hint.p;
    var hx = ox + hp.x * MM_SC, hy = oy + hp.y * MM_SC;
    var k = (W.t * 1.6) % 1;
    c.strokeStyle = 'rgba(255,220,90,' + (1 - k).toFixed(2) + ')'; c.lineWidth = 3;
    circ(c, hx, hy, 6 + k * 12); c.stroke();
  }
  for(var rq in ROOM.peers){
    var qp = ROOM.peers[rq];
    var qx = ox + qp.dx * MM_SC, qy = oy + qp.dy * MM_SC;
    c.fillStyle = 'rgba(47,214,162,.30)'; circ(c, qx, qy, 7.5); c.fill();
    circ(c, qx, qy, 3.8); c.fillStyle = '#2fd6a2'; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke();
  }
  var ux = ox + W.player.x * MM_SC, uy = oy + W.player.y * MM_SC;
  var pu = 1 + 0.25 * Math.sin(W.t * 5);
  c.fillStyle = 'rgba(255,79,146,.28)'; circ(c, ux, uy, 9 * pu); c.fill();
  circ(c, ux, uy, 4.5); c.fillStyle = '#ff4f92'; c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
}

/* ───────── 렌더 ───────── */
function render(){
  var c = ctx, vw = W.vw, vh = W.vh, z = W.cam.zoom;
  var night = document.body.classList.contains('night');
  var t = W.t;
  c.setTransform(W.dpr, 0, 0, W.dpr, 0, 0);
  c.clearRect(0, 0, vw, vh);
  var camx = W.cam.x, camy = W.cam.y;
  var left = camx - vw / 2 / z, right = camx + vw / 2 / z, top = camy - vh / 2 / z, bottom = camy + vh / 2 / z;

  c.save();
  c.translate(vw / 2, vh / 2);
  c.scale(z, z);
  c.translate(-camx, -camy);

  /* 패럴랙스 원경: 카메라보다 느리게 움직이는 일러스트 하늘 레이어 */
  var far = getFar(night);
  if(far){
    var parX = (camx - WW / 2) * 0.10, parY = (camy - WH / 2) * 0.045;
    c.drawImage(far, -FAR_MX + parX, parY);
  }
  c.drawImage(getBg(night), 0, 0);
  drawCloudShadows(c, left, top, right, bottom, night, t);
  drawPadPulses(c, left, top, right, bottom, night, t);
  drawStreamSparkles(c, left, top, right, bottom, night, t);

  var items = [];
  var i, o;
  for(i = 0; i < SCENERY.length; i++){
    o = SCENERY[i];
    if(o.x > left - 150 && o.x < right + 150 && o.y > top - 70 && o.y < bottom + 330) items.push({ y: o.y, k: 1, o: o });
  }
  for(i = 0; i < PLACES.length; i++){
    var pl = PLACES[i];
    if(pl.x > left - 340 && pl.x < right + 340 && pl.y > top - 120 && pl.y < bottom + 360) items.push({ y: pl.y - 34, k: 2, p: pl });
  }
  for(i = 0; i < W.balloons.length; i++){
    var bb = W.balloons[i];
    if(bb.respawn > 0) continue;
    if(bb.x > left - 80 && bb.x < right + 80 && bb.y > top - 60 && bb.y < bottom + 140) items.push({ y: bb.y, k: 3, b: bb });
  }
  if(W.vehItem) items.push({ y: W.player.y - 2, k: 6 });
  if(W.petItem) items.push({ y: W.pet.y, k: 5 });
  items.push({ y: W.player.y, k: 4 });
  for(i in ROOM.peers){
    var pq = ROOM.peers[i];
    if(pq.dx > left - 100 && pq.dx < right + 100 && pq.dy > top - 60 && pq.dy < bottom + 170) items.push({ y: pq.dy, k: 7, q: pq });
  }
  items.sort(function(a, b){ return a.y - b.y; });
  for(i = 0; i < items.length; i++){
    var it = items[i];
    if(it.k === 1) drawScenery(c, it.o, night, t);
    else if(it.k === 2){ drawPlace(c, it.p, night, t, W.near === it.p); drawNameplate(c, it.p, t, W.near === it.p, night); }
    else if(it.k === 3) drawBalloon(c, it.b, night, t);
    else if(it.k === 4) drawPlayer(c, night, t);
    else if(it.k === 5) drawPet(c, night, t);
    else if(it.k === 6) drawVeh(c, night, t);
    else if(it.k === 7) drawPeer(c, it.q, night, t);
  }
  drawRipples(c);
  c.restore();

  if(night){
    c.fillStyle = 'rgba(14,18,66,.30)';
    c.fillRect(0, 0, vw, vh);
  }

  c.save();
  c.translate(vw / 2, vh / 2);
  c.scale(z, z);
  c.translate(-camx, -camy);
  if(night){
    c.save(); c.globalCompositeOperation = 'lighter';
    drawGlowLayer(c, left, top, right, bottom, t);
    c.restore();
  }
  drawParticles(c);
  drawHint(c, night, t);
  c.restore();

  drawFloatingClouds(c, vw, vh, t, night);

  c.fillStyle = radGrad(c, vw / 2, vh / 2, Math.min(vw, vh) * 0.45, vw / 2, vh / 2, Math.max(vw, vh) * 0.72, [[0, 'rgba(20,24,70,0)'], [1, night ? 'rgba(6,8,30,.38)' : 'rgba(40,50,110,.14)']]);
  c.fillRect(0, 0, vw, vh);

  drawMini();
}

/* ───────── 프레임 루프 ───────── */
function frame(ts){
  if(!W.active){ W.raf = 0; return; }
  W.raf = requestAnimationFrame(frame);
  if(!W.last) W.last = ts;
  var dt = Math.min(0.05, Math.max(0.001, (ts - W.last) / 1000));
  W.last = ts;
  W.t += dt;
  update(dt);
  render();
}

/* ───────── 리사이즈 ───────── */
function resize(){
  var w = wrap.clientWidth || window.innerWidth || 800;
  var h = wrap.clientHeight || window.innerHeight || 400;
  W.vw = Math.max(200, w); W.vh = Math.max(200, h);
  W.dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W.vw * W.dpr); cv.height = Math.round(W.vh * W.dpr);
  cv.style.width = W.vw + 'px'; cv.style.height = W.vh + 'px';
  W.cam.zoom = clamp(Math.min(W.vw / 880, W.vh / 440), 0.62, 1.45);
  ctx = cv.getContext('2d');
}
window.addEventListener('resize', function(){ if(W.active) resize(); });
window.addEventListener('orientationchange', function(){ setTimeout(function(){ if(W.active) resize(); }, 180); });

/* ───────── 공부 알림 팝업 ───────── */
function showStudyPopup(){
  if(W.popupOpen) return;
  W.popupOpen = true;
  W.target = null; W.joy.x = 0; W.joy.y = 0; W.keys = {};
  if(joyKnob) joyKnob.style.transform = 'translate(-50%,-50%)';
  if(wpTitle) wpTitle.textContent = '🐰 잠깐, ' + getNick() + '아!';
  if(popupEl) popupEl.classList.remove('hidden');
  sfx('pop');
}
function hidePopup(){
  W.popupOpen = false;
  if(popupEl) popupEl.classList.add('hidden');
}
if(wpGo) wpGo.addEventListener('click', function(e){
  e.preventDefault();
  hidePopup();
  W.lastStudy = Date.now();
  sfx('pop');
  openScreen('quiz');
});
if(wpLater) wpLater.addEventListener('click', function(e){
  e.preventDefault();
  hidePopup();
  W.lastStudy = Date.now() - 150000 + 120000;  /* 2분 유예 */
  toast('좋아! 2분 뒤에 다시 물어볼게 🐰');
  sfx('pop');
});

/* ───────── ☰ 마을 메뉴 ───────── */
function openMenu(){
  if(!menuEl) return;
  menuEl.classList.remove('hidden');
  W.menuOpen = true; W.target = null; W.joy.x = 0; W.joy.y = 0; W.keys = {};
  if(joyKnob) joyKnob.style.transform = 'translate(-50%,-50%)';
  sfx('pop');
}
function closeMenu(){
  if(!menuEl) return;
  menuEl.classList.add('hidden');
  W.menuOpen = false;
}
function buildMenu(){
  if(!wmActs) return;
  wmActs.innerHTML = '';
  PLACES.forEach(function(p){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'wm-act';
    var em = document.createElement('span'); em.className = 'wm-em'; em.textContent = p.emoji;
    var tx = document.createElement('span');
    var tt = document.createElement('b'); tt.textContent = p.name;
    var sm = document.createElement('small'); sm.textContent = p.desc;
    tx.appendChild(tt); tx.appendChild(sm);
    b.appendChild(em); b.appendChild(tx);
    b.addEventListener('click', function(){
      closeMenu(); sfx('pop'); openScreen(p.screen);
    });
    wmActs.appendChild(b);
  });
}
buildMenu();
if(btnMenu) btnMenu.addEventListener('click', function(e){
  e.preventDefault(); e.stopPropagation();
  if(menuEl && !menuEl.classList.contains('hidden')) closeMenu(); else openMenu();
});
if(wmClose) wmClose.addEventListener('click', function(e){ e.preventDefault(); closeMenu(); });
if(menuEl) menuEl.addEventListener('click', function(e){
  if(e.target === menuEl){ closeMenu(); return; }
  var q = e.target && e.target.closest ? e.target.closest('[data-wm]') : null;
  if(!q) return;
  var k = q.getAttribute('data-wm');
  closeMenu(); sfx('pop');
  if(k === 'report') openScreen('report');
  else if(k === 'home') openScreen('home');
  else if(k === 'room') openRoom();
  else if(k === 'setup'){ if(window.MT2 && MT2.openSetup) MT2.openSetup(true); }
});

/* ───────── 조이스틱 ───────── */
var joyId = null, joyCx = 0, joyCy = 0, joyR = 40;
function joyStart(e){
  if(!W.active || W.menuOpen || W.popupOpen || W.roomOpen) return;
  e.preventDefault();
  joyId = e.pointerId;
  try{ joyEl.setPointerCapture(joyId); }catch(err){}
  var r = joyEl.getBoundingClientRect();
  joyCx = r.left + r.width / 2; joyCy = r.top + r.height / 2; joyR = r.width * 0.33;
  joyMove(e);
}
function joyMove(e){
  if(joyId === null || e.pointerId !== joyId) return;
  var dx = e.clientX - joyCx, dy = e.clientY - joyCy;
  var d = hyp(dx, dy);
  if(d > joyR){ dx = dx / d * joyR; dy = dy / d * joyR; }
  if(joyKnob) joyKnob.style.transform = 'translate(-50%,-50%) translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
  W.joy.x = dx / joyR; W.joy.y = dy / joyR;
}
function joyEnd(e){
  if(joyId === null) return;
  if(e && e.pointerId !== undefined && e.pointerId !== joyId) return;
  joyId = null;
  if(joyKnob) joyKnob.style.transform = 'translate(-50%,-50%)';
  W.joy.x = 0; W.joy.y = 0;
}
if(joyEl){
  joyEl.addEventListener('pointerdown', joyStart);
  joyEl.addEventListener('pointermove', joyMove);
  joyEl.addEventListener('pointerup', joyEnd);
  joyEl.addEventListener('pointercancel', joyEnd);
  window.addEventListener('pointerup', joyEnd);
}
if(jumpBtn) jumpBtn.addEventListener('click', function(e){ e.preventDefault(); doJump(); });
if(enterBtn) enterBtn.addEventListener('click', function(e){ e.preventDefault(); if(W.near) openPlace(W.near); });

/* ───────── 바닥 톡! 이동 · 건물/라벨 탭 ───────── */
var tapInfo = null;
function nowMs(){ return (window.performance && performance.now) ? performance.now() : Date.now(); }
cv.addEventListener('pointerdown', function(e){
  if(!W.active) return;
  tapInfo = { id: e.pointerId, x: e.clientX, y: e.clientY, t: nowMs() };
});
cv.addEventListener('pointerup', function(e){
  if(!tapInfo || e.pointerId !== tapInfo.id) return;
  var q = (nowMs() - tapInfo.t < 500) && hyp(e.clientX - tapInfo.x, e.clientY - tapInfo.y) < 16;
  tapInfo = null;
  if(!q || !W.active || W.popupOpen || W.menuOpen) return;
  var rect = cv.getBoundingClientRect();
  var sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  var wx = W.cam.x + (sx - W.vw / 2) / W.cam.zoom;
  var wy = W.cam.y + (sy - W.vh / 2) / W.cam.zoom;
  var hit = hitPlace(sx, sy);
  if(hit){
    var d = hyp(W.player.x - hit.x, W.player.y - hit.y);
    if(d < 200) openPlace(hit);
    else setTarget(hit.x, hit.y);
    return;
  }
  setTarget(wx, wy);
});
function hitPlace(sx, sy){
  var z = W.cam.zoom;
  for(var i = 0; i < PLACES.length; i++){
    var p = PLACES[i];
    var px = (p.x - W.cam.x) * z + W.vw / 2;
    var py = (p.y - W.cam.y) * z + W.vh / 2;
    var ly = ((p.y - p.plate) - W.cam.y) * z + W.vh / 2;
    var lw = (p._lw || 170) * z;
    if(Math.abs(sx - px) < lw / 2 + 14 && Math.abs(sy - ly) < 26) return p;
    if(Math.abs(sx - px) < 78 * z && sy > py - 200 * z && sy < py + 14 * z) return p;
    var ex = (sx - px) / (58 * z), ey = (sy - py) / (24 * z);
    if(ex * ex + ey * ey <= 1.2) return p;
  }
  return null;
}
function setTarget(wx, wy){
  wx = clamp(wx, 70, WW - 70); wy = clamp(wy, 300, WH - 64);
  W.target = { x: wx, y: wy };
  W.ripples.push({ x: wx, y: wy, age: 0, max: 0.75, col: 'rgba(255,255,255,.95)' });
  W.stuckT = 0;
}

/* ───────── 미니맵 탭: 길 안내 힌트 ───────── */
if(mini) mini.addEventListener('pointerdown', function(e){
  e.preventDefault(); e.stopPropagation();
  if(!W.active || W.popupOpen || W.menuOpen) return;
  var r = mini.getBoundingClientRect();
  var mx = (e.clientX - r.left) / r.width * 240, my = (e.clientY - r.top) / r.height * 164;
  var ox = (240 - WW * MM_SC) / 2, oy = (164 - WH * MM_SC) / 2;
  var wx = (mx - ox) / MM_SC, wy = (my - oy) / MM_SC;
  var best = null, bd = 1e9;
  for(var i = 0; i < PLACES.length; i++){
    var p = PLACES[i];
    var d = hyp(p.x - wx, p.y - wy);
    if(d < bd){ bd = d; best = p; }
  }
  if(best){
    W.hint = { p: best, until: W.t + 4.5 };
    toast('🧭 ' + best.emoji + ' ' + best.name + ' 쪽이야! 따라와!');
    sfx('pop');
  }
});

/* ───────── 키보드 (WASD / 방향키 / 스페이스 점프 / Esc 닫기) ───────── */
window.addEventListener('keydown', function(e){
  var k = e.key;
  var tg = e.target && e.target.tagName;
  if(tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT'){
    if(k === 'Escape' && roomModal && !roomModal.classList.contains('hidden')) closeRoom();
    return;
  }
  if(k === 'Escape'){
    if(roomModal && !roomModal.classList.contains('hidden')){ closeRoom(); return; }
    if(menuEl && !menuEl.classList.contains('hidden')) closeMenu();
    return;
  }
  if(!W.active) return;
  if(W.roomOpen) return;
  if(k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight'){ e.preventDefault(); W.keys[k] = true; return; }
  if(k === ' '){ e.preventDefault(); if(!e.repeat) doJump(); return; }
  if(k.length === 1 && 'wasdWASD'.indexOf(k) >= 0) W.keys[k] = true;
});
window.addEventListener('keyup', function(e){
  if(e.key === ' ') return;
  W.keys[e.key] = false;
});
window.addEventListener('blur', function(){ W.keys = {}; joyEnd(); });

/* ───────── v5: 실시간 가족방 (Firebase RTDB REST · 방에 들어간 동안만) ───────── */
var RTDB = 'https://mongle-town-family-default-rtdb.asia-southeast1.firebasedatabase.app';
var ROOM_STALE_MS = 15000, ROOM_POLL_MS = 500, ROOM_PUB_MS = 400, ROOM_HB_MS = 2500;
var ROOM = {
  code: '', joined: false, pid: '', peers: {},
  pollT: 0, pubT: 0, pollBusy: false, pubBusy: false,
  fail: 0, connected: false, lastSig: '', lastSentAt: 0
};
var btnRoom = document.getElementById('btnRoom');
var roomBadge = document.getElementById('roomBadge');
var roomModal = document.getElementById('roomModal');
var roomClose = document.getElementById('roomClose');
var roomCodeEl = document.getElementById('roomCode');
var roomJoin = document.getElementById('roomJoin');
var roomLeave = document.getElementById('roomLeave');
var roomMsgEl = document.getElementById('roomMsg');
var roomNow = document.getElementById('roomNow');
var roomNowCode = document.getElementById('roomNowCode');
var roomList = document.getElementById('roomList');

function roomPid(){
  var v = LSW.get('mt2.pid', '');
  if(!v || !/^[A-Za-z0-9_-]{6,32}$/.test(v)){
    v = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6);
    LSW.set('mt2.pid', v);
  }
  return v;
}
ROOM.pid = roomPid();

function roomNorm(v){ return String(v == null ? '' : v).trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
function roomBase(code){ return RTDB + '/rooms/' + encodeURIComponent(code) + '/players'; }
function roomListUrl(code){ return roomBase(code) + '.json'; }
function roomMeUrl(code){ return roomBase(code) + '/' + encodeURIComponent(ROOM.pid) + '.json'; }
function roomSetMsg(m){ if(!roomMsgEl) return; roomMsgEl.textContent = m || ''; roomMsgEl.classList.toggle('hidden', !m); }
function findPetItem(id){ if(!id || typeof PETS === 'undefined') return null; for(var i = 0; i < PETS.length; i++) if(PETS[i].id === id) return PETS[i]; return null; }
function findVehItem(id){ if(!id || typeof VEHICLES === 'undefined') return null; for(var i = 0; i < VEHICLES.length; i++) if(VEHICLES[i].id === id) return VEHICLES[i]; return null; }
function roomPeerCount(){ var n = 0; for(var k in ROOM.peers) n++; return n; }

function roomUi(){
  var n = roomPeerCount();
  if(btnRoom) btnRoom.classList.toggle('in-room', ROOM.joined);
  if(roomBadge){
    if(ROOM.joined && n > 0){ roomBadge.textContent = String(n); roomBadge.classList.remove('hidden'); }
    else roomBadge.classList.add('hidden');
  }
  if(!roomModal) return;
  if(roomNow) roomNow.classList.toggle('hidden', !ROOM.joined);
  if(ROOM.joined){
    if(roomNowCode) roomNowCode.textContent = ROOM.code;
    if(roomList){
      while(roomList.firstChild) roomList.removeChild(roomList.firstChild);
      var me = document.createElement('li');
      var d0 = document.createElement('span'); d0.className = 'room-dot me';
      var b0 = document.createElement('b'); b0.textContent = getNick();
      var s0 = document.createElement('small'); s0.textContent = '나';
      me.appendChild(d0); me.appendChild(b0); me.appendChild(s0);
      roomList.appendChild(me);
      var ids = []; for(var id in ROOM.peers) ids.push(id);
      ids.sort(function(a, b){ return String(ROOM.peers[a].name).localeCompare(String(ROOM.peers[b].name)); });
      for(var i = 0; i < ids.length; i++){
        var q = ROOM.peers[ids[i]];
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'room-dot';
        var b = document.createElement('b'); b.textContent = q.name || '친구';
        li.appendChild(d); li.appendChild(b);
        roomList.appendChild(li);
      }
      if(!ids.length){
        var em = document.createElement('li'); em.className = 'room-empty';
        if(!W.active) em.textContent = '마을 화면에 있을 때만 서로 보여요!';
        else if(ROOM.connected) em.textContent = '아직 아무도 없어요 — 방 코드를 가족에게 알려 줘!';
        else if(ROOM.fail > 0) em.textContent = '연결이 잘 안 돼요…';
        else em.textContent = '연결하는 중…';
        roomList.appendChild(em);
      }
    }
  }
  if(ROOM.joined && ROOM.fail > 0 && !ROOM.connected) roomSetMsg('연결이 잘 안 돼요… 인터넷을 확인해 줘! (Pickle 앱 안에서 안 되면 무료 웹앱으로 열어 줘)');
  else if(ROOM.joined) roomSetMsg('');
}

function openRoom(){
  if(!roomModal) return;
  W.roomOpen = true; W.target = null; W.joy.x = 0; W.joy.y = 0; W.keys = {};
  if(joyKnob) joyKnob.style.transform = 'translate(-50%,-50%)';
  if(roomCodeEl && !roomCodeEl.value) roomCodeEl.value = LSW.get('mt2.roomCode', '') || '';
  roomMsgEl && roomSetMsg('');
  roomUi();
  roomModal.classList.remove('hidden');
  if(ROOM.joined && W.active){ ROOM.pollT = 0; }
  sfx('pop');
}
function closeRoom(){
  if(!roomModal) return;
  roomModal.classList.add('hidden');
  W.roomOpen = false;
}

function roomJoinNow(){
  if(!roomCodeEl) return;
  var code = roomNorm(roomCodeEl.value);
  if(code.length < 4){ roomSetMsg('방 코드는 숫자·영문 4~6자리예요. 예: 1234'); return; }
  roomCodeEl.value = code;
  LSW.set('mt2.roomCode', code);
  if(ROOM.joined && ROOM.code === code){ roomSetMsg('이미 이 방에 들어와 있어요!'); roomUi(); return; }
  if(ROOM.joined && ROOM.code !== code) roomDelete(ROOM.code, false);
  ROOM.code = code; ROOM.joined = true;
  ROOM.peers = {}; ROOM.fail = 0; ROOM.connected = false; ROOM.lastSig = ''; ROOM.lastSentAt = 0;
  ROOM.pubT = 0; ROOM.pollT = 0; ROOM.pollBusy = false; ROOM.pubBusy = false;
  roomSetMsg('');
  roomUi();
  sfx('pop');
  toast('👨‍👩‍👧 가족방 ' + code + '에 들어왔어!' + (W.active ? '' : ' 마을에 가면 보여!'), 2000);
  if(W.active && !document.hidden){ roomPublish(true); roomPoll(); }
}

function roomLeaveNow(){
  if(!ROOM.joined) return;
  var code = ROOM.code;
  roomDelete(code, false);
  ROOM.joined = false; ROOM.code = ''; ROOM.peers = {};
  ROOM.pollBusy = false; ROOM.pubBusy = false; ROOM.lastSig = ''; ROOM.lastSentAt = 0; ROOM.connected = false; ROOM.fail = 0;
  roomSetMsg('');
  roomUi();
  toast('🏡 가족방에서 나왔어! (' + code + ')', 1700);
  sfx('pop');
}

function roomDelete(code, keepalive){
  code = code || ROOM.code;
  if(!code) return;
  try{
    fetch(roomMeUrl(code), { method: 'DELETE', cache: 'no-store', keepalive: !!keepalive }).catch(function(){});
  }catch(e){}
}
function roomBye(){
  if(!ROOM.joined) return;
  roomDelete(ROOM.code, false);
  ROOM.peers = {}; ROOM.pollBusy = false; ROOM.pubBusy = false; ROOM.lastSig = ''; ROOM.lastSentAt = 0;
  roomUi();
}
function roomResume(){
  if(!ROOM.joined) return;
  ROOM.lastSig = ''; ROOM.lastSentAt = 0; ROOM.pubT = 0; ROOM.pollT = 0; ROOM.pollBusy = false; ROOM.pubBusy = false; ROOM.fail = 0;
  if(W.active && !document.hidden){ roomPublish(true); roomPoll(); }
  roomUi();
}

function roomPublish(force){
  if(!ROOM.joined || !ROOM.code || !W.active || document.hidden) return;
  if(ROOM.pubBusy) return;
  var p = W.player, st = (window.MT2 && MT2.state) || {};
  var u = {
    name: String(getNick()).slice(0, 12),
    char: st.char === 'robin' ? 'robin' : 'bora',
    x: Math.round(p.x), y: Math.round(p.y),
    facing: p.face < 0 ? -1 : 1,
    jumping: p.hop >= 0 ? 1 : 0,
    pet: W.petItem ? String(W.petItem.id) : '',
    veh: W.vehItem ? String(W.vehItem.id) : ''
  };
  var sig = u.name + '|' + u.char + '|' + u.x + '|' + u.y + '|' + u.facing + '|' + u.jumping + '|' + u.pet + '|' + u.veh;
  var now = Date.now();
  if(!force && sig === ROOM.lastSig && (now - ROOM.lastSentAt) < ROOM_HB_MS) return;
  u.t = now;
  ROOM.lastSig = sig; ROOM.lastSentAt = now;
  ROOM.pubBusy = true;
  var code = ROOM.code;
  fetch(roomMeUrl(code), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(u), cache: 'no-store' })
    .then(function(r){ ROOM.pubBusy = false; if(!r.ok) throw new Error('http ' + r.status); })
    .catch(function(){ ROOM.pubBusy = false; });
}

function roomPoll(){
  if(!ROOM.joined || !ROOM.code || ROOM.pollBusy) return;
  ROOM.pollBusy = true;
  var code = ROOM.code;
  fetch(roomListUrl(code), { method: 'GET', cache: 'no-store' })
    .then(function(r){ if(!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(function(data){
      ROOM.pollBusy = false;
      if(!ROOM.joined || ROOM.code !== code) return;
      var first = !ROOM.connected;
      ROOM.fail = 0; ROOM.connected = true;
      roomApply(data);
      if(first) roomUi();
    })
    .catch(function(){
      ROOM.pollBusy = false;
      if(!ROOM.joined || ROOM.code !== code) return;
      var wasOk = ROOM.connected;
      ROOM.fail++; ROOM.connected = false;
      if(wasOk || ROOM.fail === 1) roomUi();
    });
}

function roomApply(data){
  var now = Date.now(), seen = {}, changed = false;
  if(data && typeof data === 'object'){
    for(var id in data){
      if(!Object.prototype.hasOwnProperty.call(data, id)) continue;
      if(id === ROOM.pid) continue;
      var o = data[id];
      if(!o || typeof o !== 'object') continue;
      var t = Number(o.t);
      if(!isFinite(t) || now - t > ROOM_STALE_MS) continue;   /* 15초 넘은 유령 캐릭터는 무시 */
      var x = Number(o.x), y = Number(o.y);
      if(!isFinite(x) || !isFinite(y)) continue;
      x = clamp(x, 64, WW - 64); y = clamp(y, 296, WH - 56);
      seen[id] = 1;
      var q = ROOM.peers[id];
      if(!q){
        q = ROOM.peers[id] = { pid: id, name: '', char: 'bora', x: x, y: y, dx: x, dy: y, face: 1, hop: -1, jumping: false, moving: false, walkT: 0, phase: Math.random() * 6, pet: '', veh: '', t: t, movedAt: 0 };
        changed = true;
      }
      if(q.x !== x || q.y !== y){ q.x = x; q.y = y; q.movedAt = now; }
      q.face = Number(o.facing) < 0 ? -1 : 1;
      var jmp = Number(o.jumping) ? true : false;
      if(jmp && !q.jumping && q.hop < 0) q.hop = 0;
      q.jumping = jmp;
      q.t = t;
      var nm = String(o.name == null ? '' : o.name).replace(/\s+/g, ' ').trim().slice(0, 12) || '친구';
      var ch = o.char === 'robin' ? 'robin' : 'bora';
      var pet = (typeof o.pet === 'string' && findPetItem(o.pet)) ? o.pet : '';
      var veh = (typeof o.veh === 'string' && findVehItem(o.veh)) ? o.veh : '';
      if(q.name !== nm || q.char !== ch || q.pet !== pet || q.veh !== veh){
        q.name = nm; q.char = ch; q.pet = pet; q.veh = veh; changed = true;
        if(pet) loadImg(findPetItem(pet).img);
        if(veh) loadImg(findVehItem(veh).img);
      }
    }
  }
  for(var k in ROOM.peers){ if(!seen[k]){ delete ROOM.peers[k]; changed = true; } }
  if(changed) roomUi();
}

function updatePeers(dt){
  var now = Date.now();
  for(var id in ROOM.peers){
    var q = ROOM.peers[id];
    var k = 1 - Math.exp(-dt * 12);
    q.dx = lerp(q.dx, q.x, k); q.dy = lerp(q.dy, q.y, k);
    q.moving = (now - q.movedAt < 650) && hyp(q.x - q.dx, q.y - q.dy) > 2.5;
    if(q.moving) q.walkT += dt;
    if(q.hop >= 0){ q.hop += dt / 0.58; if(q.hop >= 1) q.hop = -1; }
  }
}

function roomTick(dt){
  if(!ROOM.joined || !W.active || document.hidden) return;
  updatePeers(dt);
  ROOM.pubT -= dt; ROOM.pollT -= dt;
  if(ROOM.pubT <= 0){ ROOM.pubT = ROOM_PUB_MS / 1000; roomPublish(false); }
  if(ROOM.pollT <= 0){
    ROOM.pollT = ROOM.fail > 0 ? Math.min(5, (ROOM_POLL_MS / 1000) * Math.pow(1.6, Math.min(ROOM.fail, 4))) : (ROOM_POLL_MS / 1000);
    roomPoll();
  }
}

/* 가족방 UI 이벤트 (모바일 탭을 막을 수 있는 preventDefault 는 걸지 않는다) */
if(btnRoom) btnRoom.addEventListener('click', function(e){
  e.stopPropagation();
  if(roomModal && !roomModal.classList.contains('hidden')) closeRoom(); else openRoom();
});
if(roomClose) roomClose.addEventListener('click', function(){ closeRoom(); });
if(roomModal) roomModal.addEventListener('click', function(e){ if(e.target === roomModal) closeRoom(); });
if(roomJoin) roomJoin.addEventListener('click', function(){ roomJoinNow(); });
if(roomLeave) roomLeave.addEventListener('click', function(){ roomLeaveNow(); });
if(roomCodeEl){
  roomCodeEl.addEventListener('input', function(){ var v = roomNorm(roomCodeEl.value); if(roomCodeEl.value !== v) roomCodeEl.value = v; });
  roomCodeEl.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); roomJoinNow(); } });
  /* 가로 모드에서 소프트 키보드가 올라와도 코드 입력창이 가려지지 않게 */
  roomCodeEl.addEventListener('focus', function(){
    setTimeout(function(){ try{ roomCodeEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); }catch(err){} }, 280);
  });
}
window.addEventListener('pagehide', function(){ if(ROOM.joined && W.active) roomDelete(ROOM.code, true); });
document.addEventListener('visibilitychange', function(){
  if(document.hidden){ if(ROOM.joined && W.active) roomDelete(ROOM.code, true); }
  else if(ROOM.joined && W.active){ roomResume(); }
});

/* ───────── 들어가기 / 나오기 ───────── */
function enterWorld(){
  if(W.active){ refreshEquip(); return; }
  W.active = true;
  closeMenu();
  hidePopup();
  resize();
  refreshEquip();
  if(!W.lastStudy) W.lastStudy = Date.now();
  if(!W.balloons.length) initBalloons();
  W.pet.x = W.player.x - 40; W.pet.y = W.player.y + 10;
  var z = W.cam.zoom, hw = W.vw / 2 / z, hh = W.vh / 2 / z;
  W.cam.x = WW <= hw * 2 ? WW / 2 : clamp(W.player.x, hw, WW - hw);
  W.cam.y = WH <= hh * 2 ? WH / 2 : clamp(W.player.y - 24, hh, WH - hh);
  W.last = 0;
  if(!W.raf) W.raf = requestAnimationFrame(frame);
  if(LSW.get('mt2.world.hint', '0') !== '1'){
    LSW.set('mt2.world.hint', '1');
    setTimeout(function(){ if(W.active) toast('🕹️ 조이스틱이나 바닥 톡! 으로 걸어 다녀 봐. 단어 풍선에 부딪히면 팡! 🎈', 2600); }, 700);
  }
  if(ROOM.joined){ roomResume(); }
}
function leaveWorld(next){
  var toStudy = !!(next && STUDY.indexOf(next) >= 0);
  if(toStudy) W.lastStudy = Date.now();
  if(!W.active) return;
  var wasPopup = W.popupOpen;
  W.active = false;
  if(ROOM.joined){ roomBye(); }
  if(W.raf){ cancelAnimationFrame(W.raf); W.raf = 0; }
  joyId = null;
  if(joyKnob) joyKnob.style.transform = 'translate(-50%,-50%)';
  W.joy.x = 0; W.joy.y = 0;
  W.keys = {}; W.target = null;
  hidePopup();
  if(!toStudy && (wasPopup || (next && next !== 'setup' && W.lastStudy && Date.now() - W.lastStudy >= 150000))){
    W.lastStudy = Date.now() - 150000 + 20000;
  }
  setNear(null);
}
function studyDone(){
  W.lastStudy = Date.now();
  hidePopup();
}

/* ───────── 앱에 공개 ───────── */
window.MT2World = {
  enter: enterWorld,
  leave: leaveWorld,
  refresh: refreshEquip,
  studyDone: studyDone,
  getState: function(){
    return {
      active: W.active, x: Math.round(W.player.x), y: Math.round(W.player.y),
      speed: W.speed, zoom: W.cam.zoom, camX: Math.round(W.cam.x), camY: Math.round(W.cam.y),
      vw: W.vw, vh: W.vh, near: W.near ? W.near.id : null,
      popup: W.popupOpen, hop: W.player.hop >= 0, pet: W.petItem ? W.petItem.id : null, veh: W.vehItem ? W.vehItem.id : null,
      coins: (window.MT2 && MT2.state) ? MT2.state.coins : 0,
      balloons: W.balloons.filter(function(b){ return b.respawn <= 0; }).map(function(b){ return { x: Math.round(b.x), y: Math.round(b.y), en: WORDS[b.wi][0], kr: WORDS[b.wi][1] }; }),
      places: PLACES.map(function(p){ return { id: p.id, screen: p.screen, x: p.x, y: p.y, plate: p.plate }; })
    };
  },
  getRoom: function(){
    var ps = [];
    for(var id in ROOM.peers){
      var q = ROOM.peers[id];
      ps.push({ id: id, name: q.name, char: q.char, x: Math.round(q.x), y: Math.round(q.y), dx: Math.round(q.dx), dy: Math.round(q.dy), pet: q.pet, veh: q.veh, t: q.t, moving: !!q.moving, hop: q.hop >= 0 });
    }
    return { code: ROOM.code, joined: ROOM.joined, connected: ROOM.connected, fail: ROOM.fail, pid: ROOM.pid, peers: ps };
  }
};

})();
