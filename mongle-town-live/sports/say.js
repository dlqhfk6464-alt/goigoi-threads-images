// 배고픈 몬스터 영어: 문장을 말하면 단어 과자를 하나씩 먹음. 듣기 → 따라 말하기 → 빈칸 → 혼자 말하기로 같은 문장을 네 번
import {T,Lam,put,rbox,plain,tex,hero} from './world.js';
import {G,glow} from './park.js';
import {funmon,KIND} from './funmon.js';
import {ABC,abcAt,abcUp} from './study.js';
import {mine,myWords,pastDone,FAM,TIME,tense,tenseDue,tenseKnown} from './rhea.js';
import {PLACE,LANG,doneSet,tripDone,hearC} from './trip.js';
import * as P1 from './point.js';
import * as P2 from './daily.js';
const FM={...FAM,...P1.FAMP},FM2={...FAM,...P2.FAMP};
const lerp=T.MathUtils.lerp,cl=T.MathUtils.clamp,R=Math.random,PI=Math.PI,mix=a=>[...a].sort(()=>R()-.5);
export const SAY={1:ABC.map(a=>[a[0]+a[0].toLowerCase()+' '+a[2],a[4]+' '+a[3],a[0]+'. '+a[2]+'.']),
 2:[['Hello!','안녕!'],['Thank you!','고마워!'],['Good morning!','좋은 아침!'],['Bye bye!','잘 가!'],['I am happy.','나는 행복해'],['I like milk.','나는 우유가 좋아'],['It is a cat.','그건 고양이야'],['I love you.','사랑해'],['Yes, please.','네, 주세요'],['I am hungry.','나 배고파'],['My mom.','우리 엄마'],['A red apple.','빨간 사과'],['Good night!','잘 자!'],['I am sorry.','미안해']],
 3:[['What is this?','이게 뭐야?'],['It is a pencil.','그건 연필이야'],['Nice to meet you.','만나서 반가워'],['I like apples.','나는 사과를 좋아해'],['Do you like pizza?','너 피자 좋아해?'],['I can swim.','나는 수영할 수 있어'],['How old are you?','너 몇 살이야?'],['I have a dog.','나는 개가 있어'],['Open the door, please.','문 좀 열어 주세요'],['How many cows?','소가 몇 마리야?'],['It is very cold.','정말 추워'],['What time is it?','몇 시야?'],['Where is my bag?','내 가방 어디 있어?'],['This is my sister.','얘는 내 여동생이야']],
 4:[['What did you do yesterday?','너 어제 뭐 했어?'],['I went to the park.','나는 공원에 갔어'],['I get up at seven.','나는 7시에 일어나'],['She is taller than me.','그녀는 나보다 키가 커'],['What would you like?','무엇을 드시겠어요?'],['I want to be a singer.','나는 가수가 되고 싶어'],['Where is the library?','도서관이 어디예요?'],['How much is this?','이거 얼마예요?'],['Whose bag is this?','이거 누구 가방이야?'],['I have a headache.','나 머리가 아파'],['My favorite season is summer.','내가 제일 좋아하는 계절은 여름이야'],['I will visit my grandma.','나는 할머니를 뵈러 갈 거야']]};
// 알파벳은 순서대로. 지난번 마지막 글자를 한 번 복습하고 다음 글자로
const deck=(l,k)=>{if(l>4){const m=mine().filter(p=>(p.ok.split(' ').length>6)===(l===6)).map(p=>SAY[5].concat(SAY[6]).find(x=>x[0]===p.ok)||[p.ok,p.ko,'']);const o=mix(SAY[l].filter(x=>!m.includes(x)));m.reverse().forEach((x,i)=>o.splice(Math.max(0,o.length-i),0,x));return o}if(l!==1)return mix(SAY[l]);const n=abcAt(k);if(n>=26)return mix(SAY[1]);const s=Math.max(0,n-1);return SAY[1].slice(s,s+6).reverse()};
// 레아쌤 피드백 바탕 [대답, 뜻, , 질문, 질문 뜻]. 질문은 대답에 어울리게 새로 붙인 것이 섞여 있음
SAY[5]=`Yes, I like it.|응, 좋아해|Do you like it?|그거 좋아해?
I like shells.|나는 조개껍데기를 좋아해|What do you like?|넌 뭘 좋아해?
Now I like watching Team Nappa.|요즘은 팀 나파 보는 게 좋아|What do you like watching now?|요즘 뭐 보는 게 좋아?
It's very sweet.|정말 달콤해|How does it taste?|무슨 맛이야?
I play Roblox on weekends.|나는 주말마다 로블록스를 해|What do you do on weekends?|주말마다 뭐 해?
Yes, I like Fridays.|응, 나는 금요일이 좋아|Do you like Fridays?|금요일 좋아해?
He practiced the piano.|그는 피아노를 연습했어|What did he do yesterday?|그는 어제 뭐 했어?
She talked on the phone.|그녀는 전화로 얘기했어|What did she do yesterday?|그녀는 어제 뭐 했어?
They watched TV.|그들은 TV를 봤어|What did they do yesterday?|그들은 어제 뭐 했어?
I'm exhausted and sleepy.|나 너무 지치고 졸려|How do you feel?|기분이 어때?
I ate two boxes of Pepero.|빼빼로 두 상자 먹었어|How many boxes did you eat?|몇 상자 먹었어?
My friends gave me Pepero.|친구들이 빼빼로를 줬어|Who gave you Pepero?|누가 빼빼로를 줬어?
I went to church.|나는 교회에 갔어|Where did you go yesterday?|어제 어디 갔어?
I did my homework.|나는 숙제를 했어|What did you do yesterday?|어제 뭐 했어?
I watched TV.|나는 TV를 봤어|What did you do last night?|어젯밤에 뭐 했어?
I rode a bike.|나는 자전거를 탔어|What did you do at the park?|공원에서 뭐 했어?
I ate jajangmyeon.|나는 짜장면을 먹었어|What did you eat?|뭐 먹었어?
It was in the living room.|그건 거실에 있었어|Where was it?|그거 어디 있었어?
I'm feeling much better now.|이제 훨씬 나아졌어|How are you feeling?|몸은 좀 어때?
I went to school.|나는 학교에 갔어|Where did you go?|어디 갔었어?
I will go to Awana after this class.|이 수업 끝나고 어와나에 갈 거야|What will you do after this class?|수업 끝나고 뭐 할 거야?
She was at the library.|그녀는 도서관에 있었어|Where was she?|그녀는 어디 있었어?
She has a dog.|그녀는 개가 있어|Does she have a pet?|그녀는 반려동물이 있어?
She's looking for her skateboard.|그녀는 스케이트보드를 찾고 있어|What is she looking for?|그녀는 뭘 찾고 있어?
I'm so happy.|나는 정말 행복해|How do you feel?|기분이 어때?
I'm drinking water.|나는 물을 마시고 있어|What are you doing?|뭐 하고 있어?
My mom bought slime.|엄마가 슬라임을 샀어|What did your mom buy?|엄마가 뭘 샀어?
She played tennis.|그녀는 테니스를 쳤어|What did she do?|그녀는 뭐 했어?
She read a book.|그녀는 책을 읽었어|What did she do yesterday?|그녀는 어제 뭐 했어?|She red a book.
He talked on the phone.|그는 전화로 얘기했어|What did he do?|그는 뭐 했어?
He ate breakfast yesterday.|그는 어제 아침을 먹었어|What did he do yesterday?|그는 어제 뭐 했어?
They were at the movie theater.|그들은 영화관에 있었어|Where were they?|그들은 어디 있었어?
My friend pushed me.|친구가 나를 밀었어|What happened?|무슨 일이야?
I wasn't doing anything.|나는 아무것도 안 하고 있었어|What were you doing?|뭐 하고 있었어?
We're in the same class.|우리는 같은 반이야|How do you know her?|그 애를 어떻게 알아?
I like the black one.|나는 검은색이 좋아|Which one do you like?|어떤 게 좋아?
Yes, I'm practicing.|응, 연습하고 있어|Are you practicing?|연습하고 있어?
I couldn't hear it.|나 그거 못 들었어|Did you hear that?|그거 들었어?
I haven't eaten dinner.|나 아직 저녁 안 먹었어|Did you eat dinner?|저녁 먹었어?
I read a children's newspaper.|나는 어린이 신문을 읽었어|What did you read?|뭐 읽었어?|I red a children's newspaper.
I understand.|이해했어요|Do you understand?|이해했어?
We do a lot of things.|우리는 많은 걸 해|What do you do together?|같이 뭐 해?
She's already 15 years old.|그녀는 벌써 열다섯 살이야|How old is she?|그녀는 몇 살이야?
The chocolate is much sweeter.|초콜릿이 훨씬 더 달아|Which one is sweeter?|어떤 게 더 달아?
I would like to visit Australia.|나는 호주에 가 보고 싶어|Where would you like to visit?|어디 가 보고 싶어?
I'll go to Awana at 7:50 PM.|나는 저녁 7시 50분에 어와나에 갈 거야|What time will you go to Awana?|어와나에 몇 시에 가?
I went there when I was a baby.|나는 아기 때 거기 갔어|When did you go there?|거기 언제 갔어?
I caught this when I was young.|나 어릴 때 이거 잡았어|When did you catch this?|이거 언제 잡았어?
When I was young, I performed an English chant.|나는 어릴 때 영어 챈트 공연을 했어|What did you do when you were young?|어릴 때 뭐 했어?
I can eat different foods as much as I want.|여러 음식을 먹고 싶은 만큼 먹을 수 있어|Why do you like the buffet?|뷔페가 왜 좋아?
I'll have dance practice at church this week.|이번 주에 교회에서 춤 연습이 있어|What will you do this week?|이번 주에 뭐 할 거야?
These are my younger sister's books and mine.|이건 내 여동생 책이랑 내 책이야|Whose books are these?|이거 누구 책이야?
The game store is next to the pizza store.|게임 가게는 피자 가게 옆에 있어|Where is the game store?|게임 가게는 어디 있어?
I once visited the military base with my mom.|엄마랑 군부대에 가 본 적이 있어|Where did you visit with your mom?|엄마랑 어디 가 봤어?
My younger sister and I help change the batteries.|여동생이랑 나는 건전지 가는 걸 도와|How do you help at home?|집에서 뭘 도와?
She opens and closes the battery compartment.|그녀는 건전지 뚜껑을 열고 닫아|What does she do?|그녀는 뭐 해?
I ate dinner, but I didn't like the taste.|저녁을 먹었는데 맛이 없었어|How was your dinner?|저녁 어땠어?`.split('\n').map(x=>{const[a,m,q,k,v]=x.split('|');return[a,m,v||'',q,k]});
// 6단어까지는 평소에, 더 긴 문장은 잘할 때만
SAY[6]=SAY[5].filter(x=>x[0].split(' ').length>6);SAY[5]=SAY[5].filter(x=>x[0].split(' ').length<=6);
// 발음 단어: 피드백에 여러 번 나온 것부터
const WORDS=`watched|봤다,practiced|연습했다,talked|말했다,bought|샀다,newspaper|신문,humid|습한,tour guide|여행 안내원,tourists|관광객들,sandwiches|샌드위치,scones|스콘,skateboard|스케이트보드,snowflakes|눈송이,restaurant|식당,airport|공항,bucket|양동이,fishing rod|낚싯대,weatherman|기상 캐스터,pushed|밀었다,protects|보호한다,soldier|군인,sometimes|가끔,scooter|스쿠터,circus|서커스,activities|활동`.split(',').map(x=>x.split('|'));
const wordAt=(k,mv)=>{const W=[...new Map([...myWords().map(w=>[w,WORDS.find(x=>x[0]===w)||[w,'']]),...WORDS.map(w=>[w[0],w])]).values()];let i=0;try{i=+localStorage.getItem('gs_wd'+k)||0;if(mv)localStorage.setItem('gs_wd'+k,i+1)}catch{}const w=W[i%W.length];return/\(past/i.test(w[0])?[w[0].replace(/\s*\(.*\)/,''),w[1]||'읽었다 (레드)','red']:w};
// 과거형을 말해야 하는데 원래 말을 했으면 비슷하게 들려도 맞았다고 하지 않음
// 레아쌤 메시지에 이미 아는 문장이 있으면 뜻을 채워 줌
export const koOf=s=>[...SAY[5],...SAY[6]].find(x=>x[0]===s)?.[1]||'';
const SAME={past:['passed','pass'],to:['two','too'],for:['four'],fifteen:['15'],beside:['besides'],oh:['o','zero'],oclock:['clock'],two:['to','too'],four:['for'],one:['won'],off:['of'],bored:['board'],scared:['scarred'],flies:['flys'],ate:['eight','8'],read:['red'],rode:['road'],caught:['cot','court'],bought:['bot','boat'],saw:['so'],made:['maid'],wrote:['rote'],came:['game'],drew:['true']};
const pair=w=>w.length===2&&w[0]!==w[1]&&w[0].toLowerCase()===w[1];   // Aa 처럼 엄마·아기 글자 한 쌍
const NUM='zero one two three four five six seven eight nine ten'.split(' ');
const nz=w=>w.toLowerCase().replace(/[^a-z0-9]/g,'');
const dist=(a,b)=>{const d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const q=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]!==b[j-1]));p=q}}return d[b.length]};
// 들린 말에 목표 단어가 있는지. 발음이 조금 달라도 인정
// strict: watch와 watched, play와 plays를 구별함
export const hear=(words,heard,strict,F=FM)=>{const cut=s=>s.split(/[^a-z0-9']+/).map(nz).filter(Boolean),L=heard.toLowerCase().replace(/everyday/g,'every day').replace(/[’`]/g,"'").replace(/\b(10|\d)\b(?!:)/g,d=>NUM[d]).replace(/fifteen/g,'15'),H=[...cut(L),...cut(L.replace(/n't/g,' not').replace(/'(m|re|s|ll)\b/g,(_,x)=>({m:' am',re:' are',s:' is',ll:' will'})[x]))],u=new Set(),tail=(a,b)=>{const[x,y]=a.length<b.length?[a,b]:[b,a];return y.startsWith(x)&&/^(s|es|d|ed|ing)$/.test(y.slice(x.length))};const TW=new Set(words.map(nz)),ex=words.map(w=>{const t=pair(w)?nz(w[0]):nz(w),i=H.findIndex((h,i)=>!u.has(i)&&h===t);if(i>=0)u.add(i);return i>=0}),fut=strict&&H.includes('will')&&!words.some(w=>nz(w)==='will');return words.map((w,wi)=>{const t=pair(w)?nz(w[0]):nz(w);if(fut&&FAM[t])return false;if(ex[wi])return true;const sm=SAME[t]&&H.findIndex((h,i)=>!u.has(i)&&SAME[t].includes(h));if(sm>=0){u.add(sm);return true}const lim=t.length>5?2:t.length>2?1:0,i=H.findIndex((h,i)=>!u.has(i)&&dist(h,t)<=lim&&!(strict&&h!==t&&F[t]&&F[t]===F[h])&&!(strict&&h!==t&&F[t]&&TW.has(h))&&!(strict&&h!==t&&t.length>3&&(strict!=='w'||F[t])&&tail(h,t)));if(i>=0)u.add(i);return i>=0})};
function diner(st,e){const PS=e.id==='past',DY=e.id==='daily',TH=DY||e.id==='this',{PART,PNAME,pointQ,pointDone,pointN}=DY?P2:P1,pt0=DY?e.study.daily:e.study.point,RL=PS||TH?2:3,pm=pt0?.m|0,TR=e.id==='trip',lg=TR?e.study.trip?.l||'en':'en',pi=TR?e.study.trip?.p||0:0,PL=TR?PLACE[pi]:null,CJ=lg!=='en',LG=LANG[lg][1];const n=e.n,tall=!!e.tall,solo=n===1;st.hemi.intensity=1.35;st.hemi.color.set(0xfff4e4);st.hemi.groundColor.set(0xffd0a0);st.sun.intensity=2;st.background=new T.Color(0xffe9c4);
  // 몬스터 식당: 줄무늬 벽, 만국기, 체크 바닥
  const wt=tex(128,64,c=>{c.fillStyle=TR?PL.wall:PS?'#d9c8ff':DY?'#cdeef2':TH?'#ffd9e4':'#ffe9c4';c.fillRect(0,0,128,64);c.fillStyle=TR?'rgba(255,255,255,.28)':PS?'#cbb6fb':DY?'#b5e3ea':TH?'#ffcbdb':'#ffdfae';c.fillRect(0,0,64,64)},9,1),ft=tex(128,128,c=>{for(let i=0;i<4;i++){c.fillStyle=(i%2+(i>>1))%2?'#fff6e6':TR?'#'+new T.Color(PL.acc).lerp(new T.Color(0xffffff),.45).getHexString():PS?'#9a7be0':DY?'#5cc3cf':TH?'#ff8fb0':'#ff9f7a';c.fillRect(i%2*64,(i>>1)*64,64,64)}},9,7);const wall=put(st,new T.PlaneGeometry(40,34),Lam({map:wt}),[0,12,-6]);put(st,new T.PlaneGeometry(40,26),Lam({map:ft}),[0,0,4],null,[-PI/2,0,0]);put(st,'b',TR?PL.acc:PS?0x6a48c0:DY?0x1f8f9e:TH?0xe0487a:0xff7a5a,[0,.45,-5.9],[40,.9,.2]);
  // 장소 간판과 소품
  if(TR){PL.pr.forEach((x,i)=>{const q=plain(x,tall?1.5:1.7);q.position.set(tall?[-3.4,3.4,-3.3,3.3][i]:[-8,8,-5.3,5.4][i],tall?[4.6,4.9,2.4,2.6][i]:[4.6,4.9,2.6,2.7][i],-5.2);st.add(q)});const q=plain(PL.ic+' '+PL.n,tall?.95:.72,{fill:'#ffffff',bg:'#'+PL.acc.toString(16).padStart(6,'0'),w:800});q.position.set(tall?0:-5,tall?4.55:4.35,-5.1);st.add(q)}
  // 시간여행: 벽 색과 시계 간판이 어제·매일·내일로 바뀜
  const TS=PS?TIME.map((x,i)=>{const q=plain(x[2]+' '+x[0],tall?.62:.7,{fill:'#ffffff',bg:['#b8622a','#2f9a55','#2f7fe0'][i],w:800});q.position.set(tall?(i-1)*2.3:-6.6,tall?4.5:5-i*1.25,-5.1);st.add(q);q.visible=false;return q}):[],warp=i=>TS.forEach((q,k)=>{q.visible=true;q.scale.setScalar(k===i?1:.68);if(k===i)wall.material.color.set([0xffcf9a,0xd6ffd6,0xbfe2ff][i])});
  const fy=tall?10.4:8.9;for(let i=0;i<17;i++)put(st,'k',[0xff5a7a,0x5ab8ff,0xffc92e,0x5fd07a][i%4],[(i-8)*1.05,fy-Math.cos((i-8)*.2)*-.5,-5.4],[.38,.75,.1],[PI,0,0]);
  const MX=solo?(tall?1.55:1.9):0,HX=solo?[tall?-1.75:-2.6]:tall?[-2.35,2.35,-3.2,3.2]:[-4.1,4.1,-6,6],hs=e.who.map((w,i)=>{const h=hero(w,1);h.position.set(HX[i],0,i>1?-.6:1.3);h.hx=HX[i];h.hz=h.position.z;h.sp=0;h.th=0;st.add(h);
    const hat=new T.Group();hat.visible=!TR&&!PS&&!TH;put(hat,'c',0xffffff,[0,.1,0],[.52,.3,.52]);for(let k=0;k<5;k++)put(hat,'s',0xffffff,[Math.cos(k*1.26)*.3,.42,Math.sin(k*1.26)*.3],.34);hat.position.set(0,3.05,0);h.add(hat);return h});
  // 접시 위의 몬스터. 못 만난 몬스터부터 나옴
  put(st,'c',0xffffff,[MX,.12,.2],[1.7,.1,1.35]);put(st,'c',0xffc92e,[MX,.06,.2],[1.95,.08,1.55]);
  const got=(()=>{try{return JSON.parse(localStorage.getItem('gs_mon')||'[]')}catch{return[]}})(),fresh=[];let mon=null,Q=[],fat=1;const M=new T.Group();M.position.set(MX,2.05,.2);st.add(M);
  const next=()=>{if(mon)M.remove(mon);if(!Q.length)Q=[...mix(KIND.map((_,q)=>q).filter(q=>got.includes(q))),...mix(KIND.map((_,q)=>q).filter(q=>!got.includes(q)))];mon=funmon(M,Q.pop());mon.visible=true;fat=1};
  const S={score:0,cam:[0,3.9,11,0,tall?4.6:3.7,0,tall?.36:.56],bars:{song:0,name:''},done:false,win:true};S.selfie=c=>{c.position.set(0,2.8,9);c.lookAt(0,2.4,0)};S.hide=()=>true;
  const cleared=[],said=[],pts=Array(n).fill(0),AD=e.who.map(()=>({adj:0,good:0,pool:{}}));S.by=()=>pts.map(Math.round);const got3=Array(n).fill(0);S.star=()=>got3;let rv=null,asked=0;const dfs=TR||TH||PS?i=>e.study.df?.[i]??1:()=>1;let ph='new',pt=0,who=0,cur=null,box=null,lv=0,ate=0,miss=0,vo=null,lis=false,round=0,chew=0,words=[],help=false,no=0,sad=0,party=0,dead=false,bad=0,clean=true,nerr=0,lab=null,ltx='',rnd=0;
  // 소리 물결과 색종이
  const rings=[0,1,2].map(()=>{const m=put(st,new T.TorusGeometry(.4,.05,8,28),G(0xffffff,{transparent:true,opacity:0}),[0,-9,0]);return m}),cf=Array.from({length:30},(_,i)=>{const m=put(st,'b',G([0xff5a7a,0x5ab8ff,0xffd23e,0x5fd07a][i%4]),[0,-9,0],[.16,.1,.04]);m.l=0;m.v=[0,0,0];return m});
  const boom=(x,y)=>cf.forEach(m=>{m.l=1.5;m.position.set(x+(R()-.5)*1.6,y,1.6);m.v=[(R()-.5)*6,4+R()*4,R()*2]});
  // 어려워하면 한 단계 쉬운 말로, 계속 잘하면 한 단계 위로
  const take=()=>{const A=AD[who],b=e.study.lv[who]||1;A.n=(A.n||0)+1;if(TR){const D=doneSet(e.who[who],lg,pi),L=PL[lg].map((_,i)=>i),u=A.tp??=[];let i=L.find(i=>!D.includes(i)&&!u.includes(i));if(i==null)i=L.find(i=>!u.includes(i));if(i==null){A.tp=[];i=0}A.tp.push(i);A.ti=i;return PL[lg][i]}if(TH){if(!A.q?.length)A.q=pointQ(e.who[who],pm);const x=A.q.shift();pic(x.pic);return x}if(PS&&b>1){A.q??=[];if(!A.q.length){const m=e.study.tense|0,ts=m?[m-1]:[0,1,2],L=tenseDue(e.who[who],ts).filter(v=>!(A.pv??=[]).includes(v.b)),mk=(v,t,o)=>{const z=tense(v,t),x=[z.s,z.k,z.say,z.q,z.qk,'',z.r];return Object.assign(x,{pv:z.key,tn:t,vb:z.vb.split(' '),...o})};
      // 셋 다: 한 낱말로 매일 → 어제 → 내일, 마지막은 아무 시간이나 혼자 말하기
      if(m)for(const v of L.slice(0,2)){A.pv.push(v.b);A.q.push(mk(v,m-1))}else{const v=L[0];A.pv.push(v.b);A.q.push(...[1,0,2].map(t=>mk(v,t,{mx:2})),mk(v,R()*3|0,{lv0:3}))}}const x=A.q.shift();warp(x.tn);return x}
    if(b===5&&A.n===1&&!PS){const w=wordAt(e.who[who],1);return[w[0],w[1],w[2]||'']}const l=b===5?(A.adj<0?2:5+A.adj):cl(b+A.adj,1,b===1?1:4),P=A.pool[l]??=[];if(!P.length)A.pool[l]=deck(l,e.who[who]);return A.pool[l].pop()};
  // 이거 저거 그림: 가까운 것은 내 발 앞에 크게, 먼 것은 저 뒤에 작게
  let pg=null;const near=[];const pic=p=>{if(pg)st.remove(pg);near.length=0;pg=null;if(!p)return;pg=new T.Group();st.add(pg);const y=tall?4.35:2.15,x=tall?0:solo?-.35:-2.25,add=(s,z,X,Y,Z,o)=>{const q=plain(s,z,o);if(!tall&&Z<0){Z=-1;q.scale.setScalar(Math.min(1,2.5/q.w))}q.position.set(X,Y,Z);pg.add(q);return q};
    if(p.clk){const[h,m]=p.clk,q=new T.Mesh(new T.PlaneGeometry(1,1),G(0xffffff,{transparent:true,map:tex(256,256,c=>{const C=(r,f)=>{c.fillStyle=f;c.beginPath();c.arc(128,128,r,0,7);c.fill()},L=(a,l,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(128,128);c.lineTo(128+Math.sin(a)*l,128-Math.cos(a)*l);c.stroke()};C(126,'#2fae5e');C(110,'#ffffff');c.fillStyle='#12304a';c.font='700 27px "Noto Sans KR",sans-serif';c.textAlign='center';c.textBaseline='middle';for(let i=1;i<13;i++)c.fillText(i,128+Math.sin(i*PI/6)*89,130-Math.cos(i*PI/6)*89);L((h%12+m/60)*PI/6,46,13,'#2f5fd0');L(m*PI/30,70,8,'#e8384f');C(9,'#12304a')})}));q.position.set(hs[who].hx+(tall?.1:0),tall?.95:1.3,3);q.scale.setScalar(tall?1.65:1.7);pg.add(q);near.push(q);q.uy=tall?.95:1.3}if(p.row){add(p.row,tall?1.05:1,x,y,-4.9,{bg:'#ffffff',fill:'#12304a',w:700});return}
    const s=Array(p.n).fill(p.e).join('');if(p.far)add('저 멀리  '+s,tall?.8:.75,x,y,-4.9,{bg:'#3a6ab8',fill:'#ffffff',w:800});else{add('바로 내 앞!',tall?.62:.6,x,y,-4.9,{bg:'#2f9a55',fill:'#ffffff',w:800});for(let i=0;i<p.n;i++){const q=add(p.e,p.n>1?1.05:1.6,hs[who].hx+(i-(p.n-1)/2)*(tall?.85:1),.85,3+i*.05);near.push(q)}}};
  const YK=tall?7.9:5.95,card=(s,y,sz,o={})=>{const x=plain(s,sz,{fill:'#12304a',bg:'#ffffff',...o}),mw=tall?6.6:11;x.scale.setScalar(Math.min(1,mw/x.w));x.position.set(0,y,.2);return x};
  const show=()=>{if(box)st.remove(box);lab=null;box=new T.Group();st.add(box);const k=cur[0].split(' ');words=k.map(w=>({w,ok:0,u:0}));const W=words.map(o=>Math.max(pair(o.w)?1.7:1.1,o.w.length*(CJ&&!/^[\w-]+$/.test(o.w)?.62:.42)+.5)),mw=tall?6.8:11.4,sum=W.reduce((a,b)=>a+b+.18,0),rows=Math.max(1,Math.ceil(sum/(tall?TH?9:7.4:15.6))),lim=sum/rows+.6;let i=0,r=0;while(i<words.length){const st0=i;let w=0;while(i<words.length&&(i===st0||w+W[i]<=lim+(r===rows-1?99:0))){w+=W[i]+.18;i++}const L=words.slice(st0,i),ws=W.slice(st0,i),sc=Math.min(tall?1.25:1.1,mw/w);let x=-(w-.18)/2;
      L.forEach((o,j)=>{const g=new T.Group(),q=st0+j,hide=lv===2?cur.vb?cur.vb.includes(o.w.replace(/[.,!?]/g,'')):q%2===1||words.length===1:lv===3;put(g,rbox(ws[j],.95,.3,.2),Lam({color:hide?0x9ab4d0:[0xff9a6a,0xffd24a,0x8ade7a,0x6ac8ff,0xd8a0ff][q%5]}),[0,0,0]);const t=plain(hide?'?':pair(o.w)?o.w[0]+' '+o.w[1]:o.w,.62,{fill:'#1d1230',w:700});t.scale.setScalar(Math.min(1,(ws[j]-.2)/t.w));t.position.z=.25;g.add(t);g.position.set((x+ws[j]/2)*sc,YK-r*1.2,.2);g.scale.setScalar(sc);g.hm=g.position.clone();g.sc=sc;x+=ws[j]+.18;box.add(g);o.g=g;o.hid=hide;o.show=()=>{if(!o.hid)return;o.hid=false;g.remove(t);const v=plain(pair(o.w)?o.w[0]+' '+o.w[1]:o.w,.62,{fill:'#1d1230',w:700});v.scale.setScalar(Math.min(1,(ws[j]-.2)/v.w));v.position.z=.25;g.add(v);g.children[0].material.color.set(0xffe58a)}});r++}
    if(cur[3])box.add(card('Q. '+cur[3]+'\n'+cur[4],YK+1.32,.42,{bg:'#fff1a8',fill:'#4a2a00'}));S.ky=YK-r*1.2+(cur[6]&&lv<RL?-.12:.12);box.add(S.ko=card((cur[1]&&cur[6]&&(lv<RL||miss)?cur[1]+'\n'+cur[6]:cur[1])||(lv===3?'방금 따라 한 말이에요':'레아쌤이 알려 준 말'),S.ky,tall?.52:.46));if(lv===3&&!cur[1]&&!cur[3])words.slice(0,Math.ceil(words.length/2)).forEach(o=>o.show())};
  const heardCard=s=>{if(lab)box.remove(lab);lab=null;S.ko.visible=tall||!s;if(s)box.add(lab=card('들린 말: '+s,S.ky-(tall?(cur[6]&&lv<RL?1.6:1.1):0),.42,{bg:'#fff1a8',fill:'#5a3a00'}))};
  const NM=['잘 들어 보세요','큰 소리로 따라 말해요','가려진 단어도 말해요','이제 혼자서 말해 봐요'],mic=()=>!dead&&!!e.ear?.ready(),nm=()=>n>1?e.names[who]+' · ':'',talk=(s,r=.8)=>vo=e.voice(s,{lang:LG,rate:TR?Math.max(r,lg==='en'?.85:.9):r,nat:TR}),bar=s=>S.bars.name=nm()+s;
  const begin=()=>{const as=cur.ask;miss=0;help=false;no=0;show();ph=lv?'say':'listen';pt=0;vo=null;lis=false;S.q=0;S.re=lv===3&&cur[3]&&!asked?cur[5]||cur[3]:lv===1&&S.cold?cur[2]||cur[0]:null;S.cold=0;S.sg=null;S.co=S.rl=null;bar(as?n>1?'이번엔 내가 물어봐요! 듣고 따라 질문해요':'역할 바꾸기! 이번엔 내가 질문해요':asked&&lv===3?'친구 질문에 대답해요':cur.song&&lv<3?['노래로 한 번에 들어요','다 같이 순서대로 불러요','빈칸까지 이어서 불러요'][lv]:cur.song?'이제 혼자서 끝까지!':lv===3&&cur[3]?(TR?'이제 진짜 대화! 듣고 대답해요':PS&&TIME[cur.tn]?TIME[cur.tn][0]+' 이야기로 혼자 대답해요':TH?'그림을 보고 혼자 대답해요':'질문을 듣고 문장으로 대답해요'):NM[lv])};
  // 역할 바꾸기: 둘이면 짝꿍이 질문하고 내가 대답, 혼자면 내가 질문하고 몬스터가 대답
  const canAsk=()=>!!cur[3]&&!cur.ask&&!cur.song&&(TR||dfs(who)>0)&&(TR||TH||PS||(e.study.lv[who]||1)>2);
  const turnAsk=()=>{const b=cur,q=[b.q0||b[3],b[4],b.q0?b[3]:b[5],null,null,'',b.qr||''];rv={cur:b,who,lv};if(n>1)who=(who+1)%n;lv=dfs(who)>1?2:1;cur=Object.assign(q,{ask:1,mx:lv});S.cold=1;help=false;begin();if(lv===2)S.re=q[2]||q[0]};
  // 인식기가 자주 빼먹는 짧은 말. 나머지를 다 말했으면 맞은 것으로 봄
  const SMALL=new Set('a an the i is am it to of at me my'.split(' ')),NAME=new Set('roblox team nappa pepero jajangmyeon awana squishies'.split(' '));
  S.heard=(txt,fin,err)=>{if(ph!=='say'||!lis)return;if(txt){nerr=0;ltx=txt.split(' / ')[0].slice(0,28)}const d0=dfs(who)===0,yes=CJ?hearC(words.map(o=>o.w),txt):hear(words.map(o=>o.w),DY?P2.clean(txt):txt,!TR&&!d0&&!cur.ask&&(TH?'w':cur[3]||e.study.lv[who]>2),DY?FM2:FM),easy=o=>!(TH&&cur.vb?.includes(o.w.replace(/[.,!?]/g,'')))&&(SMALL.has(nz(o.w))||NAME.has(nz(o.w))||o.w.length===1||pair(o.w)||/\d|^PM/.test(o.w));let some=yes.filter(Boolean).length;
    // 혼자 말하기에서는 단어 하나씩이 아니라 한 번에 문장으로 말해야 함
    if(cur.song&&lv>1&&some>=words.length-2||(d0||cur.ask)&&some&&some>=words.length/2){all();if(fin)lis=false;return}
    if(lv<3||words.every((o,i)=>yes[i]||some&&easy(o)))yes.forEach((y,i)=>{if(y&&!words[i].ok){words[i].ok=words[i].h=1;words[i].d=.12*i}});
    if(!fin)return;lis=false;if([9,12,13].includes(err)||[1,2,4].includes(err)&&++nerr>1){dead=true;pt=0;return}
    const left=words.filter(o=>!o.ok);if(!left.length)return;
    if(left.length<words.length&&left.every(easy)){all();return}
    pt=0;if(!txt){no++;if(no<3){bar('안 들렸어요. 더 크게 말해 볼까요?');sad=.6;return}}
    miss++;clean=false;sad=1.2;e.snd('tok');heardCard(ltx);ltx='';
    if(miss<3&&lv>1){const hs=words.filter(o=>o.hid);hs.slice(0,miss===1?Math.min(2,Math.ceil(hs.length/3)):Math.ceil(hs.length/2)).forEach(o=>o.show());const up=[];for(const o of words){if(o.hid)break;up.push(o.w)}e.say(some?'좋아! 문장으로!':'힌트!');bar(up.length&&up.length<words.length?'"'+up.join(' ')+' …" 로 시작해요':'힌트를 보고 다시 말해 봐요');vo=null;coach(some?`좋아, ${voc()}! 이렇게 말해 보는 건 어때?`:`괜찮아, ${voc()}! 내가 먼저 천천히 해 볼게.`,miss>1?words.map(o=>o):null);S.re=cur[2]||cur[0]}
    else if(miss<3){const w=left.map(o=>o.w).join(CJ?'':' ');e.say('한 번 더!');coach(left.length<words.length?`거의 다 왔어, ${voc()}! 이 말만 천천히 따라 해 봐~`:miss===1?`괜찮아, ${voc()}! 천천히 따라 해 봐~`:`한 번만 더, ${voc()}! 나랑 같이 천천히~`,left);bar(miss===1&&left.length<words.length?'아까워요! "'+w.replace(/[.,!?]/g,'')+'" 만 다시':'다시 듣고 따라 해요');vo=null;S.re=cur[2]||cur[0]}
    else{help=true;words.forEach(o=>o.show?.());e.say('괜찮아, 다음에 또!');S.co=S.rl=S.re=null;bar('같이 들어 봐요');talk(cur[2]||cur[0]);all()}};
  const all=()=>words.forEach((o,i)=>{if(!o.ok){o.ok=1;o.d=.15*i}});
  // 틀리면 친구처럼: 이름을 부르며 달래고, 틀린 말만 한 단어씩 천천히, 그다음 문장 전체
  const voc=()=>{const x=e.names[who]||'친구',c=x.charCodeAt(x.length-1)-0xac00;return x+(c>=0&&c%28>0?'아':'야')},coach=(t,L)=>{S.co=t;S.rl=CJ?null:L};
  const fin=()=>{const A=AD[who];{if(TR&&!help&&tripDone(e.who[who],lg,pi,AD[who].ti)){S.clr=PL.n;S.wn=who;if(e.who.every(k=>doneSet(k,lg,pi).length>4))e.study.trip.p=(pi+1)%PLACE.length}if(TH&&mic()&&!help&&(lv===3||dfs(who)===0)&&(cur.done||[cur.pw]).map(w=>pointDone(e.who[who],w)).some(Boolean)){const p=PART.findIndex(p=>p.includes(cur.pw));cleared.push(e.names[who]+' '+PNAME[p]);if(pm===p&&e.who.every(k=>pointN(k,p)===PART[p].length))pt0.m=Math.min(PART.length,p+1)}if(cur.pv&&mic())pastDone(e.who[who],cur.pv,!help);if(help){A.adj=Math.max(-1,A.adj-1);A.good=0}else{said.push(TR&&CJ?cur[2]+' ('+cur[1]+')':cur[0]);got3[who]+=2;if(SAY[1].includes(cur.src))abcUp(e.who[who],SAY[1].indexOf(cur.src)+1);if(mic()&&clean&&++A.good>=2){A.good=0;A.adj=Math.min(1,A.adj+1)}}
        if(!help){if(!got.includes(mon.q)){got.push(mon.q);fresh.push(KIND[mon.q]);try{localStorage.setItem('gs_mon',JSON.stringify(got))}catch{}}e.eat('gulp');S.pr=1.05;S.fn=.3;PS&&TIME[cur.tn]&&cur.mx?e.say(TIME[cur.tn][0]+' 성공!'):e.say(S.clr?S.clr+' 별 따기 성공!':TR?'대화 성공!':'꺼억~ '+KIND[mon.q]+' 친구!');if(S.clr){cleared.push(e.names[who]+' '+S.clr);S.snap=S.clr+' 여행';S.clr=null}party=1.5;boom(MX,3)}
        round++;ph='bye';pt=0;if(box){st.remove(box);box=null;words=[]}if(TH)pic(null)}};
  S.stop=()=>e.ear?.stop();
  S.tick=(dt,t,cs)=>{const live=cs[0].live,talkN=ph==='say'&&(lis||!mic());sad=Math.max(0,sad-dt);party=Math.max(0,party-dt);
    hs.forEach((h,i)=>{const me=i===who;h.pose(cs[i],.6);h.th=Math.max(0,h.th-dt*2.6);h.position.y=0;let ry=0;
      if(party>0){h.position.y=Math.abs(Math.sin(t*9+i))*.55;for(const s of[0,1])h.arm(s,(s?1:-1)*(.7+Math.sin(t*9)*.4),2.7+Math.sin(t*9+s*3)*.3,.3,.5);ry=me?(1.5-Math.min(1.5,party))/1.5*PI*2:Math.sin(t*9)*.3}
      else if(me&&h.th>0){const q=h.th;for(const s of[0,1])h.arm(s,(s?1:-1)*.35+Math.sign(MX-h.hx)*(q<.5?.6:0),q>.5?3:1.9,q>.5?.2:1.3,.6);ry=Math.sign(MX-h.hx)*.7}
      else if(me&&talkN){for(const s of[0,1])h.arm(s,(s?1:-1)*.38,2.05,.95,.4);ry=Math.sign(MX-h.hx)*.55;h.position.y=Math.abs(Math.sin(t*5))*.07}
      else if(!me)h.position.y=Math.abs(Math.sin(t*3))*.05;h.rotation.y=party>0?ry:lerp(h.rotation.y%(PI*2),ry,.2);h.scale.setScalar(lerp(h.scale.x,(tall?.9:1)*(me?1.06:.86),.1))});
    const H=hs[who];rings.forEach((m,i)=>{const u=(t*1.1+i/3)%1;if(talkN&&live){m.position.set(lerp(H.position.x+Math.sign(MX-H.hx)*.7,MX-Math.sign(MX-H.hx)*.9,u),2.35,1.9);m.rotation.y=PI/2*.75;m.scale.setScalar(.5+u*1.1);m.material.opacity=(1-u)*.85}else m.material.opacity=0});
    for(const m of cf)if(m.l>0){m.l-=dt;m.v[1]-=9*dt;m.position.x+=m.v[0]*dt;m.position.y+=m.v[1]*dt;m.position.z+=m.v[2]*dt;m.rotation.x+=dt*7;m.rotation.z+=dt*5;if(m.l<=0)m.position.y=-9}
    chew=Math.max(0,chew-dt*3);if(mon){const z=.86,pp=party>0?Math.sin(t*18)*.06:0;mon.scale.set(lerp(mon.scale.x,z*fat+pp,.15),lerp(mon.scale.y,z*(1+(fat-1)*.3)-pp,.15),lerp(mon.scale.z,z*fat,.15));mon.position.y=party>0?Math.abs(Math.sin(t*9))*.5:Math.abs(Math.sin(t*3))*.06;mon.rotation.z=party>0?Math.sin(t*9)*.28:Math.sin(t*2)*.05;mon.rotation.y=sad>0?Math.sin(t*11)*.35*Math.min(1,sad):lerp(mon.rotation.y,solo?-.35:(H.hx<0?-.3:.3),.1);mon.jw.scale.y=chew>0?.06+Math.abs(Math.sin(t*16))*.26:ph==='say'?.24+Math.sin(t*4)*.05:.07;for(const q of[-1,1])mon['a'+q].position.y=(party>0?.5:.1)+Math.sin(t*(party>0?14:5)+q)*.14}
    near.forEach((q,i)=>q.position.y=(q.uy||.85)+Math.abs(Math.sin(t*4+i*.6))*(q.uy?.06:.25));
    if(!live)return;pt+=dt;
    if(ph==='new'){if(!mon)next();if(pt>.5){{const z=take();cur=Object.assign([...z],z,{src:z})}asked=0;rv=null;{const d=dfs(who);if(d===0){cur.mx=1;if(cur.lv0>1)cur.lv0=1}else if(d===2&&!cur.song){cur.lv0=Math.max(2,cur.lv0||0);if(cur.mx<3)cur.mx=3}}lv=cur.lv0||0;clean=true;S.cold=lv===1||lv===2;if(lv===3&&n>1&&canAsk())turnAsk();else{const c2=lv===2;begin();if(c2)S.re=cur[2]||cur[0]}TR||e.say(['배고파!','냠냠 줘','꼬르륵'][R()*3|0]);e.snd('woo')}}
    else if(ph==='listen'&&cur.song){const L=cur.song,g=S.sg??={k:-1,at:0};if(pt>.6&&(g.k<0||vo&&vo()&&pt-g.at>(L.length>6?.62:.7))){g.k++;if(g.k<L.length){g.at=pt;const T1=[0,2,4,2,3,5,4,7][g.k%8];e.snd('n'+T1);e.snd('step');vo=e.voice(L[g.k],{lang:LG,rate:.95,pitch:[.95,1.05,1.15,1.05,1.1,1.2,1.15,1.2][g.k%8]});const o=words[g.k];o.b=1}else{lv=1;begin()}}for(const o of words)if(o.g){o.b=Math.max(0,(o.b||0)-dt*1.4);o.lift=o.b}party=.3}
    else if(ph==='listen'){if(!vo&&pt>.8)talk(cur[3]&&!S.q?cur[5]||cur[3]:cur[2]||cur[0]);if(vo&&cur[3]&&!S.q){if(vo()||pt>6){S.q=1;vo=null;pt=.3}}else if(vo&&(vo()||pt>7)&&pt>2.2){lv=1;begin()}}
    else if(ph==='say'){if(S.co&&pt>.7){vo=e.voice(S.co,{pitch:1.12});S.co=null}else if(!S.co&&S.rl){if(!vo||vo()){const o=S.rl.shift();if(!o){S.rl=null;vo=null;pt=.4}else{o.b=1;e.snd('step');vo=e.voice(o.w.replace(/[.,!?]/g,''),{lang:LG,rate:.8,nat:TR})}}}else if(S.re&&pt>.7&&(!vo||vo())){talk(S.re,.8);S.re=null;pt=.7}for(const o of words)if(o.g&&!cur.song&&o.b){o.b=Math.max(0,o.b-dt*1.1);o.lift=o.b}const quiet=!S.co&&!S.rl&&!S.re&&(!vo||vo()),done=words.every(o=>o.ok);
      if(mic()){if(quiet&&!lis&&pt>(miss||no?1.3:.4)&&!done){lis=true;S.lt=t;ltx='';if(miss)heardCard('');e.ear.start(LG);bar(miss||no?'듣고 있어요! 다시 말해 보세요':'듣고 있어요! '+['','따라 말하세요','가려진 단어도 같이','혼자서 말해 보세요'][lv])}if(lis&&t-S.lt>(cur.song?16:7.5)){e.ear.stop();S.heard('',true)}}
      else if(pt>1.4&&!done){const c=cs[who],q=c.hand,d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y);if(d>.95)S.op=1;if(e.touch&&c.ev.length||d<.55&&S.op||pt>11){S.op=0;all()}bar(e.touch?'말한 다음 화면을 톡!':'말한 다음 손뼉 짝!')}
      // 단어가 내 캐릭터 손으로 → 몬스터 입으로
      let fl=0;words.forEach((o,i)=>{if(!o.ok)return;o.d-=dt;if(o.d>0){fl=1;return}if(o.u<1){const u0=o.u;o.u=Math.min(1,o.u+dt*1.7);fl=1;const hx=H.position.x+Math.sign(MX-H.hx)*.3,a=o.g.hm;if(o.u<.45){const z=o.u/.45,q=z*z*(3-2*z);o.g.position.set(lerp(a.x,hx,q),lerp(a.y,3.3,q),lerp(.2,2,q));o.g.scale.setScalar(o.g.sc*lerp(1,.62,q));H.th=1}else{const z=(o.u-.45)/.55;o.g.position.set(lerp(hx,MX,z),lerp(3.3,M.position.y+.1,z)+Math.sin(z*PI)*1.1,lerp(2,1.3,z));o.g.rotation.z=z*6;o.g.scale.setScalar(o.g.sc*lerp(.62,.22,z));if(u0<.45){H.th=.5;e.snd('jump')}}
        if(o.u>=1){o.g.visible=false;chew=1;ate++;fat=Math.min(1.6,fat+.03);S.score+=o.h||!mic()?10:4;pts[who]+=60/words.length*(o.h||!mic()?1:.4);e.eat(['crisp','fresh','glass'][i%3],i%5)}}});
      if(done&&!fl){e.ear?.stop();lis=false;if(!help){S.score+=20;pts[who]+=20;e.say(mic()?miss?'해냈다!':cur.ask?'질문 성공!':['','와~!','예~!','완벽해!'][lv]:'냠냠!');e.snd('win');e.fun?.('cheer',lv===3?.9:.5);party=1.1;if(lv===3)boom(MX,3)}ph='ok';pt=0}}
    else if(ph==='ok'&&pt>1.3){if(rv){const b=rv;rv=null;help=false;if(n>1){cur=b.cur;who=b.who;lv=3;asked=1;begin()}else{cur=b.cur;lv=3;ph='reply';pt=0;vo=null;show();words.forEach(o=>o.show());bar('몬스터가 대답해요');chew=1}}
      else if(lv<(cur.mx||3)&&!help){lv++;if(lv===3&&n>1&&canAsk())turnAsk();else begin()}
      else if(n===1&&!help&&lv===(cur.mx||3)&&(lv===3||TR)&&canAsk()&&!cur.did){cur.did=1;turnAsk()}
      else fin()}
    else if(ph==='reply'){chew=Math.max(chew,.6);if(!vo&&pt>.35)talk(cur[2]||cur[0],.9);else if(vo&&(vo()||pt>6)&&pt>1.6){lv=cur.mx||3;help=false;fin()}}
    else if(ph==='bye'&&pt<=(help?.6:2.5)){if(S.fn>0&&(S.fn-=dt)<=0){S.fk=(S.fk||0)+1;if(S.fk%2){const x=e.fun?.('butt');if(x)e.say(x);S.hop=1}else e.fun?.('cheer',.9)}if(S.pr>0&&(S.pr-=dt)<=0){const x=e.praise?.();if(x)e.say(x)}}
    else if(ph==='bye'){S.fn=S.pr=0;who=(who+1)%n;ph=round%n===0&&(t>48||round>=4)&&!AD.some(a=>a.q?.length)?'end':'new';pt=0;if(ph==='end'){S.snap='몬스터 식당';S.bars.name=lg==='en'?'See you next time! 다음에 또 만나!':'배부르다!';if(lg==='en')talk('See you next time!',.9);party=2}else if(!help)next()}
    else if(ph==='end'&&pt>2.4)S.done=true;
    words.forEach((o,i)=>{if(!o.ok&&o.g){o.g.position.y=o.g.hm.y+Math.sin(t*3+i)*.05+(o.lift?Math.sin(Math.min(1,o.lift)*PI)*.4:0);o.g.scale.setScalar(o.g.sc*(lis?1+Math.sin(t*8+i)*.03:1));o.g.rotation.z=sad>0&&miss?Math.sin(t*24)*.05:0}});S.bars.song=cl((round*4+lv)/(Math.max(n,2)*4),0,1);S.dbg=()=>({ph,pt,lv,cur,who,round,lis,miss,ate,help,adj:AD[who].adj,dead})};
  S.end=()=>({title:cleared.length?TH?'단계 클리어!':'여행지 클리어!':TR?PL.n+'에서 대화했어요':'몬스터가 배불러요',win:cleared.length>0,rows:[...(TR?e.who.map((k,i)=>[e.names[i]+' '+PL.n+' '+LANG[lg][0],'대화 '+doneSet(k,lg,pi).length+' / 5']):[]),['혼자 말한 말',said.length+'개'],...(TH?e.who.map((k,i)=>[e.names[i]+' 익힌 말',pm<PART.length?PNAME[pm]+' '+pointN(k,pm)+' / '+PART[pm].length:PART.reduce((a,_,p)=>a+pointN(k,p),0)+' / '+PART.flat().length]):[]),...(PS?e.who.map((k,i)=>e.study.lv[i]>1?[e.names[i]+' 익힌 말',TIME.map((x,t)=>x[0]+' '+tenseKnown(k,t)).join(' · ')]:null).filter(Boolean):[]),['모은 몬스터',got.length+' / '+KIND.length]],note:[fresh.length?'새 친구: '+fresh.join(', '):'',said.length?'오늘 말한 말: '+said.join(' / '):'',mic()?'':'이 휴대폰에서는 목소리를 못 알아들어서, 맞게 말했는지는 확인하지 못했어요'].filter(Boolean).join(' · ')});return S}
export const SAYING=[{id:'say',coop:1,dirs:1,study:1,only:'eng',mood:'none',name:'배고픈 몬스터 영어',desc:'말하면 단어를 냠냠',c:'#2f7fd0',unit:'점',max:150,
 how:['유치원은 알파벳 A부터, 1·2학년은 짧은 인사말부터 나와요. 이름을 누르면 단계가 바뀌어요','몬스터 말을 듣고 큰 소리로 따라 말하면, 내 캐릭터가 단어를 받아서 몬스터 입에 던져 줘요','틀려도 괜찮아요. 못 알아들은 단어만 다시 들려줘요. 몬스터를 배부르게 하면 친구로 모을 수 있어요'],touch:'소리 내어 따라 말하세요. 목소리를 못 듣는 휴대폰에서는 말한 다음 화면을 톡 누르세요',
 make:diner},
{id:'past',coop:1,dirs:1,study:1,only:'eng',mood:'none',name:'시간여행 몬스터',desc:'went · go · will go',c:'#8a4fd0',unit:'점',max:240,
 how:['같은 일을 매일, 어제, 내일로 바꿔 말해요. 학교에 가, 학교에 갔어, 학교에 갈 거야처럼요','가려진 곳은 시간 따라 바뀌는 말이에요. 마지막엔 몬스터 질문을 듣고 혼자 문장으로 대답해요','틀린 건 내일 다시, 맞힌 건 며칠 뒤에 다시 나와서 저절로 외워져요. 유치원은 알파벳이 나와요'],touch:'소리 내어 말하세요. 목소리를 못 듣는 휴대폰에서는 말한 다음 화면을 톡 누르세요',
 make:diner},
{id:'this',coop:1,dirs:1,study:1,only:'eng',mood:'none',name:'헷갈려 몬스터',desc:'both·either·neither, flies',c:'#d8437a',unit:'점',max:240,
 how:['내 앞에 있으면 this, 저 멀리 있으면 that. 그림을 보고 골라서 말해요','나, 너, 그녀에 따라 바뀌는 말과 s, es, ies, 기분 말하기도 골라서 할 수 있어요','단계의 말을 혼자서 다 말하면 다음 단계로 가요. 틀려도 괜찮아요'],touch:'소리 내어 말하세요. 목소리를 못 듣는 휴대폰에서는 말한 다음 화면을 톡 누르세요',
 make:diner},
{id:'daily',coop:1,dirs:1,study:1,only:'eng',mood:'none',name:'매일매일 몬스터',desc:'요일, 달, 시계, take off',c:'#1b8796',unit:'점',max:240,
 how:['요일, 열두 달, 몇 시인지, 소리 가족, 물건 다루는 말 중에 골라요','한 판에 새로운 말 두 개만 나와요. 듣고, 따라 하고, 채우고, 혼자 말해요','한 칸의 말을 혼자서 다 말하면 별을 따고 다음 칸으로 가요. 틀려도 괜찮아요'],touch:'소리 내어 말하세요. 목소리를 못 듣는 휴대폰에서는 말한 다음 화면을 톡 누르세요',
 make:diner},
{id:'trip',coop:1,dirs:1,study:1,only:'trip',mood:'none',name:'회화 여행',desc:'호텔, 식당에서 진짜 대화',c:'#1f8a8a',unit:'점',max:170,
 how:['장소와 언어를 고르면 몬스터 직원이 말을 걸어요. 뜻과 한글 발음이 같이 나와요','듣고, 따라 말하고, 가려진 말을 채우고, 마지막엔 질문만 듣고 대답해요','한 장소에서 다섯 가지 대화를 다 하면 별을 따요. 틀려도 괜찮아요'],touch:'소리 내어 대답하세요. 목소리를 못 듣는 휴대폰에서는 말한 다음 화면을 톡 누르세요',
 make:diner}];
