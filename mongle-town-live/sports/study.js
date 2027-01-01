// 퀴즈 문제: 단계 1(유치원~7세) 2(1·2학년) 3(3·4학년) 4(5·6학년)
import {PAST,tense,mine} from './rhea.js';
const R=n=>Math.floor(Math.random()*n),B=(a,b)=>a+R(b-a+1),pick=a=>a[R(a.length)],mix=a=>{a=[...a];for(let i=a.length;i--;){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
export const LV=['','유치원','1·2학년','3·4학년','5·6학년','레아쌤 복습'];
// 유치원 영어는 알파벳부터: [글자, 한글로 읽은 이름, 낱말, 뜻, 그림]
export const ABC=`A 에이 apple 사과 🍎|B 비 ball 공 ⚽|C 씨 cat 고양이 🐱|D 디 dog 강아지 🐶|E 이 egg 달걀 🥚|F 에프 fish 물고기 🐟|G 지 grape 포도 🍇|H 에이치 hat 모자 🎩|I 아이 ice 얼음 🧊|J 제이 juice 주스 🧃|K 케이 key 열쇠 🔑|L 엘 lion 사자 🦁|M 엠 milk 우유 🥛|N 엔 nose 코 👃|O 오 orange 오렌지 🍊|P 피 pig 돼지 🐷|Q 큐 queen 여왕 👸|R 알 rabbit 토끼 🐰|S 에스 sun 해 🌞|T 티 tiger 호랑이 🐯|U 유 umbrella 우산 🌂|V 브이 violin 바이올린 🎻|W 더블유 watermelon 수박 🍉|X 엑스 box 상자 📦|Y 와이 yogurt 요거트 🍦|Z 지 zebra 얼룩말 🦓`.split('|').map(x=>x.split(' '));
// 아이마다 어디까지 배웠는지 이 휴대폰에만 기억
export const abcAt=k=>{try{return Math.min(26,+localStorage.getItem('gs_abc'+k)||0)}catch{return 0}},abcUp=(k,n)=>{try{if(n>abcAt(k))localStorage.setItem('gs_abc'+k,n)}catch{}};
// ── 퀘스트: 알파벳 1~9탄(유치원), 낱말 10~17탄(1·2학년). 한 탄의 것을 모두 세 걸음씩 하면 깸
const WD='동물|cat 고양이 🐱,dog 강아지 🐶,fish 물고기 🐟,bird 새 🐦/음식|egg 달걀 🥚,milk 우유 🥛,bread 빵 🍞,pizza 피자 🍕/색깔|red 빨강 🔴,blue 파랑 🔵,green 초록 🟢,yellow 노랑 🟡/숫자|one 하나 1,two 둘 2,three 셋 3,four 넷 4/가족|mom 엄마 👩,dad 아빠 👨,baby 아기 👶,grandma 할머니 👵/우리 몸|hand 손 ✋,foot 발 🦶,nose 코 👃,ear 귀 👂/밖에서|sun 해 🌞,star 별 ⭐,tree 나무 🌳,flower 꽃 🌸/탈것|car 자동차 🚗,bus 버스 🚌,bike 자전거 🚲,train 기차 🚂'.split('/').map(g=>{const[n,l]=g.split('|');return{n,w:l.split(',').map(x=>x.split(' '))}});
export const QUEST=[...Array.from({length:9},(_,i)=>{const L=ABC.slice(i*3,i*3+3).map(a=>a[0]);return{n:L.join(' '),k:L}}),...WD.map(g=>({n:g.n,k:g.w.map(w=>w[0]),w:g.w}))],ABQ=9;
const qGet=k=>{try{const o=JSON.parse(localStorage.getItem('gs_q'+k))||{};if(!o.m){o.m=JSON.parse(localStorage.getItem('gs_ab'+k)||'{}')}return o}catch{return{m:{}}}},qPut=(k,o)=>{try{localStorage.setItem('gs_q'+k,JSON.stringify(o))}catch{}};
const left=(o,i)=>QUEST[i].k.reduce((a,c)=>a+3-Math.min(3,o.m[c]||0),0);
// 지금 도전 중인 탄. 처음에는 유치원이면 1탄, 그 위는 10탄부터
export const quest=(k,l=1)=>{const o=qGet(k);let i=o.c??(l>1?ABQ:0);if(o.c==null){while(i<QUEST.length-1&&!left(o,i))i++}const t=QUEST[i].k.length*3;return{i,q:QUEST[i],done:t-left(o,i),total:t,clear:QUEST.map((_,j)=>!left(o,j)),all:QUEST.every((_,j)=>!left(o,j))}};
export const questTo=(k,i)=>{const o=qGet(k);o.c=i;qPut(k,o)};
// 맞히면 한 걸음, 틀리면 한 걸음 뒤로. 탄을 깨면 다음 탄으로 가고 깬 탄 번호를 돌려줌
export const abOk=(k,c,good,l=1)=>{const o=qGet(k),i=quest(k,l).i,was=left(o,i);o.m[c]=Math.max(0,Math.min(3,(o.m[c]||0)+(good?1:-1)));let won=-1;if(QUEST[i].k.includes(c)&&was&&!left(o,i)){won=i;let j=i+1;while(j<QUEST.length&&!left(o,j))j++;o.c=j<QUEST.length?j:Math.max(0,QUEST.findIndex((_,x)=>left(o,x)>0))}else o.c=i;qPut(k,o);return won};
const TWIN=['bdpq','il','mnuw','ce','vwy','ao','GC','MNW','OQ','EF','PRB'];   // 헷갈리게 생긴 글자는 한 문제에 같이 안 나옴
function abc(k,l){const o=qGet(k),Q=quest(k,l),need=Q.q.k.filter(c=>(o.m[c]||0)<3),old=QUEST.flatMap((q,j)=>Q.clear[j]&&(j<ABQ)===(Q.i<ABQ)?q.k:[]),c=need.length?(old.length&&R(6)===0?pick(old):pick(need)):pick(Q.q.k),st=Math.min(3,o.m[c]||0);
  const W=WD.flatMap(g=>g.w).find(w=>w[0]===c);if(W){const g=WD.find(g=>g.w.includes(W)),ot=mix(g.w.filter(w=>w!==W)).slice(0,2),f=st===1?w=>w[2]:w=>w[0],base={a:f(W),o:mix([W,...ot]).map(f),r:`${W[0]} = ${W[1]} ${W[2]}`,v:c+'.',v3:c+'.',c};return st===0?{...base,q:`똑같은 낱말은?  ${W[2]} ${c}`,k:'똑같은 낱말은?'}:st===1?{...base,q:`${c} 는 어느 것?`,k:'어느 것일까요?'}:{...base,q:`${W[2]} ${W[1]}, 영어로는?`,k:W[1]+', 영어로는?',v:''}}
  const A=ABC.map(a=>a[0]),a=ABC[A.indexOf(c)],lo=x=>x.toLowerCase(),mode=st>=2?2+R(2):st;
  const near=(x,y)=>TWIN.some(s=>s.includes(x)&&s.includes(y)||s.includes(lo(x))&&s.includes(lo(y))),snd=new Set(['GZ','ZG','BV','VB','MN','NM','PB','BP']),pool=mix(A.slice(0,Math.max(8,Math.min(26,A.indexOf(c)+5))).filter(x=>x!==c&&!near(x,c)&&!snd.has(x+c))),two=[];for(const x of pool)if(two.length<2&&!two.some(y=>near(x,y)))two.push(x);
  const f=mode===0?x=>x+' '+lo(x):mode===1||mode===3?lo:x=>x;
  return{q:mode===0?`똑같은 짝꿍은?  ${c} ${lo(c)}`:mode===1?`엄마 글자 ${c} 의 아기 글자는?`:mode===3?`"${a[1]}" 아기 글자는 어디 있을까?`:`"${a[1]}" 엄마 글자는 어디 있을까?`,k:['똑같은 짝꿍은?','아기 글자는?','엄마 글자를 찾아요','아기 글자를 찾아요'][mode],a:f(c),o:mix([c,...two]).map(f),r:`${c} ${lo(c)}  ${a[4]} ${a[2]}`,v:c+'.',v3:c+'. '+a[2]+'.',c}}
const W={1:[['cat','고양이'],['dog','강아지'],['sun','해'],['apple','사과'],['ball','공'],['car','자동차'],['fish','물고기'],['bird','새'],['milk','우유'],['egg','달걀'],['red','빨강'],['blue','파랑'],['one','하나'],['two','둘'],['mom','엄마'],['dad','아빠'],['star','별'],['tree','나무'],['book','책'],['hand','손']],
 2:[['water','물'],['school','학교'],['friend','친구'],['happy','행복한'],['green','초록'],['house','집'],['rabbit','토끼'],['banana','바나나'],['sister','여자 형제'],['brother','남자 형제'],['eat','먹다'],['run','달리다'],['sleep','자다'],['big','큰'],['small','작은'],['rain','비'],['snow','눈'],['bread','빵'],['chair','의자'],['window','창문'],['flower','꽃'],['monkey','원숭이'],['yellow','노랑'],['foot','발']],
 3:[['breakfast','아침 식사'],['kitchen','부엌'],['library','도서관'],['hospital','병원'],['weather','날씨'],['birthday','생일'],['teacher','선생님'],['strong','강한'],['hungry','배고픈'],['tired','피곤한'],['buy','사다'],['listen','듣다'],['write','쓰다'],['swim','수영하다'],['winter','겨울'],['summer','여름'],['mountain','산'],['river','강'],['airplane','비행기'],['morning','아침'],['Monday','월요일'],['Friday','금요일'],['fast','빠른'],['heavy','무거운']],
 4:[['important','중요한'],['difficult','어려운'],['dangerous','위험한'],['remember','기억하다'],['forget','잊다'],['believe','믿다'],['choose','고르다'],['environment','환경'],['museum','박물관'],['neighbor','이웃'],['favorite','가장 좋아하는'],['delicious','맛있는'],['expensive','비싼'],['cheap','값이 싼'],['borrow','빌리다'],['invite','초대하다'],['popular','인기 있는'],['healthy','건강한'],['vegetable','채소'],['vacation','방학'],['September','9월'],['Wednesday','수요일'],['exercise','운동'],['different','다른']]};
const K={1:[['빨갛고 둥근 과일은?','사과','사가'],['날아다니는 곤충은?','나비','나삐'],['깡충깡충 뛰는 동물은?','토끼','톳끼'],['친구들과 배우는 곳은?','학교','학꾜'],['하얀 음료수는?','우유','우이유'],['칙칙폭폭 달려요','기차','기챠'],['비 올 때 써요','우산','우싼'],['밤하늘에 떠요','별','뼐'],['꽥꽥 우는 새는?','오리','오릐'],['발에 신어요','신발','심발']],
 2:[['맞는 말은?','설거지','설겆이'],['맞는 말은?','김치찌개','김치찌게'],['맞는 말은?','베개','배게'],['맞는 말은?','떡볶이','떡볶기'],['맞는 말은?','깨끗이','깨끗히'],['맞는 말은?','할게요','할께요'],['맞는 말은?','며칠','몇일'],['맞는 말은?','육개장','육계장'],['맞는 말은?','눈곱','눈꼽'],['맞는 말은?','곰곰이','곰곰히']],
 3:[['맞는 말은?','오랜만에','오랫만에'],['맞는 말은?','왠지 좋아','웬지 좋아'],['맞는 말은?','웬일이야','왠일이야'],['맞는 말은?','금세 왔다','금새 왔다'],['맞는 말은?','어이없다','어의없다'],['맞는 말은?','역할','역활'],['맞는 말은?','일부러','일부로'],['맞는 말은?','희한하다','희안하다'],['가면 안 (  )','돼','되'],['맞는 말은?','구시렁거리다','궁시렁거리다']],
 4:[['감기가 다 (  )','나았다','낳았다'],['선생님이 수학을 (  )','가르친다','가리킨다'],['정답을 (  )','맞혔다','맞췄다'],['나 이제 (  )','어떡해','어떻게'],['학생으로(  ) 할 일','서','써'],['나의 간절한 (  )','바람','바램'],['뭘 먹(  ) 좋아','든지','던지'],['편지를 (  )','부치다','붙이다'],['맞는 말은?','통째로','통채로'],['맞는 말은?','어쨌든','어쨋든']]};
// 영어 문장 빈칸: [문장, 뜻, 정답, 오답, 오답]
const ES={2:[['I (  ) an apple.','나는 사과를 먹어','eat','run','sleep'],['I am (  ).','나는 행복해','happy','small','green'],['This is my (  ).','이건 내 책이야','book','fish','sun'],['I like (  ).','나는 개를 좋아해','dogs','cars','eggs'],['It is (  ).','그건 커','big','two','mom'],['I (  ) to school.','나는 학교에 가','go','eat','see'],['She is my (  ).','그녀는 내 친구야','friend','window','bread'],['I can (  ).','나는 달릴 수 있어','run','red','rain']],
 3:[['I (  ) books every day.','나는 매일 책을 읽어','read','drink','swim'],['It is (  ) today.','오늘은 추워','cold','fast','heavy'],['I am (  ) TV.','나는 TV를 보고 있어','watching','eating','buying'],['Can you (  ) me?','나를 도와줄래?','help','cook','sleep'],['We (  ) lunch at school.','우리는 학교에서 점심을 먹어','eat','write','wear'],['My bag is (  ).','내 가방은 무거워','heavy','hungry','morning'],['I (  ) up at seven.','나는 7시에 일어나','get','go','make'],['Where is the (  )?','도서관이 어디야?','library','breakfast','winter']],
 4:[['I (  ) to the park yesterday.','어제 공원에 갔어','went','go','going'],['She is (  ) than me.','그녀는 나보다 커','taller','tall','tallest'],['We will (  ) tomorrow.','우리는 내일 떠날 거야','leave','left','leaving'],['Do not (  ) your bag.','가방을 잊지 마','forget','believe','invite'],['He (  ) his homework.','그는 숙제를 끝냈어','finished','finish','finishing']]};
const near=(v,s,n=4,min=0)=>{const o=new Set([v]);let k=0;while(o.size<n&&k++<200){const d=pick(s)*(R(2)?1:-1),x=v+d;if(x>=min)o.add(x)}let z=v+1;while(o.size<n)o.add(z++);return[...o]};
const num=(q,v,s=[1,2,3,10],say)=>({q,a:String(v),o:mix(near(v,s)).map(String),r:say||q.replace('?',v)});
function math(l){const k=R(4);
  if(l===1){if(k<2){const a=B(1,5),b=B(1,5);return num(`${a} + ${b} = ?`,a+b,[1,2,3])}const a=B(3,10),b=B(1,a-1);return num(`${a} - ${b} = ?`,a-b,[1,2,3])}
  if(l===2){if(k===0){if(R(2)){const a=B(11,48),b=B(2,9);return num(`${a} + ${b} = ?`,a+b,[1,2,10])}const a=B(1,4),b=B(1,5),c=B(0,5),d=B(0,4);return num(`${a*10+c} + ${b*10+d} = ?`,a*10+c+b*10+d,[1,10,2])}if(k===1){const a=B(12,30),b=B(2,9);return num(`${a} - ${b} = ?`,a-b,[1,2,10])}if(k===2){const a=B(2,9),b=B(2,4);if(R(2)){const t=Array(b).fill(a).join('+');return{...num(`${t} = ${a} × ?`,b,[1,2]),r:`${t} = ${a} × ${b}`}}return num(`${a} × ${b} = ?`,a*b,[a,1,2])}const a=B(3,9),b=B(3,9),c=B(1,5);return num(`${a} + ${b} - ${c} = ?`,a+b-c,[1,2,3])}
  if(l===3){if(k===0){const a=B(6,9),b=B(3,9);return num(`${a} × ${b} = ?`,a*b,[a,b,1,2])}if(k===1){const b=B(3,9),c=B(3,9);return num(`${b*c} ÷ ${b} = ?`,c,[1,2,3])}if(k===2){const a=B(12,39),b=B(3,7);return num(`${a} × ${b} = ?`,a*b,[b,10,2])}const a=B(150,600),b=B(45,280);return num(`${a} + ${b} = ?`,a+b,[10,100,1,9])}
  if(k===0){const d=pick([3,4,5,8]),n=B(2,d-1),m=d*B(3,9);return num(`${m}의 ${n}/${d} = ?`,m/d*n,[m/d,2,1])}
  if(k===1){const p=pick([10,20,25,50]),m=pick([40,60,80,120,200]);return num(`${m}의 ${p}% = ?`,m*p/100,[2,5,10])}
  if(k===2){const a=B(3,9),b=B(3,9),c=B(2,5);return num(`${a} + ${b} × ${c} = ?`,a+b*c,[a,b,2],0)}
  const a=B(11,59),b=B(12,38),v=a+b,f=x=>(x/10).toFixed(1);const o=near(v,[1,2,10],4,1);return{q:`${f(a)} + ${f(b)} = ?`,a:f(v),o:mix(o).map(f),r:`${f(a)} + ${f(b)} = ${f(v)}`}}
// 화상영어 피드백 바탕: 헷갈린 표현끼리 짝지어 맞는 문장 고르기 [맞는 문장, 헷갈리는 문장, 뜻]
const REAQ=`She has a dog.|She have a dog.|그녀는 개가 있어
He has a bike.|He have a bike.|그는 자전거가 있어
I have a dog.|I has a dog.|나는 개가 있어
They have a ball.|They has a ball.|그들은 공이 있어
She plays Roblox.|She play Roblox.|그녀는 로블록스를 해
He likes shells.|He like shells.|그는 조개껍데기를 좋아해
They play Roblox.|They plays Roblox.|그들은 로블록스를 해
She drinks water.|She drink water.|그녀는 물을 마셔
I play Roblox on weekends.|I play Roblox in weekend.|나는 주말마다 로블록스를 해
I went to church yesterday.|I go to church yesterday.|나는 어제 교회에 갔어
I went to school.|I go school.|나는 학교에 갔어
She talked on the phone.|She talk on the phone.|그녀는 전화로 얘기했어
He practiced the piano yesterday.|He practices the piano yesterday.|그는 어제 피아노를 연습했어
They watched TV yesterday.|They watch TV yesterday.|그들은 어제 TV를 봤어
I did my homework yesterday.|I do my homework yesterday.|나는 어제 숙제를 했어
I rode a bike yesterday.|I ride a bike yesterday.|나는 어제 자전거를 탔어
I ate pizza yesterday.|I eat pizza yesterday.|나는 어제 피자를 먹었어
I bought squishies yesterday.|I buy squishies yesterday.|나는 어제 스퀴시를 샀어
I will go to school tomorrow.|I went to school tomorrow.|나는 내일 학교에 갈 거야
I will play the violin tomorrow.|I played the violin tomorrow.|나는 내일 바이올린을 연주할 거야
She was at the library.|She was at library.|그녀는 도서관에 있었어
She was at home.|She was at the home.|그녀는 집에 있었어
I wasn't happy.|I don't happy.|나는 기분이 안 좋았어
They're crayons.|It's crayons.|그것들은 크레파스야
They were in the living room.|They was in the living room.|그것들은 거실에 있었어
It was in the bedroom.|It were in the bedroom.|그건 침실에 있었어
I am happy.|I is happy.|나는 행복해
She is my friend.|She are my friend.|그녀는 내 친구야
I ate two apples.|I ate two apple.|나는 사과 두 개를 먹었어
They were at the movie theater.|They was at the movie theater.|그들은 영화관에 있었어
He ate breakfast yesterday.|He eat breakfast yesterday.|그는 어제 아침을 먹었어
She read a book.|She readed a book.|그녀는 책을 읽었어
She played tennis.|She played a tennis.|그녀는 테니스를 쳤어
My friend pushed me.|My friend pushing me.|친구가 나를 밀었어
We're in the same class.|We in the same class.|우리는 같은 반이야
These are my books.|These is my books.|이것들은 내 책이야
I'm drinking water.|I ate water.|나는 물을 마시고 있어
I'm so happy.|It's so happy.|나는 정말 행복해
My mom bought slime.|My mom buy slime.|엄마가 슬라임을 샀어
I went there when I was a baby.|I go there when I was a baby.|나는 아기 때 거기 갔어
She opens the door.|She open the door.|그녀는 문을 열어`.split('\n').map(x=>x.split('|'));
// 과거형 고르기: 불규칙은 goed 같은 함정과, 규칙은 원래 말과 비교
function past(){const v=pick(PAST.filter(v=>v.b!=='read')),bad=v.t==='i'?v.b.replace(/e$/,'')+'ed':v.b+(/(ch|sh)$/.test(v.b)?'es':'s');return{q:`어제 "${v.q}" 는?  ${v.b} → ?`,a:v.p,o:mix([v.p,v.b,bad]),r:v.b+' → '+v.p+(v.t==='r'?' (끝에 -ed)':' (모양이 바뀌어요)'),v3:v.b+'. '+v.p+'.'}}
function times(){const v=pick(PAST.filter(v=>v.b!=='read')),t=R(3),z=tense(v,t);return{q:z.gap+'  '+z.k,a:z.vb,o:mix([...new Set(z.forms)]),r:z.r,v3:z.s}}
function mail(){const L=mine().filter(p=>p.x&&p.x.split(' ').length>2&&p.x.length<46&&p.ok.length<46);if(!L.length)return rea();const p=pick(L);return{q:'선생님이 고쳐 준 문장은?'+(p.ko?' '+p.ko:''),a:p.ok,o:mix([p.ok,p.x]),r:p.ok}}
// 왜 그런지 쉬운 말 한 줄. 문법 용어는 안 씀
export function why(a,b){const has=w=>new RegExp('\\b'+w+'\\b','i'),A=x=>has(x).test(a),B=x=>has(x).test(b),v=PAST.find(v=>v.b!==v.p&&A(v.p)&&!B(v.p)&&(B(v.b)||B(v.b+'s')||B(v.b+'es')||B(v.b+'ing')||B(v.b.replace(/e$/,'')+'ed')));
  if(/readed/.test(b))return'read는 어제도 모양이 그대로 read (소리만 레드)';if(/\bwill\b/.test(a))return'내일 할 일은 will을 붙여요';if(/drinking water/.test(a))return'물은 drink, 지금 하는 중이면 끝에 ing';
  if(v)return v.b+'는 어제 말로 '+v.p+(v.t==='r'?' (끝에 -ed)':' (모양이 바뀌어요)');
  if(A('has')&&B('have'))return'한 사람(She, He)은 has';if(A('have')&&B('has'))return'I, You, They는 have';if(/on weekends/.test(a))return'"주말마다"는 on weekends 한 덩어리';
  if(/at the library/.test(a))return'도서관은 at the library 한 덩어리';if(/at home/.test(a))return'"집에"는 the 없이 at home';if(/two apples/.test(a))return'두 개부터는 끝에 s';if(/tennis/.test(a))return'운동 이름 앞에는 a를 안 붙여요';
  if(/They're/.test(a))return'여러 개면 They are';if(/^These/.test(a))return'여러 개(These)는 are와 짝꿍';if(/^We're/.test(a))return'우리는 We are, 줄여서 We\'re';if(/wasn't/.test(a))return'"기분이 안 좋았어"는 wasn\'t happy';if(/so happy/.test(a))return'내 기분은 I로 시작해요';
  if(A('were')&&B('was'))return'여럿(They)은 were';if(A('was')&&B('were'))return'하나(It, She)는 was';if(/^I am/.test(a))return'I의 짝꿍은 am';if(/^(She|He) is/.test(a))return'한 사람(She, He)의 짝꿍은 is';
  if(/^(She|He) \w+s\b/.test(a))return'한 사람(She, He)이면 움직이는 말 끝에 s';if(/^They /.test(a))return'여럿(They)이면 s를 안 붙여요';return''}
export const REAS=()=>REAQ.map(([a,b])=>[a,b,why(a,b)]);
function rea(){const[a,b,m]=pick(REAQ);return{q:'맞는 문장은? '+m,a,o:mix([a,b]),r:a,v2:1,why:why(a,b)}}
function eng(l,_,k){if(l===1)return abc(k,1);if(l===5)return[rea,rea,mail,past,times,times,()=>eng(2,0,k)][R(7)]();if(l===2&&R(3)===0){const c=pick([...'ABDEFGHIJKLMNQRTY']),low=c.toLowerCase(),o=new Set([low]);while(o.size<4)o.add(pick([...'abdefghijkmnpqrtuy']));return{q:`${c} 의 소문자는?`,a:low,o:mix([...o]),r:`${c} → ${low}`}}
  if(l>2&&R(5)<2){const w=pick(ES[l]);return{q:w[0]+'  '+w[1],a:w[2],o:mix(w.slice(2)),r:w[0].replace('(  )',w[2])}}const L=l===2?W[1]:W[l],w=pick(L),rev=l>1&&R(2),i=rev?0:1,o=new Set([w[i]]);while(o.size<4)o.add(pick(L)[i]);return{q:rev?`"${w[1]}" 영어로?`:`${w[0]} 의 뜻은?`,a:w[i],o:mix([...o]),r:`${w[0]} = ${w[1]}`}}
function kor(l){const[q,a,b]=pick(K[l]);return{q,a,o:mix([a,b]),r:q.includes('(')?q.replace('(  )',a):a}}
// 한자: [글자, 훈음]
const H={1:'一 한 일,二 두 이,三 석 삼,四 넉 사,五 다섯 오,六 여섯 육,七 일곱 칠,八 여덟 팔,九 아홉 구,十 열 십,山 메 산,水 물 수,火 불 화,木 나무 목,金 쇠 금,土 흙 토,日 날 일,月 달 월,人 사람 인,大 큰 대,小 작을 소',
 2:'父 아버지 부,母 어머니 모,兄 형 형,弟 아우 제,女 여자 녀,王 임금 왕,中 가운데 중,門 문 문,東 동녘 동,西 서녘 서,南 남녘 남,北 북녘 북,學 배울 학,校 학교 교,先 먼저 선,年 해 년,白 흰 백,外 바깥 외,國 나라 국,長 긴 장,山 메 산,水 물 수,火 불 화,木 나무 목,月 달 월,大 큰 대,小 작을 소,人 사람 인',
 3:'天 하늘 천,地 땅 지,江 강 강,海 바다 해,花 꽃 화,草 풀 초,林 수풀 림,春 봄 춘,夏 여름 하,秋 가을 추,冬 겨울 동,手 손 수,足 발 족,口 입 구,心 마음 심,力 힘 력,男 사내 남,食 밥 식,電 번개 전,話 말씀 화,家 집 가,上 윗 상,下 아래 하,左 왼 좌,右 오른 우',
 4:'書 글 서,親 친할 친,愛 사랑 애,光 빛 광,風 바람 풍,雪 눈 설,新 새 신,古 예 고,遠 멀 원,近 가까울 근,高 높을 고,弱 약할 약,美 아름다울 미,夜 밤 야,朝 아침 조,晝 낮 주,病 병 병,藥 약 약,路 길 로,友 벗 우,讀 읽을 독'};
for(const k in H)H[k]=H[k].split(',').map(x=>[x[0],x.slice(2)]);
function han(l){const L=H[l],w=pick(L),i=R(2),o=new Set([w[i]]);while(o.size<3)o.add(pick(L)[i]);return{q:i?`${w[0]} 의 뜻과 소리는?`:`"${w[1]}" 은 어떤 글자?`,a:w[i],o:mix([...o]),r:`${w[0]} = ${w[1]}`}}
// 과학·사회: [문제, 정답, 오답, 오답]
const SC={1:[['물을 얼리면?','얼음','불','모래'],['낮에 하늘에서 빛나요','해','달','구름'],['나비는 어떻게 움직여요?','날아요','헤엄쳐요','굴러요'],['물고기는 어디 살아요?','물속','나무 위','땅속'],['씨앗을 심으면?','싹이 나요','녹아요','날아가요'],['병아리가 자라면?','닭','오리','토끼'],['소리는 어디로 들어요?','귀','코','발'],['눈이 오는 계절은?','겨울','여름','봄']],
 2:[['올챙이가 자라면?','개구리','도마뱀','물고기'],['나비의 애벌레 다음은?','번데기','알','올챙이'],['얼음이 녹으면?','물','돌','기름'],['식물이 물을 빨아들이는 곳은?','뿌리','꽃','열매'],['자석에 붙는 것은?','쇠못','나무젓가락','종이컵'],['겨울잠을 자는 동물은?','곰','닭','소'],['거미의 다리는 몇 개?','8개','6개','4개'],['곤충의 다리는 몇 개?','6개','8개','10개'],['달에 가장 먼저 필요한 것은?','우주복','수영복','우산'],['그림자는 언제 생겨요?','빛을 막을 때','비가 올 때','잠잘 때']],
 3:[['자석의 같은 극끼리는?','밀어내요','붙어요','녹아요'],['배추흰나비의 한살이 순서는? 알 다음','애벌레','번데기','어른벌레'],['지구에서 더 넓은 것은?','바다','육지','사막'],['물이 끓으면 무엇이 돼요?','수증기','얼음','눈'],['고체는 어느 것?','돌','우유','공기'],['액체는 어느 것?','주스','책','공기'],['기체는 어느 것?','공기','물','얼음'],['달의 표면에 많은 구덩이는?','충돌 구덩이','호수','동굴'],['소리는 물체가 어떻게 할 때 나요?','떨릴 때','멈출 때','차가울 때'],['알을 낳는 동물은?','닭','개','고양이'],['화석으로 알 수 있는 것은?','옛날 생물','내일 날씨','시간'],['낙타 등의 혹에 든 것은?','지방','물','모래']],
 4:[['식물이 햇빛으로 양분을 만드는 일은?','광합성','호흡','증발'],['태양에서 가장 가까운 행성은?','수성','지구','목성'],['물이 끓는 온도는?','100도','50도','10도'],['우리 몸에 피를 보내는 곳은?','심장','폐','위'],['낮과 밤이 생기는 까닭은?','지구의 자전','지구의 공전','달의 공전'],['산성 용액은?','식초','비눗물','석회수'],['가장 큰 행성은?','목성','화성','지구'],['전기가 잘 통하는 것은?','구리','고무','유리']]};
const SO={1:[['불이 나면 전화는?','119','112','114'],['초록불일 때?','건너요','서요','누워요'],['아플 때 가는 곳은?','병원','은행','우체국'],['책을 빌리는 곳은?','도서관','시장','소방서'],['쓰레기는 어디에?','쓰레기통','길','꽃밭'],['경찰서 전화는?','112','119','100']],
 2:[['우리나라 국기는?','태극기','무궁화','애국가'],['우리나라 꽃은?','무궁화','장미','튤립'],['설날에 먹는 음식은?','떡국','송편','팥빙수'],['추석에 먹는 음식은?','송편','떡국','팥죽'],['편지를 보내는 곳은?','우체국','소방서','병원'],['돈을 맡기는 곳은?','은행','학교','경찰서'],['우리나라의 수도는?','서울','부산','제주'],['한글을 만든 임금은?','세종대왕','이순신','단군'],['불을 끄는 사람은?','소방관','요리사','우체부'],['엄마의 여동생은?','이모','고모','삼촌']],
 3:[['우리 동네를 위에서 본 그림은?','지도','달력','영수증'],['지도에서 위쪽은 보통?','북쪽','남쪽','서쪽'],['거북선을 만든 장군은?','이순신','세종대왕','강감찬'],['옛날 사람들의 난방은?','온돌','에어컨','선풍기'],['아빠의 누나는?','고모','이모','외숙모'],['바닷가 마을에서 많이 하는 일은?','고기잡이','스키','광산 일'],['우리나라에서 가장 큰 섬은?','제주도','독도','강화도'],['옛날의 통신 수단은?','봉수','휴대전화','텔레비전'],['시장이 일하는 곳은?','시청','시장통','도서관'],['해가 뜨는 쪽은?','동쪽','서쪽','북쪽'],['독도는 어느 나라 땅?','우리나라','미국','영국'],['다른 나라에 물건을 파는 것은?','수출','수입','저축']],
 4:[['나라의 법을 만드는 곳은?','국회','법원','청와대'],['고구려를 세운 사람은?','주몽','온조','박혁거세'],['조선을 세운 사람은?','이성계','왕건','주몽'],['삼일절은 며칠?','3월 1일','6월 6일','8월 15일'],['광복절은 며칠?','8월 15일','3월 1일','10월 9일'],['한글날은 며칠?','10월 9일','10월 3일','7월 17일'],['지구의 가장 큰 바다는?','태평양','대서양','인도양'],['에베레스트가 있는 대륙은?','아시아','유럽','아프리카']]};
const fact=T=>l=>{const w=pick(T[l]);return{q:w[0],a:w[1],o:mix(w.slice(1)),r:w[0].endsWith('?')?w[1]:w[0]+' → '+w[1]}};
export const SUB={math:'수학',eng:'영어',kor:'국어',han:'한자',sci:'과학',soc:'사회'};
// 이 사람이 배우는 과목 안에서만 문제를 냄
export function ask(l,sub,list=['math','math','eng','kor'],kid=0){if(sub==='abc'){const q=abc(kid,l);q.s='퀘스트';return q}const s=sub==='mix'||!list.includes(sub)?pick(list):sub,q={math,eng,kor,han,sci:fact(SC),soc:fact(SO)}[s](l===5&&s!=='eng'?2:l,0,kid);q.s=SUB[s];return q}
