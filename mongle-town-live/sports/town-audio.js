// 우리 가족 마을 힐링 산책 — 자연 ASMR(새소리·바람·나뭇잎·물소리)·발걸음·낚시 소리.
// 거실운동회 엔진이 넘겨주는 note()/nz()/snd() 를 빌려 쓴다: 둘 다 '소리 끔'(cfg.snd=false)이면 스스로 조용해진다.
const R = Math.random;

// 새소리 한 마디 — 참새 짹짹 / 삐리릭 / 두 음 문답 / 멀리서
export const birdPhrase = (note) => {
  const k = (R() * 4) | 0;
  if (k === 0) {
    const f = 2500 + R() * 800, n = 2 + ((R() * 3) | 0);
    for (let i = 0; i < n; i++) note(f * (.95 + R() * .1), .07, 'sine', .022, f * 1.2, i * .11);
  } else if (k === 1) {
    const f = 2800 + R() * 700;
    for (let i = 0; i < 7; i++) note(i % 2 ? f * 1.24 : f, .05, 'sine', .017, i % 2 ? f : f * 1.24, i * .052);
  } else if (k === 2) {
    const f = 2100 + R() * 500;
    note(f, .11, 'sine', .02, f * 1.03);
    note(f * 1.32, .09, 'sine', .016, f * 1.26, .16);
    note(f * 1.32, .13, 'sine', .014, f * 1.04, .29);
  } else {
    const f = 1800 + R() * 320;
    note(f, .16, 'sine', .011, f * 1.08);
    note(f * 1.12, .12, 'sine', .009, f * 1.02, .22);
  }
};
export const windSnd = (nz, g = 0) => nz(1.6 + R() * .9, .008 + g * .004, 260 + R() * 180);
export const leafSnd = (nz, g = 0) => nz(.5 + R() * .5, .0045 + g * .004, 3200 + R() * 900);
export const stepSnd = (note, nz, jog) => {
  if (jog) { nz(.06, .028, 700); note(112, .05, 'sine', .045, 70); }
  else nz(.045, .015, 1500);
};
export const woodSnd = (note, nz) => { note(150 + R() * 40, .09, 'triangle', .06, 90); nz(.05, .028, 500); };
export const reelSnd = (note) => note(620 + R() * 260, .035, 'square', .03, 900);
export const splashSnd = (snd, note, nz, big) => {
  if (big) { nz(.5, .15, 260); nz(.3, .07, 1500); note(420, .3, 'sine', .13, 120); note(880, .12, 'sine', .055, 300, .05); }
  else { nz(.26, .085, 500); note(500, .16, 'sine', .075, 200); }
  try { snd && snd('splash'); } catch {}
};
export const chimeSnd = (note) => [784, 988, 1319].forEach((f, i) => note(f, .16, 'triangle', .085, f, i * .07));
export const quackSnd = (note) => { note(520, .09, 'sawtooth', .028, 380); note(500, .08, 'sawtooth', .022, 360, .13); };
export const splashLand = (nz) => nz(.12, .03, 900);
