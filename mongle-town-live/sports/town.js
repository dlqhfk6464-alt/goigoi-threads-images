// 우리 가족 마을 — 90초 힐링 산책. 숲길 → 꽃밭길 → 나무다리 → 호수 낚시터 → 벤치 쉼터 → 언덕 전망대
// 가만히 있으면 쉬고, 천천히 걸으면 산책, 살짝 뛰면 조깅. 중간중간 미션·낚시·소나기·과일·나비·친구·오리·강아지·기념사진!
import {T,Lam,M,put,tex,rbox,hero,text3,LOOK,FACE,plain} from './world.js';
import {G,glow,sky} from './park.js';
import {effort} from './sports.js';
import {here,send,NET} from './net.js';
import {arms,newA} from './arms.js';
import * as SC from './town-scene.js';
import * as AU from './town-audio.js';
const cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI,V=T.Vector3;
const wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
const {LAKE,HILL,BRIDGE,PIER,REST,OVER,FISH}=SC,TL=SC.trLen();
const {trAt,trNear,hgt,zoneAt}=SC;
const SKY=SC.SKY,PLAZA=SC.PLAZA;
export const ISL=SC.ISL,POND=SC.POND;

// ── 마을 꾸미기 물건(광장)
const house=(g,w,r,d)=>{put(g,rbox(3,2.2,2.6,.22),w,[0,1.1,0]);const rf=new T.Mesh(new T.CylinderGeometry(1.85,1.85,3.4,3,1),Lam({color:r,roughness:.7}));rf.rotation.set(0,0,PI/2);rf.rotation.x=PI/2;rf.scale.set(1,1,.75);rf.position.y=2.75;rf.castShadow=true;g.add(rf);put(g,rbox(.8,1.4,.12,.1),d,[0,.75,1.33]);put(g,'s',0xffe08a,[.26,.75,1.42],.06);for(const s of[-1,1]){put(g,rbox(.62,.62,.1,.1),0xbdeaff,[s*1,1.35,1.32]);put(g,rbox(.76,.14,.24,.05),d,[s*1,.98,1.4]);for(let i=0;i<3;i++)put(g,'s',[0xff7aa8,0xffe066,0xffffff][i],[s*1+(i-1)*.2,1.1,1.42],.09)}put(g,rbox(.4,.9,.4,.06),0xe8b48a,[.8,3.1,-.3])};
const tree=(g,c,f)=>{put(g,'c',0x9a6a40,[0,.9,0],[.24,1.8,.24]);for(const[x,y,z,s]of[[0,2.6,0,1.25],[-.7,2.2,.2,.85],[.75,2.25,.1,.85],[0,2.2,.6,.8]])put(g,'s',c,[x,y,z],s);if(f)for(let i=0;i<6;i++)put(g,'s',f,[Math.cos(i*1.05)*1.1,2.2+(i%3)*.4,Math.sin(i*1.05)*1.1],.17)};
export const DECO=[
 {n:'빨간 지붕 집',p:60,r:2.4,m:g=>house(g,0xfff3df,0xff6f61,0x8a5a3a)},{n:'하늘 지붕 집',p:60,r:2.4,m:g=>house(g,0xffffff,0x6fb8ff,0x4a7ac0)},
 {n:'버섯 집',p:80,r:2,m:g=>{put(g,'c',0xfff0dc,[0,1,0],[1.05,2,1.05]);put(g,'s',0xff5a6a,[0,2.1,0],[2,1.25,2]);for(let i=0;i<8;i++){const a=i*.8;put(g,'s',0xffffff,[Math.cos(a)*1.55,2.5+(i%2)*.45-.1,Math.sin(a)*1.55],[.28,.2,.28])}put(g,rbox(.75,1.25,.12,.3),0x9a5a34,[0,.68,1.03]);for(const s of[-1,1])put(g,'s',0xbdeaff,[s*.62,1.3,.85],[.2,.2,.08])}},
 {n:'사과나무',p:15,r:1.1,m:g=>tree(g,0x6cc85a,0xff4a4a)},{n:'벚나무',p:20,r:1.1,m:g=>tree(g,0xffb8d6,0xffffff)},
 {n:'꽃밭',p:10,r:1.1,m:g=>{for(let i=0;i<14;i++){const a=i*2.4,q=Math.sqrt(i/14)*1.05,x=Math.cos(a)*q,z=Math.sin(a)*q;put(g,'c',0x4fae4a,[x,.16,z],[.03,.32,.03]);for(let k=0;k<5;k++)put(g,'s',[0xff7aa8,0xffd84a,0xb08cff,0xffffff][i%4],[x+Math.cos(k*1.26)*.1,.36,z+Math.sin(k*1.26)*.1],[.08,.05,.08]);put(g,'s',0xffb020,[x,.38,z],.06)}}},
 {n:'가로등',p:15,r:.4,m:g=>{put(g,'c',0x4a5a7a,[0,1.4,0],[.08,2.8,.08]);put(g,'c',0x4a5a7a,[0,.1,0],[.26,.2,.26]);put(g,'s',G(0xfff2b8),[0,2.95,0],.32);glow(g,0xffe08a,[0,2.95,0],2.4,.55)}},
 {n:'벤치',p:15,r:.9,m:g=>{for(let i=0;i<3;i++){put(g,'b',0xd99a5a,[0,.52,-.25+i*.24],[1.8,.08,.2]);put(g,'b',0xd99a5a,[0,.8+i*.2,-.42],[1.8,.15,.08])}for(const s of[-1,1])put(g,'b',0x4a5a7a,[s*.75,.26,0],[.1,.52,.7])}},
 {n:'분수',p:90,r:1.8,m:g=>{put(g,'c',0xdfe6ee,[0,.25,0],[1.6,.5,1.6]);put(g,'c',0x6fd0ff,[0,.5,0],[1.4,.06,1.4]);put(g,'c',0xdfe6ee,[0,.9,0],[.22,1.1,.22]);put(g,'c',0xdfe6ee,[0,1.45,0],[.75,.14,.75]);g.w=Array.from({length:14},(_,i)=>put(g,'s',G(0xc8f0ff),[0,2,0],.1));g.tk=t=>g.w.forEach((m,i)=>{const u=(t*.8+i/14)%1,a=i*2.4;m.position.set(Math.cos(a)*u*1.15,1.6+Math.sin(u*PI)*1-u*1,Math.sin(a)*u*1.15)})}},
 {n:'풍차',p:100,r:1.7,m:g=>{put(g,new T.CylinderGeometry(.75,1.25,3.6,14),Lam({color:0xfff3df}),[0,1.8,0]);put(g,'k',0xff8f6a,[0,4.1,0],[1,1.1,1]);put(g,rbox(.7,1.2,.12,.12),0x9a5a34,[0,.65,1.18]);const w=new T.Group();w.position.set(0,3.2,1);g.add(w);for(let i=0;i<4;i++){const b=new T.Group();b.rotation.z=i*PI/2;w.add(b);put(b,'b',0xffffff,[0,1.05,0],[.5,1.7,.05]);put(b,'b',0xc98553,[0,1,.04],[.07,2,.05])}put(w,'s',0xffc52e,[0,0,.08],.18);g.tk=t=>w.rotation.z=t*.7}},
 {n:'텐트',p:40,r:1.5,m:g=>{const m=new T.Mesh(new T.ConeGeometry(1.6,2.1,4,1,true),Lam({color:0xffb35a,side:2}));m.position.y=1.05;m.rotation.y=PI/4;m.castShadow=true;g.add(m);put(g,'k',0x6a3a1c,[0,.62,.75],[.5,1.2,.3]);put(g,'s',0xff5a6a,[0,2.2,0],.13)}},
 {n:'모닥불',p:25,r:.9,m:g=>{for(let i=0;i<8;i++)put(g,'s',0x9aa0aa,[Math.cos(i*.785)*.6,.1,Math.sin(i*.785)*.6],[.18,.14,.18]);for(let i=0;i<3;i++)put(g,'c',0x8a5a35,[0,.18,0],[.08,1,.08],[PI/2-.2,i*1.05,0]);const f=[0,1,2,3].map(i=>put(g,'k',G([0xff6a1a,0xffa52a,0xffe06a,0xff8a2a][i]),[(i%2-.5)*.22,.5,(i>>1)*.2-.1],[.2,.75,.2]));glow(g,0xff9a3a,[0,.6,0],2.6,.6);g.tk=t=>f.forEach((m,i)=>m.scale.y=.6+Math.sin(t*10+i*2)*.2)}},
 {n:'눈사람',p:25,r:.8,m:g=>{put(g,'s',0xffffff,[0,.6,0],.7);put(g,'s',0xffffff,[0,1.55,0],.5);put(g,'k',0xff8a2a,[0,1.55,.6],[.09,.4,.09],[PI/2,0,0]);for(const s of[-1,1]){put(g,'s',0x2b1a3f,[s*.17,1.68,.44],.06);put(g,'c',0x8a5a35,[s*.85,.95,0],[.04,.8,.04],[0,0,-s*1]);put(g,'s',0xffa0a8,[s*.3,1.5,.4],[.09,.06,.04])}put(g,new T.TorusGeometry(.43,.11,8,20),0xff5a6a,[0,1.15,0],null,[PI/2,0,0]);put(g,'c',0x3a4a7a,[0,2.05,0],[.36,.35,.36]);put(g,'c',0x3a4a7a,[0,1.9,0],[.55,.05,.55])}},
 {n:'울타리',p:5,r:.9,m:g=>{for(let i=0;i<4;i++){put(g,rbox(.24,.9,.1,.05),0xffffff,[(i-1.5)*.48,.45,0]);put(g,'k',0xffffff,[(i-1.5)*.48,.97,0],[.15,.18,.06])}for(const y of[.3,.65])put(g,'b',0xf2e6d6,[0,y,-.05],[1.9,.1,.05])}},
 {n:'곰 동상',p:70,r:1.1,m:g=>{put(g,rbox(1.6,.5,1.6,.12),0xe6e0d4,[0,.25,0]);const f=0xffc86a;put(g,'s',f,[0,1.2,0],[.6,.7,.5]);put(g,'s',f,[0,2.15,0],[.55,.5,.48]);for(const s of[-1,1]){put(g,'s',f,[s*.4,2.55,0],.18);put(g,'s',0x8a5a35,[s*.17,2.22,.44],.05);put(g,'s',f,[s*.62,1.6,.1],[.16,.42,.16],[0,0,s*2.4])}put(g,'s',0xffe9b8,[0,2.02,.42],[.2,.15,.12]);put(g,'s',0x8a5a35,[0,2.08,.53],.05)}},
 {n:'무지개 다리',p:120,r:2.6,m:g=>{['#ff5a5a','#ffa03a','#ffe04a','#5ad06a','#4aa8ff','#a06aff'].forEach((c,i)=>put(g,new T.TorusGeometry(2.6-i*.18,.1,8,36,PI),new T.Color(c).getHex(),[0,0,0]));for(const s of[-1,1])for(let i=0;i<3;i++)put(g,'s',0xffffff,[s*2.15+(i-1)*.4,.2,.1],.38)}}];
const START=[[0,-9,-13,.5],[1,2,-16,0],[2,13,-11,-.6],[3,-15,-4,0],[3,-13,3,0],[4,15,-2,0],[4,8,-14,0],[5,-4,-7,0],[5,5,-6,0],[6,-2.5,-3,0],[6,3,-3,0],[7,-7,1,.8],[11,0,2.5,0]];
export const loadTown=()=>{try{const a=JSON.parse(localStorage.getItem('gs_town'));if(a?.items)return a}catch{}return{coins:40,items:START.map(([k,x,z,r])=>({k,x,z,r}))}};
export const saveTown=a=>{try{localStorage.setItem('gs_town',JSON.stringify(a))}catch{}};
export function ground(st){const nat=SC.buildWorld(st);st.userData.nat=nat;return nat}
export function place(st,it){const g=new T.Group();DECO[it.k].m(g);g.position.set(it.x+PLAZA.x,0,it.z+PLAZA.z);g.rotation.y=it.r||0;st.add(g);g.it=it;return g}
// 안 움직이는 것들을 색깔별로 한 덩어리로 합쳐 휴대폰에서도 가볍게
const LOW=new T.SphereGeometry(1,14,9);
export function bake(st,roots,keep){st.updateMatrixWorld(true);const B=new Map(),v=new V(),n=new V(),nm=new T.Matrix3(),rm=[];for(const r of roots)r.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.material.transparent||m.material.map)return;for(let q=m;q;q=q.parent)if(q.userData.live)return;let g=m.geometry;if(g.type==='SphereGeometry'&&!g.parameters.phiStart&&g.parameters.widthSegments>14)g=LOW;const b=B.get(m.material)||{p:[],n:[],i:[]};B.set(m.material,b);const o=b.p.length/3,P=g.attributes.position,N=g.attributes.normal;nm.getNormalMatrix(m.matrixWorld);for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k).applyMatrix4(m.matrixWorld);n.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z)}if(g.index)for(const k of g.index.array)b.i.push(k+o);else for(let k=0;k<P.count;k++)b.i.push(k+o);rm.push(m)});
  for(const m of rm)m.parent.remove(m);for(const[mat,b]of B){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setIndex(b.i);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=!mat.isMeshBasicMaterial;st.add(m)}}
// 들어갈 수 있는 곳: 포토존(웃긴 포즈 따라 하기) · 연못 데크(학다리 버티기)
export const SHOPS=[['posefun','포토존',-7.4,20,0xff5a8a],['flamingo','연못 데크',-19.8,-8.8,0xff7aa2]].map(([id,n,x,z,c])=>({id,n,x:PLAZA.x+x,z:PLAZA.z+z,c,r:Math.atan2(-x,-z)}));
export function shops(st){for(const s of SHOPS){const g=new T.Group();g.position.set(s.x,0,s.z);g.rotation.y=s.r;st.add(g);const t=text3(s.n,.78,{fill:'#ffffff',side:'#3a2a1a',edge:'#2b1a3f',rim:1,depth:.1,layers:3});t.scale.setScalar(Math.min(1,3.2/t.w));g.add(t);
  if(s.id==='posefun'){                       // 알록달록 포토존: 무지개 프레임 + 런웨이
    put(g,rbox(4.8,.22,3.6,.12),0xfff0f6,[0,.11,0]);put(g,rbox(1.5,.08,2.8,.04),0xff8fb8,[0,.24,.5]);
    const rb=tex(32,128,c=>{['#ff9ac4','#ffb987','#ffe87a','#9be8b0','#9bd8ff','#cba9ff'].forEach((x,i)=>{c.fillStyle=x;c.fillRect(0,i*128/6,32,128/6+1)})},1,1);
    put(g,new T.PlaneGeometry(3.3,2.5),Lam({map:rb,roughness:.8}),[0,1.45,-1.35]);
    for(const q of[-1,1]){put(g,rbox(.28,3,.28,.08),0xffffff,[q*1.75,1.5,-1.25]);put(g,'s',G(0xffe14a),[q*1.5,2.55,-1.12],.16)}
    put(g,rbox(3.85,.3,.3,.08),0xffffff,[0,3,-1.25]);
    t.position.set(0,3.62,0);
  }else{                                      // 연못가 나무 데크 (연못 데크)
    put(g,new T.CircleGeometry(1,24),Lam({color:0x6cc8f0,roughness:.2,emissive:0x2a80b0,emissiveIntensity:.15}),[0,.05,.3],null,[-PI/2,0,0]).scale.set(2.6,1.9,1);
    for(let i=0;i<3;i++)put(g,'b',0xd99a5a,[(i-1)*.72,.2,.8],[.64,.14,2.4]);
    for(const q of[-1,1])put(g,'c',0xa8743c,[q*1.1,.06,1.85],[.09,.5,.09]);
    put(g,'s',0xff8ab8,[.9,.14,.4],[.42,.34,.54]);put(g,'c',0xff8ab8,[.9,.62,.32],[.07,.5,.07]);put(g,'s',0xff8ab8,[.9,1,.2],[.2,.2,.2]);put(g,'s',0x2b1a3f,[.95,.98,.36],.05);put(g,'c',0xff9a5a,[.9,.3,.42],[.035,.5,.035]);
    for(const[x,z]of[[-1.5,.1],[1.5,-.4]]){put(g,'c',0x4a9a4a,[x,.55,z],[.04,1,.04]);put(g,'c',0x7a4a2a,[x,1.05,z],[.08,.36,.08])}
    put(g,'s',0xff8ab8,[-1.1,.36,.2],[.26,.2,.2]);
    t.position.set(0,2.15,.9);
  }}}

// ── 상단 안내 배너·걸음 칩 (DOM)
const CSS=()=>`#twB{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 62px);transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:10px;width:max-content;max-width:min(92vw,560px);padding:8px 16px 8px 12px;border-radius:22px;background:linear-gradient(#fffdf6,#fff3d4);border:3px solid #ffd15c;box-shadow:0 5px 0 #c98a00,0 10px 18px #0003;font-family:'Noto Sans KR',sans-serif;color:#2b1a3f;transition:opacity .25s;pointer-events:auto;cursor:pointer}
#twB.off{opacity:0;pointer-events:none}
#twB.ok{background:linear-gradient(#f2ffe8,#d6f7c6);border-color:#57c84a;box-shadow:0 5px 0 #2e8b2a,0 10px 18px #0003}
#twB.pop{animation:twp .32s cubic-bezier(.3,1.6,.5,1)}
@keyframes twp{0%{transform:translateX(-50%) scale(.72)}100%{transform:translateX(-50%) scale(1)}}
#twB .tw-ic{font-size:30px;line-height:1;flex:none}
#twB .tw-mid{flex:1;min-width:0}
#twB b{display:block;font-size:16px;font-weight:900;line-height:1.25;word-break:keep-all}
#twB small{display:block;font-size:12.5px;font-weight:700;opacity:.74;line-height:1.25;margin-top:1px;word-break:keep-all}
#twB .tw-bar{height:9px;border-radius:6px;background:#f1dfbd;overflow:hidden;margin-top:5px}
#twB .tw-bar i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,#ffd84a,#ff8a2a);transition:width .12s}
#twB.ok .tw-bar i{background:#35c84a}
#twB .tw-ck{flex:none;background:#ffd84a;border-radius:99px;font-size:12px;font-weight:900;padding:4px 9px;box-shadow:0 2px 0 #c98a00}
#twBg{position:fixed;right:8px;bottom:calc(64px + env(safe-area-inset-bottom,0px));z-index:6;pointer-events:auto;border:none;border-radius:99px;padding:8px 13px;background:#ffffffe0;color:#2b1a3f;font:800 12.5px 'Noto Sans KR',sans-serif;box-shadow:0 3px 0 #0003,0 6px 12px #0003;cursor:pointer;white-space:nowrap}
#twBg:active{transform:translateY(1px)}
#twP{position:fixed;left:50%;bottom:54px;transform:translateX(-50%);z-index:4;background:#2b1a3fd0;color:#fff;border-radius:99px;padding:4px 14px;font:800 13px 'Noto Sans KR',sans-serif;pointer-events:none;transition:opacity .3s;white-space:nowrap}
#twP.off{opacity:0}#twP.j{background:#e0661fd8}#twP.w{background:#1f8f6ad8}
.s-town .msg{top:27%}.s-town.s-town .msg.big{top:32%}
@media(max-aspect-ratio:1/1){.s-town .msg{top:31%}}
@media(min-aspect-ratio:1/1) and (max-height:540px){.s-town .msg{top:30%}#twB{top:calc(env(safe-area-inset-top,0px) + 50px);padding:5px 12px;border-radius:16px}#twB .tw-ic{font-size:24px}#twB b{font-size:14px}#twB small{display:none}#twP{bottom:46px}}
@media(max-aspect-ratio:1/1){#twB{top:calc(env(safe-area-inset-top,0px) + 64px)}#twB b{font-size:15px}}`;
function ensureUI(W){
  let b=document.getElementById('twB');
  if(!b){
    if(!document.getElementById('twCss')){const s=document.createElement('style');s.id='twCss';s.textContent=CSS();document.head.appendChild(s);}
    b=document.createElement('div');b.id='twB';b.className='off';b.innerHTML='<div class="tw-ic"></div><div class="tw-mid"><b></b><small></small><div class="tw-bar"><i></i></div></div><div class="tw-ck">톡</div>';document.body.appendChild(b);
    const p=document.createElement('div');p.id='twP';p.className='off';document.body.appendChild(p);
    const gb=document.createElement('button');gb.id='twBg';gb.type='button';gb.onpointerdown=ev=>{ev.preventDefault();ev.stopPropagation();};gb.onclick=ev=>{ev.preventDefault();ev.stopPropagation();togBg(W);};document.body.appendChild(gb);
  }
  bgLabel(W);
  b.onpointerdown=ev=>{ev.preventDefault();const D=W.dir;if(D&&D.cur&&!D.cur.ok)D.cur.tap=1;else if(W.F&&W.F.on)W.F.tap=1;};
  return b;
}
const removeUI=()=>{document.getElementById('twB')?.remove();document.getElementById('twP')?.remove();document.getElementById('twBg')?.remove();document.getElementById('twCss')?.remove();};
function bgLabel(W){const b=document.getElementById('twBg');if(!b||!W)return;const p=W.bg!=='3d';b.textContent=p?'📷 사진배경':'🌲 3D배경';b.setAttribute('aria-label',p?'사진 배경으로 보는 중 — 눌러서 3D 자연 배경으로 바꾸기':'3D 자연 배경으로 보는 중 — 눌러서 사진 배경으로 바꾸기');b.setAttribute('data-bg',p?'photo':'3d');}
function togBg(W){W.bg=W.bg==='3d'?'photo':'3d';try{localStorage.setItem('gs_walk_bg',W.bg)}catch{}try{W.nat?.setBg&&W.nat.setBg(W.bg)}catch{}bgLabel(W);}

// ── 힐링 미션(짧고 쉬움 — 서두르지 않아도 됨)
const MISS=[
 {id:'water',ic:'💧',tx:'물 한 모금 마셔요!',tip:'잠깐 멈춰서 숨 고르며 꿀꺽! (눌러도 돼요)',need:1.1,kind:'idle',ok:'꿀꺽! 시원해요',b:5},
 {id:'stretch',ic:'🙆',tx:'기지개 쭉~!',tip:'양팔을 하늘로 천천히 뻗어요',need:.7,kind:'up',ok:'쭈욱~ 개운해요',b:5},
 {id:'sky',ic:'👀',tx:'하늘 한번 보고 숨 크게!',tip:'멈춰서 하늘을 올려다보며 후~',need:.8,kind:'idle',ok:'와~ 하늘 참 맑다',b:5},
 {id:'butterfly',ic:'🦋',tx:'나비 따라 5걸음!',tip:'나비처럼 가볍게 걸어요',need:4.2,kind:'walk',ok:'나비가 따라와요',b:5},
 {id:'jog',ic:'🏃',tx:'3초만 살살 조깅해 볼까요?',tip:'할 수 있으면 살살 뛰어요. 천천히 해도 좋아요',need:2.2,kind:'jog',ok:'휘이잉! 바람 솔솔',b:5},
 {id:'wave',ic:'👋',tx:'동네 친구한테 손인사!',tip:'한 손을 높이 들고 살랑살랑',need:.5,kind:'hand',ok:'안녕! 반가워요',b:5},
 {id:'flower',ic:'🌼',tx:'예쁜 꽃 한 송이 피워요!',tip:'꽃 앞으로 걸어가요',need:1,kind:'bloom',ok:'활짝! 꽃이 폈어요',b:5},
 {id:'stroll',ic:'🍃',tx:'바람 맞으며 천천히 걸어요',tip:'살살~ 산책해요',need:3.4,kind:'walk',ok:'산들바람이 좋아요',b:5}];

// ── 작은 동물(강아지) 모델
function makeDog(){
  const g=new T.Group(),c=0xf6e2b8,br=0xb07a3a;
  put(g,'s',c,[0,.42,0],[.26,.24,.42]);put(g,'s',c,[0,.66,.3],[.22,.2,.2]);put(g,'s',br,[0,.62,.48],[.11,.09,.13]);put(g,'s',0x2b1a3f,[0,.66,.6],.04);
  for(const s of[-1,1]){put(g,'k',br,[s*.17,.82,.3],[.07,.18,.08],[0,0,-s*.3]);put(g,'s',0x2b1a3f,[s*.09,.72,.46],.035);put(g,'s',c,[s*.16,.12,.28],[.07,.14,.07]);put(g,'s',c,[s*.16,.12,-.28],[.07,.14,.07]);}
  put(g,'c',0xf0452f,[0,.64,.24],[.19,.05,.19],[.2,0,0]);
  g.tail=put(g,'c',c,[0,.54,-.42],[.05,.3,.05],[.8,0,0]);g.legs=g.children.filter(m=>m.geometry?.type==='SphereGeometry'&&m.position.y<.2);
  return g;
}
// 낚시 물고기 모델
function makeFish(c,sc=1){const g=new T.Group();put(g,'s',c,[0,0,0],[.2,.24,.46]);put(g,'k',c,[0,0,-.56],[.22,.38,.07],[PI/2,0,0]);put(g,'k',c,[0,.22,.05],[.12,.24,.05],[0,0,.2]);for(const s of[-1,1]){put(g,'s',0x1a1026,[s*.15,.07,.28],.05);put(g,'s',0xffffff,[s*.15,.075,.31],.02);}g.scale.setScalar(sc);return g}

export const TOWN=[{id:'town',share:1,walk:1,park:1,mood:'cozy',name:'우리 가족 마을',desc:'90초 일직선 힐링 산책! 소나무숲·들꽃·폭포·호수낚시·하늘전망대',c:'#3fae6a',unit:'점',time:90,cpu:[60,90,130],
 how:['가만히 있으면 그 자리에서 쉽니다. 천천히 걸으면 산책, 살짝 뛰면 조깅! 빠르게 움직일수록 마을도 시원하게 지나가요. 한 번도 안 뛰면 비가 와요(천천히 해도 괜찮아요)',
  '빙글빙글 돌지 않고 앞으로만 쭉! 소나무 숲길 → 들꽃·나비 언덕 → 폭포 나무다리 → 호수 낚시터 → 동네 산책길 → 구름 위 하늘전망대까지 420m를 걸어요. 오른쪽 아래 버튼으로 사진 배경 ↔ 3D 배경을 바꿀 수 있어요',
  '위에 뜨는 안내를 따라 해 보세요. 과일 따기·낚시(대물은 릴 감기!)·물 마시기·기지개·하늘 보기·손인사·기념사진! 성공하면 별을 더 줘요'],
 touch:'꾹 누르면 산책, 톡톡 두 번 누르고 있으면 조깅! 위로 쓸면 기지개·낚시, 가고 싶은 쪽을 누르면 그쪽으로 걸어가요',
 make(st,e){
  const W=e.share,i=e.i,n=e.n,touch=e.touch;
  if(!i){
    const nat=ground(st);W.nat=nat;W.bg=localStorage.getItem('gs_walk_bg')==='3d'?'3d':'photo';try{nat.setBg(W.bg)}catch{}
    const data=loadTown(),dc=data.items.map(it=>place(st,it));shops(st);
    // 🎣 낚시터 표지판 — 호수 낚싯다리 입구, 산책길 바로 옆에 크게 (산책 초반에 바로 눈에 띄게)
    {const g=new T.Group();g.position.set(3.5,0,-247.4);g.rotation.y=-.3;st.add(g);
      for(const q of[-1.5,1.5])put(g,'c',0x8a5a2a,[q,1.3,0],[.15,2.6,.15]);
      put(g,rbox(4.7,1.85,.2,.16),0xfff0c4,[0,2.85,0]);put(g,rbox(4.86,.22,.3,.08),0xe0386f,[0,3.86,0]);
      put(g,rbox(4.86,.22,.3,.08),0xe0386f,[0,1.84,0]);
      const sg=text3('🎣 낚시터',1.25,{fill:['#ffffff','#ffe45a'],side:'#b23a1a',edge:'#3a1a10',rim:1,depth:.12,layers:4});sg.scale.setScalar(Math.min(1,4.3/sg.w));sg.position.set(0,2.82,.16);g.add(sg);}
    for(const d of dc)if(d.tk)d.userData.live=1;
    bake(st,[...st.children].filter(o=>!o.isLight));
    if(n>1)st.sun.castShadow=false;
    for(const d of dc)if(DECO[d.it.k].r>.5&&d.it.k!==5&&d.it.k!==15)nat.solids.push({x:d.position.x,z:d.position.z,r:DECO[d.it.k].r*.82});
    // ── 출발: 산책로 입구
    const S0=1;                                 // 산책 출발점 — 소나무 숲길 입구(사진 속 0m)
    const p0=trAt(S0),nx0=-p0.tz,nz0=p0.tx,yaw0=Math.atan2(p0.tx,p0.tz);
    const hs=e.all.map((k,j)=>{const h=hero(k,1);st.add(h);h.scale.setScalar(.78);h.position.set(p0.x+nx0*(j-(n-1)/2)*1.35,0,p0.z+nz0*(j-(n-1)/2)*1.35);h.hd=yaw0;h.v=0;h.lv=0;h.ph=0;h.stepI=0;h.idleT=0;h.cd=0;h.tail=[];h.cad=effort();h.sc=0;h.steps=0;h.scale0=.78;h.face2=yaw0;return h});
    // ── 꽃(가까이 가면 피어남)
    const fl=[];for(let q=0;q<190;q++){const s=3+((q*1.73)%(TL-16)),p=trAt(s),side=q%2?1:-1,lat=q%2?1.6+((q*3)%0.8):2.7+((q*7)%5.2);const x=p.x-p.tz*side*lat,z=p.z+p.tx*side*lat;
      if(Math.hypot(x-POND[0],z-POND[1])<POND[2]+1||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+.8)continue;
      if(Math.abs(z+175.6)<3.4&&x<15)continue;                  // 폭포 시냇물 위는 뺌
      if(s>BRIDGE.s0-1&&s<BRIDGE.s1+1)continue;
      if(s>SKY.s0-3)continue;
      if(x>PLAZA.x-15&&x<PLAZA.x+17&&z>PLAZA.z-22&&z<PLAZA.z+24)continue;   // 꾸미기 광장은 뺌
      fl.push({x,z,y:hgt(x,z),c:[0xff7aa8,0xffd84a,0xb08cff,0xffffff,0xff9a5a][q%5],s:.25,d:-1,on:0});}
    const FN=fl.length,sph=new T.SphereGeometry(1,8,6),wh=Lam({color:0xffffff}),IP=new T.InstancedMesh(sph,wh,FN*5),IC=new T.InstancedMesh(sph,Lam({color:0xffb020}),FN),IS=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),Lam({color:0x4fae4a}),FN),m0=new T.Matrix4(),col=new T.Color();for(const m of[IP,IC,IS]){m.frustumCulled=false;st.add(m)}fl.forEach((f,i2)=>{IS.setMatrixAt(i2,m0.makeScale(.035,.4,.035).setPosition(f.x,f.y+.2,f.z));for(let k=0;k<5;k++)IP.setColorAt(i2*5+k,col.set(f.c))});
    // ── 나비(꽃밭·숲길에 많이)
    const bf=Array.from({length:20},(_,q)=>{const g=new T.Group(),c=[0xffc83a,0x6ab8ff,0xff8ac0,0xb48aff,0xff9a3a][q%5];g.w=[-1,1].map(s=>{const w=new T.Group();put(w,'s',Lam({color:c,emissive:c,emissiveIntensity:.35}),[s*.17,0,-.05],[.17,.02,.14]);put(w,'s',Lam({color:c,emissive:c,emissiveIntensity:.35}),[s*.13,0,.12],[.11,.02,.1]);g.add(w);w.s=s;return w});put(g,'c',0x3a2a4a,[0,0,0],[.025,.26,.025],[PI/2,0,0]);const s2=q<8?72+q*3.1:71+((q*17)%67),side=q%2?1:-1,lat=2.2+(q*3)%5.5,pt=trAt(s2),px=pt.x-pt.tz*side*lat,pz=pt.z+pt.tx*side*lat;g.home=new V(px,hgt(px,pz)+1.5,pz);g.position.copy(g.home);g.a=q*2.1;g.r=2.5+(q*5)%4;g.o=q;g.isBf=1;st.add(g);return g});
    // ── 동물 친구(토끼·고양이·강아지풍)
    const an=[['s',0xffb35a,1],['s',0xf6f0e6,2],['s',0xc9a07a,1],['s',0xffe066,3],['s',0xb8c0d0,1],['s',0xffc4d6,2],['s',0xd8b48a,1],['s',0xffffff,2]].slice(0,6).map(([,c,ty],q)=>{const g=new T.Group();put(g,'s',c,[0,.36,0],[.3,.28,.42]);const hd=new T.Group();hd.position.set(0,.72,.3);g.add(hd);put(hd,'s',c,[0,0,0],[.29,.26,.26]);for(const s of[-1,1]){put(hd,'s',0x2b1a3f,[s*.11,.04,.24],.035);put(hd,'s',0xffa0a8,[s*.18,-.05,.2],[.05,.035,.03]);if(ty===1)put(hd,'k',c,[s*.17,.27,0],[.09,.2,.07]);if(ty===2)put(hd,'s',c,[s*.1,.42,0],[.065,.26,.05]);put(g,'s',c,[s*.15,.1,.2],[.08,.12,.1]);put(g,'s',c,[s*.15,.1,-.2],[.08,.12,.1])}if(ty===3)put(hd,'k',0xff9a2a,[0,-.04,.32],[.09,.18,.06],[PI/2,0,0]);else put(hd,'s',0x4a2a2a,[0,-.02,.27],[.035,.025,.02]);put(g,'s',c,[0,.45,-.42],ty===2?.12:[.07,.07,.26],[.6,0,0]);
      const s2=36+(q*47)%296,side=q%2?1:-1,lat=3.6+(q*3.3)%6,pt=trAt(s2);let px=pt.x-pt.tz*side*lat,pz=pt.z+pt.tx*side*lat;if(Math.hypot(px-LAKE.x,pz-LAKE.z)<LAKE.r+1.5||Math.hypot(px-POND[0],pz-POND[1])<POND[2]+1.2){px=pt.x+pt.tz*side*lat;pz=pt.z-pt.tx*side*lat;}
      g.position.set(px,hgt(px,pz),pz);g.home=g.position.clone();g.o=q;st.add(g);return g});
    const heart=Array.from({length:18},()=>{const s=glow(st,0xff7aa8,[0,-9,0],.6,.9);s.l=0;return s});
    const pop=(x,y,z,c,k=5)=>{for(const s of heart)if(s.l<=0&&k-->0){s.l=1;s.position.set(x+(R()-.5)*.8,y+R()*.4,z+(R()-.5)*.8);s.material.color.set(c)}};
    const drop=[];for(let q=0;q<10;q++){const m=put(st,'s',0xff4a4a,[0,-9,0],.2);m.l=0;drop.push(m)}
    const fish=[0x4aa8ff,0xff9a4a,0xffd84a,0xff7ab0].map(c=>{const g=new T.Group();put(g,'s',c,[0,0,0],[.2,.24,.42]);put(g,'k',c,[0,0,-.5],[.2,.35,.06],[PI/2,0,0]);for(const s of[-1,1])put(g,'s',0x1a1026,[s*.15,.07,.26],.05);st.add(g);g.position.y=-9;g.l=0;return g});
    // ── 강아지: 산책길 옆에 한 마리만 잠깐 나타났다가 반갑게 인사하고 자연스럽게 빠짐 (줄줄이 따라오지 않음)
    const dog=makeDog();st.add(dog);const dp=trAt(310),dx0=dp.x-dp.tz*2.4,dz0=dp.z+dp.tx*2.4;dog.position.set(dx0,hgt(dx0,dz0),dz0);dog.hd=Math.atan2(-dp.tx,-dp.tz);dog.rotation.y=dog.hd;W.dog=dog;W.dogS={ph:'wait',t0:-9,ax:0,az:0};
    // ── 지나가는 이웃 1~2명: 산책길을 마주 걸어오다 손 흔들며 "안녕하세요!" 인사
    const mkNpc=(kind,s0,lat=0)=>{const g=hero(kind,1);g.scale.setScalar(.78);const q=trAt(s0);g.lat=lat;g.position.set(q.x+lat,hgt(q.x+lat,q.z),q.z);st.add(g);
      const nm=text3(LOOK[kind].nick,.5,{fill:'#ffffff',side:'#a3286a',edge:'#7a1f52',rim:1,depth:.06,layers:3});nm.position.y=3.5;nm.rotation.y=PI;g.add(nm);g.nm=nm;
      const bb=text3('안녕하세요!',.6,{fill:['#ffffff','#fff2a8'],side:'#e0386f',edge:'#2b1a3f',rim:1,depth:.14,layers:4});bb.position.set(0,4.32,.1);bb.visible=false;g.add(bb);g.bub=bb;
      g.s0=s0;g.sMin=s0-6;g.sMax=s0+6;g.s=s0;g.dir=-1;g.ph=0;g.hd=Math.atan2(-q.tx,-q.tz);g.rotation.y=g.hd;return g};
    W.npcs=[mkNpc(5,298,1.0),mkNpc(8,326,-1.0)];W.friend=W.npcs[0];
    // ── 낚시 도구
    const rod=put(st,'c',0x8a5a2a,[0,-9,0],[.055,2.7,.055]);rod.visible=false;
    const line=new T.Mesh(new T.CylinderGeometry(.022,.022,1,4),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,fog:false}));line.position.set(0,-9,0);line.visible=false;st.add(line);
    const bob=new T.Group();put(bob,'s',0xff3b30,[0,.07,0],[.15,.15,.15]);put(bob,'s',0xffffff,[0,-.02,0],[.13,.1,.13]);put(bob,'c',0xff3b30,[0,.26,0],[.018,.28,.018]);put(bob,'s',0xffe14a,[0,.42,0],.05);bob.visible=false;st.add(bob);
    const brg=[];for(let q=0;q<3;q++){const m=new T.Mesh(new T.TorusGeometry(1,.05,6,28),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}));m.rotation.x=-PI/2;m.visible=false;st.add(m);brg.push(m)}
    const fsh=[makeFish(0x9ad4ff,1.0),makeFish(0xffc52e,2.4)];for(const f of fsh){f.visible=false;st.add(f)}
    const spray=Array.from({length:26},()=>{const m=new T.Mesh(sph,new T.MeshBasicMaterial({color:0xeaf8ff,transparent:true,opacity:.9,fog:false}));m.visible=false;st.add(m);return m});
    const fr2=new Map();const cs=[],cnt={fl:0,bf:0,an:0,fr:0,fi:0,mi:0,fish:0};
    Object.assign(W,{hs,cs,cnt,dc,fp:e.fp,say:[],sn:0,nat,fl,IP,IC,IS,bf,an,heart,drop,fish,pop,rod,line,bob,brg,fsh,spray,m0,TL,F:{},dir:{next:1.4,cur:null,lastStart:-9,lastId:'',cd:{}}});
  }
  // 공유 상태 별칭
  const {hs,cs,cnt,dc,fp,say:sayAll,fl,IP,IC,IS,bf,an,heart,drop,fish,pop,rod,line,bob,brg,fsh,spray,m0}=W;
  const cnt2=cnt;
  // ── 네트워크 친구(멀리 있는 친구 피클) — 기존과 동일
  const pals=(dt,t)=>{const L=here('town'),seen=new Set();W.fr2??=new Map();for(const a of L){seen.add(a.k);let f=W.fr2.get(a.k);if(!f){f=hero(a.k,1);f.scale.setScalar(.78);f.position.set(a.x,0,a.z);f.ph=0;const nm=text3(LOOK[a.k].nick,.5,{fill:'#ffffff',side:'#a3286a',edge:'#7a1f52',rim:1,depth:.06,layers:3});nm.position.y=3.5;f.nm=nm;f.add(nm);st.add(f);W.fr2.set(a.k,f);W.say[0]?.(a.p.n+' 왔다!');e.snd('win')}
      const k=Math.min(1,dt*8);f.position.x+=(a.x-f.position.x)*k;f.position.z+=(a.z-f.position.z)*k;f.rotation.y+=wrap((a.f||0)-f.rotation.y)*k;f.ph+=a.v*dt*3.4;f.nm.rotation.y=-f.rotation.y+(hs[0].hd+PI);const w=a.v>.3;f.pose({hand:w?[{x:-.75,y:.9+Math.sin(f.ph)*.25},{x:.75,y:.9-Math.sin(f.ph)*.25}]:[{x:a.h[0],y:a.h[1]},{x:a.h[2],y:a.h[3]}],duck:a.d,leg:-1},.5);for(let s=0;s<2;s++)f.lift(s,Math.max(0,Math.sin(f.ph+s*PI))*Math.min(.7,a.v*.4),.5);
      hs.forEach((h,j)=>{if(h.cd<=0&&cs[j]?.upHeld&&a.h[1]<0&&Math.hypot(h.position.x-f.position.x,h.position.z-f.position.z)<3){h.cd=2;pop(f.position.x,2.4,f.position.z,0xff7aa8,9);e.snd('win');if(j===0)h.sc+=8}})}for(const[k,f]of W.fr2)if(!seen.has(k)){st.remove(f);W.fr2.delete(k)}
    if(W.call){W.call.t-=dt;hs.forEach((h,j)=>{h.fu=cs[j]?.upHeld?(h.fu||0)+dt:0;if(h.fu>.7&&W.call){const id=W.call.id;W.call=null;e.goto(id)}});if(W.call&&W.call.t<=0)W.call=null}};

  // ══════════ 메인 틱 (한 번만: 마지막 화면에서) ══════════
  if(!W.tick){
    const st0=st;
    // 이벤트/DOM 참조
    const ui={b:null,p:null,key:'',op:''};
    const showB=(o)=>{if(!ui.b)return;if(!o){if(!ui.b.classList.contains('off')){ui.b.classList.add('off');ui.key='';}return;}
      const key=[o.ic,o.tx,o.tip,o.ok?1:0,Math.round((o.prog==null?-1:cl(o.prog,0,1))*24)].join('|');
      if(key===ui.key)return;const [pi,pt]=ui.key.split('|');ui.key=key;
      ui.b.classList.toggle('off',false);ui.b.classList.toggle('ok',!!o.ok);
      ui.b.querySelector('.tw-ic').textContent=o.ic||'🌿';ui.b.querySelector('b').textContent=o.tx||'';
      const sm=ui.b.querySelector('small');sm.textContent=o.tip||'';sm.style.display=o.tip?'':'none';
      const bar=ui.b.querySelector('.tw-bar');bar.style.display=o.prog==null?'none':'';bar.firstChild.style.width=(cl(o.prog||0,0,1)*100)+'%';
      ui.b.querySelector('.tw-ck').style.display=o.tap===false?'none':'';
      if(pi!==String(o.ic)||pt!==String(o.tx)){ui.b.classList.remove('pop');void ui.b.offsetWidth;ui.b.classList.add('pop');}};
    const showP=(txt,cls)=>{if(!ui.p)return;if(ui.p.textContent!==txt)ui.p.textContent=txt;if(ui.p.className!==cls)ui.p.className=cls;};

    W.tick=(dt,t)=>{
      const nat=W.nat,E=W.dir;W.tt=t;
      if(!ui.b&&document.getElementById('play')&&!document.getElementById('play').hidden){ui.b=ensureUI(W);ui.p=document.getElementById('twP');}
      pals(dt,t);
      const F=W.F;
      const fishOn=!!F.on;
      let maxV=0,h0=hs[0],c0=cs[0]||null;
      const live0=!!(c0&&c0.live);
      // ── 낚시 상태 시작 조건
      if(!F.on&&W.live&&t>3&&t<82&&t>(W.fishCd||0)){const p=h0.position;
        const nearPier=Math.abs(p.z-PIER.z)<2.3&&p.x>-1.6&&p.x<PIER.x1+1.2&&zoneAt(trNear(p.x,p.z).s)==='lake';
        if(nearPier){if(E.cur){E.cur=null;if(nat.raining)nat.setRain(0);}fishStart(t);}}

      let lv0=0,v0=0,act0=false,hand0=false,up0=false,idle0=0;
      const liveH=W.live;
      hs.forEach((h,j)=>{
        const c=cs[j];if(!c)return;
        const live=!!c.live;const frozen=fishOn&&F.j===j;
        h.cad.feed(t,c.ev);
        let lv=0,inten=0;
        if(live&&!frozen){
          if(touch){const mv=c.move||0;lv=mv<=0?0:mv>=7?2:1;inten=mv>=7?5:mv>0?1.6:0;}
          else{const ef=h.cad.get(t,dt,c),mvo=Math.min(8,Math.max(0,c.move||0))*.8,en=Math.min(3,(c.energy||0)*.28);inten=Math.max(ef*.75,mvo,en);lv=inten<.75?0:inten<3.6?1:2;}
        }
        h.lv=lv;h.inten=inten;
        const handUp=c.upHeld||c.hand[0].y<-.08||c.hand[1].y<-.08;
        const tapAct=c.ev.some(o=>o==='tap'||o==='up');
        const waveAct=handUp||tapAct||(c.energy||0)>3.2;
        const bothUp=(c.hand[0].y<-.12&&c.hand[1].y<-.12)||c.upHeld||c.ev.includes('up')||c.ev.includes('tap');
        if(j===0){lv0=lv;v0=h.v;act0=waveAct;hand0=waveAct;up0=bothUp;idle0=live&&lv===0?dt:0;}
        // 수동 조향
        let turn=0,manual=false;
        if(live&&lv>0&&!frozen){
          if(touch){const ln=c.lean||0;if(Math.abs(ln)>.28){turn=-cl(ln*1.7,-1.5,1.5);manual=true;}}
          else{arms({hand:c.hand,ev:[]},h.A??=newA(),t);const Lb=h.A.on[0],Qb=h.A.on[3];if(Lb&&!Qb){turn=1.15;manual=true;}else if(Qb&&!Lb){turn=-1.15;manual=true;}else if(Math.abs(c.lean||0)>.5){turn=-cl(c.lean*1.15,-1.1,1.1);manual=true;}}
        }
        // 가까운 나비·동물 찾기(살짝 끌림 + 표시)
        let tg=null,td=9;for(const b of bf)if(!b.own){const d=Math.hypot(b.position.x-h.position.x,b.position.z-h.position.z);if(d<td){td=d;tg=b}}for(const a of an)if(!a.own){const d=Math.hypot(a.position.x-h.position.x,a.position.z-h.position.z);if(d<td){td=d;tg=a}}h.tg=tg;
        // 길 안내(손으로 꺾지 않았을 때만)
        let wst=1;
        const near=trNear(h.position.x,h.position.z);h.nearS=near.s;h.nearD=near.d;
        if(live&&lv>0&&!manual&&!frozen){
          const la=trAt(near.s+2.4+h.v*.62);let aim=Math.atan2(la.x-h.position.x,la.z-h.position.z);
          if(tg&&td<4.2&&td>1.1)aim=Math.atan2(tg.position.x-h.position.x,tg.position.z-h.position.z);
          const a=wrap(aim-h.hd),rate=lv===2?3.0:2.2;turn=cl(a*2.4,-rate,rate);wst=Math.abs(a)>1.0?.55:1;
        }
        if(lv>0)h.hd=wrap(h.hd+turn*dt);
        const tgt=lv===0?0:lv===1?5.3+cl(inten-.7,0,2.9)*.3:7.8+cl(inten-3.6,0,3)*.4;
        h.v+=((h.v>0||lv>0?tgt*wst:0)-h.v)*Math.min(1,dt*(lv===2?5.5:3.4));if(h.v<.03)h.v=0;
        if(h.v>maxV)maxV=h.v;
        let x=h.position.x+Math.sin(h.hd)*h.v*dt,z=h.position.z+Math.cos(h.hd)*h.v*dt;
        if(frozen&&j===F.j){x+=(F.jx-x)*Math.min(1,dt*5);z+=(F.jz-z)*Math.min(1,dt*5);h.hd=wrap(h.hd+wrap(F.fy-h.hd)*Math.min(1,dt*4));}
        // 세계 경계·물·다리·부딪힘
        x=cl(x,-44,44);z=cl(z,-417,3);
        const out=(a,b,r)=>{const dx=x-a,dz=z-b,d=Math.hypot(dx,dz);if(d<r&&d>.001){x=a+dx/d*r;z=b+dz/d*r}};
        const onPier=Math.abs(z-PIER.z)<PIER.w/2+.5&&x>PIER.x0-.6&&x<PIER.x1+1.5;
        if(onPier){if(x>PIER.x0+.2){z=PIER.z+cl(z-PIER.z,-(PIER.w/2-.55),PIER.w/2-.55);x=Math.min(x,PIER.x1+.7);}}else out(LAKE.x,LAKE.z,LAKE.r+.5);
        out(POND[0],POND[1],POND[2]+.35);
        const zs=-z;
        if(zs>BRIDGE.s0-.2&&zs<BRIDGE.s1+.2)x=cl(x,-(BRIDGE.w/2-.55),BRIDGE.w/2-.55);
        const onBridge=zs>BRIDGE.s0-.2&&zs<BRIDGE.s1+.2;
        if(zs>SKY.s0)x=cl(x,zs>392&&zs<410?-4.3:1.35,4.3);      // 계단·데크·스카이워크 폭 안으로
        if(zs>410)x=cl(x,-1.15,1.15);
        for(const s of SHOPS)out(s.x,s.z,2.4);
        for(const d of dc)if(DECO[d.it.k].r>.5&&d.it.k!==5&&d.it.k!==15)out(d.position.x,d.position.z,DECO[d.it.k].r*.85+.25);
        for(const q of nat.solids)out(q.x,q.z,q.r);
        const moved=Math.hypot(x-h.position.x,z-h.position.z);
        if(lv>0&&h.v>.8&&moved<h.v*dt*.35){h.block=(h.block||0)+dt;h.bside=h.bside||(j%2?-1:1);h.hd=wrap(h.hd+cl(h.bside*2.4,-2,2)*dt*1.2);}else{h.block=Math.max(0,(h.block||0)-dt*2);}
        // 이동 반영
        h.position.x=x;h.position.z=z;
        // 걸음 박자
        if(lv===2)h.ph+=dt*(5.4+h.v*.5);else if(lv===1)h.ph+=dt*(3.5+h.v*.55);
        const bounce=lv===2?Math.abs(Math.sin(h.ph))*.13:lv===1?Math.abs(Math.sin(h.ph))*.05:0;
        if(lv>0&&live){const si=Math.floor(h.ph/PI);if(si!==h.stepI){h.stepI=si;h.steps++;h.onB=onBridge;
          if(j===0){if(onBridge){AU.woodSnd(e.note,e.nz);if(E.cur&&E.cur.kind==='bridge'&&!E.cur.ok)E.cur.steps=(E.cur.steps||0)+1;}else AU.stepSnd(e.note,e.nz,lv===2);}}}
        const gyv=hgt(x,z);h.position.y=gyv+bounce;
        // 포즈: 쉼(숨쉬기·두리번) / 산책 / 조깅
        const sw=Math.sin(h.ph);let hand;
        if(frozen&&j===F.j){const ph2=F.phase;
          if(ph2==='reel'){const a1=Math.sin(t*11),a2=Math.sin(t*11+PI);hand=[{x:-.34,y:.3+a1*.75},{x:.34,y:.3+a2*.75}];}
          else if(ph2==='bite'||ph2==='hook'||ph2==='win'){hand=[{x:-.55,y:.9},{x:.42,y:.02}];}
          else hand=[{x:-.6,y:.85},{x:.46,y:.36}];
        }else if(lv===0){const bs=Math.sin(t*1.4+j*1.3);hand=[{x:-.7,y:.9+bs*.045},{x:.7,y:.9-bs*.045}];}
        else if(lv===1){hand=[{x:-.66,y:.8+sw*.44},{x:.66,y:.8-sw*.44}];}
        else{hand=[{x:-.5,y:.55+sw*1.02},{x:.5,y:.55-sw*1.02}];}
        h.pose({hand,duck:c.duck,leg:-1},lv===2?.62:lv===1?.55:.5);
        if(!(frozen&&j===F.j))for(let q2=0;q2<2;q2++)h.lift(q2,lv===0?0:Math.max(0,Math.sin(h.ph+q2*PI))*Math.min(lv===2?1:.62,h.v*(lv===2?.19:.26)),.6);
        h.rotation.y=h.hd;h.face2=h.hd;
        h.lean=(h.lean||0)+((lv===2?1:0)-(h.lean||0))*Math.min(1,dt*4);
        h.b.rotation.x+=.045*h.lean;h.b.rotation.z=lv>0?Math.sin(h.ph)*.03*(lv===2?1.6:1):0;
        if(lv===0&&!(frozen&&j===F.j)){h.idleT=(h.idleT||0)+dt;h.b.scale.y=1+Math.sin(t*1.5+j)*.012;h.h.rotation.y=Math.sin(t*.55+j*2)*.5*Math.min(1,h.idleT*.7);}else{h.idleT=0;h.b.scale.y=1;h.h.rotation.y*=(1-Math.min(1,dt*6));}
        h.cd-=dt;
        // ── 줍기·친구 (움직이는 중)
        if(live&&!frozen){
          for(const f2 of fl)if(!f2.on&&Math.hypot(f2.x-x,f2.z-z)<2.25){f2.on=1;cnt.fl++;h.sc+=1;pop(f2.x,f2.y+.8,f2.z,0xffe08a,2);if(cnt.fl%7===1)W.say[j]?.('꽃이 폈다');e.snd('coin');if(j===0&&E.cur&&E.cur.kind==='mission'&&E.cur.m.id==='flower'&&!E.cur.ok){E.cur.prog=E.cur.need;}}
          for(const b of bf)if(!b.own&&Math.hypot(b.position.x-x,b.position.z-z)<2.3){b.own=h;cnt.bf++;h.sc+=3;pop(b.position.x,b.position.y+.2,b.position.z,0xffc83a,4);if(W.say[j]&&j===0)W.say[j]('나비다');e.snd('good');}
          for(const a of an)if(!a.own&&Math.hypot(a.position.x-x,a.position.z-z)<2.4){a.own=h;a.t0=t;const ax=a.position.x-x,az=a.position.z-z,al=Math.hypot(ax,az)||1;a.ax=ax/al+(az/al)*.7;a.az=az/al-(ax/al)*.7;cnt.an++;h.sc+=5;pop(a.position.x,h.position.y+1.1,a.position.z,0xff7aa8,6);W.say[j]?.('친구가 됐어요');e.snd('win');}
          if(h.cd<=0){
            const tr=dc.find(d=>(d.it.k===3||d.it.k===4)&&Math.hypot(d.position.x-x,d.position.z-z)<2.8),pd=Math.hypot(POND[0]-x,POND[1]-z)<POND[2]+1.6;
            if(tr&&act0&&j===0){h.cd=.7;cnt.fr++;for(const m of drop)if(m.l<=0){m.l=1.6;m.position.set(tr.position.x+(R()-.5)*2,2.4,tr.position.z+(R()-.5)*2);m.v=0;m.material=M(tr.it.k===3?0xff4a4a:0xffb8d6);break}h.sc+=3;pop(tr.position.x,2.6,tr.position.z,0xff7aa8,4);W.say[j]?.('과일이 톡');e.snd('coin');}
            else if(pd&&act0&&j===0){h.cd=.9;cnt.fi++;const f=fish[R()*4|0];f.l=1.3;f.a=[lerp(x,POND[0],.55),lerp(z,POND[1],.55)];f.b=[x,z];h.sc+=5;W.say[j]?.('물고기다');e.snd('good');}}
        }
      });

      // ══════ 낚시 ══════
      if(F.on)fishStep(dt,t);

      // ══════ 이벤트 감독(미션·구간 이벤트·소나기) ══════
      const hh=h0,pos=hh.position,zone=zoneAt(trNear(pos.x,pos.z).s);W.zone=zone;W.dist=[pos.x,pos.z];
      if(W.live){
        if(W.lastJog==null)W.lastJog=0;
        if(lv0===2)W.lastJog=t;
        if(!F.on)director(dt,t,hh,zone,{lv0,act0,hand0,up0,idle0,v0});
      }else if(E.cur&&E.cur.kind==='rain'){E.cur=null;nat.setRain(0);}

      // ══════ 배너·걸음 칩 ══════
      if(W.live){
        let b=null;
        if(F.on)b=F.banner?F.banner(t):null;
        else if(E.cur){const q=E.cur;b={ic:q.ic,tx:q.ok?('⭐ '+q.praise):q.tx,tip:q.ok?'':q.tip,prog:q.need?cl(q.prog/q.need,0,1):null,ok:!!q.ok,tap:q.tapOk!==false};}
        showB(b);
        const stp=hh.steps||0;
        if(lv0===2)showP('🏃 조깅! 바람 솔솔 · '+stp+'걸음','j');
        else if(lv0===1)showP('🚶 산책 중 · '+stp+'걸음','w');
        else showP('😌 쉬는 중 · 천천히 숨 돌려요','');
      }else{showB(null);showP('','off');}

      // ══════ 꽃·나비·동물·강아지·친구·물고기·하트·물보라 ══════
      const gust=cl(maxV/5.5,0,1);
      nat.tick(t,dt,gust,pos.x,pos.z,hh.hd);
      W.rainK=nat.raining?1:0;
      // 꽃 인스턴스(피어남 + 살랑임)
      {const m=m0;fl.forEach((f2,i2)=>{f2.s+=((f2.on?1:.25)-f2.s)*Math.min(1,dt*4);const s=f2.s,sw2=Math.sin(t*2+f2.x*.4+f2.z*.3)*.05;
        IC.setMatrixAt(i2,m.makeScale(.1*s,.1*s,.1*s).setPosition(f2.x+sw2,f2.y+.42+.04*s,f2.z+sw2*.5));for(let k=0;k<5;k++)IP.setMatrixAt(i2*5+k,m.makeScale(.15*s,.07*s,.15*s).setPosition(f2.x+Math.cos(k*1.257)*.17*s+sw2,f2.y+.42+Math.sin(k*1.257)*.04*s,f2.z+Math.sin(k*1.257)*.17*s+sw2*.5));});
        IC.instanceMatrix.needsUpdate=IP.instanceMatrix.needsUpdate=true;}
      // 나비
      bf.forEach(b=>{const o=b.own;b.visible=!(o&&F.on);let tx,tz,ty;
        if(o){const ox=o.position.x,oz=o.position.z;tx=ox+Math.cos(t*1.6+b.o)*1.1;tz=oz+Math.sin(t*1.6+b.o)*1.1;ty=o.position.y+2.3+Math.sin(t*2.2+b.o)*.35;}
        else if(b.swarmT>t){const p=b.swT||{x:pos.x,z:pos.z};tx=p.x+Math.cos(b.a*1.4+b.o)*1.8;tz=p.z+Math.sin(b.a*1.4+b.o)*1.8;ty=hgt(p.x,p.z)+1.5+Math.sin(t*2.2+b.o)*.4;}
        else{const nh=!o&&hs.find(h=>Math.hypot(h.position.x-b.position.x,h.position.z-b.position.z)<4.6);if(nh){tx=nh.position.x;tz=nh.position.z;ty=nh.position.y+1.5;}else{b.a+=dt*.55/b.r;tx=b.home.x+Math.cos(b.a+b.o)*b.r;tz=b.home.z+Math.sin(b.a+b.o)*b.r;ty=b.home.y+Math.sin(t*2.2+b.o)*.3;}}
        b.position.x=lerp(b.position.x,tx,.065);b.position.y=lerp(b.position.y,ty,.1);b.position.z=lerp(b.position.z,tz,.065);b.rotation.y=t+b.o;const w=Math.sin(t*16+b.o);b.w.forEach(q=>q.rotation.z=q.s*w);});
      // 동물 친구: 가까이 가면 반갑게 폴짝 인사하고, 잠깐 놀다가 옆으로 총총 빠져나감 (줄줄이 따라오지 않음)
      an.forEach(a=>{const o=a.own;if(a.gone){a.visible=false;return}a.visible=!(o&&F.on);
        if(o){const age=t-(a.t0??t);
          if(age<1.5){a.position.y=hgt(a.position.x,a.position.z)+Math.abs(Math.sin(age*13+a.o))*.2*Math.max(0,1-age/1.6);a.rotation.y+=wrap(Math.atan2(hh.position.x-a.position.x,hh.position.z-a.position.z)-a.rotation.y)*.2;}
          else{const l=Math.hypot(a.ax,a.az)||1,sp=2.0+(age-1.5)*1.3;a.position.x+=a.ax/l*sp*dt;a.position.z+=a.az/l*sp*dt;a.position.y=hgt(a.position.x,a.position.z)+Math.abs(Math.sin(t*11+a.o))*.1;a.rotation.y=Math.atan2(a.ax/l,a.az/l);if(age>3.3){a.gone=1;a.visible=false;}}
          return;}
        const nh=hs.find(h=>Math.hypot(h.position.x-a.position.x,h.position.z-a.position.z)<4.6);const tx=nh?nh.position.x:a.home.x+Math.sin(t*.4+a.o*2)*1.4,tz=nh?nh.position.z:a.home.z+Math.cos(t*.5+a.o)*1.4;a.nh=!!nh;
        const dx=tx-a.position.x,dz=tz-a.position.z,q=Math.hypot(dx,dz);if(q>.15){const s=Math.min(q,(a.nh?2.2:.8)*dt);a.position.x+=dx/q*s;a.position.z+=dz/q*s;a.rotation.y+=wrap(Math.atan2(dx,dz)-a.rotation.y)*.15;a.position.y=hgt(a.position.x,a.position.z)+Math.abs(Math.sin(t*9+a.o))*.14}else a.position.y=hgt(a.position.x,a.position.z);});
      // 강아지: 한 마리만 — 가까이 오면 반갑게 폴짝 인사하고, 이내 옆으로 총총 빠져나가 사라짐 (따라오지 않음)
      {const d=W.dog;if(d){const D=W.dogS||(W.dogS={ph:'wait',t0:-9,ax:0,az:0});
        if(D.ph==='gone')d.visible=false;
        else{d.visible=true;const hx=hh.position.x-d.position.x,hz=hh.position.z-d.position.z,dist=Math.hypot(hx,hz);
          if(D.ph==='wait'){d.hd=wrap(d.hd+wrap(Math.atan2(hx,hz)-d.hd)*Math.min(1,dt*3));d.position.y=hgt(d.position.x,d.position.z)+(W.dogHop>0?Math.sin((1-W.dogHop/.5)*PI)*.35:0);d.legPh=(d.legPh||0)+dt*1.5;
            if(W.live&&dist<4.8&&t>1){D.ph='hi';D.t0=t;W.dogHop=.5;W.say[0]?.('멍멍! 안녕~');pop(d.position.x,d.position.y+1.3,d.position.z,0xff7aa8,6);e.snd('good');}}
          else if(D.ph==='hi'){const age=t-D.t0;d.hd=wrap(d.hd+wrap(Math.atan2(hx,hz)-d.hd)*Math.min(1,dt*5));d.position.y=hgt(d.position.x,d.position.z)+Math.abs(Math.sin(age*11))*.15*Math.max(0,1-age/1.7);d.legPh=(d.legPh||0)+dt*8;
            const ev=W.dir?.cur;if(age>2.6||(ev&&ev.kind==='dog'&&ev.ok)){D.ph='bye';D.t0=t;const q=dist||1;let ax=-hx/q-(hz/q)*.8,az=-hz/q+(hx/q)*.8;const l=Math.hypot(ax,az)||1;D.ax=ax/l;D.az=az/l;}}
          else if(D.ph==='bye'){const age=t-D.t0;d.position.x+=D.ax*dt*(3.0+age*1.4);d.position.z+=D.az*dt*(3.0+age*1.4);d.position.y=hgt(d.position.x,d.position.z)+Math.abs(Math.sin(age*12))*.12;d.hd=Math.atan2(D.ax,D.az);d.legPh=(d.legPh||0)+dt*15;if(age>1.9){D.ph='gone';d.visible=false;}}
          if(W.dogHop>0)W.dogHop-=dt;d.rotation.y=d.hd;d.tail.rotation.z=Math.sin(t*14)*.6;d.legs.forEach((m,i2)=>m.position.z=(i2%2?.28:-.28)+Math.sin((d.legPh||0)+i2*PI)*.08);}}}
      // 지나가는 이웃 1~2명: 산책로를 마주 걸어오고, 가까이 오면 손 흔들며 "안녕하세요!" 말풍선 (이벤트 중엔 멈춤)
      for(const fr of (W.npcs||[])){const stop=(E.cur&&E.cur.kind==='friend'&&E.cur.npc===fr)||Math.hypot(hh.position.x-fr.position.x,hh.position.z-fr.position.z)<2.6;if(!stop){fr.s+=fr.dir*dt*1.5;if(fr.s<=fr.sMin)fr.dir=1;else if(fr.s>=fr.sMax)fr.dir=-1;const p=trAt(fr.s);fr.position.x=p.x+(fr.lat||0);fr.position.z=p.z;fr.hd=Math.atan2(p.tx*fr.dir,p.tz*fr.dir);fr.ph+=dt*6;}
        fr.position.y=hgt(fr.position.x,fr.position.z)+Math.abs(Math.sin(fr.ph))*.05;fr.rotation.y=fr.hd;
        const near=Math.hypot(hh.position.x-fr.position.x,hh.position.z-fr.position.z)<7.5||stop;fr.bub.visible=near;
        if(near){const wv=Math.sin(t*9+fr.s)*.26;fr.pose({hand:[{x:-1.0,y:-.78+wv},{x:.68,y:.8-Math.sin(fr.ph)*.22}],leg:-1},.5);}
        else fr.pose({hand:[{x:-.66,y:.8+Math.sin(fr.ph)*.4},{x:.66,y:.8-Math.sin(fr.ph)*.4}],leg:-1},.5);
        for(let q2=0;q2<2;q2++)fr.lift(q2,Math.max(0,Math.sin(fr.ph+q2*PI))*(near?0:.5),.5);}
      // 하트·방울·옛 물고기·물보라
      heart.forEach(s=>{if(s.l>0){s.l-=dt*.9;s.position.y+=dt*1.1;s.material.opacity=Math.max(0,s.l);if(s.l<=0)s.position.y=-9}});
      drop.forEach(m=>{if(m.l>0){m.l-=dt;m.v-=9*dt;m.position.y=Math.max(.2,m.position.y+m.v*dt);if(m.l<=0)m.position.y=-9}});
      fish.forEach(f=>{if(f.l>0){f.l-=dt;const u=1-f.l/1.3;f.position.set(lerp(f.a[0],f.b[0],u),.2+Math.sin(Math.min(1,u*1.1)*PI)*2.4,lerp(f.a[1],f.b[1],u));f.rotation.set(-1+u*2,Math.atan2(f.b[0]-f.a[0],f.b[1]-f.a[1]),0);if(f.l<=0)f.position.y=-9}});
      sprayUpdate(dt);
      // 목표 표시(?)
      hs.forEach((h,j)=>{const m=h.mk??=(()=>put(st,'k',G([0xff4fa3,0x35c0ff,0xffc21e,0x4fd05a][j%4]),[0,-9,0],[.28,.5,.28],[PI,0,0]))(),o=h.tg;if(o&&!o.own&&!o.on&&W.live&&!fishOn)m.position.set(o.position.x,o.position.y+1.7+Math.abs(Math.sin(t*5))*.35,o.position.z);else m.position.y=-9;});
      dc.forEach(d=>d.tk?.(t));
      if(W.shk>0)W.shk=Math.max(0,W.shk-dt*2.4);
      // 자연 ASMR(새소리·바람·나뭇잎·빗소리)
      if(W.live){
        const N=W.as??={bird:1.0,wind:.5,leaf:1.4,rain:0};
        if(!nat.raining&&t>N.bird){N.bird=t+1.15+R()*1.7;AU.birdPhrase(e.note);}
        if(t>N.wind){N.wind=t+1.7+R()*1.9;(R()<.4?AU.leafSnd:AU.windSnd)(e.nz,gust);}
        if(t>N.leaf){N.leaf=t+1.3+R()*1.8;AU.leafSnd(e.nz,gust);}
        if(nat.raining&&t>N.rain){N.rain=t+.085+R()*.06;e.nz(.06,.02,1800+R()*1800);if(R()<.25)e.note(1600+R()*900,.03,'sine',.012,2200);}
        if(zone==='bridge'&&t>N.wfall){N.wfall=t+.11+R()*.07;e.nz(.34+R()*.16,.035,260+R()*200);if(R()<.3)e.note(700+R()*500,.05,'sine',.012,500);}
      }
      st.sun.position.set(pos.x+5,pos.y+12,pos.z+7);st.sun.target.position.set(pos.x,pos.y,pos.z);st.sun.target.updateMatrixWorld();
    };

    // ── 낚시 진행
    function fishStart(t){
      const F=W.F;F.on=1;F.j=0;F.phase='go';F.t=0;F.cyc=0;F.gauge=0;F.miss=0;F.bend=0;F.t0=t;F.jx=PIER.x1-1.15;F.jz=PIER.z;F.fy=Math.atan2(FISH.x-F.jx,FISH.z-F.jz);F.bx=FISH.x;F.bz=FISH.z;F.banner=null;
      const E=W.dir;E.cur=null;W.say[0]?.('낚시터다!');e.snd('ding');
    }
    function fishEnd(t,ok){
      const F=W.F;F.on=0;F.phase='';W.fishCd=t+32;rod.visible=line.visible=bob.visible=false;fsh.forEach(f=>f.visible=false);brg.forEach(m=>m.visible=false);
      // 다리 위에서 이어 걷도록 바닥으로 살짝 내려놓음
      W.hs[0].position.set(F.jx-1.2,PIER.y,PIER.z);
    }
    function fishStep(dt,t){
      const F=W.F,h=W.hs[0],c=W.cs[0]||{};
      F.t+=dt;const ctl=c;
      const evs=c.ev||[];const tapE=evs.filter(o=>o==='tap'||o==='up').length, pumpE=evs.filter(o=>o==='pump'||o==='swing'||o==='whip').length;
      const handUp=ctl.upHeld||ctl.hand?.[0]?.y<-.02||ctl.hand?.[1]?.y<-.02;
      const anyAct=evs.some(o=>o==='tap'||o==='up'||o==='pump'||o==='swing'||o==='whip')||handUp||(ctl.energy||0)>2.2;
      // 고기 위치(찌)
      const bx=FISH.x,bz=FISH.z;
      let bY=.09;
      // 선 자리·각도 고정
      h.position.x+=(F.jx-h.position.x)*Math.min(1,dt*5);h.position.z+=(F.jz-h.position.z)*Math.min(1,dt*5);
      h.position.y=hgt(h.position.x,h.position.z);h.hd=wrap(h.hd+wrap(F.fy-h.hd)*Math.min(1,dt*5));h.v=0;h.lv=0;
      const cyc=F.cyc;   // 0 = 약한 물고기, 1 = 대물
      if(F.phase==='go'){if(F.t>.7){F.phase='cast';F.t=0;}}
      else if(F.phase==='cast'||F.phase==='cast2'){if(F.t>.45){F.phase='wait';F.t=0;F.waitT=cyc?.95+R()*.4:1.05+R()*.45;}}
      else if(F.phase==='wait'){
        bY=.09+Math.sin(t*3.2)*.045;
        if(F.t>F.waitT){F.t=0;
          if(cyc===0){F.phase='bite';e.snd('warn');}
          else{F.phase='reel';F.gauge=.12;W.shk=.5;e.snd('warn');e.snd('heart');}
        }
      }
      else if(F.phase==='bite'){
        bY=.02+Math.sin(t*18)*.03;
        if(anyAct||F.tap||tapE){F.tap=0;F.phase='hook';F.t=0;catchFish(false,t);}
        else if(F.t>7){F.phase='away';F.t=0;W.say[0]?.('앗, 도망갔어요');e.snd('bad');}
      }
      else if(F.phase==='reel'){
        // 릴 감기: 팔을 빙글빙글(펌프) / 터치 연타
        F.gauge=(F.gauge||0)+(pumpE*.055+tapE*.065+Math.min(3,ctl.energy||0)*dt*.05)-dt*.03;
        if(ctl.energy>2.6)F.gauge+=(ctl.energy-2.6)*dt*.05;
        if(F.tap){F.tap=0;F.gauge+=.06;pumpE++;}
        F.gauge=cl(F.gauge,0,1);
        if(pumpE||tapE){AU.reelSnd(e.note);W.shk=Math.max(W.shk,.14);}
        bY=.03+Math.sin(t*22)*.05;
        F.bx=FISH.x+Math.sin(t*6)*1.3;F.bz=FISH.z+Math.cos(t*4.5)*.7;
        if(F.gauge>=1){F.phase='win';F.t=0;catchFish(true,t);}
        else if(F.t>16){F.phase='away';F.t=0;W.say[0]?.('아깝다! 놓쳤어요');e.snd('bad');}
      }
      else if(F.phase==='hook'){bY=.4;if(F.t>1.05){if(cyc===0){F.cyc=1;F.phase='cast2';F.t=0;}}}
      else if(F.phase==='win'){bY=.5;if(F.t>1.35){fishEnd(t,true);}}
      else if(F.phase==='away'){bY=.09;if(F.t>1.6){fishEnd(t,false);}}
      // 찌·낚싯대·줄 그리기
      const showRod=['cast','cast2','wait','bite','reel','hook','win','away'].includes(F.phase);
      rod.visible=line.visible=bob.visible=showRod;
      if(showRod){
        const ax=h.position.x+Math.sin(h.hd)*.45+Math.cos(h.hd)*.42,ay=h.position.y+1.28,az=h.position.z+Math.cos(h.hd)*.45-Math.sin(h.hd)*.42;
        const px=F.phase==='cast2'||F.phase==='wait'||F.phase==='bite'||F.phase==='reel'?(F.bx??bx):bx,pz=F.phase==='cast2'||F.phase==='wait'||F.phase==='bite'||F.phase==='reel'?(F.bz??bz):bz;
        let bx2=bx,bz2=bz;if(F.phase==='cast'||F.phase==='cast2'){const u=Math.min(1,F.t/.55);bx2=lerp(ax+Math.sin(h.hd)*1.2,bx,u);bz2=lerp(az+Math.cos(h.hd)*1.2,bz,u);bY=lerp(1.6,.09,Math.min(1,u))+.5*Math.sin(u*PI);}
        else if(F.phase==='reel'||F.phase==='bite'){bx2=px;bz2=pz;}
        const bend=F.phase==='reel'?.85:F.phase==='bite'?.5:F.phase==='win'?.2:0;
        const dx=bx2-ax,dz=bz2-az,dl=Math.hypot(dx,dz)||1,ux=dx/dl,uz=dz/dl;
        const tipX=ax+ux*2.2,tipZ=az+uz*2.2,tipY=ay+1.25-bend*1.25;
        const rdx=tipX-ax,rdy=tipY-ay,rdz=tipZ-az,rl=Math.hypot(rdx,rdy,rdz)||1;
        rod.position.set((ax+tipX)/2,(ay+tipY)/2,(az+tipZ)/2);
        rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(rdx/rl,rdy/rl,rdz/rl));rod.scale.set(.055,rl/2.7,.055);
        bob.position.set(bx2,bY,bz2);bob.rotation.z=Math.sin(t*10)*.2;
        const lx=bx2-tipX,ly=bY-tipY,lz=bz2-tipZ,ll=Math.hypot(lx,ly,lz)||1;
        line.position.set((tipX+bx2)/2,(tipY+bY)/2,(tipZ+bz2)/2);
        line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(lx/ll,ly/ll,lz/ll));line.scale.set(1,ll,1);
        // 찌 주변 물결
        brg.forEach((m,idx)=>{if(idx<2){m.visible=true;const u=((t*.6+idx*.5)%1);m.position.set(bx2,.07,bz2);m.scale.setScalar(.16+u*.9);m.material.opacity=.5*(1-u);}else m.visible=false;});
      }else brg.forEach(m=>m.visible=false);
      // 물고기 점프 연출
      if(F.jump){const J=F.jump;J.t+=dt;const u=J.t/1.25;const f=fsh[J.kind];if(u>=1){f.visible=false;F.jump=null;}else{f.visible=true;const a0=J.x0,b0=J.z0,a1=J.x1,b1=J.z1;const x=lerp(a0,a1,u),z=lerp(b0,b1,u),y=.15+Math.sin(u*PI)*(J.kind?3.4:1.7);f.position.set(x,y,z);f.rotation.set(-.9+u*1.8,Math.atan2(a1-a0,b1-b0),Math.sin(u*9)*.3);}}
      // 배너 문구
      F.banner=(tt)=>{
        if(F.phase==='go')return{ic:'🎣',tx:'호수 낚시터에 도착! 낚싯대를 펴요',tip:'',prog:null,tap:false,ok:false};
        if(F.phase==='cast'||F.phase==='cast2')return{ic:'🎣',tx:'찌를 멀리 던져요~',tip:'',prog:null,tap:false,ok:false};
        if(F.phase==='wait')return{ic:'🎣',tx:F.cyc?'...또 뭔가 걸렸다?!':'찌가 둥둥 떠 있어요',tip:'가만히 기다려요',prog:null,tap:false,ok:false};
        if(F.phase==='bite')return F.cyc?{ic:'🔥',tx:'앗! 엄청 센 놈이다! 팔을 빙글빙글 돌려 릴을 감아요!',tip:'팔을 크게 돌리거나 화면을 톡톡톡!',prog:F.gauge,tap:false,ok:false}:{ic:'🐟',tx:'찌가 움직여요! 팔을 천천히 들어 낚아 올려요!',tip:'팔을 살짝 들거나 화면을 톡!',prog:null,tap:true,ok:false};
        if(F.phase==='reel')return{ic:'🔥',tx:'앗! 엄청 센 놈이다! 팔을 빙글빙글 돌려 릴을 감아요!',tip:'팔을 크게 돌리거나 화면을 톡톡톡!',prog:F.gauge,tap:false,ok:false};
        if(F.phase==='hook')return{ic:'🐟',tx:(F.praise||'첨벙! 낚았다!'),tip:'',prog:1,tap:false,ok:true};
        if(F.phase==='win')return{ic:'🐠',tx:(F.praise||'월척이다!! 최고!!'),tip:'',prog:1,tap:false,ok:true};
        if(F.phase==='away')return{ic:'🍃',tx:'아깝다, 도망갔어요! 다음에 또 와요',tip:'',prog:null,tap:false,ok:false};
        return null;
      };
    }
    function catchFish(big,t){
      const F=W.F,cnt=W.cnt;
      if(!big){F.praise='첨벙! 피라미를 낚았어요! +15';F.jump={t:0,kind:0,x0:FISH.x,z0:FISH.z,x1:FISH.x-.6,z1:FISH.z+1.4};W.hs[0].sc+=15;cnt.fish=(cnt.fish||0)+1;cnt.fi2=(cnt.fi2||0)+1;AU.splashSnd(e.snd,e.note,e.nz,false);doSpray(FISH.x,FISH.z,16,1.3);W.say[0]?.('첨벙!');W.shk=.25;try{navigator.vibrate?.(30)}catch{}}
      else{F.praise='월척이다!! 최고!! +40';F.jump={t:0,kind:1,x0:F.bx??FISH.x,z0:F.bz??FISH.z,x1:F.jx+1.4,z1:F.jz};W.hs[0].sc+=40;cnt.fish=(cnt.fish||0)+1;cnt.fi2=(cnt.fi2||0)+1;cnt.mi=(cnt.mi||0)+1;AU.splashSnd(e.snd,e.note,e.nz,true);AU.chimeSnd(e.note);doSpray(F.bx??FISH.x,F.bz??FISH.z,26,2.4);W.say[0]?.('월척이다!!');W.shk=.7;pop(PIER.x,PIER.y+2.2,PIER.z1+2,0xffd84a,12);try{navigator.vibrate?.([40,50,90])}catch{}}
    }
    function doSpray(x,z,n,pw){
      let k=0;for(const m of spray){if(m.visible)continue;if(k>=n)break;k++;m.visible=true;m.position.set(x+(R()-.5)*.6,.15,z+(R()-.5)*.6);m.userData={vx:(R()-.5)*2.2*pw,vy:(3.5+R()*3)*pw*.8,vz:(R()-.5)*2.2*pw,life:.9+R()*.4,t:0};}
    }
    function sprayUpdate(dt){
      for(const m of spray){if(!m.visible)continue;const u=m.userData;u.t+=dt;u.vy-=9.5*dt;m.position.x+=u.vx*dt;m.position.y+=u.vy*dt;m.position.z+=u.vz*dt;if(m.position.y<.06||u.t>u.life){m.visible=false;continue;}const s=.14*(1-u.t/u.life);m.scale.set(s,s,s);m.material.opacity=.9*(1-u.t/u.life);}
    }

    // ── 이벤트 감독
    function director(dt,t,h,zone,stt){
      const E=W.dir,nat=W.nat,cnt=W.cnt;
      // 지나가는 이웃 1~2명: 손 흔들며 "안녕하세요!" → 플레이어 손 흔들기/하이파이브 보너스 +10점 (일반 미션보다 먼저)
      const npcHit=()=>{if(E.cd.friend>t||t<=3)return null;for(const np of (W.npcs||[]))if(Math.hypot(np.position.x-h.position.x,np.position.z-h.position.z)<3.2){E.cd.friend=t+20;return{kind:'friend',npc:np,ic:'👋',tx:'지나가는 이웃이 "안녕하세요!" 손을 흔들어요',tip:'손을 높이 들거나 화면을 톡! 하이파이브 보너스 +10점',t:0,dur:6,prog:0,need:.5,ok:0,okT:0,bonus:10,praise:'짝! 안녕하세요! 하이파이브 +10점'};}return null;};
      const dogHit=()=>{const d=W.dog;if(!d||!d.visible||!W.dogS||W.dogS.ph==='gone'||E.cd.dog>t||t<=2)return null;if(Math.hypot(d.position.x-h.position.x,d.position.z-h.position.z)>=3.4)return null;E.cd.dog=t+30;return{kind:'dog',ic:'🐶',tx:'강아지가 멍멍! 손인사 해 주세요!',tip:'손을 살살 흔들거나 화면을 톡',t:0,dur:6,prog:0,need:.6,ok:0,okT:0,bonus:10,praise:'멍멍! 안녕~ 고마워!'};};
      // 소나기·기념사진·인사 이벤트가 아닌 낮은 우선순위 이벤트는 지나가는 이웃·강아지 인사에 자리를 내준다
      if(E.cur&&!['rain','photo','friend','dog'].includes(E.cur.kind)){const fv=npcHit();if(fv){E.cur=fv;E.lastStart=t;}else{const dv=dogHit();if(dv){E.cur=dv;E.lastStart=t;}}}
      if(!E.cur){
        // 0) 바로 곁을 지나는 이웃·강아지에게 반갑게 인사 먼저
        const fv=npcHit();if(fv){E.cur=fv;E.lastStart=t;return;}
        const dv=dogHit();if(dv){E.cur=dv;E.lastStart=t;return;}
        // 1) 소나기: 11초 넘게 조깅 안 했으면
        if(t>13&&t<78&&W.lastJog!=null&&t-W.lastJog>11&&t>(E.cd.rain||0)&&!stt.cur){
          E.cur={kind:'rain',ic:'☔',tx:'비가 와요! 5초만 달려요!!!',tip:'살살 조깅하면 비를 피할 수 있어요 (천천히 해도 괜찮아요)',t:0,dur:10,prog:0,need:3.5,ok:0,okT:0,bonus:25,praise:'비를 피했어요! 🌈',tapOk:false};
          E.lastStart=t;nat.setRain(1);e.snd('warn');return;
        }
        // 2) 구간 이벤트
        const ev=zoneEvent(t,h,zone,stt);
        if(ev){E.cur=ev;E.lastStart=t;return;}
        // 3) 시간표 힐링 미션
        if(t>=E.next&&t<87.5){
          const pool=MISS.filter(m=>m.id!==E.lastId);const m=pool[(R()*pool.length)|0];
          E.cur={kind:'mission',m,ic:m.ic,tx:m.tx,tip:m.tip,t:0,dur:m.need+5.0,prog:0,need:m.need,ok:0,okT:0,bonus:m.b,praise:m.ok};E.lastId=m.id;E.lastStart=t;
        }
        return;
      }
      const q=E.cur;q.t+=dt;
      const done=()=>{if(q.ok)return;q.ok=1;q.okT=0;if(q.bonus>0){h.sc+=q.bonus;cnt.mi=(cnt.mi||0)+1;pop(h.position.x,h.position.y+2.2,h.position.z,0xffe066,10);AU.chimeSnd(e.note);e.snd('good');}};
      const expire=()=>{q.dead=1;};
      if(q.kind==='rain'){
        if(stt.lv0===2)q.prog+=dt;
        if(q.prog>=q.need&&!q.ok){nat.setRain(0);nat.rainbow(4.6);q.ok=1;q.okT=0;h.sc+=q.bonus;cnt.mi=(cnt.mi||0)+1;cnt.rain=(cnt.rain||0)+1;pop(h.position.x,h.position.y+2.2,h.position.z,0xffe066,12);AU.chimeSnd(e.note);e.snd('win');E.cd.rain=t+24;W.say[0]?.('비를 피했다!');}
        else if(q.t>q.dur&&!q.ok){nat.setRain(0);q.ok=1;q.okT=0;q.bonus=0;q.praise='괜찮아요~ 다시 맑아졌어요 ☀️';E.cd.rain=t+24;}
      }
      else if(q.kind==='mission'){
        const m=q.m;
        if(m.kind==='idle'){if(stt.lv0===0)q.prog+=dt;else q.prog=Math.max(0,q.prog-dt*.5);}
        else if(m.kind==='jog'){if(stt.lv0===2)q.prog+=dt;}
        else if(m.kind==='walk'){if(stt.lv0>0)q.prog+=h.v*dt;}
        else if(m.kind==='up'){if(stt.up0)q.prog+=dt;}
        else if(m.kind==='hand'){if(stt.hand0)q.prog+=dt;}
        else if(m.kind==='bloom'){/* 꽃 피우기에서 완료 */}
        if(q.tap){q.prog=q.need;}
        if(q.prog>=q.need)done();
        else if(q.t>q.dur)expire();
      }
      else if(q.kind==='fruit'){
        const f2=q.f;const d=Math.hypot(h.position.x-f2.x,h.position.z-f2.z);
        if(d<4.2)q.prog+=dt*.4;
        if(stt.act0||q.tap)q.prog=1;
        if(q.prog>=1&&!q.ok){done();cnt.fr++;for(const m2 of drop)if(m2.l<=0){m2.l=1.6;m2.position.set(f2.x+(R()-.5)*1.6,2.6,f2.z+(R()-.5)*1.6);m2.v=0;m2.material=M(f2.peach?0xff8a6a:0xff3b30);break}e.snd('coin');}
        else if(q.t>q.dur||d>9)expire();
      }
      else if(q.kind==='flutter'){
        if(stt.act0||q.tap)q.prog=1;else if(stt.lv0>0)q.prog+=dt*.42;
        if(q.prog>=1&&!q.ok){done();cnt.bf++;const swatQ=q;for(const b of bf)if(!b.own){b.swarmT=t+4.2;b.swT={x:h.position.x,z:h.position.z};}e.snd('win');}
        else if(q.t>q.dur)expire();
      }
      else if(q.kind==='bridge'){
        // 다리를 다 건넜는지
        if(stt.lv0>0)q.prog+=dt*.3;else q.prog=Math.max(0,q.prog-dt*.2);
        if(q.prog>=1&&!q.ok){done();}
        if(-h.position.z>BRIDGE.s1+2)expire();
      }
      else if(q.kind==='rest'){
        if(stt.lv0===0||q.tap)q.prog+=dt;else q.prog=Math.max(0,q.prog-dt*.5);
        if(q.prog>=1.15&&!q.ok){done();}
        else if(q.t>q.dur)expire();
      }
      else if(q.kind==='photo'){
        if(q.t>1.15&&!q.shot){q.shot=1;W.snapNow=1;W.snapLabel=q.label||'산책 기념사진';e.snd('shot');}
        if(q.t>1.6){done();}
      }
      else if(q.kind==='dog'||q.kind==='duck'||q.kind==='friend'){
        q.prog+=dt*.42;
        if(stt.act0||q.tap)q.prog=1;
        if(q.prog>=1&&!q.ok){done();if(q.kind==='dog'){W.dogHop=.5;AU.chimeSnd(e.note);}if(q.kind==='duck')AU.quackSnd(e.note);if(q.kind==='friend'){const fr=q.npc||W.friend;pop(fr.position.x,fr.position.y+2.2,fr.position.z,0xff7aa8,8);}}
        else if(q.t>q.dur)expire();
      }
      // 성공/만료 처리
      if(q.ok){q.okT+=dt;if(q.okT>1.9){E.cur=null;E.next=Math.max(t+1.0,E.lastStart+5.8+R()*1.6);}}
      else if(q.dead){E.cur=null;E.next=Math.max(t+1.0,E.lastStart+5.8+R()*1.4);}
      else if(q.t>q.dur&&q.kind!=='rain'){E.cur=null;E.next=Math.max(t+1.0,E.lastStart+5.8+R()*1.4);}
    }
    function zoneEvent(t,h,zone,stt){
      const E=W.dir,cd=E.cd,cnt=W.cnt,p=h.position;
      const ok=k=>!(cd[k]>t);
      // 🌈 하늘전망대 도착 기념사진(골인!) — 계단을 다 오르고 데크에 섰을 때 꼭 한 번
      if(zone==='sky'&&-p.z>393&&ok('photo')){cd.photo=t+40;E.didPhoto=1;return{kind:'photo',ic:'📸',tx:'하늘전망대 도착! 기념사진 찰칵!',tip:'탁 트인 하늘·구름·무지개 앞에서',t:0,dur:8,prog:0,need:1,ok:0,okT:0,bonus:20,praise:'찰칵! 하늘전망대 기념사진',tapOk:false,label:'하늘전망대에서 찰칵'};}
      // 90초가 다 되어 갈 때 — 아직 전망대에 못 닿았어도 오늘의 기념사진
      if(t>87.5&&ok('photo')&&(!E.didPhoto)){cd.photo=t+40;E.didPhoto=1;return{kind:'photo',ic:'📸',tx:'오늘의 산책 기념사진! 찰칵!',tip:'',t:0,dur:6,prog:0,need:1,ok:0,okT:0,bonus:10,praise:'찰칵! 오늘 산책 멋졌어요',tapOk:false,label:'산책 기념사진'};}
      // 낚시는 fishStart가 따로
      // 숲길·들꽃길: 과일나무
      if((zone==='forest'||zone==='flower')&&ok('fruit')){const f=W.nat.fruits.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<5.4);if(f){cd.fruit=t+26;return{kind:'fruit',f,ic:f.peach?'🍑':'🍎',tx:(f.peach?'복숭아':'사과')+'가 주렁주렁! 손 뻗어 톡 따요!',tip:'나무 앞으로 가거나 손을 뻗어요',t:0,dur:7,prog:0,need:1,ok:0,okT:0,bonus:10,praise:f.peach?'톡! 달콤한 복숭아!':'톡! 달콤한 사과!'};}}
      // 들꽃 언덕길: 나비 떼
      if(zone==='flower'&&-p.z>86&&ok('flutter')){cd.flutter=t+28;return{kind:'flutter',ic:'🦋',tx:'나비 떼가 왔다! 손 살랑 흔들어 불러 보세요!',tip:'손을 흔들거나 화면을 톡',t:0,dur:7,prog:0,need:1,ok:0,okT:0,bonus:10,praise:'나비들이 모여들어요!'};}
      // 폭포 나무다리
      if(zone==='bridge'&&-p.z>BRIDGE.s0&&-p.z<BRIDGE.s1&&h.nearD<2.4&&ok('bridge')){cd.bridge=t+14;return{kind:'bridge',ic:'🌉',tx:'폭포 나무다리 쿵쿵! 걸어서 건너요',tip:'걸음마다 다리가 울려요',t:0,dur:8,prog:0,need:1,ok:0,okT:0,bonus:8,praise:'쿵쿵! 시원한 폭포다!'};}
      // 💧 들꽃 언덕 쉼터: 물 한 모금 쉬어가기
      if(zone==='flower'&&Math.hypot(p.x-REST.bench[0],p.z-REST.bench[1])<5&&ok('rest')){cd.rest=t+26;return{kind:'rest',ic:'💧',tx:'물 한 모금 쉬어가기! 잠깐 멈춰 숨 고르며 꿀꺽!',tip:'가만히 서 있거나 화면을 톡',t:0,dur:8,prog:0,need:1.15,ok:0,okT:0,bonus:8,praise:'꿀꺽! 시원해요'};}
      // 강아지(동네 산책길)
      if(W.dog&&W.dog.visible&&W.dogS&&W.dogS.ph!=='gone'&&Math.hypot(W.dog.position.x-p.x,W.dog.position.z-p.z)<3.4&&ok('dog')&&t>2){cd.dog=t+30;return{kind:'dog',ic:'🐶',tx:'강아지가 멍멍! 손인사 해 주세요!',tip:'손을 살랑 흔들거나 화면을 톡',t:0,dur:6,prog:0,need:.6,ok:0,okT:0,bonus:10,praise:'멍멍! 안녕~ 고마워!'};}
      // 오리 (광장 연못·호수)
      if(ok('duck')&&t>8&&(Math.hypot(p.x-POND[0],p.z-POND[1])<11||(zone==='lake'&&Math.hypot(p.x-LAKE.x,p.z-LAKE.z)<LAKE.r+6))){cd.duck=t+30;return{kind:'duck',ic:'🦆',tx:'오리들이 안녕~! 손인사 해 볼까요?',tip:'손을 살랑 흔들거나 화면을 톡',t:0,dur:6,prog:0,need:.6,ok:0,okT:0,bonus:10,praise:'꽥꽥! 안녕~'};}
      return null;
    }
    W.fishStart=fishStart;
  }
  // ── 화면 하나하나(카메라·조작)
  const h=W.hs[i],S={score:0,cam:[0,3,8,0,1.4,0],done:false,far:1};W.say[i]=e.say;let cx=null,cy=0,cz=0;
  S.view=(cam,a)=>{W.hs.forEach((q,j)=>q.visible=!(W.fp()&&j===i));const f=h.hd,gy=h.position.y,tm=W.tt||0;
    if(W.F&&W.F.on&&i===0){// 낚시 구도: 어깨 너머로 낚싯대와 물 위 찌가 보이게
      const rx=Math.cos(f)*1.9,rz=-Math.sin(f)*1.9,tx=h.position.x-Math.sin(f)*4.4+rx,tz=h.position.z-Math.cos(f)*4.4+rz;
      if(cx==null){cx=tx;cz=tz}cx+=(tx-cx)*.14;cz+=(tz-cz)*.14;cy+=((gy+3.5)-cy)*.12;
      cam.position.set(cx+(W.shk>0?(R()-.5)*W.shk:0),cy+(W.shk>0?(R()-.5)*W.shk*.5:0),cz);
      cam.lookAt(h.position.x+Math.sin(f)*3.4,gy+.9,h.position.z+Math.cos(f)*3.4);S.hb=.5;return;}
    if(W.fp()){cx=null;const bob=Math.sin(h.ph)*(h.lv===2?.075:h.lv===1?.035:0)+Math.sin(tm*1.4)*.012;cam.position.set(h.position.x,gy+1.7+bob,h.position.z);const u=f+cl((W.cs[i]?.lean||0)*.25,-.5,.5);S.u=S.u==null?u:S.u+wrap(u-S.u)*.2;cam.lookAt(h.position.x+Math.sin(S.u)*5,gy+1.6+bob,h.position.z+Math.cos(S.u)*5);}
    else{const dist=5.0+Math.min(1.9,h.v*.26),tx=h.position.x-Math.sin(f)*dist,tz=h.position.z-Math.cos(f)*dist;if(cx==null){cx=tx;cz=tz}cx+=(tx-cx)*.12;cz+=(tz-cz)*.12;
      let hid=0;const see=(ax,az,r)=>{const vx=cx-h.position.x,vz=cz-h.position.z,u=cl(((ax-h.position.x)*vx+(az-h.position.z)*vz)/(vx*vx+vz*vz||1),0,1.25);if(Math.hypot(h.position.x+vx*u-ax,h.position.z+vz*u-az)<r)hid=1};
      for(const s of SHOPS)see(s.x,s.z,2.9);for(const d of W.dc)if(DECO[d.it.k].r>1.2)see(d.position.x,d.position.z,DECO[d.it.k].r+.2);
      const gcam=Math.max(hgt(cx,cz),gy*.55)+0;const ty=(hid?8.6:3.3+Math.min(.6,h.v*.1))+gy*.35+gcam*.65;cy+=(ty-cy)*.1;if(cy<gy+.6)cy=gy+.6;
      cam.position.set(cx,cy+(W.shk>0?(R()-.5)*W.shk*.5:0),cz);cam.lookAt(h.position.x+Math.sin(f)*2.2,gy+1.45,h.position.z+Math.cos(f)*2.2);}
    if(W.shk>0){cam.position.x+=(R()-.5)*W.shk;cam.position.z+=(R()-.5)*W.shk;}
    S.hb=.54+Math.min(.1,h.v*.016);
  };
  S.net=()=>({x:+h.position.x.toFixed(2),z:+h.position.z.toFixed(2),f:+wrap(h.hd).toFixed(2),v:+h.v.toFixed(1)});
  S.follow=(id,nm)=>{W.call={id,t:9};const s=SHOPS.find(s=>s.id===id);if(s)e.say(nm+' → '+s.n+'! 만세하면 따라가요')};
  S.selfie=(cam,a)=>{W.hs.forEach(q=>q.visible=true);const f=h.hd;const gy=h.position.y;try{W.nat?.bill&&W.nat.bill(h.position.x,h.position.z,f,-1,a)}catch{}cam.position.set(h.position.x+Math.sin(f)*4.4,gy+2.35,h.position.z+Math.cos(f)*4.4);cam.lookAt(h.position.x,gy+1.45,h.position.z)};
  S.hide=()=>true;
  S.tick=(dt,t,c)=>{W.cs[i]=c;W.live=c.live;if(i===e.n-1)W.tick(dt,t);S.score=h.sc;if(W.snapNow&&i===0){W.snapNow=0;S.snap=W.snapLabel||'산책 기념사진'}
    S.dbg=()=>({bg:W.bg,bgn:W.nat?.dbg?W.nat.dbg():null,x:+h.position.x.toFixed(2),z:+h.position.z.toFixed(2),y:+h.position.y.toFixed(2),hd:+h.hd.toFixed(2),v:+h.v.toFixed(2),lv:h.lv,zn:W.zone||'',s:Math.floor(h.nearS||0),ev:W.dir?.cur?(W.dir.cur.kind+':'+(W.dir.cur.m?.id||'')):'',fph:W.F?.on?W.F.phase:'',gauge:+((W.F?.gauge||0).toFixed(2)),dog:W.dogS?.ph||'',dogOn:W.dog?.visible?1:0,dogs:W.dog?1:0,npcs:(W.npcs||[]).map(f=>({d:+Math.hypot(f.position.x-h.position.x,f.position.z-h.position.z).toFixed(1),bub:!!f.bub.visible})),tail:(W.hs||[]).map(q=>q.tail?.length||0),...W.cnt})};
  // 일찍 나가도 기록은 남김
  const persist=()=>{if(W.paid||!W.hs)return;W.paid=1;const sc=Math.max(0,Math.floor(W.hs.reduce((a,q)=>a+q.sc,0)));if(sc>0){const d=loadTown();d.coins+=sc;saveTown(d);}try{const k='fam_town'+(e.lv??0)+(e.n??1),old=JSON.parse(localStorage.getItem('gs_'+k)||'0')||0;if(sc>old)localStorage.setItem('gs_'+k,JSON.stringify(sc));}catch{}};
  S.end=()=>{if(i===0){persist();W.live=0;removeUI();if(W.nat)W.nat.setRain(0);}const c=W.cnt,g=W.hs.reduce((a,q)=>a+q.sc,0);return{title:'즐거운 산책이었어요',rows:[['피운 꽃',c.fl+'송이'],['친구 된 나비와 동물',(c.bf+c.an)+'마리'],['낚시한 물고기',(c.fi2||0)+'마리'],['미션·활동 성공',(c.mi||0)+'번'],['마을 꾸밀 별','+'+g+'개']]}};
  S.stop=()=>{if(i===0){if(W.live)persist();W.live=0;if(W.F&&W.F.on)W.F.on=0;if(W.nat)W.nat.setRain(0);removeUI();}};
  return S;
 }}];
