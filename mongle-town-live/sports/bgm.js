// bgm.js — 효도·쉬움 5종목 '트로트 따라 부르기'(기본 곡·가사 자막·🎵 다음 곡·🔇/🔊 노래) + 우리 가족 마을 힐링 산책 배경음악
// · 게임 시작 버튼(사용자 클릭) 때 audio.play() 를 불러 iOS/Android 자동 재생 정책을 안전하게 통과한다(catch 로 조용히).
// · 노래 ON/OFF 는 오직 게임 안 [🔊 노래] 버튼(off)으로만 결정한다 — 홈 [소리 끔](cfg.snd=false)은 효과음에만 적용되고, 노래는 localStorage.gs_bgm_off 에 기억한다.
// · 큰 mp3 는 서비스 워커가 미리 받아 두지 않고(런타임/온디맨드) 처음 트랙을 켤 때만 받는다.
export const TROT = [
  { id: 'ongheya', file: 'bgm/ongheya_ppongjjak_30s.mp3', name: '신나는 옹헤야', vol: .82,
    lines: ['에헤야 옹헤야~ 어깨 들썩!', '박수 짝짝~ 신나게 흔들어!', '얼씨구 좋다~ 우리 가족 최고!'] },
  { id: 'miryang', file: 'bgm/miryang_power_female_30s.mp3', name: '파워 밀양 아리랑', vol: .82,
    lines: ['아리아리랑 쓰리쓰리랑 날 좀 보소', '어깨 쭉 펴고 허리도 쭉쭉 펴라', '에헤야 디야 쿵짝쿵짝 속이 뻥 뚫리네', '오늘도 신나게 청춘이다 아리랑'] },
  { id: 'knees', file: 'bgm/trot_03_knees.mp3', name: '무릎아 버텨라', vol: .82,
    lines: ['아침에 일어나 기지개 쭉 펴는데', '오른쪽 무릎에서 딱 소리 났네', '비 올 것 같다는 일기예보보다', '내 삭신이 먼저 아네 아이고 웃겨라', '무릎아 버텨라 허리야 힘내라', '걱정일랑 서랍에 넣고 내일 꺼내자', '씰룩씰룩 두 발 들고 흔들어 봐', '웃는 사람한테 복이 덩굴째 오네'] },
  { id: 'banmal', file: 'bgm/trot_05_banmal.mp3', name: '선호야 명옥아 지금이 청춘이다', vol: .82,
    lines: ['선호야 명옥아 소파에 누워만 있지 마라', '유튜브 건강상식은 오늘은 잠깐 꺼 두자', '평생을 애써서 우리 식구 키워 놓았으니', '이제는 신나게 웃고 떠들 시간이다', '선호야 명옥아 지금이 청춘이다', '얼씨구 저절씨구 어깨 쭉쭉 펴 봐라', '웃음이 최고의 보약이라 하지 않더냐', '오늘 우리 집 최고 스타는 바로 너희다'] },
  { id: 'grace', file: 'bgm/trot_07_grace_v2.mp3', name: '오늘도 은혜다', vol: .82,
    lines: ['할렐루야 감사하다', '오늘도 은혜다!', '어깨 쫙 펴고 크게 웃자', '주님이 복 주신다!', '힘내라 힘내라 오늘도 최고야', '할렐루야 은혜다!'] },
];
// 각 효도·쉬움 종목의 기본 매칭 트로트 1곡
export const GAME_SONG = { stretch: 'knees', shoulder: 'miryang', wave: 'banmal', breath: 'grace', retro: 'ongheya' };
const WALK = { id: 'walk', file: 'bgm/healing_walk_bgm.mp3', name: '우리 가족 마을 힐링 산책', vol: .45, lines: null };
const BY = Object.fromEntries(TROT.map(s => [s.id, s])); BY.walk = WALK;
const TROT_ORDER = TROT.map(s => s.id);
const FADE_IN = 6.5, FADE_OUT = 6.5;       // 초당 부피 변화(작을수록 천천히)
const TROT_TAIL = 1.3;                    // 트로트 게임 끝나기 이만큼 전부터 자연스럽게 볼륨을 줄인다

let toast = () => {}, getSnd = () => true;
const A = {};                             // id → HTMLAudioElement (처음 쓸 때 만든다)
let cur = null, curId = '', mode = '', off = false, vol = 0, started = false, runT = 0, lastTxt = '', lastBeat = -1, retryAt = 0, ui = null;
const now = () => performance.now();

function audio(id) {
  let a = A[id]; if (a) return a;
  const s = BY[id]; a = new Audio(s.file); a.preload = 'auto'; a.loop = true; a.volume = 0; a._blocked = 0;
  A[id] = a; return a;
}
const safePlay = (a) => { try { const p = a.play(); if (p && p.catch) p.catch(() => { a._blocked = now(); }); } catch { } };
const readOff = () => { try { return JSON.parse(localStorage.getItem('gs_bgm_off')) === true; } catch { return false; } };
const saveOff = () => { try { localStorage.setItem('gs_bgm_off', JSON.stringify(off)); } catch { } };

function refs() {
  if (ui) return ui;
  ui = { ctl: document.getElementById('bgmCtl'), next: document.getElementById('bgmNext'), offB: document.getElementById('bgmOff'), lyr: document.getElementById('bgmLyr'), txt: document.getElementById('bgmLyrT') };
  if (ui.next) ui.next.onclick = () => cycle();
  if (ui.offB) ui.offB.onclick = () => toggle();
  return ui;
}
function paintOff() {
  const u = refs(); if (!u.offB) return;
  u.offB.textContent = off ? '🔇 노래' : '🔊 노래';
  u.offB.setAttribute('aria-pressed', String(!off));
  u.offB.classList.toggle('off', off);
}
function showUI(ctl, next, lyr) {
  const u = refs(); if (!u.ctl) return;
  u.ctl.hidden = !ctl; if (u.next) u.next.hidden = !next;
  if (u.lyr) u.lyr.hidden = !lyr;
}

export function init(o) {
  toast = (o && o.toast) || toast; getSnd = (o && o.getSnd) || getSnd; off = readOff(); refs(); paintOff();
}

// 게임 시작 버튼/시작 순간(사용자 클릭)에 부른다. 그 종목의 기본 곡으로 처음부터.
export function begin(spId) {
  const sid = GAME_SONG[spId];
  if (sid) { mode = 'trot'; setTrack(sid); return; }
  if (spId === 'town') { mode = 'walk'; setTrack('walk'); return; }
  mode = ''; stop();
}
function setTrack(id) {
  if (curId !== id || !cur) { if (cur) { const p = A[curId]; if (p) { p.pause(); try { p.currentTime = 0; } catch { } p.volume = 0; } } }
  curId = id; cur = BY[id]; const a = audio(id);
  try { a.currentTime = 0; } catch { } a.volume = 0; vol = 0; started = false; runT = 0; lastTxt = ''; lastBeat = -1;
  if (!off) safePlay(a);
  showUI(true, mode === 'trot', mode === 'trot');
  paintOff();
}
export function cycle() {
  if (mode !== 'trot' || !cur) return;
  const i = TROT_ORDER.indexOf(curId); const id = TROT_ORDER[(i + 1) % TROT_ORDER.length];
  setTrack(id); toast('🎵 ' + BY[id].name); paintOff();
}
export function toggle() {
  off = !off; saveOff(); paintOff();
  const a = cur ? A[curId] : null; if (!a) return;
  if (!off) safePlay(a); else { try { a.pause(); } catch { } }
  toast(off ? '🔇 노래를 껐어요' : '🔊 노래를 켰어요');
}
export function stop() {
  for (const k in A) { const a = A[k]; try { a.pause(); a.currentTime = 0; } catch { } a.volume = 0; }
  cur = null; curId = ''; mode = ''; vol = 0; started = false; lastTxt = ''; showUI(false, false, false);
}

const LINE = (a, dur) => { let u = runT / dur; u -= Math.floor(u); return u; };
function setLyric(txt, beat) {
  const u = refs(); if (!u.txt) return;
  if (beat !== lastBeat || txt !== lastTxt) {
    lastBeat = beat; lastTxt = txt;
    u.txt.textContent = txt;
    // 한 줄에 꽉 차게: 넘치면 글씨를 살짝 줄인다
    u.txt.style.fontSize = '';
    const box = u.lyr; if (box && box.clientWidth) { const w = u.txt.scrollWidth, avail = box.clientWidth - 30; if (w > avail && avail > 0) { const fs = parseFloat(getComputedStyle(u.txt).fontSize) || 18; u.txt.style.fontSize = Math.max(12.5, fs * avail / w).toFixed(1) + 'px'; } }
  }
}

// 매 프레임: 상태에 맞춰 볼륨·재생·가사 자막을 맞춘다.
export function tick(dt, info) {
  if (!cur) return;
  const a = A[curId]; if (!a) return;
  const st = info && info.state, live = st === 'play', on = !off;   // 노래 재생은 독립 [🔊 노래] 버튼(!off)만으로 결정 — 홈 [소리 끔](cfg.snd=false)은 효과음에만 적용된다
  if (st === 'play' && !started) { started = true; try { a.currentTime = 0; } catch { } runT = 0; if (on) safePlay(a); }
  if (st === 'home' || st === 'ready' || st === 'dress' || st === 'deco') { // 게임 밖: 조용히 멈춤 (준비 화면에선 클릭 때 시작한 재생이 실제로 시작될 때까지만 조용히 둔다)
    vol = 0; a.volume = 0; if (!a.paused && (st !== 'ready' || a.currentTime > 0.5)) { try { a.pause(); } catch { } } showUI(false, false, false); return;
  }
  const ending = st === 'end' || (mode === 'trot' && live && info && info.left != null && info.left < TROT_TAIL);
  const tgt = (on && (st === 'count' || live) && !ending) ? cur.vol : 0;
  if (vol < .002 && tgt > 0) vol = tgt * .45;   // 첫 프레임에 바로 들리게(0에서 멈춰 있지 않게)
  vol += (tgt - vol) * Math.min(1, dt * (tgt > vol ? FADE_IN : FADE_OUT));
  if (vol < .002) vol = 0;
  try { a.volume = Math.max(0, Math.min(1, vol)); } catch { }
  if (on && (st === 'count' || live)) { if (a.paused && now() - (a._blocked || 0) > 1500) safePlay(a); }
  else if (a.paused === false && (!on || st === 'end')) { if (st === 'end' && vol > .01) { /* 페이드 아웃 중 */ } else if (!on) { try { a.pause(); } catch { } } }
  if (st === 'end' && vol <= .01 && !a.paused) { try { a.pause(); } catch { } }
  const uiOn = st === 'count' || live;
  showUI(uiOn, uiOn && mode === 'trot', uiOn && mode === 'trot');
  if (mode !== 'trot' || !cur.lines) return;
  // 가사 줄: 곡 진행 시간(audio.currentTime / duration)에 맞춰 순환. 소리가 멈춰 있으면 조용히 시계로 대신한다.
  const dur = (isFinite(a.duration) && a.duration > 0) ? a.duration : 30;
  if (!a.paused) runT = a.currentTime; else if (on && live) runT += dt;
  const u = LINE(a, dur), i = Math.min(cur.lines.length - 1, Math.max(0, Math.floor(u * cur.lines.length)));
  const beat = Math.floor(runT / .42) % 2 ? '👏' : '💃';
  setLyric(beat + ' ' + cur.lines[i], beat);
}
// 외부 확인용(테스트·디버그)
export const state = () => ({ id: curId, mode, off, vol: +vol.toFixed(3), paused: cur ? A[curId]?.paused ?? true : true, time: cur ? +(A[curId]?.currentTime || 0).toFixed(2) : 0, dur: cur ? +(A[curId]?.duration || 0).toFixed(2) : 0, started });
