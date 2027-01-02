// stretch.js — 온가족 전신 스트레칭 · 가벼운 동작 5종목 (2027-01-02 전신 업그레이드 + 목 운동 + 레트로 리듬 체조)
// 안전 원칙: 급한 점프 0 · 고강도 달리기 0 · 천천히 편하게. 손 높이·좌우 기울기·숙이기·다리 들기·몸 들썩임을 읽는다.
// 카메라(pose.js)·터치·TV 네 컷 원격 칸(좌우 기울기 aL/aR·x·run·j) 모두 같은 몸 동작 값으로 조작된다.
import {T,Lam,put,rbox,plain,figure,hero,room} from './world.js';
import {rug} from './sports.js';
import {glow} from './park.js';
const cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI;
// 손 높이(어깨 기준·화면 아래가 +) → 팔을 든 정도 0(내림)~1(머리 위)
const upOf=y=>cl((.3-(y??.9))/.9,0,1);
// 좌우로 몸을 기울인 정도(− 왼쪽, + 오른쪽): 화면 기준 몸 중심 이동(lean) + 어깨가 엉덩이보다 기운 각도(roll)
const bendOf=c=>{const ln=c.lean||0,ro=-(c.roll||0)*1.8;return cl(Math.abs(ln)>=Math.abs(ro)?ln:ro,-1.5,1.5)};
const WARM=['시원하다~','최고예요!','아주 좋아요!','몸이 가볍다~','기분 좋아~','참 잘했어요'];
const WARM2=['천천히~ 참 좋아요','숨이 편해졌어요','몸이 부드러워졌어요','아주 잘하고 있어요'];
let warmI=-1;const warmer=(A=WARM)=>{let i;do i=R()*A.length|0;while(i===warmI&&A.length>1);warmI=i;return A[i]};
const sign=(s,size,o)=>plain(s,size,{w:900,...o});

// 반짝이: 동작을 해내면 팡 터지는 작은 색별
function sparks(st,n=14){
  const ms=[],vs=[];
  for(let i=0;i<n;i++){ms.push(put(st,'s',Lam({color:[0xffe066,0xff9db8,0x9fe6d8,0xfff6d8][i%4],emissive:0xffd24a,emissiveIntensity:.3}),[0,-9,0],.1));vs.push({vx:0,vy:0,vz:0,l:0})}
  return{burst(x,y,z,p=1){ms.forEach((m,i)=>{const a=R()*PI*2,b=R()*PI,sp=(1.4+R()*2)*p;vs[i]={vx:Math.cos(a)*sp*.7,vy:Math.abs(Math.sin(b))*sp*1.6+1,vz:Math.sin(a)*sp*.25,l:1};m.visible=true;m.position.set(x,y,z);m.scale.setScalar(.06+R()*.07)})},
    tick(dt){ms.forEach((m,i)=>{const q=vs[i];if(q.l<=0)return;q.l-=dt*1.05;if(q.l<=0){m.visible=false;m.position.y=-9;return}q.vy-=4.2*dt;m.position.x+=q.vx*dt;m.position.y+=q.vy*dt;m.position.z+=q.vz*dt;m.scale.setScalar(Math.max(.01,.12*q.l))})}}
}
// 글씨를 몰라도 무슨 동작인지 보이게: 위로 향하는 노란 화살표 그림 (rotation.z=PI 면 아래로)
function arrow(st,color=0xffd35a){const g=new T.Group(),m=Lam({color,emissive:color,emissiveIntensity:.3});put(g,'c',m,[0,-.2,0],[.2,.8,.2]);put(g,'k',m,[0,.45,0],[.5,.5,.5]);st.add(g);return g}
// 숨쉬는 동그라미처럼 천천히 오르내리는 0~1 곡선
const ease=u=>u<=0?0:u>=1?1:.5-.5*Math.cos(PI*u);
// 터치: 톡 누르면 0.4초에 걸쳐 올라가 1.6초쯤 유지되고 0.5초에 걸쳐 내려온다
const touchPulse=(up=.4,hold=1.6,down=.5)=>{let E=-9,U=0;return{tap(t){E=t+hold},step(dt,t){U=cl(U+(t<E?dt/up:-dt/down),0,1)},u:()=>U}};

export const STRETCH=[
// 1) 전신 기지개 인사 — 위로 쭉 기지개 ↔ 허리를 살짝 숙여 인사하기 번갈아 (팔만 계속 들지 않는다!)
{id:'stretch',tag:'효도·쉬움',mood:'cozy',name:'전신 기지개 인사',desc:'위로 쭉 기지개, 허리 숙여 인사',c:'#e98b3c',unit:'점',time:30,cpu:[40,70,100],
 how:['양팔을 하늘로 쭉— 올려 기지개를 켜요. 1초쯤 그대로 있어요','이번엔 허리를 천천히 살짝 숙여 인사해요. 윗몸이 내려가면 돼요','위로 → 인사 → 위로 → 인사 번갈아 해요. 어깨가 아프지 않게 편하게!'],
 touch:'화면을 톡 누르면 양팔이 위로 올라가 기지개! 화면을 아래로 쓸어내리면 허리 숙여 인사해요',
 make(st,e){
  const rm=room(st,{wall:'#ffe3bd',wall2:'#ffd49e',sofa:0xe98b3c});rug(st,11,8,0xffd9a6,0xfff1dc,-1);
  // 해꽃: 기지개를 켤 때마다 꽃잎이 하나씩 피어 오른다
  const sun=new T.Group();sun.position.set(0,3.65,-2.4);st.add(sun);
  put(sun,'s',Lam({color:0xffe066,emissive:0xffc93a,emissiveIntensity:.4}),[0,0,0],[.4,.4,.1]);
  const dimM=Lam({color:0xffedd0,emissive:0xffc48a,emissiveIntensity:.12}),litM=Lam({color:0xff9db8,emissive:0xff6f95,emissiveIntensity:.5}),PET=[];
  for(let i=0;i<8;i++){const a=i/8*PI*2;PET.push(put(sun,'s',dimM,[Math.cos(a)*.6,Math.sin(a)*.6,-.04],[.22,.22,.08],[0,0,a]))}
  const sg=[sign('위로 쭉— 기지개!',.6,{bg:'#fff7e6',fill:'#b0501f'}),sign('허리 숙여 안녕!',.6,{bg:'#fff7e6',fill:'#0f6b63'})];
  sg.forEach(g=>{g.position.set(0,3.25,-1.5);g.visible=false;st.add(g)});
  const arU=[arrow(st),arrow(st)];arU[0].position.set(-1.5,2.5,-.8);arU[1].position.set(1.5,2.5,-.8);
  const arD=arrow(st,0x7fd6c8);arD.position.set(0,2.55,-.8);arD.rotation.z=PI;
  const h=hero(e.kind,-1);h.position.set(0,0,.9);st.add(h);
  const sp=sparks(st),ta=touchPulse();let idx=0,hold=0,other=0,gap=0,tp=0,init=0,bloom=0,pet=0,hi=0,lastAct='';
  const S={score:0,cam:[0,3.35,6.6,0,1.95,0]};
  const show=i=>{sg.forEach((g,k)=>g.visible=k===i);arU.forEach(a=>a.visible=i===0);arD.visible=i===1};
  const cue=i=>{idx=i;hold=0;other=0;tp=0;show(i)};
  S.tick=(dt,t,c)=>{
    const live=c.live;let uL=upOf(c.hand[0].y),uR=upOf(c.hand[1].y);
    if(e.touch){if(c.ev&&c.ev.includes('pump'))ta.tap(t);ta.step(dt,t);const q=ta.u();uL=uR=q}
    const both=Math.min(uL,uR),bow=!!c.duck||(c.rise??0)<-.18,up=both>.5;
    if(live){
      if(!init){init=1;cue(0);e.say('위로 쭉— 기지개!');e.snd('tok')}
      if(gap>0)gap-=dt;
      else{
        tp+=dt;let ok=false;
        if(idx===0){
          if(up&&lastAct!=='up'){hold+=dt;other=0;if(hold>=.75)ok=true}else hold=Math.max(0,hold-dt*2);
          if(!ok&&bow&&!up&&lastAct!=='bow'){other+=dt;if(other>.5){const o=Math.min(other,.7);cue(1);hold=o;e.say('허리 숙여 안녕!');e.snd('tok')}}else if(!bow)other=0;
        }else{
          if(bow&&lastAct!=='bow'){hold+=dt;other=0;if(hold>=.45)ok=true}else hold=Math.max(0,hold-dt*2);
          if(!ok&&up&&!bow&&lastAct!=='up'){other+=dt;if(other>.5){const o=Math.min(other,.85);cue(0);hold=o;e.say('위로 쭉— 기지개!');e.snd('tok')}}else if(!up)other=0;
        }
        if(ok){
          S.score+=14;bloom=1;pet=Math.min(8,pet+1);gap=.45;lastAct=idx===0?'up':'bow';
          e.say(idx===0?warmer():warmer(['안녕! 허리 시원~','인사 최고!','천천히 잘했어요']));e.snd(idx===0?'good':'win');
          rm.cheer=1.1;sp.burst(idx===0?0:0,idx===0?2.5:2.0,.6,idx===0?1:.8);
          cue(1-idx);e.snd('tok');
        }else if(tp>7){tp=0;e.say('천천히~ '+(idx===0?'양팔 위로':'허리 숙여'));
        }
      }
    }
    sg.forEach((g,k)=>g.visible=k===idx&&(live||!init));
    arU.forEach((a,i)=>{a.visible=idx===0&&live;a.position.y=2.5+Math.sin(t*2.1+i*1.6)*.1});
    arD.visible=idx===1&&live;arD.position.y=2.55+Math.sin(t*2.1)*.1;
    // 해꽃
    PET.forEach((m,i)=>{const on=i<pet||bloom>.4;if(m.material!==(on?litM:dimM))m.material=on?litM:dimM});
    bloom=Math.max(0,bloom-dt*.7);sun.rotation.z+=dt*.18;sun.scale.setScalar(1+bloom*.3+Math.sin(t*1.5)*.02);
    // 캐릭터
    const pose=e.touch?{...c,yaw:0,lean:0,hand:[{x:-1.05,y:lerp(.75,-1.15,uL)},{x:1.05,y:lerp(.75,-1.15,uR)}]}:{...c,yaw:0};
    h.pose(pose,.42);h.position.y=Math.sin(t*1.6)*.025;
    if(!e.touch&&!c.duck)h.b.rotation.x=lerp(h.b.rotation.x,cl((-(c.rise||0))*1.1,0,.45),.25);
    sp.tick(dt);rm.tick(t,dt);
  };
  S.dbg=()=>({idx,hold:+hold.toFixed(2),other:+other.toFixed(2),gap:+gap.toFixed(2),tp:+tp.toFixed(2)});
  return S}},

// 2) 옆구리·허리·목 살랑 풀기 — 목(왼쪽·오른쪽·끄덕) → 옆구리(왼·오른) → 허리 숙여 다리 뒤쪽
{id:'shoulder',tag:'효도·쉬움',mood:'cozy',name:'옆구리·허리·목 살랑 풀기',desc:'목·옆구리·허리·다리 뒤쪽 천천히',c:'#d96f95',unit:'점',time:30,cpu:[45,80,115],
 how:['목을 천천히 왼쪽, 오른쪽으로 살랑 기울이고 살살 끄덕여요 (급하게 꺾지 마세요)','이번엔 왼쪽·오른쪽 옆구리를 살랑 기울였다가, 허리를 숙여 다리 뒤쪽을 펴요','안내판에 뜬 동작을 천천히~ 따라 하면 돼요. 차례를 놓쳐도 다음으로 넘어가요'],
 touch:'왼쪽·오른쪽을 톡 누르면 목과 옆구리를 그쪽으로 살랑! 화면을 아래로 쓸어내리면 목을 끄덕이거나 허리를 숙여요',
 make(st,e){
  const rm=room(st,{wall:'#e2f4ec',wall2:'#cfeee1',sofa:0xd96f95});rug(st,11,8,0xbfe9df,0xf3fffb,-1);
  const CUE=[
   {t:'목 천천히 왼쪽!',say:'목을 천천히 왼쪽으로',kind:'neck',sd:-1},
   {t:'목 천천히 오른쪽!',say:'목을 천천히 오른쪽으로',kind:'neck',sd:1},
   {t:'목 살살 끄덕!',say:'고개를 살살 끄덕여요',kind:'nod'},
   {t:'왼쪽 옆구리 살랑~',say:'왼쪽 옆구리를 살랑',kind:'side',sd:-1},
   {t:'오른쪽 옆구리 살랑~',say:'오른쪽 옆구리를 살랑',kind:'side',sd:1},
   {t:'허리 숙여 다리 뒤쪽~',say:'허리를 숙여 다리 뒤쪽을 펴요',kind:'fold'}];
  const sg=CUE.map((q,i)=>sign(q.t,.56,{bg:'#fff7e6',fill:i<3?'#8a4308':'#0f6b63'}));
  sg.forEach(g=>{g.position.set(0,3.2,-1.5);g.visible=false;st.add(g)});
  const slow=sign('천천히~ 서두르지 마세요',.32,{bg:'#ffffff',fill:'#a0405f'});slow.position.set(0,3.95,-1.5);st.add(slow);
  const arL=arrow(st,0xffb0c9),arR=arrow(st,0xffb0c9),arD=arrow(st,0x7fd6c8);
  arL.position.set(-1.6,2.5,-.8);arR.position.set(1.6,2.5,-.8);arD.position.set(0,2.55,-.8);arD.rotation.z=PI;
  const h=hero(e.kind,-1);h.position.set(0,0,.9);st.add(h);
  const sp=sparks(st),ta=touchPulse();let ti=0,hold=0,gap=0,gapSay=false,tp=0,init=0,hint=0,tTap=[-9,-9],tSide=0,bendT=0,nodT=0,foldT=0;
  const S={score:0,cam:[0,3.35,6.5,0,1.95,0]};
  const showCue=()=>{sg.forEach((g,i)=>g.visible=i===ti);const q=CUE[ti];arL.visible=q.sd===-1;arR.visible=q.sd===1;arD.visible=q.kind==='nod'||q.kind==='fold'};
  S.tick=(dt,t,c)=>{
    const live=c.live,bend=bendOf(c);
    if(e.touch){
      if(c.ev&&c.ev.includes('pump')){const s=c.tapSide>=0?c.tapSide:0;tTap[s]=t;tSide=s?1:-1;ta.tap(t)}
      ta.step(dt,t);
      const age=Math.min(t-tTap[0],t-tTap[1]);
      bendT+=(((t-tTap[tSide<0?0:1]<.9)?tSide:0)-bendT)*Math.min(1,dt*5);
    }else{
      bendT+=(cl(bend,-1.2,1.2)-bendT)*Math.min(1,dt*6);
    }
    const bow=!!c.duck||(c.rise??0)<-.24;
    const nodHit=e.touch?!!c.duck:((c.ev&&c.ev.includes('bob'))||(c.rise??0)<-.07||!!c.duck);
    if(live){
      if(!init){init=1;ti=0;showCue();e.snd('tok');e.say(CUE[0].say)}
      if(gap>0){gap-=dt;if(gap<=0&&gapSay){gapSay=false;e.say(CUE[ti].say)}}
      else{
        tp+=dt;const q=CUE[ti];let ok=false;
        if(q.kind==='neck')ok=e.touch?(t-tTap[q.sd<0?0:1]<.85&&Math.abs(bendT+ -q.sd)<1.2):(bend*q.sd>.26);
        else if(q.kind==='side')ok=e.touch?(t-tTap[q.sd<0?0:1]<.85):(bend*q.sd>.5&&!bow);
        else if(q.kind==='nod')ok=nodHit;
        else ok=bow;
        if(ok)hold+=dt;else hold=Math.max(0,hold-dt*2.5);
        if(hold>=(q.kind==='side'?.42:q.kind==='fold'?.42:.3)){
          S.score+=15;gap=.45;tp=0;hold=0;hint=0;
          e.say(warmer());e.snd(q.kind==='fold'?'win':'good');rm.cheer=1;
          sp.burst(q.sd===-1?-1.1:q.sd===1?1.1:0,q.kind==='fold'?1.9:2.3,.5);
          ti=(ti+1)%CUE.length;showCue();e.snd('tok');gapSay=true;
        }else if(tp>6.5){tp=0;hold=0;e.say('천천히~ '+CUE[ti].t);ti=(ti+1)%CUE.length;showCue();e.snd('tok');gap=.1;gapSay=true}
      }
    }
    const q=CUE[ti],bob=Math.sin(t*2.2)*.1;showCue();arL.position.y=arR.position.y=2.5+bob;arD.position.y=2.55-bob;
    slow.scale.setScalar(1+Math.sin(t*2.4)*.03);slow.visible=live;
    const pose=e.touch?{...c,yaw:0,lean:0,hand:[{x:-.85,y:.75},{x:.85,y:.75}]}:{...c,yaw:0};
    h.pose(pose,.42);h.position.y=Math.sin(t*1.6)*.025;
    const want=cl(-bendT*.3,-.42,.42);h.b.rotation.z=lerp(h.b.rotation.z,want,.2);
    if(!e.touch&&c.duck)h.b.rotation.z=lerp(h.b.rotation.z,0,.3);
    sp.tick(dt);rm.tick(t,dt);
  };
  S.dbg=()=>({ti,hold,gap,tp});
  return S}},

// 3) 팔다리 행진 & 배 트위스트 — 제자리 행진 + 몸통 좌우 트위스트 + 손인사
{id:'wave',tag:'효도·쉬움',mood:'cozy',name:'팔다리 행진 & 배 트위스트',desc:'제자리 행진, 몸통 트위스트, 손인사',c:'#2f9e96',unit:'점',time:30,cpu:[60,100,140],
 how:['제자리에서 한 발씩 살살 걸어요 — 무릎을 번갈아 들거나 몸이 들썩이면 한 걸음!','몸통을 왼쪽·오른쪽으로 살랑 돌려요. 어깨가 기울거나 몸이 돌아가면 트위스트!','손을 들어 흔들면 손인사! 어느 동작이든 리듬을 타면 점수가 쑥쑥 올라요'],
 touch:'왼쪽·오른쪽을 번갈아 톡톡 누르면 제자리 행진과 트위스트! 위로 쓸어올리면 손인사예요',
 make(st,e){
  const rm=room(st,{wall:'#ffe1ea',wall2:'#ffd0df',sofa:0x5bbfb5});rug(st,11,8,0xffe3ec,0xfff8fb,-1);
  const sg=[sign('제자리 행진!',.6,{bg:'#fff7e6',fill:'#0f6b63'}),sign('몸통 트위스트!',.6,{bg:'#fff7e6',fill:'#8a4308'}),sign('손인사 흔들~',.6,{bg:'#fff7e6',fill:'#b0405f'})];
  sg.forEach(g=>{g.position.set(0,3.25,-1.5);g.visible=false;st.add(g)});
  const bal=[];for(let i=0;i<7;i++){const m=put(st,'s',i%2?0xffd35a:0xff9db8,[(i-3)*1.05,4.15+(i%2)*.22,-2.7],[.26,.3,.26]);m.userData=i;bal.push(m)}
  const h=hero(e.kind,-1);h.position.set(0,0,.9);st.add(h);
  const sp=sparks(st);let pU=[0,0],edgeT=[-9,-9],twT=-9,twDir=0,twAnim=0,stepT=0,stepSide=0,lastStep=-9,lastWave=-9,lastTwist=-9,warmAt=30,taP=touchPulse(),tapLast=-9,tapSide=0;
  const S={score:0,cam:[0,3.35,6.5,0,1.95,0]};
  S.tick=(dt,t,c)=>{
    const live=c.live,lean=c.lean||0,yaw=c.yaw||0;
    let u=[upOf(c.hand[0].y),upOf(c.hand[1].y)];
    if(e.touch){if(c.ev&&c.ev.includes('pump'))taP.tap(t);taP.step(dt,t);const q=taP.u();u=[q,q]}
    const add=(pts,x,snd='coin')=>{if(!live)return;S.score+=pts;sp.burst(x,2.3,.6,.7);e.snd(snd);if(S.score>=warmAt){warmAt=S.score+40;e.say(warmer());e.snd('win');rm.cheer=1}};
    if(live){
      // 1) 행진: 다리 들기(leg0/leg1) 또는 몸 들썩임(bob/hop) 이벤트
      if(!e.touch){
        let hit=-1;for(const x of (c.ev||[])){if(x==='leg0')hit=0;else if(x==='leg1')hit=1;else if((x==='bob'||x==='hop')&&hit<0)hit=stepSide?0:1}
        if(hit>=0&&t-lastStep>.34){lastStep=t;stepT=1;stepSide=hit;add(4,hit?1:-1,'tok');rm.cheer=Math.max(rm.cheer,.4);if(R()<.22)e.say('하나 둘!')}
      }
      // 2) 트위스트: 몸이 돌아간 방향(yaw) 또는 크게 기운 방향(lean)이 바뀔 때
      if(!e.touch){
        const d=Math.abs(yaw)>.2?Math.sign(yaw):Math.abs(lean)>.45?Math.sign(lean):0;
        if(d&&d!==twDir&&t-lastTwist>.55){twDir=d;lastTwist=t;twAnim=d;add(8,d*1.1,'good');e.say('트위스트!');rm.cheer=Math.max(rm.cheer,.7)}
      }
      // 3) 손인사: 양손이 머리 위로 올라오거나 위로 쓸어올리기
      if(!e.touch){
        for(let q=0;q<2;q++)if(u[q]>.55&&pU[q]<=.55&&t-edgeT[q]>.55){edgeT[q]=t;add(8,q?1.1:-1.1,'ok');e.say('안녕하세요~');rm.cheer=.7}
        if(u[0]>.8&&u[1]>.8&&t-lastWave>1.4){lastWave=t;add(8,0,'good');e.say('만세!');rm.cheer=1}
      }else{
        if(c.ev&&c.ev.includes('jump')&&t-lastWave>1.0){lastWave=t;add(10,0,'good');e.say('안녕하세요~');rm.cheer=1}
        if(c.ev&&c.ev.includes('pump')){
          const s=c.tapSide>=0?c.tapSide:0;
          if(t-lastStep>.3){lastStep=t;stepT=1;stepSide=s;add(4,s?1:-1,'tok')}
          if(s!==tapSide&&t-lastTwist>.45){lastTwist=t;tapSide=s;twAnim=s?1:-1;add(8,s?1.1:-1.1,'good');e.say('트위스트!');rm.cheer=.8}
        }
      }
      if(t-lastTwist>1.6)twAnim=lerp(twAnim,0,.08);
    }
    pU=u;
    const cu=e.touch?Math.floor(t/2.6)%2:Math.floor(t/2.6)%3;sg.forEach((g,i)=>g.visible=live&&i===cu);
    bal.forEach((m,i)=>{m.position.y=4.15+(i%2)*.22+Math.sin(t*1.7+i*.7)*.16;m.position.x=(i-3)*1.05+Math.sin(t*1.1+i)*.14});
    stepT=Math.max(0,stepT-dt*4.5);twAnim=lerp(twAnim,0,Math.min(1,dt*4));
    // 캐릭터: 카메라는 실제 동작(몸 돌림 yaw·기울기·손·다리)을 그대로, 터치면 행진·트위스트를 그려 준다
    let pose;
    if(e.touch){
      const sw=Math.sin(t*2.4+stepT*3)*Math.min(1,stepT+.3);
      pose={...c,yaw:0,lean:0,leg:stepT>.35?stepSide:-1,hand:[{x:-.9+sw*.25,y:.7-(u[0]>.5?-1.4:0)},{x:.9+sw*.25,y:.7-(u[1]>.5?-1.4:0)}]};
      h.pose(pose,.42);
      h.position.y=Math.abs(Math.sin(t*4.2))*Math.min(.12,.03+stepT*.09);
      h.b.rotation.z=lerp(h.b.rotation.z,cl(-twAnim*.22,-.3,.3),.2);
      if(twAnim)h.turn(twAnim*.45);
    }else{
      pose={...c,yaw:0};
      h.pose(pose,.42);
      if(stepT>.05)h.lift(stepSide,stepT*.65,.5);
      h.position.y=Math.sin(t*1.8)*.02+stepT*.05*Math.abs(Math.sin(t*12));
      h.b.rotation.z=lerp(h.b.rotation.z,-cl(lean,-1,1)*.24,.2);
      h.turn(cl(yaw,-.8,.8));
    }
    sp.tick(dt);rm.tick(t,dt);
  };
  S.dbg=()=>({stepSide,twAnim:+twAnim.toFixed(2),stepT:+stepT.toFixed(2)});
  return S}},

// 4) 배 호흡 & 무릎 살짝 — 4초 들이마시며 팔을 살짝 열기 → 4초 내쉬며 무릎 살짝 굽히기
{id:'breath',tag:'효도·쉬움',mood:'cozy',name:'배 호흡 & 무릎 살짝',desc:'4초 들이마시고 4초 내쉬는 배 호흡',c:'#6f7fd6',unit:'점',time:30,cpu:[50,85,120],
 how:['들이마셔요 (4초) — 편하게 서서 양팔을 옆으로 살짝 열고 배를 부풀려요','후~ 내쉬어요 (4초) — 배에 힘을 주고 무릎을 살짝 굽혀요. 윗몸이 살짝 내려가면 돼요','팔을 열고 무릎을 굽히면 보너스! 숨만 천천히 따라 쉬어도 점수가 올라요'],
 touch:'들이마실 때 화면을 톡 누르면 팔이 옆으로 열려요. 내쉴 때 아래로 쓸어내리면 무릎이 살짝 굽어요',
 make(st,e){
  const rm=room(st,{wall:'#dbe7ff',wall2:'#c9dcfb',sofa:0x8f9be8});rug(st,11,8,0xd9e4ff,0xf6f9ff,-1);
  const sg=[sign('들이마셔요 — 팔을 살짝 열어요',.5,{bg:'#ffffff',fill:'#4053b8'}),sign('후~ 내쉬어요 — 무릎 살짝',.5,{bg:'#ffffff',fill:'#4053b8'})];
  sg.forEach(g=>{g.position.set(0,3.42,-1.5);g.visible=false;st.add(g)});
  const orb=new T.Group();orb.position.set(0,2.75,-2.1);st.add(orb);
  const oM=Lam({color:0xbfd7ff,emissive:0x7f9fff,emissiveIntensity:.4,transparent:true,opacity:.85});put(orb,'s',oM,[0,0,0],.5);
  const rgM=Lam({color:0xffffff,emissive:0xbfd7ff,emissiveIntensity:.5,transparent:true,opacity:.75});put(orb,new T.TorusGeometry(1,.04,8,48),rgM,[0,0,0],.58);
  const arO=[arrow(st,0xffb0c9),arrow(st,0xffb0c9)];arO[0].position.set(-1.5,2.5,-.8);arO[0].rotation.z=PI/2;arO[1].position.set(1.5,2.5,-.8);arO[1].rotation.z=-PI/2;
  const arD=arrow(st,0x7fd6c8);arD.position.set(0,2.45,-.8);arD.rotation.z=PI;
  const gd=figure(st,.9,0xffc978,{glow:.42,hand:0xfff2a8});gd.position.set(1.9,0,-.2);
  const h=hero(e.kind,-1);h.position.set(-.5,0,.9);st.add(h);
  const bb=[];for(let i=0;i<10;i++)bb.push({m:put(st,'s',Lam({color:0xffffff,emissive:0xbfd7ff,emissiveIntensity:.4,transparent:true,opacity:.55}),[(i*1.9)%7-3.5,.4+((i*2.3)%4),-3-(i%2)*1.5],.07+(i%3)*.03),v:.12+(i%4)*.05});
  const sp=sparks(st),taO=touchPulse();let tm=0,ph=-1,hiB=false,exB=false,init=0,inhT=0,exT=0,openA=0,kneeA=0;
  const S={score:0,cam:[0,3.35,6.6,0,1.95,0]};
  S.tick=(dt,t,c)=>{
    const live=c.live;if(live)tm+=dt;
    const u=[upOf(c.hand[0].y),upOf(c.hand[1].y)];
    const tc=tm%8,inh=tc<4,f=inh?ease(tc/4):ease((8-tc)/4);
    // 팔을 옆으로 열었나: 양손이 어깨 바깥쪽으로 멀리, 머리 위는 아님
    let opened=false,knees=false;
    if(e.touch){if(c.ev&&c.ev.includes('pump'))taO.tap(t);taO.step(dt,t);opened=taO.u()>.6;knees=!!c.duck}
    else{
      opened=Math.abs(c.hand[0].x)>1.0&&Math.abs(c.hand[1].x)>1.0&&c.hand[0].y>-.55&&c.hand[1].y>-.55;
      knees=!!c.duck||(c.rise??0)<-.07;
    }
    if(live){
      if(!init){init=1;e.say('들이마셔요');e.snd('tok')}
      const nph=inh?0:1;
      if(nph!==ph){
        if(ph===1&&nph===0){                       // 8초 한 바퀴: 숨만 쉬어도 18점
          S.score+=18;e.say(warmer());e.snd('good');rm.cheer=.8;sp.burst(R()<.5?-.6:.6,2.3,.5,.8);
        }else if(nph===1){e.say('후~ 내쉬어요');e.snd('mu5');hiB=false;exB=false}
        ph=nph;inhT=0;exT=0;openA=0;kneeA=0;
      }
      if(inh){
        inhT+=dt;if(opened&&!hiB&&inhT>.4){hiB=true;S.score+=8;e.say('배로 숨을 크게~');e.snd('good');sp.burst(-1.1,2.15,.5,.7);openA=1}
        if(e.touch&&c.ev&&c.ev.includes('jump')&&!hiB){hiB=true;S.score+=8;e.say('배로 숨을 크게~');e.snd('good');openA=1}
      }else{
        exT+=dt;if(knees&&!exB&&exT>.3){exB=true;S.score+=8;e.say('무릎 살짝 굽히고 후~');e.snd('good');sp.burst(1.1,2.0,.5,.7);kneeA=1}
      }
    }
    sg.forEach((g,i)=>g.visible=live&&i===(inh?0:1));
    arO.forEach(a=>a.visible=live&&inh);arD.visible=live&&!inh;arO[0].position.x=-1.45-f*.25;arO[1].position.x=1.45+f*.25;
    orb.scale.setScalar(.8+f*.7);orb.position.y=2.78+Math.sin(t*.8)*.06;rgM.opacity=.45+f*.4;
    gd.set([lerp(-1.05,-1.85,f),lerp(.75,.35,f),lerp(1.05,1.85,f),lerp(.75,.35,f)]);gd.position.y=-kneeA*.12*f;gd.scale.y=.9-kneeA*.04;
    bb.forEach((q,i)=>{q.m.position.y+=q.v*dt;if(q.m.position.y>5.2){q.m.position.y=.2;q.m.position.x=((i*1.9+dt*3)%7)-3.5}});
    openA=Math.max(0,openA-dt*.5);kneeA=Math.max(0,kneeA-dt*.5);
    let pose;
    if(e.touch){const o=taO.u(),kb=c.duck?1:0;pose={...c,yaw:0,lean:0,hand:[{x:-lerp(.85,1.55,o),y:lerp(.75,-.1,o)},{x:lerp(.85,1.55,o),y:lerp(.75,-.1,o)}]};h.pose(pose,.38);h.b.position.y-=kb*.12;}
    else{pose={...c,yaw:0};h.pose(pose,.38)}
    h.position.y=Math.sin(t*1.3)*.022;
    sp.tick(dt);rm.tick(t,dt);
  };
  S.dbg=()=>({ph,tm:+tm.toFixed(1),hiB,exB});
  return S}},

// 5) 레트로 리듬 체조 — 한쪽 무릎 굽히고 양팔을 아래로 톡톡! 추억의 리듬 체조 (30초 유산소)
{id:'retro',tag:'효도·쉬움',mood:'fun',name:'레트로 리듬 체조',desc:'한쪽 무릎 굽히고 양팔 톡톡! 추억의 리듬 체조',c:'#d6336c',unit:'점',time:30,cpu:[80,140,200],
 how:['한쪽 무릎을 살짝 접고 양팔을 아래로 뻗어 리듬을 타요. 좌우로 번갈아 폴짝폴짝!','양팔을 아래에서 톡톡 흔들거나 몸을 들썩여도 한 박자! 다리를 번갈아 들면 더 신나요','무릎은 편하게, 좋아하는 노래처럼 신나게! 30초면 끝나요'],
 touch:'화면 왼쪽·오른쪽을 번갈아 톡톡 누르면 한쪽 무릎을 굽히고 양팔을 톡톡! 위로 쓸어올리면 한 번 더 신나게!',
 make(st,e){
  const rm=room(st,{wall:'#3a1560',wall2:'#532080',sofa:0xd6336c});rug(st,11,8,0x7a2fd0,0x2a1048,-1);
  // 네온 댄스 바닥 칸: 박자에 맞춰 반짝반짝
  const tiles=[];for(let i=0;i<9;i++){const z=-2.2+Math.floor(i/3)*1.7,x=(i%3-1)*2.2;const m=put(st,rbox(1.9,.06,1.4,.12),Lam({color:[0xff3d9a,0x35e0ff,0xffd23e][i%3],emissive:[0xff3d9a,0x35e0ff,0xffd23e][i%3],emissiveIntensity:.3}),[x,.03,z]);tiles.push(m)}
  // 디스코 볼 + 회전 스포트라이트
  const ball=new T.Group();ball.position.set(0,4.35,-2.6);st.add(ball);put(ball,'s',Lam({color:0xe6ecff,metalness:.75,roughness:.15,emissive:0x9fb4ff,emissiveIntensity:.45}),[0,0,0],.5);glow(ball,0xbfd0ff,[0,0,0],3.4,.6);
  const spots=[[-2.9,0xff3d9a],[0,0x35e0ff],[2.9,0xffd23e]].map(([x,c])=>{const g=glow(st,c,[x,3.3,-1.6],3.2,.5);g.x0=x;return g});
  const sg=[sign('한쪽 무릎 굽히고 양팔 톡톡!',.52,{bg:'#fff2fa',fill:'#b0185c'}),sign('좌우로 번갈아 둠칫둠칫!',.52,{bg:'#fff2fa',fill:'#8a3f00'}),sign('레트로 리듬 타임~',.52,{bg:'#fff2fa',fill:'#0f5f8a'})];
  sg.forEach(g=>{g.position.set(0,3.32,-1.5);g.visible=false;st.add(g)});
  const h=hero(e.kind,-1);h.position.set(0,0,.9);st.add(h);
  const sp=sparks(st);let last=-9,beat=0,side=0,combo=0,best=0,poseT=0,tSide=0,duckPrev=false,duckT=-9;
  const S={score:0,cam:[0,3.35,6.7,0,1.95,0],bars:null};
  const onBeat=(sd)=>{
    if(!S.live)return;
    side=sd?1:0;
    beat++;combo++;best=Math.max(best,combo);poseT=1;tSide=side;
    const pts=5+Math.min(5,Math.floor(combo/5));S.score+=pts;
    sp.burst(side?1.15:-1.15,2.25,.6,.9);rm.cheer=1;e.snd('coin');
    if(beat%8===0){e.say(['좋아! 리듬 타자!','레트로~ 멋져!','신난다! 한 바퀴!'][R()*3|0]);e.snd('win')}
    else if(beat%4===0)e.say('둠칫 둠칫!');
  };
  S.tick=(dt,t,c)=>{
    const live=c.live;S.live=live;
    if(live){
      if(e.touch){
        for(const x of (c.ev||[])){
          if(x==='pump'&&t-last>.3){last=t;onBeat(c.tapSide>=0?c.tapSide:(side^1))}
          else if(x==='jump'&&t-last>.3){last=t;onBeat(side^1)}
        }
      }else{
        for(const x of (c.ev||[])){
          if(t-last<=.3)break;
          if(x==='leg0'){last=t;onBeat(0)}
          else if(x==='leg1'){last=t;onBeat(1)}
          else if(x==='bob'||x==='hop'||x==='jump'){last=t;onBeat(side^1)}
          else if(x==='pump'){last=t;onBeat(c.hand[0].y>c.hand[1].y?0:1)}
        }
        // 무릎을 굽혔다 펴는 리듬(살짝 앉았다 일어나기)
        const cr=!!c.duck||(c.rise??0)<-.12;
        if(cr&&!duckPrev&&t-last>.3){last=t;onBeat(side^1)}
        duckPrev=cr;
      }
      if(t-last>1.5)combo=0;
    }
    poseT=Math.max(0,poseT-dt*5);
    const pulse=poseT, nb=Math.abs(Math.sin(t*5.8));
    // 무대 연출: 박자에 맞춰 네온·스포트라이트·디스코 볼 반짝
    tiles.forEach((m,i)=>m.material.emissiveIntensity=.22+Math.max(0,pulse)*.9*(i%2===side?1:.55)+nb*.08);
    ball.rotation.y+=dt*(1.2+pulse*4);ball.scale.setScalar(1+pulse*.15);
    spots.forEach((g,i)=>{g.material.opacity=.32+pulse*.4*(i===side?1:.6);g.position.x=g.x0+Math.sin(t*1.3+i*2)*.6});
    const cu=beat%8<3?0:beat%8<6?1:2;sg.forEach((g,i)=>g.visible=live&&i===cu);
    // 캐릭터
    if(e.touch){
      const sw=Math.sin(t*9.5+side*PI);
      const pose={...c,yaw:0,lean:0,leg:pulse>.25?tSide:-1,hand:[{x:-1.0-sw*.25,y:.55-sw*.35},{x:1.0-sw*.25,y:.55-sw*.35}]};
      h.pose(pose,.45);
      h.position.y=Math.abs(Math.sin(t*5.8))*Math.min(.14,.05+pulse*.1);
      h.b.rotation.z=lerp(h.b.rotation.z,(tSide?1:-1)*pulse*.16,.3);
    }else{
      const pose={...c,yaw:0};h.pose(pose,.45);
      if(pulse>.08)h.lift(tSide,pulse*.8,.5);
      h.position.y=Math.abs(Math.sin(t*5.8))*Math.min(.1,.03+pulse*.08);
      h.b.rotation.z=lerp(h.b.rotation.z,(tSide?1:-1)*pulse*.18-(c.lean||0)*.08,.25);
    }
    sp.tick(dt);rm.tick(t,dt);
  };
  S.dbg=()=>({beat,best,combo,poseT});
  S.by=()=>[Math.round(S.score)];
  return S}}
];
