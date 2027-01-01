// 낱말 젤리(먼저 만져 보고 나중에 고르기), 글자 슬라임(글자를 건져서 낱말 완성)
import * as T from './lib/three.js';
import {buzz} from './snd.js';
import {build} from './soft.js';
import {bag} from './words.js';
const $=i=>document.getElementById(i),R=Math.random;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function word(t,w=t.length<3?2.9:2.25){const c=document.createElement('canvas');c.width=640;c.height=256;const x=c.getContext('2d');let s=170;const F=()=>x.font=s+'px Jua,sans-serif';F();while(x.measureText(t).width>600&&s>40){s-=6;F()}x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=s*.2;x.strokeStyle='#4a2142';x.strokeText(t,320,136);x.fillStyle='#fff';x.fillText(t,320,136);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;const g=new T.Mesh(new T.PlaneGeometry(w,w*.4),new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false}));g.userData.flat=1;return g}
// 순서: 만져 보기 둘을 먼저 하고, 두 개 전에 만져 본 것을 고름. 틀리면 다시 만져 본 뒤 조금 있다 또 나옴
export class Flow{
  constructor(id,l){this.id=id;this.l=l;this.L=[];this.q=[];this.pend=[];this.fill()}
  take(){if(!this.L.length)this.L=bag(this.id,this.l);return this.L.pop()}
  fill(){while(this.q.length<3){const a=this.take();this.q.push({t:'see',x:a});this.pend.push(a);if(this.pend.length>1)this.q.push({t:'ask',x:this.pend.shift()})}}
  next(){this.fill();return this.q.shift()}
  miss(x){this.q.unshift({t:'see',x});this.q.splice(Math.min(this.q.length,4),0,{t:'ask',x})}}
export function card(x,t,o={}){const c=$('cd');c.replaceChildren();const p=el('i','',x.pic),d=el('div');d.append(el('b','',t==='see'?x.full:x.q));const s=x.h||o.sub;if(s)d.append(el('span','',s));c.append(p,d);c.hidden=false;return d}
export class WordJ extends T.Group{
  constructor(o,l,api){super();this.o=o;this.api=api;this.f=new Flow(o.id,l);this.J=[];this.pt=new Map();this.go()}
  make(t,c){const k=new T.Color(c),hi=k.clone().lerp(new T.Color(0xffffff),.45),j=build({shape:'mochi',col:(x,y)=>k.clone().lerp(hi,Math.max(0,Math.min(1,(y+1)/2))),feel:'jel',jel:1,op:.2,bk:.95,ins:[[word(t),[0,0,.62]]]});j.w=t;j.k0=1;this.add(j);this.J.push(j);return j}
  clear(){for(const j of this.J){this.remove(j);j.traverse(x=>x.material?.map?.dispose());j.free()}this.J=[];this.pt.clear()}
  go(){this.clear();this.cur=this.f.next();const{t,x}=this.cur;this.hit=0;this.dn=0;if(t==='see'){this.make(x.a,this.o.c);card(x,'see',{sub:'조물조물 세 번 만져 보세요'})}else{const s=R()<.5;const a=this.make(s?x.a:x.w,0xff7a9c),b=this.make(s?x.w:x.a,0x4aa8ff);a.ok=s;b.ok=!s;card(x,'ask',{sub:'맞는 젤리를 꾹 눌러 보세요'})}this.place();this.J.forEach(j=>{j.pop=1;j.J.y[1]=-6});this.api.lay()}
  place(wide=this.wide){this.wide=wide;const n=this.J.length;this.J.forEach((j,i)=>{j.k0=n>1?.84:1.18;const q=i*2-1;j.position.set(n>1&&wide?q*1.35:0,n>1&&!wide?-q*1.02:0,0);j.home=j.position.clone()})}
  down(id,ray,view){if(this.dn)return;let b=null;for(const j of this.J){const h=ray.intersectObject(j.m,false)[0];if(h&&(!b||h.distance<b.h.distance))b={j,h}}if(!b)return;const{j,h}=b,q=j.quaternion.clone().invert(),p=j.worldToLocal(h.point.clone()),d=view.clone().applyQuaternion(q).multiplyScalar(.55).addScaledVector(h.face.normal,-.5).normalize();j.press(id,p,d);j.jolt(0,-2.2,-2);this.pt.set(id,{j,m:0});buzz(10);return true}
  move(id,v){const p=this.pt.get(id);if(!p)return;p.m+=v.length();p.j.drag(id,v.applyQuaternion(p.j.quaternion.clone().invert()).multiplyScalar(1/p.j.scale.x))}
  rel(id){const p=this.pt.get(id);if(!p)return;this.pt.delete(id);p.j.lift(id);if(this.dn)return;const{t,x}=this.cur;if(t==='see'){if(++this.hit>=3){this.dn=.75;this.nx=1}return}
    if(p.j.ok){this.dn=1.35;this.nx=1;p.j.win=1;p.j.J.y[1]=6;p.j.J.w[1]=9;this.api.win(x,this.o.id);this.J.forEach(j=>{if(!j.ok)j.bye=1})}
    else{this.dn=1.9;p.j.no=.8;this.J.forEach(j=>{if(j.ok)j.win=1;else j.bye=.5});this.f.miss(x);this.api.miss(x,this.o.id);card({...x,full:x.a,h:''},'see',{sub:'이렇게 써요. 다시 만져 봐요'.replace('써요',x.word?'써요':'돼요')})}}
  tick(dt,t){if(this.dn>0&&(this.dn-=dt)<=0){this.dn=0;this.go();return}for(const j of this.J){j.tick(dt,t);let s=j.k0;if(j.pop>0){j.pop=Math.max(0,j.pop-dt*2.4);s*=Math.max(.05,1-j.pop**2*Math.cos(j.pop*9)*.9)}if(j.win)j.g1=(j.g1||0)+(.16-(j.g1||0))*Math.min(1,dt*8);if(j.bye){j.g1=(j.g1||0)+(-.45*j.bye-(j.g1||0))*Math.min(1,dt*6)}j.scale.setScalar(s*(1+(j.g1||0)));j.position.copy(j.home);j.position.y+=Math.sin(t*1.6+j.home.y)*.03;if(j.no>0){j.no-=dt;j.position.x+=Math.sin(j.no*34)*.12}j.rotation.y=Math.sin(t*.8+j.home.x)*.05}}
  free(){this.clear();$('cd').hidden=true}}
// ── 글자 슬라임
export class Spell{
  constructor(o,l,api){this.o=o;this.api=api;this.f=new Flow(o.id,l);this.box=$('lt');this.box.hidden=false;this.L=[];this.g=new Map();this.dn=0;this.go()}
  go(){this.cur=this.f.next();const{t,x}=this.cur,ch=[...x.a];this.i=0;this.bad=0;const d=card({...x,h:''},'ask'),s=el('p','sl');this.sl=ch.map(c=>{const e=el('u','',t==='see'?c:'');if(t==='see')e.className='gh';s.append(e);return e});d.append(s);
    const pool=[...ch],ex=this.o.id==='eng'?'aeioustnrlc':'가나다라마바사',w=[...x.w].filter(c=>!ch.includes(c));if(t!=='see'){pool.push(...w.slice(0,2));while(pool.length<ch.length+2){const c=ex[R()*ex.length|0];if(!pool.includes(c))pool.push(c)}}pool.sort(()=>R()-.5);this.box.replaceChildren();this.L=pool.map(c=>{const e=el('b','',c);this.box.append(e);return{c,e,x:0,y:0,vx:0,vy:0,r:R()*6,a:0}});this.sub(t==='see'?'글자를 건져서 똑같이 놓아 보세요':'글자를 건져서 낱말을 완성해 보세요');this.api.lay();this.spread()}
  sub(t){let e=$('cd').querySelector('span');if(!e){e=el('span');$('cd').lastChild.append(e)}e.textContent=t}
  spread(){const s=this.s=this.api.stage(),w=s.x1-s.x0,h=s.y1-s.y0,n=this.L.length,c=Math.min(n,Math.max(2,Math.floor(w/88))),r=Math.ceil(n/c);this.L.forEach((q,i)=>{if(q.done)return;q.hx=s.x0+w*((i%c)+.5)/c+(R()-.5)*w/c*.3;q.hy=s.y0+20+(h-40)*((i/c|0)+.5)/r+(R()-.5)*h/r*.25;if(!q.x){q.x=q.hx;q.y=q.hy}})}
  down(id,x,y){if(this.dn)return;let b=null,bd=46;for(const q of this.L){if(q.done||q.fly)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;b=q}}if(b){this.g.set(id,{q:b,x,y,m:0});b.hold=1}return!!b}
  move(id,x,y,dx,dy){const g=this.g.get(id);if(g){g.m+=Math.abs(dx)+Math.abs(dy);g.q.x=x;g.q.y=y-14;return}for(const q of this.L)if(!q.done&&!q.hold){const d=Math.hypot(q.x-x,q.y-y),w=Math.exp(-d*d/4200);q.hx+=dx*w;q.hy+=dy*w;q.x+=dx*w;q.y+=dy*w}}
  up(id){const g=this.g.get(id);if(!g)return;this.g.delete(id);const q=g.q;q.hold=0;if(g.m<12||q.y<this.s.y0+26){if(q.c===[...this.cur.x.a][this.i])this.put(q);else{q.no=.6;this.bad++;buzz([20,40,20]);if(this.bad>1){this.sl[this.i].textContent=[...this.cur.x.a][this.i];this.sl[this.i].className='gh'}}}const s=this.s;q.hx=Math.max(s.x0+34,Math.min(s.x1-34,q.x));q.hy=Math.max(s.y0+50,Math.min(s.y1-30,q.y))}
  put(q){q.done=1;const e=this.sl[this.i++];e.textContent=q.c;e.className='ok';q.e.className='go';buzz(14);if(this.i>=this.sl.length){const{t,x}=this.cur;this.dn=1.3;if(t!=='see'){if(this.bad>1){this.f.miss(x);this.api.miss(x,this.o.id)}else this.api.win(x,this.o.id)}}}
  tick(dt,t){if(this.dn>0&&(this.dn-=dt)<=0){this.dn=0;return this.go()}const s=this.s;for(const q of this.L){if(q.done)continue;if(!q.hold){q.x+=(Math.max(s.x0+34,Math.min(s.x1-34,q.hx))+Math.sin(t*.9+q.r)*7-q.x)*Math.min(1,dt*6);q.y+=(Math.max(s.y0+50,Math.min(s.y1-30,q.hy))+Math.cos(t*1.1+q.r)*6-q.y)*Math.min(1,dt*6)}let o=0;if(q.no>0){q.no-=dt;o=Math.sin(q.no*40)*9}q.e.style.transform=`translate(${q.x+o}px,${q.y}px) translate(-50%,-50%) rotate(${Math.sin(t+q.r)*6}deg) scale(${q.hold?1.2:1})`}}
  free(){this.box.hidden=true;this.box.replaceChildren();$('cd').hidden=true}}
