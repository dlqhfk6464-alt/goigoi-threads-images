// 네온 무대 두 가지: 화살표 댄스, 퀴즈 댄스
import {T,M,Lam,text3,plain,put,rbox,hero} from './world.js';
import {G,glow} from './park.js';
import {ask,LV,abOk} from './study.js';
import {arms,newA} from './arms.js';
const cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI;
const COL=[0xff4fa3,0x35e0ff,0xffd23e,0x6dff6a],ROT=[PI/2,PI,0,-PI/2];   // ← ↓ ↑ →
export const arrowG=(()=>{const s=new T.Shape();[[0,.62],[.6,0],[.27,0],[.27,-.56],[-.27,-.56],[-.27,0],[-.6,0]].forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.06,bevelThickness:.07,bevelSegments:3});g.translate(0,0,-.08);return g})();
const drop=o=>{o.parent?.remove(o);o.traverse(m=>{if(m.isMesh){if(m.geometry!==arrowG)m.geometry.dispose();if(m.material.map)m.material.map.dispose();m.material.dispose?.()}})};
// 몸짓 → 방향. 왼팔 옆으로 ←, 오른팔 옆으로 →, 손 위로 ↑, 숙이기 ↓
function dirs(c,D,touch,t){const q=D.on;if(!touch){const ev=arms(c,D.A??=newA(),t);if(c.ev.includes('jump')&&!ev.includes(2))ev.push(2);D.on=[...D.A.on];for(const k of ev)D.at[k]=t;return ev}
  const n=[0,1,2,3].map(k=>t<(D.tp[k]||-1)),ev=[];for(let k=0;k<4;k++){if(n[k]&&!q[k]){ev.push(k);D.at[k]=t}q[k]=n[k]}return ev}
const newD=()=>({on:[false,false,false,false],at:[-9,-9,-9,-9],tp:[],off:0,cb:0,mx:0,ok:0,all:0,spin:0,jt:0});

export function stage(st,e){
  st.hemi.intensity=1.4;st.hemi.color.set(0xb9a4ff);st.hemi.groundColor.set(0xff3d9a);st.sun.intensity=1.3;st.background=new T.Color(0x0d0524);st.fog=new T.Fog(0x0d0524,18,50);
  const n=e.n,im=new T.InstancedMesh(new T.BoxGeometry(1.28,.16,1.28),G(0xffffff),99),mm=new T.Matrix4(),cc=new T.Color();im.frustumCulled=false;for(let i=0;i<99;i++){im.setMatrixAt(i,mm.makeTranslation((i%11-5)*1.36,-.08,(i/11|0)*1.36-5.4));im.setColorAt(i,cc.set(0x222244))}st.add(im);
  put(st,'b',0x1a0f38,[0,-.5,0],[17,.7,14]);put(st,'b',G(0xff3d9a),[0,-.1,6.8],[17,.12,.12]);put(st,'b',0x0b0618,[0,5.3,-7.4],[14.6,8.4,.4]);const sm=put(st,'b',G(0x241058),[0,5.3,-7.15],[14,7.8,.1]);
  const eq=[];for(const s of[-1,1])for(let i=0;i<4;i++){put(st,rbox(2,1.65,1.6,.2),0x1a1230,[s*9,1+i*1.75,-5.5]);const m=put(st,'c',G(i%2?0x35e0ff:0xffc52e),[s*9,1+i*1.75,-4.6],[.6,.05,.6],[PI/2,0,0]);eq.push(m)}
  const bm=[];for(let i=0;i<8;i++){const m=put(st,new T.ConeGeometry(1.5,13,16,1,true),G([0xff3d9a,0x35e0ff,0xffc52e,0x8dff5a][i%4],{transparent:true,opacity:.07,side:2,blending:T.AdditiveBlending,depthWrite:false}),[0,-6.5,0]),p=new T.Group();p.position.set((i-3.5)*2.3,11,-4.5);p.add(m);st.add(p);bm.push(p)}
  const hs=Array.from({length:n},(_,i)=>{const h=hero(e.who[i],1);h.position.set((i-(n-1)/2)*(n>2?2.9:4.4),0,2);st.add(h);h.D=newD();
    h.j=['딱!','좋아','놓침'].map((w,k)=>{const g=text3(w,.85,{fill:[['#fff7a0','#ffb300'],['#b8ffd0','#1fc46a'],['#ffffff','#9a94b8']][k],side:['#a85800','#0b6b38','#4a4568'][k],edge:'#2b1a3f',rim:1,depth:.18,layers:5});g.visible=false;st.add(g);return g});return h});
  const S={score:0,cam:[0,3.7,10.6,0,3.55,-3,[.5,.54,.66,.84][n-1]],bars:{song:0},done:false,win:true,far:0};let pB=0;S.fl=0;
  S.judge=(h,k)=>{h.D.jt=.6;h.j.forEach((g,i)=>g.visible=i===k)};
  S.show=(dt,t,sp,live,cs)=>{pB+=dt/sp;const pul=1-(pB%1),bn=Math.floor(pB);S.fl=Math.max(0,S.fl-dt*2);
    hs.forEach((h,i)=>{const c=cs[i],D=h.D;h.pose(c,.6);const b=Math.abs(Math.sin(pB*PI));h.position.y=b*.2;h.b.rotation.z=Math.sin(pB*PI)*.08;D.spin=Math.max(0,D.spin-dt*2.6);h.rotation.y=D.spin*PI*2;D.jt-=dt;h.j.forEach(g=>{if(D.jt<=0)g.visible=false;if(g.visible){g.position.set(h.position.x,3.35+(.6-D.jt)*.7,2.4);g.scale.setScalar(1+Math.max(0,D.jt-.42)*2.4)}})});
    paintL(t,pul,bn)};
  S.lights=(dt,t,sp,up=0)=>{pB+=dt/sp;S.fl=Math.max(S.fl,up*.35);paintL(t,1-(pB%1),Math.floor(pB))};
  const paintL=(t,pul,bn)=>{sm.material.color.setHSL((t*.05)%1,.75,.11+S.fl*.1+pul*.03);for(let i=0;i<99;i++){const x=i%11,y=i/11|0,k=(x+y*2+bn*3)%5;im.setColorAt(i,cc.setHSL(((x+y)*.05+bn*.13)%1,.95,k===0?.58:k===1?.4:.12+S.fl*.3))}im.instanceColor.needsUpdate=true;
    eq.forEach(m=>{m.scale.set(.52+pul*.24,.05,.52+pul*.24)});bm.forEach((p,i)=>{p.rotation.z=Math.sin(t*1.7+i)*.5;p.rotation.x=.25+Math.sin(t*1.3+i*2)*.25})};
  S.hs=hs;return S}

// 화살표 레인: 아래에서 올라와 위쪽 틀에 겹치는 순간 몸을 움직임
function lanes(st,S,e){const X=[-2.4,-.8,.8,2.4],TY=7.35,BY=1.6,Z=-6.5,rec=X.map((x,k)=>{const m=put(st,arrowG,Lam({color:0x4a4076,emissive:COL[k],emissiveIntensity:.25,transparent:true,opacity:.85}),[x,TY,Z],1.12,[0,0,ROT[k]]);m.p=0;return m});
  const mats=COL.map(c=>Lam({color:c,emissive:c,emissiveIntensity:.55,roughness:.3})),notes=[],ln=put(st,rbox(6.6,.1,.1,.04),G(0xffffff,{transparent:true,opacity:.35}),[0,TY,Z-.2]);const N={notes,rec,combo:0,max:0,hit:0,tot:0};
  N.add=(T0,k)=>{const m=put(st,arrowG,mats[k],[X[k],BY,Z+.1],1.12,[0,0,ROT[k]]);m.visible=false;notes.push({m,T:T0,k,j:[]})};
  N.show=v=>{rec.forEach(m=>m.visible=v);ln.visible=v};N.clear=()=>{for(const o of notes)st.remove(o.m);notes.length=0};
  N.tick=(dt,t,cs,evs,look)=>{const hs=S.hs;
    evs.forEach((ev,i)=>{const D=hs[i].D;for(const k of ev){rec[k].p=1;let b=null,bd=.38;for(const o of notes){if(o.k!==k||o.j[i]!=null)continue;const d=Math.abs(t-e.lag-D.off-o.T);if(d<bd){bd=d;b=o}}if(b){const d=t-e.lag-D.off-b.T;D.off=cl(D.off+d*.12,-.12,.22);const pf=bd<.17;b.j[i]=pf?2:1;D.cb++;D.mx=Math.max(D.mx,D.cb);D.ok++;D.all++;D.pt=(D.pt||0)+(pf?50:30);S.score+=(pf?50:30)+Math.min(D.cb,30);S.judge(hs[i],pf?0:1);e.snd(pf?'coin':'tick');if(D.cb%10===0)D.spin=1}}});
    for(const o of notes){const r=o.T-t;o.m.visible=r<look&&r>-.45;if(o.m.visible){o.m.position.y=lerp(TY,BY,r/look);o.m.position.z=Z+.1+Math.max(0,.12-Math.abs(r))*3}
      const got=o.j.filter(x=>x>0).length;if(got===hs.length&&!o.x){o.x=1;o.m.visible=false;S.fl=1;if(hs.length>1)S.score+=20*hs.length}if(o.x)o.m.visible=false;
      if(!o.end&&r<-(.42+e.lag+.1)){o.end=1;N.tot++;let all=true;hs.forEach((h,i)=>{if(o.j[i]==null){o.j[i]=0;h.D.cb=0;h.D.all++;S.judge(h,2);all=false}});if(all){N.hit++;N.combo++;N.max=Math.max(N.max,N.combo);if(N.combo%10===0){e.say(N.combo+'콤보');e.snd('good')}}else N.combo=0}}
    for(let i=notes.length;i--;)if(notes[i].end){st.remove(notes[i].m);notes.splice(i,1)}
    rec.forEach((m,k)=>{m.p=Math.max(0,m.p-dt*5);m.scale.setScalar(1.12+m.p*.25);m.material.emissiveIntensity=.25+m.p*1.4})};
  return N}
const fake=(cs,hs,t)=>cs.forEach((c,i)=>{const D=hs[i].D,P=[[-1.6,.1,.75,.8],[-.7,.95,.7,.95],[-.6,-1.4,.6,-1.4],[-.75,.8,1.6,.1]],k=[0,1,2,3].filter(k=>t<(D.tp[k]||-1)).sort((a,b)=>D.tp[b]-D.tp[a])[0];const p=P[k]||[-.8,.7,.8,.7];for(let s=0;s<2;s++){c.hand[s].x=p[s*2];c.hand[s].y=p[s*2+1]}c.duck=k===1});
const taps=(cs,hs,t)=>cs.forEach((c,i)=>{for(const x of c.ev){const k='LDUR'.indexOf(x);if(k>=0){hs[i].D.tp[k]=t+.22;hs[i].D.on[k]=false}}});

const readQ=(e,c,w)=>c.c&&(!c.v||e.rq!==c)?(e.rq=c,e.voice(c.k,{})):c.v?e.voice(c.v,{lang:'en-US',rate:.8}):e.study.lv[w]===1&&e.voice(c.q.replace(/ \+ /g,' 더하기 ').replace(/ - /g,' 빼기 ').replace(/ = \?/,'는?').replace(/[("]/g,' ').replace(/\)/g,''),{});
export const DANCE=[
{id:'dance',coop:1,dirs:1,mood:'none',name:'네온 댄스',desc:'화살표에 맞춰 빠르게',c:'#a3127e',unit:'점',max:80,
 how:['화살표가 위쪽 틀에 겹치는 순간 몸을 움직이세요','← 왼쪽 다리 들기, → 오른쪽 다리 들기, ↑ 손 번쩍, ↓ 앉거나 두 손 모아 아래로. 팔을 옆으로 쭉 뻗어도 돼요','한 번 하고 바로 돌아오세요. 갈수록 빨라져요'],touch:'화면의 왼쪽, 오른쪽, 위, 아래를 박자에 맞춰 누르세요',
 make(st,e){const S=stage(st,e),N=lanes(st,S,e),lv=e.lv,A=[112,134,156][lv],Z=[132,158,184][lv],END=56;let sp=60/A,nb=0,bt=.7,cb=0,ct=.7+sp*4,last=-1,ld=-9;const look=[1.75,1.4,1.1][lv];
  const spb=t=>60/lerp(A,Z,cl(t/50,0,1));
  S.tick=(dt,t,cs)=>{const live=cs[0].live;if(live)while(bt<t+.12){e.mus(nb,bt-t,sp/4);nb++;bt+=sp/4;if(nb%16===0)sp=spb(bt)}
    // 박자에 맞춰 화살표 놓기: 쉬움 두 박, 보통 한 박, 매운맛은 반 박도
    if(live)while(ct<t+look+.5&&ct<END-1){const s=spb(ct),hot=ct>18,put1=(T0,no)=>{let k;do{k=(R()*4)|0}while(k===last||(k===1&&T0-ld<s*3.5)||k===no);if(k===1)ld=T0;last=k;N.add(T0,k);return k};
      const k=put1(ct);if(lv===2&&hot&&k!==1&&R()<.28)put1(ct+s/2,1);if(lv===2&&hot&&(k===0)&&R()<.2){N.add(ct,3)}cb++;ct+=s*(lv===0?(hot&&cb%4===3?1:2):lv===1?(hot?1:cb%4===3?2:1):1)}
    if(e.touch){taps(cs,S.hs,t);fake(cs,S.hs,t)}const evs=cs.map((c,i)=>dirs(c,S.hs[i].D,e.touch,t));N.tick(dt,t,cs,live?evs:evs.map(()=>[]),look);S.show(dt,t,sp,live,cs);
    S.bars.song=cl(t/END,0,1);const a=S.hs.reduce((q,h)=>[q[0]+h.D.ok,q[1]+h.D.all],[0,0]);S.acc=a[1]?a[0]/a[1]:0;if(live&&t>=END)S.done=true};
  S.dbg=()=>({notes:N.notes});
  S.by=()=>S.hs.map(h=>Math.round(h.D.pt||0));S.end=()=>({title:S.acc>.9?'환상의 댄서':S.acc>.65?'무대 성공':'몸풀기 끝',rows:[['점수',Math.floor(S.score)+'점'],['성공',Math.round(S.acc*100)+'%'],['다 같이 최고',N.max+'콤보']]});return S}},

{id:'quiz',coop:1,dirs:1,study:1,mood:'none',name:'퀴즈 댄스',desc:'답을 몸으로 찍어요',c:'#1b7f3b',unit:'점',max:110,
 how:['이름이 나온 사람이 답 쪽으로 몸을 움직여 잠깐 멈추세요','← 왼쪽 다리 들기, → 오른쪽 다리 들기, ↑ 손 번쩍, ↓ 앉거나 두 손 모아 아래로. 팔을 옆으로 쭉 뻗어도 돼요','한 문제 끝나면 다 같이 화살표 댄스! 틀린 문제는 뒤에 다시 나와요'],touch:'답이 있는 쪽을 누르세요. 화살표가 나오면 박자에 맞춰 누르세요',
 make(st,e){const S=stage(st,e),N=lanes(st,S,e);N.show(false);const Q=Math.max(6,e.n*2),sp=60/118,TH=[14,11,8][e.lv];let nb=0,bt=.7,ph='wait',pt=0,qi=0,cur=null,box=null,hold=0,hk=-1,again=[],used=new Set(),nT=0;const st2=e.who.map(()=>({ok:0,all:0})),miss=[],look=1.5;
  const PX=[[-4.7,4.55],[0,3.3],[0,5.8],[4.7,4.55]];S.bars.name='';
  const fit=(g,w,s)=>{if(g.w*s>w)s=w/g.w;if(w<4.5&&g.hh*s>(w>4?1.95:1.16))s=(w>4?1.95:1.16)/g.hh;g.scale.setScalar(s);return g};
  const make=()=>{const re=again.length&&(qi>=Q||R()<.25&&again[0].at<qi-1);if(re){cur={...again.shift(),re:1}}else{const who=qi%e.n;let q,k=0;do q=ask(e.study.lv[who],e.study.sub,e.study.list?.[who],e.who[who]);while(used.has(q.q+q.a)&&k++<30);used.add(q.q+q.a);cur={...q,who};qi++}
    const L=cur.o.length===2?[0,3]:[0,2,3,1];cur.d=[null,null,null,null];cur.o.forEach((o,i)=>cur.d[L[i]]=o);if(cur.re){const v=cur.d.filter(x=>x!=null),r=[...v].sort(()=>R()-.5);let z=0;cur.d=cur.d.map(x=>x==null?null:r[z++])}
    if(box)drop(box);box=new T.Group();box.position.set(0,0,-6.4);st.add(box);const q=plain(cur.q,.95,{fill:'#2b1a3f',bg:'#ffffff'});fit(q,12.6,.95);q.position.set(0,7.2,.25);box.add(q);
    const big=cur.o.some(o=>o.length>12);cur.t=cur.d.map((o,k)=>{if(o==null)return null;const g=new T.Group();g.position.set(big?Math.sign(PX[k][0])*3.75:PX[k][0],PX[k][1],0);g.m=put(g,big?rbox(6,2.1,.4,.3):rbox(4.3,1.2,.4,.28),Lam({color:COL[k],emissive:COL[k],emissiveIntensity:.18,roughness:.35}));put(g,arrowG,Lam({color:0xffffff,roughness:.3}),[big?-2.35:-1.6,0,.3],.66,[0,0,ROT[k]]);const x=plain(o,.85,{fill:'#2b1a3f',bg:'#ffffff',wrap:12});fit(x,big?4.4:3.05,big?1.02:.95);x.position.set(big?.55:.5,0,.4);g.add(x);box.add(g);return g});
    cur.bar=put(box,rbox(12,.22,.12,.05),G(0xffd23e),[0,2.35,.2]);ph='ask';pt=0;hold=0;hk=-1;if(e.n>1)e.say(e.names[cur.who]+' 차례!');S.bars.name=e.names[cur.who]+' 차례'+(cur.re?' (다시 도전)':'');e.snd('woo')};
  const done=k=>{const ok=k>=0&&cur.d[k]===cur.a,w=cur.who,z=st2[w];if(!cur.re)z.all++;if(cur.c&&!cur.re)abOk(e.who[w],cur.c,ok,e.study.lv[w]);ph='ans';pt=0;cur.pick=k;cur.good=ok;if(ok){if(!cur.re)z.ok++;{const p=100+Math.round(Math.max(0,1-cur.used/TH)*50);S.score+=p;S.hs[w].D.pt=(S.hs[w].D.pt||0)+p}S.fl=1;S.hs[w].D.spin=1;S.judge(S.hs[w],0);e.say('정답');e.snd('win')}else{e.say(k<0?'시간 끝':'아쉽다');e.snd('bad');if(!cur.re){again.push({q:cur.q,a:cur.a,o:cur.o,r:cur.r,who:w,at:qi});miss.push(e.names[w]+': '+cur.r)}}S.bars.name=cur.why||'정답: '+cur.r};
  S.tick=(dt,t,cs)=>{const live=cs[0].live;pt+=dt;if(live)while(bt<t+.12){e.mus(nb,bt-t,sp/4);nb++;bt+=sp/4}
    if(e.touch){taps(cs,S.hs,t);fake(cs,S.hs,t)}const evs=cs.map((c,i)=>dirs(c,S.hs[i].D,e.touch,t));
    if(live&&ph==='wait'&&pt>.5)make();
    if(ph==='ask'&&live){cur.used=pt;if(pt>.5+(cur.rd||0)*5.5&&(cur.rd||0)<2){cur.rd=(cur.rd||0)+1;readQ(e,cur,cur.who)}const D=S.hs[cur.who].D,k=e.touch?(evs[cur.who][0]??-1):[0,3,2,1].find(k=>D.on[k]&&cur.d[k]!=null)??-1;if(e.touch){if(k>=0&&cur.d[k]!=null&&pt>.3){hk=k;done(k)}}else{if(k===hk&&k>=0&&pt>.7)hold+=dt;else{hold=0;hk=k}if(hold>.8)done(hk)}if(ph==='ask'&&pt>TH)done(-1)}
    if(ph==='ans'&&pt>(cur.good?1.3:2.6)){drop(box);box=null;const end=qi>=Q&&!again.length;if(end){ph='end';S.done=true}else{ph='jam';pt=0;N.show(true);S.bars.name='다 같이 춤춰요';let l=-1;nT=0;for(let i=0;i<(e.lv?4:3);i++){let k;do k=(R()*4)|0;while(k===l||k===1&&i%3!==2);l=k;const T0=bt+sp*(3+i*(e.lv?1:2));N.add(T0,k);nT=T0}}}
    if(ph==='jam'){N.tick(dt,t,cs,evs,look);if(t>nT+.7){N.clear();N.show(false);ph='wait';pt=0}}
    if(box&&cur.t){cur.t.forEach((g,k)=>{if(!g)return;const h=ph==='ask'&&hk===k&&!e.touch,ans=ph==='ans',r=cur.d[k]===cur.a;g.scale.setScalar(h?1.06+hold*.16:ans&&r?1.14+Math.sin(t*12)*.04:ans?.86:1+Math.sin(t*3+k)*.012);g.position.z=h?.3:ans&&r?.4:0;g.m.material.emissiveIntensity=h?.35+hold*.8:ans&&r?1:ans?0:.18;g.rotation.y=Math.sin(t*1.4+k)*.07;if(ans&&!r)g.m.material.color.set(cur.pick===k?0xb02a3a:0x4a4460)});cur.bar.scale.x=Math.max(.01,ph==='ask'?1-pt/TH:0)}
    S.show(dt,t,sp,live,cs);S.hs.forEach((h,i)=>{const me=(ph==='ask'||ph==='ans')&&cur.who===i;h.position.z=lerp(h.position.z,me||ph==='jam'?2.2:1.2,.12);h.scale.setScalar(lerp(h.scale.x,me?1.12:1,.15))});
    S.bars.song=Math.min(1,qi/Q)};
  S.dbg=()=>({notes:N.notes,cur,ph,pt});
  S.by=()=>S.hs.map(h=>Math.round(h.D.pt||0));S.star=()=>st2.map(z=>z.ok);S.end=()=>({title:'퀴즈 댄스 끝',rows:e.names.map((n,i)=>[n+' ('+LV[e.study.lv[i]]+')',st2[i].all?st2[i].all+'문제 중 '+st2[i].ok+'개':'-']),note:miss.length?'다시 볼 문제 — '+miss.slice(0,5).join(' / '):'틀린 문제가 하나도 없어요'});return S}}
];
