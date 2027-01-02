// party-sync.js — 거실운동회 '📺 TV랑 같이 하기' (각자 폰 · 세로 1명 전담 인식 → 거실 TV 4인 전광판)
// - 카메라 영상·사진은 절대 보내지 않는다. Firebase로 가는 것은 캐릭터 이름·번호·점수·상태·최근 동작 이모지·시각뿐.
// - 경로: /sports_rooms/{4자리 방 번호}/players/{내 기기 id}  (몽글몽글타운 가족방 /rooms 와 완전히 분리)
// - 기존 혼자/2인/터치 플레이는 그대로 두고, TV에 연결했을 때만 '나 1명 칸'으로 잠근다.
import { RTDB, ROOT, CHARS, cleanCode, cleanTxt, roomUrl, gameById } from './party-games.js';
import * as POSE from './pose.js';

const $ = (id) => document.getElementById(id);
const GUIDE = '📱 폰을 세로로 세워 내 몸 1명만 비춰 주세요!';
// 동작 이벤트 → 전광판에 띄울 이모지
const EV = { leg0: '🦵', leg1: '🦵', jump: '🦘', hop: '🦘', up: '🙌', pump: '🙌', punch0: '👊', punch1: '👊', whip: '🏏', swing: '🤾', bob: '🎵' };
const store = {
  get(k, d) { try { const v = localStorage.getItem('sp_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('sp_' + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('sp_' + k); } catch (e) {} }
};

let H = null;               // game.js가 넘겨주는 연결 고리
const S = {
  on: false, code: '', c: 0, pid: '', joinedAt: 0, sel: -1,
  prev: '', lastReset: 0, lastGame: '', polled: false, tvGame: '', tvName: '', shownGame: '', playGame: '', doneGame: '', lastScore: 0,
  rec: false, recT: 0, act: '', actT: 0,
  pollT: 0, pollBusy: false, pubAt: 0, sig: '', pubBusy: false, fail: 0, status: '',
  playT0: 0, playG: '', lostT: 0, timer: 0, built: false, dup: '', startInit: false, lastStart: 0
};

// ── 실시간 동작 숫자(mv): 카메라 영상·사진은 절대 보내지 않고, 몸 기울기·점프·팔·달리기·웅크림만 0~1 숫자로 TV 3D 무대에 보낸다 ──
const MV0 = { x: 0, j: 0, aL: 0, aR: 0, run: 0, cr: 0, d: 0, lg: -1, sw: 0 };
const mS = { src: null, srcT: 0, jT: 0, runT: 0, leg: 0, legT: 0, swT: 0 };
const cl01 = (v) => { v = +v || 0; return v < 0 ? 0 : v > 1 ? 1 : v; };
const cl11 = (v) => { v = +v || 0; return v < -1 ? -1 : v > 1 ? 1 : v; };
const q2 = (v) => Math.round(v * 100) / 100;
// 손 위치(어깨 기준, 화면 아래가 +) → 팔 든 정도 0(내림)~1(머리 위)
const armUp = (y) => cl01((0.67 - 0.95 * (y == null ? 0.9 : y)) / 2.1);

function sampleMv(now) {
  let s = null;
  if (mS.src && now - mS.srcT < 450) s = mS.src;                                                   // 게임 조작(ctl) 값
  else if (POSE.cam && POSE.cam.on && POSE.cam.players && POSE.cam.players[0]) s = POSE.cam.players[0]; // 준비 화면 등 카메라만 켜진 때
  const o = { ...MV0 };
  if (s) {
    o.x = cl11(s.lean);
    const h = s.hand || [];
    o.aL = armUp(h[0] ? h[0].y : 0.9);
    o.aR = armUp(h[1] ? h[1].y : 0.9);
    o.run = cl01(Math.max((s.move || 0) / 3.2, (s.energy || 0) / 9, s.leg >= 0 ? 0.55 : 0));
    o.cr = s.duck ? 1 : 0;
    o.d = cl01((s.move || 0) / 5.5);
    if (typeof s.rise === 'number') o.j = cl01(s.rise / 0.5);
  }
  // 동작 신호(점프·탭)로 잠깐 솟는 펄스 — 터치 모드에서도 점프·달리기·팔 흔들기가 보이게
  if (mS.jT) { const p = 1 - (now - mS.jT) / 420; if (p > 0) o.j = Math.max(o.j, Math.sin(Math.min(1, p) * Math.PI)); }
  if (mS.runT) { const p = 1 - (now - mS.runT) / 520; if (p > 0) { const v = Math.sin(Math.min(1, p) * Math.PI); o.run = Math.max(o.run, v); if (!s) { o.d = Math.max(o.d, v * 0.7); o.aL = Math.max(o.aL, v * 0.6); o.aR = Math.max(o.aR, v * 0.6); } } }
  // lg: 방금 든 다리/민 주먹 쪽(0 왼쪽·1 오른쪽, 없으면 -1) · sw: 방금 휘두름(0|1) — TV 네 컷 원격 칸이 어느 쪽 동작인지 알 수 있게
  o.lg = (mS.legT && now - mS.legT < 450) ? mS.leg : -1;
  o.sw = (mS.swT && now - mS.swT < 330) ? 1 : 0;
  return { x: q2(o.x), j: q2(o.j), aL: q2(o.aL), aR: q2(o.aR), run: q2(o.run), cr: o.cr ? 1 : 0, d: q2(o.d), lg: o.lg, sw: o.sw };
}

export const isActive = () => S.on;
export const isSolo = () => S.on;
export const motion = () => sampleMv(Date.now());
export function state() {
  return { on: S.on, code: S.code, c: S.c, pid: S.pid, score: S.lastScore, game: S.doneGame, st: S.prev, rec: S.rec, act: S.act, status: S.status, fail: S.fail, mv: sampleMv(Date.now()) };
}

// ───────────────────────── 화면(버튼·시트·안내) ─────────────────────────
function buildUI() {
  if (S.built) return;
  S.built = true;
  const st = document.createElement('style');
  st.id = 'pCss';
  st.textContent = `
.ptv{display:flex;align-items:center;gap:6px;background:#fff;border-radius:14px;padding:8px 12px;font:800 14px/1.2 "Noto Sans KR",sans-serif;box-shadow:0 4px 0 #cbb890;white-space:nowrap;max-width:44vw;overflow:hidden;flex:none}
.ptv i{font-style:normal;font-size:19px;line-height:1}
.ptv span{overflow:hidden;text-overflow:ellipsis}
.ptv.on{background:#2b1a3f;color:#fff;box-shadow:0 4px 0 #120a1f}
body.partyOn #segN{display:none}
#party .pDesc{font-weight:500;font-size:15px;margin:4px 0 8px}
.pCode{display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:6px 14px;border:3px solid #ead9b4;margin:8px 0}
.pCode span{font-weight:800;font-size:15px;white-space:nowrap}
.pCode input{flex:1;min-width:0;border:0;background:transparent;font:400 36px/1.2 "Black Han Sans",sans-serif;letter-spacing:8px;text-align:center;color:#d6301c;outline:none;padding:4px 0;user-select:text;-webkit-user-select:text}
#pChars{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0 4px}
.pch{display:grid;justify-items:center;gap:1px;background:#fff;border:3px solid #ead9b4;border-radius:16px;padding:6px 2px;font-size:13px;font-weight:800;min-height:0}
.pch i{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:25px;background:var(--c);box-shadow:inset 0 -4px 0 #0002;overflow:hidden;padding:3px}
.pch i img{width:100%;height:100%;object-fit:cover;object-position:center;border-radius:50%;display:block;background:#fff}
.pch[aria-pressed="true"]{border-color:#d6301c;background:#ffe07a}
.pGuide{margin:8px 0 0!important;background:#2b1a3f;color:#fff;border-radius:12px;padding:8px 10px;font-size:14px;font-weight:800}
#pMsg{min-height:1.3em;font-size:14px;font-weight:700;margin-top:6px}
#pMsg.ok{color:#15803f}#pMsg.err{color:#c2182b}
.pPriv{font-size:12px!important;font-weight:500;opacity:.75;margin-top:8px!important}
#rTv{margin:8px 0 0!important;background:#2b1a3f;color:#fff;border-radius:12px;padding:8px 10px;font-size:15px;font-weight:800}
#soloG{position:fixed;inset:0;z-index:4;pointer-events:none;display:grid;place-items:center}
#soloG[hidden]{display:none}
#soloG .pFrame{width:min(64vw,300px);height:min(52vh,440px);border:6px dashed #ffd84a;border-radius:32px;box-shadow:0 0 0 4px #2b1a3f66,inset 0 0 0 4px #2b1a3f66}
#soloG p{position:absolute;left:50%;top:58px;transform:translateX(-50%);background:#2b1a3fe6;color:#fff;border-radius:99px;padding:8px 14px;font-size:15px;font-weight:800;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}
`;
  document.head.append(st);

  // 1) 첫 화면 버튼
  const bar = $('bar1'), btn = document.createElement('button');
  btn.id = 'pTv'; btn.type = 'button'; btn.className = 'ptv'; btn.setAttribute('aria-label', 'TV랑 같이 하기');
  btn.innerHTML = '<i>📺</i><span>TV랑 같이 하기</span>';
  const cs = bar && bar.querySelector('claude-share');
  if (bar) bar.insertBefore(btn, cs || null);
  btn.onclick = () => openSheet();

  // 2) 참가 시트
  const box = document.createElement('div');
  box.id = 'party'; box.className = 'sheet'; box.hidden = true;
  box.innerHTML = '<div class="box" role="dialog" aria-label="TV랑 같이 하기">'
    + '<h2>📺 TV랑 같이 하기</h2>'
    + '<p class="pDesc">거실 TV에 뜬 <b>4자리 방 번호</b>를 넣고, 내 캐릭터를 골라요.</p>'
    + '<label class="pCode"><span>방 번호</span><input id="pCode" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="0000" aria-label="방 번호 4자리"></label>'
    + '<div id="pChars" role="group" aria-label="내 캐릭터"></div>'
    + '<p class="pGuide">' + GUIDE + '</p>'
    + '<p id="pMsg" role="status"></p>'
    + '<div class="btns"><button class="sub" id="pQuit" hidden>TV에서 나가기</button><button class="sub" id="pClose">닫기</button><button class="cta" id="pJoin">TV에 연결</button></div>'
    + '<p class="pPriv">카메라 영상과 사진은 절대 보내지 않아요. 이름·캐릭터·점수만 TV로 가요.</p>'
    + '</div>';
  document.body.append(box);
  const ch = $('pChars');
  CHARS.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pch'; b.dataset.i = String(i); b.setAttribute('aria-pressed', 'false');
    const avaHtml = c.img ? '<img src="' + c.img + '" alt="" decoding="async" onerror="this.parentNode.textContent=\'' + c.emoji + '\'">' : c.emoji;
    b.innerHTML = '<i style="--c:' + c.c + '">' + avaHtml + '</i><b>' + c.name + '</b>';
    b.onclick = () => { S.sel = i; paintChars(); };
    ch.append(b);
  });
  $('pCode').addEventListener('input', (e) => { e.target.value = cleanCode(e.target.value); });
  $('pClose').onclick = () => { box.hidden = true; };
  $('pJoin').onclick = () => {
    const code = cleanCode($('pCode').value);
    if (code.length < 4) { msg('방 번호 4자리를 넣어 주세요.', 'err'); $('pCode').focus(); return; }
    const c = S.sel >= 0 ? S.sel : (S.on ? S.c : 2);
    connect(code, c);
  };
  $('pQuit').onclick = () => { leave(); msg('TV에서 나갔어요.', ''); box.hidden = true; };

  // 3) 준비 화면 안내 한 줄
  const rb = document.querySelector('#ready .box');
  if (rb) { const p = document.createElement('p'); p.id = 'rTv'; p.hidden = true; p.textContent = GUIDE; const btns = rb.querySelector('.btns'); rb.insertBefore(p, btns || null); }

  // 4) 게임 중 가운데 1명 가이드(점선 프레임 + 한 줄)
  const play = $('play');
  if (play) { const g = document.createElement('div'); g.id = 'soloG'; g.hidden = true; g.innerHTML = '<div class="pFrame"></div><p>' + GUIDE + '</p>'; play.append(g); }
}

function paintChars() {
  document.querySelectorAll('#pChars .pch').forEach((b) => b.setAttribute('aria-pressed', b.dataset.i === String(S.sel) ? 'true' : 'false'));
}
function msg(t, cls) { const m = $('pMsg'); if (!m) return; m.textContent = t; m.className = cls || ''; }
function updateBtn() {
  const b = $('pTv'); if (!b) return;
  b.classList.toggle('on', S.on);
  const ch = CHARS[S.c] || CHARS[0];
  b.querySelector('span').textContent = S.on ? ('TV ' + S.code + ' · ' + (H && H.name ? H.name(S.c) : ch.name)) : 'TV랑 같이 하기';
  b.setAttribute('aria-label', S.on ? ('TV 방 ' + S.code + ' 연결됨') : 'TV랑 같이 하기');
}
function openSheet() {
  const box = $('party');
  $('pCode').value = S.code || '';
  S.sel = S.on ? S.c : (S.sel >= 0 ? S.sel : 2);
  paintChars();
  $('pQuit').hidden = !S.on;
  $('pJoin').textContent = S.on ? '다시 연결' : 'TV에 연결';
  msg(S.on ? ('지금 TV 방 ' + S.code + '에 ' + (H.name ? H.name(S.c) : '') + '(으)로 연결돼 있어요.') : '', S.on ? 'ok' : '');
  box.hidden = false;
}

// ───────────────────────── 연결 ─────────────────────────
function newPid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function meUrl() { return roomUrl(S.code, '/players/' + encodeURIComponent(S.pid)); }

function connect(code, c) {
  code = cleanCode(code);
  if (code.length < 4) return;
  const changed = S.on && (S.code !== code || S.c !== c);
  S.code = code; S.c = c;
  if (!S.pid) S.pid = store.get('pid', '') || newPid();
  if (!/^[a-z0-9_-]{6,32}$/.test(S.pid)) S.pid = newPid();
  store.set('pid', S.pid);
  if (!S.on || changed) { S.joinedAt = Date.now(); S.lastReset = 0; S.lastGame = ''; S.polled = false; S.prev = ''; S.lastScore = 0; S.doneGame = ''; S.rec = false; S.recT = 0; S.act = ''; S.startInit = false; S.lastStart = 0; }
  S.on = true;
  store.set('party', { code: S.code, c: S.c });
  document.body.classList.add('partyOn');
  POSE.setSolo(true);
  if (H && H.applyChar) H.applyChar(S.c, changed);
  updateBtn();
  S.status = 'join';
  publishNow();
  poll();
  if (!S.timer) S.timer = setInterval(tick, 120);   // 0.12초마다: 바뀐 동작 숫자(mv)만 골라 보냄, 그 외에는 그대로
  const box = $('party');
  if (changed) { $('pQuit').hidden = false; msg('TV 방 ' + S.code + '에 다시 연결했어요.', 'ok'); box.hidden = true; }
  else { box.hidden = true; }
  if (H && H.toast) { H.toast('TV랑 연결됐어요! 방 ' + S.code + ' · ' + H.name(S.c)); }
  if (H && H.wake) try { H.wake(); } catch (e) {}
}

function leave() {
  if (!S.on) return;
  const url = meUrl();
  try { fetch(url, { method: 'DELETE', cache: 'no-store', keepalive: true }).catch(() => {}); } catch (e) {}
  S.on = false; S.status = 'off';
  clearInterval(S.timer); S.timer = 0;
  store.del('party');
  document.body.classList.remove('partyOn');
  POSE.setSolo(false);
  const g = $('soloG'); if (g) g.hidden = true;
  const rt = $('rTv'); if (rt) rt.hidden = true;
  updateBtn();
  if (H && H.toast) H.toast('TV에서 나왔어요. 이제 혼자 하기예요.');
}

function setNet(kind) {
  S.status = kind;
  if (kind === 'off' && $('party') && !$('party').hidden) msg('TV와 연결이 잠깐 끊겼어요. 다시 맞추는 중이에요…', 'err');
}

// TV 방 읽기: 지금 종목(meta.game) / 초기화(meta.reset) / 같은 캐릭터 확인
async function poll() {
  if (!S.on || S.pollBusy) return;
  S.pollBusy = true; S.pollT = Date.now();
  try {
    const r = await fetch(roomUrl(S.code), { cache: 'no-store' });
    if (!r.ok) throw new Error('http ' + r.status);
    const room = await r.json();
    S.fail = 0; setNet('on');
    const meta = (room && room.meta) || {};
    const gid = meta.game && meta.game.id ? String(meta.game.id) : '';
    const rst = +meta.reset || 0;
    // 초기화 버튼: TV가 reset 시각을 새로 찍으면 내 점수도 0으로
    if (rst > S.lastReset) {
      const was = S.lastReset; S.lastReset = rst;
      if (rst > 0 && was > 0) { S.rec = false; S.recT = 0; S.lastScore = 0; S.doneGame = ''; publishNow(); }
    }
    // TV가 고른 종목을 기억해 두고, 폰이 첫 화면이면 그 종목 카드로 데려간다 (tick에서)
    if (gid !== S.lastGame) {
      S.lastGame = gid; S.polled = true; S.tvGame = gid; S.tvName = gid ? cleanTxt(meta.game.name, 16) : '';
      if (!gid) S.shownGame = '';
    }
    // 🚀 TV의 '다 같이 시작!' — meta.start 가 새로 갱신되면(이전 t보다 크면) 연결된 폰 전원이 그 종목으로 가서 바로 3-2-1 출발
    const stM = meta.start && typeof meta.start === 'object' ? meta.start : null;
    const stT = stM ? (+stM.t || 0) : 0, stG = stM ? cleanTxt(stM.g, 20) : '';
    if (!S.startInit) { S.startInit = true; S.lastStart = stT; }
    else if (stT > S.lastStart) {
      S.lastStart = stT;
      if (stG) { S.tvGame = stG; S.shownGame = stG; try { if (H && H.autoStart && H.autoStart(stG, true)) { if (H.toast) H.toast('TV에서 🚀 다 같이 시작! 출발~'); } } catch (e) {} }
    }
    // 같은 캐릭터가 이미 다른 폰에?
    let dup = '';
    const ps = (room && room.players) || {};
    for (const id in ps) { if (id !== S.pid && ps[id] && (ps[id].c | 0) === S.c && Date.now() - (+ps[id].t || 0) < 15000) dup = cleanTxt(ps[id].n, 8) || '다른 폰'; }
    S.dup = dup;
    if (dup && $('party') && !$('party').hidden) msg('다른 폰이 이미 ‘' + dup + '(으)로 들어와 있어요. 다른 캐릭터를 골라 주세요.', 'err');
  } catch (e) {
    S.fail++; setNet('off');
  }
  S.pollBusy = false;
}

function payload(now, v) {
  let o;
  if (v.st === 'play' || v.st === 'count') o = { st: 'play', g: v.gid, sc: S.lastScore };
  else if (v.st === 'ready') o = { st: 'ready', g: v.gid, sc: 0 };
  else if (v.st === 'end') o = { st: 'end', g: S.doneGame, sc: S.lastScore };
  else o = { st: 'idle', g: S.doneGame, sc: S.lastScore };
  o.n = cleanTxt(H.name(S.c), 8) || '친구';
  o.c = S.c; o.t = now; o.jt = S.joinedAt;
  o.act = S.act && now - S.actT < 2500 ? S.act : '';
  if (o.act) o.actT = S.actT;
  o.rec = S.rec ? 1 : 0; o.recT = S.rec ? S.recT : 0;
  const mv = sampleMv(now); mv.ts = now; o.mv = mv;
  return o;
}

const sigOf = (o) => { const m = o.mv || {}; return [o.n, o.c, o.sc, o.g, o.st, o.act, o.rec, m.x, m.j, m.aL, m.aR, m.run, m.cr, m.d, m.lg, m.sw].join('|'); };
// 보내는 중이면 false를 돌려주고 sig를 바꾸지 않는다 → 다음 tick(0.3초 뒤)에 다시 보낸다
function send(o) {
  if (!S.on || S.pubBusy) return false;
  S.pubBusy = true; S.pubAt = Date.now(); S.sig = sigOf(o);
  fetch(meUrl(), { method: 'PUT', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(o), cache: 'no-store' })
    .then((r) => { if (!r.ok) throw new Error('http ' + r.status); S.fail = 0; })
    .catch(() => { S.fail++; if (S.on) setNet('off'); S.sig = ''; })
    .finally(() => { S.pubBusy = false; });
  return true;
}
function publishNow() { if (!S.on || !H) return; const now = Date.now(); const v = H.snap(); if (send(payload(now, v))) return; S.sig = ''; }

// 상태가 바뀌는 순간(끝!) 최종 점수와 신기록을 가린다
function track(v) {
  const st = v.st, gid = v.gid || '';
  if (st !== S.prev) {
    const was = S.prev; S.prev = st;
    if (st === 'ready') { S.lastScore = 0; S.rec = false; S.recT = 0; if (gid) S.playGame = gid; }
    if (st === 'count' || st === 'play') { if (gid) { S.playGame = gid; S.doneGame = gid; } S.lastScore = Math.max(0, v.score); }
    if (st === 'end') {
      S.lastScore = Math.max(0, v.score); if (gid) S.doneGame = gid;
      if (was !== 'end' && S.lastScore > 0 && S.doneGame) {
        const k = 'pb_' + S.doneGame + '_' + S.c;
        const old = +store.get(k, 0) || 0;
        if (S.lastScore > old) { store.set(k, S.lastScore); S.rec = true; S.recT = Date.now(); }
        else { S.rec = false; S.recT = 0; }
      }
      publishNow();
    }
  }
  if (st === 'play' || st === 'count') { S.lastScore = Math.max(0, v.score); if (gid) { S.doneGame = gid; S.playGame = gid; } }
}

function guide(now, v) {
  const g = $('soloG'), rt = $('rTv');
  const cam = H && H.camMode ? H.camMode() : false;
  if (rt) rt.hidden = !(S.on && cam);
  if (!g) return;
  let show = false;
  if (S.on && cam) {
    if (v.st === 'count') show = true;
    else if (v.st === 'play') {
      if (S.playG !== v.gid || !S.playT0) { S.playG = v.gid; S.playT0 = now; S.lostT = 0; }
      if (now - S.playT0 < 6000) show = true;
      else if (H.seeing && !H.seeing()) { if (!S.lostT) S.lostT = now; if (now - S.lostT > 1800) show = true; }
      else S.lostT = 0;
    }
  }
  g.hidden = !show;
}

function tick() {
  if (!S.on || !H) return;
  const now = Date.now();
  const v = H.snap();
  track(v);
  // TV가 새 종목을 골랐고 폰이 첫 화면이면 그 카드로 슬쩍 데려간다
  if (S.tvGame && v.st === 'home' && S.tvGame !== S.shownGame && H.pickGame) {
    if (H.pickGame(S.tvGame)) { S.shownGame = S.tvGame; if (H.toast) H.toast('TV가 ‘' + S.tvName + '’을 골랐어요! 시작을 눌러요'); if (H.snd) H.snd(); }
  }
  if (!S.pollBusy && now - S.pollT >= 650) poll();
  const o = payload(now, v);
  const sig = sigOf(o);
  if (sig !== S.sig || now - S.pubAt >= 2500) send(o);
  guide(now, v);
  updateBtnThrottled(now);
}
let btnT = 0;
function updateBtnThrottled(now) { if (now - btnT > 1500) { btnT = now; updateBtn(); } }

// 게임 루프가 매 프레임 불러 준다 (동작 이벤트 → 이모지 · 실시간 동작 숫자)
export function ctl(c) {
  if (!S.on || !c) return;
  const now = Date.now();
  mS.src = c; mS.srcT = now;
  if (!c.ev || !c.ev.length) return;
  for (const e of c.ev) {
    const k = Array.isArray(e) ? e[0] : e;
    if (k === 'jump' || k === 'hop') mS.jT = now;
    if (k === 'pump' || k === 'leg0' || k === 'leg1' || k === 'bob' || k === 'whip' || k === 'swing') mS.runT = now;
    if (k === 'leg0' || k === 'leg1' || k === 'punch0' || k === 'punch1') { mS.leg = /1$/.test(k) ? 1 : 0; mS.legT = now; }
    if (k === 'swing' || k === 'whip') mS.swT = now;
  }
  const e = c.ev[c.ev.length - 1];
  const k = Array.isArray(e) ? e[0] : e;
  const em = EV[k] || '✨';
  S.act = em; S.actT = now;
}

// ───────────────────────── 시작 ─────────────────────────
export function init(hooks) {
  H = hooks;
  buildUI();
  const pt = store.get('party', null);
  if (pt && pt.code && cleanCode(pt.code).length === 4) {
    // 새로고침해도 TV 방에 그대로 다시 붙는다 (카메라 허용으로 화면이 새로 열릴 때도 유지)
    connect(cleanCode(pt.code), (pt.c | 0));
  } else updateBtn();
}
