// 멀리 있는 친구와 연결. 만남 서버는 처음에 서로를 찾아 주기만 하고, 얼굴과 움직임은 휴대폰끼리 암호화된 길로 바로 오감
import {T,LOOK,FACE,SKIN,SKIN0} from './world.js';
const num=(v,a,b)=>{v=+v;return v>=a?v>b?b:v:a},txt=(s,n)=>String(s??'').replace(/[<>&"'`\\\u0000-\u001f]/g,'').slice(0,n);
// ── 연결 통로
const SRV=()=>window.__SRV||'wss://0.peerjs.com/peerjs?key=peerjs',ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}],sdpSemantics:'unified-plan'};
const PRE='geosil-',RT={ws:null,id:'',C:new Map(),q:[],hb:0,want:false,re:0};
const wsSend=o=>{const m=JSON.stringify(o);if(RT.ws?.readyState===1)RT.ws.send(m);else RT.q.push(m)};
function sock(){if(RT.ws&&RT.ws.readyState<2)return;let w;try{w=new WebSocket(SRV()+'&id='+PRE+RT.id+'&token='+Math.random().toString(36).slice(2)+'&version=1.5.5')}catch{return lanEv('srv','','off')}RT.ws=w;
  w.onmessage=e=>{let o;try{o=JSON.parse(e.data)}catch{return}if(o.type==='OPEN'){RT.re=0;lanEv('srv','','on');for(const m of RT.q)w.send(m);RT.q=[];clearInterval(RT.hb);RT.hb=setInterval(()=>w.readyState===1&&w.send('{"type":"HEARTBEAT"}'),5000)}else if(o.type==='ID-TAKEN'){RT.want=false;lanEv('srv','','taken')}else if(o.type==='EXPIRE'||o.type==='LEAVE'){const c=(o.src||'').replace(PRE,'');const x=RT.C.get(c);if(x&&!x.up){RT.C.delete(c);x.pc.close();lanEv('fail',c,'none')}}else sig(o)};
  w.onclose=()=>{clearInterval(RT.hb);if(RT.ws!==w)return;RT.ws=null;if(RT.want){lanEv('srv','','off');setTimeout(()=>RT.want&&sock(),Math.min(15000,1500*2**RT.re++))}};w.onerror=()=>{}}
function link(c,first){const pc=new RTCPeerConnection(window.__ICE||ICE),x={pc,c,up:false,cand:[],first};RT.C.set(c,x);pc.onicecandidate=e=>e.candidate&&wsSend({type:'CANDIDATE',dst:PRE+c,payload:{c:e.candidate.toJSON()}});
  const drop=()=>{if(RT.C.get(c)!==x)return;RT.C.delete(c);clearTimeout(x.to);try{pc.close()}catch{}lanEv(x.up?'close':'fail',c,'net')};x.drop=drop;pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')drop();if(pc.connectionState==='disconnected')setTimeout(()=>pc.connectionState==='disconnected'&&drop(),7000)};
  const dc=d=>{x.dc=d;d.onopen=()=>{x.up=true;clearTimeout(x.to);lanEv('open',c,'')};d.onmessage=e=>typeof e.data==='string'&&e.data.length<40000&&lanEv('msg',c,e.data);d.onclose=drop};if(first)dc(pc.createDataChannel('g'));else pc.ondatachannel=e=>dc(e.channel);x.to=setTimeout(()=>x.up||drop(),25000);return x}
async function sig(o){const c=(o.src||'').replace(PRE,''),p=o.payload;if(!o.src?.startsWith(PRE)||!p||!/^[a-z0-9]{8}$/.test(c))return;let x=RT.C.get(c);try{
  if(o.type==='OFFER'){if(!NET.host||RT.C.size>=6)return;if(x){RT.C.delete(c);x.pc.close()}x=link(c,false);await x.pc.setRemoteDescription(p.d);for(const q of x.cand)await x.pc.addIceCandidate(q);x.cand=[];await x.pc.setLocalDescription(await x.pc.createAnswer());wsSend({type:'ANSWER',dst:PRE+c,payload:{d:x.pc.localDescription}})}
  else if(o.type==='ANSWER'&&x){await x.pc.setRemoteDescription(p.d);for(const q of x.cand)await x.pc.addIceCandidate(q);x.cand=[]}
  else if(o.type==='CANDIDATE'&&x){if(x.pc.remoteDescription)await x.pc.addIceCandidate(p.c);else x.cand.push(p.c)}}catch(e){console.warn('연결',e?.message)}}
const LAN={start(id){RT.id=id;RT.want=true;sock()},async join(c){const x=link(c,true);await x.pc.setLocalDescription(await x.pc.createOffer());wsSend({type:'OFFER',dst:PRE+c,payload:{d:x.pc.localDescription}})},
  send(to,m,not){for(const x of to==='*'?RT.C.values():[RT.C.get(to)])if(x?.up&&x.c!==not&&x.dc.readyState==='open'&&(x.dc.bufferedAmount<60000||m.length<400))x.dc.send(m)},kick(c){RT.C.get(c)?.drop()},cut(){for(const x of[...RT.C.values()]){RT.C.delete(x.c);clearTimeout(x.to);try{x.pc.close()}catch{}}},stop(){RT.want=false;this.cut();const w=RT.ws;RT.ws=null;RT.q=[];clearInterval(RT.hb);try{w?.close()}catch{}}};
const lanEv=(...a)=>window.lanEv(...a);
const B=()=>LAN,KEYS=['main','sub','hair','hc','hat','top','back'];
export const NET={on:false,host:false,id:'',name:'',code:'',peers:new Map(),friends:[],ask:[],ev:()=>{},me:()=>[],srv:'',ok:()=>!!window.RTCPeerConnection};
const parse=s=>{try{const o=JSON.parse(s);return o&&typeof o==='object'?o:null}catch{return null}};
const look=a=>(Array.isArray(a)?a:[]).slice(0,2).map(x=>{const L={nick:txt(x?.n,6)||'친구'};for(const k of KEYS)L[k]=num(x?.l?.[k],0,0xffffff)|0;L.hair%=8;L.hat%=13;L.top%=11;L.back%=10;return L});
const slot=()=>{const u=new Set();for(const p of NET.peers.values())for(const a of p.av)u.add(a.k);for(let k=LOOK.length;k<LOOK.length+6;k++)if(!u.has(k))return k;return-1};
function addPeer(id,o){let p=NET.peers.get(id);if(!p){if(NET.peers.size>=3)return null;p={id,av:[],n:txt(o.n,8)||'친구',s:{},t:performance.now(),act:0};NET.peers.set(id,p)}
  const L=look(o.a);while(p.av.length>L.length)p.av.pop();L.forEach((l,i)=>{let a=p.av[i];if(!a){const k=slot();if(k<0)return;a=p.av[i]={k,st:null};SKIN[k]??=new T.MeshStandardMaterial({color:SKIN0,roughness:.62});FACE[k]=null;p.av[i]=a}LOOK[a.k]=l});p.av=p.av.filter(Boolean);return p}
const out=(o,to='*',not='')=>{try{B()?.send(to,JSON.stringify(o),not)}catch{}};
export const send=o=>{if(NET.on)out({...o,from:NET.id})};
// 얼굴처럼 정한 사람에게만 가야 하는 것. 방장 앱이 옛 버전이면 모두에게 퍼지므로 보내지 않음
export const sendTo=(ids,o)=>{if(!NET.on)return;ids=ids.filter(id=>NET.peers.has(id));if(!ids.length)return;if(NET.host)for(const id of ids)out({...o,from:NET.id},NET.peers.get(id).c||id);else{const h=NET.peers.get(NET.hid);if(h&&h.v>=2&&(o.t==='nf'||ids.includes(NET.hid)))out({...o,from:NET.id,to:ids})}};
const hello=t=>({t,v:2,id:NET.id,n:NET.name,a:NET.me()});
function friend(id,n){if(!/^[a-z0-9]{8}$/.test(id))return;const f=NET.friends.find(f=>f.id===id);if(f)f.n=n;else NET.friends.push({id,n});if(NET.friends.length>30)NET.friends.shift();NET.ev('friends')}
export function answer(q,yes){NET.ask=NET.ask.filter(x=>x!==q);if(!yes){out({t:'no'},q.c);setTimeout(()=>B()?.kick(q.c),300)}else accept(q.c,q.o);NET.ev('room')}
function accept(c,o){const id=c,p=addPeer(id,o);if(!p){out({t:'full'},c);setTimeout(()=>B()?.kick(c),300);return}p.c=c;friend(id,p.n);out({...hello('ok'),peers:[...NET.peers.values()].filter(q=>q!==p).map(q=>({id:q.id,n:q.n,a:q.av.map(a=>({n:LOOK[a.k].nick,l:LOOK[a.k]}))}))},c);out({...o,t:'in',from:id},'*',c);NET.ev('join',p)}
function got(o,id){const p=NET.peers.get(id);if(!p)return;p.t=performance.now();
  if(o.t==='s'){p.s={g:txt(o.g,10),sc:num(o.sc,0,999999)|0,act:num(o.act,0,1e7)|0};(Array.isArray(o.a)?o.a:[]).slice(0,2).forEach((s,i)=>{const a=p.av[i];if(a)a.st={x:num(s.x,-60,60),z:num(s.z,-60,60),f:num(s.f,-20,20),v:num(s.v,0,9),h:Array.from({length:4},(_,k)=>num(s.h?.[k],-3,3)),d:!!s.d}})}
  else if(o.t==='f'){const a=p.av[num(o.i,0,1)|0];if(a&&typeof o.j==='string'&&o.j.length<24000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.j)&&!a.ld){a.ld=1;const im=new Image();im.onload=()=>{a.ld=0;if(!a.c){a.c=document.createElement('canvas');a.c.width=a.c.height=128;a.x=a.c.getContext('2d');a.tx=new T.CanvasTexture(a.c);a.tx.colorSpace=T.SRGBColorSpace}const x=a.x;x.globalCompositeOperation='source-over';x.drawImage(im,0,0,128,128);a.raw=im;const g=x.createRadialGradient(64,64,46,64,64,63);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,128,128);a.tx.needsUpdate=true;if(FACE[a.k]!==a.tx){FACE[a.k]=a.tx;if(typeof o.c==='number')SKIN[a.k].color.setHex(num(o.c,0,0xffffff)|0);NET.ev('face',a.k)}};im.onerror=()=>a.ld=0;im.src=o.j}}
  else if(o.t==='nf'){for(const a of p.av){FACE[a.k]=null;a.raw=null}}
  else if(o.t==='look'){addPeer(id,{...o,n:p.n});NET.ev('look',p)}
  else if(o.t==='go'||o.t==='at')NET.ev(o.t,p,txt(o.id,10));
  else if(o.t==='bye'){if(NET.host){B().kick(p.c)}else back('lost')}
  else if(o.t==='wave')NET.ev('wave',p)}
function gone(id){const p=NET.peers.get(id);if(!p)return;NET.peers.delete(id);for(const a of p.av)FACE[a.k]=null;NET.ev('leave',p)}
// 자바에서 부르는 곳
window.lanEv=(type,c,data)=>{
  if(type==='srv'){NET.srv=data;return NET.ev('srv',null,data)}
  if(type==='fail'){if(NET.wait===c){NET.wait=0;NET.host=true;NET.ev('fail',null,data)}return}
  if(type==='open'){if(!NET.host)out(hello('hi'));return}
  if(type==='close'){if(NET.host){NET.ask=NET.ask.filter(q=>q.c!==c);for(const p of NET.peers.values())if(p.c===c){out({t:'out',id:p.id});gone(p.id)}NET.ev('room')}else back('lost');return}
  const o=parse(data);if(!o)return;
  if(NET.host){if(o.t==='hi'){const id=c;if(id===NET.id)return;o.id=id;   // 서버가 알려 준 진짜 코드만 믿음
      for(const p of[...NET.peers.values()])if(p.id===id)gone(id);if(NET.friends.some(f=>f.id===id))accept(c,o);else if(NET.ask.length<5){NET.ask.push({c,o,n:txt(o.n,8)||'친구'});NET.ev('ask')}return}
    const p=[...NET.peers.values()].find(p=>p.c===c);if(!p)return;o.from=p.id;if(Array.isArray(o.to)){const to=o.to.slice(0,3);delete o.to;for(const id of to){if(id===NET.id)got(o,p.id);else{const q=NET.peers.get(id);if(q)out(o,q.c)}}return}out(o,'*',c);got(o,p.id)}
  else{if(o.t==='ok'){NET.on=true;NET.wait=0;const p=addPeer(txt(o.id,20),o);if(p){p.v=num(o.v,0,99);NET.hid=p.id;friend(p.id,p.n)}(Array.isArray(o.peers)?o.peers:[]).slice(0,3).forEach(q=>addPeer(txt(q.id,20),q));return NET.ev('join',p)}
    if(o.t==='no'||o.t==='full'){back(o.t);return}
    if(o.t==='in'){const p=addPeer(txt(o.id||o.from,20),o);if(p)NET.ev('join',p);return}if(o.t==='out')return gone(txt(o.id,20));got(o,txt(o.from,20))}};
// 온라인 켜기: 내 코드로 친구를 기다림. 친구 코드를 넣으면 그 친구 방으로 감
export function online(){NET.live=true;NET.host=NET.on=true;B().start(NET.id)}
export function join(c){c=txt(c,8).toLowerCase();if(!/^[a-z0-9]{8}$/.test(c)||c===NET.id)return false;clear();B().cut();NET.host=false;NET.on=false;NET.wait=c;NET.live=true;B().start(NET.id);B().join(c);return true}
function clear(){for(const id of[...NET.peers.keys()])gone(id);NET.ask=[]}
function back(why){clear();B().cut();NET.wait=0;NET.host=NET.on=NET.live;if(why)NET.ev('left',null,why)}
export function part(){if(NET.on)out({t:'bye'});setTimeout(()=>back(),200)}
export function offline(){NET.live=false;clear();NET.on=NET.host=false;NET.wait=0;B().stop()}
// 지금 같은 곳에 있는 친구 캐릭터들
export const here=g=>[...NET.peers.values()].flatMap(p=>p.s.g===g&&performance.now()-p.t<6000?p.av.filter(a=>a.st).map(a=>({...a.st,k:a.k,p})):[]);

// 소식이 끊긴 친구 정리
export function sweep(){const t=performance.now();for(const p of[...NET.peers.values()])if(t-p.t>20000){if(NET.host){out({t:'out',id:p.id});if(p.c)B().kick(p.c)}gone(p.id)}}
