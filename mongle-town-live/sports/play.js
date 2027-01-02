// 놀러 가는 곳: 맛집 + 층간소음 0% 웃긴 운동 둘(웃긴 포즈 따라 하기·학다리 버티기). 실패 없이 약 30초. 멀리 있는 친구도 옆에 같이 나옴
import {T,Lam,put,rbox,tex,text3,hero,FACE} from './world.js';
import {limbs,shape,read} from './funny.js';
import {G,glow,sky} from './park.js';
import {FOOD} from './eat.js';
import {funmon,deal} from './funmon.js';
import {here} from './net.js';
import {arms,newA} from './arms.js';
const cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI,mix=a=>[...a].sort(()=>R()-.5);
const food=n=>{const g=new T.Group();FOOD.find(f=>f.n===n).m(g);return g},snd=n=>FOOD.find(f=>f.n===n)?.s||'soft';
const cyl=(g,c,p,s,r)=>put(g,'c',c,p,s,r),ball=(g,c,p,s)=>put(g,'s',c,p,s);

function base(st,e,o){st.hemi.intensity=1.25;st.hemi.color.set(o.sky||0xfff0dc);st.hemi.groundColor.set(o.gr||0xffb27a);st.sun.intensity=1.8;st.background=new T.Color(o.bg||0xffd9a8);const wt=tex(256,256,c=>{c.fillStyle=o.w1;c.fillRect(0,0,256,256);c.fillStyle=o.w2;for(let i=0;i<4;i++)c.fillRect(i*64,0,32,256)},6,1);put(st,new T.PlaneGeometry(34,14),Lam({map:wt}),[0,6,-6]);put(st,new T.PlaneGeometry(34,18),o.fl||0xd9a066,[0,0,1],null,[-PI/2,0,0]);
  const dir=o.dir||1,hs=e.who.map((w,i)=>{const h=hero(w,dir);st.add(h);h.cl=0;h.op=0;h.mu=0;return h}),fr=new Map();
  const S={score:0,cam:o.cam?[...o.cam]:[0,3.7,10,0,2.7,0,.5],bars:{song:0,name:''},done:false,win:true,act:0};S.selfie=o.selfie||((c,a)=>{c.position.set(0,2.6,8.6);c.lookAt(0,2,1)});S.hide=()=>true;
  // 신호: 이 사람이 지금 하는 동작
  const sig=(c,h,t)=>{const tap=e.touch&&c.ev.length>0,q=c.hand,d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y),clap=tap||d<.55&&h.op;if(d>.95)h.op=1;if(clap)h.op=0;const mouth=tap?.9:!e.touch&&q.some(p=>p.y<.05&&p.y>-1.25&&Math.abs(p.x)<.95)?1:0;const A=h.A??=newA(),ev=arms(c,A,t,e.touch),side=e.touch?ev.includes(0)?-1:ev.includes(3)?1:ev.includes(2)?2:0:A.on[0]&&!A.on[3]?-1:A.on[3]&&!A.on[0]?1:A.on[2]?2:0;
    const uu=c.upHeld||A.on[2]&&c.hand[0].y<-.35&&c.hand[1].y<-.35,up1=tap||uu&&!h.uu;h.uu=uu;return{ev,up1,swat:tap||ev.length>0||c.ev.some(x=>x==='pump'||x==='swing'||x[0]==='p'),clap,hop:tap||c.ev.some(x=>x==='hop'||x==='jump'),shake:tap?9:Math.min(6,c.move||0),mouth,up:tap||c.upHeld,side,step:tap||c.ev.some(x=>/^(leg|bob|hop)/.test(x))}};
  let k=-1,p=0,pt=0,gap=.4,cnt=0,hk=0,hold=0,pick=null,last=-9,ra=new Map();const steps=o.steps;S.st=()=>({k,p});
  const go=()=>{k++;p=0;pt=0;cnt=0;hk=0;hold=0;if(k>=steps.length){S.bars.name='';return}const s=steps[k];S.bars.name=s.t;e.say(s.say);e.snd('good');s.in?.();if(s.do==='rush'){S.score0=S.score;s.rx.start()}if(s.do==='pick'){pick=new T.Group();st.add(pick);s.ops.forEach((op,i)=>{const g=new T.Group();g.position.set((i-1)*4.1,i===1?5.4:4.1,1);g.add(g.f=op.m());g.f.scale.setScalar(.95);const l=text3(op.n,.62,{fill:['#ffffff','#fff2c8'],side:'#a84a00',edge:'#3a1a10',rim:1,depth:.1,layers:4});l.position.set(0,-1.25,.4);l.scale.setScalar(Math.min(1,3.4/l.w));g.add(l);put(g,'c',0xffffff,[0,-.85,0],[.9,.06,.9]);pick.add(g)})}};
  S.tick=(dt,t,cs)=>{const live=cs[0].live,rm=here(e.id),seen=new Set();
    // 같은 곳에 있는 먼 친구
    let ract=0;for(const a of rm){seen.add(a.k);let h=fr.get(a.k);if(!h){h=hero(a.k,dir);h.fk=FACE[a.k];st.add(h);fr.set(a.k,h);if(live)e.say(a.p.n+' 왔다!')}h.a=a;const w=ra.get(a.p)??a.p.s.act;if(a.p.s.act>w)ract+=Math.min(6,a.p.s.act-w);ra.set(a.p,a.p.s.act)}for(const[q,h]of fr)if(!seen.has(q)){st.remove(h);fr.delete(q)}
    const all=[...hs,...fr.values()],N=all.length,sp=N>3?2.35:N>2?2.7:3.3;all.forEach((h,i)=>{const x=(i-(N-1)/2)*sp+(o.hx||0);h.position.x=h.px==null?x:lerp(h.position.x,x,.12);h.px=1;h.position.z=o.hz??1.6;h.position.y=o.hy||0});
    for(const h of fr.values()){const a=h.a;h.pose({hand:[{x:a.h[0],y:a.h[1]},{x:a.h[2],y:a.h[3]}],duck:a.d,leg:-1},.6)}
    const s=steps[k],sg=cs.map((c,i)=>{hs[i].pose({...c,yaw:0},.6);return sig(c,hs[i],t)});if(!live){o.tick?.(dt,t,all,s,p);return}
    if(gap>0){gap-=dt;if(gap<=0){if(k>=0)steps[k].out?.();if(pick){st.remove(pick);pick=null}go();if(k>=steps.length)S.end0=t}}
    else if(s){pt+=dt;const n=hs.length;let d=dt/(s.sec*1.7);const nn=s.n*(s.do==='mouth'?1:1.5);
      if(s.do==='shake')sg.forEach(q=>{const v=q.shake;d+=v*dt/(s.sec*5)/n;S.act+=v>2.5?dt*3:0;S.score+=v*dt*2/n});
      else if(s.do==='rush'){d=0;s.rx.tick(dt,t,sg.map(q=>q.ev));p=Math.min(1,pt/s.sec);S.score=S.score0+s.rx.ok.reduce((a,b)=>a+b,0)*10;if(p>=1)s.rx.stop()}
      else if(s.do==='pick'){if(pt>.35){let c=0;for(const q of sg)if(q.side)c=q.side;const i=c===-1?0:c===1?2:c===2?1:-1;if(e.touch&&i>=0){choose(i)}else if(i>=0&&i===hk-1)hold+=dt;else{hold=0;hk=i+1}if(hold>.22)choose(i);if(pt>2.6)choose(R()*3|0)}d=0}
      else sg.forEach((q,i)=>{const h=hs[i];if(s.do==='mouth'){const m1=q.mouth&&!h.m0;h.m0=q.mouth;h.mu=q.mouth?h.mu+dt*(e.touch?9:1):0;if((m1||h.mu>.42)&&t-h.cl>.16){h.cl=t;h.mu=0;d+=1/(nn*n);hit(s,i,t)}}else if((s.do==='flip'?q.up1:q[s.do])&&t-h.cl>(s.do==='swat'?.13:.2)){h.cl=t;d+=1/(nn*n);hit(s,i,t)}});
      d+=ract*.012;p=Math.min(1,p+d);if(s.do!=='pick'&&p>=1){gap=.85;e.say(s.ok||'좋아');e.snd('win');S.score+=20;if(s.snap)S.snap=s.snap}}
    else if(t-S.end0>1.2)S.done=true;
    if(pick)pick.children.forEach((g,i)=>{const h=hk===i+1;g.f.rotation.y=Math.sin(t*1.4+i)*.5;g.scale.setScalar(lerp(g.scale.x,g.gone?.001:h?1.15+hold*.4:1,.18))});
    const m=k<0?0:Math.min(1,(k+(gap>0?1:p))/steps.length);S.bars.song=m;o.tick?.(dt,t,all,s,p);S.dbg=()=>({dir:s?.do==='rush'&&s.rx.on()?s.rx.dir():-1,k,p,act:S.act,fr:fr.size,name:s?.t})};
  const hit=(s,i,t)=>{S.act++;S.score+=5;hs[i].hit=t;s.hit?.(i,cnt++)};const choose=i=>{const s=steps[k];if(gap>0)return;pick.children.forEach((g,j)=>g.gone=j!==i);s.got(s.ops[i]);e.say(s.ops[i].n+'!');e.snd('coin');S.act++;p=1;gap=.75};
  S.hs=hs;S.end=()=>({title:o.end,rows:[...(o.rows?.()||[]),...(fr.size?[['같이 논 친구',[...new Set([...fr.values()].map(h=>h.a.p.n))].join(', ')]]:[])]});return S}

const V=(o)=>({coop:1,dirs:1,venue:1,mood:'cozy',unit:'점',max:30,touch:'톡톡 누르면 돼요. 고를 때는 왼쪽, 위, 오른쪽을 누르세요',...o});
// ── 💪 웃긴 포즈 따라 하기 (posefun) — 알록달록 런웨이 포토존 무대. 점프 0%, 층간소음 0%!
// 카메라: funny.js 의 read() 로 팔·다리 방향을 읽어 시범 인형 포즈와 비교. 터치·TV 원격 칸은 톡 누르면 그 포즈를 딱!
const D2=PI/180;
const POSE=[
 {k:'알통 짠!',snap:'알통 짠!',say:'알통 짠! 양팔 굽혀 번쩍',ar:[[90,170,90,170]],lg:[[6,0,6,0]],roll:0},
 {k:'T자 비행기',snap:'T자 비행기',say:'T자 비행기! 양팔을 좌우로 쭉',ar:[[90,92,90,92]],lg:[[6,0,6,0]],roll:0},
 {k:'번쩍 만세!',snap:'번쩍 만세!',say:'번쩍 만세! 양손을 머리 위로',ar:[[170,175,170,175]],lg:[[6,0,6,0]],roll:0},
 {k:'영웅 쩍벌',snap:'영웅 쩍벌',say:'영웅 쩍벌! 두 발 넓게, 손은 허리나 위로',ar:[[62,-42,62,-42],[150,160,150,160]],lg:[[40,18,40,18]],roll:0,leg:1},
 {k:'왼무릎×오른팔꿈치',snap:'크로스 왼무릎×오른팔꿈치',say:'왼쪽 무릎 들고 오른쪽 팔꿈치로 톡!',ar:[[25,20,-38,-150]],lg:[[200,8,6,0]],roll:0,leg:1},
 {k:'오른무릎×왼팔꿈치',snap:'크로스 오른무릎×왼팔꿈치',say:'오른쪽 무릎 들고 왼쪽 팔꿈치로 톡!',ar:[[-38,-150,25,20]],lg:[[6,0,200,8]],roll:0,leg:1},
 {k:'꽃게 집게 옆걸음',snap:'꽃게 집게 옆걸음',say:'꽃게 집게! 무릎 굽히고 옆으로 살랑~',ar:[[112,228,112,228]],lg:[[26,-6,26,-6]],roll:.3,leg:1,tilt:1},
];
// 팔(4)·다리(4) 방향 점수: 시범 포즈와의 각도 차이(도)로 0~1. 팔은 넉넉하게, 다리는 살짝 빡빡하게
const psc=(d,g,leg)=>1-cl((Math.acos(cl(d[0]*g[0]+d[1]*g[1],-1,1))/D2-(leg?8:14))/(leg?34:46),0,1);
const PG=POSE.map(p=>({ar:p.ar.map(a=>shape([...a,6,0,6,0]).slice(0,4)),lg:p.lg.map(l=>shape([0,0,0,0,...l]).slice(4))}));
const pJudge=(r,i)=>{const g=PG[i];
  const A=g.ar.map(v=>{let s=0,w=0;for(let j=0;j<4;j++){const d=r[j];if(d){s+=psc(d,v[j]);w++}}return w?s/w:-1});
  const L=g.lg.map(v=>{let s=0,w=0;for(let j=0;j<4;j++){const d=r[j+4];if(d){s+=psc(d,v[j],1);w++}}return w?s/w:-1});
  return {arm:Math.max(...A),leg:Math.max(...L)};
};
const pTilt=c=>cl(Math.max(Math.abs(c.lean||0)/.45,Math.abs(c.roll||0)/.2),0,1);

export const PLAY=[
V({id:'dine',name:'맛집',desc:'골라서 냠냠, 다 같이 건배',c:'#d9542a',
 how:['왼쪽, 위, 오른쪽으로 몸을 움직여 메뉴를 골라요','손뼉을 치면 주문! 음식이 나오면 손을 입으로 올려 냠냠 먹어요','친구랑 연결돼 있으면 옆자리에 친구가 앉아요'],
 make(st,e){const M=mix(['치킨','떡볶이','핫도그','감자칩','오이','젤리']),D=mix(['수박','도넛','마카롱','탕후루']);let a=null,b=null,cur=null,bites=0;const wt=funmon(st,deal('party')[0]);wt.visible=true;wt.scale.setScalar(1.05);wt.position.set(-9,2,-1.5);let wx=-9;const pl=[];
  const serve=n=>{cur=n;pl.forEach(p=>{p.clear();cyl(p,0xffffff,[0,0,0],[.75,.06,.75]);p.f=food(n);p.f.position.y=.75;p.f.scale.setScalar(.7);p.add(p.f);p.l=1})};
  const S=base(st,e,{end:'잘 먹고 갑니다',hy:.95,cam:[0,4.2,10.4,0,3.25,0,.5],w1:'#f7d9a8',w2:'#f0c98e',fl:0x9a5a34,bg:0xf0c98e,rows:()=>[['주문한 메뉴',[a,b].filter(Boolean).join(', ')],['냠냠 먹은 횟수',bites+'번']],
   steps:[{t:'먹고 싶은 메뉴를 골라요',say:'뭐 먹지?',do:'pick',ops:M.slice(0,3).map(n=>({n,m:()=>food(n)})),got:o=>a=o.n},{t:'손뼉 짝짝! 주문이요',say:'주문이요!',do:'clap',n:3,sec:2.2,ok:'네~ 갑니다',hit:()=>e.snd('ding'),in:()=>wx=-3.2},{t:'손을 입으로! 냠냠',say:'맛있겠다',do:'mouth',n:4,sec:2.6,ok:'꺼억~',in:()=>{serve(a);wx=9},hit:(i,k)=>{bites++;e.eat(snd(a),k%5);pl[i]&&(pl[i].l=Math.max(.15,pl[i].l-.09))}},{t:'양손 번쩍! 다 같이 건배',say:'건배!',do:'up',n:3,sec:2.0,ok:'짠!',snap:'건배',hit:()=>e.snd('ding')},{t:'후식도 골라요',say:'후식은?',do:'pick',ops:D.slice(0,3).map(n=>({n,m:()=>food(n)})),got:o=>b=o.n},{t:'후식 냠냠',say:'후식 배는 따로',do:'mouth',n:4,sec:2.8,ok:'배부르다',in:()=>serve(b),snap:'배부른 가족',hit:(i,k)=>{bites++;e.eat(snd(b),k%5);pl[i]&&(pl[i].l=Math.max(.15,pl[i].l-.1))}}],
   tick:(dt,t,all,s)=>{while(pl.length<all.length){const p=new T.Group();cyl(p,0xffffff,[0,0,0],[.75,.06,.75]);st.add(p);pl.push(p)}pl.forEach((p,i)=>{p.visible=i<all.length;if(!p.visible)return;p.position.set(all[i].position.x,1.48,3.75);if(p.f){p.f.position.y=.12+.5*p.f.scale.x/.7*.9;p.f.scale.setScalar(lerp(p.f.scale.x,.56*p.l,.2));p.f.visible=!!cur}});wt.position.x=lerp(wt.position.x,wx,dt*1.6);wt.position.y=2.05+Math.abs(Math.sin(t*6))*.12;wt.rotation.z=Math.sin(t*6)*.08}});
  put(st,rbox(13,.35,2,.16),0xb5713c,[0,1.25,3.2]);put(st,'b',0x8a4f28,[0,.6,3.6],[12,1.2,.3]);for(let i=0;i<7;i++){cyl(st,0x3a2a1a,[(i-3)*2.3,8.6,-3],[.02,1.6,.02]);ball(st,G([0xff5a3a,0xffd24a][i%2]),[(i-3)*2.3,7.5,-3],[.5,.6,.5]);glow(st,0xffb05a,[(i-3)*2.3,7.5,-2.6],2.6,.4)}for(const x of[-6,6]){put(st,rbox(3.4,2.4,.15,.15),0x7a3a1c,[x,4.6,-5.8]);put(st,rbox(3,2,.18,.12),0xffffff,[x,4.6,-5.75]);const f=food(FOOD[x>0?0:4].n);f.position.set(x,4.6,-5.4);st.add(f)}return S}}),


V({id:'posefun',dirs:0,name:'웃긴 포즈 따라 하기',desc:'알통·T자·영웅 포즈 찰칵! (점프 없음)',c:'#ff5a8a',
 how:['런웨이 무대에 웃긴 포즈가 하나씩 나와요. 4초 안에 시범 인형처럼 따라 하고 잠깐 멈춰요','알통·T자 비행기·만세·영웅 쩍벌·왼무릎×오른팔꿈치·오른무릎×왼팔꿈치·꽃게 집게! 점프는 하나도 없어요','맞히면 찰칵! 플래시가 터지고 20점! 틀려도 다음 포즈가 또 나와요'],
 touch:'포즈가 나오면 화면을 톡! 누르면 그 포즈를 딱 따라 해요',
 make(st,e){
  const n=e.n,lv=cl(e.lv|0,0,2),TH=[.58,.64,.71][lv],HOLD=[.55,.7,.85][lv],PW=3.8,PP=POSE.map(p=>[...p.ar[0],...p.lg[0]]);
  // 무대: 알록달록 런웨이 포토존
  st.hemi.intensity=1.45;st.hemi.color.set(0xfff2fb);st.hemi.groundColor.set(0xffc4dc);st.sun.intensity=2;st.fog=null;sky(st,'#ffb8de','#ffe4f2','#fff8ea');
  const flr=tex(256,256,c=>{c.fillStyle='#ffe8f1';c.fillRect(0,0,256,256);for(let i=0;i<10;i++)for(let j=0;j<10;j++){c.fillStyle=(i+j)%2?'#ffd6e8':'#fff2f8';c.fillRect(i*26,j*26,26,26)}},6,6);
  put(st,new T.PlaneGeometry(70,50),Lam({map:flr,roughness:.85}),[0,-.02,0],null,[-PI/2,0,0]);
  const rwt=tex(64,256,c=>{['#ff8fb8','#ffb36b','#ffe36b','#8fe3a8','#8fd3ff','#c79bff'].forEach((x,i)=>{c.fillStyle=x;c.fillRect(0,i*256/6,64,256/6+1)})},1,5);
  put(st,new T.PlaneGeometry(6.2,17),Lam({map:rwt,roughness:.6}),[0,.01,.6],null,[-PI/2,0,0]);
  for(const s of[-1,1]){put(st,'b',0xffffff,[s*3.25,.03,.6],[.22,.06,17]);for(let i=0;i<15;i++)put(st,'s',G([0xff5a8a,0xffd23e,0x35c8ff][i%3]),[s*3.25,.1,8.2-i*1.08],.1)}
  const rbt=tex(64,256,c=>{['#ff9ac4','#ffb987','#ffe87a','#9be8b0','#9bd8ff','#cba9ff'].forEach((x,i)=>{c.fillStyle=x;c.fillRect(0,i*256/6,64,256/6+1)})},1,1);
  put(st,new T.PlaneGeometry(12.6,7.2),Lam({map:rbt,roughness:.8}),[0,3.7,-6.9]);
  for(const s of[-1,1]){put(st,rbox(.62,7.6,.62,.16),0xffffff,[s*6.5,3.8,-6.5]);put(st,rbox(.26,6.9,.26,.1),0xffd23e,[s*6.1,3.8,-6.42])}
  put(st,rbox(13.6,.62,.62,.16),0xffffff,[0,7.42,-6.5]);put(st,rbox(12.5,.24,.24,.1),0xffd23e,[0,7.02,-6.42]);
  const lamps=[-1,1].map(s=>put(st,rbox(1.1,.62,.4,.14),Lam({color:0xffffff,emissive:0xffffff,emissiveIntensity:.25}),[s*4.9,6.45,-6.05]));
  const lgs=[-1,1].map(s=>glow(st,0xffe9a8,[s*4.9,6.45,-5.8],2.6,.35));
  const spg=[[-4.4,0xff7ac8],[0,0xffd84a],[4.4,0x5bd6ff]].map(([x,c],i)=>glow(st,c,[x,i===1?4.9:4.2,-4.3],i===1?5:5.2,.26));
  for(const s of[-1,1])for(let b=0;b<3;b++){const x=s*(5.4+b*.35),y=4.3+(b%2)*.75,z=-3.2-b*.25;put(st,'s',[0xff5a8a,0xffd23e,0x5bd6ff][b],[x,y,z],[.4,.5,.4]);put(st,'c',0xffffff,[x,y-.8,z],[.015,1.2,.015])}
  for(let row=0;row<3;row++){const y=8.4+row*1.45,z=-5.4-row*.2;put(st,rbox(19.5,.07,.07,.03),0xffffff,[0,y,z]);for(let i=0;i<12;i++){const x=-8.25+i*1.5+(row%2)*.75;put(st,rbox(.46,.46,.06,.02),[0xff5a8a,0xffd23e,0x35c8ff,0xc79bff,0x7be0a8][(i+row)%5],[x,y-.42,z],[1,1,1],[0,0,PI/4])}glow(st,0xfff0c0,[row===1?0:-5.5+row*5.5,y+.2,-5],5.5,.16)}
  const flS=glow(st,0xffffff,[0,3.3,7.6],22,0);
  const ttl=text3('찰칵 포토존',.78,{fill:['#ffffff','#ffe45a'],side:'#c2185b',edge:'#2b1a3f',rim:1,depth:.16,layers:4});ttl.scale.setScalar(Math.min(1.1,4.8/ttl.w));ttl.position.set(0,6.72,-6.3);st.add(ttl);
  const signs=POSE.map(p=>{const g=text3(p.k,.85,{fill:['#ffffff','#ffe45a'],side:'#e0386f',edge:'#2b1a3f',rim:1,depth:.18,layers:5});g.scale.setScalar(Math.min(1,9/g.w));g.userData.s=g.scale.x;g.position.set(0,5.0,-4.4);g.visible=false;st.add(g);return g});
  const fsign=text3('다 같이 찰칵!',.85,{fill:['#ffffff','#ffe45a'],side:'#e0386f',edge:'#2b1a3f',rim:1,depth:.18,layers:5});fsign.scale.setScalar(Math.min(1,9/fsign.w));fsign.position.set(0,5.0,-4.4);fsign.visible=false;st.add(fsign);
  // 시범 인형 (노랑-핑크)
  const doll=new T.Group(),mb=new T.Group();doll.add(mb);st.add(doll);
  const dm1=Lam({color:0xffe14a,emissive:0xffb000,emissiveIntensity:.3}),dm2=Lam({color:0xff4f8f,emissive:0xff2f7a,emissiveIntensity:.3});
  put(mb,rbox(1.15,1.15,.6,.28),dm2,[0,1.1,0]);put(mb,'s',dm1,[0,2.12,0],[.62,.58,.5]);
  for(const s of[-1,1]){put(mb,'s',0xffffff,[s*.24,2.22,.42],[.2,.24,.12]);put(mb,'s',0x1a1026,[s*.24,2.22,.54],[.085,.1,.05]);put(mb,'s',0xff9ab0,[s*.41,1.94,.38],[.13,.085,.05])}
  put(mb,'s',0x7a1030,[0,1.84,.44],[.24,.13,.06]);put(mb,'s',0xffffff,[0,1.14,.34],[.3,.3,.1]);put(mb,'s',0xff4f8f,[0,1.14,.4],[.14,.14,.08]);
  const dk=limbs(mb,dm1,dm1,0x35c8ff);
  {const dx=n===1?2.55:n>2?4.15:3.7,dz=n===1?-1.1:-1.35,sc=n===1?1.3:n>2?1.12:1.22;put(st,new T.CylinderGeometry(1.5,1.5,.12,36),0xffd6e6,[dx,.06,dz]);doll.position.set(dx,.12,dz);doll.scale.setScalar(sc)}
  const hs=e.who.map((w,i)=>{const h=hero(w,1);st.add(h);h.arms.forEach(m=>m.visible=false);h.legs?.forEach(m=>m.visible=false);h.k=limbs(h.b,h.arms[0].material,h.legMat||h.arms[0].material,h.shoe||0x20242f,h.hands);h.v=shape([25,20,25,20,6,0,6,0]);h.roll=0;h.hold=0;h.ok=0;h.doneK=-1;h.hit=-9;h.okArr=[];
    h.ring=glow(st,0xfff27a,[0,0,0],2.6,0);h.pop=text3('찰칵!',.7,{fill:['#ffffff','#ffe45a'],side:'#e0386f',edge:'#2b1a3f',rim:1,depth:.14,layers:4});h.pop.visible=false;h.pop.userData.s=h.pop.scale.x;st.add(h.pop);return h});
  let ph='intro',pt=0,k=0,snapDone=false,flash=0,hintT=-9;
  const S={score:0,cam:[0,4.1,10.4,0,3.0,0,.5],bars:{song:0,name:''},done:false,win:true,far:1};
  S.selfie=c=>{c.position.set(0,2.6,n>2?10.8:9);c.lookAt(0,2.2,1.3)};S.hide=()=>true;
  const cue=i=>{k=i;ph='pose';pt=0;snapDone=false;hs.forEach(h=>{h.hold=0;h.doneK=-1;h.hit=-9});signs.forEach((g,j)=>g.visible=j===i);fsign.visible=false;S.bars.name=POSE[i].k;e.say(POSE[i].say);e.snd('woo')};
  const hitPose=(i,t)=>{const h=hs[i];h.doneK=k;h.hit=t;h.ok++;h.okArr.push(k);S.score+=20;flash=1;
    if(!snapDone){snapDone=true;if(k===0||k===3||k===6)S.snap=POSE[k].snap;else e.snd('shot');e.say(['찰칵!','따랐다!','완벽해!','포토제닉!'][(k+i)%4])}else e.snd('coin')};
  S.tick=(dt,t,cs)=>{
    const live=cs[0].live;flash=Math.max(0,flash-dt*2.6);
    if(live){
      if(ph==='intro'){pt+=dt;if(pt>=1)cue(0)}
      else if(ph==='pose'){
        pt+=dt;const p=POSE[k];
        cs.forEach((c,i)=>{const h=hs[i];if(!h||h.doneK===k)return;
          if(e.touch||!c.pts3){if((c.ev||[]).some(x=>x==='pump'||x==='up'))hitPose(i,t)}
          else{const r=read(c.pts3);
            if(r){const j=pJudge(r,k);let ok=j.arm>=TH&&j.arm>=0;
              if(ok&&p.leg)ok=j.leg>=TH;if(ok&&p.tilt)ok=pTilt(c)>=.5;
              if(ok){h.hold+=dt;if(h.hold>=HOLD)hitPose(i,t)}
              else{h.hold=Math.max(0,h.hold-dt*2.2);if(j.arm>=TH&&p.leg&&j.leg<0&&t>hintT){hintT=t+7;e.say('한 걸음 뒤로! 다리도 보여 줘요')}}
            }else h.hold=Math.max(0,h.hold-dt*2.5);
          }});
        const allDone=hs.every(h=>h.doneK===k);
        if((allDone&&pt>1.35)||pt>=PW){
          if(k+1>=POSE.length){ph='final';pt=0;signs.forEach(g=>g.visible=false);fsign.visible=true;S.bars.name='다 같이 찰칵!';e.say('다 같이 찰칵!');e.snd('win');S.snap='다 같이 찰칵!';flash=1}
          else cue(k+1);
        }
      }else if(ph==='final'){pt+=dt;if(pt>1.5)S.done=true}
    }
    // 시범 인형
    if(ph==='pose'||ph==='final'){const pi=ph==='final'?2:k;const p=POSE[pi];const lo=dk.set(shape(PP[pi]),.34,p.roll);mb.rotation.z=p.roll;mb.position.y=-lo}
    else{const lo=dk.set(shape([28+Math.sin(t*4)*16,24,28-Math.sin(t*4)*16,24,6,0,6,0]),.3,0);mb.rotation.z=0;mb.position.y=-lo}
    // 포즈 이름 · 남은 시간 숫자 · 진행 막대
    S.bars.song=ph==='intro'?0:ph==='final'?1:cl((k+Math.min(1,pt/PW))/POSE.length,0,1);
    if(ph==='pose'){const sg=signs[k];sg.scale.setScalar(sg.userData.s*(1+Math.max(0,.28-pt)*.5+Math.sin(t*3)*.02))}
    // 플래시와 조명
    st.sun.intensity=2+flash*2.4;st.hemi.intensity=1.45+flash*1.1;
    lamps.forEach(m=>m.material.emissiveIntensity=.25+flash*1.7);lgs.forEach(g=>g.material.opacity=.35+flash*.65);
    spg.forEach((g,j)=>g.material.opacity=.22+Math.sin(t*1.6+j*2)*.05+flash*.3);
    flS.material.opacity=flash*.5;
    // 우리 캐릭터
    const spx=n>1?(n>2?2.5:3.0):0;
    cs.forEach((c,i)=>{const h=hs[i];if(!h)return;const x=n===1?-1.5:(i-(n-1)/2)*spx,p=POSE[k],doneNow=ph==='pose'&&h.doneK===k;
      let v,roll=0;
      if(e.touch||!c.pts3){if(doneNow&&t-h.hit<1.4){v=shape(PP[k]);roll=p.roll}else{const sw=Math.sin(t*4.2+i*1.6);v=shape([28+sw*16,24,28-sw*16,24,6,0,6,0])}}
      else{const r=read(c.pts3);if(doneNow&&t-h.hit<1.4){v=shape(PP[k]);roll=p.roll}else if(r){v=r.map((d,q)=>d||h.v[q])}else{const sw=Math.sin(t*3+i*1.6);v=shape([28+sw*12,24,28-sw*12,24,6,0,6,0])}roll=cl(c.roll||0,-.5,.5)}
      h.v=v;h.roll=lerp(h.roll,cl(roll,-.5,.5),.35);
      h.position.set(x,0,1.55);h.turn(.12*Math.sin(t*.9+i*1.3));h.b.rotation.z=h.roll;h.b.position.y=.06-h.k.set(h.v,.42,h.roll);
      const hp=Math.min(1,h.hold/HOLD),fd=doneNow?Math.max(0,1-(t-h.hit)/1.2):0;
      h.ring.material.opacity=doneNow?fd*.85:hp*.7;h.ring.scale.setScalar(2+hp*.9+fd*1);h.ring.position.set(x,2.75,1.45);
      if(doneNow&&t-h.hit<1){h.pop.visible=true;h.pop.position.set(x,3.9+(t-h.hit)*.8,1.55);h.pop.scale.setScalar(h.pop.userData.s*(1+Math.max(0,.25-(t-h.hit))*.9))}else h.pop.visible=false;
    });
    S.dbg=()=>({ph,k,pt:+pt.toFixed(2),hold:hs.map(h=>+h.hold.toFixed(2)),done:hs.map(h=>h.doneK),ok:hs.map(h=>h.ok),score:Math.round(S.score)});
  };
  S.end=()=>{const okP=POSE.filter((_,i)=>hs.some(h=>h.okArr.includes(i))).length;return {title:'찰칵! 포토제닉 가족',rows:[['성공한 포즈',okP+' / '+POSE.length+'가지'],...hs.map((h,i)=>[n>1?e.names[i]:'맞힌 포즈',(h.ok||0)+' / '+POSE.length+' 포즈'])]}};
  return S}}),

V({id:'flamingo',dirs:0,name:'학다리 버티기',desc:'한 발 들고 양팔 날개 쭉~ (층간소음 0%)',c:'#ff7aa2',
 how:['왼발을 들고 양팔을 날개처럼 양옆으로 쭉 펴고 12초 버텨요','양발 내리고 3초 숨 고르기 → 이번엔 오른발을 들고 12초 버텨요','버티는 동안 별이 차올라요. 휘청해서 발을 내려도 괜찮아요, 다시 들면 돼요. 점프는 하나도 없어요!'],
 touch:'화면을 톡 누르면 한 발을 들고 양팔 날개를 펴요. 2초쯤 버티다 내려오니 톡톡 다시 눌러 주세요',
 make(st,e){
  const n=e.n,PV=30;
  sky(st,'#5fc6ff','#c4ecff','#fff4d8');
  st.hemi.intensity=1.5;st.hemi.color.set(0xfffaf0);st.hemi.groundColor.set(0x9bdc7e);st.sun.intensity=2.4;st.fog=null;
  const gt=tex(256,256,c=>{c.fillStyle='#8ad86f';c.fillRect(0,0,256,256);for(let i=0;i<70;i++){c.fillStyle=i%2?'rgba(110,200,90,.45)':'rgba(160,235,140,.5)';c.beginPath();c.ellipse((i*97+13)%256,(i*61+29)%256,16+(i%4)*6,8+(i%3)*4,0,0,7);c.fill()}},8,8);
  put(st,new T.PlaneGeometry(100,80),Lam({map:gt,roughness:.95}),[0,-.03,0],null,[-PI/2,0,0]);
  const cloudM=Lam({color:0xffffff,roughness:.9,emissive:0xffffff,emissiveIntensity:.05});
  for(const[cx,cy,cz,cs]of[[-5.5,8.6,-9,1.6],[3.6,9.8,-10,2.1],[.5,7.8,-8.5,1.1],[7.4,8.5,-9,1.4]])for(const[ox,oy,os]of[[0,0,1],[-1,.1,.75],[1,.05,.8],[.3,.36,.72]])put(st,'s',cloudM,[cx+ox*cs,cy+oy*cs,cz],[os*cs*1.6,os*cs*.9,os*cs]);
  // 연못가 나무 데크
  put(st,new T.CircleGeometry(1,48),Lam({color:0xe9d79a,roughness:.9}),[-.2,.01,-4.6],null,[-PI/2,0,0]).scale.set(9.4,6,1);
  const wt=tex(128,128,c=>{c.fillStyle='#5cc4f0';c.fillRect(0,0,128,128);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;for(let i=0;i<8;i++){const y=i*17+6,x=(i*37)%128;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+18,y-5,x+36,y+5,x+54,y);c.stroke()}},4,4);
  put(st,new T.CircleGeometry(1,48),Lam({map:wt,color:0xbfeaff,roughness:.15,metalness:.05,emissive:0x2a90c0,emissiveIntensity:.16}),[-.2,.02,-4.6],null,[-PI/2,0,0]).scale.set(8.7,5.4,1);
  const rings=[0,1,2].map(i=>put(st,new T.TorusGeometry(1,.05,6,40),G(0xffffff,{transparent:true,opacity:0}),[-2.2+i*1.9,.05,-4.2],null,[PI/2,0,0]));
  const sks=[];for(let i=0;i<14;i++){const a=i*2.1,r=1.3+((i*3)%4)*1.25,x=-.2+Math.cos(a)*r*1.35,z=-4.4+Math.sin(a)*r*.72;const g=glow(st,0xffffff,[x,.14,z],.6,.2);g.userData.ph=i*1.3;sks.push(g)}
  for(let i=0;i<10;i++){const a=i*2.3,r=2.3+((i*5)%4)*1.15,x=-.2+Math.cos(a)*r*1.28,z=-4.4+Math.sin(a)*r*.6;const m=put(st,new T.CylinderGeometry(.62,.62,.05,18),Lam({color:i%3?0x4fbf6a:0x3da85a,roughness:.7}),[x,.07,z]);m.rotation.y=i;if(i%3===0){put(st,'s',0xff8ab8,[x,.2,z],[.26,.17,.26]);put(st,'s',0xffe066,[x,.29,z],.085)}}
  const wd=tex(128,128,c=>{c.fillStyle='#d99a5a';c.fillRect(0,0,128,128);for(let i=0;i<5;i++){c.fillStyle=i%2?'#c98a4c':'#e0a868';c.fillRect(0,i*26,128,24);c.fillStyle='rgba(120,70,30,.25)';c.fillRect(0,i*26+24,128,2)}},3,1);
  put(st,rbox(12.8,.36,5,.18),Lam({map:wd,roughness:.85}),[0,.14,2.6]);
  put(st,rbox(13,.14,.2,.06),0xb97a42,[0,.36,5.05]);for(const s of[-1,1])for(const z of[1.4,3.4])put(st,'c',0xa8743c,[s*6.1,.12,z],[.16,1.1,.16]);
  // 갈대
  const reeds=[];const RD=[[-7.4,-3.2],[-5.6,-7.3],[3.2,-7.9],[6.9,-5],[-8.6,-.6],[4.8,-1.6],[-1.8,-8],[-6.8,-5.8]];
  for(const[bx,bz]of RD)for(let i=0;i<4;i++){const g=new T.Group();g.position.set(bx+(i-1.5)*.26,.03,bz+(i%2)*.22);st.add(g);const hg=1.45+((i*3)%3)*.55;put(g,'c',0x4a9a4a,[0,hg/2,0],[.045,hg,.045]);put(g,'c',0x7a4a2a,[0,hg+.16,0],[.09,.42,.09]);put(g,'k',0x4a9a4a,[.13,hg*.55,.02],[.07,.7,.03],[0,0,-.55]);g.ph=i*1.3+bx;reeds.push(g)}
  // 🦩 학 마스코트
  const flam=new T.Group();st.add(flam);
  {const pk=Lam({color:0xff8ab8,emissive:0xff5a8a,emissiveIntensity:.18}),dkp=Lam({color:0xff5a8a}),wh=Lam({color:0xffffff}),bk=Lam({color:0x2b1a3f});
   put(flam,'s',pk,[0,1.45,0],[.56,.46,.7]);put(flam,'k',pk,[0,1.55,-.62],[.3,.5,.3],[-1.1,0,0]);
   [[0,1.72,.36],[0,2.05,.5],[0,2.36,.5],[0,2.66,.4],[0,2.9,.28]].forEach((p,i)=>put(flam,'s',pk,p,[.14-i*.012,.16-i*.012,.14-i*.012]));
   put(flam,'s',pk,[0,3.03,.25],[.26,.23,.25]);put(flam,'s',wh,[0,2.98,.44],[.12,.11,.16]);put(flam,'s',bk,[0,2.9,.55],[.09,.09,.12]);
   for(const s of[-1,1])put(flam,'s',0x2b1a3f,[s*.11,3.07,.42],.045);
   put(flam,'c',0xff9a5a,[0,.62,0],[.05,1.24,.05]);put(flam,rbox(.34,.06,.5,.03),0xff9a5a,[0,.03,.08]);
   const leg2=new T.Group();leg2.position.set(.14,.98,.05);flam.add(leg2);put(leg2,'c',0xff9a5a,[0,-.22,0],[.045,.46,.045],[0,0,-.9]);put(leg2,'c',0xff9a5a,[.2,-.34,0],[.045,.42,.045],[0,0,.5]);
   for(const s of[-1,1])put(flam,'s',dkp,[s*.46,1.52,-.05],[.16,.28,.5],[0,.3*s,s*.25]);
  }
  if(n===1){flam.position.set(2.35,.05,-.6);flam.scale.setScalar(1.1)}else{flam.position.set(0,.05,-1.9);flam.scale.setScalar(1.2)}
  // 안내 표지판
  const sg=['왼발 들고 버티기!','양발 쉬기~ 숨 고르기','오른발 들고 버티기!','마무리 찰칵!'].map(t=>{const g=text3(t,.92,{fill:['#ffffff','#ffe45a'],side:'#e0386f',edge:'#2b1a3f',rim:1,depth:.18,layers:5});g.scale.setScalar(Math.min(1,10/g.w));g.userData.s=g.scale.x;g.position.set(0,5.5,-2.9);g.visible=false;st.add(g);return g});
  const sub=text3('양팔 날개 쭉~',.62,{fill:['#ffffff','#ffe45a'],side:'#c2185b',edge:'#2b1a3f',rim:1,depth:.14,layers:4});sub.position.set(0,4.6,-2.9);sub.visible=false;st.add(sub);
  // 별 6개 (사람마다)
  const starG=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?.13:.31;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});g.translate(0,0,-.08);return g})();
  const dimM=Lam({color:0x7f93bf,roughness:.45,transparent:true,opacity:.85,emissive:0x2a3f6a,emissiveIntensity:.25}),litM=Lam({color:0xffe14a,emissive:0xffb300,emissiveIntensity:.6,roughness:.3});
  const hs=e.who.map(w=>{const h=hero(w,1);st.add(h);h.liftV=0;h.wingV=.5;h.hold=0;h.starsP=0;h.starsTotal=0;h.wasUp=false;h.wob=0;h.popT=-9;h.wobT=-9;h.upT=-9;h.tapT=-9;h.pl0=-9;h.pl1=-9;h.wingT=-9;h.sm=Array.from({length:6},()=>{const m=new T.Mesh(starG,dimM);st.add(m);return m});return h});
  let ph=-1,leftT=0,rightT=0,totStars=0,flash=0,hintT=-9;
  const S={score:0,cam:[0,3.65,9.4,0,1.75,0,.48],bars:{song:0,name:''},done:false,win:true,far:1};
  S.selfie=c=>{c.position.set(0,2.7,n>2?11:9.6);c.lookAt(0,2,1.4)};S.hide=()=>true;
  const enter=p=>{ph=p;hs.forEach(h=>{h.hold=0;h.starsP=0;h.wasUp=false});
    if(p===0){S.bars.name='왼발 들고 버티기!';e.say('왼발 들고 양팔 날개 쭉~');e.snd('woo')}
    else if(p===1){S.bars.name='양발 쉬기 · 숨 고르기';e.say('양발 내리고 잠깐 쉬어요~');e.snd('good')}
    else if(p===2){S.bars.name='오른발 들고 버티기!';e.say('이번엔 오른발! 양팔 날개 쭉~');e.snd('woo')}
    else{S.bars.name='마무리 찰칵!';e.say('다 같이 찰칵!');e.snd('win');S.snap='학다리 버티기 가족 찰칵';flash=1;hs.forEach(h=>{S.score+=10})}
  };
  const wk=c=>{const hx=Math.min(Math.abs(c.hand?.[0]?.x||0),Math.abs(c.hand?.[1]?.x||0)),hy=Math.max(Math.abs(c.hand?.[0]?.y??1),Math.abs(c.hand?.[1]?.y??1));return cl((hx-.55)/.45,0,1)*(hy<.85?1:hy<1.1?.6:0)};
  S.tick=(dt,t,cs)=>{
    const live=cs[0].live;flash=Math.max(0,flash-dt*2.6);
    if(live){
      const want=t<12?0:t<15?1:t<27?2:3;
      if(want!==ph)enter(want);
      if(want===0||want===2){
        const need=want===0?0:1;
        cs.forEach((c,i)=>{const h=hs[i];if(!h)return;let up=false,wing=false,wrong=false,noLegs=false;
          if(e.touch){if((c.ev||[]).includes('pump'))h.tapT=t+2.2;up=t<(h.tapT||-9);wing=up}
          else if(!c.pts3){for(const x of (c.ev||[])){if(x==='leg0')h.pl0=t+1.3;else if(x==='leg1')h.pl1=t+1.3;else if(x==='pump'||x==='up')h.wingT=t+1.3}up=need===0?t<(h.pl0||-9):t<(h.pl1||-9);wing=t<(h.wingT||-9)}
          else{const U=c.U||.2,pp=c.pts3,kn=q=>{const hp=pp[23+q],kk=pp[25+q];return (hp.s<.3||kk.s<.4)?null:(hp.y-kk.y)/U};const my=kn(need),ot=kn(1-need);up=(my!=null&&my>.1)||(c.leg===need&&!!c.legUp);wrong=ot!=null&&ot>.24&&!(my!=null&&my>.1)&&!(c.leg===need&&c.legUp);noLegs=my==null;wing=wk(c)>=.5}
          if(wrong&&t>hintT){hintT=t+5;e.say(need===0?'이번엔 왼발이에요!':'이번엔 오른발이에요!')}
          if(noLegs&&t>hintT){hintT=t+7;e.say('한 걸음 뒤로! 다리도 보여 줘요')}
          if(up){const q=wing?1:.55;h.hold+=dt*q;S.score+=dt*5*q;if(need===0)leftT+=q*dt;else rightT+=q*dt;
            const wantS=Math.min(6,Math.floor(h.hold/1.5));while(h.starsP<wantS){h.starsP++;h.starsTotal++;totStars++;S.score+=4;h.popT=t;e.snd('coin');if(h.starsP===3||h.starsP===6)e.say(need===0?'왼발 최고! 별이 차오른다':'오른발 최고! 별이 차오른다')}
            if(!h.wasUp){h.wasUp=true;if(h.hold>.1&&t-h.upT>2.5){h.upT=t;if(t-h.wobT<4)e.say('그래, 다시 들었다!')}}
          }else{if(h.wasUp){h.wasUp=false;if(t>h.wobT+3){h.wobT=t;h.wob=1;e.say('으앗 휘청! 다시 들고~');e.snd('tok')}}}
        });
      }
      if(t>=29.9)S.done=true;
    }
    // 연못 · 갈대 · 햇살 살랑
    flam.position.y=.05+Math.sin(t*1.5)*.03;flam.rotation.z=Math.sin(t*1.1)*.03;
    reeds.forEach(g=>g.rotation.z=Math.sin(t*1.6+g.ph)*.08);
    sks.forEach(g=>g.material.opacity=Math.max(0,Math.sin(t*2.3+g.userData.ph)*.5+.2)*.55);
    rings.forEach((m,i)=>{const u=((t*.35+i/3)%1);m.position.set(-2.4+i*1.7,.05,-4.2);m.scale.setScalar(.6+u*2.4);m.material.opacity=(1-u)*.35});
    // 안내 표지판
    const pshow=ph<0?0:ph;sg.forEach((g,i)=>g.visible=i===pshow);
    const cg=sg[pshow];cg.scale.setScalar(cg.userData.s*(1+Math.sin(t*2.6)*.02));sub.visible=pshow===0||pshow===2;
    // 캐릭터
    const need=pshow===0?0:pshow===2?1:-1,spx=n>1?(n>2?2.5:3.0):0;
    cs.forEach((c,i)=>{const h=hs[i];if(!h)return;const x=n===1?-1.3:(i-(n-1)/2)*spx;
      let tgtLift=0,tgtWing=.5;
      if(live&&(ph===0||ph===2)){const up=!!h.wasUp;tgtLift=up?1:0;tgtWing=up?1:.5}else if(ph===3){tgtLift=0;tgtWing=1}else if(ph===1){tgtLift=0;tgtWing=.35}
      h.liftV=lerp(h.liftV||0,tgtLift,.16);h.wingV=lerp(h.wingV??.5,tgtWing,.14);h.wob=Math.max(0,(h.wob||0)-dt*1.3);
      const wv=lerp(.85,1.5,h.wingV),wy=lerp(.82,.02,h.wingV);
      h.pose({...c,yaw:0,lean:0,duck:false,hand:[{x:-wv,y:wy},{x:wv,y:wy}],leg:-1},.45);
      if(need>=0&&h.liftV>.02)h.lift(need,h.liftV,.4);
      h.position.set(x,.33,1.8);h.b.rotation.z=Math.sin(t*24)*h.wob*.15;
      for(let j=0;j<6;j++){const m=h.sm[j],lit=j<(ph===3?6:(h.starsP||0));if(m.material!==(lit?litM:dimM))m.material=lit?litM:dimM;
        const pop=(j===(h.starsP||0)-1&&t-h.popT<.45)?1.45:(lit?1:.74);m.scale.setScalar(pop);m.position.set(x+(j-2.5)*.56,3.48+Math.cos((j-2.5)*.42)*.13+(j%2?-.09:.09)+Math.sin(t*2+j)*.03,1.5);m.rotation.y=Math.sin(t*1.5+j)*.15}
    });
    S.bars.song=cl(t/PV,0,1);st.sun.intensity=2.4+flash*1.6;
    S.dbg=()=>({ph,t:+t.toFixed(1),score:Math.round(S.score),hold:hs.map(h=>+h.hold.toFixed(1)),stars:hs.map(h=>h.starsP),up:hs.map(h=>h.wasUp),lift:hs.map(h=>+h.liftV.toFixed(2)),wing:hs.map(h=>+h.wingV.toFixed(2))});
  };
  S.end=()=>({title:'학다리 버티기 대성공!',rows:[['왼발 버틴 시간',Math.round(leftT)+'초'],['오른발 버틴 시간',Math.round(rightT)+'초'],['모은 별',totStars+'개'],...hs.map((h,i)=>[n>1?e.names[i]:'내 별',(h.starsTotal||0)+'개'])]});
  return S}})
];
