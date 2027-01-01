// 소리와 진동: 보라님이 합격한 실제 녹음 CC0 1.0 효과음(mongle-clock/asmr 10종)만 재생함. 합성음 0.
// 파일은 같은 GitHub Pages 안의 ../mongle-clock/asmr/ 에서 바로 불러옴(중복 복사 없음).
const BASE = '../mongle-clock/asmr/';
export const ASMR = {
  keycap: BASE + 'keycap_05_gateron-blue-slow.mp3',      // 기계식 키캡 딸깍(게이트론 청축, 진짜 녹음)
  wax: BASE + 'wax_03_ice-cracking.mp3',                 // 왁뿌볼 얼음 크랙
  slime: BASE + 'slime_07_slime-jelly-kneading.mp3',     // 슬라임 젤리 주무르기
  slimeAlt: BASE + 'slime_08_slime-squishing.mp3',       // 슬라임 쭉쭉 늘이기
  fart: BASE + 'fart_04_short-definite-fart.mp3',        // 방구
  bubble: BASE + 'bonus_01_bubble-pop.mp3',              // 버블 팝(뽁뽁이 톡)
  gulp_soda: BASE + 'eat_11_drink-sip-swallow.mp3',      // 음료 꿀꺽
  gulp: BASE + 'eat_12_gulp.mp3',                        // 물 꿀꺽
  crunch_apple: BASE + 'eat_01_bite-apple.mp3',          // 사과 아삭
  crunch_chip: BASE + 'eat_06_bite-potato-chips.mp3'     // 감자칩 바삭
};
// 녹음마다 실제 음량이 달라서(같은 0.5여도 RMS 0.09~0.44) 슬롯별로 이득을 맞춤
const NORM = { keycap: 2.0, wax: 1.22, slime: 2.6, slimeAlt: 0.85, bubble: 1.0, fart: 1.0, gulp_soda: 1.6, gulp: 1.8, crunch_apple: 1.3, crunch_chip: 1.0 };
// 실제 녹음 안에서 소리가 나는 지점(초). 이 앞뒤를 짧게 잘라 써서 누를 때마다 조금씩 다르게 들림
const OFF = {
  keycap: [0.08, 0.48, 1.08, 1.33, 1.58, 1.98, 2.73, 3.08, 3.28, 3.58],  // 게이트론 청축 타건 10방
  bubble: [0.43, 1.63, 1.73, 1.98, 2.45, 2.92],                            // 버블팝 6방
  slime: [2.06, 3.28, 0.28, 0.92, 1.28],                                   // slime_07 주무르는 구간
  slimeAlt: [0.10, 0.55, 1.02, 2.52, 2.72, 2.92, 3.06]                     // slime_08 쭉쭉 늘이는 구간
};

let ac = null, unlocked = false;
export function wake() {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch {}
  if (!unlocked) { unlocked = true; ['keycap', 'slime', 'slimeAlt', 'bubble', 'wax'].forEach(loadBuf); }
}
export function ctx() { return ac; }
export const opt = { s: 1, v: 1 };
export const buzz = p => { if (opt.v) try { navigator.vibrate?.(p) } catch {} };
const ready = () => !!(ac && opt.s && ac.state === 'running');

// ── 실제 녹음 → AudioBuffer (한 번만 받아서 캐시)
const BUF = {}, LOAD = {};
function loadBuf(slot) {
  if (BUF[slot]) return Promise.resolve(BUF[slot]);
  if (LOAD[slot]) return LOAD[slot];
  if (!ac) return Promise.resolve(null);
  const url = ASMR[slot]; if (!url) return Promise.resolve(null);
  const p = fetch(url).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer() })
    .then(ab => new Promise((res, rej) => { try { ac.decodeAudioData(ab, res, rej) } catch (e) { rej(e) } }))
    .then(b => { delete LOAD[slot]; BUF[slot] = b; return b })
    .catch(() => { delete LOAD[slot]; return null });
  LOAD[slot] = p; return p;
}
const pick = a => a[Math.random() * a.length | 0];
const r = (a, b) => a + Math.random() * (b - a);

const lastAt = {};
export const dbg = { last: null, played: 0, viaBuffer: 0, viaElement: 0 };

function playSlice(slot, o = {}) {
  if (!ready()) return false;
  const B = BUF[slot];
  if (!B) { elementFallback(slot, o); return false; }
  try {
    const dur = B.duration;
    const rate = Math.max(.4, Math.min(2.4, o.rate || 1));
    const want = (o.len ?? .3);
    const len = Math.min(want, Math.max(.04, dur - .01));
    const maxOff = Math.max(0, dur - len / rate - .01);
    const off = Math.max(0, Math.min(o.off ?? 0, maxOff));
    const vol = Math.max(.0005, Math.min(1.1, (o.gain ?? .8) * (NORM[slot] ?? 1)));
    const t = ac.currentTime + (o.at || 0) + .005;
    const src = ac.createBufferSource(); src.buffer = B; src.playbackRate.value = rate;
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + .007);
    g.gain.setValueAtTime(vol, t + Math.max(.012, len * .5));
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    let tail = g;
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan || 0)); g.connect(p); tail = p; }
    src.connect(g); tail.connect(ac.destination);
    src.start(t, off, len);
    dbg.played++; dbg.viaBuffer++;
    dbg.last = { slot, off: +off.toFixed(2), len: +len.toFixed(2), rate: +rate.toFixed(2), via: 'buffer' };
    return true;
  } catch { return false; }
}

// 아직 디코딩 전(첫 누름 순간)일 때만 쓰는 안전한 HTMLAudio 재생
const EL = {};
function elementFallback(slot, o = {}) {
  try {
    if (!opt.s) return;
    const url = ASMR[slot]; if (!url) return;
    let a = EL[slot]; if (!a) { a = EL[slot] = new Audio(url); a.preload = 'auto'; }
    if (!a.paused) return;
    a.volume = Math.max(.05, Math.min(1, (o.gain ?? .8) * (NORM[slot] ?? 1) * .55));
    try { a.playbackRate = Math.max(.5, Math.min(2, o.rate || 1)); } catch {}
    try { a.currentTime = o.off || 0; } catch {}
    const p = a.play(); if (p && p.catch) p.catch(() => {});
    dbg.played++; dbg.viaElement++;
    dbg.last = { slot, via: 'element' };
  } catch {}
}

function once(slot, o, gapMs) {
  if (!opt.s) return;
  const now = performance.now();
  if (now - (lastAt[slot] || 0) < gapMs) return;
  lastAt[slot] = now;
  playSlice(slot, o);
}

// 왁뿌볼 균열 등 '있는 파일을 통째로' 재생
export function sfx(slot) {
  if (!opt.s) return;
  const s = slot === 'slime' ? (Math.random() < .5 ? 'slime' : 'slimeAlt') : slot;
  if (s === 'wax') { once('wax', { off: 0, len: .62, gain: 1.0 }, 50); return; }
  if (s === 'waxBreak') {   // 왁뿌볼 깨짐: 실제 얼음 크랙(wax_03)을 두 겹으로 '콰사삭' + 버블팝 톡
    lastAt.wax = performance.now();
    playSlice('wax', { off: 0, len: .62, gain: 1.0 });
    playSlice('wax', { off: .012, len: .46, gain: .82, rate: 1.16, at: .055 });
    playSlice('bubble', { off: 1.98, len: .18, gain: .6, rate: 1.3, at: .12 });
    return;
  }
  if (s === 'bubble') { once('bubble', { off: pick(OFF.bubble), len: .2, gain: .9, rate: r(.95, 1.25) }, 30); return; }
  if (s === 'keycap') { once('keycap', { off: pick(OFF.keycap), len: .13, gain: .85, rate: r(.95, 1.06) }, 30); return; }
  if (s === 'slime' || s === 'slimeAlt') { once('slime', { off: pick(OFF.slime), len: .3, gain: .8, rate: r(.9, 1.15) }, 90); return; }
  playSlice(s, { off: 0, len: 9, gain: .8 });
}

// ── 장난감별 소리: 전부 실제 CC0 녹음 조각
export const S = {
  // 젤리 누르기: 슬라임 젤리 주무르는 진짜 소리
  squish(p = 0) { once('slime', { off: pick(OFF.slime), len: .34, gain: .78, rate: r(.88, 1.14), pan: p }, 70) },
  // 젤리 꺼내기·완성 톡: 버블팝 톡
  pop(p = 0) { once('bubble', { off: pick(OFF.bubble), len: .2, gain: .5, rate: r(.95, 1.25), pan: p }, 40) },
  // 젤리 끌기(주무르기)
  knead(p = 0) { once('slime', { off: pick(OFF.slime), len: .24, gain: .55, rate: r(.82, 1.28), pan: p }, 110) },
  // 껍질(와작볼) 깨짐: 왁스 얼음 크랙 진짜 소리
  crack(n = 3, p = 0) { once('wax', { off: 0, len: .68, gain: .95, pan: p }, 50) },
  // 키캡: 게이트론 청축 타건. 도레미 키캡은 음 높이만큼 재생 속도를 바꿔 계단처럼 들리게
  key(p = 0, f = 0) { const k = f ? Math.max(.55, Math.min(2.1, f / 523.25)) : r(.94, 1.07); once('keycap', { off: pick(OFF.keycap), len: .15, gain: .9, rate: k, pan: p }, 28) },
  keyup(p = 0) { once('keycap', { off: pick(OFF.keycap), len: .06, gain: .22, rate: 1.12, pan: p }, 45) },
  // 뽁뽁이: 버블팝 톡
  bub(p = 0) { once('bubble', { off: pick(OFF.bubble), len: .19, gain: .9, rate: r(.95, 1.35), pan: p }, 22) },
  // 슬라임 화면: slime_07 ↔ slime_08 번갈아
  slime(v = .1, p = 0) {
    const alt = Math.random() < .5;
    if (alt) once('slimeAlt', { off: pick([0.10, 0.55, 1.02]), len: .3, gain: Math.min(.95, .38 + v * 2.4), rate: r(.85, 1.2), pan: p }, 95);
    else once('slime', { off: pick(OFF.slime), len: .28, gain: Math.min(.95, .42 + v * 2.4), rate: r(.85, 1.2), pan: p }, 95);
  },
  // 합치기 성공: 진짜 버블팝(합칠수록 살짝 높게)
  merge(l = 0) { once('bubble', { off: pick(OFF.bubble), len: .22, gain: .95, rate: Math.min(1.65, 1.02 + Math.max(0, l) * .07) }, 45) },
  // 젤리 놓을 때 통통: 쭉쭉 늘이는 슬라임 소리를 낮게
  boing(p = 0, v = .2) { once('slimeAlt', { off: pick([0.10, 0.55, 1.02]), len: .36, gain: Math.min(.8, .34 + v * 1.6), rate: r(.72, .95), pan: p }, 90) },
  // 흔들 때 찰랑: 주무르는 슬라임 소리 길게
  slosh(p = 0, v = .16) { once('slime', { off: 2.06, len: .5, gain: Math.min(.9, .4 + v * 2.2), rate: r(.84, 1.02), pan: p }, 100) },
  // 축하: 버블팝 두 방(톡톡!)
  win() { if (!ready()) return; playSlice('bubble', { off: pick([1.63, 1.98, 2.45]), len: .2, gain: .85, rate: 1.15 }); playSlice('bubble', { off: pick([2.45, 2.92]), len: .2, gain: .8, rate: 1.42, at: .09 }) },
  // 탭: 아주 작은 키캡 소리
  tap() { once('keycap', { off: pick(OFF.keycap), len: .07, gain: .3, rate: 1.15 }, 30) }
};
