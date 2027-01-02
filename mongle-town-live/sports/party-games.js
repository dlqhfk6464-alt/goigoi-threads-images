// party-games.js — 거실운동회 TV 전광판·폰 파티 모드가 함께 쓰는 고정 목록 (2027-01-02)
// 게임 목록은 sports/*.js 의 SPORTS 정의에서 뽑아 만든 것(공부용 제외 29종목, 2027-01-02 장보기 제거·레트로 리듬 체조 추가). 문구가 바뀌면 다시 뽑아 주세요.
export const RTDB = 'https://mongle-town-family-default-rtdb.asia-southeast1.firebasedatabase.app';
export const ROOT = 'sports_rooms';
// 캐릭터 8명 — game.js 의 WHO(이름·색)와 같은 순서 (2027-01-02 서노·옥이 추가, 이후 조망·재망까지 10명)
// img: 실제 3D 캐릭터 초상화(우리집 꾸미기 모습 그대로, sports/avatars/*.png) / emoji 는 이미지가 안 뜰 때 안전 폴백
export const CHARS = [
  { i: 0, name: '대디', c: '#d6301c', emoji: '🧔', img: './avatars/p0.png?v=1' },
  { i: 1, name: '마미', c: '#6a2bd0', emoji: '👩', img: './avatars/p1.png?v=1' },
  { i: 2, name: '다니', c: '#1f55c8', emoji: '👧', img: './avatars/p2.png?v=1' },
  { i: 3, name: '혜니', c: '#c42a7c', emoji: '👧', img: './avatars/p3.png?v=1' },
  { i: 4, name: '하율', c: '#15803f', emoji: '👦', img: './avatars/p4.png?v=1' },
  { i: 5, name: '하린', c: '#b35c00', emoji: '🧒', img: './avatars/p5.png?v=1' },
  { i: 6, name: '서노', c: '#0d9488', emoji: '🧑', img: './avatars/p6.png?v=1' },
  { i: 7, name: '옥이', c: '#c026d3', emoji: '👩‍🦰', img: './avatars/p7.png?v=1' },
  { i: 8, name: '조망', c: '#3b32b8', emoji: '👨', img: './avatars/p8.png?v=1' },
  { i: 9, name: '재망', c: '#4d7c0f', emoji: '🧑‍🦱', img: './avatars/p9.png?v=1' },
];
export const GAMES = [
  {id: 'school', name: '심야 학교', unit: '점', c: '#1b3a4a', desc: '귀신이 돌아보면 얼음', emoji: '🏫' },
  {id: 'lift', name: '공포 엘리베이터', unit: '점', c: '#5a1420', desc: '문 닫아! 빨리!', emoji: '🛗' },
  {id: 'ghost', name: '폐가 탈출', unit: '점', c: '#2e6b2a', desc: '귀신이 확 달려들어요', emoji: '👻' },
  {id: 'town', name: '우리 가족 마을', unit: '점', c: '#3fae6a', desc: '느긋하게 산책하고 꾸미기', emoji: '🏘️' },
  {id: 'dine', name: '맛집', unit: '점', c: '#d9542a', desc: '골라서 냠냠, 다 같이 건배', emoji: '🍽️' },
  {id: 'cafe', name: '카페', unit: '점', c: '#a8683a', desc: '음료 만들어서 한 잔', emoji: '☕' },
  {id: 'movie', name: '영화관', unit: '점', c: '#4a2a8a', desc: '팝콘 먹으며 몬스터 영화', emoji: '🍿' },
  {id: 'cook', name: '요리 교실', unit: '점', c: '#e07a1a', desc: '재료 휙휙, 난타, 몬스터 배달', emoji: '🍳' },
  {id: 'funny', name: '웃긴 포즈 댄스', unit: '점', c: '#e0386f', desc: '팔다리 쭉쭉, 찰칵', emoji: '🤪' },
  {id: 'rope', name: '가족 줄넘기', unit: '번', c: '#1f8f6a', desc: '폴짝폴짝 다 같이', emoji: '🤸' },
  {id: 'sauna', name: '찜질방', unit: '점', c: '#c2581a', desc: '계란 톡톡, 땀 폭발, 식혜 탑', emoji: '🧖' },
  {id: 'raid', name: '괴물 토벌대', unit: '점', c: '#c4102f', desc: '힘을 합쳐 셋 다 잡아라', emoji: '👹' },
  {id: 'dance', name: '네온 댄스', unit: '점', c: '#a3127e', desc: '화살표에 맞춰 빠르게', emoji: '💃' },
  {id: 'esc', name: '방탈출', unit: '점', c: '#0f6b78', desc: '네 개의 방을 뚫어라', emoji: '🚪' },
  {id: 'coast', name: '은하 롤러코스터', unit: '점', c: '#7a1fd1', desc: '루프, 회전, 수직 낙하', emoji: '🎢' },
  {id: 'lava', name: '용암 점프맵', unit: '점', c: '#c43a00', desc: '기울이고 폴짝', emoji: '🌋' },
  {id: 'bowl', name: '거실 볼링', unit: '점', c: '#1d4fd0', desc: '팔을 휙 굴려서 스트라이크', emoji: '🎳' },
  {id: 'golf', name: '거실 골프', unit: '점', c: '#1d8a3a', desc: '휘두른 만큼 날아가요', emoji: '⛳' },
  {id: 'swim', name: '욕조 수영', unit: 'm', c: '#1277c9', desc: '다리로 첨벙첨벙', emoji: '🏊' },
  {id: 'box', name: '오뚝이 복싱', unit: '점', c: '#d6301c', desc: '빛나는 쪽을 때려요', emoji: '🥊' },
  {id: 'goal', name: '철벽 골키퍼', unit: '점', c: '#0c8a4f', desc: '날아오는 공을 막아요', emoji: '🧤' },
  {id: 'run', name: '쿠션 허들', unit: 'm', c: '#6a3fc9', desc: '제자리 달리기, 폴짝', emoji: '🏃' },
  {id: 'bad', name: '파리채 배드민턴', unit: '점', c: '#b3186d', desc: '딱 맞춰 휘둘러요', emoji: '🏸' },
  {id: 'sock', name: '양말 농구', unit: '점', c: '#b85a00', desc: '던지면 쏙, 비뚤면 땡', emoji: '🏀' },
  // 효도·쉬움 — 온가족 전신 스트레칭·가벼운 동작 5종목 (2027-01-02 전신 스트레칭 업그레이드 + 레트로 리듬 체조 추가)
  {id: 'stretch', name: '전신 기지개 인사', unit: '점', c: '#e98b3c', desc: '위로 쭉 기지개, 허리 숙여 인사', emoji: '🙆' },
  {id: 'shoulder', name: '옆구리·허리·목 살랑 풀기', unit: '점', c: '#d96f95', desc: '목·옆구리·허리·다리 뒤쪽 천천히', emoji: '🙇' },
  {id: 'wave', name: '팔다리 행진 & 배 트위스트', unit: '점', c: '#2f9e96', desc: '제자리 행진, 몸통 트위스트, 손인사', emoji: '🚶' },
  {id: 'breath', name: '배 호흡 & 무릎 살짝', unit: '점', c: '#6f7fd6', desc: '4초 들이마시고 4초 내쉬는 배 호흡', emoji: '🧘' },
  {id: 'retro', name: '레트로 리듬 체조', unit: '점', c: '#d6336c', desc: '한쪽 무릎 굽히고 양팔 톡톡! 추억의 리듬 체조', emoji: '🕺' },
];

// 방 번호는 숫자 4자리
export const cleanCode = (v) => String(v == null ? '' : v).replace(/[^0-9]/g, '').slice(0, 4);
// Firebase에 보내는 글자: 제어문자·태그 기호를 털어내고 길이를 자른다
export const cleanTxt = (s, n) => String(s == null ? '' : s).replace(/[<>&"'`\\\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
export const roomUrl = (code, tail) => RTDB + '/' + ROOT + '/' + encodeURIComponent(code) + (tail || '') + '.json';
export const gameById = (id) => GAMES.find((g) => g.id === id) || null;
export const STALE_MS = 15000;      // 15초 넘게 소식이 없는 폰은 '자리 비움'
export const REC_MS = 90000;        // 신기록 배지는 90초 동안

// 전광판 순위: 지금 종목(meta.game) 점수만, reset 이후에 보낸 것만 인정. 같으면 같은 등수
export function rankBoard(room, now) {
  const meta = (room && room.meta) || {};
  const base = +meta.reset || 0;
  const cur = meta.game && meta.game.id ? cleanTxt(meta.game.id, 20) : '';
  const list = [];
  const ps = (room && room.players) || {};
  for (const id in ps) {
    if (!Object.prototype.hasOwnProperty.call(ps, id)) continue;
    const p = ps[id];
    if (!p || typeof p !== 'object') continue;
    const t = +p.t || 0;
    if (now - t > 120000) continue;   // 2분 넘게 소식 없는 폰은 판에서 내린다 (오래된 자리 차지 방지)
    const fresh = now - t < STALE_MS;
    const g = cleanTxt(p.g, 20);
    const sc = Math.max(0, Math.min(999999, Math.floor(+p.sc || 0)));
    const valid = t >= base && (cur ? g === cur : sc > 0);
    list.push({
      id, name: cleanTxt(p.n, 8) || '친구', c: Math.max(0, Math.min(CHARS.length - 1, p.c | 0)),
      sc, g, st: cleanTxt(p.st, 8) || 'idle', act: cleanTxt(p.act, 4), actT: +p.actT || 0,
      rec: !!p.rec && (+p.recT || 0) > base && now - (+p.recT || 0) < REC_MS, recT: +p.recT || 0,
      jt: +p.jt || t, t, fresh, valid, rank: 0
    });
  }
  list.sort((a, b) => a.jt - b.jt || (a.id < b.id ? -1 : 1));
  const seen = list.slice(0, 4);
  const ranked = seen.filter((p) => p.valid).sort((a, b) => b.sc - a.sc);
  let prev = -1, pr = 0;
  ranked.forEach((p, i) => {
    if (p.sc <= 0) { p.rank = 0; return; }
    if (p.sc === prev) p.rank = pr; else { p.rank = i + 1; prev = p.sc; pr = p.rank; }
  });
  return { meta, cur, base, players: seen, count: Object.keys(ps).length };
}
