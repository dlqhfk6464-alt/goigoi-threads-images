// stretch.js — 할머니·할아버지도 의자에 앉아 편하게 같이 하는 '온가족 스트레칭 · 가벼운 동작' 4종목 (2027-01-02)
// 안전 원칙: 점프 0 · 무릎 굽히는 웅크림 0 · 빨리 달리기 0. 손 높이(팔·어깨)와 좌우 기울기만 읽는다.
// 카메라(pose.js)·터치·TV 네 컷 원격 칸(aL/aR/x) 모두 같은 손 높이·기울기 값으로 조작된다.
import {T,Lam,put,plain,figure,hero,room} from './world.js';
import {rug} from './sports.js';
const cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI;
// 손 높이(어깨 기준·화면 아래가 +) → 팔을 든 정도 0(내림)~1(머리 위)
const upOf=y=>cl((.3-(y??.9))/.9,0,1);
const WARM=['시원하다~','최고예요!','아주 좋아요','어깨 활짝!','기분 좋아~','참 잘했어요'];
let warmI=-1;const warmer=()=>{let i;do i=R()*WARM.length|0;while(i===warmI);warmI=i;return WARM[i]};
const sign=(s,size,o)=>plain(s,size,{w:900,...o});

// 반짝이: 동작을 해내면 팡 터지는 작은 색별
function sparks(st,n=14){
  const ms=[],vs=[];
  for(let i=0;i<n;i++){ms.push(put(st,'s',Lam({color:[0xffe066,0xff9db8,0x9fe6d8,0xfff6d8][i%4],emissive:0xffd24a,emissiveIntensity:.3}),[0,-9,0],.1));vs.push({vx:0,vy:0,vz:0,l:0})}
  return{burst(x,y,z,p=1){ms.forEach((m,i)=>{const a=R()*PI*2,b=R()*PI,sp=(1.4+R()*2)*p;vs[i]={vx:Math.cos(a)*sp*.7,vy:Math.abs(Math.sin(b))*sp*1.6+1,vz:Math.sin(a)*sp*.25,l:1};m.visible=true;m.position.set(x,y,z);m.scale.setScalar(.06+R()*.07)})},
    tick(dt){ms.forEach((m,i)=>{const q=vs[i];if(q.l<=0)return;q.l-=dt*1.05;if(q.l<=0){m.visible=false;m.position.y=-9;return}q.vy-=4.2*dt;m.position.x+=q.vx*dt;m.position.y+=q.vy*dt;m.position.z+=q.vz*dt;m.scale.setScalar(Math.max(.01,.12*q.l))})}}
}
// 글씨를 몰라도 무슨 동작인지 보이게: 위로 향하는 노란 화살표 그림
function arrow(st,color=0xffd35a){const g=new T.Group(),m=Lam({color,emissive:color,emissiveIntensity:.3});put(g,'c',m,[0,-.2,0],[.2,.8,.2]);put(g,'k',m,[0,.45,0],[.5,.5,.5]);st.add(g);return g}
// 숨쉬는 동그라미처럼 천천히 오르내리는 0~1 곡선
const ease=u=>u<=0?0:u>=1?1:.5-.5*Math.cos(PI*u);
// 터치: 톡 누르면 그쪽 팔이 0.4초에 걸쳐 올라가 1.6초쯤 유지되고 0.5초에 걸쳐 내려온다 (연달아 눌러도 끊기지 않게 게임이 직접 그리고, 프레임이 느려도 시간대로 움직인다)
const touchArm=()=>{const E=[-9,-9],U=[0,0];return{tap(s,t){E[s]=t+1.6},step(dt,t){for(let q=0;q<2;q++)U[q]=cl(U[q]+(t<E[q]?dt/.4:-dt/.5),0,1)},u:i=>i==null?U.slice():U[i]}};

export const STRETCH=[
// 1) 기지개 쭉쭉! — 양팔을 천천히 위로 올렸다 1.4초 멈췄다 내리기
{id:'stretch',tag:'효도·쉬움',mood:'cozy',name:'기지개 쭉쭉!',desc:'양팔을 천천히 위로, 어깨·등 시원하게',c:'#e98b3c',unit:'점',time:60,cpu:[40,70,100],
 how:['의자에 앉아서도 좋아요. 양팔을 천천히 하늘로 쭉— 올려요','손이 어깨보다 위로 올라가면 그대로 잠깐 멈춰 숨을 편하게 쉬어요','천천히 내려왔다 다시 올려요. 무리하지 않아도 점수가 쑥쑥 올라요'],
 touch:'화면을 톡 누르면 양팔이 천천히 올라가요. 잠깐 멈췄다 내려오면 돼요',
 make(st,e){
  const rm=room(st,{wall:'#ffe3bd',wall2:'#ffd49e',sofa:0xe98b3c});rug(st,11,8,0xffd9a6,0xfff1dc,-1);
  // 해꽃: 팔 올린 채 멈춘 시간만큼 꽃잎이 하나씩 피고, 다 피면 활짝!
  const sun=new T.Group();sun.position.set(0,3.4,-2.2);st.add(sun);
  put(sun,'s',Lam({color:0xffe066,emissive:0xffc93a,emissiveIntensity:.4}),[0,0,0],[.46,.46,.1]);
  const dimM=Lam({color:0xffedd0,emissive:0xffc48a,emissiveIntensity:.12}),litM=Lam({color:0xff9db8,emissive:0xff6f95,emissiveIntensity:.5}),PET=[];
  for(let i=0;i<8;i++){const a=i/8*PI*2;PET.push(put(sun,'s',dimM,[Math.cos(a)*.66,Math.sin(a)*.66,-.04],[.25,.25,.08],[0,0,a]))}
  const arL=arrow(st),arR=arrow(st);arL.position.set(-1.5,2.55,-.8);arR.position.set(1.5,2.55,-.8);
  const h=hero(e.kind,-1);h.position.set(0,0,.9);st.add(h);
  const sp=sparks(st),ta=touchArm();let ph='idle',hold=0,restT=0,bloom=0;
  const S={score:0,cam:[0,3.35,6.5,0,1.95,0]};
  S.tick=(dt,t,c)=>{
    const live=c.live;let uL=upOf(c.hand[0].y),uR=upOf(c.hand[1].y);
    if(e.touch){                                   // 터치: 톡 누르면 양팔이 같이 천천히 올라갔다 내려온다
      if(c.tapSide>=0)ta.tap(0,t);ta.step(dt,t);uL=uR=ta.u(0);
    }
    const both=Math.min(uL,uR),avg=(uL+uR)/2;
    if(live){
      if(ph==='idle'){
        if(both>.55){ph='hold';hold=0;e.snd('ok');e.say(R()<.5?'쭉— 올려요':'기지개!')}
      }else if(ph==='hold'){
        if(both>.45){hold+=dt;
          if(hold>=1.4){const pts=12+Math.round(8*Math.min(1,both));S.score+=pts;bloom=1;ph='rest';restT=0;
            e.say(warmer());e.snd('win');rm.cheer=1.1;sp.burst(R()<.5?-.7:.7,2.3,.6)}}
        else{hold=Math.max(0,hold-dt*2);if(hold<=0){ph='idle';e.say('천천히 다시 올려요')}}
      }else{restT+=dt;if(both<.3)ph='idle';else if(restT>4.5){ph='idle';e.say('천천히 내려서 쉬어요')}}
    }
    // 해꽃: 멈춘 시간만큼 꽃잎이 피고, 성공 순간 활짝 피었다가 돌아온다
    const prog=ph==='hold'?cl(hold/1.4,0,1):bloom;
    PET.forEach((m,i)=>{const on=i/8<prog;if(m.material!==(on?litM:dimM))m.material=on?litM:dimM});
    bloom=Math.max(0,bloom-dt*.7);sun.rotation.z+=dt*.18;sun.scale.setScalar(1+bloom*.32+Math.sin(t*1.5)*.02);
    // 올려야 할 때만 화살표가 통통
    const show=ph==='idle'||ph==='rest';const bob=Math.sin(t*2.1)*.1;
    arL.visible=arR.visible=ph!=='hold';arL.position.y=2.55+bob;arR.position.y=2.55-bob;arL.scale.setScalar(show?1:.6);arR.scale.setScalar(show?1:.6);
    // 캐릭터: 카메라·리모트는 실제 손을 따라가고, 터치면 손을 같이 올렸다 내린다
    const pose=e.touch?{...c,yaw:0,lean:0,hand:[{x:-1.05,y:lerp(.75,-1.15,avg)},{x:1.05,y:lerp(.75,-1.15,avg)}]}:{...c,yaw:0};
    h.pose(pose,.42);h.position.y=Math.sin(t*1.6)*.025;
    sp.tick(dt);rm.tick(t,dt);
  };
  return S}},

// 2) 어깨 으쓱 둥글 — 왼팔·오른팔·양팔을 번갈아 천천히 올렸다 내리기
{id:'shoulder',tag:'효도·쉬움',mood:'cozy',name:'어깨 으쓱 둥글',desc:'왼팔·오른팔 번갈아 어깨 풀기',c:'#d96f95',unit:'점',time:60,cpu:[40,70,100],
 how:['화면에 뜬 쪽 팔을 천천히 위로 올려요. 왼팔 → 오른팔 → 양팔 차례예요','팔을 올린 채 가볍게 흔들어도 좋아요. 어깨가 동글동글 풀려요','차례를 놓쳐도 괜찮아요. 다음 차례로 넘어가요. 무리하지 마세요'],
 touch:'왼쪽을 톡 누르면 왼팔, 오른쪽을 톡 누르면 오른팔이 올라가요. 양팔은 양쪽을 번갈아 톡톡',
 make(st,e){
  const rm=room(st,{wall:'#e2f4ec',wall2:'#cfeee1',sofa:0xd96f95});rug(st,11,8,0xbfe9df,0xf3fffb,-1);
  const sg=[sign('왼팔 위로',.62,{bg:'#fff7e6',fill:'#b0405f'}),sign('오른팔 위로',.62,{bg:'#fff7e6',fill:'#b0405f'}),sign('양팔 위로',.62,{bg:'#fff7e6',fill:'#0f6b63'})];
  sg.forEach(g=>{g.position.set(0,3.25,-1.5);g.visible=false;st.add(g)});
  const arL=arrow(st),arR=arrow(st);arL.position.set(-1.55,2.5,-.8);arR.position.set(1.55,2.5,-.8);
  const h=hero(e.kind,-1);h.position.set(0,0,.9);st.add(h);
  const sp=sparks(st);const ORD=[0,1,0,1,2],CUE=['왼팔 올려요','오른팔 올려요','양팔 올려요'];
  const ta=touchArm();let ti=0,tp=0,hp=0,gap=0,init=0;const topT=[-9,-9];
  const S={score:0,cam:[0,3.35,6.5,0,1.95,0]};
  S.tick=(dt,t,c)=>{
    const live=c.live;
    let u=[upOf(c.hand[0].y),upOf(c.hand[1].y)];
    if(e.touch){if(c.tapSide>=0)ta.tap(c.tapSide,t);ta.step(dt,t);u=ta.u()}
    if(live){
      if(!init){init=1;ti=0;tp=hp=gap=0;sg.forEach((g,i)=>g.visible=i===ORD[ti]);e.snd('tok');e.say(CUE[ORD[ti]])}
      for(let q=0;q<2;q++)if(u[q]>.5)topT[q]=t;
      if(gap>0){gap-=dt;if(gap<=0){ti=(ti+1)%ORD.length;tp=hp=0;sg.forEach((g,i)=>g.visible=i===ORD[ti]);e.snd('tok');e.say(CUE[ORD[ti]])}}
      else{tp+=dt;const tg=ORD[ti];
        const ok=tg===2?(e.touch?t-topT[0]<1.1&&t-topT[1]<1.1:u[0]>.55&&u[1]>.55):u[tg]>.55;
        const need=e.touch?.12:.45;
        hp=ok?hp+dt:Math.max(0,hp-dt*2);
        if(hp>=need){hp=0;S.score+=tg===2?20:15;gap=tg===2?.95:.7;
          e.say(warmer());e.snd(tg===2?'win':'good');rm.cheer=1;sp.burst(tg===0?-1.2:tg===1?1.2:0,2.45,.5)}
        else if(tp>5.4){gap=.4;hp=0;e.say('천천히 해요~')}}
    }
    const tg=gap>0||!init?-1:ORD[ti],bob=Math.sin(t*2.2)*.1;
    arL.visible=tg===0||tg===2;arR.visible=tg===1||tg===2;
    arL.position.y=2.5+bob;arR.position.y=2.5-bob;arL.scale.setScalar(1.05);arR.scale.setScalar(1.05);
    if(tg<0)sg.forEach(g=>g.visible=false);
    const pose=e.touch?{...c,yaw:0,lean:0,hand:[{x:-.85,y:lerp(.75,-1.15,u[0])},{x:.85,y:lerp(.75,-1.15,u[1])}]}:{...c,yaw:0};
    h.pose(pose,.42);h.position.y=Math.sin(t*1.6)*.025;
    sp.tick(dt);rm.tick(t,dt);
  };
  return S}},

// 3) 신나는 박수·손인사 — 좌우로 천천히 흔들며 손인사·박수. 어느 동작이든 점수가 쑥쑥
{id:'wave',tag:'효도·쉬움',mood:'cozy',name:'신나는 박수·손인사',desc:'천천히 흔들며 손인사·박수',c:'#2f9e96',unit:'점',time:60,cpu:[60,100,140],
 how:['좌우로 천천히 흔들~ 하면 몸을 살짝 기울여요. 손인사~ 하면 손을 들어 흔들어요','박수! 하면 양손을 짝짝! 어느 동작이든 하면 점수가 쑥쑥 올라요','의자에 앉아서 상체만 살짝 흔들어도 충분해요. 천천히, 편하게!'],
 touch:'화면 왼쪽·오른쪽을 번갈아 톡톡 누르면 박수가 돼요. 누르는 대로 점수가 올라요',
 make(st,e){
  const rm=room(st,{wall:'#ffe1ea',wall2:'#ffd0df',sofa:0x5bbfb5});rug(st,11,8,0xffe3ec,0xfff8fb,-1);
  const sg=[sign('흔들흔들~',.62,{bg:'#fff7e6',fill:'#0f6b63'}),sign('손인사~',.62,{bg:'#fff7e6',fill:'#b0405f'}),sign('박수 짝짝',.62,{bg:'#fff7e6',fill:'#8a4308'})];
  sg.forEach(g=>{g.position.set(0,3.25,-1.5);g.visible=false;st.add(g)});
  // 천장에 매단 파스텔 풍선들: 느린 박자에 맞춰 둥실둥실
  const bal=[];for(let i=0;i<7;i++){const m=put(st,'s',i%2?0xffd35a:0xff9db8,[(i-3)*1.05,4.05+(i%2)*.22,-2.7],[.26,.3,.26]);m.userData=i;bal.push(m)}
  const h=hero(e.kind,-1);h.position.set(0,0,.9);st.add(h);
  const sp=sparks(st),ta=touchArm();let pU=[0,0],edgeT=[-9,-9],swayT=-9,swaySide=0,lastClap=-9,tiltZ=0,warmAt=30;
  const S={score:0,cam:[0,3.35,6.5,0,1.95,0]};
  S.tick=(dt,t,c)=>{
    const live=c.live,lean=(c.lean||0);
    let u=[upOf(c.hand[0].y),upOf(c.hand[1].y)];
    const add=(pts,x)=>{if(!live)return;S.score+=pts;sp.burst(x,2.35,.6,.7);if(S.score>=warmAt){warmAt=S.score+30;e.say(warmer());e.snd('win');rm.cheer=1}};
    if(e.touch&&c.tapSide>=0){const sd=c.tapSide?1:-1;ta.tap(c.tapSide,t);if(sd!==swaySide){swaySide=sd;if(t-swayT>.45){swayT=t;add(6,sd*.9)}}}
    if(e.touch){ta.step(dt,t);u=ta.u()}
    // 1) 손인사: 한 손이 올라오면 +8, 두 손이 함께 올라오면 +12
    for(let q=0;q<2;q++)if(u[q]>.55&&pU[q]<=.55&&t-edgeT[q]>.55){edgeT[q]=t;const both=u[1-q]>.5;add(both?12:8,q?1.1:-1.1);e.say(both?'만세!':'안녕하세요~');e.snd('ok');rm.cheer=both?1:.6}
    pU=u;
    // 2) 박수·흔들기: 손을 위아래로 흔든 횟수(pump)·몸 들썩(bob)마다 +5
    for(const x of c.ev){
      if((x==='pump'||x==='bob')&&t-lastClap>.42){lastClap=t;add(5);rm.cheer=Math.max(rm.cheer,.5);if(x==='pump'){if(R()<.5)e.say('짝짝짝!');e.snd('coin')}else{if(R()<.5)e.say('흔들흔들~');e.snd('tok')}}
      if(x==='up'&&t-lastClap>.42){lastClap=t;add(10);e.say('만세!');e.snd('good');rm.cheer=1}
    }
    // 3) 좌우로 천천히 흔들기: 기울기가 한쪽으로 넘어갈 때 +6 (터치면 좌우 번갈아 누를 때)
    if(Math.abs(lean)>.35){const sd=Math.sign(lean);if(sd!==swaySide&&t-swayT>.5){swaySide=sd;swayT=t;add(6,sd*.9);rm.cheer=Math.max(rm.cheer,.5)}}
    // 안내판: 2.4초마다 천천히 바뀜 (터치면 늘 박수 안내)
    const cu=e.touch?2:Math.floor(t/2.4)%3;sg.forEach((g,i)=>g.visible=i===cu);
    bal.forEach((m,i)=>{m.position.y=4.05+(i%2)*.22+Math.sin(t*1.7+i*.7)*.16;m.position.x=(i-3)*1.05+Math.sin(t*1.1+i)*.14});
    // 캐릭터: 손은 실제 동작을 따라가고, 몸은 좌우로 부드럽게 흔들(점프 없음)
    const pose=e.touch?{...c,yaw:0,lean:0,hand:[{x:-.85,y:lerp(.75,-1.15,u[0])},{x:.85,y:lerp(.75,-1.15,u[1])}]}:{...c,yaw:0};
    h.pose(pose,.42);
    const want=e.touch?(t-swayT<.5?(swaySide>0?-.22:.22):0):-cl(lean,-1,1)*.24;
    tiltZ=lerp(tiltZ,want,.18);h.b.rotation.z=tiltZ;
    h.position.y=Math.abs(Math.sin(t*2.4))*(live?.05:.02);
    sp.tick(dt);rm.tick(t,dt);
  };
  return S}},

// 4) 심호흡 릴랙스 — 팔을 올리며 들이마시고(4초), 내리며 후~ 내쉬기(4초)
{id:'breath',tag:'효도·쉬움',mood:'cozy',name:'심호흡 릴랙스',desc:'들이마시고 후~ 내쉬는 4·4 호흡',c:'#6f7fd6',unit:'점',time:60,cpu:[100,160,220],
 how:['들이마셔요 — 화면 동그라미가 커질 때 팔을 천천히 올려요 (4초)','후~ 내려요 — 동그라미가 작아질 때 팔을 천천히 내리며 숨을 내쉬어요 (4초)','팔을 안 올려도 숨만 따라 쉬면 점수가 올라요. 의자에 기대 편하게 하세요'],
 touch:'화면을 톡 누르며 숨을 들이마셔요. 안 눌러도 천천히 숨만 쉬어도 점수가 올라요',
 make(st,e){
  const rm=room(st,{wall:'#dbe7ff',wall2:'#c9dcfb',sofa:0x8f9be8});rug(st,11,8,0xd9e4ff,0xf6f9ff,-1);
  const sg=[sign('들이마셔요',.62,{bg:'#ffffff',fill:'#4053b8'}),sign('후~ 내려요',.62,{bg:'#ffffff',fill:'#4053b8'})];
  sg.forEach(g=>{g.position.set(0,3.3,-1.5);g.visible=false;st.add(g)});
  // 숨쉬는 동그라미: 4초에 걸쳐 커지고, 4초에 걸쳐 작아진다
  const orb=new T.Group();orb.position.set(0,3.0,-2.1);st.add(orb);
  const oM=Lam({color:0xbfd7ff,emissive:0x7f9fff,emissiveIntensity:.4,transparent:true,opacity:.85});
  put(orb,'s',oM,[0,0,0],.55);
  const rgM=Lam({color:0xffffff,emissive:0xbfd7ff,emissiveIntensity:.5,transparent:true,opacity:.75});
  put(orb,new T.TorusGeometry(1,.04,8,48),rgM,[0,0,0],.64);
  // 시범 인형: 숨에 맞춰 팔을 천천히 올렸다 내린다 (큰 그림 안내)
  const gd=figure(st,.92,0xffc978,{glow:.42,hand:0xfff2a8});gd.position.set(1.75,0,-.2);
  const h=hero(e.kind,-1);h.position.set(-.5,0,.9);st.add(h);
  const bb=[];for(let i=0;i<10;i++)bb.push({m:put(st,'s',Lam({color:0xffffff,emissive:0xbfd7ff,emissiveIntensity:.4,transparent:true,opacity:.55}),[(i*1.9)%7-3.5,.4+((i*2.3)%4),-3-(i%2)*1.5],.07+(i%3)*.03),v:.12+(i%4)*.05});
  const sp=sparks(st);let tm=0,ph=-1,maxB=0,minB=9,tapN=0,init=0;
  const S={score:0,cam:[0,3.35,6.6,0,1.95,0]};
  S.tick=(dt,t,c)=>{
    const live=c.live;if(live)tm+=dt;
    const u=[upOf(c.hand[0].y),upOf(c.hand[1].y)],both=Math.min(u[0],u[1]);
    const tc=tm%8,inh=tc<4,f=inh?ease(tc/4):ease((8-tc)/4);
    if(live){
      if(!init){init=1;e.say('들이마셔요')}
      const nph=inh?0:1;
      if(nph!==ph){
        if(ph===1&&nph===0){                       // 8초 한 바퀴 성공: 숨만 쉬어도 20점, 팔을 따라갔으면 더
          const up=e.touch?tapN>0:maxB>.45,dn=up&&(e.touch||minB<.4);
          S.score+=20+(up?12:0)+(dn?8:0);maxB=0;minB=9;tapN=0;
          e.say(warmer());e.snd('good');rm.cheer=.8;sp.burst(R()<.5?-.6:.6,2.3,.5,.8);
        }else if(nph===1){e.say('후~ 내려요');e.snd('mu5')}
        ph=nph;
      }
      if(inh){maxB=Math.max(maxB,both);if(e.touch&&c.ev.includes('pump')&&tapN<3){tapN++;S.score+=4;e.snd('tok')}}
      else minB=Math.min(minB,both);
    }
    sg.forEach((g,i)=>g.visible=i===(inh?0:1));
    orb.scale.setScalar(.78+f*.72);orb.position.y=3.0+Math.sin(t*.8)*.06;
    rgM.opacity=.45+f*.4;
    gd.set([-1.05,lerp(.75,-1.15,f),1.05,lerp(.75,-1.15,f)]);
    bb.forEach((q,i)=>{q.m.position.y+=q.v*dt;if(q.m.position.y>5.2){q.m.position.y=.2;q.m.position.x=((i*1.9+dt*3)%7)-3.5}});
    const pose=e.touch?{...c,yaw:0,lean:0,hand:[{x:-1.0,y:lerp(.75,-1.15,f)},{x:1.0,y:lerp(.75,-1.15,f)}]}:{...c,yaw:0};
    h.pose(pose,.38);h.position.y=Math.sin(t*1.3)*.022;
    sp.tick(dt);rm.tick(t,dt);
  };
  return S}}
];
