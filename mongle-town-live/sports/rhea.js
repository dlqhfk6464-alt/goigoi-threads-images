// 레아쌤 메시지 읽기와 과거형 묶음. 넣은 내용은 이 휴대폰에만 남음
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const cln=s=>s.replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,120);
// ❌ = 아이가 한 말, ✅ = 선생님이 고쳐 준 말. 짝이 없는 ✅는 x 없이 따로 둠
export function parse(raw){const words=[],pairs=[];let sec='',x='';for(const line of String(raw).slice(0,20000).split(/\r?\n/)){if(/pronunciation/i.test(line)){sec='w';x='';continue}if(/corrected sentences/i.test(line)){sec='s';x='';continue}
    const M=[...line.matchAll(/([❌✖❎✅✔☑])\uFE0F?\s*([^❌✖❎✅✔☑]+)/gu)];if(M.length){sec='s';for(const m of M){const t=cln(m[2]);if(!t)continue;if('❌✖❎'.includes(m[1]))x=t;else{if(!pairs.some(p=>p.ok===t))pairs.push({ok:t,x:x||'',ko:''});x=''}}continue}
    const w=line.match(/^\s*(?:\d+\s*[.)]|[-•*])\s*(.+)/);if(sec==='w'&&w){const t=cln(w[1]);if(t&&t.length<40&&!words.includes(t))words.push(t)}}
  return{words,pairs}}
export const LOG={all:()=>get('gs_rea',[]).filter(r=>r&&Array.isArray(r.pairs)&&Array.isArray(r.words)),save:a=>put('gs_rea',a.slice(-60)),add(raw,koOf=()=>''){const r=parse(raw);if(!r.words.length&&!r.pairs.length)return null;const a=this.all();r.raw=String(raw).slice(0,20000);r.d=new Date().toLocaleDateString('ko-KR',{month:'long',day:'numeric'});const old=new Map(a.flatMap(q=>q.pairs).filter(p=>p.ko).map(p=>[p.ok,p.ko]));for(const p of r.pairs)p.ko=old.get(p.ok)||koOf(p.ok);a.push(r);this.save(a);return r}};
// 말끝이 … 로 끊긴 문장은 연습에서 뺌
export const mine=()=>{const o=new Map();for(const r of LOG.all().reverse())for(const p of r.pairs)if(!/(\.\.\.|…)\s*$/.test(p.ok)&&p.ok.split(' ').length<13&&!o.has(p.ok))o.set(p.ok,p);return[...o.values()]};
export const myWords=()=>[...new Set(LOG.all().reverse().flatMap(r=>r.words))];
// 과거형: 낱말|과거|뜻|과거 뜻|문장|문장 뜻|종류(i 불규칙, r 규칙). 수업에 나온 것부터
export const PAST=`go|went|가다|갔다|I went to church.|나는 교회에 갔어|i
eat|ate|먹다|먹었다|I ate dinner.|나는 저녁을 먹었어|i
play|played|놀다|놀았다|She played tennis.|그녀는 테니스를 쳤어|r
do|did|하다|했다|I did my homework.|나는 숙제를 했어|i
buy|bought|사다|샀다|My mom bought slime.|엄마가 슬라임을 샀어|i
talk|talked|말하다|말했다|He talked on the phone.|그는 전화로 얘기했어|r
read|read|읽다|읽었다|She read a book.|그녀는 책을 읽었어|i
see|saw|보다|봤다|I saw my friend.|나는 친구를 봤어|i
watch|watched|보다|봤다|We watched a movie.|우리는 영화를 봤어|r
ride|rode|타다|탔다|I rode a bike.|나는 자전거를 탔어|i
catch|caught|잡다|잡았다|I caught a fish.|나는 물고기를 잡았어|i
push|pushed|밀다|밀었다|My friend pushed me.|친구가 나를 밀었어|r
have|had|가지다|가졌다|I had a cookie.|나는 쿠키를 먹었어|i
give|gave|주다|줬다|My friends gave me Pepero.|친구들이 빼빼로를 줬어|i
visit|visited|방문하다|방문했다|I visited my grandma.|나는 할머니를 뵈러 갔어|r
make|made|만들다|만들었다|I made a cake.|나는 케이크를 만들었어|i
drink|drank|마시다|마셨다|I drank water.|나는 물을 마셨어|i
practice|practiced|연습하다|연습했다|I practiced the piano.|나는 피아노를 연습했어|r
come|came|오다|왔다|My friend came home.|친구가 집에 왔어|i
get|got|받다|받았다|I got a present.|나는 선물을 받았어|i
help|helped|돕다|도왔다|I helped my mom.|나는 엄마를 도왔어|r
sleep|slept|자다|잤다|I slept well.|나는 잘 잤어|i
run|ran|달리다|달렸다|I ran fast.|나는 빨리 달렸어|i
open|opened|열다|열었다|I opened the box.|나는 상자를 열었어|r
take|took|가져가다|가져갔다|I took a picture.|나는 사진을 찍었어|i
swim|swam|수영하다|수영했다|We swam in the sea.|우리는 바다에서 수영했어|i
dance|danced|춤추다|춤췄다|We danced together.|우리는 같이 춤췄어|r
write|wrote|쓰다|썼다|I wrote a letter.|나는 편지를 썼어|i
sing|sang|노래하다|노래했다|I sang a song.|나는 노래를 불렀어|i
draw|drew|그리다|그렸다|I drew a dragon.|나는 용을 그렸어|i`.split('\n').map(l=>{const[b,p,k,q,s,m,t]=l.split('|');return{b,p,k,q,s,m,t}});
const day=()=>Math.floor((Date.now()+9*36e5)/864e5),GAP=[1,3,7,14,30];
// 시간여행: 같은 일을 어제·매일·내일로. 낱말|누가|나머지|누가 뜻|나머지 뜻|어제|매일|내일
export const TIME=[['어제','yesterday','⏪'],['매일','every day','🔁'],['내일','tomorrow','⏩']];
const P3=b=>({have:'has',do:'does',go:'goes'})[b]||b+(/(ch|sh)$/.test(b)?'es':'s'),TEN=Object.fromEntries(`go|I|to school|나는|학교에|갔어|가|갈 거야
eat|I|pizza|나는|피자를|먹었어|먹어|먹을 거야
play|She|soccer|그녀는|축구를|했어|해|할 거야
do|I|my homework|나는|숙제를|했어|해|할 거야
buy|My mom|milk|엄마는|우유를|샀어|사|살 거야
talk|He|with his friend|그는|친구와|이야기했어|이야기해|이야기할 거야
read|She|a book|그녀는|책을|읽었어|읽어|읽을 거야
see|I|my friend|나는|친구를|봤어|봐|볼 거야
watch|We|a movie|우리는|영화를|봤어|봐|볼 거야
ride|I|my bike|나는|자전거를|탔어|타|탈 거야
catch|He|the ball|그는|공을|잡았어|잡아|잡을 거야
push|I|the cart|나는|카트를|밀었어|밀어|밀 거야
have|She|a snack|그녀는|간식을|먹었어|먹어|먹을 거야
give|I|my dog a snack|나는|강아지에게 간식을|줬어|줘|줄 거야
visit|I|my grandma|나는|할머니를 만나러|갔어|가|갈 거야
make|He|a sandwich|그는|샌드위치를|만들었어|만들어|만들 거야
drink|I|milk|나는|우유를|마셨어|마셔|마실 거야
practice|She|the piano|그녀는|피아노를|연습했어|연습해|연습할 거야
come|He|to my house|그는|우리 집에|왔어|와|올 거야
get|I|a sticker|나는|스티커를|받았어|받아|받을 거야
help|I|my mom|나는|엄마를|도왔어|도와|도울 거야
sleep|She|with her doll|그녀는|인형과 함께|잤어|자|잘 거야
run|I|in the park|나는|공원에서|달렸어|달려|달릴 거야
open|He|the window|그는|창문을|열었어|열어|열 거야
take|I|a picture|나는|사진을|찍었어|찍어|찍을 거야
swim|We|in the pool|우리는|수영장에서|수영했어|수영해|수영할 거야
dance|We|together|우리는|같이|춤췄어|춤춰|춤출 거야
write|She|a letter|그녀는|편지를|썼어|써|쓸 거야
sing|I|a song|나는|노래를|불렀어|불러|부를 거야
draw|He|a dragon|그는|용을|그렸어|그려|그릴 거야`.split('\n').map(l=>{const a=l.split('|');return[a[0],a.slice(1)]}));
export const FAM=Object.fromEntries(PAST.flatMap(v=>[v.b,v.p,P3(v.b)].map(w=>[w,v.b])));
export const tense=(v,t)=>{const[s,r,ks,kr,...kv]=TEN[v.b],one=/^(She|He|My mom)$/.test(s),vb=[v.p,one?P3(v.b):v.b,'will '+v.b][t],who=s==='I'||s==='We'?'you':s==='My mom'?'your mom':s.toLowerCase(),kw=s==='I'||s==='We'?'':s==='My mom'?'엄마는 ':ks+' ';
  return{s:`${s} ${vb} ${r} ${TIME[t][1]}.`,k:`${ks} ${TIME[t][0]} ${kr} ${kv[t]}`,vb,gap:`${s} ___ ${r} ${TIME[t][1]}.`,kv:kv[t],one,
    q:t===2?`What will ${who} do tomorrow?`:t?`What ${one?'does':'do'} ${who} do every day?`:`What did ${who} do yesterday?`,qk:kw+['어제 뭐 했어?','매일 뭐 해?','내일 뭐 할 거야?'][t],
    r:t===0?v.b==='read'?'read → read (글자는 그대로, 소리만 레드)':`${v.b} → ${v.p} (${v.t==='r'?'끝에 -ed':'모양이 바뀌어요'})`:t===1?one?`${v.b} → ${vb} (${s==='My mom'?'mom':s}일 때)`:`${v.b} 그대로`:`will + ${v.b} (원래 모양)`,
    say:v.b==='read'&&!t?`${s} red ${r} yesterday.`:'',key:v.b+['','_n','_f'][t],forms:[v.p,one?P3(v.b):v.b,'will '+v.b]}};
export const tenseDue=(k,ts)=>{const M=get('gs_past'+k,{}),d0=day(),A=PAST.map((v,i)=>{const E=ts.map(t=>M[v.b+['','_n','_f'][t]]),h=E.filter(Boolean);return{v,i,g:!h.length?1:h.length<E.length||h.some(o=>o.d<=d0)?0:2,d:Math.min(...h.map(o=>o.d),9e9)}});return A.sort((a,b)=>a.g-b.g||(a.g===1?0:a.d-b.d)||a.i-b.i).map(a=>a.v)};
export const tenseKnown=(k,t)=>Object.entries(get('gs_past'+k,{})).filter(([b,o])=>o.s>=1&&(/_n$/.test(b)?1:/_f$/.test(b)?2:0)===t).length;
// 오늘 볼 차례가 된 것 먼저, 없으면 새 낱말
export const pastDue=k=>{const M=get('gs_past'+k,{}),t=day(),due=PAST.filter(v=>M[v.b]&&M[v.b].d<=t).sort((a,b)=>M[a.b].d-M[b.b].d),nw=PAST.filter(v=>!M[v.b]);return[...due,...nw,...PAST.filter(v=>M[v.b]&&M[v.b].d>t).sort((a,b)=>M[a.b].d-M[b.b].d)]};
export const pastDone=(k,b,good)=>{const M=get('gs_past'+k,{}),o=M[b]||{s:0,d:0},t=day();if(good&&o.d>t)return;const s=good?Math.min(5,o.s+1):0;M[b]={s,d:t+(good?GAP[s-1]:1)};put('gs_past'+k,M)};
export const pastKnown=k=>Object.values(get('gs_past'+k,{})).filter(o=>o.s>=1).length;
