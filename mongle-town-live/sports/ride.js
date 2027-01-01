// 은하 롤러코스터: 360도 루프, 빙글빙글, 꽈배기, 꼭대기에서 멈췄다 수직 낙하, 기념사진
import {T,M,Lam,put,rbox,tex,hero,LOOK,STYLE} from './world.js';
import {G,glow,sky,inst} from './park.js';
const V=T.Vector3,Q=T.Quaternion,cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI,RAD=PI/180;
const UP=new V(0,1,0),AX=new V(1,0,0),AZ=new V(0,0,1),q1=new Q(),v1=new V(),v2=new V(),eu=new T.Euler();
const ease=t=>t*t*(3-2*t);
// 거북이처럼 앞으로 가며 레일을 그림. 방향을 통째로 기억하므로 뒤집혀도, 수직이어도 정확함
function track(){
  const p=new V(0,4,0),q=new Q(),S=[],DS=.5;let side=new V();
  const add=(tag,bank=0,shift=0)=>{const f=new V(0,0,-1).applyQuaternion(q);p.addScaledVector(f,DS);if(shift)p.addScaledVector(side,shift);const k=q.clone();if(bank)k.multiply(q1.setFromAxisAngle(AZ,bank));S.push({p:p.clone(),q:k,t:f.clone(),tag})};
  const go=(L,tag)=>{for(let i=0;i<L/DS;i++)add(tag)};
  const toY=(y,tag)=>{let g=0;while((y-p.y)*new V(0,0,-1).applyQuaternion(q).y>0&&g++<600)add(tag)};
  const pitch=(d,L,tag,shift=0)=>{const n=Math.round(L/DS);side.set(1,0,0).applyQuaternion(q);let was=0;for(let i=1;i<=n;i++){const e=(Math.abs(d)>300?i/n:ease(i/n))*d;q.multiply(q1.setFromAxisAngle(AX,(e-was)*RAD));was=e;add(tag,0,shift/n)}};
  const turn=(d,L,tag)=>{const n=Math.round(L/DS);let was=0;for(let i=1;i<=n;i++){const e=ease(i/n)*d;q.premultiply(q1.setFromAxisAngle(UP,(e-was)*RAD));was=e;add(tag,Math.sin(i/n*PI)*Math.sign(d)*.62)}};
  const cork=(L,tag,dir=1)=>{const n=Math.round(L/DS);for(let i=1;i<=n;i++)add(tag,ease(i/n)*PI*2*dir)};
  const level=()=>{const f=new V(0,0,-1).applyQuaternion(q);q.setFromAxisAngle(UP,Math.atan2(-f.x,-f.z))};
  go(22,'flat');pitch(38,12,'lift');toY(33,'lift');pitch(-38,12,'top');go(4,'top');pitch(-52,13,'drop');toY(13,'drop');pitch(52,17,'flat');level();
  go(16,'flat');pitch(360,72,'loop',5);level();go(14,'flat');turn(100,44,'flat');level();
  go(8,'flat');go(46,'spin');go(8,'flat');turn(80,38,'flat');level();cork(46,'cork');go(14,'flat');
  // 수직 낙하 탑
  pitch(78,16,'lift');toY(66,'lift');pitch(-78,13,'top');level();go(5,'top');const stop=S.length;go(4,'top');pitch(-90,7,'fall');toY(20,'fall');pitch(90,24,'fall');level();
  go(12,'flat');turn(95,42,'flat');level();for(let i=0;i<2;i++){pitch(32,9,'flat');pitch(-64,17,'drop');pitch(32,9,'flat');level()}
  go(8,'flat');pitch(360,66,'loop',-5);level();cork(40,'cork',-1);go(10,'flat');turn(85,40,'flat');level();go(16,'end');const pose=S.length;go(26,'end');
  let low=1e9;for(const s of S)low=Math.min(low,s.p.y);const up=Math.max(0,3-low);for(const s of S)s.p.y+=up;
  const L=S.length*DS-1;return{S,L,stop:stop*DS,pose:pose*DS,at(d,o){const x=cl(d/DS,0,S.length-1.001),i=x|0,k=x-i,a=S[i],b=S[i+1];o.p.lerpVectors(a.p,b.p,k);o.q.slerpQuaternions(a.q,b.q,k);o.t.lerpVectors(a.t,b.t,k).normalize();o.tag=a.tag;return o}}}
const fr=()=>({p:new V(),q:new Q(),t:new V(),tag:''});

export const RIDE=[{id:'coast',park:1,coop:1,max:150,mood:'fun',name:'은하 롤러코스터',desc:'루프, 회전, 수직 낙하',c:'#7a1fd1',unit:'점',grab:1,
 how:['모두 한 차에 타요. 내 앞으로 오는 내 색깔 별에 손을 뻗어 잡으세요','꼭대기에서 멈추면 사진 찍을게요, 포즈! 3, 2, 1, 찰칵 하면 바로 수직으로 뚝 떨어져요','도착해서도 한 장 더 찍어요. 사진은 끝나고 다 같이 봐요'],touch:'손가락으로 끌어서 별을 잡고, 만세는 화면 맨 위로, 숙일 때는 맨 아래로 끌어 주세요',
 make(st,e){
  st.hemi.intensity=1.5;st.hemi.color.set(0xb9a4ff);st.hemi.groundColor.set(0xff5fb0);st.sun.intensity=2.2;const dome=sky(st,'#120638','#4b1690','#ff5fa8');st.fog=new T.Fog(0x4b1690,80,250);
  const tr=track(),L=tr.L,f=fr(),ft=fr(),neon=[0xff3d9a,0xffc52e,0x35e0ff,0x8dff5a,0xb07bff],mid=new V();for(const s of tr.S)mid.add(s.p);mid.multiplyScalar(1/tr.S.length);
  for(const s of[-1,1]){const pt=[];for(let d=0;d<L;d+=1.5){tr.at(d,f);pt.push(new V(s*.75,-.1,0).applyQuaternion(f.q).add(f.p))}const c=new T.CatmullRomCurve3(pt);for(let k=0;k<4;k++){const part=new T.CatmullRomCurve3(pt.slice(Math.max(0,(k*pt.length/4|0)-1),((k+1)*pt.length/4|0)+1));st.add(new T.Mesh(new T.TubeGeometry(part,pt.length/4*2|0,.11,5),G(s<0?0xff3d9a:0x35e0ff)))}}
  const sl=[],su=[],ar=[];for(let d=0;d<L;d+=1.6){tr.at(d,f);sl.push({p:f.p.clone().add(v1.set(0,-.2,0).applyQuaternion(f.q)).toArray(),q:f.q.clone(),s:[1.7,.12,.35]});if(sl.length%7===0&&v1.set(0,1,0).applyQuaternion(f.q).y>.8)su.push({p:[f.p.x,f.p.y/2-.9,f.p.z],s:[.18,f.p.y+1,.18]})}
  for(let d=18;d<L;d+=26){tr.at(d,f);ar.push({p:f.p.clone().add(v1.set(0,1.6,0).applyQuaternion(f.q)).toArray(),q:f.q.clone()})}
  inst(st,new T.BoxGeometry(1,1,1),Lam({color:0xffffff}),sl);inst(st,new T.CylinderGeometry(1,1,1,8),Lam({color:0x6f56d9}),su);const arcs=inst(st,new T.TorusGeometry(5.6,.17,8,40),G(0xffffff),ar,i=>neon[i%5]);
  const gt=tex(256,256,c=>{c.fillStyle='#2a0f63';c.fillRect(0,0,256,256);for(let i=0;i<46;i++){c.fillStyle=['#ff3d9a','#ffc52e','#35e0ff','#8dff5a','#fff'][i%5];c.beginPath();c.arc((i*83)%256,(i*149)%256,1.5+i%3,0,7);c.fill()}},18,18);put(st,new T.CircleGeometry(300,40),G(0xffffff,{map:gt}),[mid.x,-.6,mid.z],null,[-PI/2,0,0]);dome.position.set(mid.x,0,mid.z);dome.scale.setScalar(1.35);
  const sp=[];for(let i=0;i<500;i++){v1.randomDirection();v1.y=Math.abs(v1.y)*.9+.08;v1.multiplyScalar(270);sp.push(v1.x+mid.x,v1.y,v1.z+mid.z)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));st.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.7,fog:false})));
  // 레일과 안 부딪히는 빈자리 찾기
  const used=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,free=(r,far=85)=>{for(let k=0;k<400;k++){const a=rnd()*PI*2,z=12+rnd()*far,x=mid.x+Math.cos(a)*z,y=mid.z+Math.sin(a)*z;let ok=used.every(u=>Math.hypot(u[0]-x,u[1]-y)>u[2]+r+4);if(ok)for(let i=0;i<tr.S.length;i+=8){const p=tr.S[i].p;if(Math.hypot(p.x-x,p.z-y)<r+7){ok=false;break}}if(ok){used.push([x,y,r]);return[x,y]}if(k%80===79)far+=35}return[mid.x+far*1.4,mid.z-far]};
  const fw=[1,.72].map(k=>{const g=new T.Group(),[x,z]=free(14*k);g.position.set(x,25*k,z);g.scale.setScalar(k);g.rotation.y=rnd()*3;st.add(g);const w=new T.Group();g.add(w);for(const z of[-1.2,1.2]){const t=new T.Mesh(new T.TorusGeometry(20,.35,8,60),G(0x35e0ff));t.position.z=z;w.add(t)}for(let i=0;i<12;i++){const a=i/12*PI*2;put(w,'b',G(neon[i%5]),[Math.cos(a)*10,Math.sin(a)*10,0],[20,.25,.25],[0,0,a]);put(w,'s',M(neon[i%5]),[Math.cos(a)*20,Math.sin(a)*20,0],1.9);glow(w,neon[i%5],[Math.cos(a)*20,Math.sin(a)*20,1.5],8,.5)}for(const s of[-1,1])put(g,'c',0xffffff,[s*7,-13,0],[.5,29,.5],[0,0,s*.5]);return w});
  {const ca=new T.Group(),[x,z]=free(13);ca.position.set(x,-1,z);ca.rotation.y=Math.atan2(mid.x-x,mid.z-z);st.add(ca);for(const[x,z,h,r,c]of[[0,0,24,4,0xff8fd0],[-8,3,16,3,0xffc7ea],[8,3,17,3,0xffc7ea],[-4,8,11,2.4,0xffffff],[4,8,11,2.4,0xffffff]]){put(ca,'c',c,[x,h/2,z],[r,h,r]);put(ca,'k',0x7a3dff,[x,h+r*1.3,z],[r*1.4,r*2.8,r*1.4]);glow(ca,0xffe27a,[x,h+r*2.9,z],5,.9);for(let i=1;i<4;i++)put(ca,'b',G(0xffe27a),[x,h*i/4.3,z+r],[.9,1.6,.2])}}
  put(st,'s',0xffa04d,[mid.x-120,90,mid.z-150],22);const pr=put(st,new T.TorusGeometry(33,2.4,6,60),G(0xffe0a0),[mid.x-120,90,mid.z-150],[1,1,.2],[1.2,.3,0]);
  const bl=[];for(let i=0;i<14;i++){const g=new T.Group(),[x,z]=free(3,70);put(g,'s',M(neon[i%5]),[0,0,0],[2.4,2.9,2.4]);put(g,'b',0xc98553,[0,-4.4,0],[1,.8,1]);g.position.set(x,14+(i*13%34),z);st.add(g);bl.push(g)}
  const fwk=[];for(let i=0;i<5;i++){const g=new T.BufferGeometry(),d=[];for(let j=0;j<70;j++){v1.randomDirection();d.push(v1.x,v1.y,v1.z)}g.setAttribute('position',new T.Float32BufferAttribute(d,3));const p=new T.Points(g,new T.PointsMaterial({size:1.7,transparent:true,fog:false,blending:T.AdditiveBlending,depthWrite:false}));p.a=i*.5;p.n=0;st.add(p);fwk.push(p)}
  // 차와 가족
  const n=e.n,HC=[0xffb13d,0xc77dff,0x35e0ff,0xff7ac0,0x5fe07a,0xffe14a],SW=1.6,SC=.84,W=n*SW+.5,seat=i=>(i-(n-1)/2)*SW,rig=new T.Group();st.add(rig);const car=new T.Group();rig.add(car);const cc=0xf0452f;
  put(car,rbox(W+.3,1,.5,.35),cc,[0,.4,-1.15]);put(car,rbox(W+.1,.4,.9,.2),0xffc52e,[0,.1,-1.5]);put(car,rbox(W,.25,2.1,.1),0x2b1a3f,[0,-.02,-.1]);for(const x of[-1,1]){put(car,rbox(.28,.9,2.4,.14),cc,[x*W/2,.4,-.05]);put(car,'s',G(0xfff2a8),[x*(W/2-.45),.5,-1.55],.2);glow(car,0xfff2a8,[x*(W/2-.45),.5,-1.7],1.7)}
  const hs=Array.from({length:n},(_,i)=>{const h=hero(e.who[i],-1);h.scale.setScalar(SC);h.position.set(seat(i),.02,.1);h.shadow.visible=false;car.add(h);const w=e.who[i];put(car,rbox(SW-.3,.3,.08,.1),HC[w],[seat(i),.55,-1.43]);put(car,'c',HC[w],[seat(i),1.02,-.72],[.07,SW-.35,.07],[0,0,PI/2]);h.bmp=0;return h});
  const wind=[];for(let i=0;i<18;i++){const m=put(rig,'b',G(0xffffff,{transparent:true,opacity:.55}),[0,-50,0],[.05,.05,3]);m.a=i/18;wind.push(m)}
  const S={score:0,cam:[0,3,6,0,2,-3],bars:{song:0,name:''},got:0,done:false,win:true,shake:0,hb:[.42,.5,.62,.76][n-1],front:0};let ex=0,cz=5.1;const cp=new V();
  const face=(cam,a)=>{cam.fov=2*Math.atan(Math.max(.36,(W/2+.55)/4.4/a))*180/PI;cam.position.set(0,2.35,-4.6).applyMatrix4(rig.matrixWorld);cam.quaternion.copy(rig.quaternion).multiply(q1.setFromEuler(eu.set(-.15,PI,0,'YXZ')));eu.order='XYZ'};
  S.view=(cam,a)=>{rig.updateMatrixWorld();if(S.front>0)return face(cam,a);cp.set(ex+(R()-.5)*S.shake,3.75+(R()-.5)*S.shake,cz);cam.position.copy(cp).applyMatrix4(rig.matrixWorld);cam.quaternion.copy(rig.quaternion).multiply(q1.setFromEuler(eu.set(-.19,-ex*.05,-ex*.06)))};S.selfie=face;S.hide=()=>S.front>0;
  const star=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.2:.46,a=i/10*PI*2+PI/2;star[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const stg=new T.ExtrudeGeometry(star,{depth:.16,bevelSize:.05,bevelThickness:.05,bevelSegments:2});
  const items=[];let nd=34,d=4,v=4,cb=0,upT=0,cnt=0,ban=-9,tag='',hold=null,done1=0,done2=0,spinA=0,snapped={},ht=0;const bw=W+2.2;
  const okTag=x=>{for(const k of[0,6,14]){const g=tr.at(x+k-6,ft).tag;if(g==='spin'||g==='fall'||g==='top'||g==='end')return 0}return tr.at(x,ft).tag==='flat'?2:1};
  const spawn=()=>{const ok=okTag(nd);if(!ok||nd>L-20){nd+=8;return}cnt++;const g=new T.Group(),beam=ok===2&&cnt%7===6&&okTag(nd+14)===2,big=!beam&&cnt%6===0,st5=[];if(beam){put(g,'b',G(0xff3d5a),[0,3.05,0],[bw,.7,.4]);const k=Math.floor(bw/2.1);for(let i=-k;i<=k;i++)put(g,'b',G(0xffffff),[i*1.05,3.05,.22],[.4,.7,.05],[0,0,.5]);for(const x of[-1,1])put(g,'c',0xffffff,[x*bw/2,1.4,0],[.12,4,.12])}
    else for(let i=0;i<n;i++){if(!big&&n>1&&R()<.3)continue;const c=HC[e.who[i]],x=seat(i)+(R()*2-1)*.62,y=1.75+R()*1.15,m=put(g,stg,Lam({color:c,emissive:c,emissiveIntensity:.55}),[x,y,0],big?1.35:.95);st5.push({m,w:glow(g,c,[x,y,0],2.1,.5),x,y,i})}
    tr.at(nd,ft);g.position.copy(ft.p);g.quaternion.copy(ft.q);st.add(g);items.push({g,d:nd,beam,big,st5});nd+=beam?24:13+R()*4};
  const reach=(c,i,x,y)=>{let b=9;for(let s=0;s<2;s++)for(const q of c.trail[s])b=Math.min(b,Math.hypot(seat(i)+cl(q.x,-2,2)*.95*SC-x,.02+cl(1.42-q.y*.95,.15,3.1)*SC-y));return b};
  // 멈춤 장면: 시간에 맞춰 말하고 찍기
  const TOP=[[0,()=>{S.front=9;S.bars.name='사진 찍을게요~ 포즈!';e.say('포즈!');e.snd('woo')}],[2.2,()=>{e.say('3');e.snd('beep')}],[3,()=>{e.say('2');e.snd('beep')}],[3.8,()=>{e.say('1');e.snd('beep')}],[4.6,()=>{S.snap='꼭대기 포즈';S.bars.name='';e.say('찰칵!')}],[5.3,()=>{S.front=0;ex=0}],[5.5,()=>{e.say('꺄아아악');e.snd('scream');hold=null;v=9}]];
  const POSE=[[0,()=>{S.front=99;S.bars.name='한 장 더! 웃긴 포즈~';e.say('포즈!');e.snd('woo')}],[2.2,()=>{e.say('3');e.snd('beep')}],[3,()=>{e.say('2');e.snd('beep')}],[3.8,()=>{e.say('1');e.snd('beep')}],[4.6,()=>{S.snap='마지막 포즈';S.bars.name='';e.say('찰칵!')}],[6.2,()=>{S.done=true}]];
  S.tick=(dt,t,cs)=>{const live=cs[0].live;tr.at(d,f);
    const h=f.p.y;let want=f.tag==='lift'?11:f.tag==='top'?7:f.tag==='fall'?36:f.tag==='spin'?12:f.tag==='end'?9:cl(Math.sqrt(90+22*Math.max(0,36-h))*.86,12,23);
    if(!live)want=S.score||t>3?0:3;if(live&&!done1&&d>=tr.stop){done1=1;hold={L:TOP,t:0,i:0}}if(live&&!done2&&d>=tr.pose){done2=1;hold={L:POSE,t:0,i:0}}
    if(hold){hold.t+=dt;want=0;v*=Math.exp(-dt*7);const H=hold;while(hold===H&&H.i<H.L.length&&H.t>=H.L[H.i][0])H.L[H.i++][1]()}
    v+=(want-v)*Math.min(1,dt*(f.tag==='fall'?2.6:1.7));d=Math.min(L-1,d+v*dt);tr.at(d,f);rig.position.copy(f.p);rig.quaternion.slerp(f.q,Math.min(1,dt*20));st.sun.target.position.copy(f.p);st.sun.position.set(f.p.x+4,f.p.y+11,f.p.z+5);
    if(f.tag!==tag){const was=tag;tag=f.tag;if(live){if(tag==='loop'){e.say('한 바퀴 휙');e.snd('scream')}if(tag==='cork'){e.say('꽈배기');e.snd('scream')}if(tag==='spin'){e.say('빙글빙글');e.snd('scream');spinA=0}if(tag==='drop'){e.say(n>1?'다 같이 만세':'만세');e.snd('scream')}if(tag==='fall')ht=0}}
    // 빙글빙글: 차가 제자리에서 세 바퀴 돌며 얼굴이 보임
    if(tag==='spin'){spinA=Math.min(PI*6,spinA+v*dt/46*PI*6.4);if(live&&!snapped.s&&spinA>PI*3.85){snapped.s=1;S.snap='빙글빙글'}}else if(spinA){spinA+=(PI*6-spinA)*Math.min(1,dt*6);if(PI*6-spinA<.02)spinA=0}car.rotation.y=spinA;
    if(tag==='fall'){ht+=dt;if(live&&!snapped.f&&ht>.55){snapped.f=1;S.snap='수직 낙하'}}
    while(nd<d+80&&nd<L)spawn();ex+=(cs.reduce((a,c)=>a+(c.lean||0),0)/cs.length*.6-ex)*Math.min(1,dt*5);cz+=((tag==='fall'?6.2:tag==='loop'?6:5.1)-cz)*Math.min(1,dt*3);S.shake=Math.max(0,(v-19)*.014);car.position.y=Math.sin(t*31)*.012*v/10;
    cs.forEach((c,i)=>{const k=hs[i];if(!k)return;k.pose(c,.5);k.b.rotation.z=Math.sin(t*2+i)*.04-(c.lean||0)*.12;k.bmp=Math.max(0,k.bmp-dt);k.position.x=seat(i)+Math.sin(k.bmp*45)*k.bmp*.3});
    if(live&&(tag==='drop'||tag==='fall'||hold&&hold.L===TOP)){const u=cs.filter(c=>c.upHeld).length;if(u){upT+=dt;S.score+=18*u*(u===n&&n>1?1.6:1)*dt;if(upT>.4){upT=0;e.snd('tick')}}}
    for(const o of items){for(const q of o.st5)q.m.rotation.y+=dt*3;const r=o.d-d;if(o.beam&&!o.w&&r<v*1.3){o.w=1;if(live){e.say('앉아');e.snd('warn')}}
      if(!o.ok&&r<1){o.ok=1;if(!live)continue;if(o.beam){let bad=0,who='';cs.forEach((c,i)=>{if(!hs[i])return;if(c.duck||c.wasDuck)S.score+=20;else{bad++;who=e.names[i];hs[i].bmp=.6}});if(!bad){e.say(n>1?'모두 휙':'휙');e.snd('good')}else{e.say(bad===1?who+' 꽁':bad+'명 꽁');e.snd('bad');cb=0}}
        else{let hit=0;for(const q of o.st5)if(reach(cs[q.i],q.i,q.x,q.y)<.66){hit++;q.m.visible=q.w.visible=false}if(hit){cb++;S.got+=hit;S.score+=hit*(o.big?25:10)+Math.min(cb,10);e.snd(o.big?'good':'coin');if(hit===n&&n>1&&o.st5.length===n){S.score+=20;e.say('전원 성공')}else if(cb%5===0)e.say(cb+'연속')}else cb=0}}
      if(r<(o.beam?-1.6:-7)){st.remove(o.g);o.dead=1}}
    for(let i=items.length;i--;)if(items[i].dead)items.splice(i,1);
    wind.forEach((m,i)=>{m.a+=dt*v*.05;if(m.a>1){m.a-=1;const a=R()*6.28,r=2.6+R()*3+W*.35;m.x=Math.cos(a)*r;m.y=2+Math.sin(a)*r}m.position.set(m.x||9,m.y||9,-16+m.a*24);m.visible=v>16&&!S.front;m.scale.z=v*.13});
    fw[0].rotation.z+=dt*.25;fw[1].rotation.z-=dt*.35;bl.forEach((b,i)=>b.position.y+=Math.sin(t+i)*.012);pr.rotation.z+=dt*.1;arcs.material.color.setHSL(0,0,.75+.25*Math.sin(t*6));
    for(const p of fwk){p.a+=dt;if(p.a>2||!p.n){p.a=p.n?0:p.a;p.n++;p.material.color.set(neon[(R()*5)|0]);v1.set((R()-.5)*70,22+R()*22,-70-R()*30).applyQuaternion(q1.setFromAxisAngle(UP,Math.atan2(-f.t.x,-f.t.z)));p.position.copy(f.p).add(v1)}p.scale.setScalar(1+Math.sqrt(p.a)*13);p.material.opacity=Math.max(0,1-p.a/1.7)}
    S.bars.song=cl(d/tr.pose,0,1);S.dbg=()=>({d,L,v,tag,stop:tr.stop,pose:tr.pose,tr})};
  S.end=()=>({title:'모두 완주',rows:[['점수',Math.floor(S.score)+'점'],['잡은 별',S.got+'개']]});return S}}];
