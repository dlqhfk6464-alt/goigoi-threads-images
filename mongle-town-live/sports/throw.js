// 팔을 휘두르는 종목: 볼링, 골프
import {T,M,Lam,put,rbox,shadow,tex,hero,room} from './world.js';
import {rug} from './sports.js';
import {G,glow} from './park.js';
const V=T.Vector3,cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI;
// 휘두른 방향. 위로 똑바로면 0, 오른쪽으로 틀어지면 +
export const angle=w=>cl(Math.atan2(w.dx,Math.max(Math.abs(w.dy),.55))+(w.h===1?.14:w.h===0?-.14:0),-1,1);
export const GYM2=[
{id:'bowl',swipe:1,name:'거실 볼링',desc:'팔을 휙 굴려서 스트라이크',c:'#1d4fd0',unit:'점',time:60,cpu:[45,75,115],
 how:['팔을 아래에서 앞으로 휙 휘두르면 공이 굴러가요','똑바로 휘두르면 똑바로, 비스듬하면 비스듬하게 가요. 세게 휘두를수록 빨라요','몸을 옆으로 기울이면 서 있는 자리가 바뀌어요'],touch:'손가락으로 위로 휙 튕기세요. 튕긴 방향으로 굴러가요',
 make(st,e){
  const rm=room(st,{wall:'#ffc7d9',wall2:'#ffb0c9',sofa:0x1d4fd0});rm.position.z=-6;const lane=tex(256,512,c=>{c.fillStyle='#f0b878';c.fillRect(0,0,256,512);for(let i=0;i<8;i++){c.fillStyle=['#f4c288','#eab06c','#f7cb96','#e8a862'][i%4];c.fillRect(i*32,0,31,512)}c.fillStyle='#c8412f';for(let i=0;i<5;i++){const y=250+Math.abs(i-2)*26,x=48+i*40;c.beginPath();c.moveTo(x,y-20);c.lineTo(x+9,y+10);c.lineTo(x-9,y+10);c.fill()}});
  put(st,rbox(3.5,20,.12,.1),Lam({color:0xf0b878}),[0,-.02,-4],null,[-PI/2,0,0]);put(st,new T.PlaneGeometry(3.4,19.6),new T.MeshStandardMaterial({map:lane,roughness:.18}),[0,.07,-4],null,[-PI/2,0,0]);
  for(const s of[-1,1]){put(st,'b',0x3a3f55,[s*2.05,.0,-4],[.55,.06,20]);put(st,rbox(.3,.4,20,.12),0x1d4fd0,[s*2.45,.15,-4])}put(st,rbox(6,2.6,.5,.3),0xf0452f,[0,3.6,-14.6]);put(st,'b',0x1a1030,[0,1.3,-15],[5.4,2.6,.2]);
  for(const s of[-1,1])put(st,rbox(.6,3.6,1.6,.2),0xffc52e,[s*2.85,1.7,-14.2]);
  const prof=[[0,0],[.2,0],[.24,.12],[.3,.45],[.26,.8],[.13,1.12],[.12,1.25],[.17,1.4],[.13,1.56],[0,1.62]].map(p=>new T.Vector2(p[0],p[1])),pg=new T.LatheGeometry(prof,18),wh=Lam({color:0xffffff,roughness:.25});
  const pins=[];for(let r=0;r<4;r++)for(let k=0;k<=r;k++){const g=new T.Group(),m=put(g,pg,wh);const b=put(g,new T.TorusGeometry(.135,.035,6,18),0xe0252c,[0,1.18,0],null,[PI/2,0,0]);shadow(g,.3,.3);st.add(g);pins.push({g,x0:(k-r/2)*.86,z0:-9.6-r*.76})}
  const ball=put(st,'s',Lam({color:[0xe0252c,0x7a35e8,0x1f6bff,0xff5fae][e.kind],roughness:.12}),[0,-5,0],.4);for(const[x,y]of[[-.3,.75],[.3,.75],[0,.98]])put(ball,'s',G(0x14101f),[x,y,.5],.14);const bs=shadow(st,.45,.4);
  const h=hero(e.kind,-1);h.scale.setScalar(.8);st.add(h);const aim=put(st,'b',G(0xffffff,{transparent:true,opacity:.5}),[0,.12,-2],[.09,.01,5]);
  const S={score:0,cam:[0,3.7,6.8,0,1.2,-6]};let ph='aim',pt=0,roll=0,down0=0,b=null,sx=0,sw=0,cz=0;
  const reset=()=>{for(const p of pins)Object.assign(p,{x:p.x0,z:p.z0,vx:0,vz:0,on:1,fall:0,dir:0,gone:0})};reset();
  const sim=dt=>{const A=[];if(b&&!b.out)A.push(b);for(const p of pins)if(!p.gone)A.push(p);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const p=A[i],q=A[j],rp=p===b?.42:p.on?.2:.34,rq=q.on?.2:.34,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>=rp+rq||d<1e-4||(!p.on&&!q.on&&p!==b))continue;const nx=dx/d,nz=dz/d,mp=p===b?7:1,rv=(p.vx-q.vx)*nx+(p.vz-q.vz)*nz;if(rv<=0)continue;const J=1.55*rv/(1/mp+1);p.vx-=J/mp*nx;p.vz-=J/mp*nz;q.vx+=J*nx;q.vz+=J*nz;for(const o of[p,q])if(o!==b&&o.on&&Math.hypot(o.vx,o.vz)>.5){o.on=0;o.dir=Math.atan2(o.vx,o.vz);if(sim.s!==1){sim.s=1;e.snd('hit')}}}
    for(const o of A){o.x+=o.vx*dt;o.z+=o.vz*dt;if(o!==b){const f=Math.exp(-dt*1.9);o.vx*=f;o.vz*=f}}};
  S.tick=(dt,t,c)=>{pt+=dt;h.pose(c,.6);sx+=(cl((c.lean||0)*1.5,-1.2,1.2)-sx)*Math.min(1,dt*7);if(ph==='aim'){h.position.set(sx-1.05,0,3)}
    const w=c.live&&ph==='aim'&&pt>.35&&c.ev.includes('whip')&&c.whip&&(c.whip.dy>.25||c.whip.tap)?c.whip:null;aim.visible=ph==='aim'&&c.live;aim.position.x=sx;
    if(w){const a=angle(w),sp=cl(8+w.p*.65,10,19);const up=pins.filter(p=>p.on),fz=Math.max(...up.map(p=>p.z)),fr=up.filter(p=>p.z>fz-.3),tg=fr.reduce((q,p)=>q+p.x,0)/fr.length+(R()-.5)*.3,as=[.62,.3,0][e.lv||0],va=lerp(a*.3,Math.atan2(tg-sx,2.2-fz),as);b={x:sx,z:2.2,vx:Math.sin(va)*sp,vz:-Math.cos(va)*sp,on:1};ph='roll';pt=0;sw=1;sim.s=0;down0=pins.filter(p=>p.on).length;e.snd('kick');if(Math.abs(a)>.45)e.say(a>0?'오른쪽으로 휘었다':'왼쪽으로 휘었다');else if(sp>16)e.say('강속구')}
    if(ph==='roll'){for(let k=0;k<5;k++){sim(dt/5);if(!e.lv&&!b.gut&&Math.abs(b.x)>1.55&&b.x*b.vx>0){b.vx*=-.75;b.x=Math.sign(b.x)*1.55;e.snd('hit')}if(!b.gut&&Math.abs(b.x)>1.75&&b.z>-9){b.gut=1;b.x=Math.sign(b.x)*2.05;b.vx=0;e.snd('bad')}if(b.z<-14.4)b.out=1}
      if((b.out||pt>4)&&pt>1&&(b.done=(b.done||0)+dt)>.95){const left=pins.filter(p=>p.on).length,k=down0-left;roll++;S.score+=k;if(left===0){if(roll===1){S.score+=10;e.say('스트라이크');e.snd('win')}else{S.score+=5;e.say('스페어');e.snd('good')}rm.cheer=2}else{e.say(k?k+'개':b.gut?'도랑에 빠졌다':'아깝다');e.snd(k?'coin':'bad')}
        if(left===0||roll>=2){roll=0;ph='set'}else ph='clear';pt=0;b=null}}
    if((ph==='set'||ph==='clear')&&pt>.75){if(ph==='set')reset();else for(const p of pins)if(!p.on)p.gone=1;ph='aim';pt=0}
    for(const p of pins){p.fall=p.on?0:Math.min(1,p.fall+dt*4.5);p.g.visible=!p.gone;p.g.position.set(p.x,ph==='set'?Math.max(0,1-pt*1.4)*0+p.fall*.16:p.fall*.16,p.z);p.g.rotation.set(0,0,0);if(p.fall){p.g.rotation.order='YXZ';p.g.rotation.y=p.dir;p.g.rotation.x=p.fall*PI/2}}
    if(b){ball.position.set(b.x,b.gut?.3:.47,b.z);ball.rotation.x-=dt*12}else{const q=h.handAt(1).getWorldPosition(new V());ball.position.set(q.x,q.y-.25,q.z-.2)}bs.position.set(ball.position.x,.09,ball.position.z);bs.visible=!!b;
    sw=Math.max(0,sw-dt*2);if(sw)h.arm(1,.5,1+Math.sin((1-sw)*PI*.6)*1.7,1.2,.6);cz+=((b?cl(2.2-b.z,0,9.5)*.72:0)-cz)*Math.min(1,dt*4);S.cam[2]=6.8-cz;S.cam[1]=3.7-cz*.1;S.cam[5]=-6-cz*.75;rm.tick(t,dt)};
  return S}},

{id:'golf',swipe:1,name:'거실 골프',desc:'휘두른 만큼 날아가요',c:'#1d8a3a',unit:'점',time:60,cpu:[9,18,30],
 how:['몸을 기울여서 하얀 화살표를 깃발 쪽으로 맞추세요','골프채처럼 팔을 크게 휘두르면 공이 날아가요. 세게 휘두르면 멀리, 살살 휘두르면 가까이','한 번에 넣으면 10점, 두 번에 6점, 세 번에 3점이에요'],touch:'화면의 깃발 쪽으로 손가락을 휙 튕기세요. 길게 튕기면 멀리 가요',
 make(st,e){
  const rm=room(st,{wall:'#bfe8ff',wall2:'#a6dcfb',sofa:0xffa62e});rm.position.z=-17;const gt=tex(256,256,c=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#4fc95f':'#43b954';c.fillRect(0,i*32,256,32)}},1,4);put(st,new T.PlaneGeometry(30,34),Lam({map:gt,roughness:.95}),[0,.03,-11],null,[-PI/2,0,0]);
  for(let i=0;i<9;i++){const s=i%2?1:-1,x=s*(8+i%3*1.6),z=-2-i*2.6;put(st,'c',0x8a5a35,[x,.6,z],[.2,1.3,.2]);put(st,'s',[0x2fae62,0x54c878,0xff8fb3][i%3],[x,2,z],[1.1,1.25,1.1])}for(const[x,z,r]of[[-4,-9,1.6],[4.6,-14,1.9]])put(st,'c',0xf6dfa0,[x,.05,z],[r,.05,r*.7]);
  const hole=new T.Group();put(hole,'c',Lam({color:0x7be488,roughness:1}),[0,.04,0],[2.1,.05,2.1]);put(hole,'c',G(0x0c2412),[0,.075,0],[.42,.05,.42]);put(hole,'c',0xffffff,[0,1.9,0],[.045,3.8,.045]);const fl=put(hole,new T.PlaneGeometry(1.3,.8,6,1),Lam({color:0xf0302a,side:2}),[.65,3.35,0]);glow(hole,0xfff3a0,[0,.5,0],3,.35);st.add(hole);
  const ball=put(st,'s',Lam({color:0xffffff,roughness:.3}),[0,.2,0],.17),bs=shadow(st,.2,.5),h=hero(e.kind,-1);st.add(h);const ar=new T.Group();for(let i=0;i<6;i++)put(ar,'b',G(0xffffff,{transparent:true,opacity:.8-i*.09}),[0,.1,-1-i*.85],[.3,.03,.55]);const tip=put(ar,'k',G(0xfff35a),[0,.12,-6.3],[.62,1.15,.06],[-PI/2,0,0]);st.add(ar);
  const club=new T.Group();put(club,'c',0xd8dde8,[0,-.75,0],[.035,1.5,.035]);put(club,rbox(.42,.2,.2,.07),0x2b2f3d,[.12,-1.5,0]);h.handAt(1).add(club);club.scale.setScalar(4.76);
  const S={score:0,cam:[0,4,8,0,1,-8],bars:null,D:()=>Math.hypot(H.x-b.x,H.z-b.z)};let n=0,stk=0,b={x:0,z:2},ph='aim',pt=0,al=0,max=12,fly=null,sw=0;const H={x:0,z:-8},cam=new V(0,4,8),look=new V(0,1,-8),HO=[[0,-6],[2.4,-9],[-3,-12],[1,-15.5],[-4.4,-8],[4,-17],[0,-20]];
  const next=()=>{const p=HO[n%HO.length];H.x=p[0]+(R()-.5)*1.2;H.z=p[1]+(R()-.5)*1.4;n++;stk=0;b={x:0,z:2};hole.position.set(H.x,0,H.z);ph='aim';pt=0;tell()},dist=()=>Math.hypot(H.x-b.x,H.z-b.z),tell=()=>{const d=dist();if(S.on)e.say(d<9?'살살':d<15?'보통':'힘껏')};next();
  S.tick=(dt,t,c)=>{pt+=dt;if(c.live&&!S.on){S.on=1;tell()}h.pose(c,.6);const D=dist(),base=Math.atan2(H.x-b.x,b.z-H.z);al+=(cl((c.lean||0)*.62,-.6,.6)-al)*Math.min(1,dt*7);const head=base+al+(S.off||0);
    const w=c.live&&ph==='aim'&&pt>.6&&c.ev.includes('whip')&&c.whip&&(c.whip.p>5.2||c.whip.tap)?c.whip:null;ar.visible=ph==='aim'&&c.live;ar.position.set(b.x,0,b.z);ar.rotation.y=-head;const good=Math.abs(head-base)<.13;ar.children.forEach(m=>m.material.color.set(good?0xffe11a:0xffffff));
    if(w){max=Math.max(max*.97,w.p,10);const pw=cl((w.p-3.5)/(max-3.5),.08,1);let L=3+pw*21;{const q=L/D,tl=[.55,.36,.22][e.lv??0];L=q>1-tl&&q<1+tl*1.7?D-.5+cl((q-1)*1.6,-1,1):lerp(L,D,.35)}   // 힘이 얼추 맞으면 들어가고, 많이 다르면 빗나감
      const a=e.touch?base+cl(angle(w)*.8,-.7,.7):head;stk++;fly={x0:b.x,z0:b.z,x1:b.x+Math.sin(a)*L,z1:b.z-Math.cos(a)*L,h:cl(L*.26,.5,4.6),T:cl(.55+L*.055,.7,1.8),t:0};const r=1.12;fly.x2=b.x+Math.sin(a)*L*r;fly.z2=b.z-Math.cos(a)*L*r;ph='fly';pt=0;sw=1;e.snd('hit')}
    if(ph==='fly'){fly.t+=dt;const p=fly.t/fly.T;if(p<1){ball.position.set(lerp(fly.x0,fly.x1,p),.2+Math.sin(p*PI)*fly.h,lerp(fly.z0,fly.z1,p))}else{const q=Math.min(1,(p-1)*1.5),k=1-(1-q)**2;let x=lerp(fly.x1,fly.x2,k),z=lerp(fly.z1,fly.z2,k);const dd=Math.hypot(x-H.x,z-H.z);if(dd<1.45){fly.in=(fly.in||0)+dt*3.2;const u=Math.min(1,fly.in);x=lerp(x,H.x,u);z=lerp(z,H.z,u);ball.position.set(x,.2-(u>.85?.35:0),z);if(u>=1){const g=[10,6,3][stk-1]||1;S.score+=g;e.say(stk===1?'홀인원':'쏙 '+g+'점');e.snd(stk===1?'win':'good');rm.cheer=2;ph='in';pt=0}}else{ball.position.set(x,.2,z);if(q>=1){b={x:cl(x,-9,9),z:cl(z,-24,3)};if(stk>=3){e.say('다음 홀로');e.snd('bad');ph='in';pt=0}else{const o=dist();e.say(o<2.5?'아깝다':D<fly.T*0+Math.hypot(fly.x2-fly.x0,fly.z2-fly.z0)?'너무 셌다':'조금 모자라');e.snd('tick');ph='wait';pt=0}}}}ball.rotation.x-=dt*14}
    else if(ph!=='in')ball.position.set(b.x,.2,b.z);if(ph==='wait'&&pt>.9){ph='aim';pt=0;tell()}if(ph==='in'&&pt>1.1)next();
    bs.position.set(ball.position.x,.06,ball.position.z);const hd=Math.atan2(H.x-b.x,b.z-H.z),fx=Math.sin(hd),fz=-Math.cos(hd);if(ph==='aim'||ph==='wait'){h.position.set(b.x-fz*-.95*1,0,b.z-fx*.95);h.position.set(b.x+fz*.95,0,b.z-fx*.95);h.rotation.y=-hd}
    sw=Math.max(0,sw-dt*1.8);if(sw){const q=1-sw;for(let i=0;i<2;i++)h.arm(i,lerp(1.5,-1.4,q),1+Math.abs(q-.45)*2.6,.6,.7);club.rotation.z=lerp(1.6,-2,q)}else club.rotation.z=.2;
    const tgt=ph==='fly'?ball.position:null,cx=tgt?lerp(b.x,tgt.x,.72):b.x,czz=tgt?lerp(b.z,tgt.z,.72):b.z;cam.lerp(new V(cx-fx*6.6-fz*1.3,3.9,czz-fz*6.6+fx*1.3),Math.min(1,dt*3.2));look.lerp(new V(lerp(cx,H.x,.62),.9,lerp(czz,H.z,.62)),Math.min(1,dt*3.2));S.cam=[cam.x,cam.y,cam.z,look.x,look.y,look.z];
    const P=fl.geometry.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,Math.sin(t*5+P.getX(i)*3)*.09*(P.getX(i)+.65));P.needsUpdate=true;hole.lookAt(cam.x,0,cam.z);rm.tick(t,dt)};
  return S}}
];
