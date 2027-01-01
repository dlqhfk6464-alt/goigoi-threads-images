// 매일 쓰는 말: 요일, 달, 시계, 소리 가족, 물건 다루는 말
const T=s=>s.split('\n').map(l=>l.split('|')),R=n=>Math.random()*n|0,pick=a=>a[R(a.length)];
const DAY=T(`Sunday|일|선데이
Monday|월|먼데이
Tuesday|화|튜즈데이
Wednesday|수|웬즈데이
Thursday|목|써즈데이
Friday|금|프라이데이
Saturday|토|새러데이`),MON=T(`January|1|재뉴어리|⛄
February|2|페브루어리|🧣
March|3|마치|🎒
April|4|에이프릴|🌸
May|5|메이|🎈
June|6|준|🍓
July|7|줄라이|🍉
August|8|오거스트|🏖️
September|9|셉템버|🍇
October|10|악토버|🎃
November|11|노벰버|🍁
December|12|디셈버|🎄`);
// 낱말|문장|문장 뜻|묻는 말|묻는 말 뜻|소리|그림
const FAMILY=T(`cat|I have a cat.|나는 고양이가 있어|What do you have?|너는 뭐가 있어?|c + at = cat (캣)|🐱
hat|I have a hat.|나는 모자가 있어|What do you have?|너는 뭐가 있어?|h + at = hat (햇)|🎩
bat|I see a bat.|박쥐가 보여|What do you see?|뭐가 보여?|b + at = bat (뱃)|🦇
rat|I see a rat.|쥐가 보여|What do you see?|뭐가 보여?|r + at = rat (랫)|🐀
park|I go to the park.|나는 공원에 가|Where do you go?|어디 가?|p + ark = park (파크)|🏞️
bark|My dogs bark.|우리 강아지들은 멍멍 짖어|What do your dogs do?|너희 강아지들은 뭐 해?|b + ark = bark (바크)|🐶💬
dark|It is dark.|어두워|How is it outside?|밖은 어때?|d + ark = dark (다크)|🌑
shark|I see a shark.|상어가 보여|What do you see?|뭐가 보여?|sh + ark = shark (샤크)|🦈
spark|I see a spark.|불꽃이 튀는 게 보여|What do you see?|뭐가 보여?|sp + ark = spark (스파크)|✨
remark|He made a remark.|그는 한마디 했어|What did he do?|그가 뭐 했어?|rem + ark = remark (리마크)|👦💬`);
// 끝이 y인 말이 여러 개일 때. 낱말|문장|뜻|묻는 말|뜻|까닭|그림
const MANY=T(`toys|I have two toys.|나는 장난감이 두 개 있어|What do you have?|너는 뭐가 있어?|toy → toys (y 앞이 o라서 s만)|🧸 ➡️ 🧸🧸
keys|I have two keys.|나는 열쇠가 두 개 있어|What do you have?|너는 뭐가 있어?|key → keys (y 앞이 e라서 s만)|🔑 ➡️ 🔑🔑
days|We have two days.|우리는 이틀이 있어|How long do we have?|우리 며칠 있어?|day → days (y 앞이 a라서 s만)|📅 ➡️ 📅📅
flies|I see two flies.|파리 두 마리가 보여|What do you see?|뭐가 보여?|fly → flies (y를 ies로)|🪰 ➡️ 🪰🪰
spies|I see two spies.|스파이 두 명이 보여|What do you see?|뭐가 보여?|spy → spies (y를 ies로)|🕵️ ➡️ 🕵️🕵️
babies|I see three babies.|아기 세 명이 보여|What do you see?|뭐가 보여?|baby → babies (y를 ies로)|👶 ➡️ 👶👶👶`);
// 언제: 열쇠|문장|뜻|묻는 말|뜻|풀이|그림|가려지는 말
const WHEN=T(`inmorning|I wake up in the morning.|나는 아침에 일어나|When do you wake up?|언제 일어나?|아침에 = in the morning|🌅 ⏰|in morning
inafternoon|I play in the afternoon.|나는 오후에 놀아|When do you play?|언제 놀아?|오후에 = in the afternoon|☀️ ⚽|in afternoon
inevening|I read in the evening.|나는 저녁에 책을 읽어|When do you read?|언제 책 읽어?|저녁에 = in the evening|🌇 📘|in evening
atnight|I sleep at night.|나는 밤에 자|When do you sleep?|언제 자?|밤만 특별해요: at night|🌙 😴|at night
attime|I eat at seven.|나는 일곱 시에 먹어|When do you eat?|언제 먹어?|딱 그 시각은 at|7:00 🍚|at
onday|I dance on Monday.|나는 월요일에 춤춰|When do you dance?|언제 춤춰?|요일은 on|월요일 💃|on
inmonth|I swim in July.|나는 7월에 수영해|When do you swim?|언제 수영해?|달은 in|7월 🏊|in
atnoon|I eat lunch at noon.|나는 정오에 점심을 먹어|When do you eat lunch?|언제 점심 먹어?|낮 12시에 = at noon|12:00 🍱|at noon`);
// 어려운 칸: 느낌은 to me, 도움은 for me
const TOFOR=T(`special|This ring is special to me.|이 반지는 나에게 특별해|What is special to you?|뭐가 너에게 특별해?|to me = 내 마음에 (느낌)|💍 ❤️|to
important|You are important to me.|너는 나에게 소중해|Am I important?|나 소중해?|to me = 내 마음에 (느낌)|👉 ❤️|to
good|Sleep is good for me.|잠은 나한테 좋아|What is good for you?|뭐가 너한테 좋아?|for me = 나한테 도움|😴 🛠️|for
useful|This map is useful for me.|이 지도는 나한테 쓸모 있어|What is useful for you?|뭐가 너한테 쓸모 있어?|for me = 나한테 도움|🗺️ 🛠️|for`);
// 열쇠|문장|뜻|풀이|그림|가려지는 말
const ACT=T(`takeoff|Take off your hat.|모자를 벗어|take off = 벗다, 떼다|🧢 ⤴️|Take off
puton|Put on your shoes.|신발을 신어|put on = 입다, 신다, 덮다|👟 ⤵️|Put on
takeout|Take out your book.|책을 꺼내|take out = 꺼내다|🎒 ➡️ 📘|Take out
putin|Put it in the box.|그걸 상자에 넣어|put in = 넣다|🧸 ➡️ 📦|Put in
turnon|Turn on the light.|불을 켜|turn on = 켜다|💡 ✅|Turn on
turnoff|Turn off the light.|불을 꺼|turn off = 끄다|💡 ❌|Turn off
pickup|Pick up the toy.|장난감을 집어|pick up = 집어 들다|🧸 ⬆️|Pick up
putdown|Put down the toy.|장난감을 내려놔|put down = 내려놓다|🧸 ⬇️|Put down
turnaround|Turn around, please.|뒤로 돌아 줘|turn around = 뒤로 돌다|🔄 🧍|Turn around
turnover|Turn over the card.|카드를 뒤집어|turn over = 뒤집다|🃏 🔃|Turn over
putaway|Put away your toys.|장난감을 치워|put away = 치우다, 정리하다|🧸 🧹|Put away
push|Push the door.|문을 밀어|push = 밀다 (푸쉬)|🤚 ➡️ 🚪|Push
pull|Pull the door.|문을 당겨|pull = 당기다 (풀)|🤚 ⬅️ 🚪|Pull
lift|Lift the box.|상자를 들어 올려|lift = 들어 올리다 (리프트)|📦 ⬆️|Lift
siton|Sit on the chair.|의자에 앉아|sit on = ~에 앉다|🪑 ⬇️|Sit on
standup|Stand up, please.|일어나 줘|stand up = 일어나다|🧍 ⬆️|Stand up
climbonto|Climb onto the rock.|바위에 올라가|climb onto = ~위로 올라가다|🧗 🪨|Climb onto
standon|Stand on the line.|선 위에 서|stand on = ~위에 서다|🧍 ➖|Stand on
getdown|Get down, please.|내려와 줘|get down = 내려오다|🪨 ⬇️|Get down
beside|Stand beside me.|내 옆에 서|beside = 바로 옆에|🧍🧍|beside
near|Place the bag near the door.|가방을 문 가까이에 놔|place = 놓다, near = 가까이|🎒 🚪|Place near`);
export const PART=[DAY.map(d=>d[0]),MON.map(d=>d[0]),['clock','min','oh','half','pm'],['pasthalf','pastquarter','pastmin','toquarter','tomin'],WHEN.map(d=>d[0]),FAMILY.slice(0,4).map(d=>d[0]),FAMILY.slice(4).map(d=>d[0]),MANY.map(d=>d[0]),ACT.slice(0,11).map(d=>d[0]),ACT.slice(11).map(d=>d[0]),TOFOR.map(d=>d[0])];
export const PNAME=['요일','열두 달','몇 시야?','past 와 to','언제?','at 소리 가족','ark 소리 가족','하나 둘 (y)','물건 다루기','몸 움직이기','어려운 칸'];
export const PSUB=['한 번에 노래로','노래로 익히기','one fifteen','half past','in · on · at','cat · hat · bat','park · dark · shark','toys · flies','take off · pick up','push · sit on','to me · for me'];
const ONE='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),TEN=['','','twenty','thirty','forty','fifty'],num=n=>n<20?ONE[n]:TEN[n/10|0]+(n%10?' '+ONE[n%10]:'');
const KH=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두'];
const g=(a,x)=>Object.fromEntries(a.map(w=>[w.toLowerCase(),x]));
export const FAMP={...g(PART[0],'#w'),...g(PART[1],'#m'),...g(FAMILY.map(f=>f[0]),'#s'),...g([...ONE,...TEN.slice(2),'oh','oclock'],'#t'),...g('on off in out up down over around away onto beside near at'.split(' '),'#p'),...g('take put turn pick push pull lift sit stand climb get place'.split(' '),'#v'),...g(['to','for','past'],'#q'),...g(['quarter','half'],'#t'),...g(['morning','afternoon','evening','night','noon'],'#n'),...Object.fromEntries(MANY.flatMap(m=>{const b=m[5].split(' ')[0];return[[b,b],[m[0],b]]}))};
// 휴대폰이 7:05, 18:30 처럼 숫자로 알아들은 것을 말로 바꿈
export const clean=s=>{const t=(h,m)=>' '+num(+h%24||12)+' '+(m==='00'?"o'clock":m[0]==='0'?'oh '+ONE[+m]:num(+m))+' ';return s.toLowerCase().replace(/\b(climb|climbed) on to\b/g,'climb onto').replace(/\bp\.? ?m\b\.?/g,' pm ').replace(/\ba\.? ?m\b\.?(?= |$)/g,m=>/\./.test(m)?' am ':m).replace(/\b(\d{1,2})[:.](\d\d)\b/g,(_,h,m)=>+m<60?t(h,m):_).replace(/\b(\d{1,2})([0-5]\d)\b/g,(_,h,m)=>+h&&+h<25?t(h,m):_).replace(/\b0(\d)\b/g,(_,d)=>' oh '+ONE[d]).replace(/\b(\d{1,2})\b/g,(_,d)=>+d<60?num(+d):_)};
const lastV={},vary=(k,A)=>{let i;do i=R(A.length);while(i===lastV[k]);lastV[k]=i;return A[i]};
// 노래: 한 번에 순서대로
const song=(L,u,o={})=>Object.assign([L.map(d=>d[0]).join(' '),L.map(d=>d[1]).join(u+' ')+u,'','','','',L.map(d=>d[2]).join(' ')],{song:L.map(d=>d[0]),done:L.map(d=>d[0]),pw:L[0][0]},o);
export const point=w=>{let a,vb=[w],o=(s,k,q,qk,r,row)=>Object.assign([s,k,'',q,qk,'',r],{vb,pic:{row},pw:w});
  if(a=DAY.find(d=>d[0]===w)){const d=a[1]+'요일',f=vary('d',[[`Today is ${w}.`,`오늘은 ${d}이야`,'What day is it?','무슨 요일이야?'],[`I swim on ${w}.`,`나는 ${d}에 수영해`,'When do you swim?','언제 수영해?'],[`See you on ${w}.`,`${d}에 만나`,'When can we meet?','언제 만날까?'],[`I love ${w}.`,`나는 ${d}이 제일 좋아`,'What day do you like?','무슨 요일이 좋아?'],[`My party is on ${w}.`,`내 파티는 ${d}이야`,'When is your party?','파티 언제야?'],[`Tomorrow is ${w}.`,`내일은 ${d}이야`,'What day is tomorrow?','내일 무슨 요일이야?']]);return o(...f,`${w} = ${d} (${a[2]})`,DAY.map(d=>d===a?'['+d[1]+']':d[1]).join(' '))}
  if(a=MON.find(d=>d[0]===w)){const d=a[1]+'월',f=vary('m',[[`It is ${w}.`,`지금은 ${d}이야`,'What month is it?','몇 월이야?'],[`My birthday is in ${w}.`,`내 생일은 ${d}이야`,'When is your birthday?','생일이 언제야?'],[`We go camping in ${w}.`,`우리는 ${d}에 캠핑 가`,'When do you go camping?','언제 캠핑 가?'],[`I was born in ${w}.`,`나는 ${d}에 태어났어`,'When were you born?','언제 태어났어?']]);return o(...f,`${w} = ${d} (${a[2]})`,`${a[3]} ${d}`)}
  if(a=FAMILY.find(d=>d[0]===w)||MANY.find(d=>d[0]===w))return o(a[1],a[2],a[3],a[4],a[5],a[6]);
  if(a=ACT.find(d=>d[0]===w)){vb=a[5].split(' ');return o(a[1],a[2],'What should I do?','나 뭐 할까?',a[3],a[4])}
  if(a=WHEN.find(d=>d[0]===w)||TOFOR.find(d=>d[0]===w)){vb=a[7].split(' ');return o(a[1],a[2],a[3],a[4],a[5],a[6])}
  if(PART[3].includes(w)){const h=1+R(12),nx=h%12+1,to=w.startsWith('to'),m=w==='pasthalf'?30:w.endsWith('quarter')?15:pick([5,10,20,25]),t=m===30?'half':m===15?'quarter':num(m),at=to?nx:h,mm=to?60-m:m,s=`It is ${t} ${to?'to':'past'} ${ONE[at]}.`;vb=[...t.split(' '),to?'to':'past'];
    const x=o(s,to?`${KH[nx]} 시 ${m}분 전이야`:`${KH[h]} 시 ${m===30?'반':m+'분'}이야`,'What time is it?','몇 시야?',(to?`to = 남았어요: ${nx}시까지 ${m}분`:`past = 지났어요: ${h}시에서 ${m}분`)+(m===15?' (quarter = 15분)':m===30?' (half = 반)':''),`${h}:${String(mm).padStart(2,'0')}`);x.pic.clk=[h,mm];return x}
  let h=1+R(12),m=w==='clock'?0:w==='min'?pick([10,15,20,25,35,40,45,50,55]):w==='oh'?1+R(9):w==='half'?30:pick([10,15,20,30,45]);if(w==='pm')h=1+R(10);
  const mw=m===0?"o'clock":m<10?'oh '+ONE[m]:num(m),d=':'+String(m).padStart(2,'0');vb=[...ONE[h].split(' '),...mw.split(' ')];
  const x=o(`It is ${ONE[h]} ${mw}${w==='pm'?' p.m.':'.'}`,`${w==='pm'?'오후 ':''}${KH[h]} 시${m?' '+m+'분':''}이야`.replace('시이야','시야'),'What time is it?','몇 시야?',{clock:"딱 맞는 시간은 o'clock",min:'시 숫자, 분 숫자 그대로 읽기',oh:`0은 oh (오), ${d.slice(1)} = ${mw}`,half:'30분은 thirty (써티)',pm:`${h+12}시에서 12를 빼면 ${h}시, 오후는 p.m.`}[w],w==='pm'?`🌙 ${h+12}${d} ➡️ ${h}${d}`:`${h}${d}`);x.pic.clk=[h,m];return x};
const get=k=>{try{return JSON.parse(localStorage.getItem('gs_daily'+k))||[]}catch{return[]}};
export const pointDone=(k,w)=>{const A=get(k);if(A.includes(w))return false;A.push(w);try{localStorage.setItem('gs_daily'+k,JSON.stringify(A))}catch{}return PART.find(p=>p.includes(w)).every(x=>A.includes(x))};
export const pointN=(k,p)=>PART[p].filter(w=>get(k).includes(w)).length;
const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
export const pointQ=(k,m)=>{const it=(w,o)=>Object.assign(point(w),o);if(m>=PART.length)return mix(PART.flat()).slice(0,4).map(w=>it(w,{lv0:2}));const d=get(k);if(m<2){const S=m?[MON.slice(0,6),MON.slice(6)]:[DAY],L=S.find(L=>L.some(x=>!d.includes(x[0]))),A=L||pick(S),w=mix(A.map(x=>x[0]));return[song(A,m?'월':'',L?{}:{lv0:2}),it(w[0],{lv0:1,mx:2}),it(w[1],{lv0:3})]}const n=PART[m].filter(w=>!d.includes(w)),two=[...n,...mix(PART[m].filter(w=>d.includes(w)))].slice(0,2);return[...two.map(w=>it(w,{mx:2})),...mix(two).map(w=>it(w,{lv0:3}))]};
