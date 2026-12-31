/* 몽글몽글타운 v2 — 앱 로직 */
(function(){
'use strict';

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

/* ───────── 저장소 (항목별 개별 키, 첫 로드에 덮어쓰지 않음) ───────── */
const LS = {
  get(k, def){ try{ const v = localStorage.getItem(k); return v === null ? def : v; }catch(e){ return def; } },
  set(k, v){ try{ localStorage.setItem(k, String(v)); }catch(e){} },
  del(k){ try{ localStorage.removeItem(k); }catch(e){} }
};
const SS = {
  get(k, def){ try{ const v = sessionStorage.getItem(k); return v === null ? def : v; }catch(e){ return def; } },
  set(k, v){ try{ sessionStorage.setItem(k, String(v)); }catch(e){} }
};

const pad2 = n => (n < 10 ? '0' : '') + n;
const fmtNum = n => Number(n).toLocaleString('ko-KR');
const dstr = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
let TODAY = dstr();
const fmtTime = (sec) => { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); };
const shuffle = (a) => { const arr = a.slice(); for(let i = arr.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };

/* ───────── 상태 ───────── */
const S = {
  char: LS.get('mt2.char', 'bora'),
  nick: LS.get('mt2.nick', ''),
  level: LS.get('mt2.level', 'low'),
  theme: LS.get('mt2.theme', 'day'),
  bgm: LS.get('mt2.bgm', '1') !== '0',
  coins: ECON.start,
  wear: LS.get('mt2.wear', 'base'),
  pet: LS.get('mt2.eqPet', ''),
  veh: LS.get('mt2.eqVeh', ''),
  limit: 20,
  left: 1200,
  timeDate: ''
};
(function(){
  if(!['bora', 'robin'].includes(S.char)) S.char = 'bora';
  if(!QUIZ[S.level]) S.level = 'low';
  if(!['day', 'night'].includes(S.theme)) S.theme = 'day';
  const raw = LS.get('mt2.coins', null);
  const c = raw === null ? ECON.start : parseInt(raw, 10);
  S.coins = isNaN(c) ? ECON.start : c;
  const lv = parseInt(LS.get('mt2.limit', '20'), 10);
  S.limit = [15, 20, 30].includes(lv) ? lv : 20;
  if(typeof S.pet !== 'string') S.pet = '';
  if(typeof S.veh !== 'string') S.veh = '';
})();

function saveCoins(){ LS.set('mt2.coins', String(S.coins)); }
function saveLeft(){ LS.set('mt2.time.left', String(S.left)); }

function initDayTime(force){
  const ds = dstr();
  if(LS.get('mt2.time.date', '') !== ds){
    TODAY = ds;
    LS.set('mt2.time.date', ds);
    S.left = S.limit * 60;
    LS.set('mt2.time.left', String(S.left));
  } else if(force || S.timeDate !== ds){
    const v = parseInt(LS.get('mt2.time.left', ''), 10);
    S.left = isNaN(v) ? S.limit * 60 : Math.max(0, Math.min(S.limit * 60, v));
  }
  S.timeDate = ds;
  TODAY = ds;
}

function logGet(m){ const v = parseInt(LS.get('mt2.log.' + TODAY + '.' + m, '0'), 10); return isNaN(v) ? 0 : v; }
function logAdd(m, n){ LS.set('mt2.log.' + TODAY + '.' + m, String(logGet(m) + (n || 1))); }

/* ───────── 토스트·모달 ───────── */
let toastTimer = null; const toastQ = [];
function toast(msg, ms){
  toastQ.push({ msg: msg, ms: ms || 1600 });
  while(toastQ.length > 3) toastQ.shift();
  if(!toastTimer) nextToast();
}
function nextToast(){
  const t = toastQ.shift();
  if(!t){ toastTimer = null; return; }
  const el = $('#toast'); el.textContent = t.msg; el.classList.add('show');
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    toastTimer = setTimeout(nextToast, 200);
  }, t.ms);
}
let modalCb = null;
function showModal(o){
  $('#modalTitle').textContent = o.title || '';
  $('#modalBody').textContent = o.body || '';
  $('#modalOk').textContent = o.ok || '좋아!';
  $('#modalCancel').textContent = o.cancel || '취소';
  modalCb = o.onOk || null;
  $('#modal').classList.remove('hidden');
}
function hideModal(){ $('#modal').classList.add('hidden'); modalCb = null; }

/* ───────── 코인·시간·하트 ───────── */
function addCoins(n, label){
  if(!n) return;
  S.coins += n; saveCoins(); logAdd('coins', n); updateHud();
  toast((label ? label + ' ' : '') + '🪙 +' + n + '코인');
  sfx('coin');
}
function addTime(sec){
  const before = S.left;
  S.left = Math.min(S.limit * 60, S.left + sec);
  saveLeft(); updateHud();
  const added = S.left - before;
  if(added > 0) toast('⏱ 놀이 시간 +' + Math.round(added / 60) + '분 충전!');
  else toast('⏱ 놀이 시간은 이미 가득 찼어!');
}
function addHeart(kind, n){
  if(!n) return;
  logAdd(kind === 'self' ? 'hs' : 'hf', n);
  updateHud();
  toast((kind === 'self' ? '🦁 용기 하트 +' : '💗 사이 하트 +') + n);
}

/* ───────── 소리 (AudioContext 가드) ───────── */
const ACtor = window.AudioContext || window.webkitAudioContext;
let actx = null;
function audioCtx(){
  if(!ACtor) return null;
  try{
    if(!actx) actx = new ACtor();
    if(actx.state === 'suspended') actx.resume();
    return actx;
  }catch(e){ return null; }
}
function tone(freq, dur, type, vol, delay){
  const c = audioCtx(); if(!c) return;
  try{
    const t = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.2));
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + (dur || 0.2) + 0.06);
  }catch(e){}
}
function sfx(kind){
  if(!ACtor) return;
  if(kind === 'ok'){ tone(659.25, .16, 'sine', .06, 0); tone(880, .18, 'sine', .05, .09); tone(1318.5, .26, 'sine', .04, .18); }
  else if(kind === 'no'){ tone(349.23, .2, 'sine', .05, 0); tone(261.63, .26, 'sine', .045, .12); }
  else if(kind === 'pop'){ tone(880, .07, 'triangle', .035, 0); }
  else if(kind === 'coin'){ tone(1046.5, .09, 'sine', .045, 0); tone(1568, .14, 'sine', .04, .07); }
}

/* 힐링 BGM — 오르골·첼레스타 화음 루프 */
const BGM_STEPS = ['E5', null, 'G5', 'C6', null, 'G5', null, 'E5',
                   'A4', null, 'C5', 'E5', null, 'C5', null, 'A4',
                   'F5', null, 'A5', 'C6', null, 'A5', null, 'F5',
                   'G4', null, 'B4', 'D5', null, 'D5', null, 'B4'];
const NOTE_F = { A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G4: 392, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66 };
let bgmTimer = null, bgmIdx = 0;
function getBgmEl(){ return document.getElementById('bgmAudio'); }
function syncBgmTrack(th){
  const el = getBgmEl(); if(!el) return;
  const target = (th === 'night') ? 'bgm_calm.mp3' : 'bgm_healing.mp3';
  if(el.getAttribute('src') !== target){
    const wasPlaying = !el.paused && S.bgm;
    el.setAttribute('src', target);
    el.load();
    if(wasPlaying || S.bgm){
      try{ const p = el.play(); if(p && typeof p.catch === 'function') p.catch(function(){}); }catch(e){}
    }
  }
}
function startBgm(){
  if(!S.bgm) return;
  const el = getBgmEl();
  if(!el) return;
  syncBgmTrack(document.body.classList.contains('night') ? 'night' : S.theme);
  el.loop = true;
  el.volume = 0.42;
  try{
    const p = el.play();
    if(p && typeof p.catch === 'function') p.catch(function(){});
  }catch(e){}
}
function stopBgm(){
  const el = getBgmEl();
  if(el){ try{ el.pause(); }catch(e){} }
  if(bgmTimer){ clearInterval(bgmTimer); bgmTimer = null; }
}
function updateBgmBtn(){
  const b = $('#btnBgm');
  b.classList.toggle('off', !S.bgm);
  b.title = S.bgm ? '음악 끄기' : '음악 켜기';
  $$('#bgmPick button').forEach(x => x.classList.toggle('on', (x.dataset.b === '1') === S.bgm));
}

/* ───────── 테마·아바타·HUD ───────── */
function applyTheme(t){
  const th = t || S.theme;
  document.body.classList.toggle('night', th === 'night');
  document.body.classList.toggle('day', th !== 'night');
  $('#btnTheme').textContent = th === 'night' ? '🌙' : '☀️';
  $$('#themePick button').forEach(x => x.classList.toggle('on', x.dataset.t === th));
  syncBgmTrack(th);
}
function updateAvatar(){
  const nm = S.nick || (S.char === 'robin' ? '로빈' : '보라');
  $('#heroImg').src = S.char === 'robin' ? 'av_robin.jpg' : 'av_bora.jpg';
  $('#heroName').textContent = nm;
  $('#heroHi').textContent = nm;
  $('#hudName').textContent = nm;
  let badge = '🤍 기본 코디', ho = '';
  if(S.wear && S.wear !== 'base'){
    const o = OUTFITS.find(x => x.id === S.wear);
    if(o && LS.get('mt2.outfit.' + o.id, '0') === '1'){ badge = o.emoji + ' ' + o.name; ho = o.emoji; }
  }
  $('#outfitBadge').textContent = badge;
  const hEl = $('#hudOutfit'); hEl.textContent = ho; hEl.classList.toggle('hidden', !ho);
  const da = $('#danceAvatar'); if(da) da.textContent = S.char === 'robin' ? '🕺' : '💃';
  renderCompanion();
}

/* ───────── 펫·탈것 (독립 저장 키: mt2.ownedPets / mt2.eqPet / mt2.ownedVehs / mt2.eqVeh) ───────── */
function readOwned(key){
  try{
    const arr = JSON.parse(LS.get(key, '[]'));
    return Array.isArray(arr) ? arr.filter(function(x){ return typeof x === 'string'; }) : [];
  }catch(e){ return []; }
}
function companionKey(kind, which){
  if(kind === 'pet') return which === 'owned' ? 'mt2.ownedPets' : 'mt2.eqPet';
  return which === 'owned' ? 'mt2.ownedVehs' : 'mt2.eqVeh';
}
function companionList(kind){ return kind === 'pet' ? PETS : VEHICLES; }
function getEquippedCompanion(kind){
  const id = kind === 'pet' ? S.pet : S.veh;
  const item = companionList(kind).find(function(x){ return x.id === id; });
  if(!item) return null;
  return readOwned(companionKey(kind, 'owned')).includes(item.id) ? item : null;
}
function isStrongCompanion(kind, item){
  if(!item) return false;
  if(kind === 'pet') return item.tier === 'legend' || item.tier === 'myth';
  return item.tier === 'legend' || item.id === 'car';
}
function fillCompanionThumb(el, item, kind){
  if(!el || !item) return;
  el.innerHTML = '';
  if(item.img){
    const img = document.createElement('img'); img.src = item.img; img.alt = ''; el.appendChild(img);
  } else {
    const sp = document.createElement('span');
    sp.className = 'companion-emoji' + (kind === 'veh' ? ' veh-emoji' : '');
    sp.textContent = item.emoji || '';
    el.appendChild(sp);
  }
}
function renderCompanion(){
  const pet = getEquippedCompanion('pet'), veh = getEquippedCompanion('veh');
  const petStrong = isStrongCompanion('pet', pet), vehStrong = isStrongCompanion('veh', veh);
  const petEl = $('#heroPet'), vehEl = $('#heroVeh');
  if(petEl){
    petEl.classList.toggle('hidden', !pet);
    petEl.classList.toggle('strong', !!(pet && petStrong));
    if(pet) fillCompanionThumb($('#heroPetThumb'), pet, 'pet');
  }
  if(vehEl){
    vehEl.classList.toggle('hidden', !veh);
    vehEl.classList.toggle('strong', !!(veh && vehStrong));
    if(veh) fillCompanionThumb($('#heroVehThumb'), veh, 'veh');
  }
  const strong = petStrong || vehStrong, any = !!(pet || veh);
  ['#heroCrown', '#hudCrown'].forEach(function(sel){
    const el = $(sel); if(!el) return;
    el.classList.toggle('hidden', !any);
    el.classList.toggle('strong', any && strong);
    if(any) el.textContent = strong ? '👑' : '✨';
  });
  const hero = $('.hero'); if(hero) hero.classList.toggle('royal-hero', strong);
}
function updateHud(){
  const f = fmtTime(S.left);
  $('#hudCoin').textContent = S.coins;
  $('#hudTime').textContent = f;
  const tp = $('#hudTime').parentElement;
  tp.classList.toggle('low', S.left > 0 && S.left <= 60);
  tp.classList.toggle('zero', S.left <= 0);
  $('#heroCoin').textContent = S.coins; $('#heroTime').textContent = f;
  $('#wardCoin').textContent = S.coins;
  $('#heroHeart').textContent = logGet('hf');
  $('#heroCourage').textContent = logGet('hs');
  $('#repLeft').textContent = f;
  $('#repLimit').textContent = S.limit + '분';
}

/* ───────── 화면 전환 ───────── */
const SCREENS = ['setup', 'home', 'quiz', 'write', 'space', 'talk', 'talkplay', 'story', 'dance', 'wardrobe', 'report'];
let current = '';
const leaveHooks = {};
const enterHooks = {
  home: renderHome,
  quiz: enterQuizStart,
  write: enterWrite,
  space: enterSpace,
  talk: renderTalkGrid,
  story: renderStoryList,
  dance: enterDance,
  wardrobe: renderWardrobe,
  report: enterReport
};
function show(id){
  if(!SCREENS.includes(id)) id = 'home';
  if(current && leaveHooks[current]){ try{ leaveHooks[current](); }catch(e){} }
  current = id;
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'scr-' + id));
  document.body.classList.toggle('in-setup', id === 'setup');
  SS.set('mt2.tab', id);
  window.scrollTo(0, 0);
  if(enterHooks[id]) enterHooks[id]();
  updateHud();
}

/* ───────── 프로필 설정 ───────── */
let sel = { char: 'bora', level: 'low', theme: 'day', bgm: true };
function openSetup(edit){
  sel = { char: S.char, level: S.level, theme: S.theme, bgm: S.bgm };
  $('#inNick').value = S.nick || '';
  $('#btnStart').textContent = edit ? '저장하고 마을로 돌아가기 🏡' : '마을로 출발! 🚀';
  syncSetup();
  applyTheme(sel.theme);
  show('setup');
}
function syncSetup(){
  $$('#charPick .char-btn').forEach(b => b.classList.toggle('on', b.dataset.char === sel.char));
  $$('#levelPick button').forEach(b => b.classList.toggle('on', b.dataset.lv === sel.level));
  $$('#themePick button').forEach(b => b.classList.toggle('on', b.dataset.t === sel.theme));
  $$('#bgmPick button').forEach(b => b.classList.toggle('on', (b.dataset.b === '1') === sel.bgm));
  applyTheme(sel.theme);
}
function saveProfile(){
  const raw = $('#inNick').value.trim();
  S.char = sel.char; S.level = sel.level; S.theme = sel.theme; S.bgm = sel.bgm;
  S.nick = raw || (S.char === 'robin' ? '로빈' : '보라');
  LS.set('mt2.char', S.char); LS.set('mt2.level', S.level);
  LS.set('mt2.theme', S.theme); LS.set('mt2.bgm', S.bgm ? '1' : '0');
  LS.set('mt2.nick', S.nick); LS.set('mt2.setup', '1');
  applyTheme(); updateBgmBtn(); updateAvatar();
  if(S.bgm) startBgm();
  toast(S.nick + '야, 몽글몽글타운에 온 걸 환영해! 🐰', 2200);
  show('home');
}

/* ───────── 홈 ───────── */
function renderHome(){
  renderHabits();
  updateAvatar();
  updateHud();
  const total = logGet('quiz') + logGet('talk') + logGet('story');
  $('#heroSub').textContent = total === 0 ? '오늘 마을에서 뭐 하고 놀까?'
    : '오늘 푼 문제 ' + logGet('quiz') + ' · 수다 ' + logGet('talk') + ' · 동화 ' + logGet('story');
}

/* ───────── 생활습관 체크 ───────── */
function customHabits(){
  const idx = (LS.get('mt2.habit.custom', '') || '').split(',').filter(Boolean);
  const out = [];
  idx.forEach(function(id){
    const raw = LS.get('mt2.habit.custom.' + id, '');
    if(!raw) return;
    const i = raw.indexOf('|');
    const emoji = i >= 0 ? raw.slice(0, i) : '⭐';
    const name = i >= 0 ? raw.slice(i + 1) : raw;
    out.push({ id: id, emoji: emoji, name: name, custom: true });
  });
  return out;
}
function allHabits(){ return HABITS.concat(customHabits()); }
function habitState(id){
  if(LS.get('habit_done_' + id + '_' + TODAY, '') === '1') return 'done';
  if(LS.get('habit_req_' + id, '') === TODAY) return 'req';
  return 'none';
}
function renderHabits(){
  const box = $('#habitList'); box.innerHTML = '';
  allHabits().forEach(function(h){
    const stt = habitState(h.id);
    const row = document.createElement('div'); row.className = 'habit-row';
    const em = document.createElement('div'); em.className = 'h-em'; em.textContent = h.emoji;
    const nm = document.createElement('div'); nm.className = 'h-name'; nm.textContent = h.name;
    row.append(em, nm);
    if(stt === 'done'){
      const s = document.createElement('span'); s.className = 'hstate done'; s.textContent = '✅ 도장 완료!'; row.append(s);
    } else if(stt === 'req'){
      const s = document.createElement('span'); s.className = 'hstate wait'; s.textContent = '⏳ 엄마 확인 기다리는 중'; row.append(s);
    } else {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hbtn'; b.textContent = '톡! 했어요';
      b.addEventListener('click', function(){
        LS.set('habit_req_' + h.id, TODAY);
        sfx('pop');
        toast('⏳ 엄마가 리포트에서 도장을 쾅! 찍어 줄 거야!');
        renderHabits();
      });
      row.append(b);
    }
    box.append(row);
  });
}

/* ───────── 비눗방울 퀴즈 ───────── */
const quiz = { level: 'low', round: [], idx: 0, correct: 0, answered: false, marks: [] };
function enterQuizStart(){
  if(!QUIZ[quiz.level]) quiz.level = S.level;
  const box = $('#quizLevels'); box.innerHTML = '';
  LEVELS.forEach(function(l){
    const b = document.createElement('button'); b.type = 'button'; b.textContent = l.name;
    b.classList.toggle('on', l.id === quiz.level);
    b.addEventListener('click', function(){ quiz.level = l.id; sfx('pop'); enterQuizStart(); });
    box.appendChild(b);
  });
  const lv = LEVELS.find(x => x.id === quiz.level) || LEVELS[1];
  $('#quizInfo').textContent = lv.name + ' · 문제 ' + QUIZ[quiz.level].length + '개 · 한 판 5문제 · 맞히면 🪙 +' + ECON.quiz + ', 한 판 끝나면 ⏱ +3분!';
  $('#quizStart').classList.remove('hidden');
  $('#quizPlay').classList.add('hidden');
  $('#quizEnd').classList.add('hidden');
}
function startQuiz(){
  const pool = shuffle(QUIZ[quiz.level]);
  quiz.round = pool.slice(0, Math.min(5, pool.length)).map(function(q){
    return { q: q.q, ans: q.ans, mean: q.mean, ex: q.ex, opts: shuffle(q.opts) };
  });
  quiz.idx = 0; quiz.correct = 0; quiz.marks = [];
  $('#quizStart').classList.add('hidden'); $('#quizEnd').classList.add('hidden');
  $('#quizPlay').classList.remove('hidden');
  renderQuizQuestion();
}
function renderQuizQuestion(){
  const item = quiz.round[quiz.idx];
  quiz.answered = false;
  const dots = $('#quizDots'); dots.innerHTML = '';
  quiz.round.forEach(function(_, i){
    const s = document.createElement('span');
    if(i < quiz.idx) s.classList.add(quiz.marks[i] ? 'ok' : 'no');
    if(i === quiz.idx) s.classList.add('cur');
    dots.appendChild(s);
  });
  $('#quizRoundLbl').textContent = (quiz.idx + 1) + ' / ' + quiz.round.length;
  $('#quizQ').textContent = item.q;
  const box = $('#quizOpts'); box.innerHTML = '';
  item.opts.forEach(function(op){
    const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = op;
    b.addEventListener('click', function(){ answerQuiz(op, b); });
    box.appendChild(b);
  });
  const fb = $('#quizFb'); fb.classList.add('hidden'); fb.innerHTML = '';
  $('#quizNext').classList.add('hidden');
}
function answerQuiz(op, btn){
  if(quiz.answered) return;
  quiz.answered = true;
  const item = quiz.round[quiz.idx];
  const ok = op === item.ans;
  quiz.marks[quiz.idx] = ok;
  $$('#quizOpts .opt').forEach(function(b){
    b.disabled = true;
    if(b.textContent === item.ans) b.classList.add('correct');
  });
  if(!ok) btn.classList.add('wrong');
  logAdd('quiz', 1);
  if(ok){ quiz.correct++; sfx('ok'); addCoins(ECON.quiz, '🫧 정답!'); }
  else { sfx('no'); }
  const fb = $('#quizFb'); fb.classList.remove('hidden'); fb.innerHTML = '';
  const r = document.createElement('div'); r.className = 'fb-res';
  r.textContent = ok ? '🎉 맞았어! 비눗방울이 톡 터졌어요!' : '💡 아쉽게 하나 빗나갔어. 이걸 기억해 두자!';
  const m = document.createElement('div'); m.className = 'fb-mean'; m.textContent = item.mean;
  const e = document.createElement('div'); e.className = 'fb-ex'; e.textContent = '예) ' + item.ex;
  fb.append(r, m, e);
  const nx = $('#quizNext'); nx.classList.remove('hidden');
  nx.textContent = quiz.idx === quiz.round.length - 1 ? '결과 보기 🎉' : '다음 비눗방울 →';
  const dot = $('#quizDots').children[quiz.idx];
  if(dot){ dot.classList.remove('cur'); dot.classList.add(ok ? 'ok' : 'no'); }
}
function quizNextStep(){
  if(!quiz.answered) return;
  quiz.idx++;
  if(quiz.idx >= quiz.round.length) finishQuiz();
  else renderQuizQuestion();
}
function finishQuiz(){
  const total = quiz.round.length, c = quiz.correct;
  $('#quizPlay').classList.add('hidden');
  $('#quizEnd').classList.remove('hidden');
  $('#quizEndTitle').textContent = c === total ? '완벽! 비눗방울 전부 터뜨렸어! 🏆'
    : (c >= 3 ? '한 판 완주! 정말 잘했어! 🎉' : '한 판 완주! 끝까지 해낸 게 멋져! 🌈');
  $('#quizEndBody').innerHTML = '맞힌 문제 <b>' + c + ' / ' + total + '</b><br>오늘 푼 문제 ' + logGet('quiz') + '개 · 내 코인 🪙 ' + S.coins;
  logAdd('quizRound', 1);
  addTime(ECON.timeBonus);
  sfx('ok');
}

/* ───────── 반짝이 글씨 쓰기 ───────── */
const wr = { cat: 'hangul', idx: 0, drawn: false, drawing: false, last: null, len: 0, size: 300 };
function enterWrite(){
  const tabs = $('#writeTabs'); tabs.innerHTML = '';
  Object.keys(WRITE_GUIDES).forEach(function(k){
    const b = document.createElement('button'); b.type = 'button'; b.textContent = WRITE_GUIDES[k].label;
    b.classList.toggle('on', k === wr.cat);
    b.addEventListener('click', function(){ wr.cat = k; wr.idx = 0; sfx('pop'); enterWrite(); });
    tabs.appendChild(b);
  });
  const arr = WRITE_GUIDES[wr.cat].chars;
  if(wr.idx >= arr.length) wr.idx = 0;
  setupWriteCanvases();
  drawGuide();
}
function setupWriteCanvases(){
  const wrap = $('#canvasWrap');
  const size = Math.max(200, Math.round(wrap.clientWidth || 300));
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  ['cvGuide', 'cvInk'].forEach(function(id){
    const c = document.getElementById(id);
    c.width = Math.round(size * dpr); c.height = Math.round(size * dpr);
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  });
  wr.size = size;
}
function clearInk(){
  const c = document.getElementById('cvInk'); const ctx = c.getContext('2d');
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.restore();
  wr.drawn = false; wr.len = 0;
}
function drawGuide(){
  const arr = WRITE_GUIDES[wr.cat].chars;
  const ch = arr[wr.idx];
  $('#writeCharLbl').textContent = WRITE_GUIDES[wr.cat].label + ' ' + (wr.idx + 1) + ' / ' + arr.length + ' · ' + ch;
  const c = document.getElementById('cvGuide'); const ctx = c.getContext('2d');
  const s = wr.size;
  ctx.clearRect(0, 0, s, s);
  ctx.save();
  ctx.strokeStyle = 'rgba(150,160,220,.28)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
  ctx.strokeRect(s * 0.1, s * 0.1, s * 0.8, s * 0.8);
  ctx.beginPath(); ctx.moveTo(s / 2, s * 0.1); ctx.lineTo(s / 2, s * 0.9);
  ctx.moveTo(s * 0.1, s / 2); ctx.lineTo(s * 0.9, s / 2); ctx.stroke();
  ctx.restore();
  let fs = s * 0.72;
  const fnt = function(w){ return '700 ' + w + 'px Gaegu, Jua, sans-serif'; };
  ctx.font = fnt(fs);
  const w = ctx.measureText(ch).width;
  const maxW = s * 0.74;
  if(w > maxW){ fs = fs * maxW / w; ctx.font = fnt(fs); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(130,140,205,.20)'; ctx.fillText(ch, s / 2, s / 2 + 4);
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(150,130,235,.55)'; ctx.setLineDash([10, 8]);
  ctx.strokeText(ch, s / 2, s / 2 + 4);
  ctx.setLineDash([]);
  clearInk();
}
function strokeW(){ return Math.max(12, wr.size * 0.075); }
function drawSegment(a, b){
  const c = document.getElementById('cvInk'); const ctx = c.getContext('2d'); const s = wr.size;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = strokeW();
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#ff8fc4'); g.addColorStop(0.5, '#b28cff'); g.addColorStop(1, '#7fd8ff');
  ctx.strokeStyle = g; ctx.shadowColor = 'rgba(255,140,210,.75)'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.restore();
  wr.drawn = true; wr.len += Math.hypot(b.x - a.x, b.y - a.y);
}
function sparkle(x, y){
  const c = document.getElementById('cvInk'); const ctx = c.getContext('2d');
  const r = 4 + Math.random() * 5;
  ctx.save();
  ctx.translate(x + (Math.random() - .5) * 10, y + (Math.random() - .5) * 10);
  ctx.rotate(Math.random() * Math.PI);
  ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.95)' : 'rgba(255,224,140,.95)';
  ctx.beginPath();
  for(let i = 0; i < 4; i++){
    ctx.lineTo(Math.cos(i * Math.PI / 2) * r, Math.sin(i * Math.PI / 2) * r);
    ctx.lineTo(Math.cos(i * Math.PI / 2 + Math.PI / 4) * r * 0.35, Math.sin(i * Math.PI / 2 + Math.PI / 4) * r * 0.35);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function bindWriteCanvas(){
  const c = document.getElementById('cvInk');
  const pos = function(e){
    const r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (wr.size / r.width), y: (e.clientY - r.top) * (wr.size / r.height) };
  };
  c.addEventListener('pointerdown', function(e){
    e.preventDefault();
    wr.drawing = true;
    const p = pos(e); wr.last = p;
    try{ c.setPointerCapture(e.pointerId); }catch(_){}
    drawSegment(p, { x: p.x + 0.01, y: p.y });
    sparkle(p.x, p.y);
    sfx('pop');
  });
  c.addEventListener('pointermove', function(e){
    if(!wr.drawing) return;
    e.preventDefault();
    const p = pos(e);
    drawSegment(wr.last, p);
    wr.last = p;
    if(Math.random() < 0.3) sparkle(p.x, p.y);
  });
  const end = function(){ wr.drawing = false; };
  c.addEventListener('pointerup', end);
  c.addEventListener('pointercancel', end);
  window.addEventListener('pointerup', end);
}
function writeDoneClick(){
  if(!wr.drawn || wr.len < 24){ toast('반짝이는 글씨를 먼저 따라 써 보세요! ✍️'); return; }
  logAdd('write', 1);
  const key = 'mt2.write.' + wr.cat + '.' + wr.idx;
  if(LS.get(key, '') !== TODAY){
    LS.set(key, TODAY);
    addCoins(ECON.write, '✨ 반짝이 글씨 완성!');
    addTime(ECON.timeBonus);
  } else {
    toast('또 썼네! 오늘은 이 글자는 이미 보상 받았어 ✨ 다른 글자도 써 봐!');
  }
  sfx('ok');
  setTimeout(function(){
    wr.idx = (wr.idx + 1) % WRITE_GUIDES[wr.cat].chars.length;
    drawGuide();
  }, 900);
}

/* ───────── 띄어쓰기 톡톡 ───────── */
const sp = { level: 'low', list: [], idx: 0, marks: null, tries: 0, locked: false, tiles: [], gaps: [] };
function enterSpace(){
  if(!SPACE[sp.level]) sp.level = S.level;
  const box = $('#spaceLevels'); box.innerHTML = '';
  LEVELS.forEach(function(l){
    const b = document.createElement('button'); b.type = 'button'; b.textContent = l.name;
    b.classList.toggle('on', l.id === sp.level);
    b.addEventListener('click', function(){ sp.level = l.id; sfx('pop'); enterSpace(); });
    box.appendChild(b);
  });
  buildSpaceList();
}
function buildSpaceList(){
  sp.list = shuffle(SPACE[sp.level]).map(function(it, i){ return { s: it.s, a: it.a, oi: i }; });
  sp.idx = 0;
  renderSentence();
}
function answerGaps(item){
  const set = new Set(); let idx = 0;
  for(const ch of item.a){
    if(ch === ' '){ set.add(idx - 1); }
    else idx++;
  }
  return set;
}
function renderSentence(){
  const item = sp.list[sp.idx];
  if(!item) return;
  sp.marks = new Set(); sp.tries = 0; sp.locked = false;
  const row = $('#spaceRow'); row.innerHTML = '';
  row.style.gridTemplateColumns = 'repeat(' + item.s.length + ', minmax(0,1fr))';
  const tiles = [], gaps = [];
  for(let i = 0; i < item.s.length; i++){
    const t = document.createElement('div'); t.className = 'tile'; t.textContent = item.s[i];
    row.appendChild(t); tiles.push(t);
  }
  for(let i = 0; i < item.s.length - 1; i++){
    const g = document.createElement('button'); g.type = 'button'; g.className = 'gap';
    g.setAttribute('aria-label', item.s[i] + '와 ' + item.s[i + 1] + ' 사이에 띄어쓰기 표시');
    g.addEventListener('click', function(){ toggleGap(i); });
    row.appendChild(g); gaps.push(g);
  }
  sp.tiles = tiles; sp.gaps = gaps;
  const msg = $('#spaceMsg'); msg.textContent = ''; msg.className = 'space-msg';
  $('#spaceCheck').disabled = false;
  updateSpacePreview();
  requestAnimationFrame(layoutGaps);
  setTimeout(layoutGaps, 60);
}
function layoutGaps(){
  if(!sp.tiles.length) return;
  const row = $('#spaceRow'); const rr = row.getBoundingClientRect();
  for(let i = 0; i < sp.gaps.length; i++){
    const a = sp.tiles[i].getBoundingClientRect();
    const b = sp.tiles[i + 1].getBoundingClientRect();
    sp.gaps[i].style.left = ((a.right + b.left) / 2 - rr.left) + 'px';
  }
}
function toggleGap(i){
  if(sp.locked) return;
  const g = sp.gaps[i];
  if(sp.marks.has(i)) sp.marks.delete(i); else sp.marks.add(i);
  g.classList.toggle('on', sp.marks.has(i));
  g.classList.remove('missed', 'extra');
  updateSpacePreview();
  sfx('pop');
}
function updateSpacePreview(){
  const item = sp.list[sp.idx]; if(!item) return;
  if(sp.marks.size === 0){ $('#spacePrev').textContent = '—'; return; }
  let out = '';
  for(let i = 0; i < item.s.length; i++){
    out += item.s[i];
    if(sp.marks.has(i) && i < item.s.length - 1) out += ' ';
  }
  $('#spacePrev').textContent = out;
}
function checkSpace(){
  if(sp.locked) return;
  const item = sp.list[sp.idx];
  const ans = answerGaps(item);
  let ok = ans.size === sp.marks.size;
  if(ok){ ans.forEach(function(i){ if(!sp.marks.has(i)) ok = false; }); }
  const msg = $('#spaceMsg');
  if(ok){
    sp.locked = true;
    $('#spaceCheck').disabled = true;
    msg.className = 'space-msg good';
    msg.textContent = '🎉 정확해요! “' + item.a + '”';
    logAdd('space', 1);
    const key = 'mt2.space.' + sp.level + '.' + item.oi;
    if(LS.get(key, '') !== TODAY){
      LS.set(key, TODAY);
      addCoins(ECON.space, '✂️ 띄어쓰기 완성!');
      addTime(ECON.timeBonus);
    } else {
      toast('오늘은 이미 보상 받은 문장이야! 다음 문장도 해 볼까?');
    }
    sfx('ok');
    return;
  }
  sp.tries++;
  sp.gaps.forEach(function(g, i){
    g.classList.remove('missed', 'extra');
    if(ans.has(i) && !sp.marks.has(i)) g.classList.add('missed');
    else if(!ans.has(i) && sp.marks.has(i)) g.classList.add('extra');
  });
  if(sp.tries === 1){
    msg.className = 'space-msg bad';
    msg.textContent = '거의 다 됐어! ❓ 표시된 곳을 다시 눌러 볼까?';
    sfx('no');
  } else {
    sp.locked = true;
    $('#spaceCheck').disabled = true;
    sp.gaps.forEach(function(g, i){ if(ans.has(i)){ g.classList.remove('missed'); g.classList.add('reveal'); } });
    msg.className = 'space-msg bad';
    msg.textContent = '정답은 “' + item.a + '” 이야. 같이 소리 내어 읽어 보자!';
    sfx('no');
  }
}

/* ───────── 몽글이랑 수다 ───────── */
const talk = { taste: LS.get('mt2.talk.taste', 'mild'), cur: null, step: 0, chosen1: '', chosen2: '', path: '', done: false, result: '', busy: false };
if(!['mild', 'spicy'].includes(talk.taste)) talk.taste = 'mild';
function playBunny(){
  const a = $('#sndBunny');
  try{ a.currentTime = 0; const p = a.play(); if(p && p.catch) p.catch(function(){}); }catch(e){}
}
function renderTalkGrid(){
  $$('#talkTaste button').forEach(function(b){ b.classList.toggle('on', b.dataset.t === talk.taste); });
  const grid = $('#talkGrid'); grid.innerHTML = '';
  TALK.forEach(function(it){
    const done = LS.get('mt2.talk.' + it.id + '.ever', '') === '1';
    const card = document.createElement('button'); card.type = 'button'; card.className = 'talk-card';
    const em = document.createElement('span'); em.className = 'tc-em'; em.textContent = it.emoji;
    const nm = document.createElement('span'); nm.className = 'tc-name'; nm.textContent = it.name;
    const stt = document.createElement('span'); stt.className = 'tc-st';
    stt.textContent = done ? (it.track === 'B' ? '🦁 용기 하트 완료' : '⭐ 완료! 다시 해도 OK')
      : (it.track === 'B' ? '안전 경계 상황' : '아직 안 해 봄');
    card.append(em, nm, stt);
    card.addEventListener('click', function(){ openTalk(it.id); });
    grid.appendChild(card);
  });
}
function openTalk(id){
  talk.cur = TALK.find(x => x.id === id) || TALK[0];
  talk.step = 0; talk.chosen1 = ''; talk.chosen2 = ''; talk.path = ''; talk.done = false; talk.result = '';
  renderTalkPlay();
  show('talkplay');
}
function addBubble(box, who, text, cls){
  const row = document.createElement('div'); row.className = 'bubble-row' + (cls === 'mine' ? ' mine' : '');
  const av = document.createElement('div'); av.className = 'avatar-mini'; av.textContent = who;
  const bu = document.createElement('div'); bu.className = 'bubble' + (cls === 'mine' ? ' mine' : (cls ? ' ' + cls : ''));
  bu.textContent = text;
  row.append(av, bu); box.appendChild(row);
}
function addChoice(box, label, cls, fn){
  const b = document.createElement('button'); b.type = 'button'; b.className = 'choice' + (cls ? ' ' + cls : ''); b.textContent = label;
  b.addEventListener('click', function(){ if(talk.busy) return; talk.busy = true; setTimeout(function(){ talk.busy = false; }, 220); fn(); });
  box.appendChild(b);
}
function renderTalkPlay(){
  const it = talk.cur; if(!it) return;
  const t = it[talk.taste] || it.mild;
  const foeEmo = it.track === 'C' ? '😊' : '😜';
  $('#tpTitle').textContent = it.emoji + ' ' + it.name;
  $('#tpPlace').textContent = '📍 ' + it.place;
  $('#tpS').textContent = t.s;
  const bb = $('#tpBubbles'); bb.innerHTML = '';
  addBubble(bb, foeEmo, t.m);
  if(talk.chosen1) addBubble(bb, '🙂', talk.chosen1, 'mine');
  if(talk.step >= 1 && talk.path !== 'ignore' && talk.path !== 'help') addBubble(bb, foeEmo, t.p);
  if(talk.chosen2) addBubble(bb, '🙂', talk.chosen2, 'mine');
  if(talk.done){
    if(talk.path === 'ignore') addBubble(bb, '🍃', it.ignoreResult, 'nar');
    else if(talk.path === 'help') addBubble(bb, '👩‍🏫', t.w, 'nar');
    else if(talk.path === 'talk') addBubble(bb, it.track === 'B' ? '👩‍🏫' : foeEmo, t.w, it.track === 'B' ? 'nar' : '');
  }
  const ch = $('#tpChoices'); ch.innerHTML = '';
  if(!talk.done && talk.step === 0){
    t.ex.forEach(function(op){ addChoice(ch, op, '', function(){ chooseTalk(op); }); });
    if(it.help) addChoice(ch, '[어른에게 알리기]', 'help', helpTalk);
    if(it.ignore) addChoice(ch, '[무시하고 쓱 지나가기]', 'ignore', ignoreTalk);
  } else if(!talk.done && talk.step === 1){
    t.ex2.forEach(function(op){ addChoice(ch, op, '', function(){ chooseTalk2(op); }); });
  }
  const palRow = $('#tpPalRow'), pal = $('#tpPal'), tip = $('#tpTip'), ends = $('#tpEndBtns');
  if(talk.done){
    palRow.classList.remove('hidden'); pal.textContent = talk.result;
    tip.classList.remove('hidden'); tip.textContent = '💡 ' + t.tip;
    ends.classList.remove('hidden');
  } else {
    palRow.classList.add('hidden'); tip.classList.add('hidden'); ends.classList.add('hidden');
  }
}
function chooseTalk(op){
  talk.chosen1 = op; talk.step = 1; sfx('pop'); renderTalkPlay();
}
function chooseTalk2(op){
  talk.chosen2 = op; talk.path = 'talk'; talk.done = true; rewardTalk('talk'); sfx('ok'); renderTalkPlay();
}
function helpTalk(){
  talk.path = 'help'; talk.done = true; rewardTalk('help'); sfx('ok'); renderTalkPlay();
}
function ignoreTalk(){
  talk.path = 'ignore'; talk.done = true; rewardTalk('ignore'); sfx('pop'); renderTalkPlay();
}
function rewardTalk(kind){
  const it = talk.cur, id = it.id, ds = TODAY;
  const kEver = 'mt2.talk.' + id + '.ever', kTalk = 'mt2.talk.' + id + '.talkDate', kIgn = 'mt2.talk.' + id + '.ignDate', kHeart = 'mt2.talk.' + id + '.heart';
  let coins = 0, label = '';
  if(kind === 'ignore'){
    if(LS.get(kIgn, '') !== ds){
      const everTalk = LS.get(kTalk, '') !== '';
      coins = ECON.ignore + (everTalk ? ECON.otherPathBonus : 0);
      LS.set(kIgn, ds);
      label = '🍃 쓱 지나가기 성공!';
    } else { coins = ECON.ignoreAgain; label = '🍃 또 쓱!'; }
  } else {
    if(LS.get(kTalk, '') !== ds){
      coins = ECON.talk; LS.set(kTalk, ds); LS.set(kEver, '1'); label = '💬 수다 성공!';
    } else { coins = ECON.talkAgain; label = '💬 또 해 냈어!'; }
  }
  if(LS.get(kHeart, '') !== '1'){
    if(it.track === 'B'){ addHeart('self', 1); LS.set(kHeart, '1'); }
    else if(kind !== 'ignore'){ addHeart('friend', it.track === 'C' ? 2 : 1); LS.set(kHeart, '1'); }
  }
  logAdd('talk', 1);
  const t = it[talk.taste] || it.mild;
  talk.result = (kind === 'ignore') ? it.ignorePal : t.pal;
  addCoins(coins, label);
}

/* ───────── 도서관 1분 미니 동화 ───────── */
const st = { cur: null, page: 0 };
function renderStoryList(){
  const box = $('#storyList'); box.innerHTML = '';
  STORIES.forEach(function(s){
    const read = LS.get('mt2.story.' + s.id, '') === TODAY;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'story-card';
    const em = document.createElement('span'); em.className = 'sc-em'; em.textContent = s.emoji;
    const tx = document.createElement('span');
    const t1 = document.createElement('span'); t1.className = 'sc-t'; t1.textContent = s.title;
    const t2 = document.createElement('span'); t2.className = 'sc-s';
    t2.textContent = s.pages.length + '쪽 · 1분 미니 동화 · ' + (read ? '오늘 읽음 ✅' : '코인 +' + ECON.story + ' · 시간 +3분');
    tx.append(t1, document.createElement('br'), t2);
    b.append(em, tx);
    b.addEventListener('click', function(){ openStory(s.id); });
    box.appendChild(b);
  });
  $('#storyRead').classList.add('hidden');
  $('#storyList').classList.remove('hidden');
}
function openStory(id){
  st.cur = STORIES.find(x => x.id === id) || STORIES[0]; st.page = 0;
  $('#storyList').classList.add('hidden'); $('#storyRead').classList.remove('hidden');
  $('#stCover').textContent = st.cur.emoji; $('#stTitle').textContent = st.cur.title;
  renderStoryPage();
}
function renderStoryPage(){
  const s = st.cur; const p = s.pages[st.page];
  $('#stEnd').classList.add('hidden');
  $('#stPage').classList.remove('hidden'); $('.story-foot').classList.remove('hidden');
  const page = $('#stPage'); page.innerHTML = '';
  const em = document.createElement('div'); em.className = 'pg-em'; em.textContent = p.emoji;
  const tx = document.createElement('div'); tx.textContent = p.t;
  page.append(em, tx);
  const kr = $('#stKr');
  kr.textContent = p.kr || '';
  kr.classList.toggle('hidden', !p.kr);
  $('#stPager').textContent = (st.page + 1) + ' / ' + s.pages.length;
  $('#stPrev').disabled = st.page === 0;
  $('#stNext').textContent = st.page === s.pages.length - 1 ? '다 읽었어요! 🎉' : '다음 →';
}
function finishStory(){
  const s = st.cur;
  $('#stPage').classList.add('hidden'); $('#stKr').classList.add('hidden'); $('.story-foot').classList.add('hidden');
  $('#stEnd').classList.remove('hidden');
  logAdd('story', 1);
  const key = 'mt2.story.' + s.id;
  if(LS.get(key, '') !== TODAY){
    LS.set(key, TODAY);
    $('#stEndMsg').textContent = '동화를 끝까지 읽었어! 📖 독서 코인 +' + ECON.story + ' & 놀이 시간 +3분 충전!';
    addCoins(ECON.story, '📖 동화 완독!');
    addTime(ECON.timeBonus);
  } else {
    $('#stEndMsg').textContent = '또 읽었네! 오늘은 이미 보상 받은 동화야. 다른 동화도 읽어 볼까? 📚';
  }
  sfx('ok');
}

/* ───────── 별빛 랜플댄 광장 ───────── */
const dance = { t: 300, running: false, tick: null, cdInt: null };
const MOTION_FX = {
  jump: { cls: 'anim-jump', em: ['✨', '💨', '⭐'], sfx: 520 },
  heart: { cls: 'anim-heart', em: ['💗', '💖', '💕', '💞'], sfx: 740 },
  wave: { cls: 'anim-wave', em: ['👋', '🌈', '✨', '🎵'], sfx: 620 },
  pose: { cls: 'anim-pose', em: ['⭐', '✨', '🌟', '💫'], sfx: 880 }
};
function updateDanceTimer(){ $('#danceTimer').textContent = fmtTime(dance.t); }
function updateBeatBtn(){
  const b = $('#sndBeat');
  $('#beatBtn').textContent = b.paused ? '🎵 비트 듣기' : '⏸ 비트 끄기';
}
function playBeat(){
  const b = $('#sndBeat');
  try{ const p = b.play(); if(p && p.then) p.then(updateBeatBtn).catch(function(){}); }catch(e){}
  setTimeout(updateBeatBtn, 150);
}
function stopBeat(){
  const b = $('#sndBeat');
  try{ b.pause(); }catch(e){}
  updateBeatBtn();
}
function stopDanceTimers(){
  if(dance.tick){ clearInterval(dance.tick); dance.tick = null; }
  if(dance.cdInt){ clearInterval(dance.cdInt); dance.cdInt = null; }
  dance.running = false;
}
function enterDance(){
  stopDanceTimers(); stopBeat();
  dance.t = 300; updateDanceTimer();
  $('#danceStart').textContent = '▶ 시작'; $('#danceStart').disabled = false;
  $('#danceAvatar').textContent = S.char === 'robin' ? '🕺' : '💃';
  $('#danceCount').classList.add('hidden');
  $('#danceLock').classList.toggle('hidden', S.left > 0);
  $('#danceHint').textContent = '시작을 누르면 3-2-1! 하고 비트가 나와요.';
  updateBeatBtn();
}
function leaveDance(){
  stopDanceTimers(); stopBeat(); saveLeft();
  $('#danceLock').classList.add('hidden');
  $('#danceCount').classList.add('hidden');
  $('#danceStart').textContent = '▶ 시작'; $('#danceStart').disabled = false;
}
leaveHooks.dance = leaveDance;
function startDance(){
  if(S.left <= 0){ $('#danceLock').classList.remove('hidden'); return; }
  if(dance.running || dance.cdInt) return;
  if(dance.t <= 0) dance.t = 300;
  const cd = $('#danceCount');
  cd.classList.remove('hidden');
  let n = 3;
  const showCd = function(){
    cd.textContent = n + '';
    cd.style.animation = 'none'; void cd.offsetWidth; cd.style.animation = '';
    sfx('pop');
  };
  showCd();
  $('#danceStart').disabled = true;
  $('#danceHint').textContent = '3-2-1! 곧 비트가 나와요…';
  dance.cdInt = setInterval(function(){
    n--;
    if(n > 0){ showCd(); }
    else {
      clearInterval(dance.cdInt); dance.cdInt = null;
      cd.classList.add('hidden');
      $('#danceStart').disabled = false;
      beginDanceTimer();
    }
  }, 750);
}
function beginDanceTimer(){
  if(dance.running) return;
  dance.running = true;
  $('#danceStart').textContent = '⏸ 멈춤';
  $('#danceHint').textContent = '신나는 비트와 함께 5분 동안 춤춰요!';
  playBeat();
  updateDanceTimer();
  dance.tick = setInterval(function(){
    dance.t -= 1;
    updateDanceTimer();
    if(dance.t <= 0){
      stopDanceTimers(); stopBeat();
      dance.t = 300; updateDanceTimer();
      $('#danceStart').textContent = '▶ 시작';
      $('#danceHint').textContent = '5분 완주! 한 번 더 할까요?';
      toast('🌟 5분 완주! 정말 멋졌어!');
      sfx('ok');
    }
  }, 1000);
}
function pauseDance(){
  stopDanceTimers(); stopBeat();
  $('#danceStart').textContent = '▶ 계속';
  $('#danceHint').textContent = '잠깐 쉬는 중! 계속 누르면 이어서 춤춰요.';
}
function resetDance(){
  stopDanceTimers(); stopBeat();
  dance.t = 300; updateDanceTimer();
  $('#danceStart').textContent = '▶ 시작'; $('#danceStart').disabled = false;
  $('#danceCount').classList.add('hidden');
  $('#danceHint').textContent = '화면 정리 완료! 다시 시작해 볼까요?';
}
function onDanceTimeUp(){
  stopDanceTimers(); stopBeat();
  $('#danceCount').classList.add('hidden');
  $('#danceStart').textContent = '▶ 시작'; $('#danceStart').disabled = false;
  $('#danceLock').classList.remove('hidden');
  saveLeft();
}
function doMotion(m){
  if(S.left <= 0){ $('#danceLock').classList.remove('hidden'); return; }
  const fx = MOTION_FX[m]; if(!fx) return;
  const av = $('#danceAvatar');
  av.classList.remove('anim-jump', 'anim-heart', 'anim-wave', 'anim-pose');
  void av.offsetWidth;
  av.classList.add(fx.cls);
  const box = $('#danceParticles');
  for(let i = 0; i < 7; i++){
    const p = document.createElement('span'); p.className = 'pt';
    p.textContent = fx.em[i % fx.em.length];
    p.style.left = (16 + Math.random() * 68) + '%';
    p.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    p.style.setProperty('--rot', (Math.random() * 60 - 30) + 'deg');
    p.style.animationDelay = (i * 0.05) + 's';
    box.appendChild(p);
    setTimeout(function(){ if(p.parentNode) p.parentNode.removeChild(p); }, 1500);
  }
  tone(fx.sfx, .12, 'sine', .05, 0);
  sfx('pop');
  setTimeout(function(){ av.classList.remove(fx.cls); }, 720);
}

/* ───────── 트렌디 코인 상점 (옷장 · 펫 · 탈것) ───────── */
let wardTab = 'outfit';
function renderWardrobe(){
  $$('#wardTabs button').forEach(function(b){
    const on = b.dataset.tab === wardTab;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const banner = $('#lookbookBanner');
  if(banner) banner.classList.toggle('hidden', wardTab !== 'outfit');
  const grid = $('#wardGrid'); grid.innerHTML = '';
  if(wardTab === 'pets') renderCompanionCards(grid, 'pet');
  else if(wardTab === 'veh') renderCompanionCards(grid, 'veh');
  else renderOutfitCards(grid);
  updateHud();
}
function renderOutfitCards(grid){
  const list = [Object.assign({}, BASE_OUTFIT, { img: 'av_' + S.char + '.jpg', base: true })]
    .concat(OUTFITS.slice().sort(function(a, b){ return parseInt(a.id, 10) - parseInt(b.id, 10); })
      .map(function(o){ return Object.assign({}, o, { img: 'look' + o.id + '.jpg' }); }));
  list.forEach(function(o){
    const owned = !!o.base || LS.get('mt2.outfit.' + o.id, '0') === '1';
    const worn = S.wear === o.id;
    const card = document.createElement('div'); card.className = 'ward-card' + (worn ? ' equipped' : '');
    const imgBox = document.createElement('div'); imgBox.className = 'ward-img';
    const img = document.createElement('img'); img.src = o.img; img.alt = o.name; img.loading = 'lazy';
    imgBox.appendChild(img);
    if(!owned){ const lk = document.createElement('div'); lk.className = 'lockmark'; lk.textContent = '🔒'; imgBox.appendChild(lk); }
    const nm = document.createElement('div'); nm.className = 'ward-name'; nm.textContent = o.emoji + ' ' + o.name;
    const ds = document.createElement('div'); ds.className = 'ward-desc'; ds.textContent = o.desc;
    const ft = document.createElement('div'); ft.className = 'ward-foot';
    const pr = document.createElement('span'); pr.className = 'price'; pr.textContent = o.base ? '무료' : '🪙 ' + o.price;
    const btn = document.createElement('button'); btn.type = 'button';
    if(worn){ btn.className = 'ward-btn on'; btn.textContent = '입는 중 ✅'; btn.disabled = true; }
    else if(owned){ btn.className = 'ward-btn equip'; btn.textContent = '입기'; btn.addEventListener('click', function(){ equipOutfit(o.id); }); }
    else { btn.className = 'ward-btn'; btn.textContent = '해금'; btn.addEventListener('click', function(){ buyOutfit(o); }); }
    ft.append(pr, btn);
    card.append(imgBox, nm, ds, ft);
    grid.appendChild(card);
  });
}
function renderCompanionCards(grid, kind){
  const list = companionList(kind).slice().sort(function(a, b){ return a.price - b.price; });
  const ownedList = readOwned(companionKey(kind, 'owned'));
  const eqId = kind === 'pet' ? S.pet : S.veh;
  list.forEach(function(it){
    const owned = ownedList.includes(it.id);
    const worn = owned && eqId === it.id;
    const card = document.createElement('div'); card.className = 'ward-card' + (worn ? ' equipped' : '');
    const imgBox = document.createElement('div'); imgBox.className = 'ward-img';
    if(it.img){
      const img = document.createElement('img'); img.src = it.img; img.alt = it.name; img.loading = 'lazy'; imgBox.appendChild(img);
    } else {
      const em = document.createElement('div'); em.className = 'ward-emoji ' + (kind === 'pet' ? 'pet' : 'veh');
      em.textContent = it.emoji || ''; em.setAttribute('aria-hidden', 'true'); imgBox.appendChild(em);
    }
    const tier = ITEM_TIERS[it.tier];
    if(tier){ const tb = document.createElement('span'); tb.className = 'tier-badge ' + it.tier; tb.textContent = tier.label; imgBox.appendChild(tb); }
    if(!owned){ const lk = document.createElement('div'); lk.className = 'lockmini'; lk.textContent = '🔒'; imgBox.appendChild(lk); }
    const nm = document.createElement('div'); nm.className = 'ward-name'; nm.textContent = it.name;
    const ft = document.createElement('div'); ft.className = 'ward-foot';
    const pr = document.createElement('span'); pr.className = 'price'; pr.textContent = '🪙 ' + fmtNum(it.price);
    const btn = document.createElement('button'); btn.type = 'button';
    if(worn){ btn.className = 'ward-btn off'; btn.textContent = '장착 해제'; btn.addEventListener('click', function(){ unequipCompanion(kind, it.id); }); }
    else if(owned){ btn.className = 'ward-btn equip'; btn.textContent = '장착'; btn.addEventListener('click', function(){ equipCompanion(kind, it.id); }); }
    else { btn.className = 'ward-btn'; btn.textContent = '구매'; btn.addEventListener('click', function(){ buyCompanion(kind, it); }); }
    ft.append(pr, btn);
    card.append(imgBox, nm, ft);
    grid.appendChild(card);
  });
}
function equipCompanion(kind, id){
  const item = companionList(kind).find(function(x){ return x.id === id; });
  if(!item || !readOwned(companionKey(kind, 'owned')).includes(id)) return;
  if(kind === 'pet') S.pet = id; else S.veh = id;
  LS.set(companionKey(kind, 'eq'), id);
  updateAvatar(); renderWardrobe(); sfx('ok');
  toast(item.name + ' 장착 완료!' + (isStrongCompanion(kind, item) ? ' ✨' : ''));
}
function unequipCompanion(kind, id){
  const item = companionList(kind).find(function(x){ return x.id === id; });
  if(kind === 'pet') S.pet = ''; else S.veh = '';
  LS.set(companionKey(kind, 'eq'), '');
  updateAvatar(); renderWardrobe(); sfx('pop');
  if(item) toast(item.name + ' 장착 해제!');
}
function buyCompanion(kind, item){
  if(S.coins < item.price){
    toast('코인이 조금 부족해! (필요 🪙' + fmtNum(item.price) + ' · 지금 🪙' + fmtNum(S.coins) + ')');
    sfx('no');
    return;
  }
  showModal({
    title: item.name,
    body: fmtNum(item.price) + '코인으로 살까요? (지금 ' + fmtNum(S.coins) + '코인 → 구매 후 ' + fmtNum(S.coins - item.price) + '코인)',
    ok: '구매!', cancel: '취소',
    onOk: function(){
      if(S.coins < item.price){ toast('코인이 조금 부족해!'); sfx('no'); return; }
      S.coins -= item.price; saveCoins();
      const ok = companionKey(kind, 'owned');
      const arr = readOwned(ok);
      if(!arr.includes(item.id)){ arr.push(item.id); LS.set(ok, JSON.stringify(arr)); }
      if(kind === 'pet') S.pet = item.id; else S.veh = item.id;
      LS.set(companionKey(kind, 'eq'), item.id);
      updateHud(); updateAvatar(); renderWardrobe(); sfx('coin');
      toast(item.name + ' 구매 완성! 바로 장착했어 ✨');
    }
  });
}
function equipOutfit(id){
  S.wear = id; LS.set('mt2.wear', id);
  updateAvatar(); renderWardrobe(); sfx('ok');
  const o = id === 'base' ? BASE_OUTFIT : OUTFITS.find(x => x.id === id);
  if(o) toast(o.emoji + ' ' + o.name + ' 장착 완료!');
}
function buyOutfit(o){
  if(S.coins < o.price){
    toast('코인이 조금 부족해! (필요 🪙' + o.price + ' · 지금 🪙' + S.coins + ')');
    sfx('no');
    return;
  }
  showModal({
    title: o.emoji + ' ' + o.name,
    body: o.price + '코인으로 해금할까요? (지금 ' + S.coins + '코인 → 해금 후 ' + (S.coins - o.price) + '코인)',
    ok: '해금!', cancel: '취소',
    onOk: function(){
      S.coins -= o.price; saveCoins();
      LS.set('mt2.outfit.' + o.id, '1');
      S.wear = o.id; LS.set('mt2.wear', o.id);
      updateHud(); updateAvatar(); renderWardrobe(); sfx('coin');
      toast(o.emoji + ' ' + o.name + ' 해금 완성! 바로 장착했어 ✨');
    }
  });
}

/* ───────── 엄마 리포트 ───────── */
const repMath = { a: 3, b: 4 };
function enterReport(){
  const open = SS.get('mt2.repOpen', '0') === '1';
  if(open){
    $('#repLock').classList.add('hidden'); $('#repPanel').classList.remove('hidden');
    renderReport();
  } else {
    $('#repLock').classList.remove('hidden'); $('#repPanel').classList.add('hidden');
    newMath(); $('#repMathIn').value = ''; $('#repMathMsg').textContent = '';
  }
}
function newMath(){
  repMath.a = 3 + Math.floor(Math.random() * 7);
  repMath.b = 3 + Math.floor(Math.random() * 7);
  $('#repMathQ').textContent = repMath.a + ' × ' + repMath.b + ' = ?';
}
function tryMath(){
  const v = parseInt($('#repMathIn').value, 10);
  if(v === repMath.a * repMath.b){
    SS.set('mt2.repOpen', '1'); sfx('ok');
    $('#repLock').classList.add('hidden'); $('#repPanel').classList.remove('hidden');
    renderReport();
  } else {
    sfx('no');
    const msg = $('#repMathMsg'); msg.className = 'space-msg bad'; msg.textContent = '음, 다시 계산해 볼까요?';
    $('#repMathIn').value = ''; $('#repMathIn').focus();
  }
}
function renderReport(){
  updateHud();
  const stats = [
    ['🫧 푼 퀴즈', logGet('quiz')],
    ['✍️ 글씨 쓰기', logGet('write')],
    ['✂️ 띄어쓰기', logGet('space')],
    ['💬 수다', logGet('talk')],
    ['📖 읽은 동화', logGet('story')],
    ['🏠 생활습관 도장', logGet('habit')],
    ['🪙 오늘 모은 코인', logGet('coins')],
    ['💗 사이 하트', logGet('hf')],
    ['🦁 용기 하트', logGet('hs')]
  ];
  const box = $('#repStats'); box.innerHTML = '';
  stats.forEach(function(pair){
    const d = document.createElement('div'); d.className = 'stat';
    const lb = document.createElement('div'); lb.className = 's-lb'; lb.textContent = pair[0];
    const val = document.createElement('div'); val.className = 's-val'; val.textContent = pair[1];
    d.append(lb, val); box.appendChild(d);
  });
  renderRepHabits();
  renderCustomList();
  $$('#limitSeg button').forEach(function(b){ b.classList.toggle('on', parseInt(b.dataset.l, 10) === S.limit); });
  $('#repLeft').textContent = fmtTime(S.left);
  $('#repLimit').textContent = S.limit + '분';
}
function renderRepHabits(){
  const box = $('#repHabits'); box.innerHTML = '';
  allHabits().forEach(function(h){
    const stt = habitState(h.id);
    const row = document.createElement('div'); row.className = 'habit-row';
    const em = document.createElement('div'); em.className = 'h-em'; em.textContent = h.emoji;
    const nm = document.createElement('div'); nm.className = 'h-name'; nm.textContent = h.name;
    row.append(em, nm);
    if(stt === 'done'){
      const s = document.createElement('span'); s.className = 'hstate done'; s.textContent = '도장 완료 ✅'; row.append(s);
    } else if(stt === 'req'){
      const b = document.createElement('button'); b.type = 'button'; b.className = 'stamp-btn'; b.textContent = '도장 쾅! 👩‍🏫';
      b.addEventListener('click', function(){ stampHabit(h.id); });
      row.append(b);
    } else {
      const s = document.createElement('span'); s.className = 'hstate none'; s.textContent = '아직 안 눌렀어요'; row.append(s);
    }
    box.append(row);
  });
}
function renderCustomList(){
  const box = $('#cusList'); box.innerHTML = '';
  const list = customHabits();
  if(!list.length){
    const p = document.createElement('div'); p.className = 'habits-note';
    p.textContent = '우리 집만의 규칙을 여기서 추가·삭제할 수 있어요.';
    box.appendChild(p); return;
  }
  list.forEach(function(h){
    const row = document.createElement('div'); row.className = 'cus-item';
    const em = document.createElement('span'); em.textContent = h.emoji;
    const nm = document.createElement('span'); nm.className = 'c-nm'; nm.textContent = h.name;
    const del = document.createElement('button'); del.type = 'button'; del.className = 'cus-del'; del.textContent = '삭제';
    del.addEventListener('click', function(){ delCustom(h.id); });
    row.append(em, nm, del);
    box.appendChild(row);
  });
}
function stampHabit(id){
  if(habitState(id) !== 'req'){ toast('아이가 아직 ‘했어요’를 누르지 않았어요'); return; }
  LS.set('habit_done_' + id + '_' + TODAY, '1');
  LS.del('habit_req_' + id);
  logAdd('habit', 1);
  addCoins(ECON.habit, '👩‍🏫 도장 쾅!');
  addTime(ECON.timeBonus);
  sfx('ok');
  renderReport();
}
function addCustom(){
  const name = $('#cusName').value.trim();
  if(!name){ toast('규칙 이름을 적어 주세요'); return; }
  const emoji = $('#cusEmoji').value || '⭐';
  const id = 'c' + Date.now().toString(36);
  const idx = (LS.get('mt2.habit.custom', '') || '').split(',').filter(Boolean);
  idx.push(id);
  LS.set('mt2.habit.custom', idx.join(','));
  LS.set('mt2.habit.custom.' + id, emoji + '|' + name);
  $('#cusName').value = '';
  renderReport(); renderHabits(); sfx('ok');
  toast('➕ 나만의 규칙을 추가했어요!');
}
function delCustom(id){
  showModal({
    title: '규칙을 지울까요?', body: '이 규칙을 목록에서 지워요.', ok: '지우기', cancel: '취소',
    onOk: function(){
      const idx = (LS.get('mt2.habit.custom', '') || '').split(',').filter(function(x){ return x && x !== id; });
      LS.set('mt2.habit.custom', idx.join(','));
      LS.del('mt2.habit.custom.' + id);
      LS.del('habit_req_' + id);
      renderReport(); renderHabits(); toast('규칙을 지웠어요');
    }
  });
}
function setLimit(v){
  v = parseInt(v, 10);
  if(![15, 20, 30].includes(v)) return;
  const old = S.limit;
  S.limit = v; LS.set('mt2.limit', String(v));
  if(v > old) S.left = Math.min(v * 60, S.left + (v - old) * 60);
  else S.left = Math.min(S.left, v * 60);
  saveLeft(); updateHud(); renderReport();
  toast('⏱ 하루 놀이 시간 상한: ' + v + '분');
}
function refillTime(){
  S.left = S.limit * 60; saveLeft(); updateHud(); renderReport();
  toast('⏱ 오늘 놀이 시간을 가득 채웠어요!');
}

/* ───────── 정적 이벤트 연결 ───────── */
function bindStatic(){
  /* 프로필 설정 */
  $$('#charPick .char-btn').forEach(function(b){
    b.addEventListener('click', function(){ sel.char = b.dataset.char; sfx('pop'); syncSetup(); });
  });
  const lp = $('#levelPick'); lp.innerHTML = '';
  LEVELS.forEach(function(l){
    const b = document.createElement('button'); b.type = 'button'; b.textContent = l.name; b.dataset.lv = l.id;
    b.addEventListener('click', function(){ sel.level = l.id; sfx('pop'); syncSetup(); });
    lp.appendChild(b);
  });
  $('#themePick').addEventListener('click', function(e){
    const b = e.target.closest('button'); if(!b) return;
    sel.theme = b.dataset.t; sfx('pop'); syncSetup();
  });
  $('#bgmPick').addEventListener('click', function(e){
    const b = e.target.closest('button'); if(!b) return;
    sel.bgm = b.dataset.b === '1'; syncSetup();
  });
  $('#btnStart').addEventListener('click', saveProfile);
  $('#inNick').addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); saveProfile(); } });

  /* HUD */
  $('#hudTag').addEventListener('click', function(){ if(current !== 'setup') show('home'); });
  $('#btnTheme').addEventListener('click', function(){
    S.theme = S.theme === 'night' ? 'day' : 'night';
    LS.set('mt2.theme', S.theme);
    sel.theme = S.theme;
    applyTheme(); syncSetup(); sfx('pop');
  });
  $('#btnBgm').addEventListener('click', function(){
    S.bgm = !S.bgm; LS.set('mt2.bgm', S.bgm ? '1' : '0');
    sel.bgm = S.bgm;
    updateBgmBtn(); if(S.bgm) startBgm(); else stopBgm();
    syncSetup();
  });
  $('#btnEditProfile').addEventListener('click', function(){ openSetup(true); });

  /* 화면 이동 버튼 */
  $$('[data-back]').forEach(function(b){ b.addEventListener('click', function(){ show('home'); }); });
  $$('[data-go]').forEach(function(b){ b.addEventListener('click', function(){ sfx('pop'); show(b.dataset.go); }); });
  $('#wardTabs').addEventListener('click', function(e){
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.tab === wardTab) return;
    wardTab = b.dataset.tab; sfx('pop'); renderWardrobe();
  });

  /* 퀴즈 */
  $('#quizGo').addEventListener('click', function(){ sfx('pop'); startQuiz(); });
  $('#quizNext').addEventListener('click', quizNextStep);
  $('#quizAgain').addEventListener('click', function(){ sfx('pop'); startQuiz(); });

  /* 글씨 쓰기 */
  bindWriteCanvas();
  $('#writeClear').addEventListener('click', function(){ clearInk(); sfx('pop'); });
  $('#writeNext').addEventListener('click', function(){
    wr.idx = (wr.idx + 1) % WRITE_GUIDES[wr.cat].chars.length;
    drawGuide(); sfx('pop');
  });
  $('#writeDone').addEventListener('click', writeDoneClick);

  /* 띄어쓰기 */
  $('#spaceClear').addEventListener('click', function(){
    if(sp.locked) return;
    sp.marks.clear();
    sp.gaps.forEach(function(g){ g.classList.remove('on', 'missed', 'extra', 'reveal'); });
    updateSpacePreview(); sfx('pop');
  });
  $('#spaceCheck').addEventListener('click', checkSpace);
  $('#spaceNext').addEventListener('click', function(){
    sp.idx = (sp.idx + 1) % sp.list.length; renderSentence(); sfx('pop');
  });

  /* 수다 */
  $('#talkTaste').addEventListener('click', function(e){
    const b = e.target.closest('button'); if(!b) return;
    talk.taste = b.dataset.t; LS.set('mt2.talk.taste', talk.taste);
    sfx('pop'); renderTalkGrid();
  });
  $('#talkVoice').addEventListener('click', playBunny);
  $('#tpVoice').addEventListener('click', playBunny);
  $('#talkBack').addEventListener('click', function(){ show('talk'); });
  $('#tpAgain').addEventListener('click', function(){
    talk.step = 0; talk.chosen1 = ''; talk.chosen2 = ''; talk.path = ''; talk.done = false; talk.result = '';
    sfx('pop'); renderTalkPlay();
  });
  $('#tpToList').addEventListener('click', function(){ show('talk'); });

  /* 동화 */
  $('#stPrev').addEventListener('click', function(){
    if(st.page > 0){ st.page--; renderStoryPage(); sfx('pop'); }
  });
  $('#stNext').addEventListener('click', function(){
    if(!st.cur) return;
    if(st.page < st.cur.pages.length - 1){ st.page++; renderStoryPage(); sfx('pop'); }
    else finishStory();
  });
  $('#stReRead').addEventListener('click', function(){ st.page = 0; renderStoryPage(); sfx('pop'); });
  $('#stBackList').addEventListener('click', function(){ renderStoryList(); sfx('pop'); });

  /* 댄스 광장 */
  $('#danceStart').addEventListener('click', function(){
    if(dance.running) pauseDance(); else startDance();
  });
  $('#danceReset').addEventListener('click', resetDance);
  $('#beatBtn').addEventListener('click', function(){
    if(S.left <= 0){ $('#danceLock').classList.remove('hidden'); return; }
    const b = $('#sndBeat');
    if(b.paused) playBeat(); else stopBeat();
  });
  $('#motionGrid').addEventListener('click', function(e){
    const b = e.target.closest('.motion'); if(!b) return;
    doMotion(b.dataset.m);
  });
  const beat = $('#sndBeat');
  beat.addEventListener('play', updateBeatBtn);
  beat.addEventListener('pause', updateBeatBtn);
  beat.addEventListener('ended', updateBeatBtn);

  /* 리포트 */
  $('#repMathGo').addEventListener('click', tryMath);
  $('#repMathIn').addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); tryMath(); } });
  $('#limitSeg').addEventListener('click', function(e){
    const b = e.target.closest('button'); if(!b) return;
    setLimit(b.dataset.l);
  });
  $('#repRefill').addEventListener('click', refillTime);
  $('#repProfile').addEventListener('click', function(){ openSetup(true); });
  $('#cusAdd').addEventListener('click', addCustom);
  $('#cusName').addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); addCustom(); } });

  /* 모달 */
  $('#modalOk').addEventListener('click', function(){ const cb = modalCb; hideModal(); if(cb) cb(); });
  $('#modalCancel').addEventListener('click', hideModal);
  $('#modal').addEventListener('click', function(e){ if(e.target === $('#modal')) hideModal(); });

  /* 창 크기 변경 */
  window.addEventListener('resize', function(){
    if(current === 'write'){ setupWriteCanvases(); drawGuide(); }
    if(current === 'space') layoutGaps();
  });

  /* 첫 터치에 BGM 시작 */
  const unlock = function(){ audioCtx(); if(S.bgm) startBgm(); };
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });
  document.addEventListener('visibilitychange', function(){
    if(document.hidden){ stopBgm(); saveLeft(); }
    else if(S.bgm){ startBgm(); }
  });
  window.addEventListener('pagehide', function(){ saveLeft(); stopBgm(); });
}

/* ───────── 1초 타이머: 댄스 광장 자유 놀이 시간 차감 + 날짜 넘어가기 ───────── */
setInterval(function(){
  const ds = dstr();
  if(TODAY !== ds){ initDayTime(false); updateHud(); }
  if(current === 'dance' && S.left > 0){
    S.left -= 1;
    if(S.left % 5 === 0) saveLeft();
    updateHud();
    if(S.left <= 0) onDanceTimeUp();
  }
}, 1000);

/* ───────── 시작 ───────── */
function init(){
  TODAY = dstr();
  initDayTime(true);
  applyTheme();
  updateBgmBtn();
  updateAvatar();
  bindStatic();
  if(LS.get('mt2.setup', '0') !== '1'){
    openSetup(false);
  } else {
    const tab = SS.get('mt2.tab', 'home');
    const okTabs = ['home', 'quiz', 'write', 'space', 'talk', 'story', 'dance', 'wardrobe', 'report'];
    show(okTabs.includes(tab) ? tab : 'home');
  }
  updateHud();
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

})();
