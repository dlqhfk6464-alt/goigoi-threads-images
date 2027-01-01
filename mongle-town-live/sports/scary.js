// 심야 학교: 다 같이 걷다가 귀신이 돌아보면 얼음, 다가오면 숨고, 쫓아오면 뛰기
import {T,Lam,put,tex,rbox} from './world.js';
import {G,glow,inst,ghosts} from './park.js';
import {monsters,jaw} from './monsters.js';
import {deal} from './funmon.js';
import {still} from './still.js';
import {effort} from './sports.js';
const V=T.Vector3,cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI;
const W=3,H=4.5,END=104;

export const SCARY=[{id:'school',coop:1,mood:'dread',name:'심야 학교',desc:'귀신이 돌아보면 얼음',c:'#1b3a4a',unit:'점',max:130,
 how:['제자리에서 걷거나 몸을 흔들면 앞으로 가요. "무궁화 꽃이 피었습니다" 가 끝나고 귀신이 홱 돌아보면 모두 얼음! 살짝 떨리는 건 괜찮지만 걷거나 팔을 흔들면 들켜요','"숨어" 가 나오면 다 같이 푹 앉으세요. "뛰어" 가 나오면 무릎을 빨리 들어서 도망쳐요','잡혀도 끝나지 않아요. 놀란 얼굴은 찰칵 찍혀서 끝나고 같이 봐요'],touch:'톡톡 누르면 걸어요. 귀신이 돌아보면 손을 떼고, "숨어" 는 아래로 쓸어내리세요',
 make(st,e){const n=e.n;
  st.hemi.intensity=.5;st.hemi.color.set(0x6f8fb0);st.hemi.groundColor.set(0x1a2426);st.sun.intensity=.05;st.sun.castShadow=false;st.environmentIntensity=.12;st.background=new T.Color(0x04060a);st.fog=new T.Fog(0x04060a,7,31);
  // 복도
  const wt=tex(512,512,(c,w,h)=>{const sf=e.soft;c.fillStyle=sf?'#ffd3ea':'#6d7a72';c.fillRect(0,0,w,h);c.fillStyle=sf?'#9fdcf5':'#3a5550';c.fillRect(0,250,w,262);c.fillStyle=sf?'#ffe58a':'#22332f';c.fillRect(0,244,w,8);if(sf){for(let i=0;i<14;i++){c.fillStyle=['#fff','#ffe58a','#ff9ac8'][i%3];c.beginPath();c.arc((i*97+40)%w,40+(i*61)%180,9,0,7);c.fill()}return}for(let i=0;i<16;i++){const x=(i*97+30)%w,l=70+(i*53)%210,q=c.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(10,8,6,.62)');q.addColorStop(1,'rgba(10,8,6,0)');c.fillStyle=q;c.fillRect(x,0,8+i%4*7,l)}for(let i=0;i<9;i++){c.fillStyle='rgba(8,12,10,.28)';c.beginPath();c.ellipse((i*149)%w,300+(i*71)%190,30+i*5,18+i*3,i,0,7);c.fill()}c.strokeStyle='#0d1412';c.lineWidth=2;for(const[x,y]of[[90,60],[330,130],[430,330]]){c.beginPath();c.moveTo(x,y);for(let k=1;k<9;k++)c.lineTo(x+Math.sin(k*2.1+x)*22,y+k*17);c.stroke()}});
  const ft=tex(256,256,c=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=['#39403c','#2c332f','#333a36'][(i*3+j*5)%3];c.fillRect(i*64+1,j*64+1,62,62)}c.fillStyle='rgba(0,0,0,.35)';for(let i=0;i<7;i++){c.beginPath();c.ellipse((i*67)%256,(i*101)%256,22,9,i,0,7);c.fill()}},2,2);
  const wl=[],fl=[],Q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));for(let z=8;z>-END-24;z-=5){for(const s of[-1,1])wl.push({p:[s*W,H/2,z],q:Q(0,-s*PI/2,0)});fl.push({p:[0,0,z],q:Q(-PI/2,0,0)})}
  inst(st,new T.PlaneGeometry(5.02,H),Lam({map:wt,roughness:.75}),wl);inst(st,new T.PlaneGeometry(W*2,5.02),Lam({map:ft,roughness:.28}),fl);inst(st,new T.PlaneGeometry(W*2,5.02),Lam({color:0x3c4441,roughness:.95}),fl.map(f=>({p:[0,H,f.p[2]],q:Q(PI/2,0,0)})));
  const lk=[],ld=[],lv=[];for(let i=0;i<6;i++){const z0=-8-i*18;for(let k=0;k<6;k++){lk.push({p:[-W+.27,1.05,z0-k*.72],s:[.5,2.1,.68]});ld.push({p:[-W+.54,1.05,z0-k*.72],s:[.03,1.98,.6]});for(let q=0;q<3;q++)lv.push({p:[-W+.56,1.7-q*.09,z0-k*.72],s:[.02,.03,.34]})}}
  inst(st,new T.BoxGeometry(1,1,1),Lam({color:0x2a3338}),lk);inst(st,new T.BoxGeometry(1,1,1),Lam({color:0x47606b,roughness:.4,metalness:.3}),ld,i=>[0xffffff,0xb9c4c0,0xd9b8a0][i%3]);inst(st,new T.BoxGeometry(1,1,1),G(0x0a0d0f),lv);
  // 달빛 창문과 교실 문
  const win=[],frm=[];for(let i=0;i<7;i++){const z=-15.5-i*18;win.push({p:[-W+.03,2.7,z],s:[.04,1.9,2.6]});for(const[y,q,a,b]of[[3.68,0,.1,2.8],[1.72,0,.1,2.8],[2.7,0,.07,2.7],[2.7,-1.35,2,.1],[2.7,0,2,.08],[2.7,1.35,2,.1]])frm.push({p:[-W+.07,y,z+q],s:[.1,a,b]})}
  inst(st,new T.BoxGeometry(1,1,1),G(0x24456e),win);inst(st,new T.BoxGeometry(1,1,1),Lam({color:0x1b1f22}),frm);
  const doors=[],hand=tex(128,128,c=>{c.fillStyle='rgba(120,8,16,.85)';for(let k=0;k<5;k++){c.beginPath();c.ellipse(28+k*18,42-Math.sin(k/4*PI)*18,7,24,(k-2)*.12,0,7);c.fill()}c.beginPath();c.ellipse(64,86,30,28,0,0,7);c.fill();for(let k=0;k<4;k++)c.fillRect(42+k*13,96,4,26+k*3)});
  for(let i=0;i<9;i++){const z=-6-i*13,g=new T.Group();g.position.set(W-.04,0,z);g.rotation.y=-PI/2;st.add(g);put(g,'b',0x1a1512,[0,1.45,0],[2.1,2.95,.08]);const d=new T.Group();d.position.set(-.95,0,.06);g.add(d);put(d,'b',0x4c3826,[.95,1.4,0],[1.86,2.78,.07]);const pane=put(d,'b',G(0x0a1016),[.95,1.95,.04],[1.1,.95,.03]);put(d,'s',0xb59a5a,[1.7,1.3,.08],.06);if(i%3===1&&!e.soft)put(d,new T.PlaneGeometry(.62,.62),G(0xffffff,{map:hand,transparent:true}),[1.05,1.92,.075],null,[0,0,.2]);
    const tx=tex(128,64,c=>{c.fillStyle='#d5d8c8';c.fillRect(0,0,128,64);c.fillStyle='#1a1a1a';c.font='900 34px sans-serif';c.textAlign='center';c.fillText(['3-1','3-2','3-3','과학실','음악실','3-4','보건실','4-4','미술실'][i],64,45)});put(g,new T.PlaneGeometry(1,.5),G(0x8d948c,{map:tx}),[0,3.25,.06],null,[0,0,i%4===2?.18:0]);
    const peek=new T.Group();for(const s of[-1,1])put(peek,'s',G(0xff2030),[s*.13,1.98,.09],[.05,.065,.02]);peek.visible=false;g.add(peek);doors.push({g,d,z,peek,o:0,pane})}
  const lp=[];for(let i=0;i<10;i++){const z=-3-i*12.5,m=put(st,'b',G(0xcfe8dc),[0,H-.08,z],[1.5,.07,.3]);m.rotation.z=i%4===1?.22:0;lp.push(m)}
  const ex=new T.Group();ex.position.set(0,0,-END-6);st.add(ex);put(ex,'b',0x20282a,[0,H/2,-.2],[W*2,H,.2]);put(ex,'b',G(0xbfe6ff),[0,1.6,0],[2.6,3.1,.06]);put(ex,'b',G(0x18c060),[0,3.7,.05],[1.6,.5,.08]);glow(ex,0x30ff90,[0,3.7,.3],3.4,.5);glow(ex,0xbfe6ff,[0,1.7,.4],7,.55);
  // 시점, 손전등
  const rig=new T.Group();st.add(rig);const fsh=new T.SpotLight(0xfff0d0,95,30,.5,.65,1.25);fsh.position.set(.3,1.7,.2);rig.add(fsh,fsh.target);const am=new T.PointLight(0x7fa8c8,3.2,9,1.4);am.position.set(0,2.8,.5);rig.add(am);const red=new T.PointLight(0xff1830,0,16,1.2);red.position.set(0,2.6,-3);rig.add(red);const face=new T.PointLight(0xe8f4ff,0,7,1.4);rig.add(face);
  const mm=monsters(rig,e.soft&&deal('school'),e.lv===1),gg=e.lv>1&&!e.soft?ghosts(rig):null,wh=mm.mkE(),dl=gg?gg.mkW():mm.mkC(),zb=gg?gg.mkG(0xff3030):mm.mkZ(),bs=mm.mkJ(),sk=zb,all=[wh,dl,bs,zb],ST=still();bs.scale.setScalar(1.35);let vo=null,vr=0;
  const S={score:0,cam:[0,2,0,0,2,-3],bars:{song:0,name:''},done:false,win:true,shake:0};let sway=0,bob=0,low=0,yaw=0,yw=0;const eu=new T.Euler(0,0,0,'YXZ'),q=new T.Quaternion();
  S.view=(cam,a)=>{rig.updateMatrixWorld();cam.position.set(sway+(R()-.5)*S.shake,2.05+Math.abs(Math.sin(bob))*.07-low*.95+(R()-.5)*S.shake,0).applyMatrix4(rig.matrixWorld);cam.quaternion.setFromEuler(eu.set(-.02-low*.02,yw-sway*.08,Math.sin(bob)*.012));S.hb=.62};
  const cad=Array.from({length:n},()=>effort()),dk=Array(n).fill(-9);let d=0,v=0,mode='walk',mt=0,ev=null,i0=0,dark=0,turns=0,ok=0,caught=0,gap=7,stp=0,look=0,wind=0;
  // 어디쯤에서 무슨 일이 생기는지
  const LV=e.lv,PLAN=[[[4,'mu',wh,2],[27,'hide',dl],[36,'mu',dl,1],[50,'hide',zb],[55,'run',bs]],[[4,'mu',wh,2],[24,'boo',sk],[27,'hide',dl],[33,'slam'],[36,'mu',wh,1],[50,'hide',zb],[55,'run',bs]],[[4,'mu',wh,2],[14,'slam'],[17,'boo',dl],[22,'hide',bs],[28,'boo',sk],[33,'slam'],[36,'mu',dl,2],[44,'boo',wh],[49,'hide',zb],[53,'slam'],[55,'run',bs]]][LV];
  const rush=(o,why,who)=>{all.forEach(x=>x.visible=x===o);ev={k:'rush',t:0,o,why,who,x:o.position.x,y:o.position.y,z:o.position.z,ry:o.rotation.y};e.snd('scare');if(LV>1)e.snd('scream');S.scream=why?'들킨 순간':'깜짝 놀란 순간'};
  const say=x=>S.bars.name=x;
  S.tick=(dt,t,cs)=>{const live=cs[0].live;mt+=dt;let ef=0;cs.forEach((c,i)=>{cad[i].feed(t,c.ev);ef+=Math.max(cad[i].get(t,dt,c),Math.min(4.5,Math.max(0,(c.move||0)-.9)*1.05))/n;if(c.duck||(c.rise||0)<-.3)dk[i]=t});let moved=[];if(mode==='mu'&&look&&!ev){if(mt>.95){if(!S.sb){S.sb=1;ST.begin()}moved=ST.moved(dt,cs,e.touch)}else S.sb=0}
    const go=live&&!ev&&(mode==='walk'||mode==='mu'&&look===0||mode==='run');v+=((go?Math.min(mode==='run'?5.4:3.6,ef*(mode==='run'?1.05:.85)):0)-v)*Math.min(1,dt*(go?3:9));if(v<.03)v=0;d=Math.min(END,d+v*dt);bob+=v*dt*2.4;if((bob/PI|0)!==stp){stp=bob/PI|0;e.snd('step')}
    sway+=(cs.reduce((a,c)=>a+(c.lean||0),0)/n*.6-sway)*Math.min(1,dt*5);low+=((cs.filter(c=>c.duck).length>=n/2?1:0)-low)*Math.min(1,dt*7);S.shake=Math.max(0,S.shake-dt*.6);rig.position.z=-d;yw+=(yaw-yw)*Math.min(1,dt*6);
    red.intensity=0;face.intensity=0;let dk1=0;
    if(live&&!ev&&mode==='walk'&&PLAN[i0]&&d>=PLAN[i0][0]){const p=PLAN[i0++];mode=p[1];mt=0;turns=p[3]||0;look=0;wind=0;const o=p[2];
      if(mode==='mu'){o.visible=true;o.position.set(0,1.75,-15);o.rotation.set(0,PI,0);e.snd('creak');vo=null;say('저기… 누가 서 있어요. 살금살금')}
      else if(mode==='boo'){e.snd('creak');say('')}else if(mode==='hide'){o.visible=false;say('발소리가 들려요. 숨어!');e.say('숨어');e.snd('warn');e.voice('어디 숨었니?',{pitch:.5,rate:.8})}
      else if(mode==='slam'){for(const x of doors)if(Math.abs(-d-x.z-5)<9)x.sl=1;e.snd('boom');e.say('쾅');S.shake=.3;mode='walk'}
      else if(mode==='run'){o.visible=true;gap=8.5;say('뒤에 있어요. 뛰어!');e.say('뛰어');e.snd('roar');e.voice('거기 서라',{pitch:.3,rate:.75});yaw=PI}}
    if(ev){ev.t+=dt;const o=ev.o,u=Math.min(1,ev.t/.14),z=1-(1-u)**2,sh=ev.t<.7?1:0,b=mode==='run'?1:-1;o.visible=ev.t<.85;const c=o===bs?1.5:1;o.position.set(lerp(ev.x,sway,z)+(R()-.5)*.1*sh,lerp(ev.y,1.55-(c-1)*.8,z)+(R()-.5)*.1*sh-low*.9,lerp(ev.z,b*(1.05+c*.18),z));o.rotation.set(0,b>0?PI:0,(R()-.5)*.22*sh);jaw(o,1);for(const k of[-1,1])o['a'+k].position.set(k*1.15,-.05,.1);face.position.set(0,2.4-low*.9,b*.1);face.intensity=ev.t<.85?3:0;S.shake=.2*sh;
      if(ev.t>1.25){for(const k of[-1,1])o['a'+k].position.set(k*.8,.1,.55);if(ev.why){caught++;e.say(ev.who||'으악')}else e.say('깜짝이야');ev=null;if(mode==='run'){o.visible=true;gap=8;o.position.set(0,1.4,8)}else if(mode==='mu'&&turns>0){o.visible=true;o.position.set(0,1.75,-13);o.rotation.set(0,PI,0);look=0;mt=0;wind=0;vo=null}else{o.visible=false;mode='walk';say('')}}}
    else if(mode==='walk'){if(d<.05&&!S.gone){wh.visible=true;wh.position.set(0,1.75,-5.6);wh.rotation.set(0,0,Math.sin(t*2)*.05);jaw(wh,.3)}else if(!S.gone){S.gone=1;wh.visible=false;dark=1.3;e.snd('creak')}if(live&&t>2&&d<4)say('제자리걸음으로 앞으로 가요')}
    else if(mode==='mu'){const o=PLAN[i0-1][2];if(look===0){o.position.z=Math.min(-4.2,o.position.z+v*dt);o.position.x=Math.sin(t*1.3)*.05;o.rotation.y=PI;jaw(o,.05);if(live)wind+=dt;if(live&&wind>.7&&!vo){vr=[1,.72,1.35,.9][(R()*4)|0];vo=e.voice('무궁화 꽃이 피었습니다',{pitch:.75,rate:vr,clip:1});say('무궁화 꽃이…')}if(vo&&wind>1.6&&vo()){look=1;mt=0;S.sb=0;say('피었습니다! 얼음!');e.snd('dash');e.say('얼음');S.shake=.1}}
      else{const f=Math.min(1,mt/.16);o.rotation.y=PI*(1-f);jaw(o,.5+Math.sin(t*17)*.08);o.position.x=Math.sin(t*23)*.015;red.position.set(0,2.6,o.position.z+2.4);red.intensity=26*f;dk1=.45;if((mt*1.25|0)!==S.hb1){S.hb1=mt*1.25|0;e.snd('heart')}
        if(live&&mt>.95&&moved.length){turns--;const w=moved[0];rush(o,1,n>1?e.names[w]+' 움직였다':'움직였다')}
        else if(mt>[2.9,3.6,4.4][e.lv]){ok++;turns--;S.score+=40;e.snd('good');e.say('안 들켰다');look=0;wind=0;mt=0;vo=null;if(turns<=0){dark=1;o.visible=false;mode='walk';say('사라졌다…')}}}}
    else if(mode==='boo'){dk1=mt>.25?1:0;if(mt>1.7){const o=sk;o.position.set(0,1.7,-5);rush(o,0)}}
    else if(mode==='hide'){const o=PLAN[i0-1][2],p=mt/3.2;dk1=.35;if(p>.32){o.visible=true;o.rotation.set(0,Math.sin(t*2)*.3,Math.sin(t*3)*.1);o.position.set(Math.sin(t*1.7)*1.1,1.85,lerp(-13,-1.9,cl((p-.32)/.62,0,1)));jaw(o,.25+Math.sin(t*4)*.15);red.position.set(0,2.6,o.position.z+2);red.intensity=14}if((mt*1.6|0)!==S.hb1){S.hb1=mt*1.6|0;e.snd('heart')}
      if(live&&p>=1){const no=dk.map((x,i)=>t-x>1.7?i:-1).filter(i=>i>=0);if(no.length)rush(o,1,n>1?e.names[no[0]]+' 들켰다':'들켰다');else{ok++;S.score+=60;e.say('지나갔다');e.snd('good');o.visible=false;mode='walk';say('휴… 다시 걸어요')}}}
    else if(mode==='run'){const o=bs,bv=[1.6,2.4,3.1][e.lv],vg=bv+Math.max(0,v-bv)*.88+Math.sin(t*1.9)*.7+(gap-3.4)*.24;if(live){gap=cl(gap+(v-vg)*dt,0,10);o.position.set(Math.sin(t*2.6)*.5,1.35+Math.sin(t*9)*.12,gap+1.2);o.rotation.set(.12,PI,Math.sin(t*7)*.12);jaw(o,.6+Math.sin(t*13)*.35);for(const k of[-1,1])o['a'+k].position.y=.3+Math.sin(t*11+k*1.5)*.3;red.position.set(0,2.6,gap-.8);red.intensity=20;S.shake=Math.max(S.shake,.05*cl(1-gap/7,0,1));say(gap<3.4?'더 빨리! 바로 뒤예요':'뛰어! 나가는 문까지 '+Math.ceil(END-d)+'m');if((t*2.4|0)!==S.hb1){S.hb1=t*2.4|0;e.snd('heart')}if(gap<.7)rush(o,1,'잡혔다')}
      if(live&&d>=END-.05){mode='out';mt=0;yaw=0;say('');o.visible=false;S.score+=150;e.say('탈출');e.snd('win')}}
    else if(mode==='out'){rig.position.z=-END-Math.min(1,mt/1.6)*3.4;if(mt>2.1)S.done=true}
    dark=Math.max(0,dark-dt*.8);dk1=Math.max(dk1,dark);const fk=Math.sin(t*1.7)>.9||Math.sin(t*23+Math.sin(t*5)*4)>.93?.35:1,li=1-dk1*.96;fsh.intensity=[130,95,58][LV]*li*(mode==='run'?.8:1);am.intensity=[5,3.2,1.5][LV]*(1-dk1*.8);fsh.target.position.set(sway*1.6+Math.sin(t*.8)*.25,1.55+Math.sin(t*1.1)*.12-low*.5,mode==='run'||yaw?8:-8);fsh.position.z=0;lp.forEach((m,i)=>{const k=(i%3===1?fk:i%3===2?.12:.5)*li;m.material.color.setRGB(.75*k,.92*k,.82*k)});
    for(const x of doors){x.sl&&(x.sl=Math.max(0,x.sl-dt));const near=Math.abs(-d-x.z-6)<3.5;x.peek.visible=near&&mode==='walk'&&Math.sin(x.z*3)>0&&!dark;x.d.rotation.y=-(x.sl?Math.sin(x.sl*24)*.12*x.sl:0)-(Math.cos(x.z*5)>.4?.22+Math.sin(t*.7+x.z)*.1:0)}
    if(live)S.score+=v*dt*4;S.bars.song=d/END;S.dbg=()=>({d,v,mode,mt,look,gap,turns,ok,caught,ev:ev&&ev.t,yw})};
  S.end=()=>({title:mode==='out'?'심야 학교 탈출':'아침이 밝았다',rows:[['안 들킨 횟수',ok+'번'],['귀신한테 들킨 횟수',caught+'번']]});return S}}];
