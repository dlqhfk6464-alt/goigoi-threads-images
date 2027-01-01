// extra.js — 조물조물 몽글의 추가 놀이 + 영어 공부
//  · 말랑이(보조개 푹 눌리는 WebGL 젤리 쿠션) · 왁뿌볼(3탭 흰 설탕글레이즈 균열 → 학습 보물) · 파닉스(3박자: C → /k/ → cat)
//  · 화면 위 영어 시계·날짜 바(누르면 ../mongle-clock/voice 구어체 MP3) · 탭마다 콕 집어 나오는 짧은 영어 학습 카드
//  · 목소리는 절대 문장 중간에 끊지 않음: 재생 중 새 요청은 '끝까지 들려준 뒤' 이어서 재생(빠른 연타는 최신 것만)
// 말랑이·왁뿌볼·파닉스 화면 코드는 mongle-clock v4(index.html)의 검증된 구현을 그대로 가져왔고, 소리만 이 앱 엔진을 씀.
import {wake, ctx as acCtx, sfx} from './snd.js';

const $ = s => document.querySelector(s);
const $$ = s => Array.prototype.slice.call(document.querySelectorAll(s));
const pad2 = n => (n < 10 ? '0' : '') + n;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

const state = { sqColor: 0, waxBusy: false, waxCracks: 0, expIdx: -1, expSeen: 0, waxCat: 'mix' };

// ══════════ 말풍선 두 개: #vtoast(문장 재생·재생 중 표시) / #lcard(탭마다 톡 나오는 학습 카드) ══════════
let toastT = 0, lcT = 0, vShowAt = 0;
function toastTop(){const eb=$('#ebar').getBoundingClientRect();const cd=$('#cd');const tr=$('#toolrow');const wc=(!$('#xwax').hidden)?$('#waxCats'):null;const cdb=(cd&&!cd.hidden)?cd.getBoundingClientRect().bottom+4:0;const trb=(tr&&!tr.hidden)?tr.getBoundingClientRect().bottom+4:0;const wcb=(wc&&wc.children.length)?wc.getBoundingClientRect().bottom+4:0;return Math.round(Math.max(eb.bottom+4,cdb,trb,wcb));}
function showV(en, ko, tag){
  $('#sayEn').textContent = en || '';
  $('#sayKo').textContent = ko || '';
  const tg = $('#sayTag');
  if (tag) { tg.textContent = tag; tg.hidden = false; } else tg.hidden = true;
  const t = $('#vtoast');
  t.style.top = toastTop() + 'px';
  t.classList.add('on'); vShowAt = performance.now();
  clearTimeout(toastT);
  if (!V.playing) toastT = setTimeout(() => { if (!V.playing) t.classList.remove('on', 'playing'); }, 2300);
}
function hideVSoon(ms){ clearTimeout(toastT); toastT = setTimeout(() => { if (!V.playing) $('#vtoast').classList.remove('on', 'playing'); }, ms == null ? 1100 : ms); }
// 원본 코드 호환용(소리 없이 글자만)
function showSay(en, ko, tag){ showV(en, ko, tag); }

function showCard(c){
  const e = $('#lcard');
  $('#lcEmoji').textContent = c.emoji || '✨';
  $('#lcTag').textContent = c.tag || '영어 한 입';
  $('#lcEn').textContent = c.en || '';
  $('#lcKo').textContent = c.ko || '';
  const vt = $('#vtoast');
  e.style.top = (toastTop() + (vt.classList.contains('on') ? 36 : 0)) + 'px';
  e.classList.add('on');
  clearTimeout(lcT); lcT = setTimeout(() => { e.classList.remove('on', 'playing'); }, 2300);
}

// ══════════ 목소리: ../mongle-clock/voice/*.mp3 를 Web Audio 로 이어 붙여 재생 ══════════
const VURL = k => '../mongle-clock/voice/' + k + '.mp3';
const AU = { cache: {}, busy: {}, last: { key: '', mode: '', dur: 0, err: 0 } };
function loadBuf(key){
  if (AU.cache[key]) return Promise.resolve(AU.cache[key]);
  if (AU.busy[key]) return AU.busy[key];
  const c = acCtx(); if (!c) return Promise.resolve(null);
  const p = fetch(VURL(key)).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
    .then(ab => new Promise((res, rej) => { try { c.decodeAudioData(ab, res, rej); } catch (e) { rej(e); } }))
    .then(buf => { delete AU.busy[key]; AU.cache[key] = buf; return buf; })
    .catch(() => { delete AU.busy[key]; return null; });
  AU.busy[key] = p; return p;
}
const player = new Audio(); player.preload = 'auto';
function playClipEl(key){
  return new Promise(res => {
    let done = false;
    function fin(ok){ if (done) return; done = true; try { player.onended = null; player.onerror = null; } catch (e) {} res(ok); }
    try {
      player.pause(); player.src = VURL(key); player.currentTime = 0;
      player.onended = () => fin(true); player.onerror = () => fin(false);
      const pr = player.play(); if (pr && pr.catch) pr.catch(() => fin(false));
      setTimeout(() => fin(false), 9000);
    } catch (e) { fin(false); }
  });
}
// 클립 한 묶음 재생(이음새 0). 절대 중간에 끊지 않음. 반환: 다 재생되었으면 true
function playPhrase(keys){
  wake();
  const c = acCtx();
  return Promise.all(keys.map(loadBuf)).then(bufs => {
    if (bufs.some(b => !b)) {
      let pe = Promise.resolve(true);
      keys.forEach(k => { pe = pe.then(ok => ok ? playClipEl(k) : false); });
      return pe.then(ok => { AU.last = { key: keys.join('+'), mode: 'element', dur: 0, err: 0 }; return !!ok; });
    }
    try {
      if (!c) { AU.last = { key: keys.join('+'), mode: 'element', dur: 0, err: 0 }; return true; }
      const t0 = c.currentTime + 0.035;
      let at = t0; const srcs = [];
      for (let i = 0; i < bufs.length; i++) {
        const b = bufs[i]; const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination);
        const startAt = i === 0 ? at : Math.max(c.currentTime + 0.004, at - 0.010);
        s.start(startAt); srcs.push(s); at = startAt + b.duration;
      }
      const dur = at - t0;
      AU.last = { key: keys.join('+'), mode: 'buffer', dur: Math.round(dur * 100) / 100, err: 0 };
      return new Promise(res => {
        let finished = false;
        srcs[srcs.length - 1].onended = () => { if (finished) return; finished = true; res(true); };
        setTimeout(() => { if (!finished) { finished = true; res(true); } }, Math.max(140, dur * 1000 + 700));
      });
    } catch (e) { AU.last.err = 2; return false; }
  }).catch(() => false);
}
function playClip(key){ return playPhrase([key]); }

// 안전한 대체: 폰의 영어 음성(rate 0.78)
let enVoice = null;
function loadVoices(){
  try {
    const vs = window.speechSynthesis.getVoices() || [];
    enVoice = vs.filter(v => /^en[-_]US/i.test(v.lang)).filter(v => /Google|Samantha|Aria|Jenny|Zira|Alex/i.test(v.name))[0]
      || vs.filter(v => /^en[-_]US/i.test(v.lang))[0] || vs.filter(v => /^en/i.test(v.lang))[0] || null;
  } catch (e) {}
}
if ('speechSynthesis' in window) { try { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {} }
function ttsSpeak(text, rate){
  rate = rate || 0.78;
  return new Promise(res => {
    if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return res(false);
    let done = false;
    function fin(){ if (done) return; done = true; res(true); }
    try {
      const u = new window.SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = rate; u.pitch = 1.05; if (enVoice) u.voice = enVoice;
      u.onend = fin; u.onerror = fin; window.speechSynthesis.speak(u);
      setTimeout(fin, Math.max(900, Math.min(5000, text.length * 95)));
    } catch (e) { fin(); }
  });
}

// ══════════ 음성 재생 관리: 끝까지 듣기 · 겹침 방지 · 재생 중 표시 ══════════
// 요청(parts): 문자열(클립키) | {clip} | {keys:[..]} | {tts, rate} | {gap:ms}  (+ beat: 0/1/2 → 파닉스 박자 강조)
const V = { playing: false, seq: 0, cur: null, queue: null };
function cardParts(c){
  if (c.parts) return c.parts.slice();
  if (c.keys) return c.keys.slice();
  return [{tts: c.ttsText || c.en, rate: c.rate || 0.82}];
}
function markPlay(on, req){
  if (!req) return;
  if (req.lcard) $('#lcard').classList.toggle('playing', on);
  else {
    $('#vtoast').classList.toggle('playing', on);
    $$('.epill').forEach(b => b.classList.toggle('play', on && b.id === req.src));
  }
}
async function startReq(req){
  const token = ++V.seq;
  V.playing = true; V.cur = req;
  if (req.en !== undefined && !req.lcard) showV(req.en, req.ko || '', req.tag || '');
  markPlay(true, req);
  try {
    for (const p of req.parts) {
      if (token !== V.seq) return;
      if (typeof p === 'string') { await playPhrase([p]); }
      else if (p.gap) { await sleep(p.gap); }
      else if (p.tts !== undefined) { if (p.beat !== undefined) req.onPart && req.onPart(p); await ttsSpeak(p.tts, p.rate || 0.78); }
      else if (p.keys) { await playPhrase(p.keys); }
      else if (p.clip) { if (p.beat !== undefined) req.onPart && req.onPart(p); await playPhrase([p.clip]); }
    }
  } catch (e) {}
  if (token !== V.seq) return;
  V.playing = false; V.cur = null;
  markPlay(false, req);
  try { req.onDone && req.onDone(); } catch (e) {}
  if (V.queue) { const q = V.queue; V.queue = null; startReq(q); }
  else if (!req.lcard) hideVSoon(1100);
}
// 기본: 재생 중이면 '지금 문장이 끝난 뒤' 이어서(latest 한 개만 대기). drop: 재생 중이면 소리 없이 글자만.
function speak(parts, opt){
  opt = Object.assign({}, opt || {});
  opt.parts = parts; opt.mode = opt.mode || 'queue';
  if (V.playing) {
    if (opt.mode === 'drop') return false;
    V.queue = opt; return true;
  }
  startReq(opt); return true;
}
function speakNow(parts, opt){ opt = Object.assign({}, opt || {}); opt.mode = 'drop'; return speak(parts, opt); }
function newSeq(){ return ++V.seq; }   // (원본 코드 호환: 끊지 않음)

// 첫 터치 때 시계·말랑이 목소리를 미리 받아 두어 '누르자마자' 바로 들리게
let warmed = false;
function prefetch(){
  if (warmed) return; warmed = true;
  const d = new Date();
  const keys = ['q_day', 'q_date', 'q_time'];
  ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].forEach(c => keys.push('itsday_' + c));
  keys.push('date_' + pad2(d.getMonth() + 1) + pad2(d.getDate()));
  const h = d.getHours() % 12 || 12, m = d.getMinutes();
  if (m === 0) keys.push('onhour_' + pad2(h)); else keys.push('hour_' + pad2(h), 'min_' + pad2(m));
  ['sq_squishy', 'sq_soft', 'sq_wiggle', 'sq_happy', 'sq_bouncy', 'sq_pink', 'sq_mint', 'sq_yellow', 'sq_purple', 'sq_blue', 'misc_great'].forEach(k => keys.push(k));
  keys.forEach((k, i) => setTimeout(() => { if (acCtx()) loadBuf(k); }, i * 45));
}

// ══════════ 영어 시계·날짜 바 (mongle-clock의 구어체 통문장 음성 그대로) ══════════
const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_ABBR = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_CODE = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_KO = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth', 'twenty-fifth', 'twenty-sixth', 'twenty-seventh', 'twenty-eighth', 'twenty-ninth', 'thirtieth', 'thirty-first'];
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
const MIN_WORD = [];
for (let mi = 0; mi < 60; mi++) MIN_WORD[mi] = mi === 0 ? '' : mi < 10 ? 'oh ' + ONES[mi] : mi < 20 ? ONES[mi] : TENS[Math.floor(mi / 10)] + (mi % 10 ? '-' + ONES[mi % 10] : '');
const HOUR_WORD = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];

function tick(){
  const d = new Date();
  $('#tDay').textContent = DAY_ABBR[d.getDay()];
  $('#tDate').textContent = MONTH_ABBR[d.getMonth()] + ' ' + d.getDate();
  const h = d.getHours(), h12 = (h % 12) || 12;
  $('#tTime').textContent = h12 + ':' + pad2(d.getMinutes()) + ' ' + (h < 12 ? 'AM' : 'PM');
}
function speakDay(){
  const i = new Date().getDay();
  speak(['q_day', {gap: 150}, 'itsday_' + DAY_CODE[i]], {
    en: 'What day is it today? It\'s ' + DAY_FULL[i] + '!', ko: '오늘은 무슨 요일이야? ' + DAY_KO[i] + '요일!', tag: '🕐 영어 시계 · 요일', src: 'eDay'
  });
}
function dateKey(d){ return 'date_' + pad2(d.getMonth() + 1) + pad2(d.getDate()); }
function speakDate(){
  const d = new Date(), m = d.getMonth(), dd = d.getDate();
  speak(['q_date', {gap: 150}, dateKey(d)], {
    en: 'What\'s the date today? It\'s ' + MONTH_FULL[m] + ' ' + ORD[dd] + '!', ko: '오늘은 몇 월 며칠이야? ' + (m + 1) + '월 ' + dd + '일!', tag: '🕐 영어 시계 · 날짜', src: 'eDate'
  });
}
function timeKeys(d){
  const h = d.getHours() % 12 || 12, m = d.getMinutes();
  if (m === 0) return ['onhour_' + pad2(h)];
  return ['hour_' + pad2(h), 'min_' + pad2(m)];
}
function timeEn(d){
  const h = d.getHours() % 12 || 12, m = d.getMinutes();
  if (m === 0) return 'It\'s ' + HOUR_WORD[h % 12] + ' o\'clock!';
  return 'It\'s ' + HOUR_WORD[h % 12] + ' ' + MIN_WORD[m] + '!';
}
function timeKo(d){
  const h = d.getHours() % 12 || 12, m = d.getMinutes();
  return h + '시 ' + (m === 0 ? '정각' : m + '분');
}
function speakTime(){
  const d = new Date();
  speak(['q_time', {gap: 120}, { keys: timeKeys(d) }], { en: 'What time is it? ' + timeEn(d), ko: '지금 몇 시야? ' + timeKo(d), tag: '🕐 영어 시계 · 시간', src: 'eTime' });
}

// ══════════ 반짝이 ══════════
function sparks(origin){
  let ox = window.innerWidth / 2, oy = window.innerHeight / 2;
  if (origin && origin.getBoundingClientRect) { const r = origin.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; }
  const cols = ['#ff9cc4', '#8fe6cd', '#ffe08d', '#c9b4ff', '#a9ddff'];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('i'); s.className = 'spark';
    const a = Math.random() * Math.PI * 2, d = rnd(50, 150);
    s.style.left = ox + 'px'; s.style.top = oy + 'px'; s.style.background = cols[i % 5];
    s.style.setProperty('--sx', (Math.cos(a) * d).toFixed(0) + 'px'); s.style.setProperty('--sy', (Math.sin(a) * d).toFixed(0) + 'px');
    document.body.appendChild(s);
    setTimeout(el => el.remove(), 950, s);
  }
}

// ══════════ 데이터 (mongle-clock 원본 그대로) ══════════
var SQ_COLORS=[
  {code:'pink',   en:'Pink',   ko:'딸기우유 핑크', g:['#ffe3ef','#ffb3d3','#ff8fbe'], ring:'#ffb3d3'},
  {code:'mint',   en:'Mint',   ko:'민트',         g:['#e2fbf2','#b4f0dd','#7fe0c6'], ring:'#8fe6cd'},
  {code:'yellow', en:'Yellow', ko:'버터크림 옐로', g:['#fff8d9','#ffe9a3','#ffd66b'], ring:'#ffe08d'},
  {code:'purple', en:'Purple', ko:'라벤더',       g:['#f1ebff','#dccfff','#bfa8ff'], ring:'#c9b4ff'},
  {code:'blue',   en:'Blue',   ko:'베이비 블루',   g:['#e6f6ff','#c3e9ff','#9dd9ff'], ring:'#a9ddff'}
];
var PHON=[
  {ch:'a', w:'apple',    e:'🍎', ph:'æ',  hint:'ah'},
  {ch:'b', w:'ball',     e:'⚽', ph:'b',  hint:'buh'},
  {ch:'c', w:'cat',      e:'🐱', ph:'k',  hint:'kuh'},
  {ch:'d', w:'dog',      e:'🐶', ph:'d',  hint:'duh'},
  {ch:'e', w:'egg',      e:'🥚', ph:'e',  hint:'eh'},
  {ch:'f', w:'fish',     e:'🐟', ph:'f',  hint:'fuh'},
  {ch:'g', w:'goat',     e:'🐐', ph:'g',  hint:'guh'},
  {ch:'h', w:'hat',      e:'🎩', ph:'h',  hint:'huh'},
  {ch:'i', w:'igloo',    e:'🏠', ph:'ɪ',  hint:'ih'},
  {ch:'j', w:'jam',      e:'🍓', ph:'dʒ', hint:'juh'},
  {ch:'k', w:'kite',     e:'🪁', ph:'k',  hint:'kuh'},
  {ch:'l', w:'lion',     e:'🦁', ph:'l',  hint:'luh'},
  {ch:'m', w:'monkey',   e:'🐵', ph:'m',  hint:'muh'},
  {ch:'n', w:'nose',     e:'👃', ph:'n',  hint:'nuh'},
  {ch:'o', w:'octopus',  e:'🐙', ph:'ɒ',  hint:'ah'},
  {ch:'p', w:'pig',      e:'🐷', ph:'p',  hint:'puh'},
  {ch:'q', w:'queen',    e:'👑', ph:'kw', hint:'kwuh'},
  {ch:'r', w:'rabbit',   e:'🐰', ph:'r',  hint:'ruh'},
  {ch:'s', w:'sun',      e:'☀️', ph:'s',  hint:'sss'},
  {ch:'t', w:'tiger',    e:'🐯', ph:'t',  hint:'tuh'},
  {ch:'u', w:'umbrella', e:'☂️', ph:'ʌ',  hint:'uh'},
  {ch:'v', w:'van',      e:'🚐', ph:'v',  hint:'vuh'},
  {ch:'w', w:'water',    e:'💧', ph:'w',  hint:'wuh'},
  {ch:'x', w:'box',      e:'📦', ph:'ks', hint:'ks'},
  {ch:'y', w:'yellow',   e:'💛', ph:'j',  hint:'yuh'},
  {ch:'z', w:'zebra',    e:'🦓', ph:'z',  hint:'zzz'}
];
var EXPR=[
  {emoji:'🍃', en:'Take it easy!',            ko:'무리하지 마 / 잘 가',          tip:'헤어질 때 "잘 가~", 힘들어 보이는 친구에게 "무리하지 마!"'},
  {emoji:'👌', en:'No worries!',              ko:'괜찮아, 신경 쓰지 마',         tip:'미안하다고 할 때 "괜찮아, 신경 쓰지 마!"'},
  {emoji:'👍', en:'Sounds good!',             ko:'좋아!',                      tip:'약속이나 제안에 동의할 때 "좋아, 그렇게 하자!"'},
  {emoji:'🙈', en:'My bad!',                  ko:'내 실수야, 미안!',            tip:'작은 실수를 했을 때 가볍게 "내 실수야, 미안!"'},
  {emoji:'🙂', en:'I\'m good.',               ko:'괜찮아, 됐어',                tip:'권유를 정중히 사양할 때 "난 괜찮아, 됐어!"'},
  {emoji:'💪', en:'You got this!',            ko:'너 할 수 있어!',              tip:'긴장한 친구에게 "너라면 할 수 있어!"'},
  {emoji:'🌞', en:'Have a good one!',         ko:'좋은 하루 보내!',             tip:'헤어질 때 편하게 "좋은 하루 보내~!"'},
  {emoji:'✋', en:'Wait a sec!',              ko:'잠깐만!',                    tip:'급히 멈춰 세울 때 "잠깐만!"'},
  {emoji:'🏃', en:'I\'m on my way!',          ko:'지금 가고 있어!',             tip:'약속 장소로 출발했다고 알릴 때 "지금 가고 있어!"'},
  {emoji:'🤩', en:'That\'s awesome!',         ko:'대박 멋지다!',                tip:'좋은 소식에 신나게 "대박 멋지다!"'},
  {emoji:'🍀', en:'Lucky me!',                ko:'나 운 좋다!',                 tip:'좋은 일이 생겼을 때 "나 운 좋다!"'},
  {emoji:'🙋', en:'Count me in!',             ko:'나도 껴 줘!',                 tip:'친구들이 같이 놀자고 할 때 "나도 껴 줘!"'},
  {emoji:'👋', en:'What\'s up?',              ko:'어때? 별일 없어?',            tip:'반가운 친구에게 가볍게 "어때? 별일 없어?"'},
  {emoji:'🍽️', en:'I\'m starving!',           ko:'배고파 죽겠어!',              tip:'배가 많이 고플 때 "배고파 죽겠어!"'},
  {emoji:'🌇', en:'Let\'s call it a day.',    ko:'오늘은 여기까지!',            tip:'일이나 놀이를 마무리할 때 "오늘은 여기까지!"'},
  {emoji:'🤗', en:'Long time no see!',        ko:'오랜만이야!',                 tip:'오랜만에 만난 사람에게 "오랜만이야!"'},
  {emoji:'🐢', en:'Better late than never!',  ko:'늦어도 안 하는 것보단 낫지!',  tip:'늦게라도 시작했을 때 "안 하는 것보단 낫지!"'},
  {emoji:'🙌', en:'Same here!',               ko:'나도 마찬가지!',              tip:'친구 말에 공감할 때 "나도 마찬가지!"'},
  {emoji:'⏳', en:'Give me a sec.',           ko:'잠깐만 줘',                   tip:'바로 대답하기 전에 "잠깐만 줘!"'},
  {emoji:'🎉', en:'Good for you!',            ko:'잘됐다!',                    tip:'친구의 좋은 일을 축하할 때 "잘됐다!"'},
  {emoji:'🫶', en:'No problem!',              ko:'별거 아니야!',                tip:'부탁을 들어주며 "별거 아니야!"'},
  {emoji:'🔍', en:'I\'ll check it out.',      ko:'확인해 볼게',                 tip:'나중에 살펴보겠다고 할 때 "확인해 볼게!"'},
  {emoji:'💡', en:'That makes sense.',        ko:'말이 되네!',                  tip:'이해가 됐을 때 "말이 되네!"'},
  {emoji:'🖐️', en:'Hold on!',                ko:'잠깐 기다려!',                tip:'잠시만 기다려 달라고 할 때 "잠깐 기다려!"'},
  {emoji:'🌟', en:'Way to go!',               ko:'잘했어, 최고!',               tip:'잘했을 때 "잘했어, 최고!"'},
  {emoji:'🥱', en:'I\'m beat.',               ko:'나 완전 지쳤어',              tip:'힘들게 일한 뒤 "나 완전 지쳤어"'},
  {emoji:'🌙', en:'Sleep tight!',             ko:'푹 자!',                     tip:'잠자기 전에 "푹 자!"'},
  {emoji:'🍰', en:'Piece of cake!',           ko:'식은 죽 먹기!',               tip:'쉽게 해냈을 때 "식은 죽 먹기!"'},
  {emoji:'🤷', en:'Never mind.',              ko:'아니야, 신경 쓰지 마',         tip:'그냥 안 해도 된다고 할 때 "아니야, 신경 쓰지 마"'},
  {emoji:'👋', en:'See you around!',          ko:'또 보자!',                    tip:'헤어질 때 가볍게 "또 보자!"'}
];
function expKey(i){ return 'exp_' + pad2(i + 1); }


// ══════════ 탭별 짧은 영어 학습 카드 데이터 ══════════
const ALPHA_KO = {apple:'사과', ball:'공', cat:'고양이', dog:'개', egg:'달걀', fish:'물고기', goat:'염소', hat:'모자', igloo:'이글루', jam:'잼', kite:'연', lion:'사자', monkey:'원숭이', nose:'코', octopus:'문어', pig:'돼지', queen:'여왕', rabbit:'토끼', sun:'해', tiger:'호랑이', umbrella:'우산', van:'승합차', water:'물', box:'상자', yellow:'노랑', zebra:'얼룩말'};

const JEL_ITEM = {
  '딸기젤리': {emoji:'🍓', en:'Strawberry jelly!', ko:'딸기 젤리', ttsText:'Strawberry jelly!', tag:'🍓 젤리 영어'},
  '카라멜 푸딩': {emoji:'🍮', en:'Caramel pudding!', ko:'카라멜 푸딩', ttsText:'Caramel pudding!', tag:'🍮 젤리 영어'},
  '찰랑오리': {emoji:'🦆', en:'Wobbly duck!', ko:'찰랑찰랑 오리', ttsText:'Wobbly duck!', tag:'🦆 젤리 영어'},
  '포도젤리': {emoji:'🍇', en:'Grape jelly!', ko:'포도 젤리', ttsText:'Grape jelly!', tag:'🍇 젤리 영어'},
  '바다젤리볼': {emoji:'🌊', en:'Ocean jelly ball!', ko:'바다 젤리 공', ttsText:'Ocean jelly ball!', tag:'🌊 젤리 영어'},
  '무지개젤리': {emoji:'🌈', en:'Rainbow jelly!', ko:'무지개 젤리', ttsText:'Rainbow jelly!', tag:'🌈 젤리 영어'},
  '별밤소다': {emoji:'✨', en:'Starry soda!', ko:'별밤 소다', ttsText:'Starry night soda!', tag:'✨ 젤리 영어'},
  '초코푸딩냥': {emoji:'🐱', en:'Choco cat pudding!', ko:'초코 푸딩 고양이', ttsText:'Choco cat pudding!', tag:'🐱 젤리 영어'}
};
const JEL_GEN = [
  {emoji:'🍮', en:'Jiggly!', ko:'흔들흔들!', keys:['sq_wiggle'], tag:'🫧 젤리 영어'},
  {emoji:'🫠', en:'Squishy!', ko:'말랑말랑!', keys:['sq_squishy'], tag:'🫧 젤리 영어'},
  {emoji:'🥰', en:'So soft!', ko:'너무 부드러워!', keys:['sq_soft'], tag:'🫧 젤리 영어'},
  {emoji:'🏀', en:'Bouncy!', ko:'통통 튀어!', keys:['sq_bouncy'], tag:'🫧 젤리 영어'},
  {emoji:'😊', en:'Happy!', ko:'행복해!', keys:['sq_happy'], tag:'🫧 젤리 영어'},
  {emoji:'🎨', en:'Pink!', ko:'분홍색', keys:['sq_pink'], tag:'🎨 색 영어'},
  {emoji:'🎨', en:'Yellow!', ko:'노란색', keys:['sq_yellow'], tag:'🎨 색 영어'},
  {emoji:'🎨', en:'Purple!', ko:'보라색', keys:['sq_purple'], tag:'🎨 색 영어'},
  {emoji:'🎨', en:'Blue!', ko:'파란색', keys:['sq_blue'], tag:'🎨 색 영어'},
  {emoji:'✨', en:'Shiny!', ko:'반짝반짝', ttsText:'Shiny!', tag:'🫧 젤리 영어'},
  {emoji:'🍬', en:'Sweet!', ko:'달콤해', ttsText:'Sweet!', tag:'🫧 젤리 영어'},
  {emoji:'🤏', en:'Squish it!', ko:'꾹 눌러 봐!', ttsText:'Squish it!', tag:'🫧 젤리 영어'},
  {emoji:'🫧', en:'Jelly!', ko:'젤리', ttsText:'Jelly!', tag:'🫧 젤리 영어'}
];
const SLM_ITEM = {
  '딸기우유': {emoji:'🎨', en:'Pink!', ko:'분홍색 딸기우유', keys:['sq_pink'], tag:'🎨 색 영어'},
  '무지개': {emoji:'🌈', en:'Rainbow!', ko:'무지개', ttsText:'Rainbow!', tag:'🌈 슬라임 영어'},
  '은하수': {emoji:'🌌', en:'Galaxy!', ko:'은하수', ttsText:'Galaxy!', tag:'🌌 슬라임 영어'},
  '수박': {emoji:'🍉', en:'Watermelon!', ko:'수박', ttsText:'Watermelon!', tag:'🍉 슬라임 영어'},
  '바다젤리': {emoji:'🎨', en:'Blue!', ko:'파란색 바다', keys:['sq_blue'], tag:'🎨 색 영어'},
  '버터': {emoji:'🎨', en:'Yellow!', ko:'노란색 버터', keys:['sq_yellow'], tag:'🎨 색 영어'},
  '민트초코': {emoji:'🎨', en:'Mint!', ko:'민트색', keys:['sq_mint'], tag:'🎨 색 영어'},
  '솜사탕': {emoji:'🍬', en:'Cotton candy!', ko:'솜사탕', ttsText:'Cotton candy!', tag:'🍬 슬라임 영어'}
};
const SLM_GEN = [
  {emoji:'🌀', en:'Swirl it!', ko:'빙글빙글 휘저어!', ttsText:'Swirl it!', tag:'🫧 슬라임 영어'},
  {emoji:'🖐️', en:'Stretch it!', ko:'쭉 늘여 봐!', ttsText:'Stretch it!', tag:'🫧 슬라임 영어'},
  {emoji:'🥣', en:'Mix it!', ko:'섞어 봐!', ttsText:'Mix it!', tag:'🫧 슬라임 영어'},
  {emoji:'👆', en:'Touch it!', ko:'톡 만져 봐!', ttsText:'Touch it!', tag:'🫧 슬라임 영어'},
  {emoji:'🌊', en:'Wavy!', ko:'물결처럼 출렁!', ttsText:'Wavy!', tag:'🫧 슬라임 영어'},
  {emoji:'🍬', en:'Sticky!', ko:'쫀득쫀득!', ttsText:'Sticky!', tag:'🫧 슬라임 영어'},
  {emoji:'✨', en:'Glossy!', ko:'반들반들 윤나!', ttsText:'Glossy!', tag:'🫧 슬라임 영어'}
];
const SHAPE_EN = ['Square!', 'Circle!', 'Heart!', 'Star!'];
const SHAPE_KO = ['네모 모양!', '동그라미 모양!', '하트 모양!', '별 모양!'];
const SHAPE_EMOJI = ['🟦', '🔵', '💗', '⭐'];

const KEY_SOL_KO = ['도', '레', '미', '파', '솔', '라', '시', '도', '레'];
const KEY_SOL_EN = ['do', 're', 'mi', 'fa', 'sol', 'la', 'ti', 'do', 're'];
const KEY_SOL_SAY = ['doh', 'ray', 'mee', 'fah', 'sohl', 'lah', 'tee', 'doh', 'ray'];
let keySeq = 0;
function studyKey(info){
  const toy = info && info.toy || {};
  if (toy.note){                     // 도레미 키캡은 계이름 영어로
    const i = Math.max(0, Math.min(8, (info.i | 0)));
    sayCard({emoji: '🎹', en: KEY_SOL_KO[i] + ' · ' + KEY_SOL_EN[i] + '!', ko: '계이름 ' + KEY_SOL_KO[i] + ' (' + KEY_SOL_EN[i] + ')', ttsText: KEY_SOL_SAY[i] + '!', rate: .8, tag: '🎵 계이름 영어'}, 'drop');
    return;
  }
  const ch = String.fromCharCode(97 + (keySeq % 26)); keySeq++;
  const P = PHON.find(p => p.ch === ch);
  sayCard({emoji: P.e, en: ch.toUpperCase() + ' ' + ch + ' · ' + P.w, ko: ch.toUpperCase() + ' · ' + P.w + ' (' + (ALPHA_KO[P.w] || '') + ')', keys: ['let_' + ch, {gap: 170}, {clip: 'word_' + ch}], tag: '🔤 알파벳 영어'}, 'queue');
}

const NUM_EN = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const NUM_KO = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스물'];
function numberEn(n){ if (n <= 20) return NUM_EN[n]; const t = Math.floor(n / 10), o = n % 10; return (t === 2 ? 'twenty' : t === 3 ? 'thirty' : t === 4 ? 'forty' : 'fifty') + (o ? '-' + NUM_EN[o] : ''); }
function studyBub(info){
  if (info && info.done){
    sayCard({emoji: '🎉', en: 'Great job! You popped them all!', ko: '다 터졌어! 정말 잘했어!', keys: ['misc_great'], tag: '🎉 칭찬 영어'}, 'drop');
    return;
  }
  const n = Math.max(1, (info && info.n || 1));
  const en = numberEn(n), ko = n <= 20 ? NUM_KO[n] : String(n);
  const parts = n <= 20 ? ['num_' + pad2(n)] : [{tts: en + '!', rate: .8}];
  sayCard({emoji: '🔢', en: en + '!', ko: ko + ' (' + n + ')', parts, tag: '🔢 숫자 세기'}, 'drop');
}

const MRG_TIER = [
  {emoji: '🟤', en: 'Bean!', ko: '콩', ttsText: 'Bean!'},
  {emoji: '🍒', en: 'Berry!', ko: '방울', ttsText: 'Berry!'},
  {emoji: '🍇', en: 'Grape!', ko: '포도', ttsText: 'Grape!'},
  {emoji: '🍊', en: 'Tangerine!', ko: '귤', ttsText: 'Tangerine!'},
  {emoji: '🌿', en: 'Mint!', ko: '민트', ttsText: 'Mint!'},
  {emoji: '🍑', en: 'Peach!', ko: '복숭아', ttsText: 'Peach!'},
  {emoji: '☁️', en: 'Sky!', ko: '하늘', ttsText: 'Sky!'},
  {emoji: '🥭', en: 'Mango!', ko: '망고', ttsText: 'Mango!'},
  {emoji: '🍈', en: 'Melon!', ko: '멜론', ttsText: 'Melon!'},
  {emoji: '💙', en: 'Blueberry!', ko: '블루베리', ttsText: 'Blueberry!'},
  {emoji: '🍉', en: 'Watermelon!', ko: '수박', ttsText: 'Watermelon!'}
];
function studyMrg(info){
  const k = Math.max(0, Math.min(MRG_TIER.length - 1, (info && info.k | 0)));
  const t = MRG_TIER[k];
  sayCard({emoji: t.emoji, en: t.en, ko: t.ko, ttsText: t.ttsText, tag: '🍇 합치기 영어'}, 'drop');
}

const SQ_FEEL = [
  {emoji: '😊', en: "I'm happy!", ko: '나는 행복해!', ttsText: "I'm happy!", tag: '💛 마음 영어'},
  {emoji: '😴', en: "I'm sleepy.", ko: '나는 졸려.', ttsText: "I'm sleepy.", tag: '💛 마음 영어'},
  {emoji: '👃', en: 'Touch your nose!', ko: '코를 만져 봐!', ttsText: 'Touch your nose!', tag: '🖐️ 몸 영어'},
  {emoji: '🤗', en: 'Give me a hug!', ko: '안아 줘!', ttsText: 'Give me a hug!', tag: '💛 마음 영어'},
  {emoji: '😋', en: "I'm hungry!", ko: '배고파!', ttsText: "I'm hungry!", tag: '💛 마음 영어'},
  {emoji: '🙌', en: 'High five!', ko: '하이파이브!', ttsText: 'High five!', tag: '🖐️ 몸 영어'},
  {emoji: '👀', en: 'Look at me!', ko: '나를 봐!', ttsText: 'Look at me!', tag: '🖐️ 몸 영어'},
  {emoji: '🦶', en: 'Touch your toes!', ko: '발가락을 만져 봐!', ttsText: 'Touch your toes!', tag: '🖐️ 몸 영어'},
  {emoji: '😄', en: "I'm excited!", ko: '신나!', ttsText: "I'm excited!", tag: '💛 마음 영어'}
];

// 왁뿌볼 보물 덱: 원어민 표현 30 + 요일·달·숫자·날씨 + 알파벳·파닉스 + 생활 영단어·문장
const WAX_CATS = [['mix', '🎲 섞어서'], ['exp', '💎 원어민'], ['day', '📅 요일·숫자'], ['abc', '🔤 알파벳'], ['life', '🏠 생활 영어']];
const LIFE_WORDS = [
  {emoji: '🔴', en: 'Red', ko: '빨강'}, {emoji: '🔵', en: 'Blue', ko: '파랑'}, {emoji: '🟡', en: 'Yellow', ko: '노랑'}, {emoji: '🟢', en: 'Green', ko: '초록'},
  {emoji: '🎨', en: 'Pink', ko: '분홍'}, {emoji: '🎨', en: 'Purple', ko: '보라'}, {emoji: '⚫', en: 'Black', ko: '검정'}, {emoji: '⚪', en: 'White', ko: '하양'},
  {emoji: '👩', en: 'Mom', ko: '엄마'}, {emoji: '👨', en: 'Dad', ko: '아빠'}, {emoji: '👧', en: 'Sister', ko: '언니·누나·여동생'}, {emoji: '👦', en: 'Brother', ko: '오빠·형·남동생'},
  {emoji: '👵', en: 'Grandma', ko: '할머니'}, {emoji: '👴', en: 'Grandpa', ko: '할아버지'},
  {emoji: '🐶', en: 'Dog', ko: '개'}, {emoji: '🐱', en: 'Cat', ko: '고양이'}, {emoji: '🐦', en: 'Bird', ko: '새'}, {emoji: '🐟', en: 'Fish', ko: '물고기'}, {emoji: '🦆', en: 'Duck', ko: '오리'}, {emoji: '🐻', en: 'Bear', ko: '곰'},
  {emoji: '🥛', en: 'Milk', ko: '우유'}, {emoji: '🍞', en: 'Bread', ko: '빵'}, {emoji: '🥚', en: 'Egg', ko: '달걀'}, {emoji: '💧', en: 'Water', ko: '물'}, {emoji: '🍚', en: 'Rice', ko: '밥'}, {emoji: '🍌', en: 'Banana', ko: '바나나'},
  {emoji: '🌞', en: 'Good morning!', ko: '좋은 아침!'}, {emoji: '🙏', en: 'Thank you!', ko: '고마워!'}, {emoji: '❤️', en: 'I love you!', ko: '사랑해!'}, {emoji: '😊', en: 'How are you?', ko: '잘 지내?'},
  {emoji: '🍚', en: "I'm hungry.", ko: '배고파.'}, {emoji: '🎈', en: "Let's play!", ko: '놀자!'}, {emoji: '🧼', en: 'Wash your hands.', ko: '손 씻자!'}, {emoji: '🪥', en: 'Brush your teeth.', ko: '양치하자!'},
  {emoji: '👋', en: 'See you tomorrow!', ko: '내일 봐!'}, {emoji: '🙋', en: 'Excuse me.', ko: '실례합니다.'}
];
let WAX_DECKS = null;
function buildWaxDecks(){
  const exp = EXPR.map((x, i) => ({emoji: x.emoji, en: x.en, ko: x.ko, tip: x.tip, keys: [expKey(i)], group: 'exp', label: '원어민 표현'}));
  const day = [];
  DAY_FULL.forEach((d, i) => day.push({emoji: '📅', en: "It's " + d + '!', ko: DAY_KO[i] + '요일!', tip: d + ' = ' + DAY_KO[i] + '요일', keys: ['itsday_' + DAY_CODE[i]], group: 'day', label: '요일'}));
  MONTH_ABBR.forEach((m, i) => day.push({emoji: '📆', en: MONTH_FULL[i], ko: MONTH_KO[i], tip: MONTH_KO[i] + ' = ' + MONTH_FULL[i], keys: ['month_' + m.toLowerCase()], group: 'day', label: '달'}));
  for (let n = 1; n <= 20; n++) day.push({emoji: '🔢', en: NUM_EN[n].charAt(0).toUpperCase() + NUM_EN[n].slice(1), ko: NUM_KO[n] + ' (' + n + ')', tip: n + ' = ' + NUM_EN[n], keys: ['num_' + pad2(n)], group: 'day', label: '숫자'});
  [['sunny', '☀️', "It's sunny!", '날씨가 맑아!', 'sunny = 맑은'], ['rainy', '🌧️', "It's rainy!", '비가 와!', 'rainy = 비 오는'], ['snowy', '❄️', "It's snowy!", '눈이 와!', 'snowy = 눈 오는'], ['windy', '🌬️', "It's windy!", '바람이 불어!', 'windy = 바람 부는'], ['hot', '🥵', "It's hot!", '더워!', 'hot = 더운'], ['cool', '😎', "It's cool!", '시원해!', 'cool = 시원한']].forEach(w => day.push({emoji: w[1], en: w[2], ko: w[3], tip: w[4], keys: ['wx_' + w[0]], group: 'day', label: '날씨'}));
  const abc = PHON.map(P => ({emoji: P.e, en: P.ch.toUpperCase() + ' ' + P.ch + ' · ' + P.w, ko: P.ch.toUpperCase() + ' · ' + P.w + ' (' + (ALPHA_KO[P.w] || '') + ')', tip: P.w + ' = ' + (ALPHA_KO[P.w] || ''), keys: ['let_' + P.ch, {gap: 260}, {clip: 'word_' + P.ch}], group: 'abc', label: '알파벳'}));
  const life = [];
  [['listen', '👂', 'Listen carefully!', '잘 들어 봐!', '듣기 좋은 말'], ['your_turn', '🙌', 'Your turn!', '네 차례야!', '차례를 넘겨줄 때'], ['great', '🌟', 'Great!', '잘했어!', '칭찬할 때'], ['open', '📖', 'Open!', '열어 봐!', '열 때'], ['tap', '👆', 'Tap!', '톡! 톡!', '톡 누를 때']].forEach(m => life.push({emoji: m[1], en: m[2], ko: m[3], tip: m[4], keys: ['misc_' + m[0]], group: 'life', label: '생활 영어'}));
  LIFE_WORDS.forEach(w => life.push({emoji: w.emoji, en: w.en, ko: w.ko, tip: '생활 영단어 · 문장', ttsText: w.en, rate: .8, group: 'life', label: '생활 영어'}));
  return {exp, day, abc, life, mix: [...exp, ...day, ...abc, ...life]};
}

var SQ_WORDS = [
  ['sq_squishy', 'Squishy!', '쫀득쫀득!'],
  ['sq_soft', 'So soft!', '말랑말랑~'],
  ['sq_wiggle', 'Wiggle!', '흔들흔들!'],
  ['sq_happy', 'Happy!', '행복해!'],
  ['sq_bouncy', 'Bouncy!', '통통 튀어!']
];
let sqWordTimer = null, sqN = 0;
function sqSay(key, en, ko){
  sqN++;
  let card = null;
  if (sqN % 3 === 0) card = SQ_FEEL[(Math.floor(sqN / 3) - 1) % SQ_FEEL.length];
  const w = $('#sqWord');
  w.textContent = card ? card.en : en;
  w.classList.add('on');
  clearTimeout(sqWordTimer);
  sqWordTimer = setTimeout(() => { w.classList.remove('on'); }, 2600);
  if (card) sayCard(card, 'drop');
  else sayCard({emoji: '🫧', en, ko, keys: [key], tag: '🫧 말랑이 영어'}, 'drop');
}



var Squishy = (function(){
  var cv = $('#sqCanvas'), stage = $('#sqStage');
  var gl = null;
  try{
    var glOpt = { alpha:true, antialias:true, depth:false, stencil:false, preserveDrawingBuffer:true, premultipliedAlpha:true };
    gl = cv.getContext('webgl', glOpt) || cv.getContext('experimental-webgl', glOpt);
  }catch(e){ gl = null; }
  if(!gl) return makeSquishy2D(cv, stage);

  var EXT = 1.42;          // p-space range: [-EXT, EXT] over the square canvas (body radius = 1)
  var VS = [
    'attribute vec2 a_pos;',
    'void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }'
  ].join('\n');
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform float uExt;',
    'uniform vec3 uC0;',
    'uniform vec3 uC1;',
    'uniform vec3 uC2;',
    'uniform vec3 uDent[6];',
    'uniform float uSig;',
    'uniform vec2 uWob;',
    'uniform float uSqueeze;',
    'float dome(float rr){ return sqrt(max(0.0, 1.0 - pow(rr, 2.5))); }',
    'float sdRoundBox(vec2 p, vec2 b, float r){',
    '  vec2 q = abs(p) - b + r;',
    '  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;',
    '}',
    'float softbox(vec3 R, vec2 c, vec2 hs, float rot, float blur){',
    '  float cs = cos(rot); float sn = sin(rot);',
    '  vec2 q = R.xy - c;',
    '  q = vec2(cs * q.x + sn * q.y, -sn * q.x + cs * q.y);',
    '  float d = sdRoundBox(q, hs, min(hs.x, hs.y) * 0.9);',
    '  return 1.0 - smoothstep(-blur, blur, d);',
    '}',
    // sum of spring dimples (+ raised surrounding ring) at p
    'float dentAt(vec2 p){',
    '  float s = 0.0;',
    '  for (int i = 0; i < 6; i++){',
    '    vec3 dn = uDent[i];',
    '    vec2 d = p - dn.xy;',
    '    float r2 = dot(d, d);',
    '    float g = exp(-r2 / (2.0 * uSig * uSig));',
    '    float rr = sqrt(r2) + 1e-4;',
    '    float ring = exp(-pow(rr - uSig * 1.75, 2.0) / (2.0 * uSig * 0.58 * uSig * 0.58));',
    '    s += dn.z * (g - 0.20 * ring);',
    '  }',
    '  return s;',
    '}',
    'float bodyR(vec2 p){',
    '  float ang = atan(p.y + 1e-5, p.x);',
    '  return 1.0 + uWob.x * cos(2.0 * ang + uWob.y) + uWob.x * 0.4 * cos(3.0 * ang - uWob.y * 0.7);',
    '}',
    'float heightAt(vec2 p){',
    '  float rr = length(p) / bodyR(p);',
    '  float z = dome(rr) * (1.0 - 0.22 * uSqueeze);',
    '  return z - dentAt(p);',
    '}',
    'void main(){',
    '  vec2 p = (gl_FragCoord.xy / uRes * 2.0 - 1.0) * uExt;',
    '  float px = 2.0 * uExt / uRes.y;',
    '  float Rr = bodyR(p);',
    '  float rl = length(p);',
    '  float rr = rl / Rr;',
    '  float aa = px * 1.4;',
    '  float body = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, rr);',

    // contact shadow below
    '  vec2 sp = (p - vec2(0.0, -1.00 + 0.05 * uSqueeze)) / vec2(1.06, 0.27 + 0.03 * uSqueeze);',
    '  float shadow = exp(-dot(sp, sp) * 2.1) * (0.40 - 0.06 * uSqueeze);',

    // height + normal (finite difference)
    '  float eps = 0.012;',
    '  float z0 = heightAt(p);',
    '  float zx = heightAt(p + vec2(eps, 0.0));',
    '  float zy = heightAt(p + vec2(0.0, eps));',
    '  vec3 N = normalize(vec3(clamp(-(zx - z0) / eps, -1.6, 1.6), clamp(-(zy - z0) / eps, -1.6, 1.6), 1.0));',
    '  vec3 Ns = normalize(mix(N, vec3(0.0, 0.0, 1.0), 0.80));',   // 완만한 반사용 노멀(딤플 벽면 반사 완화)
    '  float ds = dentAt(p);',

    // jelly body colour (light → mid → deep)
    '  vec3 base = mix(uC2, uC1, smoothstep(1.02, 0.30, rr));',
    '  base = mix(base, uC0, smoothstep(0.62, 0.0, rr) * 0.72);',
    '  float thin = smoothstep(0.66, 1.0, rr);',
    '  base += uC0 * thin * 0.30;',

    '  vec3 V = vec3(0.0, 0.0, 1.0);',
    '  vec3 L1 = normalize(vec3(-0.42, 0.58, 0.70));',
    '  float wrap = dot(N, L1) * 0.5 + 0.5;',
    '  float nv = clamp(N.z, 0.0, 1.0);',
    '  float fres = pow(1.0 - clamp(Ns.z, 0.0, 1.0), 2.6);',
    '  vec3 H1 = normalize(L1 + V);',
    '  float spec = pow(max(dot(N, H1), 0.0), 150.0) * 1.25;',
    '  vec3 R = reflect(-V, Ns);',
    '  float sbA = softbox(R, vec2(-0.32, 0.40), vec2(0.24, 0.085), 0.42, 0.09);',
    '  float sbB = softbox(R, vec2(0.34, 0.14), vec2(0.08, 0.036), -0.55, 0.05);',

    '  vec3 col = base * (0.58 + 0.64 * wrap);',
    '  float dcl = clamp(ds / 0.46, 0.0, 1.0);',
    '  col *= 1.0 - 0.52 * dcl;',                 // dimple depth occlusion
    '  col += uC1 * 0.30 * dcl;',                 // pastel subsurface glow inside the press
    '  float datt = 1.0 - 0.90 * dcl;',
    '  col += vec3(1.0) * (spec * (1.0 - 0.7 * dcl) * 0.9 + (sbA * 0.85 + sbB * 0.4) * datt);',
    '  col += uC1 * 0.30 * dcl * clamp(dot(N, L1), 0.0, 1.0);',
    '  col += vec3(1.0, 0.98, 1.0) * fres * 0.45;',
    '  float edge = smoothstep(0.955, 1.0, rr) * body;',
    '  col = mix(col, vec3(1.0), edge * 0.38);',

    // face: warps with wobble and gets pulled toward active dimples
    '  vec2 f = p;',
    '  float sq = 1.0 + 0.14 * uSqueeze;',
    '  f.x /= sq; f.y *= sq;',
    '  for (int i = 0; i < 6; i++){',
    '    vec3 dn = uDent[i];',
    '    vec2 d = p - dn.xy;',
    '    float g = exp(-dot(d, d) / (2.0 * uSig * uSig * 1.6));',
    '    f += (dn.xy - f) * dn.z * 0.45 * g;',
    '  }',
    '  f += vec2(sin(uWob.y), cos(uWob.y * 1.3)) * uWob.x * 0.30;',

    '  float eyeW = 0.086;',
    '  float eyeH = max(0.03, 0.120 * (1.0 - 0.42 * uSqueeze));',
    '  float ea = px / min(eyeW, eyeH) * 1.2;',
    '  float eL = length((f - vec2(-0.30, 0.10)) / vec2(eyeW, eyeH));',
    '  float eR = length((f - vec2( 0.30, 0.10)) / vec2(eyeW, eyeH));',
    '  float eyeM = max(1.0 - smoothstep(1.0 - ea, 1.0 + ea, eL), 1.0 - smoothstep(1.0 - ea, 1.0 + ea, eR));',
    '  float glL = 1.0 - smoothstep(0.5, 0.9, length((f - vec2(-0.325, 0.135)) / vec2(0.028, 0.036)));',
    '  float glR = 1.0 - smoothstep(0.5, 0.9, length((f - vec2( 0.275, 0.135)) / vec2(0.028, 0.036)));',
    '  vec3 ink = vec3(0.34, 0.25, 0.39);',
    '  vec3 eyeCol = mix(ink, vec3(1.0), max(glL, glR) * 0.95);',
    '  vec2 mq = f - vec2(0.0, -0.04);',
    '  float mr = length(mq);',
    '  float mw = 0.028 + 0.010 * uSqueeze;',
    '  float mrad = 0.195 + 0.05 * uSqueeze;',
    '  float mouth = (1.0 - smoothstep(mw - px * 1.5, mw + px * 1.5, abs(mr - mrad))) * smoothstep(0.012, -0.012, mq.y);',
    '  col = mix(col, eyeCol, eyeM);',
    '  col = mix(col, ink, mouth * (1.0 - eyeM));',

    '  vec3 shCol = vec3(0.44, 0.30, 0.46);',
    '  vec3 prem = col * body + shCol * shadow * (1.0 - body);',
    '  float alpha = body + shadow * (1.0 - body);',
    '  gl_FragColor = vec4(prem, alpha);',
    '}'
  ].join('\n');

  var prog = null, UL = {}, quadBuf = null, dpr = 1, W = 240, pxSize = 240;
  var active = false, raf = 0, frames = 0, lastTs = 0;
  var dents = [], TMAX = 0.60, SIG = 0.42;
  var wobAmp = 0, wobPhase = 0, maxDepth = 0, totalPress = 0, pokeN = 0;
  var dentU = new Float32Array(18);
  var colors = [0.9, 0.9, 0.9, 0.8, 0.8, 0.8, 0.7, 0.7, 0.7];
  var lost = false;

  function compile(type, src){
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if(!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(sh));
    return sh;
  }
  function initGL(){
    var vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, FS);
    prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    UL.pos = gl.getAttribLocation(prog, 'a_pos');
    UL.res = gl.getUniformLocation(prog, 'uRes');
    UL.ext = gl.getUniformLocation(prog, 'uExt');
    UL.c0 = gl.getUniformLocation(prog, 'uC0');
    UL.c1 = gl.getUniformLocation(prog, 'uC1');
    UL.c2 = gl.getUniformLocation(prog, 'uC2');
    UL.dent = gl.getUniformLocation(prog, 'uDent[0]');
    UL.sig = gl.getUniformLocation(prog, 'uSig');
    UL.wob = gl.getUniformLocation(prog, 'uWob');
    UL.squeeze = gl.getUniformLocation(prog, 'uSqueeze');
    quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.clearColor(0, 0, 0, 0);
  }
  try{ initGL(); }catch(err){
    try{
      var nc = cv.cloneNode(false);
      cv.parentNode.replaceChild(nc, cv);
    }catch(e2){}
    return makeSquishy2D(stage.querySelector('#sqCanvas'), stage);
  }

  function hex2rgb(h){
    h = h.replace('#', '');
    if(h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function setColor(i){
    var g = SQ_COLORS[i].g;
    var a = hex2rgb(g[0]), b = hex2rgb(g[1]), c = hex2rgb(g[2]);
    colors = [a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]];
  }
  setColor(0);

  function resize(){
    var sw = stage.clientWidth, sh = stage.clientHeight;
    if(!sw || !sh) return;
    var size = Math.round(Math.max(150, Math.min(sw * 0.94, sh * 0.98, 290)));
    if(size === W && cv.width) return;
    W = size;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    pxSize = Math.min(Math.round(size * dpr), 520);
    cv.style.width = W + 'px'; cv.style.height = W + 'px';
    cv.width = pxSize; cv.height = pxSize;
    gl.viewport(0, 0, pxSize, pxSize);
  }

  function loc(e){
    var r = cv.getBoundingClientRect();
    var u = (e.clientX - r.left) / r.width * 2 - 1;
    var v = 1 - (e.clientY - r.top) / r.height * 2;
    return { x: u * EXT, y: v * EXT };
  }
  function addDent(id, x, y){
    var d = Math.sqrt(x * x + y * y);
    if(d > 1.05) return null;                       // 젤리 몸통을 눌렀을 때만
    if(d > 0.82){ var k = 0.82 / d; x *= k; y *= k; }
    if(dents.length >= 6){
      var cut = -1;
      for(var q = 0; q < dents.length; q++){ if(!dents[q].hold){ cut = q; break; } }
      dents.splice(cut >= 0 ? cut : 0, 1);
    }
    var dn = { id: id, x: x, y: y, depth: 0, vel: 0, hold: true };
    dents.push(dn);
    wobAmp = Math.max(wobAmp, 0.030); wobPhase = 0.6;
    return dn;
  }

  cv.addEventListener('pointerdown', function(e){
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    if(!cv.width) resize();
    try{ cv.setPointerCapture(e.pointerId); }catch(err){}
    var p = loc(e);
    var dn = addDent(e.pointerId, p.x, p.y);
    if(!dn) return;
    sfx('slime');
    var w = pick(SQ_WORDS);
    sqSay(w[0], w[1], w[2]);
  });
  cv.addEventListener('pointermove', function(e){
    var p = loc(e);
    for(var i = 0; i < dents.length; i++){
      if(dents[i].id === e.pointerId && dents[i].hold){
        var d = Math.sqrt(p.x * p.x + p.y * p.y);
        if(d > 0.86){ var k = 0.86 / d; p.x *= k; p.y *= k; }
        dents[i].x = p.x; dents[i].y = p.y;
      }
    }
  });
  function up(e){
    for(var i = 0; i < dents.length; i++){
      if(dents[i].id === e.pointerId && dents[i].hold){ dents[i].hold = false; }
    }
    wobAmp = Math.max(wobAmp, 0.022); wobPhase = 0.2;
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  function poke(n){
    if(!cv.width) resize();
    for(var i = 0; i < (n || 1); i++){
      var a = rnd(0, 6.28), d = rnd(0, 0.26);
      addDent('poke' + (++pokeN), Math.cos(a) * d, Math.sin(a) * d);
    }
    wobAmp = Math.max(wobAmp, 0.035); wobPhase = 0.3;
    setTimeout(function(){
      for(var i = 0; i < dents.length; i++){ if(String(dents[i].id).indexOf('poke') === 0) dents[i].hold = false; }
    }, 280);
  }

  function render(){
    var i;
    var pressSum = 0;
    for(i = 0; i < dents.length; i++) pressSum += Math.max(0, dents[i].depth);
    var sq = Math.min(1, pressSum / (TMAX * 1.15));
    for(i = 0; i < 6; i++){
      if(i < dents.length){ dentU[i * 3] = dents[i].x; dentU[i * 3 + 1] = dents[i].y; dentU[i * 3 + 2] = dents[i].depth; }
      else { dentU[i * 3] = 0; dentU[i * 3 + 1] = 0; dentU[i * 3 + 2] = 0; }
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);
    gl.uniform2f(UL.res, pxSize, pxSize);
    gl.uniform1f(UL.ext, EXT);
    gl.uniform3f(UL.c0, colors[0], colors[1], colors[2]);
    gl.uniform3f(UL.c1, colors[3], colors[4], colors[5]);
    gl.uniform3f(UL.c2, colors[6], colors[7], colors[8]);
    gl.uniform3fv(UL.dent, dentU);
    gl.uniform1f(UL.sig, SIG);
    gl.uniform2f(UL.wob, wobAmp, wobPhase);
    gl.uniform1f(UL.squeeze, sq);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(UL.pos);
    gl.vertexAttribPointer(UL.pos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function step(ts){
    if(!active) return;
    raf = requestAnimationFrame(step);
    var dt = lastTs ? Math.min(48, ts - lastTs) : 16.7;
    lastTs = ts;
    var f = dt / 16.7;
    frames++;
    for(var i = dents.length - 1; i >= 0; i--){
      var dn = dents[i];
      var target = dn.hold ? TMAX : 0;
      dn.vel += (target - dn.depth) * 0.24 * f;
      dn.vel *= Math.pow(0.80, f);
      dn.depth += dn.vel * f;
      if(dn.depth > TMAX * 1.15){ dn.depth = TMAX * 1.15; dn.vel *= 0.5; }
      if(dn.depth > maxDepth) maxDepth = dn.depth;
      if(dn.depth > 0) totalPress += dn.depth;
      if(!dn.hold && Math.abs(dn.depth) < 0.006 && Math.abs(dn.vel) < 0.004) dents.splice(i, 1);
    }
    wobPhase += 0.24 * f;
    wobAmp *= Math.pow(0.945, f);
    if(wobAmp < 0.0004) wobAmp = 0.0004;      // 은은한 숨쉬기 흔들림
    if(!lost) render();
  }

  function start(){
    if(active) return;
    resize();
    active = true;
    lastTs = 0;
    raf = requestAnimationFrame(step);
  }
  function stop(){ active = false; if(raf) cancelAnimationFrame(raf); raf = 0; }
  function debug(){
    var renderer = '';
    try{
      var dbg = gl.getExtension('WEBGL_debug_renderer_info');
      renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    }catch(e){}
    return {
      mode: 'webgl', active: active, frames: frames, W: cv.width, H: cv.height, cssW: W,
      R: 100, maxDepth: Math.round(maxDepth * 1000) / 1000, wobAmp: Math.round(wobAmp * 1000) / 1000,
      dents: dents.map(function(d){ return { x: Math.round(d.x * 100) / 100, y: Math.round(d.y * 100) / 100, depth: Math.round(d.depth * 1000) / 1000, hold: d.hold }; }),
      color: state.sqColor, renderer: String(renderer).slice(0, 90)
    };
  }

  cv.addEventListener('webglcontextlost', function(e){ if(e && e.preventDefault) e.preventDefault(); lost = true; }, false);
  cv.addEventListener('webglcontextrestored', function(){ lost = false; try{ initGL(); }catch(e){} W = 0; resize(); }, false);
  window.addEventListener('resize', function(){ if(active) setTimeout(resize, 60); });
  window.addEventListener('orientationchange', function(){ if(active) setTimeout(resize, 180); });
  return { start: start, stop: stop, resize: resize, poke: poke, debug: debug, setColor: setColor };
})();


function renderSqColors(){
  var box = $('#sqColors');
  box.innerHTML = '';
  SQ_COLORS.forEach(function(c, i){
    var b = document.createElement('button');
    b.className = 'cdot' + (i === state.sqColor ? ' on' : '');
    b.style.background = 'linear-gradient(150deg,' + c.g[0] + ',' + c.g[1] + ' 60%,' + c.g[2] + ')';
    b.style.setProperty('--ring', c.ring);
    b.setAttribute('aria-label', c.en);
    b.addEventListener('click', function(){ selectSqColor(i, true); });
    box.appendChild(b);
  });
}
function selectSqColor(i, speak){
  state.sqColor = i;
  $$('#sqColors .cdot').forEach(function(el, j){ el.classList.toggle('on', j === i); });
  if(Squishy.setColor) Squishy.setColor(i);
  Squishy.poke(1);
  if(speak){
    var c = SQ_COLORS[i];
    sfx('slime');
    sayCard({emoji: '🎨', en: c.en + '!', ko: c.ko + ' 젤리!', keys: ['sq_' + c.code], tag: '🎨 색 영어'}, 'drop');
  }
}
$('#sqSqueeze').addEventListener('click', function(){
  Squishy.poke(2);
  sfx('slime');
  var w = pick(SQ_WORDS);
  sqSay(w[0], w[1], w[2]);
});


function makeSquishy2D(cv, stage){
  var ctx = cv.getContext('2d');
  var W = 240, H = 240, dpr = 1, R = 82;
  var active = false, raf = 0;
  var dents = [];
  var wobAmp = 0, wobPhase = 0;
  var lastTs = 0, frames = 0, maxDepth = 0, totalPress = 0;
  var DMAX_K = 0.34;
  var pokeN = 0;

  function angDiff(a, b){
    var d = a - b;
    while(d > Math.PI) d -= 6.283185307;
    while(d < -Math.PI) d += 6.283185307;
    return d;
  }
  function resize(){
    var sw = stage.clientWidth, sh = stage.clientHeight;
    if(!sw || !sh) return;
    var size = Math.round(Math.max(150, Math.min(sw * 0.94, sh * 0.98, 290)));
    if(size === W && cv.width) return;
    W = H = size;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    R = W * 0.34;
  }
  function loc(e){
    var r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }
  function addDent(id, x, y){
    var cx = W / 2, cy = H / 2;
    var dx = x - cx, dy = y - cy, d = Math.sqrt(dx*dx + dy*dy);
    if(d > R * 1.12) return null;
    if(d > R * 0.86){ var k = R * 0.86 / d; x = cx + dx*k; y = cy + dy*k; }
    var dn = { id: id, x: x, y: y, depth: 0, vel: 0, r: R * 0.46, hold: true };
    dents.push(dn);
    wobAmp = Math.max(wobAmp, R * 0.028); wobPhase = 0.6;
    return dn;
  }
  cv.addEventListener('pointerdown', function(e){
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    if(!cv.width) resize();
    try{ cv.setPointerCapture(e.pointerId); }catch(err){}
    var p = loc(e);
    var dn = addDent(e.pointerId, p.x, p.y);
    if(!dn) return;
    sfx('slime');
    var w = pick(SQ_WORDS);
    sqSay(w[0], w[1], w[2]);
  });
  cv.addEventListener('pointermove', function(e){
    var p = loc(e);
    for(var i=0;i<dents.length;i++){
      if(dents[i].id === e.pointerId && dents[i].hold){ dents[i].x = p.x; dents[i].y = p.y; }
    }
  });
  function up(e){
    for(var i=0;i<dents.length;i++){
      if(dents[i].id === e.pointerId && dents[i].hold){ dents[i].hold = false; }
    }
    wobAmp = Math.max(wobAmp, R * 0.02); wobPhase = 0.2;
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  function poke(n){
    var cx = W / 2, cy = H / 2;
    if(!cv.width) resize();
    for(var i=0;i<(n || 1);i++){
      var a = rnd(0, 6.28), d = rnd(0, R * 0.28);
      dents.push({ id: 'poke' + (++pokeN), x: cx + Math.cos(a)*d, y: cy + Math.sin(a)*d, depth: 0, vel: 0, r: R * 0.46, hold: true });
    }
    wobAmp = Math.max(wobAmp, R * 0.03); wobPhase = 0.3;
    setTimeout(function(){
      for(var i=0;i<dents.length;i++){ if(String(dents[i].id).indexOf('poke') === 0) dents[i].hold = false; }
    }, 280);
  }

  function tracePath(pts){
    ctx.beginPath();
    var n = pts.length;
    var m0x = (pts[n-1][0] + pts[0][0]) / 2, m0y = (pts[n-1][1] + pts[0][1]) / 2;
    ctx.moveTo(m0x, m0y);
    for(var i=0;i<n;i++){
      var p = pts[i], q = pts[(i+1) % n];
      ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    ctx.closePath();
  }

  function render(){
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2, g = SQ_COLORS[state.sqColor].g;
    var N = 72, pts = [], pressSum = 0;
    for(var d=0; d<dents.length; d++) pressSum += Math.max(0, dents[d].depth);
    var sq = Math.min(1, pressSum / (R * DMAX_K * 0.9));
    for(var k=0;k<N;k++){
      var th = k / N * 6.283185307 - Math.PI;
      var r = R * (1 + 0.014 * Math.sin(3*th + 0.8));
      r += wobAmp * Math.cos(2*th + wobPhase) + wobAmp * 0.4 * Math.cos(3*th - wobPhase*0.7);
      for(var j=0;j<dents.length;j++){
        var dn = dents[j];
        var ddx = dn.x - cx, ddy = dn.y - cy;
        var thd = Math.atan2(ddy, ddx);
        var delta = angDiff(th, thd);
        r -= dn.depth * 0.62 * Math.exp(-(delta*delta) / (2 * 0.44 * 0.44));
        var opp = angDiff(th, thd + Math.PI);
        r += dn.depth * 0.26 * Math.exp(-(opp*opp) / (2 * 0.9 * 0.9));
      }
      if(r < R * 0.45) r = R * 0.45;
      pts.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]);
    }
    ctx.save();
    var shY = cy + R * (1.02 - sq * 0.03);
    var sg = ctx.createRadialGradient(cx, shY, 0, cx, shY, R * 1.3);
    sg.addColorStop(0, 'rgba(170,100,150,' + (0.34 - sq * 0.06).toFixed(3) + ')');
    sg.addColorStop(0.55, 'rgba(170,100,150,0.15)');
    sg.addColorStop(1, 'rgba(170,100,150,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.ellipse(cx, shY, R * 1.3, R * 0.21, 0, 0, 6.2832); ctx.fill();
    ctx.restore();

    tracePath(pts);
    var lg = ctx.createLinearGradient(cx - R*0.75, cy - R*0.8, cx + R*0.75, cy + R*0.85);
    lg.addColorStop(0, g[0]); lg.addColorStop(0.5, g[1]); lg.addColorStop(1, g[2]);
    ctx.fillStyle = lg; ctx.fill();

    ctx.save(); tracePath(pts); ctx.clip();
    var hg = ctx.createRadialGradient(cx - R*0.36, cy - R*0.44, 0, cx - R*0.36, cy - R*0.44, R*1.05);
    hg.addColorStop(0, 'rgba(255,255,255,0.82)'); hg.addColorStop(0.42, 'rgba(255,255,255,0.26)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hg; ctx.fillRect(cx - R*1.6, cy - R*1.6, R*3.2, R*3.2);
    var bgd = ctx.createRadialGradient(cx + R*0.46, cy + R*0.52, R*0.05, cx + R*0.46, cy + R*0.52, R*1.18);
    bgd.addColorStop(0, 'rgba(116,66,124,0.22)'); bgd.addColorStop(1, 'rgba(116,66,124,0)');
    ctx.fillStyle = bgd; ctx.fillRect(cx - R*1.6, cy - R*1.6, R*3.2, R*3.2);
    for(var q=0;q<dents.length;q++){
      var dn2 = dents[q];
      var dd = dn2.depth;
      if(Math.abs(dd) < 0.25) continue;
      var rr = dn2.r;
      if(dd > 0){
        var press = Math.min(1, dd / (R * DMAX_K));
        var a = 0.12 + 0.32 * press;
        var dg = ctx.createRadialGradient(dn2.x - dd*0.24, dn2.y - dd*0.24, 0, dn2.x, dn2.y, rr * 1.12);
        dg.addColorStop(0, 'rgba(108,60,116,' + a.toFixed(3) + ')');
        dg.addColorStop(0.55, 'rgba(108,60,116,' + (a*0.4).toFixed(3) + ')');
        dg.addColorStop(1, 'rgba(108,60,116,0)');
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(dn2.x, dn2.y, rr * 1.12, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.24 + 0.3 * press).toFixed(3) + ')';
        ctx.lineWidth = Math.max(1.4, dd * 0.10); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(dn2.x, dn2.y, rr * 0.8, Math.PI * 0.18, Math.PI * 0.56); ctx.stroke();
      } else {
        var bgr = ctx.createRadialGradient(dn2.x - dd*0.3, dn2.y - dd*0.3, 0, dn2.x, dn2.y, rr);
        bgr.addColorStop(0, 'rgba(255,255,255,0.5)'); bgr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = bgr; ctx.beginPath(); ctx.arc(dn2.x, dn2.y, rr, 0, 6.2832); ctx.fill();
      }
    }
    ctx.restore();

    tracePath(pts);
    ctx.strokeStyle = 'rgba(255,255,255,0.78)'; ctx.lineWidth = Math.max(2.5, R*0.035); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx - R*0.35, cy - R*0.48, R*0.25, R*0.115, -0.6, 0, 6.2832);
    ctx.fillStyle = 'rgba(255,255,255,0.62)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + R*0.4, cy - R*0.3, R*0.07, R*0.05, 0.6, 0, 6.2832);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
    ctx.restore();

    var fy = cy - R * 0.06;
    var eyeH = Math.max(2.2, R * 0.125 * (1 - 0.5 * sq));
    var exx = R * 0.25;
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.beginPath(); ctx.ellipse(cx - exx, fy, R*0.10, eyeH, 0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + exx, fy, R*0.10, eyeH, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.96)'; ctx.lineWidth = Math.max(3, R*0.052); ctx.lineCap = 'round';
    var mw = R * (0.19 + 0.05 * sq);
    ctx.beginPath();
    ctx.moveTo(cx - mw, fy + R * 0.25);
    ctx.quadraticCurveTo(cx, fy + R * 0.25 + R * (0.2 + 0.08 * sq), cx + mw, fy + R * 0.25);
    ctx.stroke();
  }

  function step(ts){
    if(!active) return;
    raf = requestAnimationFrame(step);
    var dt = lastTs ? Math.min(48, ts - lastTs) : 16.7;
    lastTs = ts;
    var f = dt / 16.7;
    frames++;
    var Tmax = R * DMAX_K;
    for(var i=dents.length-1;i>=0;i--){
      var dn = dents[i];
      var target = dn.hold ? Tmax : 0;
      dn.vel += (target - dn.depth) * 0.24 * f;
      dn.vel *= Math.pow(0.80, f);
      dn.depth += dn.vel * f;
      if(dn.depth > Tmax * 1.15){ dn.depth = Tmax * 1.15; dn.vel *= 0.5; }
      if(dn.depth > maxDepth) maxDepth = dn.depth;
      if(dn.depth > 0) totalPress += dn.depth;
      if(!dn.hold && Math.abs(dn.depth) < 0.15 && Math.abs(dn.vel) < 0.06) dents.splice(i, 1);
    }
    wobPhase += 0.24 * f;
    wobAmp *= Math.pow(0.945, f);
    render();
  }

  function start(){
    if(active) return;
    resize();
    active = true;
    lastTs = 0;
    raf = requestAnimationFrame(step);
  }
  function stop(){ active = false; if(raf) cancelAnimationFrame(raf); raf = 0; }
  function debug(){
    return {
      mode: '2d', active: active, frames: frames, W: W, H: H, R: Math.round(R * 10) / 10,
      maxDepth: Math.round(maxDepth * 10) / 10,
      dents: dents.map(function(d){ return { x: Math.round(d.x), y: Math.round(d.y), depth: Math.round(d.depth * 10) / 10, hold: d.hold }; })
    };
  }

  window.addEventListener('resize', function(){ if(active) setTimeout(resize, 60); });
  window.addEventListener('orientationchange', function(){ if(active) setTimeout(resize, 180); });
  return { start: start, stop: stop, resize: resize, poke: poke, debug: debug };
}

/* ---------------- 3) 왁뿌볼 (3-tap crack → native expression treasure) ---------------- */
var waxBall = $('#waxBall'), shards = $('#shards'), treasure = $('#treasure'), waxHint = $('#waxHint'), waxPop = $('#waxPop');
/* 유리알 왁스 조각: 밝은 크리스탈 조각(그라데이션 + 흰 테두리) */
var SHARD_COLS = [
  ['#ffe3ef', '#ff9cc6', '#e9a7ff'], ['#e6fff6', '#8fe6cd', '#9dd9ff'], ['#fff8d6', '#ffe08d', '#ffb3d3'],
  ['#f1ebff', '#c9b4ff', '#a98cff'], ['#e6f6ff', '#a9ddff', '#c9b4ff']
];
var WAX_CRACKS = {
  1: ['M86 16 L80 32 L90 46 L82 62 L92 78 L86 94',
      'M90 46 L104 42 L114 50',
      'M82 62 L70 68 L62 62'],
  2: ['M54 32 L66 44 L58 58 L68 68',
      'M124 44 L112 54 L120 68 L108 80',
      'M118 92 L108 102 L112 116 L102 128',
      'M70 104 L76 118 L68 132 L74 146',
      'M92 78 L104 90 L98 102',
      'M60 92 L70 104',
      'M86 94 L84 112 L90 124']
};
function buildWaxCracks(){
  [1, 2].forEach(function(n){
    var g = $('#crackG' + n); if(!g) return;
    var body = WAX_CRACKS[n].map(function(d){ return '<path d="' + d + '"/>'; }).join('');
    g.innerHTML = '<g class="crack-halo">' + body + '</g><g class="crack-shade">' + body + '</g><g class="crack-core">' + body + '</g>';
  });
}
function makeShards(n){
  shards.innerHTML = '';
  for(var i=0;i<n;i++){
    var s = document.createElement('i'); s.className = 'shard';
    var a = Math.random()*Math.PI*2, dist = rnd(56, 150);
    s.style.setProperty('--tx', (Math.cos(a)*dist).toFixed(0)+'px');
    s.style.setProperty('--ty', (Math.sin(a)*dist).toFixed(0)+'px');
    s.style.setProperty('--r', (Math.random()*360-180).toFixed(0)+'deg');
    var sc = SHARD_COLS[i % SHARD_COLS.length];
    s.style.setProperty('--sh1', sc[1]);
    s.style.setProperty('--sh2', sc[2]);
    s.style.width = rnd(14, 30).toFixed(0) + 'px';
    s.style.height = rnd(14, 30).toFixed(0) + 'px';
    s.style.animationDelay = (Math.random()*0.06).toFixed(2) + 's';
    shards.appendChild(s);
  }
}
buildWaxCracks();
function crackWax(){
  if(state.waxBusy || state.waxCracks >= 3) return;
  state.waxCracks++;
  var n = state.waxCracks;
  if (n >= 3) sfx('waxBreak'); else sfx('wax');
  newSeq();
  waxBall.classList.remove('hit'); void waxBall.offsetWidth; waxBall.classList.add('hit');
  if(n === 1){
    waxBall.classList.add('cracked');
    $('#crackG1').classList.add('show');
    waxHint.textContent = '🪶 금이 갔어! 한 번 더 톡! (1 / 3)';
    showSay('Crack!', '금이 갔어요! 한 번 더 톡! (1 / 3)');
  } else if(n === 2){
    $('#crackG2').classList.add('show');
    waxHint.textContent = '✨ 금이 더 갔어! 이제 한 번만 더! (2 / 3)';
    showSay('Almost there!', '금이 더 갔어요! 이제 한 번만 더 톡! (2 / 3)');
  } else {
    state.waxBusy = true;
    waxPop.classList.remove('on'); void waxPop.offsetWidth; waxPop.classList.add('on');
    waxBall.classList.add('gone');
    makeShards(22);
    showSay('콰사삭!', '와~ 원어민 표현 보물이 나왔어요!');
    setTimeout(function(){ shards.innerHTML = ''; openTreasure(); }, 340);
  }
}

// ══════════ 왁뿌볼 보물 열기 (공부 보물 덱 확장판) ══════════
let waxBag = [], waxLast = null, curExpr = null;
function nextWaxCard(){
  if (!WAX_DECKS) WAX_DECKS = buildWaxDecks();
  const D = WAX_DECKS[state.waxCat] || WAX_DECKS.mix;
  if (!waxBag.length) {
    waxBag = shuffle(D.slice());
    if (waxBag.length > 1 && waxBag[waxBag.length - 1] === waxLast) { const t = waxBag[waxBag.length - 1]; waxBag[waxBag.length - 1] = waxBag[0]; waxBag[0] = t; }
  }
  const idx = D.length - waxBag.length + 1, total = D.length;
  const card = waxBag.pop(); waxLast = card;
  return {card, idx, total};
}
function openTreasure(){
  const r = nextWaxCard();
  curExpr = r.card; state.expSeen++;
  $('#treEmoji').textContent = curExpr.emoji;
  $('#treKick').textContent = curExpr.label + ' 보물';
  $('#treNum').textContent = r.idx + ' / ' + r.total;
  $('#treEn').textContent = curExpr.en;
  $('#treKo').textContent = curExpr.ko;
  $('#treTip').textContent = curExpr.tip || '';
  treasure.hidden = false;
  waxHint.style.visibility = 'hidden';
  speak(cardParts(curExpr), {en: curExpr.en, ko: curExpr.ko, tag: '💎 ' + curExpr.label, src: 'wax'});
  sparks(treasure);
}
function replayTreasure(){
  if (!curExpr) return;
  speak(cardParts(curExpr), {en: curExpr.en, ko: curExpr.ko, tag: '💎 ' + curExpr.label, src: 'wax'});
}
function newWax(){
  treasure.hidden = true;
  waxBall.classList.remove('gone', 'hit', 'cracked');
  $('#crackG1').classList.remove('show');
  $('#crackG2').classList.remove('show');
  waxPop.classList.remove('on');
  shards.innerHTML = '';
  waxHint.style.visibility = '';
  waxHint.textContent = '톡! 톡! 톡! 세 번 두드려 깨서 영어 보물을 찾아봐!';
  state.waxBusy = false; state.waxCracks = 0;
  curExpr = null;
  sfx('bubble');
  showSay('New wax ball! 🥚', '톡! 톡! 톡! 세 번 두드려 깨 봐!', '🥚 새 왁뿌볼');
}
function buildWaxCats(){
  const box = $('#waxCats'); box.innerHTML = '';
  WAX_CATS.forEach(([k, n]) => {
    const b = document.createElement('button');
    b.className = 'wchip' + (state.waxCat === k ? ' on' : '');
    b.textContent = n; b.dataset.k = k;
    b.addEventListener('click', () => {
      wake(); sfx('keycap');
      state.waxCat = k;
      try { localStorage.setItem('jm_waxCat', k); } catch (e) {}
      $$('#waxCats .wchip').forEach(x => x.classList.toggle('on', x === b));
      waxBag = []; waxLast = null;
      showSay('New treasure box!', n.replace(/^\S+\s/, '') + ' 보물로 바꿨어!', '🥚 왁뿌볼 보물');
    });
    box.appendChild(b);
  });
}


// ══════════ 파닉스: 3박자 읽기 (C → /k/ → cat) — 박자 사이 짧고 리듬 있게 ══════════
let phIdx = 2, phLock = true, phToken = 0;
const PH_BEAT_GAP = 320;     // 글자 이름 → 소리 사이 (짧게: 크! 크! 캣!)
const PH_HINT_GAP = 140;     // 소리 두 번 사이
const PH_WORD_GAP = 300;     // 소리 → 단어 사이
function phBeats(){ return $$('#xph .beat'); }
function renderPh(){
  const L = PHON[phIdx];
  $('#btName').textContent = L.ch.toUpperCase() + ' ' + L.ch;
  $('#btSound').textContent = '/' + L.ph + '/ · /' + L.ph + '/';
  $('#btWord').textContent = L.e + ' ' + L.w;
  phBeats().forEach(b => b.classList.remove('on', 'done'));
  $$('#phPick .pchip').forEach((c, i) => c.classList.toggle('on', i === phIdx));
}
function buildPhPick(){
  const box = $('#phPick'); box.innerHTML = '';
  PHON.forEach((L, i) => {
    const b = document.createElement('button');
    b.className = 'pchip' + (i === phIdx ? ' on' : '');
    b.textContent = L.ch.toUpperCase();
    b.addEventListener('click', () => { wake(); sfx('keycap'); phIdx = i; renderPh(); readPh(); });
    box.appendChild(b);
  });
}
function setPhLock(locked){
  phLock = locked;
  const n = $('#phNext');
  n.disabled = locked;
  n.textContent = locked ? '다음 ▶ 🔒' : '다음 ▶';
  $('#phNote').innerHTML = locked ? '🔒 소리가 다 끝나야 <b>다음</b>이 열려요!' : '✅ 다 들었어요! <b>다음</b>을 눌러도 좋아요!';
}
function readPh(){
  const token = ++phToken;
  const L = PHON[phIdx];
  setPhLock(true);
  const bs = phBeats(); bs.forEach(b => b.classList.remove('on', 'done'));
  const parts = [
    {clip: 'let_' + L.ch, beat: 0},
    {gap: PH_BEAT_GAP},
    {tts: L.hint, rate: .7, beat: 1},
    {gap: PH_HINT_GAP},
    {tts: L.hint, rate: .7},
    {gap: PH_WORD_GAP},
    {clip: 'word_' + L.ch, beat: 2}
  ];
  speak(parts, {
    en: L.ch.toUpperCase() + ' → /' + L.ph + '/ → ' + L.w + '!', ko: L.ch.toUpperCase() + ' 이름 → 소리 → ' + L.w + ' (3박자!)', tag: '🔤 파닉스', src: 'ph',
    onPart(p){
      if (token !== phToken) return;
      const bs2 = phBeats();
      bs2.forEach((b, i) => { if (p.beat === i) { b.classList.remove('done'); b.classList.add('on'); } else if (p.beat > i) { b.classList.remove('on'); b.classList.add('done'); } });
    },
    onDone(){
      if (token !== phToken) return;
      phBeats().forEach((b, i) => { b.classList.remove('on'); b.classList.add('done'); });
      setPhLock(false);
    }
  });
}



// ══════════ 탭별 학습 카드 트리거 ══════════
let jelGen = 0, slmGen = 0, lastJel = '', lastSel = '';
const lastT = {};
const MIN_GAP = {jel: 1500, slm: 2400};
function sayCard(c, mode){
  showCard(c);
  const parts = cardParts(c);
  speak(parts, {lcard: true, mode: mode || 'queue', tag: c.tag});
}
function study(tab, info){
  info = info || {};
  const now = performance.now();
  if (MIN_GAP[tab] && now - (lastT[tab] || 0) < MIN_GAP[tab]) return;
  lastT[tab] = now;
  if (tab === 'jel'){
    const name = info.name || '';
    if (JEL_ITEM[name] && name !== lastJel){ lastJel = name; sayCard(JEL_ITEM[name], 'drop'); return; }
    lastJel = name;
    const c = JEL_GEN[jelGen++ % JEL_GEN.length];
    sayCard(c, c.keys ? 'drop' : 'drop');
  } else if (tab === 'slm'){
    const name = info.name || '';
    if (SLM_ITEM[name] && name !== lastSel){ lastSel = name; sayCard(SLM_ITEM[name], 'drop'); return; }
    lastSel = name;
    sayCard(SLM_GEN[slmGen++ % SLM_GEN.length], 'drop');
  } else if (tab === 'shape'){
    const i = Math.max(0, Math.min(3, info.i | 0));
    sayCard({emoji: SHAPE_EMOJI[i], en: SHAPE_EN[i], ko: SHAPE_KO[i], ttsText: SHAPE_EN[i], tag: '🔷 모양 영어'}, 'queue');
  } else if (tab === 'key'){ studyKey(info);
  } else if (tab === 'bub'){ studyBub(info);
  } else if (tab === 'mrg'){ studyMrg(info);
  }
}

// ══════════ 모듈 공개 API: main.js 가 탭 전환·화면 크기 변화 때 부름 ══════════
let cur = null;             // null | 'wax' | 'sq' | 'ph'
const XP = ['xwax', 'xsq', 'xph'];
function place(s){
  XP.forEach(id => {
    const e = document.getElementById(id); if (!e) return;
    e.style.left = s.x0 + 'px'; e.style.top = s.y0 + 'px';
    e.style.width = Math.max(60, s.x1 - s.x0) + 'px'; e.style.height = Math.max(100, s.y1 - s.y0) + 'px';
  });
  $('#vtoast').style.top = toastTop() + 'px';
}
function layout(s){
  place(s);
  if (cur === 'sq') Squishy.resize();
}
function enter(k, s){
  cur = k;
  wake();
  document.body.style.setProperty('--a', k === 'ph' ? '#e8f5ff' : k === 'sq' ? '#ffe4ef' : '#ffdbe9');
  document.body.style.setProperty('--b', k === 'ph' ? '#bfe4ff' : k === 'sq' ? '#ffb9d6' : '#ffb0d2');
  XP.forEach(id => { document.getElementById(id).hidden = (id !== 'x' + k); });
  if (s) place(s);
  if (k === 'sq') Squishy.start(); else Squishy.stop();
}
function leave(){
  if (!cur) return;
  cur = null;
  Squishy.stop();
  XP.forEach(id => { document.getElementById(id).hidden = true; });
  $('#lcard').classList.remove('on', 'playing');
}

// ── 초기화
try { const wc = localStorage.getItem('jm_waxCat'); if (wc && WAX_CATS.some(c => c[0] === wc)) state.waxCat = wc; } catch (e) {}
tick(); setInterval(tick, 1000);
renderSqColors();
buildWaxCats();
buildPhPick(); renderPh(); setPhLock(true);
waxBall.addEventListener('click', crackWax);
waxBall.addEventListener('animationend', e => { if (e.animationName === 'waxHit') waxBall.classList.remove('hit'); });
$('#treAgain').addEventListener('click', replayTreasure);
$('#treNew').addEventListener('click', newWax);
$('#phPlay').addEventListener('click', () => { wake(); sfx('keycap'); readPh(); });
$('#phPrev').addEventListener('click', () => { wake(); phIdx = (phIdx + PHON.length - 1) % PHON.length; renderPh(); sfx('keycap'); readPh(); });
$('#phNext').addEventListener('click', () => { if (phLock) return; wake(); phIdx = (phIdx + 1) % PHON.length; renderPh(); sfx('keycap'); readPh(); });

// 영어 시계·날짜: 누르는 즉시 재생(첫 터치에 소리 잠금 해제 + 미리 받기)
$('#eDay').addEventListener('click', () => { wake(); sfx('keycap'); speakDay(); });
$('#eDate').addEventListener('click', () => { wake(); sfx('keycap'); speakDate(); });
$('#eTime').addEventListener('click', () => { wake(); sfx('keycap'); speakTime(); });
document.addEventListener('pointerdown', () => { wake(); prefetch(); }, { capture: true, passive: true });
// 두 손가락 확대 금지(말랑이·왁뿌볼 위에서도 화면이 커지지 않게)
['gesturestart', 'gesturechange', 'gestureend'].forEach(n => document.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
$('#sqStage').addEventListener('touchstart', e => { if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });

export const X = {
  enter, leave, layout, place, study, wake,
  get cur(){ return cur; },
  get squishy(){ return Squishy.debug(); },
  get wax(){ return { cracks: state.waxCracks, busy: state.waxBusy, expIdx: state.expIdx, seen: state.expSeen, total: EXPR.length, cur: curExpr ? curExpr.en : null, cat: state.waxCat, bagLeft: waxBag.length, label: curExpr ? curExpr.label : null, group: curExpr ? curExpr.group : null }; },
  get voice(){ return { key: AU.last.key, mode: AU.last.mode, dur: AU.last.dur, err: AU.last.err, cached: Object.keys(AU.cache).length, playing: V.playing, queued: !!V.queue, seq: V.seq }; },
  get say(){ return { en: $('#sayEn').textContent, ko: $('#sayKo').textContent, tag: $('#sayTag').textContent, on: $('#vtoast').classList.contains('on'), playing: $('#vtoast').classList.contains('playing') }; },
  get lcard(){ return { on: $('#lcard').classList.contains('on'), playing: $('#lcard').classList.contains('playing'), tag: $('#lcTag').textContent, en: $('#lcEn').textContent, ko: $('#lcKo').textContent, emoji: $('#lcEmoji').textContent }; },
  get ph(){ return { idx: phIdx, lock: phLock, ch: PHON[phIdx].ch, word: PHON[phIdx].w, beats: phBeats().map(b => b.className) }; },
  get colors(){ return state.sqColor; },
  get decks(){ if (!WAX_DECKS) WAX_DECKS = buildWaxDecks(); return Object.fromEntries(Object.entries(WAX_DECKS).map(([k, v]) => [k, v.length])); },
  voiceQueueTest(parts){ return speakNow(parts); },
  wake
};
