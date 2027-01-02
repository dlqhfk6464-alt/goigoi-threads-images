// 같이 하는 게임: 괴물 토벌대, 네온 댄스
import {T,M,Lam,figure,text3,put,rbox,shadow,tex,hero} from './world.js';
import {G,glow,sky} from './park.js';
const V=T.Vector3,cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI;
const rock=(p,c,pos,s,o={})=>{const m=new T.Mesh(new T.IcosahedronGeometry(1,1),Lam({color:c,roughness:.7,flatShading:true,...o}));m.position.set(...pos);m.scale.set(...(s.length?s:[s,s,s]));m.castShadow=m.receiveShadow=true;p.add(m);return m};
const BASE=[{n:'용암 골렘',c:0x3b2a35,g:0xff6a1f,hp:15},{n:'심연의 짐승',c:0x17364a,g:0x2dffd0,hp:19},{n:'그림자 마왕',c:0x2b1448,g:0xff2d78,hp:26}];

export const COOP=[
{id:'raid',kick:1,coop:1,mood:'fight',name:'괴물 토벌대',desc:'힘을 합쳐 셋 다 잡아라',c:'#c4102f',unit:'점',max:30,
 how:['발차기나 주먹으로 에너지탄을 쏴요. 제자리걸음만 해도 나가요. 빛나는 약점 쪽이면 세 배','"앉아" 는 무릎 살짝 굽히기, "막아" 는 한쪽 다리 들고 버티기나 만세','필살기가 다 차면 모두 같이 만세! 모두 동시에 들어야 나가요'],touch:'누르면 공격, 아래로 쓸면 앉기, 위로 쓸면 방패와 필살기예요',
 make(st,e){const BOSS=BASE.map((b,i)=>Math.random()<.5?b:{...b,...[{n:'얼음 거인',c:0x2a4a6a,g:0x8fe8ff},{n:'늪 괴물',c:0x2c4422,g:0xb8ff3a},{n:'번개 폭군',c:0x3a3412,g:0xffe23a}][i]});
  st.hemi.intensity=1.25;st.hemi.color.set(0x9fb4ff);st.hemi.groundColor.set(0xff5a3d);st.sun.intensity=1.5;sky(st,'#0a0620','#3a1250','#ff6a3d');st.fog=new T.Fog(0x3a1250,34,120);
  const gt=tex(256,256,c=>{c.fillStyle='#231a3a';c.fillRect(0,0,256,256);c.strokeStyle='#3d2f63';c.lineWidth=5;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,256);c.moveTo(0,i*64);c.lineTo(256,i*64);c.stroke()}},14,14);put(st,new T.PlaneGeometry(120,120),Lam({map:gt}),[0,0,-20],null,[-PI/2,0,0]);
  const cir=[3.4,5.2].map((r,i)=>put(st,new T.TorusGeometry(r,.07,6,60),G(i?0x35e0ff:0xffc52e),[0,.05,1.6],null,[PI/2,0,0]));
  for(let i=0;i<26;i++){const s=i%2?1:-1,x=s*(11+(i*7%19)),z=-4-i*2,h=6+(i*11%17);const b=put(st,'b',[0x2a1f4d,0x352863,0x211840][i%3],[x,h/2-.5,z],[4+i%3,h,4],[0,0,(i%5===0?.12:0)*s]);for(let k=0;k<5;k++)put(st,'b',G([0xffc52e,0x35e0ff,0xff3d9a][(i+k)%3]),[x-s*(2.05+(i%3)/2),1.5+k*(h-2)/5,z+((k*5+i)%3-1)],[.08,.6,.7])}
  const heroes=[],n=e.n;for(let i=0;i<n;i++){const h=hero(e.who[i],-1);h.position.set((i-(n-1)/2)*(n>2?2.5:4.2),0,2.2);st.add(h);h.sh=put(st,new T.CircleGeometry(1.55,6),G([0xffb13d,0xc77dff,0x35e0ff,0xff7ac0,0x5fe07a,0xffe14a][e.who[i]],{transparent:true,opacity:0,side:2,depthWrite:false}),[h.position.x,2,.7]);h.hurt=0;h.p=[0,0];heroes.push(h)}
  // 괴물
  const B=new T.Group();B.position.set(0,0,-8.5);st.add(B);let bs=null;const parts={};
  const mk=k=>{B.clear();const o=BOSS[k],sk={},gm=G(o.g);parts.gm=gm;const b=parts.b=new T.Group();B.add(b);
    rock(b,o.c,[0,3.6,0],[3,2.9,2]);rock(b,o.c,[0,1.3,0],[2,1.5,1.5]);for(const[x,y,a]of[[-1,3.4,.5],[.7,4.2,-.6],[.2,2.4,.9],[-.5,4.6,-.3],[1.3,3,.2]])put(b,'b',gm,[x,y,1.95-Math.abs(x)*.28],[.14,1.05,.14],[0,0,a]);glow(b,o.g,[0,3.6,2.3],5,.55);
    const h=parts.h=new T.Group();h.position.set(0,6.5,.7);b.add(h);rock(h,o.c,[0,0,0],[1.6,1.35,1.4]);const j=parts.j=new T.Group();j.position.set(0,-.7,.4);h.add(j);rock(j,o.c,[0,-.3,.4],[1.2,.45,1]);
    for(let i=0;i<6;i++){put(h,'k',0xfff1d6,[(i-2.5)*.34,-.62,1.42-Math.abs(i-2.5)*.1],[.13,.42,.13],[PI,0,0]);if(i%2)put(j,'k',0xfff1d6,[(i-2.5)*.36,.2,1.25],[.13,.45,.13])}
    put(h,'b',gm,[0,-.75,1],[1.5,.2,.3]);const ey=k===1?[[-.6,.3],[.6,.3],[0,.75]]:k===2?[[-.6,.2],[.6,.2],[-.35,.65],[.35,.65]]:[[-.6,.25],[.6,.25]];for(const[x,y]of ey){put(h,'b',gm,[x,y,1.32],[.5,.2,.2],[0,0,x?-Math.sign(x)*-.35:0]);glow(h,o.g,[x,y,1.55],1.7,.8)}
    for(const s of[-1,1]){const kH=k===2?2.9:k===1?1.4:2;put(h,'k',0xe9dcc4,[s*1.35,1.15,0],[.38,kH,.38],[0,0,-s*.7]);if(k)put(h,'k',0xe9dcc4,[s*.65,1.6,-.1],[.24,1.3,.24],[0,0,-s*.25]);
      const a=parts[s]=new T.Group();a.position.set(s*3,4.6,0);b.add(a);rock(a,o.c,[0,0,0],1.25);rock(a,o.c,[s*.7,-1.5,.5],[.8,1.3,.8]);rock(a,o.c,[s*.8,-2.9,1.2],1.15);for(let i=-1;i<2;i++)put(a,'k',0xfff1d6,[s*.8+i*.5,-3.2,2.3],[.2,.9,.2],[PI/2,0,0]);for(let i=0;i<2;i++)put(a,'k',gm,[s*(.2+i*.6),1.2-i*.4,-.1],[.25,1.1,.25],[0,0,-s*.4])}
    if(k===2)for(const s of[-1,1])for(let i=0;i<4;i++)put(b,'k',0x451a75,[s*(3.4+i*1.1),6.6-i*.7,-1.2],[.7,3.6,.15],[0,0,-s*(.5+i*.32)]);shadow(B,4,.4)};
  const weak=new T.Group();put(weak,'s',G(0xffffff),[0,0,0],.5);const wr=put(weak,new T.TorusGeometry(.95,.09,8,32),G(0xfff35a));glow(weak,0xfff35a,[0,0,.1],3.6,.9);st.add(weak);weak.visible=false;
  const beam=put(st,'c',G(0xff2d4d,{transparent:true,opacity:.85}),[0,2.35,1.6],[.28,26,.28],[0,0,PI/2]);beam.visible=false;const ball=rock(st,0x4a2a2a,[0,0,0],1.3);const bg=glow(ball,0xff6a1f,[0,0,0],4.5,.9);ball.visible=false;
  const ult=put(st,'c',G(0xffffff,{transparent:true,opacity:.9}),[0,3.2,-3],[1,1,1],[PI/2,0,0]);const ug=glow(st,0x7ae8ff,[0,3.5,-6.5],20,0);ult.visible=false;
  const shots=[];for(let i=0;i<32;i++){const g=new T.Group();g.m=put(g,'s',G(0xffffff),[0,0,0],[.24,.24,.6]);g.w=glow(g,0x35e0ff,[0,0,0],1.8,.9);g.visible=false;g.l=0;st.add(g);shots.push(g)}
  const sp=[];for(let i=0;i<40;i++){const m=put(st,'b',G(i%2?0xffc52e:0xff5a2a),[0,-9,0],.22);m.l=0;m.v=new V();sp.push(m)}let si=0;const spark=(x,y,z,k,f=7)=>{for(let i=0;i<k;i++){const m=sp[si++%40];m.position.set(x,y,z);m.v.randomDirection().multiplyScalar(f*(.5+R()));m.l=.7}};
  const mul=[1.2,1.7,2.4][e.lv]*(1+.55*(n-1));let k=-1,hp=0,mx=1,ph='in',pt=0,atk=null,next=2.4,an=0,ws=0,wt=0,fl=0,uc=0,ut=0,uS=0,hint=0;
  const S={score:0,cam:[0,4.7,9.6,0,3.7,-6,[.42,.5,.56,.66][n-1]],bars:{hp:1,name:'',team:1,ult:0},life:100,done:false,win:false,shake:0,far:1};
  const go=i=>{k=i;mk(i);mx=hp=BOSS[i].hp*mul;S.bars.name=BOSS[i].n;ph='in';pt=0;atk=null;next=1.6;e.say(BOSS[i].n+' 등장');e.snd('roar')};
  const hurt=(d,m)=>{S.life-=d*[.8,1,1.25][e.lv];S.shake=.4;e.say(m);e.snd('bad');if(S.life<=0){S.life=70;S.rev=(S.rev||0)+1;S.fresh=1.6;e.say('다시 일어났다');e.snd('ult')}};
  const dmg=(d,x,y)=>{if(ph!=='on')return;hp-=d;fl=1;S.score+=d*10|0;spark(x,y,-6,4);if(hp<=0){ph='die';pt=0;atk=null;weak.visible=false;S.score+=300;e.say(BOSS[k].n+' 격파');e.snd('boom')}};
  go(0);
  S.tick=(dt,t,cs)=>{const c0=cs[0],live=c0.live;pt+=dt;S.shake=Math.max(0,S.shake-dt);fl=Math.max(0,fl-dt*5);
    if(ph==='in'){B.position.y=lerp(-9,0,Math.min(1,pt/1.0));B.position.x=Math.sin(pt*40)*.12*(pt<1.0);if(pt>1.0)ph='on'}
    if(ph==='die'){B.position.y=-pt*3.4;B.rotation.z=Math.sin(pt*30)*.06;S.shake=.25;if((pt*12|0)%2)spark((R()-.5)*6,2+R()*4,-6,2,9);if(pt>1.2){B.rotation.z=0;if(k<2){S.life=Math.min(100,S.life+25);go(k+1)}else{S.done=true;S.win=true;S.score+=Math.round(S.life*5);ph='end'}}}
    // 약점
    if(ph==='on'&&live){wt-=dt;if(wt<=0){ws=ws>0?-1:1;wt=2.6}weak.visible=!atk||atk.k!=='beam';weak.position.set(ws*2.5,4.5+Math.sin(t*3)*.5,-5.6);wr.scale.setScalar(1+Math.sin(t*9)*.15)}
    // 영웅들
    let ups=0;cs.forEach((c,i)=>{const h=heroes[i];if(!h)return;h.pose(c,.7);h.b.position.y=lerp(h.b.position.y,c.duck?-.6:0,.3);const up=c.upHeld;if(up)ups++;const guard=(up||c.legUp)&&atk&&atk.k==='rock';h.sh.material.opacity=lerp(h.sh.material.opacity,guard?.6:0,.3);h.sh.rotation.z+=dt;
      if(live&&ph==='on')for(const x of c.ev){const s=x==='punch0'?0:x==='punch1'?1:-1;if(s<0||up)continue;h.p[s]=1;const w=weak.visible&&(s?1:-1)===ws,g=shots.find(q=>q.l<=0);e.snd(w?'zap2':'zap');uc=Math.min(100,uc+(w?5:2.4)/(1+.35*(n-1)));if(g){g.l=.24;g.visible=true;g.f=new V(h.position.x+(s?.9:-.9),2,1.2);g.to=w?weak.position.clone():new V((R()-.5)*3,3.4+R()*2,-6.6);g.d=w?3:1;g.w.material.color.set(w?0xfff35a:[0xff8a3d,0xc77dff,0x35e0ff,0xff7ac0][e.who[i]]);g.position.copy(g.f)}}
      for(let s=0;s<2;s++){h.p[s]=Math.max(0,h.p[s]-dt*4.5);if(h.p[s]>0)h.arm(s,(s?1:-1)*.8,2,.5+1.9*Math.sin(h.p[s]*PI),.6)}
      h.hurt=Math.max(0,h.hurt-dt);h.rotation.z=Math.sin(h.hurt*30)*h.hurt*.5});
    for(const g of shots)if(g.l>0){g.l-=dt;g.position.lerpVectors(g.f,g.to,1-Math.max(0,g.l)/.24);if(g.l<=0){g.visible=false;dmg(g.d,g.to.x,g.to.y);if(g.d>1)spark(g.to.x,g.to.y,-5,6,10)}}
    // 필살기
    if(uS>0){uS-=dt;ult.visible=true;const q=Math.sin(Math.min(1,(1.3-uS)*3)*PI/2)*Math.min(1,uS*4);ult.scale.set(1.2*q+.01,8,1.2*q+.01);ult.position.z=-4.4;ult.material.color.setHSL((t*1.5)%1,1,.8);ug.material.opacity=q;S.shake=.35;for(const h of heroes)for(let i=0;i<2;i++)h.arm(i,i?.5:-.5,2.7,1.2,.5);if(uS<=0){ult.visible=false;ug.material.opacity=0;dmg(17*(1+.55*(n-1)),0,4);spark(0,4,-5,24,13);e.snd('boom')}}
    else if(live&&ph==='on'&&uc>=100&&(!atk||atk.k!=='beam')){if(t>hint){hint=t+3;e.say(n>2?'모두 만세':n>1?'둘 다 만세':'만세 필살기');e.snd('warn')}if(ups>=n&&(!atk||atk.k==='rock')){uc=0;uS=1.3;atk=null;ball.visible=false;next=2.4;e.say('필살기');e.snd('ult')}}
    // 괴물 공격
    if(live&&ph==='on'&&uS<=0){if(!atk&&(next-=dt)<=0){an++;atk=an%2?{k:'beam',t:0,d:1.9}:{k:'rock',t:0,d:2};e.say(atk.k==='beam'?'앉아':'막아');e.snd('warn')}}
    if(atk){atk.t+=dt;const p=atk.t/atk.d;if(atk.k==='beam'){weak.visible=false;parts.h.rotation.x=.25;parts.j.rotation.x=.55;beam.visible=p>.72;beam.position.z=lerp(-5,3.4,(p-.72)/.28);beam.position.y=2.45;}
      else{ball.visible=p>.25;const q=(p-.25)/.75;ball.position.set(0,5+Math.sin(q*PI)*3-q*2.6,lerp(-6,1.2,q));ball.rotation.x+=dt*6;ball.scale.setScalar(.8+q);parts[1].rotation.x=parts[-1].rotation.x=p<.25?-2.2*p*4:lerp(parts[1].rotation.x,0,.12)}
      if(p>=1){let bad=0,who='';cs.forEach((c,i)=>{if(!heroes[i])return;const ok=atk.k==='beam'?(c.duck||c.wasDuck):c.wasUp||c.upHeld||c.legUp;if(ok){S.score+=40}else{bad++;who=e.names[i];heroes[i].hurt=.6}});if(atk.k==='rock')spark(0,2.4,1,18,9);beam.visible=ball.visible=false;atk=null;next=Math.max(1.2,2.5-k*.4-e.lv*.2);if(bad)hurt(12*bad/ n+(bad===n?4:0),bad<n?(bad===1?who+' 맞았다':bad+'명 맞았다'):'으악');else{e.say(n>2?'모두 성공':n>1?'둘 다 성공':'성공');e.snd('good')}}}
    else{parts.h.rotation.x=Math.sin(t*1.6)*.06;parts.j.rotation.x=.12+Math.abs(Math.sin(t*2.1))*.16;for(const s of[-1,1])parts[s].rotation.x=Math.sin(t*1.7+s)*.16}
    parts.b.rotation.y=Math.sin(t*.8)*.12;parts.b.position.z=-fl*.35;parts.b.scale.setScalar(1+Math.sin(t*2)*.012+fl*.02);parts.gm.color.set(fl>.3?0xffffff:BOSS[k].g);
    for(const m of sp)if(m.l>0){m.l-=dt;m.v.y-=12*dt;m.position.addScaledVector(m.v,dt);m.rotation.x+=dt*9;m.scale.setScalar(.26*Math.max(.01,m.l));if(m.l<=0)m.position.y=-9}
    cir[0].rotation.z+=dt*.4;S.cam[0]=(R()-.5)*S.shake*.7;S.cam[1]=4.7+(R()-.5)*S.shake*.7;
    S.bars.hp=Math.max(0,hp/mx);S.bars.team=S.life/100;S.bars.ult=uc/100};
  S.end=()=>({title:S.win?'괴물 셋 다 물리쳤다':k?'괴물 '+k+'마리 물리쳤다':'괴물이 겁먹었다',rows:[['우리 가족 점수',Math.floor(S.score)+'점'],['물리친 괴물',(S.win?3:k)+' / 3'],...(S.rev?[['넘어져도 다시 일어난 횟수',S.rev+'번']]:[])]});return S}},

];
