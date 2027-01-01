// 휘두른 방향. 위로 똑바로면 0, 오른쪽으로 틀어지면 +
const angle=w=>Math.max(-1,Math.min(1,Math.atan2(w.dx,Math.max(Math.abs(w.dy),.55))+(w.h===1?.14:w.h===0?-.14:0)));
// 종목 여섯 개. 각각 make(stage, env) → {tick(dt,t,ctl), score, done, gauge}
import {T,M,Lam,figure,text3,put,rbox,shadow,tex,hero,room} from './world.js';
const V=T.Vector3,cl=T.MathUtils.clamp,R=Math.random,lerp=T.MathUtils.lerp;
// 팔을 빨리 움직일수록 큰 값(0~6). 흔든 횟수와 실제 손 빠르기를 같이 봐서 느리면 느리게, 빠르면 빠르게
export const effort=()=>{const q=[];let e=0,w=0;return{hit(t,k=1){q.push([t,k])},feed(t,ev){let h=0;for(const x of ev){const k=x==='leg0'||x==='leg1'?1.7:x==='bob'?1.3:x==='pump'?1:0;if(k){q.push([t,k]);h=1}}return h},get(t,dt,c){while(q.length&&t-q[0][0]>1.1)q.shift();const n=q.reduce((a,x)=>a+x[1],0)/1.1;e+=((c.energy||0)-e)*Math.min(1,dt*6);const lg=q.some(x=>x[1]>1),x=c.energy==null||lg||(c.energy===0&&e<.05)?n:n*.5+Math.max(0,e-1.3)*.5*.42;w+=(Math.min(6,x)-w)*Math.min(1,dt*7);return w}}};
export const rug=(st,w,d,c,c2,z=0)=>{const r=put(st,rbox(w,d,.1,1.2),c2,[0,.0,z],null,[-Math.PI/2,0,0]);const i=put(st,rbox(w-.8,d-.8,.1,.9),c,[0,.02,z],null,[-Math.PI/2,0,0]);return i};
const ring=(st,c)=>{const m=new T.Mesh(new T.TorusGeometry(1,.06,8,40),new T.MeshBasicMaterial({color:c}));st.add(m);m.visible=false;return m};

export const SPORTS=[
{id:'swim',name:'욕조 수영',desc:'다리로 첨벙첨벙',c:'#1277c9',unit:'m',race:300,max:60,cpu:[1.9,2.7,3.5],
 how:['제자리에서 다리를 번갈아 들면 발장구! 팔은 쉬어도 돼요','빨리 움직이면 빨리 가고, 천천히 움직이면 천천히 가요','다리가 화면에 안 나오면 몸을 좌우로 흔들흔들해도 나가요'],touch:'왼쪽 오른쪽을 번갈아 톡톡 누르세요',
 make(st,e){
  const rm=room(st,{wall:'#ffd1dc',wall2:'#ffbccb',sofa:0x6f56d9});
  const w=tex(512,512,(c)=>{c.fillStyle='#35b6f2';c.fillRect(0,0,512,512);c.strokeStyle='#a6e6ff';c.lineWidth=7;c.lineCap='round';for(let i=0;i<26;i++){const x=(i*197)%512,y=(i*131)%512,r=24+(i%4)*12;for(const dx of[-512,0,512])for(const dy of[-512,0,512]){c.beginPath();c.arc(x+dx,y+dy,r,.3+i,1.6+i);c.stroke()}}},2,3);
  put(st,new T.PlaneGeometry(10,22),Lam({map:w}),[0,.35,2],null,[-Math.PI/2,0,0]);
  for(const x of[-5.5,5.5])put(st,rbox(1.1,1.1,23,.5),0xffffff,[x,.35,2]);put(st,rbox(12,1.1,1.1,.5),0xffffff,[0,.35,-9]);
  const fl=[];for(const x of[-2.6,2.6])for(let i=0;i<16;i++)fl.push(put(st,'s',i%2?0xffffff:0xf0452f,[x,.4,-8+i*1.3],[.24,.24,.34]));
  const dk=[];for(let i=0;i<4;i++){const d=new T.Group();put(d,'s',0xffd62e,[0,.2,0],[.45,.34,.55]);put(d,'s',0xffd62e,[0,.7,.25],.3);put(d,'k',0xff8a1f,[0,.66,.6],[.12,.25,.08],[1.57,0,0]);d.position.set(i%2?3.9:-3.9,.4,-7+i*4.4);st.add(d);dk.push(d)}
  const h=hero(e.kind,1);h.shadow.visible=false;st.add(h);const foam=[];for(let i=0;i<14;i++)foam.push(put(st,'s',0xffffff,[0,-1,0],.12));
  const cad=effort();let v=0,ph=0,msgT=0,fast=0;const S={score:0,cam:[0,3.3,7.2,0,1.25,-1.5]};
  S.tick=(dt,t,c)=>{if(cad.feed(t,c.ev)){ph=1;e.snd('splash')}
    const ef=c.live?cad.get(t,dt,c):0;v+=(ef*1.35-v)*Math.min(1,dt*4);if(v<.05)v=0;S.score=Math.min(300,S.score+v*dt);
    const lv=v>5.5?3:v>3.8?2:v>2.2?1:0;if(c.live&&lv&&(lv>fast||t>msgT)){msgT=t+3;e.say(['','쭉쭉','빠르다','초고속'][lv])}fast=lv;if(lv>1)rm.cheer=.3;ph=Math.max(0,ph-dt*3);
    h.pose(c,.6);h.position.y=-.45+Math.sin(t*4)*.07+ph*.12;h.b.rotation.x=.22+ph*.12;h.rotation.z=Math.sin(t*3)*.05;
    S.cam[2]=7.2+Math.min(1.4,v*.2);w.offset.y+=v*dt*.045*3;for(const f of fl){f.position.z-=v*dt;if(f.position.z<-8.4)f.position.z+=20.8}for(const d of dk){d.position.z-=v*dt*.95;d.rotation.y+=dt*.5;if(d.position.z<-8)d.position.z+=17.6}
    foam.forEach((f,i)=>{const a=(t*1.6+i/14)%1,s=i%2?1:-1;f.position.set(s*(.7+a*1.1),.42+Math.sin(a*3.1)*.5*(.25+ph),.3-a*2*(v>.3?1:.2));f.scale.setScalar((.12+v*.035)*(1-a)*cl(v,.15,1))});
    rm.tick(t,dt);S.done=S.score>=300};
  return S}},

{id:'box',kick:1,name:'오뚝이 복싱',desc:'빛나는 쪽을 때려요',c:'#d6301c',unit:'점',time:60,cpu:[190,330,480],
 how:['오뚝이가 드는 쪽 다리로 발차기! 주먹으로 때려도 돼요','"앉아" 가 나오면 무릎을 살짝 굽혀 앉으세요','연속으로 맞히면 점수가 커져요'],touch:'빛나는 쪽을 누르고, "앉아" 는 아래로 쓸어내리세요',
 make(st,e){
  const rm=room(st,{wall:'#b8ecd8',wall2:'#9fe0c8',sofa:0xffa62e});rug(st,9,9,0xf0452f,0xffd9a0,-1);
  for(const x of[-4.6,4.6])for(const z of[-5,2.6]){put(st,'c',0xffffff,[x,1,z],[.2,2,.2]);put(st,'s',0xffc52e,[x,2.1,z],.32)}
  for(const y of[.9,1.6]){put(st,'c',0x1277c9,[0,y,-5],[.05,9.2,.05],[0,0,1.57]);for(const x of[-4.6,4.6])put(st,'c',0x1277c9,[x,y,-1.2],[.05,7.6,.05],[1.57,0,0])}
  const o=new T.Group();o.position.set(0,0,-2.5);st.add(o);shadow(o,1.3);const k=new T.Group();o.add(k);
  put(k,'s',0xffc52e,[0,1.05,0],[1.2,1.1,1.1]);put(k,'s',0xf0452f,[0,.75,.12],[1.16,.75,1.06]);put(k,'s',0xffe3b8,[0,2.45,0],.85);
  for(const s of[-1,1]){put(k,'s',0x24152f,[s*.3,2.55,.75],[.1,.13,.08]);put(k,'b',0x24152f,[s*.32,2.82,.72],[.34,.08,.08],[0,0,s*.35]);put(k,'s',0xff9aa0,[s*.52,2.3,.62],[.14,.09,.06])}
  put(k,'s',0x24152f,[0,2.2,.79],[.16,.06,.06]);put(k,'k',0x1277c9,[0,3.45,0],[.55,.9,.55]);put(k,'s',0xffffff,[0,3.95,0],.18);
  const mit=[-1,1].map(s=>{const g=new T.Group();g.m=put(g,'c',M(0x6f56d9,{}),[0,0,0],[.52,.24,.52],[1.57,0,0]);g.d=put(g,'c',0xffffff,[0,0,.13],[.3,.03,.3],[1.57,0,0]);st.add(g);g.position.set(s*1.25,1.5,-1.7);return g});
  const nood=put(st,'c',0xff5fa2,[0,1.9,-1],[.2,6,.2],[0,0,1.57]);nood.visible=false;
  const h=hero(e.kind,-1);h.position.set(0,0,.9);st.add(h);for(const x of h.hands){x.scale.setScalar(.34);x.material=M(0xf0452f)}
  const rg=ring(st,0xffc52e);let cue=null,next=.8,combo=0,n=0,hit=0,hs=0,pt=[0,0],dk=-9;const S={score:0,cam:[0,4.7,5.6,0,1.6,-1.9]};
  S.tick=(dt,t,c)=>{if(c.duck)dk=t;
    if(c.live&&!cue&&(next-=dt)<=0){n++;const d=Math.max(.95,1.75-n*.025);cue=n%6===5?{k:'duck',t:0,d:1.7,s:R()<.5?1:-1}:{k:'hit',s:R()<.5?0:1,t:0,d};if(cue.k==='duck'){e.say('앉아');e.snd('warn')}}
    for(const x of c.ev){const i=x==='punch0'?0:x==='punch1'?1:-1;if(i<0)continue;pt[i]=1;
      if(cue&&cue.k==='hit'&&cue.s===i){combo++;const p=10+Math.min(combo,10);S.score+=p;hit=1;hs=i;cue=null;next=Math.max(.22,.55-n*.008);e.snd('hit');e.say(combo%5===0?combo+'연타':'팍');if(combo%5===0)rm.cheer=1.2}}
    if(cue){cue.t+=dt;const p=cue.t/cue.d;
      if(cue.k==='hit'){rg.visible=true;const m=mit[cue.s];rg.position.copy(m.position);rg.position.z+=.2;rg.scale.setScalar(.6+(1-p)*.8);if(p>=1){cue=null;combo=0;next=.4;e.say('놓쳤다')}}
      else{nood.visible=p>.45;nood.position.x=cue.s*lerp(7,-7,(p-.45)/.55);nood.position.z=.6;if(p>=1){if(t-dk<.75){S.score+=25;e.say('휙 피했다');e.snd('good');rm.cheer=1}else{combo=0;S.score=Math.max(0,S.score-10);e.say('철썩');e.snd('bad');h.rotation.z=.4*cue.s}cue=null;next=.5}}}
    if(!cue||cue.k!=='hit')rg.visible=false;if(!cue)nood.visible=false;
    hit=Math.max(0,hit-dt*2.4);k.rotation.x=-hit*.5+Math.sin(t*2.2)*.04;k.rotation.z=(hs?1:-1)*-Math.sin(hit*6)*.25*hit+Math.sin(t*1.7)*.05;
    mit.forEach((m,i)=>{const on=cue&&cue.k==='hit'&&cue.s===i;m.position.y=lerp(m.position.y,on?2:1.35,.25);m.position.z=lerp(m.position.z,on?-1.35:-2,.25);m.m.material.color.set(on?0xffc52e:0x6f56d9)});
    h.rotation.z*=.9;h.pose(c,.6);for(let i=0;i<2;i++){pt[i]=Math.max(0,pt[i]-dt*4);if(pt[i]>0&&c.kickT>t-.4)h.lift(i,1,.7);else if(pt[i]>0){const s=i?1:-1;h.arm(i,s*1.1,1.95,1.9*Math.sin(pt[i]*3.14)+.5,.6)}}
    rm.tick(t,dt)};
  return S}},

{id:'goal',name:'철벽 골키퍼',desc:'날아오는 공을 막아요',c:'#0c8a4f',unit:'점',time:60,cpu:[9,15,22],
 how:['공이 올 자리에 노란 동그라미가 떠요','높은 공은 손이나 머리로, 낮은 공은 그쪽 다리를 들어서 막아요','몸을 옆으로 움직이면 골키퍼도 움직여요. 황금 공은 3점이에요'],touch:'노란 동그라미 자리로 손가락을 끌고 가세요',
 make(st,e){
  const rm=room(st,{wall:'#ffe08a',wall2:'#ffd362',sofa:0xf0452f});rug(st,13,16,0x3fc46f,0x2aa457,-3);
  for(let i=0;i<4;i++)put(st,'b',0x55d683,[0,.075,-9+i*3.4],[12,.01,1.6]);
  const pm=M(0xffffff);for(const x of[-2.9,2.9])put(st,'c',pm,[x,1.7,.5],[.1,3.4,.1]);put(st,'c',pm,[0,3.4,.5],[.1,5.9,.1],[0,0,1.57]);
  const sh=new T.Group();sh.position.set(0,0,-8);st.add(sh);const kick=hero((e.kind+1)%4,1);kick.scale.setScalar(.85);sh.add(kick);
  const h=hero(e.kind,-1);h.position.set(0,0,.1);st.add(h);for(const x of h.hands){x.scale.setScalar(.36);x.material=M(0xffc52e)}
  const bt=tex(256,128,c=>{c.fillStyle='#fff';c.fillRect(0,0,256,128);c.fillStyle='#2b1a3f';for(let i=0;i<6;i++)for(let j=0;j<3;j++){c.beginPath();c.arc(i*43+(j%2?21:0)+10,j*46+18,10,0,7);c.fill()}});
  const ball=put(st,'s',Lam({map:bt}),[0,-5,0],.34),bs=shadow(st,.35),rg=ring(st,0xffc52e);
  let b=null,next=.7,n=0,fl=null;const S={score:0,cam:[0,3.4,5.9,0,1.9,-3,.54]};const G=new V();
  S.tick=(dt,t,c)=>{h.pose(c,.7);const ax=(c.hand[0].x+c.hand[1].x)/2+(c.lean||0)*1.6;h.position.x=lerp(h.position.x,cl(ax*.75,-1.3,1.3),.2);h.b.rotation.z=lerp(h.b.rotation.z,cl(ax*.18,-.35,.35),.2);
    kick.pose({hand:[{x:-1,y:.6},{x:1,y:.6}]},.2);kick.position.y=b&&b.t<.25?Math.sin(b.t*12)*.4:0;
    if(c.live&&!b&&!fl&&(next-=dt)<=0){n++;b={t:0,d:Math.max(1.0,1.9-n*.035),x:(R()*2-1)*2,y:.5+R()*2.2,g:n%6===0,cv:(R()-.5)*3};ball.material.color.set(b.g?0xffc52e:0xffffff);e.snd('kick')}
    if(b){b.t+=dt;const p=b.t/b.d,a=Math.min(p,1);ball.position.set(b.x*a+Math.sin(a*3.14)*b.cv,lerp(.4,b.y,a)+Math.sin(a*3.14)*1.1,lerp(-7.4,-.5,a));ball.rotation.x+=dt*9;
      rg.visible=true;rg.position.set(b.x,b.y,-.5);rg.scale.setScalar(.45+(1-a)*.6);
      if(p>=1){let best=9;for(let i=0;i<2;i++)for(const q of c.trail[i]){best=Math.min(best,Math.hypot(h.position.x+cl(q.x,-2,2)*.95-b.x,cl(1.42-q.y*.95,.15,3.1)-b.y))}
        const hd=Math.hypot(h.position.x-b.x,1.9-b.y);const ft=b.y<1.35&&t-(c.legAt?.[b.x>h.position.x?1:0]??-9)<.7,ok=best<.72||ft,face=!ok&&hd<.55;
        if(ok||face){S.score+=b.g?3:1;e.say(face?'얼굴로 막았다':ft&&best>=.72?'발로 막았다':b.g?'황금 선방':['막았다','철벽','어림없지'][n%3]);e.snd('hit');rm.cheer=1;fl={v:new V((R()-.5)*7,5,-9),t:0}}
        else{e.say('들어갔다');e.snd('bad');fl={v:new V(0,-1,9),t:0}}b=null}}
    else rg.visible=false;
    if(fl){fl.t+=dt;fl.v.y-=12*dt;ball.position.addScaledVector(fl.v,dt);if(ball.position.y<.34&&fl.v.y<0){fl.v.y*=-.5;ball.position.y=.34}if(fl.t>.55){fl=null;ball.position.y=-5;next=.25}}
    bs.position.set(ball.position.x,.09,ball.position.z);bs.visible=ball.position.y>0;rm.tick(t,dt)};
  return S}},

{id:'run',hop:1,name:'쿠션 허들',desc:'제자리 달리기, 폴짝',c:'#6a3fc9',unit:'m',race:300,max:60,cpu:[2.6,3.5,4.4],
 how:['제자리에서 무릎을 번갈아 들면 달려요. 빨리 들수록 빨라요','쿠션 앞에서는 살짝 앉았다 일어나면 점프! 폴짝 뛰거나 만세를 해도 돼요','발은 살살 내려놓으세요. 무릎만 올라가면 돼서 쿵쿵 구르지 않아도 돼요'],touch:'왼쪽 오른쪽을 번갈아 톡톡, 점프는 위로 쓸어올리세요',
 make(st,e){
  const rm=room(st,{wall:'#a9dcff',wall2:'#92cffa',sofa:0x19b39a});
  const f=tex(256,256,c=>{c.fillStyle='#ff9d57';c.fillRect(0,0,256,256);c.fillStyle='#ffb27a';c.fillRect(0,0,256,128);c.fillStyle='#fff';c.fillRect(0,0,10,256);c.fillRect(246,0,10,256)},1,7);
  put(st,rbox(6.4,24,.1,.6),0xffffff,[0,-.01,-1],null,[-Math.PI/2,0,0]);put(st,new T.PlaneGeometry(5.8,23.4),Lam({map:f}),[0,.08,-1],null,[-Math.PI/2,0,0]);
  const cu=[];for(let i=1;i<=22;i++){const g=new T.Group(),col=[0xffc52e,0x6f56d9,0x19b39a][i%3];put(g,rbox(2.6,.75,.6,.3),col,[0,.45,0]);put(g,'s',0xffffff,[0,.45,.33],[.12,.12,.05]);shadow(g,1);st.add(g);cu.push({g,x:i*13,hit:0})}
  const fin=new T.Group();for(const s of[-2.8,2.8])put(fin,'c',0xffffff,[s,2,0],[.12,4,.12]);const ck=tex(256,64,c=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#2b1a3f':'#fff';c.fillRect(i*16,j*16,16,16)}});put(fin,'b',Lam({map:ck}),[0,3.6,0],[5.8,1,.1]);st.add(fin);
  const h=hero(e.kind,-1);h.position.z=1;st.add(h);const cad=effort();let v=0,y=0,vy=0,slow=0,jt=-9;const S={score:0,cam:[0,5,6.8,0,1.4,-3.2]};
  S.tick=(dt,t,c)=>{cad.feed(t,c.ev);for(const x of c.ev){if((x==='up'||x==='jump')&&y<=0&&c.live){vy=7.4;jt=t;e.snd('jump')}}
    const cd=cad.get(t,dt,c);slow=Math.max(0,slow-dt);const want=c.live?cd*1.6*(slow?.25:1):0;if(y<=0||want>v)v+=(want-v)*dt*(slow?8:2.6);S.score=Math.min(300,S.score+v*dt);
    vy-=15*dt;y=Math.max(0,y+vy*dt);if(!y)vy=Math.max(vy,0);
    for(const u of cu){const d=u.x-S.score;u.g.visible=d<12.5&&d>-3.5;u.g.position.z=1-d;
      if(!u.ok&&d<=.2){u.ok=1;if(y>.42||t-jt<.25){e.say('넘었다');e.snd('good');rm.cheer=.8}else{u.hit=.01;slow=.9;e.say('우당탕');e.snd('bad')}}
      if(u.hit){u.hit+=dt;u.g.rotation.x=-Math.min(1.6,u.hit*7);u.g.position.x=Math.sin(u.hit*3)*1.2}
      if(!u.w&&d<4.2&&d>1){u.w=1;e.say('폴짝');e.snd('warn')}}
    fin.position.z=1-(300-S.score);fin.visible=300-S.score<13;f.offset.y+=v*dt*7/23.4;
    h.position.y=y+Math.abs(Math.sin(t*(3+v*1.5)))*.13*Math.min(1,v);h.b.rotation.z=Math.sin(t*(3+v*1.5))*.09*Math.min(1,v)+(slow?Math.sin(t*30)*.12:0);h.pose(c,.6);for(let i=0;i<2;i++)h.lift(i,y>.1?.7:Math.max(0,Math.sin(t*(3+v*1.5)+i*3.14))*Math.min(1,v*.6),.6);
    if(y>.1)for(let i=0;i<2;i++)h.arm(i,i?.9:-.9,2.9,.2,.5);h.shadow.position.y=.1-y;
    rm.tick(t,dt);S.done=S.score>=300};
  return S}},

{id:'bad',kick:1,name:'파리채 배드민턴',desc:'딱 맞춰 휘둘러요',c:'#b3186d',unit:'점',time:60,cpu:[14,22,32],
 how:['셔틀콕이 다가오면 동그라미가 줄어들어요','동그라미가 딱 맞을 때 팔을 휙! 다리로 제기 차듯 차도 돼요','정확하면 2점, 조금 어긋나면 1점이에요'],touch:'동그라미가 딱 맞을 때 화면을 누르세요',
 make(st,e){
  const rm=room(st,{wall:'#cfc3ff',wall2:'#beb0fa',sofa:0xff8fb3});rug(st,11,16,0x16a394,0xfff1cf,-2.6);
  for(const x of[-3.4,3.4])put(st,'b',0xffffff,[x,.08,-2.6],[.1,.02,13]);
  const nt=tex(64,64,c=>{c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(0,0,64,64)},26,5);put(st,new T.PlaneGeometry(8.4,1.5),new T.MeshBasicMaterial({map:nt,transparent:true,side:2}),[0,1.35,-3.4]);put(st,'b',0xffffff,[0,2.12,-3.4],[8.4,.12,.08]);for(const x of[-4.2,4.2])put(st,'c',0x2b1a3f,[x,1.1,-3.4],[.09,2.2,.09]);
  const sw=(c)=>{const g=new T.Group();put(g,'c',0x2b1a3f,[0,.5,0],[.045,1.1,.045]);const p=put(g,rbox(.85,.95,.06,.2),Lam({color:c}),[0,1.4,0]);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const z of[-.045,.045])put(g,'b',0xffffff,[i*.22,1.4+j*.24,z],[.1,.1,.02]);return g};
  const h=hero(e.kind,-1);h.position.z=1.2;st.add(h);const rk=sw(0xffc52e);h.handAt(1).add(rk);rk.scale.setScalar(4.76);
  const op=hero((e.kind+1)%4,1);op.position.z=-8;op.scale.setScalar(.95);st.add(op);const ok=sw(0xf0452f);op.handAt(0).add(ok);ok.scale.setScalar(4.76);
  const sc=new T.Group();put(sc,'s',0xf0452f,[0,0,0],.15);put(sc,new T.CylinderGeometry(.26,.12,.36,14,1,true),Lam({color:0xffffff,side:2}),[0,.24,0]);st.add(sc);const rg=ring(st,0xffc52e);
  let s=null,next=.8,rally=0,sg=0,os=0,used=false;const HP=new V(.7,2.3,0),OP=new V(0,2,-7.4),S={score:0,cam:[0,4.4,6.2,0,1.7,-3]},a=new V();
  const serve=()=>{s={k:'in',t:0,d:Math.max(.95,1.7-rally*.04),f:sc.position.y>0&&rally?sc.position.clone():OP.clone(),x:.7};used=false;os=1;e.snd('tick')};
  S.tick=(dt,t,c)=>{if(c.live&&!s&&(next-=dt)<=0){rally=0;sc.position.copy(OP);serve()}
    const sw=c.ev.some(x=>x==='swing'||x==='punch0'||x==='punch1');if(sw)sg=1;
    if(s){s.t+=dt;const p=s.t/s.d;
      if(s.k==='in'){sc.position.lerpVectors(s.f,HP,Math.min(p,1.25));sc.position.y+=Math.sin(Math.min(p,1.25)*3.14)*2.3;rg.visible=true;rg.position.copy(HP);const off=s.t-s.d;rg.scale.setScalar(.42+Math.max(0,-off)*.55);rg.material.color.set(Math.abs(off)<.16?0x35d68e:0xffc52e);
        const o=off-e.lag;if(sw&&!used&&o>-.42){used=true;const q=Math.abs(o);if(q<.32){rally++;const pf=q<.14;S.score+=pf?2:1;e.say(rally%5===0?rally+'번 랠리':pf?'정확해요':'통');e.snd(pf?'good':'hit');if(pf)rm.cheer=.7;s={k:'out',t:0,d:Math.max(.8,1.15-rally*.02),f:sc.position.clone(),to:new V((R()-.5)*4,2,-7.4)}}}
        if(s.k==='in'&&off>.34+e.lag){e.say(used?'헛스윙':'휘둘러요');e.snd('bad');s={k:'drop',t:0,d:.6}}}
      else if(s.k==='out'){a.lerpVectors(s.f,s.to,p);sc.position.copy(a);sc.position.y+=Math.sin(p*3.14)*2;op.position.x=lerp(op.position.x,s.to.x,.1);rg.visible=false;if(p>=1)serve()}
      else{rg.visible=false;sc.position.y=Math.max(.2,sc.position.y-dt*6);if(p>=1){s=null;next=.35;sc.position.y=-5}}}
    else{rg.visible=false;if(!c.live)sc.position.y=-5}
    sc.rotation.set(s&&s.k==='out'?1.3:-1.3,0,0);sg=Math.max(0,sg-dt*3.6);os=Math.max(0,os-dt*3);
    h.pose(c,.5);if(sg>0)h.arm(1,.8,2.1+sg*.5,.4+(1-sg)*.9,.6);rk.rotation.x=.25+(sg>0?(1-sg)*1.5:0);
    op.pose({hand:[{x:-.9,y:-.2},{x:.9,y:.6}]},.4);ok.rotation.x=os>0?(1-os)*1.4:-.1;op.position.y=os*.3;rm.tick(t,dt)};
  return S}},

{id:'sock',swipe:1,name:'양말 농구',desc:'던지면 쏙, 비뚤면 땡',c:'#b85a00',unit:'점',time:60,cpu:[30,50,75],
 how:['진짜 던지듯이 팔을 휙 휘두르면 양말이 날아가요. 한 손도 돼요','빨래통 쪽으로 똑바로 던지면 들어가고, 비뚤게 던지면 안 들어가요','연달아 넣으면 한 개에 3점이에요'],touch:'빨래통 쪽으로 손가락을 휙 튕기세요',
 make(st,e){
  const rm=room(st,{wall:'#ffc49b',wall2:'#ffb380',sofa:0x1277c9});rug(st,11,15,0xffd98a,0xf0452f,-2.4);put(st,new T.TorusGeometry(2.2,.05,6,48),0xf0452f,[0,.09,-5.2],null,[1.57,0,0]);
  const bk=new T.Group();bk.position.set(0,0,-5.2);st.add(bk);shadow(bk,1.1);const bt=tex(256,128,c=>{c.fillStyle='#fff';c.fillRect(0,0,256,128);c.fillStyle='#19b39a';for(let i=0;i<12;i++)for(let j=0;j<4;j++)c.fillRect(i*21+5,j*32+7,11,18)});
  put(bk,'c',0x8a5a35,[0,.5,0],[.5,1,.5]);put(bk,new T.CylinderGeometry(1,.78,1.3,28,1,true),Lam({map:bt,side:2}),[0,1.6,0]);put(bk,new T.TorusGeometry(1,.09,8,32),0x19b39a,[0,2.25,0],null,[1.57,0,0]);put(bk,'c',0xe9fff9,[0,1,0],[.8,.08,.8]);
  const h=hero(e.kind,-1);h.position.z=1.3;st.add(h);
  const mk=()=>{const g=new T.Group();put(g,'s',0xffffff,[0,0,0],[.34,.3,.3]);put(g,new T.TorusGeometry(.27,.07,8,20),0xf0452f,[.05,0,0],null,[0,1.57,0]);put(g,'s',0x1277c9,[-.24,.05,0],[.16,.17,.17]);st.add(g);return g};
  const held=mk(),fly=[];let n=0,cool=0,sl=0,last=-9,cb=0;const S={score:0,cam:[0,5,6.4,0,2,-3]};
  S.tick=(dt,t,c)=>{cool-=dt;
    const bx=e.lv?Math.sin(t*(.7+e.lv*.25))*(.7+e.lv*.6):0;bk.position.x=bx;
    const w=c.live&&cool<=0&&c.ev.includes('whip')&&c.whip&&(c.whip.tap||c.whip.dy>.22||(c.whip.y0<.2&&c.whip.dy<-.3))?c.whip:null;
    if(w){const a=angle(w),g=mk(),x=a*(3+(e.lv||0)*.35),ok=Math.abs(x-bx)<1.05;g.position.copy(held.position);n++;cool=.42;fly.push({g,t:0,f:held.position.clone(),pts:ok?1:0,to:ok?new V(bx+(x-bx)*.35,2.2,-5.2):new V(x,2.1,-5.2)});e.snd('jump');sl=1}
    for(const f of fly){f.t+=dt;const p=f.t/.85;if(p<1){f.g.position.lerpVectors(f.f,f.to,p);f.g.position.y+=Math.sin(p*3.14)*2.6;f.g.rotation.x-=dt*9}else{if(!f.ok){f.ok=1;if(f.pts){cb++;S.score+=cb>1?3:2;e.say(cb>2?cb+'연속':'쏙');e.snd(cb%5===0?'good':'coin');rm.cheer=1}else{cb=0;e.say(f.to.x>bx?'오른쪽으로 빗나갔다':'왼쪽으로 빗나갔다');e.snd('bad')}}if(f.pts)f.g.position.x=bx+(f.g.position.x-bx)*.9;f.g.position.y=Math.max(f.pts?1.4:.3,f.g.position.y-dt*6);if(p>2.4){st.remove(f.g);f.dead=1}}}
    for(let i=fly.length;i--;)if(fly[i].dead)fly.splice(i,1);
    h.pose(c,.7);sl=Math.max(0,sl-dt*2);if(sl)for(let i=0;i<2;i++)h.arm(i,i?.45:-.45,2.95,.5,.5);h.position.y=Math.sin(sl*3.14)*.35;held.visible=cool<=.1;held.position.set((h.cur[0].x+h.cur[1].x)/2,h.position.y+(h.cur[0].y+h.cur[1].y)/2+.1,1.3-.85);
    rm.tick(t,dt)};
  return S}}
];
