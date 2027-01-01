// 이거 저거: 가까운 것과 먼 것, 하나와 여러 개, 나머지
const O=[['apple','apples','사과','🍎'],['ball','balls','공','⚽'],['cat','cats','고양이','🐱'],['cookie','cookies','쿠키','🍪'],['car','cars','자동차','🚗'],['book','books','책','📘'],['flower','flowers','꽃','🌷'],['robot','robots','로봇','🤖'],['hat','hats','모자','🧢'],['donut','donuts','도넛','🍩']];
const C=[['red','blue','빨갛고','파래','🔴','🔵'],['red','green','빨갛고','초록색이야','🍎','🍏'],['black','white','까맣고','하얘','⚫','⚪'],['yellow','orange','노랗고','주황색이야','🟡','🟠']];
const E=[['cookie','쿠키','🍪'],['donut','도넛','🍩'],['banana','바나나','🍌'],['pancake','팬케이크','🥞'],['candy','사탕','🍬']];
const pick=a=>a[Math.random()*a.length|0];
// 기분: 낱말|뜻|그림
const FEEL=`tired|피곤해|😩
sleepy|졸려|😴
hungry|배고파|😋🍚
thirsty|목말라|🥵🥤
sad|슬퍼|😢
angry|화났어|😡
excited|신나|🤩
bored|심심해|🥱
scared|무서워|😱
sick|아파|🤒
surprised|놀랐어|😲
proud|뿌듯해|😎`.split('\n').map(l=>l.split('|'));
// 누가|원래 말|바뀐 말|나머지|뜻|그림|까닭
const VERB={s:`She|play|plays|soccer|그녀는 축구를 해|👧⚽|보통은 s
He|like|likes|pizza|그는 피자를 좋아해|👦🍕|보통은 s
She|run|runs|fast|그녀는 빨리 달려|👧💨|보통은 s
He|eat|eats|rice|그는 밥을 먹어|👦🍚|보통은 s`,es:`She|watch|watches|TV|그녀는 텔레비전을 봐|👧📺|ch로 끝나면 es
He|wash|washes|his hands|그는 손을 씻어|👦🧼|sh로 끝나면 es
She|go|goes|to school|그녀는 학교에 가|👧🏫|o로 끝나면 es
He|brush|brushes|his teeth|그는 이를 닦아|👦🦷|sh로 끝나면 es`,ies:`The bird|fly|flies|high|새는 높이 날아|🐦☁️|y를 i로 바꾸고 es
The baby|cry|cries|a lot|아기는 많이 울어|👶😭|y를 i로 바꾸고 es
He|carry|carries|a bag|그는 가방을 들고 다녀|👦🎒|y를 i로 바꾸고 es`,has:`She|have|has|a dog|그녀는 강아지가 있어|👧🐶|이것만 특별해요
He|have|has|a cat|그는 고양이가 있어|👦🐱|이것만 특별해요`};
for(const k in VERB)VERB[k]=VERB[k].split('\n').map(l=>l.split('|'));
export const PART=[['this','that'],['these','those'],['other','another','others'],['thisone','otherone','both','either','neither'],['all','otherones','none'],['am','are','is'],['s','es','ies','has'],FEEL.map(f=>f[0])];
export const PSUB=['this · that','these · those','another','both · either','all · none of them','am · are · is','goes · flies','tired · sleepy'];
export const PNAME=['이거 저거','이것들 저것들','나머지','둘 중에','여러 개 중에','나 너 그녀','s · es · ies','기분 말하기'];
export const FAMP={this:'#d',that:'#d',these:'#d',those:'#d',other:'#o',another:'#o',others:'#o',both:'#e',either:'#e',neither:'#e',all:'#e',one:'#n',ones:'#n',none:'#n',am:'#b',are:'#b',is:'#b',...Object.fromEntries(FEEL.map(f=>[f[0],'#f'])),...Object.fromEntries(Object.values(VERB).flat().flatMap(v=>[[v[1],v[1]],[v[2],v[1]]]))};
export const point=w=>{let s,k,q,qk,r,vb=[w],pic;
  const P2=pick([['🍎','🍏'],['🍌','🍓'],['🍩','🍪'],['⚽','🏀'],['🎈','🎁'],['🧸','🤖']]),[a,b]=P2,X=(s0,k0,q0,qk0,r0,v0,p0)=>{s=s0;k=k0;q=q0;qk=qk0;r=r0;vb=v0;pic={row:p0}},WH=['Which one do you want?','어느 거 갖고 싶어?'];
  if(PART[3].includes(w)||PART[4].includes(w)){({
    thisone:()=>X('I want this one.','나는 이거 갖고 싶어',...WH,'this one = 이거 하나',['this','one'],`👉${a}   ${b}`),
    otherone:()=>X('I want the other one.','나는 나머지 하나 갖고 싶어',...WH,'the other one = 둘 중 나머지',['other','one'],`${a}   👉${b}`),
    both:()=>X('I want both.','나는 둘 다 갖고 싶어',...WH,'both = 둘 다',['both'],`✅${a}  ✅${b}`),
    either:()=>X('Either one is fine.','둘 중 아무거나 좋아',...WH,'either one = 둘 중 아무거나 하나',['Either','one'],`${a} 👌 ${b}`),
    neither:()=>X('Neither one is mine.','둘 다 내 거 아니야','Which one is yours?','어느 게 네 거야?','neither one = 둘 다 아님',['Neither','one'],`❌${a}  ❌${b}`),
    all:()=>X('I want all of them.','나는 전부 다 갖고 싶어','How many do you want?','몇 개 갖고 싶어?','all of them = 전부 다',['all','of','them'],'✅'+a.repeat(4)),
    otherones:()=>X('Show me other ones.','다른 것들을 보여 줘','Do you like these?','이것들 마음에 들어?','other ones = 다른 것들',['other','ones'],`${a}${a} ➡️ ${b}${b}${b}`),
    none:()=>X('I like none of them.','마음에 드는 게 하나도 없어','Which ones do you like?','어떤 것들이 좋아?','none of them = 하나도 없음',['none','of','them'],'❌'+a.repeat(4))})[w]();
    return Object.assign([s,k,'',q,qk,'',r],{vb,pic,pw:w})}
  const f=FEEL.find(f=>f[0]===w);
  if(f){s=`I am ${w}.`;k='나는 '+f[1];q='How are you?';qk='오늘 기분 어때?';r=w+' = '+f[1];pic={row:f[2]}}
  else if(VERB[w]){const v=pick(VERB[w]),n=v[0].split(' ').length>1;s=`${v[0]} ${v[2]} ${v[3]}.`;k=v[4];q=`What does ${n?v[0].toLowerCase():v[0].toLowerCase()} do?`;qk=(v[4].split(' ')[0])+' 뭐 해?';if(w==='has'){q=`What does ${v[0].toLowerCase()} have?`;qk=v[4].split(' ')[0]+' 뭐가 있어?'}r=`${v[1]} → ${v[2]} (${v[6]})`;vb=[v[2]];pic={row:v[5]}}
  else if(PART[5].includes(w)){const g=pick(FEEL.slice(0,10));if(w==='am'){s=`I am ${g[0]}.`;k='나는 '+g[1];q='How are you?';qk='기분 어때?';r='I 일 때는 am';pic={row:'🙋 '+g[2]}}else if(w==='is'){const h=pick([['She','그녀는','👧'],['He','그는','👦']]);s=`${h[0]} is ${g[0]}.`;k=h[1]+' '+g[1];q=`How is ${h[0].toLowerCase()}?`;qk=h[1]+' 어때?';r='She, He 일 때는 is';pic={row:h[2]+' '+g[2]}}else if(Math.random()<.5){const c=pick([['funny','웃겨','🤣'],['cool','멋져','😎'],['kind','친절해','🥰']]);s=`You are ${c[0]}.`;k='너는 '+c[1];q='What am I like?';qk='나는 어떤 몬스터야?';r='You 일 때는 are';pic={row:'👉 '+c[2]}}else{s=`They are ${g[0]}.`;k='그들은 '+g[1];q='How are they?';qk='그들은 어때?';r='They 일 때도 are';pic={row:'👧👦 '+g[2]}}}
  else if(PART[2].includes(w)){if(w==='another'){const e=pick(E);s=`I want another ${e[0]}.`;k=`나는 ${e[1]} 하나 더 먹고 싶어`;q='Do you want more?';qk='더 먹을래?';r='another = 하나 더, 또 하나';pic={row:e[2]+' ➕ '+e[2]}}
    else{const c=pick(C),m=w==='others';s=`One is ${c[0]}. The ${w} ${m?'are':'is'} ${c[1]}.`;k=`하나는 ${c[2]}, ${m?'나머지는 다':'나머지 하나는'} ${c[3]}`;q='What color are they?';qk='무슨 색이야?';r=m?'the others = 나머지 전부':'the other = 둘 중 남은 하나';vb=['The',w];pic={row:c[4]+'  '+(m?c[5]+c[5]+c[5]:c[5])}}}
  else{const o=pick(O),m=w==='these'||w==='those',far=w==='that'||w==='those';s=`I like ${w} ${o[m?1:0]}.`;k=`나는 ${far?'저':'이'} ${o[2]}${m?'들이':/[가-힣]$/.test(o[2])&&(o[2].charCodeAt(o[2].length-1)-44032)%28?'이':'가'} 좋아`;q='What do you like?';qk='뭐가 좋아?';r={this:'this = 가까이 있는 하나',that:'that = 멀리 있는 하나',these:'these = 가까이 여러 개',those:'those = 멀리 여러 개'}[w];pic={e:o[3],n:m?3:1,far}}
  return Object.assign([s,k,'',q,qk,'',r],{vb,pic,pw:w})};
const get=k=>{try{return JSON.parse(localStorage.getItem('gs_this'+k))||[]}catch{return[]}};
export const pointDone=(k,w)=>{const A=get(k);if(A.includes(w))return false;A.push(w);try{localStorage.setItem('gs_this'+k,JSON.stringify(A))}catch{}const p=PART.find(p=>p.includes(w));return p.every(x=>A.includes(x))};
export const pointN=(k,p)=>PART[p].filter(w=>get(k).includes(w)).length;
const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
// 한 사람이 하는 네 문장
export const pointQ=(k,m)=>{const it=(w,o)=>Object.assign(point(w),o);if(m>=PART.length)return mix(PART.flat()).slice(0,4).map(w=>it(w,{lv0:2}));const P=PART[m],d=get(k),two=mix(P).sort((a,b)=>d.includes(a)-d.includes(b)).slice(0,2);if(m<2)two.sort((a,b)=>P.indexOf(a)-P.indexOf(b));return[...two.map(w=>it(w,{mx:2})),...mix(two).map(w=>it(w,{lv0:3}))]};
