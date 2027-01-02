import {initDraw,DRAWN} from './draw.js';
import {T,M,Lam,text3,put,hero,room,rbox,FACE,SKIN,SKIN0,STYLE,LOOK} from './world.js';
import {SPORTS as GYM1} from './sports.js';
import {GYM2} from './throw.js';
import {STRETCH} from './stretch.js';
const GYM=[...GYM2,...GYM1,...STRETCH];
import {PARK as PK} from './park.js';
import {RIDE} from './ride.js';
const PARK=[...RIDE,...PK];
import {DANCE} from './dance.js';
import {FUNNY} from './funny.js';
import {LIFT} from './lift.js';
import {SAUNA} from './sauna.js';
import {ROPE} from './rope.js';
import {EAT} from './eat.js';
import {TOWN,DECO,SHOPS,shops,loadTown,saveTown,ground,place,ISL,POND} from './town.js';
import {PLAY} from './play.js';
import {SAYING,koOf} from './say.js';
import * as N from './net.js';
const {NET}=N;
import {SCARY} from './scary.js';
import {LV as GRADE,QUEST,quest,questTo} from './study.js';
import {LOG} from './rhea.js';
import * as PT from './pet.js';
import {PLACE,LANG,doneSet} from './trip.js';
import * as P1 from './point.js';
import * as P2 from './daily.js';
import * as P from './pose.js';
import * as PS from './party-sync.js';
import { roomUrl, cleanCode, cleanTxt } from './party-games.js';
import * as BGM from './bgm.js';
const $=i=>document.getElementById(i),mem={get(k,d){try{return JSON.parse(localStorage.getItem('gs_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('gs_'+k,JSON.stringify(v))}catch{}}};
// ── 🧩 TV 네 컷(tv4cut.html) 안 원격 칸(remote=1): 카메라(getUserMedia)를 절대 켜지 않고, TV 방에 올라온 내 동작 숫자(mv)만 받아 그 칸 게임을 직접 굴린다
const RQ=new URLSearchParams(location.search),REMOTE=(RQ.get('remote')==='1'&&cleanCode(RQ.get('room')||'').length===4&&/^[a-z0-9_-]{4,40}$/i.test(RQ.get('pid')||''))?{code:cleanCode(RQ.get('room')),slot:Math.max(0,Math.min(3,+(RQ.get('slot')||0)|0)),pid:RQ.get('pid'),c:Math.max(0,Math.min(LOOK.length-1,+(RQ.get('c')||0)|0)),game:cleanTxt(RQ.get('game')||'',20),mute:RQ.get('mute')==='1',lv:RQ.get('lv')==null?1:Math.max(0,Math.min(2,+(RQ.get('lv')||0)|0))}:null;
if(REMOTE)mem.set=()=>{};   // TV 칸은 이 브라우저의 저장 설정(소리·캐릭터·난이도)을 건드리지 않는다
const APP=location.hostname==='game.local';   // 휴대폰 앱으로 열렸는지
const QUIZ=!!window.__QUIZ,SPORTS=[...SCARY,...LIFT,...PK.filter(s=>s.id==='ghost'),...TOWN,...PLAY,...SAYING,...FUNNY,...EAT,...ROPE,...SAUNA,...DANCE,...PARK.filter(s=>s.id!=='ghost'),...GYM].filter(s=>QUIZ===!!s.study);
const cfg=Object.assign({n:1,m:'cam',l:0,snd:true,cool:true,live:true,rt:true,soft:true,sub:'mix',grade:[4,4,2,1],fp:false,who:[0]},mem.get('cfg',{}));
if(REMOTE)Object.assign(cfg,{n:1,m:'cam',who:[REMOTE.c],pick:[REMOTE.c],g:0,l:REMOTE.lv,soft:REMOTE.lv===0,snd:!REMOTE.mute,live:false,rt:false});   // 원격 칸: 지정된 캐릭터 1명·카메라 조종 경로·mute면 완전 음소거
if(!mem.get('g2',0)){mem.set('g2',1);if(String(cfg.grade)==='4,4,3,2')cfg.grade=[4,4,2,1]}if(!mem.get('g5',0)){mem.set('g5',1);cfg.grade[2]=5}const LIST=[['math','eng','kor','han','sci','soc'],['math','eng','kor','han','sci','soc'],['eng','math','sci','soc','kor','han'],['eng','math','kor','han']];
STYLE.cool=cfg.cool;cfg.who=[...new Set((cfg.who||[0]).filter(x=>x>=0&&x<LOOK.length))];if(!cfg.who.length)cfg.who=[0];cfg.pick=(cfg.pick||cfg.who).filter(x=>x>=0&&x<LOOK.length);if(!cfg.pick.length)cfg.pick=[...cfg.who];cfg.g=0;cfg.n=cfg.who.length;for(let i=0;i<LOOK.length;i++)cfg.grade[i]??=3;for(let i=0;i<LOOK.length;i++)Object.assign(LOOK[i],mem.get('look'+i,{}));const NM=['대디','마미','다니','혜니','하율','하린','서노','옥이','조망','재망'],WHO=NM.map((n,i)=>({get name(){return LOOK[i].nick||n},c:['#d6301c','#6a2bd0','#1f55c8','#c42a7c','#15803f','#b35c00','#0d9488','#c026d3','#3b32b8','#4d7c0f'][i]})),kd=i=>cfg.who[i]??i;

// ── 소리
let ac=null,beat=0,nextB=0;
const note=(f,d,ty='sine',v=.15,to=f,at=0)=>{if(!ac||!cfg.snd)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)};
const nz=(d,v,hp=2000,at=0)=>{if(!ac||!cfg.snd)return;if(!nz.b){const n=ac.sampleRate*.5|0,b=nz.b=ac.createBuffer(1,n,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1}const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz.b;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(ac.destination);s.start(t,Math.random()*.2,d+.02)};
// 씹는 소리: 귀에 바짝 댄 마이크처럼. 큰 금이 가면 잔금이 우르르 이어지고, 입안 울림과 턱뼈 울림을 섞음
const EB={};function eatWave(k){const sr=ac.sampleRate,K={crisp:[.46,300,6,.9,[1100,2900,6200],.35,.05],glass:[.46,90,7,1.1,[2100,4700,8200],.25,.02],fresh:[.44,190,5,1,[750,1900,4300],.6,.3],juicy:[.46,60,4,.6,[600,1500,3200],.5,1],chewy:[.5,34,3,.3,[420,1100,2300],.35,1.3],soft:[.36,80,3,.35,[900,2200,4200],.2,.35],gulp:[.5,0,0,0,[300,700,1500],1,.5]}[k],[D,NG,CL,A,F,JB,WET]=K,n=sr*D|0,b=ac.createBuffer(2,n,sr),R=Math.random,im=[new Float32Array(n),new Float32Array(n)],wet=new Float32Array(n);
  const C=Array.from({length:CL},(_,i)=>i?Math.pow(R(),1.25)*D*.62:.004);for(let i=0;i<NG;i++){const c=C[R()*CL|0],at=c-Math.log(1-R()*.98)*.016,s=at*sr|0,amp=A*Math.min(1,.05/Math.pow(R()+.02,.8))*(1-at/D*.75),len=sr*(k==='glass'?.0004+R()*.0012:.0006+R()*.0032)|0,pn=R();if(s<0)continue;for(let j=0;j<len&&s+j<n;j++){const v=(R()*2-1)*amp*Math.exp(-j/len*3.5);im[0][s+j]+=v*(1-pn*.6);im[1][s+j]+=v*(.4+pn*.6)}}
  if(WET){const M=k==='chewy'?3:2;for(let q=0;q<M;q++){const s=(q*D*.3+.02)*sr|0,m=sr*(.13+R()*.06)|0;let lp=0;for(let i=0;i<m&&s+i<n;i++){const u=i/m;lp+=(.05+.16*u)*((R()*2-1)-lp);wet[s+i]+=lp*Math.sin(Math.PI*u)**2*WET*.8*(.55+.45*Math.sign(Math.sin(i/sr*6.28*(26+30*u))))}
      const cs=s+m*.9|0;for(let j=0;j<sr*.004&&cs+j<n;j++)wet[cs+j]+=(R()*2-1)*WET*.5*Math.exp(-j/(sr*.0009))}}
  if(k==='gulp')for(const[at,f0,f1,l,g]of[[.03,170,430,.09,.8],[.17,320,95,.15,1]]){let ph=0;const m=sr*l|0,s=at*sr|0;for(let i=0;i<m&&s+i<n;i++){const u=i/m;ph+=6.283*(f0+(f1-f0)*u)/sr;wet[s+i]+=Math.sin(ph)*Math.sin(Math.PI*u)*g*.5}}
  let p=0;for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch),X=im[ch],G=[.9,1,.75];F.forEach((f,z)=>{const w=6.283*f*(ch?1.04:.97)/sr,r=Math.exp(-w/2/(1.6+z*.5)),a1=2*r*Math.cos(w),a2=-r*r,g=(1-r)*3*G[z];let y1=0,y2=0;for(let i=0;i<n;i++){const y=g*(X[i]+wet[i]*.7)+a1*y1+a2*y2;y2=y1;y1=y;d[i]+=y}});
    let j1=0,j2=0,pv=0;const EM={crisp:.62,glass:.5,fresh:.62,juicy:.55,chewy:.4,soft:.62,gulp:0}[k],c=1-Math.exp(-6.283*260/sr);for(let i=0;i<n;i++){j1+=c*(X[i]*5+wet[i]*.5-j1);j2+=c*(j1-j2);const v=d[i];d[i]=v*(1-EM*.35)-pv*EM+X[i]*.3+j2*JB*(k==='gulp'?2:.7);pv=v;d[i]=Math.tanh(d[i]*1.8)*Math.min(1,(n-i)/(sr*.06));p=Math.max(p,Math.abs(d[i]))}}
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let q=0;for(let i=0;i<n;i++)q+=d[i]*d[i];const g=Math.min(2.6/p,.15/Math.sqrt(q/n));for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*g)*.9}return b}
// 직접 녹음한 먹는 소리가 있으면 그중 씹는 순간들을 골라 씀
const MY={crisp:'과자 씹는 소리',glass:'과자 씹는 소리',fresh:'과자 씹는 소리',chewy:'젤리 씹는 소리',juicy:'젤리 씹는 소리',soft:'젤리 씹는 소리',gulp:'꿀꺽 삼키는 소리'};
function chops(r){const d=r.buf.getChannelData(0),sr=r.buf.sampleRate,h=sr*.012|0,E=[];for(let i=0;i+h<d.length;i+=h){let q=0;for(let j=0;j<h;j++)q+=d[i+j]*d[i+j];E.push(Math.sqrt(q/h))}const top=Math.max(...E),o=[];for(let i=0;i<E.length;i++)if(E[i]>top*.32&&(!i||E[i]>E[i-1]*1.5)&&(!o.length||i*.012-o.at(-1)>.24))o.push(i*.012);return o.length?o.map(x=>Math.max(0,x-.025)):[0]}
// 진짜 녹음을 음식마다 섞어 만든 소리 모음(0.8초씩). 출처는 첫 화면의 ⓘ
// 환호성, 방귀, 웃긴 소리
let FB=null,fbW=0,fuL='';const FU={"fart":[[0.0,0.75],[0.8,0.45],[1.3,1.05],[2.4,0.95],[3.4,1.083]],"cheer":[[4.532,1.7],[6.282,1.5],[7.832,1.85],[9.732,1.85]],"silly":[[11.633,0.7],[12.383,0.75],[13.182,0.531]],"burp":[[13.763,0.75],[14.563,0.5]]},FT={fart:['뿌웅~','뿡!','뿌지직!','뿌지지직~','뿡뿡 뿌웅!'],burp:['꺼어억~','꺽!'],silly:['띠용~','휘이잉~','삑삑삑!']};
function fun(k,v=1){if(!FB&&!fbW&&ac){fbW=1;fetch('./lib/fun.wav').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>FB=b).catch(()=>{fbW=0})}if(k==='butt')k=['fart','fart','fart','burp','silly'][Math.random()*5|0];const A=FU[k];if(!A)return'';let i;do i=Math.random()*A.length|0;while(A.length>1&&fuL===k+i);fuL=k+i;if(FB&&cfg.snd){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=FB;s.playbackRate.value=.94+Math.random()*.14;g.gain.value=v;s.connect(g).connect(ac.destination);s.start(ac.currentTime,A[i][0],A[i][1])}return FT[k]?.[i]||''}
const PRA=['잘했어!','와! 대단해!','예! 최고야!','멋지다!','짱이야!','우와! 해냈다!'];let prL=-1;const praise=()=>{let i;do i=Math.random()*PRA.length|0;while(i===prL);prL=i;voice(PRA[i],{pitch:1.15});return PRA[i]};
let BANK=null,bkW=0,bkL=-1;const BK={crisp:[0,4],glass:[4,4],fresh:[8,4],juicy:[12,4],chewy:[16,4],soft:[20,4],slurp:[24,3],gulp:[27,3]},bank=()=>{if(bkW||!ac)return;bkW=1;fetch('./lib/eat.wav').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>BANK=b).catch(()=>{bkW=0})};
const eat=(k,i=0)=>{if(!ac||!cfg.snd)return;const r=REC[MY[k]];if(r){r.ch??=chops(r);const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+(k==='gulp'?.3:0),o=k==='gulp'?0:r.ch[(r.ci=((r.ci??-1)+1)%r.ch.length)],L=k==='gulp'?1.4:.42;s.buffer=r.buf;g.gain.setValueAtTime(r.gain,t);g.gain.setValueAtTime(r.gain,t+L-.08);g.gain.linearRampToValueAtTime(0,t+L);s.connect(g).connect(ac.destination);s.start(t,o,L+.02);return}
  if(BANK){const[a,n]=BK[k]||BK.crisp,s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner(),t=ac.currentTime+(k==='gulp'?.25:0);let v=Math.random()*n|0;if(v===bkL)v=(v+1)%n;bkL=v;s.buffer=BANK;s.playbackRate.value=.95+Math.random()*.1;g.gain.value=k==='slurp'||k==='gulp'?.95:1-i*.06;p.pan.value=k==='slurp'||k==='gulp'?0:i%2?.22:-.22;s.connect(g).connect(p).connect(ac.destination);s.start(t,(a+v)*.8,.79);return}
  const go=(k,at,v,pan,rt=1)=>{const L=EB[k]??=[];if(L.length<5)L.push(eatWave(k));const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner();s.buffer=L[Math.random()*L.length|0];s.playbackRate.value=rt*(.93+Math.random()*.14);g.gain.value=v;p.pan.value=pan;s.connect(g).connect(p).connect(ac.destination);s.start(ac.currentTime+at)};if(k==='gulp')return go(k,.3,.8,0);go(k,0,1-i*.09,i%2?.25:-.25,1-i*.03);if(i>1&&k!=='chewy')go('soft',.2,.25+i*.05,i%2?-.2:.2,.85)};
// 목소리: 앱은 휴대폰 음성, 크롬은 브라우저 음성, 둘 다 없으면 들어 있는 녹음. 다 말했는지 알려주는 함수를 돌려줌
let clip=null,vTok=0;
// 'D. Dog.' 처럼 글자와 낱말이 붙어 있으면 글자를 말하고 한 번 쉰 다음 낱말을 말함
function voice(text,o={}){const my=++vTok,m=/^([A-Z])\.\s+(\S.*)$/.exec(text);if(!m||!/^en/.test(o.lang||''))return voice0(text,o);let f=voice0(m[1]+'.',o),st=0,at=0;const run=()=>{if(my!==vTok||st===3)return;if(st===0&&f()){st=1;at=performance.now()}else if(st===1&&(window.__stop||performance.now()-at>900)){f=voice0(m[2],o);st=2}else if(st===2&&f())st=3},id=setInterval(()=>{run();if(st===3||my!==vTok)clearInterval(id)},90);return()=>{run();return st===3||my!==vTok}}
function voice0(text,o={}){const t0=performance.now(),rate=Math.max(.8,Math.min(1.15,o.rate||1));o={...o,pitch:Math.max(.85,Math.min(1.2,o.pitch||1))};const est=(400+text.length*(/^(ja|zh)/.test(o.lang||'')?200:o.lang?85:215))/rate,done=f=>()=>{const t=performance.now()-t0;return window.__stop?S0(t,est):t>est*.55&&!f()||t>est*2.4},S0=(t,e)=>--n0<=0;let n0=60;if(!cfg.snd)return done(()=>performance.now()-t0<est);if(!o.lang&&REC[text]&&ac){const f=recPlay(text,Math.max(.82,Math.min(1.3,o.rate||1)));return()=>f()||performance.now()-t0>9000}
  // 회화 여행은 원어민 목소리로
  try{if(o.nat&&window.Native?.ready()){try{Voice.stop()}catch{}Native.say(text,o.lang,cfg.nv?.[o.lang]||'',rate);const g=performance.now()+9500;return()=>window.__stop?S0():!Native.busy()&&performance.now()-t0>est*.3||performance.now()>g}window.Native?.stop()}catch{}
  try{if(window.Voice?.ready()){Voice.say(text,o.lang||'ko-KR',o.pitch||1,rate);return done(()=>Voice.busy())}}catch{}
  try{const y=window.speechSynthesis,v=y?.getVoices().filter(v=>v.lang.replace('_','-').startsWith((o.lang||'ko').slice(0,2)))[0];if(v){y.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.pitch=o.pitch||1;u.rate=rate;y.speak(u);return done(()=>y.speaking)}}catch{}
  if(o.clip&&ac){let on=true;const play=b=>{const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate*1.25;s.connect(ac.destination);s.onended=()=>on=false;s.start()};if(clip)play(clip);else fetch('./lib/v1.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>play(clip=b)).catch(()=>on=false);return done(()=>on)}return done(()=>performance.now()-t0<est)}
try{speechSynthesis?.getVoices()}catch{}
const SND={ding:()=>{note(1319,.9,'sine',.16,1319);note(1047,1.3,'sine',.16,1047,.35)},step:()=>{note(95,.09,'sine',.1,55);nz(.04,.025,2600)},heart:()=>{note(62,.14,'sine',.34,40);note(56,.16,'sine',.26,36,.19)},mu1:()=>note(392,.5,'sine',.1,388),mu2:()=>note(523,.5,'sine',.1,516),mu3:()=>note(523,.5,'sine',.1,512),mu4:()=>note(392,.5,'sine',.1,380),mu5:()=>note(311,1,'sine',.12,296),tick:()=>note(700,.06,'triangle',.12),splash:()=>note(420,.13,'sine',.12,900),hit:()=>{note(190,.14,'square',.12,70);note(900,.05,'triangle',.12)},good:()=>[660,880,1320].forEach((f,i)=>note(f,.12,'triangle',.15,f,i*.06)),bad:()=>note(260,.3,'sawtooth',.09,90),warn:()=>{note(980,.09,'square',.07);note(980,.09,'square',.07,980,.13)},jump:()=>note(300,.22,'sine',.16,820),kick:()=>note(150,.12,'sine',.25,60),coin:()=>{note(990,.07,'square',.05);note(1480,.16,'square',.05,1480,.06)},zap:()=>note(880,.12,'sawtooth',.05,200),zap2:()=>{note(1400,.16,'sawtooth',.06,300);note(200,.15,'square',.08,80)},boom:()=>{note(110,.7,'sawtooth',.2,30);note(70,.8,'square',.16,28)},roar:()=>{note(95,1.1,'sawtooth',.18,45);note(140,.9,'square',.06,50)},ult:()=>{note(200,1.1,'sawtooth',.1,1600);note(400,1.1,'triangle',.12,2400)},woo:()=>note(240,.7,'sine',.16,620),laugh:()=>[420,360,420,340,300].forEach((f,i)=>note(f,.11,'sawtooth',.06,f*.8,i*.1)),scream:()=>note(500,.5,'sawtooth',.05,1500),poof:()=>{note(700,.2,'triangle',.18,120);note(1200,.1,'sine',.1,1900,.05)},tok:()=>note(620,.06,'sine',.12,900),ok:()=>{note(660,.09,'triangle',.14);note(990,.16,'triangle',.14,990,.07)},boot:()=>[392,523,659,784,1047].forEach((f,i)=>note(f,.22,'triangle',.16,f,i*.09)),scare:()=>{if(!ac||!cfg.snd)return;const t=ac.currentTime,n=ac.sampleRate*.8|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.6);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(3200,t+.25);f.Q.value=1.2;g.gain.value=.5;s.connect(f).connect(g).connect(ac.destination);s.start(t);for(const q of[740,785,1108,1175])note(q,.8,'sawtooth',.055,q*1.5);note(62,.9,'square',.14,40)},dash:()=>{note(180,.22,'sawtooth',.09,900);note(90,.25,'square',.08,45)},creak:()=>{note(140,1.1,'sawtooth',.035,95);note(147,1.1,'sawtooth',.03,99);note(55,1.3,'sine',.16,48)},shot:()=>{note(2400,.05,'square',.1,900);note(1500,.08,'square',.08,500,.07)},beep:()=>note(520,.14,'triangle',.2),go:()=>note(1040,.4,'triangle',.22),win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>note(f,.2,'triangle',.17,f,i*.12))};
// 몬스터 모드에서는 글에서도 귀신을 몬스터로
const mw=t=>cfg.l>1||typeof t!=='string'?t:t.replace(/귀신이|유령이/g,'몬스터가').replace(/귀신은/g,'몬스터는').replace(/귀신을/g,'몬스터를').replace(/귀신과/g,'몬스터와').replace(/귀신|유령/g,'몬스터');
// 웃긴 귀신 모드: 무서운 소리 대신 방귀, 뿅, 웃음소리
const SOFT={scare:()=>{for(let i=0;i<9;i++)note(95+Math.sin(i*2)*22,.09,'sawtooth',.13,62+i*4,i*.055);nz(.5,.05,300)},dash:()=>note(260,.35,'sine',.2,980),creak:()=>{note(700,.12,'sine',.1,900);note(900,.12,'sine',.1,700,.14)},roar:()=>[523,440,523,440].forEach((f,i)=>note(f,.14,'square',.05,f*1.1,i*.13)),heart:()=>note(520,.07,'sine',.09,620),laugh:()=>[660,784,660,784,988].forEach((f,i)=>note(f,.1,'triangle',.1,f*1.15,i*.1)),boom:()=>note(180,.4,'sine',.25,520),scream:()=>note(400,.3,'sine',.12,1100)};
const soft=()=>cfg.soft&&G.sp?.mood==='dread',FUNW={으악:'메롱~',잡혔다:'간질간질!',깜짝이야:'뿌우웅~',들켰다:'까꿍!',물렸다:'뽀뽀 쪽!',콱:'메롱~',얼음:'그대로 멈춰라',움직였다:'들켰지롱'};
for(const[i,f]of[523,587,659,698,784,880,988,1047].entries())SND['n'+i]=()=>{note(f,.5,'triangle',.15,f);note(f*2,.3,'sine',.05,f*2);note(f/2,.4,'sine',.07,f/2)};
const snd=k=>(soft()&&SOFT[k]||SND[k])?.();
const wake=()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();bank()}catch{}};
function menu(){if(ac.currentTime>nextB-.1){nextB=Math.max(nextB,ac.currentTime)+.2;const b=beat++%32,at=nextB-ac.currentTime,r=[262,220,175,196][b>>3];
  if(b%8===0)note(r/2,.3,'triangle',.08,r/2,at);if(b%8===3||b%8===6)for(const k of[1,1.26,1.5])note(r*k,.09,'triangle',.028,r*k,at);const m=[784,0,0,659,0,784,880,0,659,0,523,0,0,0,587,659,698,0,0,880,0,698,523,0,587,0,784,0,988,0,784,0][b];if(m)note(m,.13,'sine',.055,m,at)}}
function music(){if(ac&&cfg.snd&&ac.state==='running'&&['home','ready','dress','deco'].includes(G.state))return menu();if(!ac||!cfg.snd||G.state!=='play'||G.sp.mood==='none')return;if(ac.currentTime>nextB-.1){nextB=Math.max(nextB,ac.currentTime)+(G.sp.mood==='spooky'?.27:G.sp.park?.165:.19);const b=beat++%32,at=nextB-ac.currentTime,rt=[131,131,175,196][b>>3];if(G.sp.mood==='cozy'){const k=beat%64,C=[[262,330,392],[220,262,330],[175,220,262],[196,247,294]][k>>4&3];if(k%16===0)for(const f of C)note(f,2.6,'sine',.032,f,at);if(k%4===0)note(C[(k>>2)%3]*2,.5,'triangle',.035,C[(k>>2)%3]*2,at);const m=[784,0,880,0,1047,0,0,880,784,0,659,0,0,0,587,0,659,0,784,0,880,0,0,784,659,0,587,0,523,0,0,0][b];if(m&&(k<32||k%2===0))note(m,.6,'sine',.04,m,at);return}if(G.sp.mood==='dread'&&!cfg.soft){if(b%16===0){note(49,3.4,'sawtooth',.035,46,at);note(52,3.4,'sawtooth',.03,49,at);note(98,3.2,'sine',.09,92,at)}if(b===9)note(1244,1.6,'sine',.014,1174,at);if(b===21){nz(.9,.012,900,at);note(207,1.4,'triangle',.02,185,at)}if(b===27&&Math.random()<.5){note(170,.5,'sawtooth',.012,120,at);note(1760,.7,'sine',.01,1661,at+.3)}return}if(G.sp.mood==='fight'){const r=[82,82,98,73][b>>3];if(b%2===0)note(r,.16,'sawtooth',.075,r,at);if(b%4===0)note(130,.12,'sine',.22,45,at);if(b%8===4)note(1800,.05,'square',.03,600,at);const f=[330,0,0,392,0,330,440,0,415,0,330,0,294,0,330,0][b%16];if(f&&b>15)note(f,.13,'square',.03,f,at);return}if(b%4===0)note(rt,.22,'triangle',.09,rt,at);if(G.sp.mood==='spooky'){const m=[0,1,0,3,0,2,0,0,0,1,0,4,0,3,0,0,0,5,0,4,0,3,0,2,0,1,0,2,0,0,0,0][b],f=[0,440,523,622,659,784][m];if(f)note(f,.3,'sine',.05,f,at);return}const ml=[4,0,2,0,4,5,4,0, 2,0,0,2,3,0,2,0, 5,0,4,0,5,6,5,0, 4,3,2,0,1,0,0,0][b];if(ml)note([0,523,587,659,784,880,1047][ml],.12,'square',.022,[0,523,587,659,784,880,1047][ml],at)}}

function dance(n,at,s16){if(at<0)at=0;const b=n%64,r=[110,87.3,130.8,98][b>>4];if(b%4===0)note(150,.16,'sine',.34,42,at);if(b%4===2)note(7000,.035,'square',.018,5000,at);if(b%8===4){note(1900,.09,'square',.035,300,at);note(240,.1,'triangle',.12,120,at)}if(b%4!==0)note(r,s16*1.1,'sawtooth',.07,r,at);
  const m=[0,7,12,0,15,0,12,7,0,10,0,12,7,0,3,0][n%16];if(n>=32&&m)note(r*4*2**((m%12)/12)*(m>11?1:.5),.12,'square',.028,r*4*2**((m%12)/12)*(m>11?1:.5),at);if(n>=16&&b%16===0)for(const k of[1,1.2,1.5])note(r*2*k,s16*10,'triangle',.04,r*2*k,at)}
// 말소리 알아듣기(앱에서만): 자바가 불러 줌
window.earEv=(t,x)=>{const S=G.v[0]?.s;t==='err'?S?.heard?.('',true,+x):S?.heard?.(String(x||''),t!=='part')};
// ── 화면
const rd=new T.WebGLRenderer({canvas:$('gl'),antialias:!REMOTE,preserveDrawingBuffer:false,powerPreference:'high-performance'});rd.setClearColor(0xffb25c);
rd.toneMapping=T.NeutralToneMapping;rd.toneMappingExposure=1.08;rd.shadowMap.enabled=!REMOTE;rd.shadowMap.type=T.PCFSoftShadowMap;
// 반사용 방: 재질이 반들반들 빛나게 함
const env=(()=>{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:0x9a93b8,side:T.BackSide})));const b=(c,k,p,z)=>{const m=new T.Mesh(new T.BoxGeometry(...z),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));m.position.set(...p);s.add(m)};b(0xffffff,9,[0,13,3],[11,.4,7]);b(0xfff0d8,5,[-13,5,6],[.4,7,7]);b(0xdce8ff,4,[13,4,5],[.4,6,6]);b(0xffc79a,1.2,[0,-12,0],[26,.4,26]);const g=new T.PMREMGenerator(rd),t=g.fromScene(s,.05).texture;g.dispose();return t})();
let pr=REMOTE?Math.min(devicePixelRatio||1,1):Math.min(devicePixelRatio||1,1.75);const fit=()=>{rd.setPixelRatio(pr);rd.setSize(innerWidth,innerHeight,false)};fit();
let shq=!REMOTE;function world(){const s=new T.Scene();s.environment=env;s.environmentIntensity=.55;s.add(s.hemi=new T.HemisphereLight(0xffffff,0xffc79a,1.15));const d=new T.DirectionalLight(0xfff3dd,2.5);d.position.set(5,11,7);d.castShadow=shq;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:42});d.shadow.bias=-.0006;d.shadow.normalBias=.035;d.shadow.radius=3;s.add(s.sun=d,d.target);return s}
const cam3=new T.PerspectiveCamera();
function shoot(sc,S,r,W,H){const c=S.cam||S; // r = css 사각형
  const a=r.w/r.h;cam3.aspect=a;const hb=Math.tan(23*Math.PI/180);cam3.fov=2*Math.atan(Math.max(hb,(c[6]||.43)/a))*180/Math.PI;cam3.near=.1;cam3.far=S.view||S.far?480:130;if(S.view){cam3.fov=2*Math.atan(Math.max(Math.tan(33*Math.PI/180),(S.hb||.5)/a))*180/Math.PI;S.view(cam3,a);cam3.updateProjectionMatrix()}else{
  cam3.position.set(c[0],c[1],c[2]);cam3.lookAt(c[3],c[4]+(cam3.aspect<.8?.75:0),c[5]);cam3.updateProjectionMatrix()}
  rd.setViewport(r.x,H-r.y-r.h,r.w,r.h);rd.setScissor(r.x,H-r.y-r.h,r.w,r.h);rd.setScissorTest(true);rd.render(sc,cam3)}
const lobby=world(),lr=room(lobby,{wall:'#ffd166',wall2:'#ffc445',sofa:0x19b39a});
{put(lobby,rbox(12,8,.12,1.4),0xf0452f,[0,0,-.5],null,[-Math.PI/2,0,0]);put(lobby,rbox(11,7,.12,1.2),0xfff1cf,[0,.03,-.5],null,[-Math.PI/2,0,0])}
const L=[];function cast(){L.forEach(h=>lobby.remove(h));L.length=0;const w=QUIZ?[0,1,2,3]:[...cfg.pick],n=w.length,g=Math.min(1.9,6.2/n);w.forEach((k,i)=>{const h=hero(k,1);h.scale.setScalar(n>4?.76:.84);h.position.set((i-(n-1)/2)*g,.05,1.1+(Math.abs(i-(n-1)/2)>1.2?-.3:0));lobby.add(h);L.push(h)});cast.k=w.join()}cast();

const REC={},DC={k:-1,a:.6,sel:null};const G={state:'home',sp:null,v:[],t:0,cpu:0};
const idle=()=>({hand:[{x:-.75,y:.75},{x:.75,y:.75}],ev:[],duck:false,live:false,trail:[[],[]]});
const views=()=>{const W=innerWidth,H=innerHeight,n=G.sp?.coop?1:G.v.length;if(n<2)return[{x:0,y:0,w:W,h:H}];if(n===3)return[0,1,2].map(i=>W>H?{x:W*i/3,y:0,w:W/3,h:H}:{x:0,y:H*i/3,w:W,h:H/3});if(n===4)return[0,1,2,3].map(i=>({x:i%2*W/2,y:(i>>1)*H/2,w:W/2,h:H/2}));return W>H?[{x:0,y:0,w:W/2,h:H},{x:W/2,y:0,w:W/2,h:H}]:[{x:0,y:0,w:W,h:H/2},{x:0,y:H/2,w:W,h:H/2}]};

function build(sp,n){
  G.sp=sp;G.v=[];$('views').innerHTML='';const all=n;if(sp.coop)n=1;
  const share={};show('eye',!!sp.walk);show('clock',!sp.study);
  for(let i=0;i<n;i++){
    const sc=sp.share&&i?G.v[0].sc:world(),el=document.createElement('div');el.className='view'+(i?'':' first')+(sp.coop?' coop':'')+' s-'+sp.id;
    el.innerHTML=`<div class="hud"><span class="tag" style="--c:${WHO[kd(i)].c}"></span><span class="score"></span></div>${sp.coop?'<div class="raid"><b></b><div class="hb s"><i></i></div></div>':''}<div class="msg"></div><div class="lost" hidden>몸이 안 보여요. 카메라 앞으로 와 주세요</div>`;
    const v={sc,el,ctl:idle(),i,tm:0,touch:{x:0,y:.6,down:0,duck:0,ph:0}};
    el.querySelector('.tag').textContent=WHO[kd(i)].name;if(sp.coop){el.querySelector('.tag').textContent=all>1?'우리 팀':WHO[kd(0)].name;v.mates=Array.from({length:all-1},(_,k)=>({i:k+1,ctl:idle(),touch:{x:0,y:.6,ph:0},l:el.querySelector('.lost')}))}
    v.say=t=>{if(soft())t=FUNW[t]||t;const m=el.querySelector('.msg');m.textContent=t;m.classList.toggle('big',/^[123]$/.test(t));m.classList.remove('go');void m.offsetWidth;m.classList.add('go')};
    v.s=sp.make(sc,{kind:kd(i),who:Array.from({length:all},(_,k)=>kd(k)),n:sp.share?n:all,lv:cfg.l,touch:cfg.m!=='cam',study:{point:cfg.pt??={m:0},daily:cfg.dy??={m:0},df:Array.from({length:all},(_,k)=>dfOf(kd(k))),tense:cfg.tense,trip:cfg.trip,sub:cfg.sub,lv:Array.from({length:all},(_,k)=>cfg.grade[kd(k)]),list:Array.from({length:all},(_,k)=>LIST[kd(k)])},names:Array.from({length:all},(_,k)=>WHO[kd(k)].name),mus:dance,id:sp.id,goto:id=>visit(id),ear:window.Ear?{ready:()=>{try{return Ear.ready()}catch{return false}},start:l=>Ear.start(l),stop:()=>{try{Ear.stop()}catch{}}}:null,note,nz,voice:(s,o)=>voice(s,soft()&&!o.lang?{...o,pitch:1.15}:o),eat,fun,praise,zone:()=>{const z=P.cam.zone;return cfg.m==='cam'&&z>=0?z:-1},share,i,all:Array.from({length:all},(_,k)=>kd(k)),soft:!!cfg.soft,tall:innerHeight>innerWidth*1.2,fp:()=>cfg.fp,snd,lag:cfg.m==='cam'?.13:0,say:v.say});
    if(v.s.gauge){const g=document.createElement('div');g.className='gauge';g.innerHTML='<em></em><i></i><u></u>';g.firstChild.textContent=v.s.gauge.lab;el.append(g);v.g=g}
    v.sEl=el.querySelector('.score');v.bars=[...el.querySelectorAll('.hb i')];v.bn=el.querySelector('.raid b');v.l=el.querySelector('.lost');if(sp.id!=='coast'){const w=document.createElement('div');w.className='bub'+(sp.coop?' team':'');v.bub=(sp.coop?Array.from({length:all},(_,k)=>k):[i]).map(k=>{const c=document.createElement('canvas');c.width=c.height=96;c.style.borderColor=WHO[kd(k)].c;const d=document.createElement('div');d.append(c);w.append(d);return{c,w:d,k:kd(k)}});el.append(w)}
    $('views').append(el);G.v.push(v)}
  lay()}
const kill=sc=>sc.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(!o.isInstancedMesh&&o.material.map)o.material.map.dispose()}if(o.isInstancedMesh)o.dispose();if(o.isDirectionalLight)o.shadow.dispose()});
function drop(){for(const v of G.v){v.s.stop?.();kill(v.sc)}G.v=[];BGM.stop()}
function lay(){const r=views();G.v.forEach((v,i)=>{Object.assign(v.el.style,{left:r[i].x+'px',top:r[i].y+'px',width:r[i].w+'px',height:r[i].h+'px'});v.el.classList.toggle('low',r[i].y>0);v.el.classList.toggle('side',r[i].x>0);v.rect=r[i]});
  const two=G.v.length>1;$('clock').style.top=two&&(G.v.length===4||innerWidth<=innerHeight)?(G.v.length===3?'calc(33.3% - 23px)':'calc(50% - 23px)'):'10px'}
addEventListener('resize',()=>{fit();lay()});

// ── 상: 등수 대신 각자 제일 많이 한 것으로 하나씩
const ST=[],AW={leg:['롱다리상','다리를 부지런히 썼어요',26],lean:['흔들흔들상','온몸으로 춤추듯 했어요',40],hand:['번쩍번쩍상','팔을 신나게 뻗었어요',30],duck:['두더지상','쏙쏙 잘 숨었어요',7],jump:['캥거루상','폴짝폴짝 잘 뛰었어요',7],move:['에너지 폭탄상','쉬지 않고 움직였어요',70]};
function tally(i,c){if(G.state!=='play')return;const s=ST[i]??={leg:0,lean:0,hand:0,duck:0,jump:0,move:0};for(const x of c.ev){if(x[0]==='l')s.leg++;else if(x==='jump'||x==='up'||x==='hop')s.jump++;else if(x==='bob')s.lean++;else if(x==='whip'||x[0]==='p'||x==='swing')s.hand++}if(c.duck&&!s.d)s.duck++;s.d=c.duck;s.move+=(c.move||0)*.03;if(cfg.m!=='cam')s.tap=(s.tap||0)+c.ev.length}
const act=i=>{const s=ST[i];return s?Math.round(['leg','lean','hand','duck','jump','move'].reduce((a,k)=>a+60*Math.pow((s[k]||0)/AW[k][2],.7),0)+(s.tap||0)*10):0};
// 이번 종목의 순위. 둘씩 번갈아 하면 모두 끝날 때까지 이어서 모음
function ranks(){const sp=G.sp;if(sp.venue)return[];if(G.bk!==sp.id||cfg.g===0||groups().length<2){G.bk=sp.id;G.board=new Map()}const S=G.v[0].s,by=sp.coop?S.by?.():null,solo=cfg.n===1&&groups().length<2,aw=sp.study?[]:awards();cfg.who.forEach((k,i)=>G.board.set(k,{n:WHO[k].name,sc:sp.coop?solo?Math.floor(S.score):by?by[i]:act(i):Math.floor(G.v[i].s.score),fin:sp.coop?0:G.v[i].fin||999,u:sp.coop&&!solo?'점':sp.unit||'점',aw:aw[i]?.[1]}));
  const L=[...G.board.values()],pal=NET.on&&(!sp.coop||solo)?[...NET.peers.values()].filter(p=>p.s.g===sp.id||p.s.last===sp.id).map(p=>({n:p.n,sc:p.s.sc,fin:999,u:sp.unit||'점',aw:'친구'})):[];L.push(...pal);L.sort((a,b)=>b.sc-a.sc||a.fin-b.fin);L.forEach((x,i)=>x.r=i&&L[i-1].sc===x.sc&&L[i-1].fin===x.fin?L[i-1].r:i+1);return L}
function awards(){if(cfg.m!=='cam'){const g=['찰떡 호흡상','엄지 척상','반짝반짝상','웃음 폭탄상'].sort(()=>Math.random()-.5);return cfg.who.map((k,i)=>[WHO[k].name,g[i]])}
  const L=[];for(let i=0;i<cfg.n;i++)for(const k in AW)L.push([(ST[i]?.[k]||0)/AW[k][2],i,k]);L.sort((a,b)=>b[0]-a[0]);const o=[],u=new Set();for(const[,i,k]of L)if(!o[i]&&!u.has(k)){o[i]=k;u.add(k)}return cfg.who.map((w,i)=>[WHO[w].name,AW[o[i]][0],AW[o[i]][1]])}
const table=R=>$('eB').replaceChildren(...R.map(r=>{const tr=document.createElement('tr');if(r[3])tr.className='rk rk'+r[3];for(const x of r.slice(0,2)){const td=document.createElement('td');td.textContent=mw(x);tr.append(td)}if(r[2]){const q=document.createElement('small');q.textContent=r[2];tr.lastChild.append(q)}return tr}));
// 운동회 종목은 모두 합친 가족 점수로 목표를 채움
const team=()=>{const sum=G.v.reduce((a,v)=>a+Math.floor(v.s.score),0),goal=(G.sp.race||G.sp.race===0?G.sp.race:G.sp.cpu[cfg.l])*G.v.length;return{sum,goal}};
// ── 조작
function control(v,t){
  const c=v.ctl;c.ev=[];
  if(cfg.m==='cam'){if(REMOTE)RM.step();const p=REMOTE?RM.player():P.cam.players[v.i],e=REMOTE?RM.take():P.take(v.i);v.l.hidden=!!p||G.state!=='play';if(p){c.ev=e;for(let h=0;h<2;h++){c.hand[h].x=p.hand[h].x;c.hand[h].y=p.hand[h].y}c.duck=p.duck;c.lean=p.lean;c.rise=p.rise;c.upHeld=p.upHeld;c.energy=p.energy;c.whip=p.whip;c.leg=p.leg;c.legUp=p.leg>=0&&p.legT>350;c.legs=p.legs;c.roll=p.roll;c.move=p.move;c.pts3=p.pts;c.yaw=p.yaw;c.U=p.U}else{c.duck=false;c.upHeld=false;c.energy=0;c.leg=-1;c.legUp=false;c.move=0;c.pts3=null;c.yaw=0}
    if(G.sp.study&&v.q?.length){c.ev=[...c.ev,...v.q];v.q=[]}tally(v.i,c);const sp=G.sp;c.legAt??=[-9,-9];for(const x of[...c.ev]){const h=x==='leg0'?0:x==='leg1'?1:-1;if(h<0)continue;c.legAt[h]=t;if(sp.kick){c.kickT=t;c.ev.push(sp.id==='bad'?'swing':'punch'+h)}}
    if(sp.hop&&c.duck&&!c.dk0)c.ev.push('jump');c.dk0=c.duck}
  else{if(G.sp.point){for(const[k,u]of fingUp)if(performance.now()-u>220){fing.delete(k);fingUp.delete(k)}c.pts=[...fing.values()]}const q=v.touch,id=G.sp.id;c.whip=q.whip;c.ev=v.q||[];v.q=[];c.tapSide=c.ev.includes('pump')?q.side:-1;c.duck=t<q.duck||!!q.low;c.lean=q.lean||0;if(G.sp.walk)c.move=q.hold?(q.jog?8:5):0;c.upHeld=!!q.high||t<(q.upT||0);c.energy=0;
    if(id==='goal'||G.sp.grab)for(let h=0;h<2;h++){c.hand[h].x=q.x+(h?.2:-.2);c.hand[h].y=q.y}
    else{q.ph=Math.max(0,q.ph-.045);const s=Math.sin(q.ph*3.14);for(let h=0;h<2;h++){c.hand[h].x=(h?1:-1)*.8;c.hand[h].y=.75-(q.side===h?s*1.2:0)}}}
  if(c.upHeld)c.ut=t;c.wasUp=t-(c.ut??-9)<.6;if(c.duck)c.dt=t;c.wasDuck=t-(c.dt??-9)<.7;
  for(let h=0;h<2;h++){c.trail[h].push({x:c.hand[h].x,y:c.hand[h].y,t});while(c.trail[h].length>1&&t-c.trail[h][0].t>.2)c.trail[h].shift()}
}
const push=(v,e)=>(v.q??=[]).push(e);
function tap(v,side){const id=G.sp.id;v.touch.side=side;v.touch.ph=1;if(G.sp.lane){return}push(v,id==='box'||id==='ghost'?'punch'+side:id==='bad'?'swing':id==='sock'?'up':'pump')}
const ptr=new Map(),ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,0,1),.5),hitP=new T.Vector3();
function reach(v,e){const r=v.rect0?{x:v.rect0.x,w:v.rect0.w,y:G.v[0].rect.y,h:G.v[0].rect.h}:v.rect,x=(e.clientX-r.x)/r.w,y=(e.clientY-r.y)/r.h,q=v.touch;q.x=(x-.5)*3.6;q.y=(1.75-(3.4-y*3.2))/.95;q.high=y<.24;q.low=y>.86;q.lean=(x-.5)*1.2}
const fing=new Map(),fingUp=new Map();function at(v,e){const r=v.rect,c=v.s.cam;cam3.aspect=r.w/r.h;cam3.fov=2*Math.atan(Math.max(Math.tan(23*Math.PI/180),(c[6]||.43)/cam3.aspect))*180/Math.PI;cam3.position.set(c[0],c[1],c[2]);cam3.lookAt(c[3],c[4]+(cam3.aspect<.8?.75:0),c[5]);cam3.updateProjectionMatrix();cam3.updateMatrixWorld();ray.setFromCamera(new T.Vector2((e.clientX-r.x)/r.w*2-1,1-(e.clientY-r.y)/r.h*2),cam3);const o=ray.ray,k=(.1-o.origin.z)/o.direction.z;return{x:o.origin.x+o.direction.x*k,y:o.origin.y+o.direction.y*k}}
function aim(v,e){if(G.sp.grab)return reach(v,e);if(G.sp.lane){const x=(e.clientX-v.rect.x)/v.rect.w;v.touch.lean=x<.36?-1:x>.64?1:0;return}const r=v.rect,c=v.s.cam;cam3.aspect=r.w/r.h;cam3.fov=2*Math.atan(Math.max(Math.tan(23*Math.PI/180),(c[6]||.43)/cam3.aspect))*180/Math.PI;cam3.position.set(c[0],c[1],c[2]);cam3.lookAt(c[3],c[4]+(cam3.aspect<.8?.75:0),c[5]);cam3.updateProjectionMatrix();cam3.updateMatrixWorld();
  ray.setFromCamera(new T.Vector2((e.clientX-r.x)/r.w*2-1,1-(e.clientY-r.y)/r.h*2),cam3);if(ray.ray.intersectPlane(pl,hitP)){v.touch.x=hitP.x/1.7;v.touch.y=(1.42-hitP.y)/.95}}
$('gl').addEventListener('pointerdown',e=>{wake();if(G.state!=='play'||cfg.m!=='touch'&&!(G.sp.study&&G.sp.dirs))return;const v=G.v.find(v=>{const r=v.rect;return e.clientX>=r.x&&e.clientX<r.x+r.w&&e.clientY>=r.y&&e.clientY<r.y+r.h});if(!v)return;if(G.sp.point){fing.set(e.pointerId,at(v,e));fingUp.delete(e.pointerId);return}let w=v;if(v.mates){const all=[v,...v.mates],sw=v.rect.w/all.length,k=Math.min(all.length-1,Math.floor((e.clientX-v.rect.x)/sw));w=all[k];w.rect0={x:v.rect.x+k*sw,w:sw}}else w.rect0=v.rect;ptr.set(e.pointerId,{v:w,y:e.clientY});if(G.sp.walk){const u=(e.clientX-w.rect0.x)/w.rect0.w-.5,now=performance.now();w.touch.jog=(now-(w.touch.tapT||-9)<330)?1:0;w.touch.tapT=now;w.touch.hold=1;w.touch.lean=Math.abs(u)<.16?0:u*2.2;push(w,'tap');return}if(G.sp.swipe){const o=ptr.get(e.pointerId);Object.assign(o,{x:e.clientX,t:performance.now(),h:v.rect.h});return}if(G.sp.dirs){const q=w.rect0,dx=(e.clientX-q.x)/q.w-.5,dy=(e.clientY-v.rect.y)/v.rect.h-.5;push(w,Math.abs(dx)*1.3>Math.abs(dy)?(dx<0?'L':'R'):dy<0?'U':'D');return}if(G.sp.id==='goal'||G.sp.grab||G.sp.lane)aim(G.sp.grab?w:v,e);else tap(w,e.clientX-w.rect0.x<w.rect0.w/2?0:1)});
$('gl').addEventListener('pointermove',e=>{if(fing.has(e.pointerId)&&G.state==='play'&&G.sp.point){fing.set(e.pointerId,at(G.v[0],e));return}const p=ptr.get(e.pointerId);if(!p||G.state!=='play')return;if(G.sp.walk){const q=p.v,u=(e.clientX-q.rect0.x)/q.rect0.w-.5;q.touch.lean=Math.abs(u)<.16?0:u*2.2}if(G.sp.id==='goal'||G.sp.grab)return aim(p.v,e);const d=e.clientY-p.y;if(!p.sw&&Math.abs(d)>34){p.sw=1;if(d<0){push(p.v,'jump');p.v.touch.upT=G.t+1}else p.v.touch.duck=G.t+.75}});
for(const x of['pointerup','pointercancel'])$('gl').addEventListener(x,e=>{if(fing.has(e.pointerId))fingUp.set(e.pointerId,performance.now());const p=ptr.get(e.pointerId);if(p&&G.sp?.walk){p.v.touch.hold=0;p.v.touch.lean=0;p.v.touch.jog=0}if(p&&G.sp?.swipe&&p.t){const dx=(e.clientX-p.x)/p.h,dy=(p.y-e.clientY)/p.h,l=Math.hypot(dx,dy),s=Math.max(.06,(performance.now()-p.t)/1000);p.v.touch.whip=l<.05?{p:9,dx:0,dy:1,tap:1}:{p:Math.min(16,4+l*14+l/s*2),dx:dx*3,dy:dy*3,tap:1};p.v.touch.ph=1;p.v.touch.side=1;push(p.v,'whip')}if(p)p.v.touch.high=p.v.touch.low=false;ptr.delete(e.pointerId)});
addEventListener('keydown',e=>{if(G.state!=='play'||cfg.m!=='touch'||e.repeat)return;const k={KeyA:[0,0],KeyD:[0,1],KeyW:[0,'u'],KeyS:[0,'d'],ArrowLeft:[1,0],ArrowRight:[1,1],ArrowUp:[1,'u'],ArrowDown:[1,'d'],Space:[0,1]}[e.code];if(!k)return;e.preventDefault();const v=G.v[0].mates?.length&&k[0]?G.v[0].mates[0]:G.v[Math.min(k[0],G.v.length-1)];
  if(G.sp.swipe){v.touch.whip={p:k[1]==='u'?14:9,dx:k[1]===0?-.5:0,dy:1,tap:1};push(v,'whip');return}
  if(G.sp.dirs){push(G.v[0].mates?.length?v:G.v[0],k[1]==='u'?'U':k[1]==='d'?'D':k[1]?'R':'L');return}
  if(G.sp.walk){if(k[1]==='u'){push(v,'jump');v.touch.hold=1;setTimeout(()=>v.touch.hold=0,900)}else if(typeof k[1]==='number'){v.touch.lean=k[1]?.8:-.8;setTimeout(()=>v.touch.lean=0,500)}return}
  if(G.sp.lane&&typeof k[1]==='number'){v.touch.lean=Math.max(-1,Math.min(1,(v.touch.lean||0)+(k[1]?1:-1)));return}
  if(G.sp.grab){if(k[1]==='u'){v.touch.high=true;setTimeout(()=>v.touch.high=false,900)}if(k[1]==='d')v.touch.duck=G.t+.8;if(typeof k[1]==='number')v.touch.x+=k[1]?.5:-.5;return}
  if(G.sp.id==='goal'){if(k[1]==='u')v.touch.y-=.6;else if(k[1]==='d')v.touch.y+=.6;else v.touch.x+=k[1]?.45:-.45;return}
  if(k[1]==='u'){push(v,G.sp.id==='sock'?'up':'jump');v.touch.upT=G.t+1}else if(k[1]==='d')v.touch.duck=G.t+.75;else tap(v,k[1])});

// ── 준비 화면
const show=(id,on)=>$(id).hidden=!on;let seen=0,camOk=false,modelOk=false,lock=null;
// 카메라로 셋 이상: 기본은 다 같이 한 번에, 단추로 두 명씩 번갈아 하기를 고를 수 있음(냠냠퀴즈는 늘 번갈아)
const groups=()=>{const p=cfg.pick,n=p.length,pr=cfg.m==='cam'&&n>2&&(QUIZ||cfg.pair);if(n<3||!pr&&n<5)return[p];if(!pr)return[p.slice(0,3),p.slice(3)];const o=[];for(let i=0;i<n;i+=2)o.push(i+1<n?[p[i],p[i+1]]:[p[i],p[0]]);return o};
function team2(next){const g=groups();cfg.g=next?(cfg.g+1)%g.length:Math.min(cfg.g,g.length-1);cfg.who=[...g[cfg.g]];cfg.n=cfg.who.length;return g.length>1}
function pairUI(){const on=!QUIZ&&cfg.m==='cam'&&cfg.pick.length>2;show('rP',on);if(!on)return;const a=$('rP').children;a[0].textContent=cfg.pick.length>4?'세 명씩 한 팀':cfg.pick.length+'명 다 같이';a[1].textContent='두 명씩 번갈아';a[0].setAttribute('aria-pressed',!cfg.pair);a[1].setAttribute('aria-pressed',!!cfg.pair);for(const i of[0,1])a[i].onclick=()=>{if(!!cfg.pair===!!i)return;wake();snd('tok');cfg.pair=!!i;cfg.g=0;G.board=new Map();mem.set('cfg',cfg);ready(G.sp)}}
const TASTE=['순한맛','보통맛','매운맛'],SPICY=['순한맛: 웃긴 몬스터가 나와요','보통맛: 괴물이 쫓아와요. 조금 무서워요','매운맛 주의: 진짜 귀신이 나와요. 많이 무서워요'],TEMPO=new Set(['lava','box','goal','bad']);
// 맛 버튼이 생기기 전에 쓰던 설정은 순한맛에서 시작
if(!mem.get('sp3',0)){mem.set('sp3',1);if(!REMOTE)cfg.l=0}cfg.soft=cfg.l===0;
let autoCam=false;function ready(sp){
  team2();  G.sp=sp;G.state='ready';show('home',false);show('ready',true);show('play',false);show('end',false);
  $('rT').textContent=sp.name;photoUI();show('rDeco',sp.id==='town');show('how',true);$('how').replaceChildren(...(cfg.m==='cam'?sp.how:[sp.touch,sp.how.at(-1)===sp.how[2]&&sp.id!=='swim'&&sp.id!=='run'&&sp.id!=='sock'?sp.how[2]:cfg.n>1?'화면을 나눠서 각자 자기 칸을 눌러요':'목표를 채우면 성공이에요']).map(t=>{const p=document.createElement('p');p.textContent=mw(t);return p}));
  $('rM').textContent=cfg.m==='cam'?'손가락 터치로 하기':'카메라 켜고 몸으로 하기';const hot=sp.mood==='dread';show('rW',hot);if(hot){$('rW').textContent=SPICY[cfg.l]+(cfg.l>1?'. 갑자기 튀어나와서 크게 소리 질러요! 어린아이나 심장이 약한 분은 순한맛으로 하세요':'');$('rW').className='w'+cfg.l}
  pairUI();studyUI();$('rS').textContent='';show('bar',false);show('caps',false);show('seeme',false);$('rGo').disabled=false;seen=0;
  if(cfg.m==='touch')$('rGo').textContent='시작';
  else if(camOk&&modelOk)look();else{if(mem.get('camok',false))setTimeout(()=>{if(G.state==='ready'&&G.sp===sp&&!camOk&&!$('rGo').disabled){autoCam=true;$('rGo').click()}},350);$('rGo').textContent='카메라 켜기';$('rS').textContent=cfg.n>1?'화면 왼쪽부터 '+cfg.who.map(i=>WHO[i].name).join(', ')+' 순서로 서 주세요.':'휴대폰이나 노트북을 세워 두고, 두세 걸음 떨어져 주세요.'}
}
$('rM').onclick=()=>{wake();snd('tok');if(cfg.m==='cam'){P.stop();camOk=false;autoCam=false;cfg.m='touch'}else cfg.m='cam';segs();ready(G.sp)};$('rDeco').onclick=()=>{wake();snd('tok');show('ready',false);deco()};
// 말하기 게임 난이도: 사람마다 따로
const DFN=['쉬움','보통','어려움'],DFT=['듣고 따라 말하기만 해요. 조금 틀려도 넘어가요','듣기, 따라 말하기, 빈칸, 혼자 말하기까지 해요','빈칸부터 바로 시작하고, 질문도 빈칸을 채워서 해요'],dfOf=k=>cfg.df?.[k]??(cfg.grade[k]===1?0:1);
function dfUI(w){const h=document.createElement('p');h.className='dfh';h.textContent='난이도';w.append(h);for(let i=0;i<cfg.n;i++){const k=kd(i),r=document.createElement('div'),b=document.createElement('b');r.className='dfr';b.textContent=WHO[k].name;r.append(b);DFN.forEach((x,d)=>{const q=document.createElement('button');q.textContent=x;q.setAttribute('aria-pressed',dfOf(k)===d);q.onclick=()=>{(cfg.df??={})[k]=d;mem.set('cfg',cfg);snd('ok');studyUI()};r.append(q)});w.append(r);const p=document.createElement('p');p.className='dft';p.textContent=DFT[dfOf(k)];w.append(p)}}
function studyUI(){const on=!!G.sp.study;$('study').classList.toggle('one',!!G.sp.only);show('study',on);if(!on)return;const w=$('study');w.replaceChildren();w.classList.toggle('qst',G.sp.only==='abc'||G.sp.only==='trip');if(G.sp.only==='abc')return questUI(w);if(G.sp.only==='trip')return tripUI(w);const seg=document.createElement('div');seg.className='seg';for(const[v,t]of[['mix','섞어서'],['eng','영어'],['math','수학'],['kor','국어'],['han','한자'],['sci','과학'],['soc','사회']]){const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',cfg.sub===v);b.onclick=()=>{cfg.sub=v;mem.set('cfg',cfg);snd('tok');studyUI()};seg.append(b)}w.append(seg);
  if(G.sp.id==='this'||G.sp.id==='daily'){const dy=G.sp.id==='daily',{PART,PNAME,PSUB,pointN}=dy?P2:P1,cur=dy?cfg.dy:cfg.pt,N=p=>Math.min(...cfg.who.slice(0,cfg.n).map(k=>pointN(k,p))),r=document.createElement('div');r.className='qr th';[...PNAME,'다 섞기'].forEach((x,i)=>{const b=document.createElement('button'),n=PART[i]?N(i):0,ok=PART[i]&&n===PART[i].length;b.className='qb'+(ok?' ok':'')+((cur?.m|0)===i?' on':'');const a=document.createElement('b'),c=document.createElement('span'),m=document.createElement('small');a.textContent=x;c.textContent=PSUB[i]||'골고루';m.textContent=PART[i]?ok?'★':n+'/'+PART[i].length:'도전';b.append(a,c,m);b.onclick=()=>{cfg[dy?'dy':'pt']={m:i};mem.set('cfg',cfg);snd('tok');studyUI()};r.append(b)});dfUI(w);w.append(r);return}
  if(G.sp.id==='past'){const s=document.createElement('div');s.className='seg tn';['셋 다','어제만','매일만','내일만'].forEach((x,i)=>{const b=document.createElement('button');b.textContent=x;b.setAttribute('aria-pressed',(cfg.tense|0)===i);b.onclick=()=>{cfg.tense=i;mem.set('cfg',cfg);snd('tok');studyUI()};s.append(b)});w.append(s);dfUI(w)}
  const d=document.createElement('div');d.className='gr';for(let i=0;i<cfg.n;i++){const k=kd(i),b=document.createElement('button');b.className='sub';const x=document.createElement('b');x.textContent=WHO[k].name;b.append(x,GRADE[cfg.grade[k]]);b.onclick=()=>{cfg.grade[k]=cfg.grade[k]%5+1;mem.set('cfg',cfg);snd('tok');studyUI()};d.append(b)}w.append(d);const p=document.createElement('p');p.textContent=G.sp.id==='past'?'이름을 누르면 단계가 바뀌어요. 시간여행은 1·2학년부터 나와요. 유치원은 알파벳이 나와요':G.sp.only?'이름을 누르면 단계가 바뀌어요. 유치원은 알파벳, 1·2학년은 인사말, 레아쌤 복습은 수업 피드백으로 연습해요':'이름을 누르면 난이도가 바뀌어요. 유치원은 문제를 읽어 줘요. 과학·사회는 다니와 어른에게만 나와요';w.append(p)}
// 여행 지도: 언어와 장소 고르기
function tripUI(w){const E=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},tr=cfg.trip??={l:'en',p:0},s=E('div','','seg');for(const l in LANG){const b=E('button',LANG[l][0]);b.setAttribute('aria-pressed',tr.l===l);b.onclick=()=>{tr.l=l;mem.set('cfg',cfg);snd('tok');studyUI()};s.append(b)}w.append(s);
  let has=true;try{if(window.Voice?.has)has=Voice.has(LANG[tr.l][1])}catch{}if(!has){w.append(E('p','이 휴대폰에 '+LANG[tr.l][0]+' 목소리가 없어요. 한 번만 받으면 돼요'));const b=E('button',LANG[tr.l][0]+' 목소리 받기','sub');b.style.width='100%';b.onclick=()=>{try{Voice.install()}catch{}};w.append(b)}
  let V=[];try{V=Native.voices(LANG[tr.l][1]).split('\n').filter(Boolean)}catch{}
  if(V.length){const g=LANG[tr.l][1],nv=cfg.nv??={},at=Math.max(0,V.indexOf(nv[g])),row=E('div','','nv'),a=E('button','목소리 '+(at+1)+' 들어보기'),b=E('button','다른 목소리'),try1=()=>voice(PLACE[tr.p][tr.l][0][2],{lang:g,nat:1,rate:.95});a.onclick=try1;b.onclick=()=>{nv[g]=V[(at+1)%V.length];mem.set('cfg',cfg);studyUI();try1()};row.append(a);if(V.length>1)row.append(b);w.append(row)}
  const r=E('div','','qr tr');PLACE.forEach((p,i)=>{const n=Math.min(...cfg.who.slice(0,cfg.n).map(k=>doneSet(k,tr.l,i).length)),x=E('button','','qb'+(n>=5?' ok':'')+(i===tr.p?' on':''));x.append(E('i',p.ic),E('span',p.n),E('small',n>=5?'★':n+'/5'));x.onclick=()=>{tr.p=i;mem.set('cfg',cfg);snd('tok');studyUI()};r.append(x)});dfUI(w);w.append(r);w.append(E('p',PLACE[tr.p].ic+' '+PLACE[tr.p].n+': '+PLACE[tr.p][tr.l].map(a=>a[1]).join(' · ')))}
// 퀘스트 지도: 아이마다 어디까지 깼는지, 누르면 그 탄으로 이동
function questUI(w){const E=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};for(let i=0;i<cfg.n;i++){const k=kd(i),l=cfg.grade[k],Q=quest(k,l),d=E('div','','qd'),h=E('h3',WHO[k].name+' · 지금 '+(Q.i+1)+'탄 '+Q.q.n+' ('+Q.done+'/'+Q.total+')');d.append(h);for(const[t,a,b]of[['유치원 알파벳',0,9],['1·2학년 낱말',9,17]]){d.append(E('p',t));const r=E('div','','qr');for(let j=a;j<b;j++){const x=E('button','','qb'+(Q.clear[j]?' ok':'')+(j===Q.i?' on':''));x.append(E('b',Q.clear[j]?'★':String(j+1)),E('span',QUEST[j].n));x.setAttribute('aria-label',(j+1)+'탄 '+QUEST[j].n+(Q.clear[j]?' 깼어요':''));x.onclick=()=>{questTo(k,j);snd('tok');studyUI()};r.append(x)}d.append(r)}w.append(d)}
  w.append(E('p','칸을 누르면 그 탄부터 할 수 있어요. 별은 깬 탄이에요'))}
function look(){best=[0,0,0,0];P.start(cfg.n);show('how',innerHeight>640);if(innerHeight<=640)show('study',false);show('seeme',true);$('rGo').textContent='바로 시작'}
$('rGo').onclick=async()=>{wake();if(!REMOTE)BGM.begin(G.sp?.id);
  if(cfg.m==='touch'||(camOk&&modelOk))return play();
  $('rGo').disabled=true;try{sessionStorage.setItem('gs_next',G.sp.id)}catch{}
  try{if(!camOk){$('rS').textContent=APP?'카메라 사용을 허용해 주세요.':'카메라 사용을 허용해 주세요. 허용하면 화면이 한 번 새로 열릴 수 있어요.';if(!navigator.mediaDevices)throw Object.assign(new Error(),{name:'NotAllowedError'});await P.openCamera();camOk=true;mem.set('camok',true)}autoCam=false}
  catch(e){if(autoCam){autoCam=false;mem.set('camok',false);$('rGo').disabled=false;return ready(G.sp)}return noCam(e)}
  try{$('rS').textContent='동작인식을 준비하고 있어요. 처음 한 번만 조금 걸려요.';show('bar',true);await P.loadModel(p=>$('bar').firstElementChild.style.width=(p*100)+'%');modelOk=true;show('bar',false);$('rGo').disabled=false;if(G.state==='ready')look()}
  catch(e){console.warn(e);show('bar',false);camOk=false;P.stop();$('rGo').disabled=false;$('rGo').textContent='다시 시도';$('rS').textContent='동작인식 파일을 불러오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'}
};
function noCam(e){$('rGo').disabled=false;$('rGo').textContent='터치로 하기';
  $('rS').textContent=e.name==='NotFoundError'?'이 기기에서 카메라를 찾지 못했어요.':e.name==='NotReadableError'?'다른 앱이 카메라를 쓰고 있어요. 그 앱을 닫고 다시 들어와 주세요.':APP?'카메라가 꺼져 있어요. 휴대폰 설정 → 애플리케이션 → 이 앱 → 권한에서 카메라를 허용해 주세요.':'여기서는 카메라가 열리지 않았어요. Claude 앱 안에서는 카메라가 막혀 있으니, 이 게임 주소를 크롬에서 열어 주세요. 크롬이라면 주소창 왼쪽 버튼에서 카메라를 허용해 주세요.';
  const f=$('rGo').onclick;$('rGo').onclick=()=>{$('rGo').onclick=f;cfg.m='touch';segs();ready(G.sp)};$('rBack').addEventListener('click',()=>$('rGo').onclick=f,{once:true})}
$('rBack').onclick=()=>home();
const BONE=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
// 내 모습 위에 손을 넣을 자리를 보여 주고, 손이 잡히면 그 칸이 환해짐
function zoneUI(cv){const Z=P.cam.Z;if(!Z||!P.cam.seq)return;const c=cv.getContext('2d'),w=cv.width,h=cv.height,hk=G.v[0]?.s.hk?.()??-1,D=[[0,Math.max(0,Z.y0)*h,Z.L*w,(Z.y1-Math.max(0,Z.y0))*h,'←'],[Math.max(0,Z.x0)*w,0,(Math.min(1,Z.x1)-Math.max(0,Z.x0))*w,Z.U*h,'↑'],[Z.R*w,Math.max(0,Z.y0)*h,(1-Z.R)*w,(Z.y1-Math.max(0,Z.y0))*h,'→']];D.forEach(([x,y,a,b,t],i)=>{c.fillStyle=hk===i?'rgba(255,214,40,.75)':'rgba(255,255,255,.22)';c.strokeStyle=hk===i?'#ffd628':'#fff';c.lineWidth=3;c.beginPath();c.roundRect?c.roundRect(x+3,y+3,Math.max(4,a-6),Math.max(4,b-6),10):c.rect(x+3,y+3,a-6,b-6);c.fill();c.stroke();c.fillStyle='#fff';c.font='900 '+Math.min(34,b*.8)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x+a/2,y+b/2)});c.textBaseline='alphabetic'}
function mirror(cv,w){const v=P.cam.frame;if(!P.cam.video||!P.cam.seq)return;const h=Math.round(w*v.height/v.width);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=cv.getContext('2d');c.save();c.translate(w,0);c.scale(-1,1);c.drawImage(v,0,0,w,h);c.restore();if(cfg.n>1&&G.state==='ready'){c.font='900 '+w/22+'px sans-serif';c.textAlign='center';for(let i=0;i<cfg.n;i++){const x=w*(i+.5)/cfg.n,p=P.cam.players[i];if(i){c.fillStyle='rgba(255,255,255,.75)';c.fillRect(w*i/cfg.n-1,0,2,h)}c.fillStyle=WHO[kd(i)].c;c.fillRect(w*i/cfg.n+3,h-w/15,w/cfg.n-6,w/15);c.fillStyle='#fff';c.fillText((i+1)+' '+WHO[kd(i)].name+(p?' ✓':''),x,h-w/48)}}
  P.cam.players.forEach((p,i)=>{if(!p)return;c.strokeStyle=c.fillStyle=WHO[kd(i)].c;c.lineWidth=w/60;c.lineCap='round';for(const[a,b]of BONE){const A=p.pts[a],B=p.pts[b];if(A.s<.3||B.s<.3)continue;c.beginPath();c.moveTo(A.x*h,A.y*h);c.lineTo(B.x*h,B.y*h);c.stroke()}for(const k of[15,16]){const q=p.pts[k];c.beginPath();c.arc(q.x*h,q.y*h,w/34,0,7);c.fill()}
    c.font=`900 ${w/16}px "Noto Sans KR"`;c.textAlign='center';c.strokeStyle='#fff';c.lineWidth=w/90;const n=p.pts[0];c.strokeText(WHO[kd(i)].name,n.x*h,n.y*h-w/9);c.fillText(WHO[kd(i)].name,n.x*h,n.y*h-w/9)})}

// ── 얼굴 사진: 이 브라우저 안에만 저장
const FS=256,mkc=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c},CAP=[];
// 얼굴을 캐릭터 피부에 자연스럽게 섞기: 밝기를 맞추고, 가장자리는 피부색으로 녹이고, 캐릭터 피부색도 얼굴에 맞춤
function bake(c){const x=c.getContext('2d'),im=x.getImageData(0,0,FS,FS),d=im.data,S=[];for(let j=0;j<FS;j+=3)for(let i=0;i<FS;i+=3){const u=(i/FS-.5)*2,v=(j/FS-.5)*2;if(v<-.05||v>.5||Math.abs(u)<.28||Math.abs(u)>.62)continue;const k=(j*FS+i)*4,[a,b,e]=[d[k],d[k+1],d[k+2]];if(a>50&&a>e*1.02&&a>=b*.96)S.push([a,b,e,a+b+e])}
  let sk=[226,178,146];if(S.length>40){S.sort((p,q)=>p[3]-q[3]);const m=S.slice(S.length*.35|0,S.length*.85|0);sk=[0,1,2].map(n=>m.reduce((t,p)=>t+p[n],0)/m.length)}
  const L=sk[0]*.3+sk[1]*.59+sk[2]*.11,g=Math.max(.9,Math.min(2,192/L));sk=sk.map(q=>Math.min(250,q*g));{const w=Math.max(0,Math.min(1,(178-(sk[0]*.3+sk[1]*.59+sk[2]*.11))/50));sk=sk.map((q,n)=>q*(1-w)+[238,194,160][n]*w)}   // 그늘진 얼굴이라 너무 어두우면 기본 피부색 쪽으로
 const st=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
  for(let j=0;j<FS;j++)for(let i=0;i<FS;i++){const u=(i/FS-.5)*2,v=(j/FS-.5)*2,k=(j*FS+i)*4,q=Math.hypot(u/(.9-.2*Math.max(0,v)**2),v/.97),mix=st(.52,.92,q)*.8;for(let n=0;n<3;n++)d[k+n]=Math.min(255,d[k+n]*g)*(1-mix)+sk[n]*mix;d[k+3]=255*(1-st(.78,.99,q))}
  x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return{t,gain:g,skin:new T.Color().setRGB(sk[0]/255,sk[1]/255,sk[2]/255,T.SRGBColorSpace)}}
function wear(i,f){if(DRAWN[i]?.f)f={t:DRAWN[i].tf||f?.t,skin:SKIN[i].color.clone().set(SKIN0)};FACE[i]=f?f.t:null;if(f)SKIN[i].color.copy(f.skin);else SKIN[i].color.set(SKIN0);const q=h=>h.face&&h.face();for(const w of G.v)w.sc.traverse(q);L.forEach(q);dh?.face()}
function applyFace(){for(let i=0;i<LOOK.length;i++){if(DRAWN[i]?.f){wear(i,null);continue}if(cfg.live&&CAP[i]){wear(i,CAP[i]);continue}const u=mem.get('face'+i,null);if(!u){wear(i,null);continue}
  const im=new Image();im.onload=()=>{const c=mkc(FS);c.getContext('2d').drawImage(im,0,0,FS,FS);wear(i,bake(c));if(G.state==='home'||G.state==='boot')setTimeout(avatars,50)};im.src=u}}
let dp=0,spinA=0,dh=null;const C1=[0xe0252c,0xff7a1a,0xffc52e,0x35b84b,0x18c5c0,0x1f6bff,0x7a35e8,0xff5fae,0xf4f6fb,0x23262f],HC=[0x2b1a14,0x6b3a1e,0xc98a3a,0xf0d27a,0xd0353a,0xff7ac0,0x4a7dff,0x9a5cff,0xe8ecf5];
const DR=[['hat','모자',['없음','히어로 헬멧','왕관','고양이 헤드폰','야구모자','마법사 모자','도깨비 뿔','토끼 귀','곰돌이 모자','개구리 모자','양머리 수건','꽃 화관','공룡 모자']],['top','옷',['히어로 아머','후드티','축구 유니폼','드레스','닌자','우주복','한복','공룡 옷','멜빵바지','별 잠옷','내가 그린 옷']],['back','등',['없음','제트팩','망토','천사 날개','박쥐 날개','책가방','쌍검','요정 날개','풍선','고양이 인형']],['hair','머리 모양',['짧은 머리','긴 생머리','양갈래','똥머리','뾰족머리','단발 머리','옆가르마','곱슬머리']],['main','옷 색',C1],['sub','포인트 색',C1],['hc','머리 색',HC]];
function dress(){STYLE.cool=cfg.cool;mem.set('cfg',cfg);const K=LOOK[dp];$('dP').replaceChildren(...LOOK.map((_,i)=>{const b=document.createElement('button');b.textContent=WHO[i].name;b.setAttribute('aria-pressed',i===dp);b.onclick=()=>{dp=i;dress()};return b}));$('nick').value=K.nick||'';$('nick').placeholder=WHO[dp].name;$('fx').hidden=!mem.get('face'+dp,null);
  for(const b of $('segS').children){b.setAttribute('aria-pressed',(b.dataset.v==='1')===cfg.cool);b.onclick=()=>{cfg.cool=b.dataset.v==='1';dress()}}
  const old=[...$('dR').querySelectorAll('.opts')].map(o=>o.scrollLeft);$('dR').hidden=!cfg.cool;$('dR').replaceChildren(...DR.map(([k,l,o])=>{const d=document.createElement('div'),h=document.createElement('b'),w=document.createElement('div');h.textContent=l;w.className='opts';o.forEach((x,i)=>{const b=document.createElement('button'),col=typeof x==='number',v=col?x:i;if(col){b.className='sw';b.style.background='#'+x.toString(16).padStart(6,'0');b.setAttribute('aria-label',l+' '+(i+1))}else b.textContent=x;b.setAttribute('aria-pressed',K[k]===v);b.onclick=()=>{K[k]=v;mem.set('look'+dp,K);dress();snd('coin')};w.append(b)});d.append(h,w);return d}));[...$('dR').querySelectorAll('.opts')].forEach((o,i)=>o.scrollLeft=old[i]||0);
  if(dh)lobby.remove(dh);dh=hero(dp,1);dh.position.set(0,.05,1.6);lobby.add(dh);cast();L.forEach(h=>h.visible=false)}
$('nick').oninput=e=>{LOOK[dp].nick=e.target.value.trim().slice(0,6);mem.set('look'+dp,LOOK[dp]);$('dP').children[dp].textContent=WHO[dp].name};
$('rnd').onclick=()=>{for(const[k,,o]of DR){const i=Math.random()*o.length|0;LOOK[dp][k]=typeof o[i]==='number'?o[i]:i}mem.set('look'+dp,LOOK[dp]);dress();snd('good')};
// 그림판: 그린 얼굴과 옷을 바로 캐릭터에 입혀 보여 줌
function shoot1(k,z){const p=pr;rd.setPixelRatio(1);rd.setSize(240,300,false);const sc=world(),h=hero(k,1);sc.sun.castShadow=false;sc.background=new T.Color(0xcfe9ff);h.arm(0,-1,.7,.2,1);h.arm(1,1,.7,.2,1);h.rotation.y=z==='b'?Math.PI*.9:z==='a'?-.12:0;sc.add(h);shoot(sc,{cam:z==='f'?[0,2.1,4.1,0,1.95,0,.3]:[0,1.6,5.2,0,1.35,0,.3]},{x:0,y:0,w:240,h:300},240,300);const u=$('gl').toDataURL('image/jpeg',.88);kill(sc);pr=p;fit();return u}
const DW=initDraw({mem,snd:k=>snd(k),shoot1,wear,name:k=>WHO[k].name,done:()=>{applyFace();dress()}});DW.load().then(()=>{cast();setTimeout(avatars,120)});$('drGo').onclick=()=>{wake();if(!cfg.cool){cfg.cool=true;dress()}DW.open(dp)};
const cut={im:null,i:0,x:0,y:0,z:1};
function drawCut(){const c=$('cut'),x=c.getContext('2d'),S=300,k=S/Math.min(cut.im.width,cut.im.height)*cut.z,w=cut.im.width*k,h=cut.im.height*k;cut.x=Math.max(-(w-S)/2,Math.min((w-S)/2,cut.x));cut.y=Math.max(-(h-S)/2,Math.min((h-S)/2,cut.y));x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(cut.im,(S-w)/2+cut.x,(S-h)/2+cut.y,w,h)}
$('ff').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('fMsg').textContent='';try{cut.im=await createImageBitmap(f)}catch{$('fMsg').textContent='이 사진은 열 수 없어요. 다른 사진으로 해 주세요.';return}Object.assign(cut,{i:dp,x:0,y:0,z:1});$('zoom').value=1;show('faces',true);drawCut()};$('fx').onclick=()=>{mem.set('face'+dp,null);applyFace();FACE[dp]=null;dress()};
$('zoom').oninput=e=>{cut.z=+e.target.value;drawCut()};
{let p=null;const c=$('cut');c.onpointerdown=e=>{p=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!p)return;const k=300/c.clientWidth;cut.x+=(e.clientX-p[0])*k;cut.y+=(e.clientY-p[1])*k;p=[e.clientX,e.clientY];drawCut()};c.onpointerup=c.onpointercancel=()=>p=null}
$('cutOk').onclick=()=>{const o=document.createElement('canvas');o.width=o.height=256;o.getContext('2d').drawImage($('cut'),0,0,256,256);mem.set('face'+cut.i,o.toDataURL('image/jpeg',.88));show('faces',false);applyFace();$('fx').hidden=false;if(!mem.get('face'+cut.i,null))$('fMsg').textContent='이 브라우저가 저장을 막고 있어요. 크롬에서 열어 주세요.'};
$('cutNo').onclick=()=>show('faces',false);
$('bFace').onclick=()=>{wake();G.state='dress';show('home',false);show('closet',true);dress()};$('dOk').onclick=()=>{lobby.remove(dh);dh=null;cast();show('closet',false);segs();home()};
// ── 얼굴 인식: 준비 화면에서 정면을 본 가장 또렷한 순간을 골라 캐릭터 얼굴로 씀. 저장도 전송도 하지 않음
let faceT=0,best=[0,0,0,0];const q48=mkc(48),x48=q48.getContext('2d',{willReadFrequently:true});
function scanFace(){if(!cfg.live||cfg.m!=='cam'||!P.cam.on||P.cam.seq===faceT)return;faceT=P.cam.seq;const v=P.cam.frame,asp=v.width/v.height;let one=false;
  for(let n=0;n<cfg.n&&!one;n++){const i=(n+faceT)%cfg.n,pl=P.cam.players[i],k=kd(i);if(DRAWN[k]?.f){best[i]=1;continue}if(!pl||pl.pts===scanFace['p'+i])continue;scanFace['p'+i]=pl.pts;if(G.state!=='ready'&&best[i]>.45)continue;
    const p=pl.pts;if([0,2,5,9,10].some(z=>p[z].s<.7))continue;const ex=(p[2].x+p[5].x)/2,ey=(p[2].y+p[5].y)/2,mx=(p[9].x+p[10].x)/2,my=(p[9].y+p[10].y)/2,m=Math.hypot(mx-ex,my-ey),ed=p[5].x-p[2].x;
    if(m<.008||ed<m*.55||ed>m*1.9)continue;const a=Math.atan2(p[5].y-p[2].y,ed);if(Math.abs(a)>.5)continue;
    const tn=Math.abs(p[0].x-(ex+(mx-ex)*.55))/ed,cx=ex+(mx-ex)*.27,cy=ey+(my-ey)*.27,rr=Math.max(m*1.68,ed*1.16);if([15,16,19,20].some(z=>Math.hypot(p[z].x-cx,p[z].y-cy)<rr*1.15))continue;   // 손이 얼굴을 가리면 건너뜀
    const put1=(x,N)=>{x.setTransform(1,0,0,1,0,0);x.fillStyle='#d9ab8a';x.fillRect(0,0,N,N);x.translate(N/2,N/2);x.scale(N/2/rr,N/2/rr);x.rotate(-a);x.translate(-cx,-cy);x.translate(asp,0);x.scale(-1,1);x.drawImage(v,0,0,asp,1);x.setTransform(1,0,0,1,0,0)};
    put1(x48,48);const d=x48.getImageData(0,0,48,48).data;let sh=0,lu=0,sk=0;for(let j=8;j<40;j++)for(let q=8;q<40;q++){const z=(j*48+q)*4,l=d[z+1];sh+=Math.abs(l-d[z+5])+Math.abs(l-d[z+193]);lu+=l;const A=d[z],B=d[z+1],C=d[z+2];if(A>58&&A>=B&&A>C*1.08&&A-C>10&&Math.max(A,B,C)-Math.min(A,B,C)<120)sk++}lu/=1024;if(sk<480)continue;   // 머리카락이나 벽이면 버림
    sh=sh/1024/Math.max(30,lu);
    const sc=Math.max(0,1-tn*4)*.45+Math.min(1,rr*v.height/70)*.25+Math.min(1,sh/.13)*.2+(1-Math.abs(a)*2)*.1;if(sc<=best[i]+.015)continue;
    one=true;const c=mkc(FS);put1(c.getContext('2d'),FS);CAP[k]?.t.dispose();CAP[k]=bake(c);best[i]=sc;wear(k,CAP[k]);if(G.state!=='ready')setTimeout(()=>hudFaces(k),0)}
}
// 실시간 얼굴: 카메라에서 얼굴만 오려 캐릭터 얼굴에 계속 다시 그림. 저장하지 않음
const LV=[],NF=192;let lvT=0;const veil=(()=>{const c=mkc(NF),x=c.getContext('2d'),g=x.createRadialGradient(NF/2,NF/2,NF*.36,NF/2,NF/2,NF*.495);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,NF,NF);return c})();
function liveFaces(){if(!cfg.live||!cfg.rt||cfg.m!=='cam'||!P.cam.on||P.cam.seq===lvT)return;lvT=P.cam.seq;const f=P.cam.frame,asp=f.width/f.height;
  for(let i=0;i<cfg.n;i++){const pl=P.cam.players[i],k=kd(i),cap=CAP[k];if(DRAWN[k]?.f||!pl||Math.abs(pl.yaw||0)>1.15)continue;const p=pl.pts;if([0,2,5].some(z=>p[z].s<.5)||p[9].s<.4||p[10].s<.4)continue;
    const ex=(p[2].x+p[5].x)/2,ey=(p[2].y+p[5].y)/2,mx=(p[9].x+p[10].x)/2,my=(p[9].y+p[10].y)/2,q=Math.hypot(mx-ex,my-ey),ed=Math.abs(p[5].x-p[2].x),sw=Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y);if(q<.006)continue;
    let a=Math.atan2(ex-mx,my-ey);if(Math.abs(a)>1.1)continue;const T0={x:ex+(mx-ex)*.27,y:ey+(my-ey)*.27,r:Math.max(q*1.68,ed*1.16,sw*.24),a};
    let L=LV[k];if(!L){L=LV[k]={c:mkc(NF),raw:mkc(96)};L.x=L.c.getContext('2d');L.rx=L.raw.getContext('2d');L.t=new T.CanvasTexture(L.c);L.t.colorSpace=T.SRGBColorSpace;L.t.anisotropy=4}
    const far=!L.g||Math.hypot(L.g.x-T0.x,L.g.y-T0.y)>T0.r*1.5||L.i!==i;if(far)L.g=T0;else for(const z in T0)L.g[z]+=(T0[z]-L.g[z])*(z==='r'?.25:.65);L.i=i;const g=L.g;
    const cut=(x,N,R)=>{x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.fillStyle=cap?'#'+cap.skin.getHexString():'#d9ab8a';x.fillRect(0,0,N,N);x.translate(N/2,N/2);x.scale(N/2/R,N/2/R);x.rotate(-g.a);x.translate(-g.x,-g.y);x.translate(asp,0);x.scale(-1,1);x.drawImage(f,0,0,asp,1);x.setTransform(1,0,0,1,0,0)};
    const x=L.x,b=cap?.gain>1.06?cap.gain:0;if(b)x.filter=`brightness(${Math.min(1.8,b).toFixed(2)})`;cut(x,NF,g.r);x.filter='none';
    if(cap){const h=cap.skin.getHexString();if(L.h!==h){L.h=h;L.ring=mkc(NF);const y=L.ring.getContext('2d'),G2=y.createRadialGradient(NF/2,NF/2,NF*.27,NF/2,NF/2,NF*.46);G2.addColorStop(0,'#'+h+'00');G2.addColorStop(1,'#'+h+'cc');y.fillStyle=G2;y.fillRect(0,0,NF,NF)}x.drawImage(L.ring,0,0)}
    x.globalCompositeOperation='destination-in';x.drawImage(veil,0,0);x.globalCompositeOperation='source-over';L.t.needsUpdate=true;
    if(FACE[k]!==L.t)wear(k,{t:L.t,skin:cap?cap.skin:SKIN[k].color.clone()});
    if(G.state==='play'||G.state==='count'){cut(L.rx,96,g.r*1.45);if(NET.on&&NET.face){if(!L.sm){L.sm=mkc(112);L.sx=L.sm.getContext('2d')}cut(L.sx,112,g.r)}for(const v of G.v)for(const o of v.bub||[])if(o.k===k)o.c.getContext('2d').drawImage(L.raw,0,0,96,96)}}
}
const okFace=()=>!cfg.live||best.slice(0,cfg.n).every(b=>b>.45);
function hudFaces(only){for(const v of G.v)for(const b of v.bub||[]){if(only!=null&&b.k!==only)continue;const a=new Image(),x=b.c.getContext('2d');a.onload=()=>x.drawImage(a,0,0,96,96);shotAV(b.k);if(AV[b.k])a.src=AV[b.k]}}
// ── 전체화면
const full=()=>{const d=document,e=d.documentElement;if(d.fullscreenElement)return d.exitFullscreen();e.requestFullscreen?.({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape').catch(()=>{}),()=>{toast('여기서는 전체화면이 안 돼요. 크롬에서 열어 주세요.')})};
for(const i of['bFull','pFull']){$(i).onclick=full;$(i).hidden=APP||!document.documentElement.requestFullscreen}
// ── 놀이기구 사진: 그 순간의 캐릭터와 진짜 모습. 앨범은 게임을 나가면 사라짐
function shotPic(v,label){const p=pr,W=640,H=360;rd.setPixelRatio(1);rd.setSize(W,H,false);shoot(v.sc,{view:v.s.selfie},{x:0,y:0,w:W,h:H},W,H);const a={label,img:$('gl').toDataURL('image/jpeg',.88)};pr=p;fit();shoot(v.sc,v.s,v.rect,innerWidth,innerHeight);
  const f=P.cam.frame;if(cfg.m==='cam'&&P.cam.on&&f.width){const c=document.createElement('canvas'),k=Math.min(1,720/Math.max(f.width,f.height));c.width=f.width*k;c.height=f.height*k;const x=c.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(f,0,0,c.width,c.height);a.cam=c.toDataURL('image/jpeg',.88)}
  G.album.push(a);const l=$('flash');l.classList.remove('go','soft');void l.offsetWidth;if(v.s.softFlash)l.classList.add('soft');l.classList.add('go');snd('shot');if(autoPhoto())savePhoto(a.img,phName(a.label))}
function scream(label){const f=P.cam.frame;if(cfg.m!=='cam'||!P.cam.on||!f.width||G.album.length>=4)return;const c=document.createElement('canvas'),k=Math.min(1,720/Math.max(f.width,f.height));c.width=f.width*k;c.height=f.height*k;const x=c.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(f,0,0,c.width,c.height);G.album.push({label,cam:c.toDataURL('image/jpeg',.88)})}
function albumUI(){const w=$('album'),A=G.album||[];w.replaceChildren(...A.map(a=>{const d=document.createElement('figure'),r=document.createElement('div'),t=document.createElement('figcaption');for(const u of[a.img,a.cam])if(u){const i=new Image();i.src=u;i.alt=a.label;i.onclick=()=>{$('bigpic').firstElementChild.src=u;show('bigpic',true)};r.append(i)}t.textContent=a.label;d.append(r,t);return d}));w.hidden=!A.length;$('snap').hidden=!!A.length}
// ── 📸 찰칵 사진: 기기에만 저장 (외부로 보내지 않음). 준비 화면의 토글로 자동 저장을 켜고 끔 — 기본 OFF, gs_autosave_photo 에 기억
const autoPhoto=()=>!!mem.get('autosave_photo',false);
const phName=x=>'몽글운동회_'+String(x||'찰칵').replace(/[\\/:*?"<>|]+/g,'').replace(/\s+/g,'_').slice(0,24)+'_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.png';
function savePhoto(url,name,cb){      // 사진을 PNG 로 바꿔 기기에 저장 (안 되면 원본 그대로)
  const go=(href,rev)=>{try{const a=document.createElement('a');a.href=href;a.download=name;a.style.display='none';document.body.append(a);a.click();setTimeout(()=>{a.remove();if(rev)setTimeout(()=>URL.revokeObjectURL(href),5000);cb&&cb()},650)}catch(e){cb&&cb()}};
  if(!url)return cb&&cb();
  try{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);c.toBlob(b=>b?go(URL.createObjectURL(b),1):go(url),'image/png')}catch(e){go(url)}};im.onerror=()=>go(url);im.src=url}catch(e){go(url)}
}
function photoUI(){if(!$('rPh'))return;const on=autoPhoto();$('rPh').textContent=on?'📸 찰칵 사진 자동 저장: 켜짐 (찍는 대로 기기에 저장)':'📸 찰칵 사진 자동 저장: 꺼짐 (끝나고 한 번에 저장)';$('rPh').setAttribute('aria-pressed',on)}
$('rPh').onclick=()=>{wake();snd('tok');mem.set('autosave_photo',!autoPhoto());photoUI();toast(autoPhoto()?'📸 찰칵 사진을 기기에 자동 저장해요 (외부 전송 없음)':'📸 자동 저장을 껐어요. 끝나고 한 번에 저장할 수 있어요')};
function saveAllPhotos(){
  const L=[...(G.album||[])].map(a=>[a.img,phName(a.label)]);const s=$('snap');if(s&&s.src&&s.src.startsWith('data:'))L.push([s.src,phName('기념사진')]);
  if(!L.length)return toast('저장할 사진이 없어요');toast('📸 사진 '+L.length+'장을 저장해요. 브라우저가 한 장씩 물어보면 허용해 주세요');
  let i=0;const nx=()=>{if(i>=L.length)return;const[u,nm]=L[i++];savePhoto(u,nm,nx)};nx();
}
$('eSave').onclick=()=>{wake();snd('tok');saveAllPhotos()};
$('bigpic').onclick=()=>show('bigpic',false);
// ── 끝난 뒤 기념사진
let stu=null;function snapshot(w){const sc=world(),night=G.sp.park||G.sp.coop,n=cfg.n;sc.background=new T.Color(night?(G.sp.mood==='dread'?0x10222c:G.sp.mood==='cozy'?0x8fdc9a:G.sp.id==='lava'?0xff8a3d:0x5a1fb0):0xffc445);
  for(let i=0;i<40;i++)put(sc,'b',new T.MeshBasicMaterial({color:[0xff3d9a,0xffe45a,0x35e0ff,0xffffff][i%4]}),[(i*37%100)/10-5,(i*53%60)/10-.6,-2.5-(i%4)],[.12,.12+.1*(i%3),.05],[0,0,i]);
  const g=[];for(let i=0;i<n;i++){const h=hero(kd(i),1);h.position.set((i-(n-1)/2)*(n>2?1.9:2.3),0,0);const lose=w===9||w>=0&&w!==i;for(let k=0;k<2;k++)h.arm(k,(k?1:-1)*(lose?.75:1.05),lose?.9:2.75,.4,1);h.b.rotation.z=(i%2?-1:1)*.08;sc.add(h)}
  if(night&&G.sp.id==='coast'){put(sc,rbox(n*2+.7,1.1,.5,.4),0xf0452f,[0,.45,1]);put(sc,'c',0xffc52e,[0,1.12,1.1],[.07,n*2+.3,.07],[0,0,Math.PI/2])}
  const p=pr,W=480,H=300;rd.setPixelRatio(1);rd.setSize(W,H,false);shoot(sc,{cam:[0,1.9,[4.6,5.7,6.2,7.2][n-1],0,1.75,0,[.42,.42,.5,.58][n-1]]},{x:0,y:0,w:W,h:H},W,H);const u=$('gl').toDataURL('image/jpeg',.9);kill(sc);pr=p;fit();return u}

// ── 다른 게임(몽글몽글타운 같은) 안에서 iframe으로 열렸을 때만 쓰는 것: 나가기 단추, 결과 알리기, 게임 골라 열기
const HOST=window.parent!==window;function tell(t,o){if(HOST)try{window.parent.postMessage({sports:t,...o},'*')}catch{}}
if(HOST){$('bOut').onclick=()=>{P.stop();tell('close')};addEventListener('message',e=>{const q=e.source===window.parent&&e.data?.sportsSet,s=q&&SPORTS.find(x=>x.id===q.game);if(!s||G.state!=='home'&&G.state!=='boot')return;wake();show('boot',false);home();ready(s)})}
// ── 진행
function play(){G.album=[];show('bigpic',false);const sp=G.sp;drop();build(sp,cfg.n);hudFaces();show('ready',false);show('end',false);show('play',true);show('home',false);show('pip',cfg.m==='cam');$('pip').classList.toggle('zn',!!sp.pick);$('pip').classList.toggle('sm',!!sp.study&&!sp.pick);G.state='count';G.t=0;G.cd=3.6;G.n=-1;G.goalOk=false;G.scT=0;G.rkT=0;ST.length=0;P.center();$('count').textContent='';if(!REMOTE)BGM.begin(sp.id);
  try{sessionStorage.removeItem('gs_next');navigator.wakeLock?.request('screen').then(l=>lock=l,()=>{})}catch{}}
function home(){G.state='home';G.back='';show('pals',false);cfg.g=0;cfg.who=[...cfg.pick];cfg.n=cfg.who.length;G.album=[];$('album').replaceChildren();$('eSave').hidden=true;show('bigpic',false);applyFace();paint();drop();P.stop();camOk=false;show('home',true);showCats();if(QUIZ)$('peO').hidden=false;show('ready',false);show('play',false);show('end',false);try{sessionStorage.removeItem('gs_next');lock?.release()}catch{}}
function finish(){G.state='end';show('team',false);const sp=G.sp,S=G.v[0].s,q=sp.coop?null:team(),a=q?q.sum:Math.floor(S.score),fin=S.end?.(),k='fam_'+sp.id+cfg.l+cfg.n,old=mem.get(k,sp.coop?mem.get('best_'+sp.id+cfg.l+cfg.n,0):0);if(a>old)mem.set(k,a);
  const all=q&&sp.race&&a>=q.goal;$('eT').textContent=fin?fin.title:q?(all?(cfg.n>1?'모두 함께 도착':'도착'):a>=q.goal*1.5?'목표보다 훨씬 많이 했어요':a>=q.goal?'목표 달성':a>=q.goal*.6?'거의 다 왔어요':'몸풀기 성공'):'무대 성공';
  const RK=ranks(),rk=RK.length>1&&RK[0].sc>0,base=fin?fin.rows.filter(r=>!(rk&&RK.some(x=>x.n===r[0]))):q?[[cfg.n>1?'다 합쳐서':'내 점수',a+sp.unit],...(all?[['걸린 시간',Math.ceil(G.t)+'초']]:[])]:[['다 합쳐서',a+'점'],['연 문',S.rooms+' / 4']];
  if(NET.on&&sp.coop&&!sp.venue&&cfg.n>1)for(const p of NET.peers.values())if(p.s.g===sp.id)base.push(['친구 '+p.n,p.s.sc+(sp.unit||'점')]);
  if(QUIZ&&S.star){const z=S.star();cfg.who.forEach((k,i)=>{PT.addStar(k,z[i]);base.push([(cfg.n>1?WHO[k].name+' ':'')+'번 별','⭐ '+z[i]+'개'])})}
  table([...(rk?RK.map(x=>[x.r+'등 '+x.n,x.sc+x.u+(x.fin&&x.fin<999?' · '+Math.ceil(x.fin)+'초':''),x.aw||'',x.r]):[]),...base,...(rk||sp.study?[]:awards())]);if(rk&&!fin?.win){const f=RK.filter(x=>x.r===1);$('eT').textContent=f.length>1?'공동 1등! '+f.map(x=>x.n).join(', '):'1등 '+f[0].n+'!'}
  tell('end',{game:sp.id,score:a,best:a>old,players:RK.map(x=>({name:x.n,score:x.sc,rank:x.r}))});$('eS').textContent=(fin?.note?fin.note+' · ':'')+(a>old?(old?'지난번 우리 기록을 넘었어요':'첫 기록이에요'):'우리 최고 기록 '+old+(sp.unit||'점'))+(cfg.m==='cam'?' · 양손을 들고 있으면 이어서 해요':'');snd('win');$('snap').src=snapshot(-1);albumUI();$('eSave').textContent='📸 방금 찍힌 사진 한 번에 저장 ('+((G.album?.length||0)+1)+'장)';$('eSave').hidden=false;$('eAgain').textContent=groups().length>1?'다음 차례: '+groups()[(cfg.g+1)%groups().length].map(i=>WHO[i].name).join(', '):'한 판 더';$('eHome').textContent=G.back?'마을로 돌아가기':'다른 종목';show('end',true);G.hold=0;G.endT=0}
function again(){wake();if(NET.on&&!G.back)N.send({t:'go',id:G.sp.id});if(team2(true)&&groups().length>1){const s=G.sp;P.cam.on&&(best=[0,0,0,0]);drop();ready(s)}else play()}$('eAgain').onclick=again;$('eHome').onclick=()=>{if(G.back){const t=SPORTS.find(x=>x.id===G.back);G.back='';drop();G.sp=t;wipe(t.c,play)}else home()};$('back').onclick=home;

// 앱의 뒤로 가기 버튼. 처리했으면 true
// ── 몬스터 펫
let pk=3,want=null,opts=[],pTab='food',pBusy=0;const PP=()=>PT.pet(pk);
function petShot(p,w=360,sq){const o=pr;rd.setPixelRatio(1);rd.setSize(w,w,false);const sc=world();sc.sun.castShadow=false;sc.background=new T.Color(sq?0xffe9b8:0xbfe8ff);const m=PT.model(p),z=.72+PT.level(p)*.035;m.scale.setScalar(z);m.rotation.y=-.12;sc.add(m);put(sc,'c',0x9adf8a,[0,-2.1,0],[3.4,.3,3.4]);shoot(sc,{cam:[0,.35,6.6,0,.12,0,.42]},{x:0,y:0,w,h:w},w,w);const u=$('gl').toDataURL('image/jpeg',.9);kill(sc);pr=o;fit();return u}
function petDraw(j){const p=PP();$('peI').src=petShot(p);if(j){$('peI').classList.remove('hop');void $('peI').offsetWidth;$('peI').classList.add('hop')}petBtn()}
function petBtn(){if(!QUIZ)return;const k=cfg.pick[0],p=PT.pet(k);$('peS').textContent='⭐'+p.s;$('peB').src=petShot(p,150,1)}
const talkE=(s,r=.8)=>voice(s,{lang:'en-US',rate:r});
function petAsk(){const l=[...PT.FOOD].sort(()=>Math.random()-.5);want=l[0];opts=l.slice(0,3).sort(()=>Math.random()-.5);want.t=0;const p=PP();$('peQ').textContent=p.s?'"I want '+want[3]+'!"':'별이 없어요. 문제를 맞히면 별이 생겨요';if(p.s)talkE('I want '+want[3]+'.')}
function petUI(m){const p=PP(),E=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},L=PT.level(p);if(m!=null)$('peM').textContent=m;$('peN').textContent=WHO[pk].name+'의 '+KIND_(p.q)+' · '+L+'살';$('peC').textContent='⭐ '+p.s;$('peG').firstChild.style.width=(L>=10?100:p.f%5*20)+'%';
  $('peW').replaceChildren(...LOOK.map((_,k)=>{const b=E('button',WHO[k].name,'sub');b.setAttribute('aria-pressed',k===pk);b.onclick=()=>{pk=k;want=null;petDraw();if(pTab==='food')petAsk();petUI('')};return b}));
  $('peT').replaceChildren(...[['food','밥 주기'],['wear','꾸미기'],['who','친구 바꾸기']].map(([v,t])=>{const b=E('button',t);b.setAttribute('aria-pressed',v===pTab);b.onclick=()=>{pTab=v;snd('tok');if(v==='food')petAsk();petUI('')};return b}));
  show('peQ',pTab==='food');const B=$('peL');if(pTab==='food')B.replaceChildren(...(p.s&&want?opts:[]).map(f=>{const b=E('button','','sub');b.append(E('i',f[2]),E('b',f[0]));b.onclick=()=>petFeed(f);return b}));
  else if(pTab==='wear')B.replaceChildren(...PT.WEAR.map(([w,k,c])=>{const own=p.own.includes(w),on=p.on.includes(w),b=E('button','','sub'+(on?' fon':''));b.append(E('b',w),E('small',k),E('small',own?(on?'벗기':'입기'):'⭐'+c));b.onclick=()=>{const q=PP();talkE(w);if(!own){if(q.s<c)return petUI('별이 '+(c-q.s)+'개 더 있으면 살 수 있어요');q.s-=c;q.own.push(w);q.on.push(w);snd('win')}else{q.on=on?q.on.filter(x=>x!==w):[...q.on,w];snd('tok')}PT.save(pk,q);petDraw(1);petUI(own?'':w+'! '+k+' 샀어요')};return b}));
  else B.replaceChildren(...PT.mons().map(q=>{const b=E('button','','sub'+(q===p.q?' fon':''));b.append(E('b',KIND_(q)));b.onclick=()=>{const x=PP();x.q=q;PT.save(pk,x);snd('ok');petDraw(1);petUI('말하기 게임에서 배부르게 해 준 몬스터를 데려올 수 있어요')};return b}))}
function petFeed(f){if(pBusy)return;const p=PP();if(!p.s||!want)return;if(f!==want){want.t++;snd('tok');petUI('그건 '+f[0]+', '+f[1]+'예요. 다시 들어 보세요');talkE((want.t>1?want[0]+'. ':'')+'I want '+want[3]+'.',.7);return}
  const l0=PT.level(p);p.s--;p.f++;PT.save(pk,p);pBusy=1;const w=want;for(let i=0;i<4;i++)setTimeout(()=>eat(EATS[w[0]]||'crisp',i),i*(EATS[w[0]]==='slurp'?620:400));petDraw(1);const up=PT.level(p)>l0;petUI(up?PT.level(p)+'살이 됐어요! 조금 더 커졌어요':'냠냠! '+w[0]+' = '+w[1]);if(up)snd('win');setTimeout(()=>{talkE('Yummy! Thank you!');setTimeout(()=>{pBusy=0;if(!$('pet').hidden&&pTab==='food'){petAsk();petUI()}},1900)},1400)}
const KIND_=q=>PT.kind(q),EATS={apple:'fresh',banana:'soft',milk:'slurp',bread:'soft',pizza:'chewy',cookie:'crisp',egg:'soft',water:'slurp',cake:'soft',orange:'juicy','ice cream':'soft',juice:'slurp',strawberry:'juicy',candy:'glass',chicken:'crisp',grapes:'juicy'};
if(QUIZ){$('peO').hidden=false;$('peO').onclick=()=>{wake();snd('tok');pk=cfg.pick[0];pTab='food';petDraw();petAsk();petUI('');show('pet',true)};$('peX').onclick=()=>{show('pet',false);petBtn()};$('peQ').onclick=()=>want&&talkE('I want '+want[3]+'.',.7)}
function reaUI(m){if(m!=null)$('reM').textContent=m;const A=LOG.all(),E=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};$('reL').replaceChildren(...A.map((r,i)=>[r,i]).reverse().map(([r,i])=>{const d=E('details'),s=E('summary',r.d+' · 문장 '+r.pairs.length+'개, 발음 '+r.words.length+'개');d.open=i===A.length-1;d.append(s);if(r.words.length)d.append(E('p','발음: '+r.words.join(', ')));
    for(const p of r.pairs){const w=E('div','','rp');if(p.x)w.append(E('span','❌ '+p.x));w.append(E('b','✅ '+p.ok));const k=E('input');k.value=p.ko;k.maxLength=60;k.placeholder='한국어 뜻 (안 적어도 돼요)';k.onchange=()=>{p.ko=k.value.trim();LOG.save(A)};w.append(k);d.append(w)}
    const x=E('button','이 메시지 지우기','sub');let c=0;x.onclick=()=>{if(!c){c=1;x.textContent='한 번 더 누르면 지워져요';return}LOG.save(A.filter(q=>q!==r));reaUI('지웠어요')};d.append(x);return d}))}
$('reG').onclick=()=>{const r=LOG.add($('reT').value,koOf);if(!r)return reaUI('문장을 못 찾았어요. ❌ ✅ 가 들어 있는 메시지를 통째로 붙여 주세요');$('reT').value='';snd('win');reaUI('문장 '+r.pairs.length+'개와 발음 단어 '+r.words.length+'개를 넣었어요. 레아쌤 복습에 바로 나와요')};$('reX').onclick=()=>show('rea',false);
$('inf').onclick=()=>show('cred',true);$('crX').onclick=()=>show('cred',false);
window.appBack=()=>{if(!$('cred').hidden){$('crX').click();return true}if(!$('pet').hidden){$('peX').click();return true}if(!$('rea').hidden){$('reX').click();return true}if(!$('songs').hidden){$('sOk').click();return true}if(!$('net').hidden){$('nX').click();return true}if(!$('bigpic').hidden){show('bigpic',false);return true}if(!$('faces').hidden){$('cutNo').click();return true}if(G.state==='dress'){$('dOk').click();return true}if(G.state==='deco'){$('dcX').click();return true}if(['ready','play','count','end'].includes(G.state)){home();return true}return false};
// 다른 앱으로 넘어가면 카메라를 끄고 첫 화면으로
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{ac?.suspend();window.Voice?.stop();window.speechSynthesis?.cancel()}catch{}if(cfg.m==='cam'&&P.cam.video&&!['home','boot','dress','deco'].includes(G.state))home()}else try{ac?.resume()}catch{}});
// ── 매 프레임
let deckY=0,last=performance.now(),T0=0,slow=0;
function step(dt,now){
  T0+=dt;const W=innerWidth,H=innerHeight;P.tick(now);scanFace();liveFaces();music();netStep(now);
  if(G.state==='dress'){const side=W>=H;spinA+=dt;dh.rotation.y=Math.sin(spinA*.7)*Math.PI*.95;dh.arm(0,-1,1.1+Math.sin(spinA*2)*.12,.35,.3);dh.arm(1,1,2.4+Math.sin(spinA*5)*.2,.3,.3);lr.tick(T0+=0,dt);shoot(lobby,[0,2.1,6.3,0,1.55,0,.3],side?{x:0,y:0,w:Math.ceil(W*.46)+26,h:H}:{x:0,y:0,w:W,h:Math.ceil(H*.42)+26},W,H);return}
  if(G.state==='deco'){decoCam();for(const g of DC.g)g.tk?.(T0);const q=DC.sel;DC.ring.position.set(q?q.position.x:0,q?.12:-9,q?q.position.z:0);if(q)DC.ring.scale.setScalar(DECO[q.it.k].r*(1.05+Math.sin(T0*6)*.05));rd.setViewport(0,0,W,H);rd.setScissor(0,0,W,H);rd.setScissorTest(true);rd.render(DC.sc,cam3);return}
  if(G.state==='home'||G.state==='ready'||G.state==='boot'){
    L.forEach((h,i)=>{const on=!QUIZ||G.state!=='home'||cfg.who.includes(i),a=T0*3.2+i*1.6,x=(i-(L.length-1)/2)*Math.min(QUIZ?1.55:1.9,6.2/L.length);h.visible=true;h.hop=Math.max(0,(h.hop||0)-dt*1.7);const jp=Math.sin(Math.min(1,h.hop)*Math.PI)*.75;h.position.x=x;h.position.z+=((on?1.2:-.9)-h.position.z)*Math.min(1,dt*7);h.position.y=.05+jp+(on?Math.abs(Math.sin(a))*.14:0);h.rotation.y=Math.min(1,h.hop)*Math.PI*2*(on?1:0);h.b.rotation.z=on?Math.sin(a)*.07:0;
      if(on){h.arm(i%2,(i%2?1:-1)*.95,2.5+Math.sin(a*2)*.3,.3,.3);h.arm(i%2?0:1,(i%2?-1:1)*.75,1.05,.6,.3)}else for(let k=0;k<2;k++)h.arm(k,(k?1:-1)*.72,.75,.25,.2)});lr.tick(T0,dt);
    if(logo){logo.visible=G.state==='boot';if(logo.visible){const pt=W<H,k=pt?.8:1;logo.scale.setScalar(k);logo.position.set(0,pt?6.1:4.75,pt?.4:-.6);logo.rotation.set(-.06+Math.sin(T0*1.1)*.05,Math.sin(T0*.8)*.26,0);logo.children.forEach((l,i)=>{const q=Math.max(0,Math.min(1,(T0-logo.t0)*1.7-i*.13)),b=q<1?1-Math.pow(1-q,3)*Math.cos(q*9):1;l.position.y=l.y0+(1-b)*6+Math.sin(T0*3+i*.7)*.05})}}
    const top=G.state==='home'?Math.max(120,(deckY||=$('deck').getBoundingClientRect().top)+30):H,r={x:0,y:0,w:W,h:top},port=W<top;
    shoot(lobby,G.state==='home'?[0,2.6,port?8.4:7.4,0,port?1.9:1.6,0,.45]:[0,2.7,8.8,0,G.state==='boot'?(port?2.7:2.9):2.3,0,.46],r,W,H);if(G.state==='home')deckY=0;
    if(G.state==='ready'&&P.cam.on){mirror($('seeme'),420);const n=P.cam.players.filter(Boolean).length,ok=n>=cfg.n;seen=ok?seen+dt:0;const got=okFace();$('rS').textContent=ok?(got?(P.cam.players.some((p,i)=>i<cfg.n&&p&&!p.legs)?'곧 시작! 한 걸음 뒤로 가면 다리도 보여요':'얼굴 찰칵! 곧 시작할게요'):'손을 내리고 카메라를 똑바로 봐 주세요. 얼굴을 찍고 있어요'):cfg.n>1?(n?(cfg.n-n)+'명 더 화면에 들어와 주세요':cfg.n+'명 다 보이게 서 주세요'):'머리부터 무릎까지 보이게 서 주세요';
      $('caps').hidden=!cfg.live;for(let i=0;i<cfg.n;i++){let c=$('caps').children[i];if(!c){c=document.createElement('div');c.append(mkc(120),document.createElement('span'));$('caps').append(c)}const k=kd(i),x=c.firstChild.getContext('2d');c.lastChild.textContent=WHO[k].name;c.style.setProperty('--c',WHO[k].c);if(c.sc!==best[i]){c.sc=best[i];x.fillStyle=best[i]?'#'+SKIN[k].color.getHexString():'#e8dcc4';x.fillRect(0,0,120,120);if(best[i])x.drawImage(FACE[k].image,-4,-4,128,128)}}while($('caps').children.length>cfg.n)$('caps').lastChild.remove();
      if(seen>(got?3:9)+(G.sp.study?3:0))play()}
    return}
  if(G.state==='count'){G.cd-=dt;const n=REMOTE?Math.ceil(G.cd/.45)-1:Math.ceil(G.cd-.6);if(n!==G.n){G.n=n;$('count').textContent=n>0?n:'시작';if(!S_quiet)snd(n>0?'beep':'go');if(n<=0)$('count').style.fontSize='min(26vw,40vh)';else $('count').style.fontSize=''}if(G.cd<=0){P.center();$('count').textContent='';G.state='play';S_quiet=false}}
  const live=G.state==='play',sp=G.sp;
  if(live){G.t+=dt;}
  if(!REMOTE)BGM.tick(dt,{state:G.state,spId:sp?.id,left:sp&&sp.time!=null?sp.time-G.t:null});
  if(!sp.coop){const q=team(),w=$('team');w.lastChild.textContent=(cfg.n>1?'우리 가족 ':'목표까지 ')+q.sum+' / '+q.goal+sp.unit;w.firstChild.style.width=Math.min(100,q.sum/q.goal*100)+'%';if(live&&q.sum>=q.goal&&!G.goalOk&&!sp.race){G.goalOk=true;for(const v of G.v)v.say('목표 달성');snd('win')}}
  show('team',!sp.coop&&(live||G.state==='count'))
  G.tt=(G.tt||0)+dt;if(live&&cfg.n>1&&!sp.venue&&!(G.rkT>G.t)&&G.t>3){G.rkT=G.t+.4;const by=sp.coop?G.v[0].s.by?.():null,A=cfg.who.map((_,i)=>sp.coop?by?by[i]:act(i):Math.floor(G.v[i].s.score)),rk=A.map((x,i)=>1+A.filter((y,j)=>y>x||!sp.coop&&y===x&&(G.v[j].fin||999)<(G.v[i].fin||999)).length);if(sp.coop){(G.v[0].bub||[]).forEach((b,i)=>{b.w.dataset.r=rk[i]+'등 '+A[i];b.w.classList.toggle('one',rk[i]===1&&A[i]>0)})}else G.v.forEach((v,i)=>{const t=v.el.querySelector('.tag'),x=rk[i]+'등 '+WHO[kd(i)].name;if(t.textContent!==x)t.textContent=x})}
  for(const v of G.v){control(v,G.t);v.ctl.live=live&&!v.s.done;if(!live)v.ctl.ev=[];if(v.i===0)PS.ctl(v.ctl);
    if(live&&sp.race&&v.s.done&&G.v.length>1){const o=G.v.filter(x=>!x.s.done).sort((a,b)=>a.s.score-b.s.score)[0];if(o){(o.help??=[]).push(...v.ctl.ev.filter(x=>/^(pump|leg|bob)/.test(x)));if(!v.hs){v.hs=1;setTimeout(()=>v.say('밀어주기'),900)}}}if(v.help?.length){v.ctl.ev.push(...v.help);v.help=[]}
    if(G.state==='end'){const won=true;for(let h=0;h<2;h++){v.ctl.hand[h].x=(h?1:-1)*.8;v.ctl.hand[h].y=won?-1.1+Math.sin(G.tt*9+h*3)*.25:.9}}
    if(v.mates){for(const m of v.mates){control(m,G.t);m.ctl.live=v.ctl.live;if(!live)m.ctl.ev=[]}if(cfg.m==='cam'&&live){const no=[0,1,2,3].slice(0,cfg.n).filter(i=>!P.cam.players[i]).map(i=>WHO[kd(i)].name);v.l.hidden=!no.length;if(no.length)v.l.textContent=no.join(', ')+' 안 보여요'}}
    const TK=live&&TEMPO.has(sp.id)?[.8,1,1.3][cfg.l]:1;v.tt=(v.tt||0)+dt*TK;v.s.tick(dt*TK,TK===1&&!TEMPO.has(sp.id)?G.t+(live?0:G.tt):v.tt,sp.coop?([v.ctl,...v.mates.map(m=>m.ctl)]):v.ctl);
    if(v.s.bars){const b=v.s.bars;v.bars[0].style.width=b.song*100+'%';if(b.name!=null)v.bn.textContent=b.name}
    if(!sp.coop&&v.s.done&&!v.fin&&live)v.fin=G.t;v.sEl.textContent=Math.floor(v.s.score)+(sp.unit||'점');
    if(v.g){const q=v.s.gauge,[,i,u]=v.g.children;i.style.left=q.a*100+'%';i.style.width=(q.b-q.a)*100+'%';u.style.left=q.m*100+'%'}
    if(soft())bright(v.sc);
    shoot(v.sc,v.s,v.rect,W,H);if(v.s.snap&&v.rect.w>1){const l=v.s.snap;v.s.snap=null;shotPic(v,l)}if(v.s.scream){const l=v.s.scream;v.s.scream=null;if(live&&!(G.t<G.scT)){G.scT=G.t+2.5;setTimeout(()=>{if(G.state==='play')scream(l)},v.s.dbg?320:60)}}if(v.sf)v.sf.style.display=v.s.hide?.()?'none':'';if(v.s.selfie&&v.rect.w>40&&!v.s.hide?.()){const w=Math.min(W*.5,H*.55,400),q={w,h:w*.42,x:12,y:W>H?122:H-w*.42-12};shoot(v.sc,{view:v.s.selfie},q,W,H);if(!v.sf){v.sf=document.createElement('div');v.sf.className='selfie';v.el.append(v.sf)}Object.assign(v.sf.style,{width:q.w+'px',height:q.h+'px',top:q.y+'px'})}}
  const left=sp.race||sp.coop?G.t:Math.max(0,sp.time-G.t);$('clock').textContent=Math.ceil(G.v[0]?.s.left??left);
  if(live&&(sp.race||sp.coop?G.t>sp.max||G.v.every(v=>v.s.done):left<=0))finish();
  if(cfg.m==='cam'&&P.cam.on){mirror($('pip'),G.sp.pick?320:200);if(G.sp.pick)zoneUI($('pip'));if(G.state==='end'){G.endT+=dt;G.hold=G.endT>2&&P.cam.players.some(p=>p&&p.upHeld)?G.hold+dt:0;if(G.hold>1.2)again()}}
}
function frame(now){requestAnimationFrame(frame);const d=now-last;last=now;if(window.__stop)return;if(REMOTE&&G.state==='wait'&&now-(RM.waitDraw||0)<300)return;if(REMOTE&&G.state==='wait')RM.waitDraw=now;if(d<200||REMOTE){slow=slow*.97+d*.03;if(slow>34){if(shq){shq=false;slow=16;for(const v of G.v)v.sc.sun.castShadow=false;lobby.sun.castShadow=false}else if(pr>(REMOTE?.7:.9)){pr*=.85;slow=16;fit()}}}step(Math.min(REMOTE?.22:.05,d/1000),now);remScore(now)}
window.__g={start1,rd,BGM,mem:()=>({...rd.info.memory}),LOOK,cast,fing,FACE,G,step,push,P,cfg,play,ready,SPORTS,ST,finish,REC,NET,N,LV,DC,visit,deco,home,SND,eatWave,snd,setAC:a=>ac=a,PS,REMOTE,remInfo:()=>({state:G.state,sp:G.sp?.id||'',score:Math.floor(G.v?.[0]?.s?.score||0),cd:G.cd,n:G.n,rm:RM?{lastStartT:RM.lastStartT,sm:{...RM.sm},leg:RM.leg}:null})};

// ── 내 노래: 이 기기 안에만 보관
const songDB=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('gs_songs',1);o.onupgradeneeded=()=>o.result.createObjectStore('s',{keyPath:'id',autoIncrement:true});o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('s',mode),q=fn(t.objectStore('s'));t.oncomplete=()=>{o.result.close();ok(q?.result)};t.onerror=t.onabort=()=>{o.result.close();no(t.error)}}});
// ── 우리 집 목소리: 녹음해 두면 게임이 그 목소리로 말함. 휴대폰 밖으로 안 나감
const LINES=QUIZ?['과자 씹는 소리','젤리 씹는 소리','꿀꺽 삼키는 소리']:['무궁화 꽃이 피었습니다','어디 숨었니?','거기 서라'];let recM=null;
async function recBuf(b){wake();return await ac.decodeAudioData(await b.arrayBuffer())}
function recPlay(t,rate=1){const b=REC[t];if(!b)return()=>true;const s=ac.createBufferSource(),g=ac.createGain();let on=true;s.buffer=b.buf;s.playbackRate.value=rate;g.gain.value=b.gain;s.connect(g).connect(ac.destination);s.onended=()=>on=false;s.start();return()=>!on}
async function recLoad(t,blob){const buf=await recBuf(blob),d=buf.getChannelData(0);let a=0,z=d.length-1,p=0;for(let i=0;i<d.length;i+=8)p=Math.max(p,Math.abs(d[i]));if(p<.02)throw 0;while(a<z&&Math.abs(d[a])<p*.08)a++;while(z>a&&Math.abs(d[z])<p*.05)z--;a=Math.max(0,a-1200);z=Math.min(d.length-1,z+2400);const o=ac.createBuffer(1,z-a+1,buf.sampleRate);o.getChannelData(0).set(d.subarray(a,z+1));REC[t]={buf:o,gain:Math.min(4,.85/p)}}
function recUI(m){$('sM').textContent=m||'';$('sL').replaceChildren(...LINES.map(t=>{const d=document.createElement('div'),n=document.createElement('span'),B=(x,f,c='sub')=>{const b=document.createElement('button');b.textContent=x;b.className=c;b.onclick=f;return b};n.textContent=t;d.append(n);if(recM?.t===t)d.append(B('다 했어요',()=>recM.stop(),'cta'));else{d.append(B(REC[t]?'다시':'녹음',()=>recStart(t)));if(REC[t])d.append(B('듣기',()=>{wake();recPlay(t)}),B('지우기',()=>{delete REC[t];songDB('readwrite',s=>s.delete('v:'+t)).catch(()=>{});recUI()}))}return d}))}
async function recStart(t){wake();if(recM)return;try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:!QUIZ,autoGainControl:!QUIZ}}),m=new MediaRecorder(st),C=[];recM={t,stop:()=>m.state!=='inactive'&&m.stop()};m.ondataavailable=e=>C.push(e.data);m.onstop=async()=>{st.getTracks().forEach(x=>x.stop());recM=null;const b=new Blob(C,{type:m.mimeType});try{await recLoad(t,b);await songDB('readwrite',s=>s.put({id:'v:'+t,blob:b})).catch(()=>{});recUI(QUIZ?'좋아요! 이제 게임에서 이 소리로 먹어요':'좋아요! 게임에서 이 목소리로 말해요');recPlay(t)}catch{recUI('소리가 안 들렸어요. '+(QUIZ?'폰을 입에 더 가까이 대 주세요':'조금 더 크게 말해 주세요'))}};m.start();recUI(QUIZ?'지금 폰을 입 가까이 대고 천천히 씹으세요':'지금 말하세요: '+t);setTimeout(()=>recM?.t===t&&recM.stop(),6000)}catch{recM=null;recUI(APP?'마이크를 쓸 수 없어요. 휴대폰 설정 → 애플리케이션 → 이 앱 → 권한에서 마이크를 허용해 주세요':'여기서는 마이크가 열리지 않아요. 앱에서 해 주세요')}}
let recRaw=[];songDB('readonly',s=>s.getAll()).then(a=>recRaw=(a||[]).filter(x=>String(x.id).startsWith('v:'))).catch(()=>{});
const recWake=()=>{if(!ac||!recRaw.length)return;const a=recRaw;recRaw=[];for(const x of a)recLoad(x.id.slice(2),x.blob).catch(()=>{})};
if(QUIZ){document.body.classList.add('quiz');document.querySelector('#songs h2').textContent='진짜 먹는 소리';$('sE').textContent='과자나 젤리를 폰 가까이에서 냠냠 씹으면 게임이 그 소리로 먹어요. 조용한 방에서 4초쯤 녹음하면 제일 좋아요. 녹음은 이 휴대폰에만 남아요.'}
$('rc').onclick=()=>{wake();recWake();recUI();show('songs',true)};$('sOk').onclick=()=>{recM?.stop();show('songs',false)};
// ── 친구: 내 코드를 알려 주면 멀리서도 만남
NET.id=mem.get('nid','')||(()=>{const a=crypto.getRandomValues(new Uint8Array(8)),k='abcdefghjkmnpqrstuvwxyz23456789',v=[...a].map(x=>k[x%k.length]).join('');mem.set('nid',v);return v})();NET.name=mem.get('nn','');NET.friends=mem.get('fr',[]).filter(f=>f&&/^[a-z0-9]{8}$/.test(f.id));NET.face=false;
NET.me=()=>(cfg.n?cfg.who:cfg.pick).slice(0,2).map(k=>({n:WHO[k].name,l:LOOK[k]}));
const code=c=>(c.slice(0,4)+'-'+c.slice(4)).toUpperCase(),frN=()=>[...NET.peers.values()].map(p=>p.n).join(', ');
function netUI(m){if(m!=null)$('nM').textContent=m;$('nOn').textContent=NET.live?'끄기':'친구 만나기 켜기';show('nBox',true);$('nC').textContent=code(NET.id);$('nS').textContent=NET.wait?'부르는 중이에요…':NET.srv==='on'?(NET.peers.size?'함께 있는 친구: '+frN():'켜졌어요. 친구가 오기를 기다려요'):!NET.live?'켜 두면 친구가 나를 부를 수 있어요':NET.srv==='taken'?'다른 휴대폰에서 같은 코드를 쓰고 있어요':'만남 서버에 연결하고 있어요…';show('nOut',NET.peers.size>0);
  $('nA').replaceChildren(...NET.ask.map(q=>{const d=document.createElement('div'),n=document.createElement('span');n.textContent=q.n+' 님이 친구 하고 싶대요';const y=document.createElement('button'),x=document.createElement('button');y.className='cta';y.textContent='좋아요';x.className='sub';x.textContent='싫어요';y.onclick=()=>{N.answer(q,true);netUI()};x.onclick=()=>{N.answer(q,false);netUI()};d.append(n,y,x);return d}));
  NET.face=NET.friends.some(f=>f.face&&NET.peers.has(f.id));$('nF').replaceChildren(...NET.friends.map(f=>{const d=document.createElement('div'),n=document.createElement('span'),on=NET.peers.has(f.id);n.textContent=f.n+(on?' · 함께 있어요':'');d.append(n);if(!on){const b=document.createElement('button');b.className='cta';b.textContent='부르기';b.onclick=()=>netJoin(f.id);d.append(b)}const fb=document.createElement('button');fb.className='sub'+(f.face?' fon':'');fb.textContent=f.face?'얼굴 보임':'캐릭터만';fb.onclick=()=>faceTo(f);d.append(fb);const x=document.createElement('button');x.className='sub';x.textContent='빼기';x.onclick=()=>{NET.friends=NET.friends.filter(z=>z!==f);mem.set('fr',NET.friends);netUI()};d.append(x);return d}));$('dN').children[1].textContent=NET.peers.size?'친구 '+NET.peers.size+'명':'친구';$('dN').classList.toggle('lit',NET.peers.size>0)}
function netName(){const v=$('nN').value.trim().slice(0,8);NET.name=v||WHO[cfg.pick[0]].name;mem.set('nn',NET.name)}
function netJoin(c){netName();c=String(c).replace(/[^a-z0-9]/gi,'').toLowerCase();if(c===NET.id)return netUI('이건 내 코드예요. 친구 코드를 넣어 주세요');netUI(N.join(c)?'친구를 부르고 있어요. 처음이면 친구가 "좋아요"를 눌러야 해요':'코드는 글자 8개예요. 다시 확인해 주세요')}
$('dN').onclick=()=>{wake();snd('tok');$('nN').value=NET.name;netUI('');show('net',true)};$('nX').onclick=()=>{netName();show('net',false)};$('nOn').onclick=()=>{netName();if(NET.live){N.offline();NET.srv='';netUI('')}else{N.online();netUI('')}};$('nGo').onclick=()=>netJoin($('nI').value);$('nOut').onclick=()=>{N.part();setTimeout(netUI,400)};let nfT=0,nfW=null;function faceTo(f){const now=performance.now();if(!f.face&&(nfW!==f||now-nfT>6000)){nfT=now;nfW=f;return netUI('켜면 내 얼굴이 '+f.n+' 휴대폰으로 가요. 괜찮으면 한 번 더 누르세요')}nfW=null;f.face=!f.face;mem.set('fr',NET.friends);if(!f.face)N.sendTo([f.id],{t:'nf'});netUI(f.face?f.n+'에게만 내 얼굴이 보여요':f.n+'에게 캐릭터로만 보여요')}
$('nCopy').onclick=async()=>{const t=(QUIZ?'냠냠퀴즈':'거실 운동회')+'에서 같이 놀자! 내 친구 코드: '+code(NET.id);try{if(window.Voice?.share)Voice.share(t);else{await navigator.clipboard.writeText(t);netUI('코드를 복사했어요. 카톡에 붙여 넣으세요')}}catch{netUI('코드를 길게 눌러 복사해 주세요')}};
NET.ev=(t,p,d)=>{if(t==='friends')mem.set('fr',NET.friends);if(t==='face'||t==='srv')return t==='srv'&&netUI();
  if(t==='ask'){snd('ding');toast(NET.ask.at(-1).n+' 님이 친구 신청을 했어요');netUI();if(G.state==='home')show('net',true)}
  if(t==='join'){snd('win');toast(p.n+' 친구가 왔어요');N.send({t:'look',a:NET.me()});netUI('');return}
  if(t==='leave')toast(p.n+' 친구가 나갔어요');
  if(t==='left')toast(d==='no'?'친구가 지금은 어렵대요':d==='full'?'자리가 꽉 찼어요':'친구와 연결이 끊겼어요');
  if(t==='fail')netUI(d==='none'?'친구가 아직 안 켰어요. 친구 휴대폰에서도 앱을 열고 "친구 만나기"를 켜야 해요':'두 휴대폰을 잇지 못했어요. 와이파이나 데이터를 바꿔서 다시 해 보세요');
  if(t==='go'){const s=SPORTS.find(x=>x.id===d);if(!s)return;if(['home','ready','end'].includes(G.state)){show('net',false);toast(p.n+' 친구와 함께 '+s.name+'!');NET.quiet=1;G.back='';if(G.state==='end')drop();ready(s);NET.quiet=0}else toast(p.n+' 친구가 '+s.name+' 하자고 해요')}
  if(t==='at'&&G.state==='play'&&G.sp.walk)G.v[0].s.follow?.(d,p.n);
  if(t==='room'||t==='leave'||t==='left')netUI()};
let netT=0,netF=0,netW=0;function netStep(now){if(!NET.on||!NET.peers.size)return;if(now-netW>3000){netW=now;N.sweep()}if(now-netT>(G.state==='play'?125:1200)){netT=now;const play=G.state==='play'||G.state==='count',v=G.v[0];N.send({t:'s',g:play?G.sp.id:'-',sc:play&&v?Math.floor(G.sp.coop?v.s.score:G.v.reduce((a,x)=>a+x.s.score,0)):0,act:v?.s.act||0,a:play&&v?(G.sp.coop?[v.ctl,...(v.mates||[]).map(m=>m.ctl)]:G.v.map(x=>x.ctl)).slice(0,2).map((c,i)=>({h:[c.hand[0].x,c.hand[0].y,c.hand[1].x,c.hand[1].y].map(q=>+q.toFixed(2)),d:!!c.duck,...((G.sp.share?G.v[i]?.s:null)?.net?.()||{})})):[]})}
  if(NET.face&&cfg.live&&cfg.m==='cam'&&P.cam.on&&now-netF>280){netF=now;for(let i=0;i<Math.min(2,cfg.n);i++){const L=LV[kd(i)];if(L?.sm&&L.i===i){const c=CAP[kd(i)];N.sendTo(NET.friends.filter(f=>f.face).map(f=>f.id),{t:'f',i,j:L.sm.toDataURL('image/jpeg',.62),c:c?c.skin.getHex():undefined})}}}
  const w=$('pals'),on=G.state==='play'&&!G.sp.venue&&!G.sp.walk;show('pals',on);if(on){const A=[...NET.peers.values()].flatMap(p=>p.av.map((a,i)=>[p,a,i]));while(w.children.length<A.length){const d=document.createElement('div');d.append(mkc(96),document.createElement('span'));w.append(d)}while(w.children.length>A.length)w.lastChild.remove();A.forEach(([p,a,i],k)=>{const d=w.children[k],x=d.firstChild.getContext('2d');if(a.raw)x.drawImage(a.raw,0,0,96,96);else{x.fillStyle='#'+(LOOK[a.k].main|0).toString(16).padStart(6,'0');x.fillRect(0,0,96,96);x.fillStyle='#fff';x.font='900 44px sans-serif';x.textAlign='center';x.fillText(LOOK[a.k].nick[0],48,64)}d.lastChild.textContent=LOOK[a.k].nick+(p.s.g===G.sp.id&&!i?' '+p.s.sc:'')})}}
// ── 마을에서 가게로, 가게에서 마을로
function visit(id){if(G.state!=='play')return;const s=SPORTS.find(x=>x.id===id);if(!s)return;for(const v of G.v)v.s.end?.();G.state='wait';snd('ding');setTimeout(()=>wipe(s.c,()=>{G.back='town';drop();G.sp=s;play()}),60)}
// ── 마을 꾸미기: 물건을 고르고 땅을 누르면 놓임. 놓인 것을 누르면 되팔기
function deco(){wake();DC.data=loadTown();DC.sc=world();DC.gd=ground(DC.sc);DC.sc.fog=null;DC.g=DC.data.items.map(it=>place(DC.sc,it));shops(DC.sc);DC.k=-1;DC.sel=null;DC.ring=put(DC.sc,new T.TorusGeometry(1,.08,8,40),new T.MeshBasicMaterial({color:0xffffff}),[0,-9,0],null,[Math.PI/2,0,0]);G.state='deco';show('home',false);show('deco',true);decoUI()}
function decoUI(t){$('dcC').textContent='★ '+DC.data.coins;$('dcM').textContent=t||(DC.sel?jo(DECO[DC.sel.it.k].n)+' 골랐어요. 옮길 자리를 누르세요':DC.k<0?'물건을 고른 다음 놓고 싶은 자리를 누르세요':DECO[DC.k].n+' — 놓을 자리를 누르세요');show('dcS',!!DC.sel);show('dcR',!!DC.sel);$('dcL').replaceChildren(...DECO.map((d,i)=>{const b=document.createElement('button');b.append(d.n);const s=document.createElement('small');s.textContent='★'+d.p;b.append(s);b.setAttribute('aria-pressed',DC.k===i);b.disabled=d.p>DC.data.coins;b.onclick=()=>{DC.k=DC.k===i?-1:i;DC.sel=null;snd('tok');decoUI()};return b}))}
const jo=w=>w+((w.charCodeAt(w.length-1)-44032)%28?'을':'를');
const dcFree=(x,z,r,me)=>Math.hypot(x,z)<ISL-r*.6&&Math.hypot(x-POND[0],z-POND[1])>POND[2]+r&&SHOPS.every(s=>Math.hypot(s.x-x,s.z-z)>2.4+r*.7)&&DC.g.every(g=>g===me||Math.hypot(g.position.x-x,g.position.z-z)>(DECO[g.it.k].r+r)*.72);
function decoTap(e){if(G.state!=='deco'||DC.mv)return;decoCam();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam3);const o=ray.ray,k=-o.origin.y/o.direction.y;if(!(k>0))return;const x=o.origin.x+o.direction.x*k,z=o.origin.z+o.direction.z*k,hit=ray.intersectObjects(DC.g,true)[0],top=hit&&DC.g.find(g=>{let q=hit.object;while(q&&q!==g)q=q.parent;return q===g})||DC.g.map(g=>[Math.hypot(g.position.x-x,g.position.z-z)-DECO[g.it.k].r-.5,g]).filter(a=>a[0]<0).sort((a,b)=>a[0]-b[0])[0]?.[1];
  if(DC.k>=0){const d=DECO[DC.k];if(!dcFree(x,z,d.r))return decoUI('거기는 자리가 없어요. 옆을 눌러 보세요');const it={k:DC.k,x:+x.toFixed(2),z:+z.toFixed(2),r:Math.atan2(cam3.position.x-x,cam3.position.z-z)};DC.data.items.push(it);DC.data.coins-=d.p;DC.g.push(place(DC.sc,it));saveTown(DC.data);snd('good');if(DC.data.coins<d.p)DC.k=-1;return decoUI(jo(d.n)+' 놓았어요')}
  if(DC.sel&&top!==DC.sel){if(!dcFree(x,z,DECO[DC.sel.it.k].r,DC.sel))return decoUI('거기는 자리가 없어요');DC.sel.position.set(x,0,z);Object.assign(DC.sel.it,{x:+x.toFixed(2),z:+z.toFixed(2)});saveTown(DC.data);DC.sel=null;snd('good');return decoUI('옮겼어요')}
  DC.sel=top===DC.sel?null:top||null;if(DC.sel)snd('tok');decoUI()}
function decoCam(){const W=innerWidth,H=innerHeight,p=W<H;cam3.aspect=W/H;cam3.fov=p?58:46;cam3.near=.1;cam3.far=400;const r=p?34:29;cam3.position.set(Math.sin(DC.a)*r,p?27:20,Math.cos(DC.a)*r);cam3.lookAt(0,p?-5:-3,0);cam3.updateProjectionMatrix();cam3.updateMatrixWorld()}
{let d=null;const c=$('gl');c.addEventListener('pointerdown',e=>{if(G.state==='deco'){d=[e.clientX,e.clientY,DC.a];DC.mv=false}});c.addEventListener('pointermove',e=>{if(!d||G.state!=='deco')return;const q=e.clientX-d[0];if(Math.hypot(q,e.clientY-d[1])>10)DC.mv=true;if(DC.mv)DC.a=d[2]-q*.006});c.addEventListener('pointerup',e=>{if(d&&G.state==='deco')decoTap(e);d=null})}
$('dcS').onclick=()=>{const g=DC.sel;if(!g)return;DC.data.items.splice(DC.data.items.indexOf(g.it),1);DC.data.coins+=DECO[g.it.k].p;DC.sc.remove(g);DC.g.splice(DC.g.indexOf(g),1);DC.sel=null;saveTown(DC.data);snd('coin');decoUI('별로 돌려받았어요')};$('dcR').onclick=()=>{const g=DC.sel;if(!g)return;g.rotation.y+=Math.PI/4;g.it.r=g.rotation.y;saveTown(DC.data);snd('tok')};
$('dcX').onclick=()=>{kill(DC.sc);DC.sc=null;show('deco',false);segs();home()};
$('eye').onclick=()=>{cfg.fp=!cfg.fp;mem.set('cfg',cfg);$('eye').textContent=cfg.fp?'3인칭으로':'1인칭으로';snd('tok')};$('eye').textContent=cfg.fp?'3인칭으로':'1인칭으로';
$('sg').onclick=()=>{if(QUIZ){wake();snd('tok');reaUI('');return show('rea',true)}if(SPORTS[sel].id==='town')return deco();wake();$('sM').textContent='';recUI();show('songs',true)};$('sOk').onclick=()=>show('songs',false);
// ── 첫 화면
const icon=p=>`<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={cam:icon('<path d="M4 10h6l2-4h8l2 4h6v16H4z"/><circle cx="16" cy="17" r="5"/>'),touch:icon('<path d="M12 18V6a3 3 0 0 1 6 0v8l6 2c2 1 2 3 1 6l-2 6H13l-7-9c-1-3 2-4 4-2z"/>'),lv:n=>icon([0,1,2].map(k=>`<path d="M${7+k*9} 26V${20-k*6}" stroke-width="6" opacity="${k<=n?1:.25}"/>`).join('')),me:icon('<circle cx="16" cy="16" r="11"/><path d="M12 13v1M20 13v1M11 19c3 4 7 4 10 0"/>'),bot:icon('<rect x="6" y="9" width="20" height="16" rx="5"/><path d="M12 16v2M20 16v2M16 9V4"/>'),on:icon('<path d="M5 12v8h5l7 6V6l-7 6zM22 12c2 2 2 6 0 8M26 8c4 4 4 12 0 16"/>'),off:icon('<path d="M5 12v8h5l7 6V6l-7 6zM22 13l6 6M28 13l-6 6"/>')};
let tT=0;function toast(t){$('toast').textContent=t;show('toast',true);clearTimeout(tT);tT=setTimeout(()=>show('toast',false),2200)}
let segO=false;const AV=[];function segs(){if(G.state==='home'||G.state==='boot')cfg.who=cfg.pick;cfg.n=cfg.who.length;mem.set('cfg',cfg);
  const ed=QUIZ||segO;$('segN').classList.toggle('ed',ed&&!QUIZ);$('segN').replaceChildren(...WHO.map((w,i)=>{const b=document.createElement('button'),k=cfg.who.indexOf(i),im=document.createElement('i'),n=document.createElement('span');if(k<0&&!ed||QUIZ&&i>3)return'';b.style.setProperty('--c',w.c);if(AV[i])im.style.backgroundImage=`url(${AV[i]})`;n.textContent=w.name;b.append(im,n);if(k>=0){const u=document.createElement('u');u.textContent=cfg.n>1?k+1:'✓';b.append(u)}b.setAttribute('aria-pressed',k>=0);
    b.onclick=()=>{wake();snd('tok');if(!ed){segO=true;return segs()}if(k>=0){if(cfg.n>1)cfg.who.splice(k,1);else return toast('한 명은 있어야 해요')}else cfg.who.push(i);segs();if(!QUIZ)cast();toast(cfg.n>2&&cfg.m==='cam'&&(QUIZ||cfg.pair)?'두 명씩 번갈아 해요. 1·2번이 먼저!':cfg.n>4?cfg.n+'명은 두 팀으로 나눠서 번갈아 해요':cfg.n>1?cfg.n+'명, 번호 순서대로 화면 왼쪽부터 서요':WHO[cfg.who[0]].name+' 혼자 해요')};return b}).filter(Boolean),...(QUIZ?[]:[(()=>{const b=document.createElement('button');b.className='pl';b.innerHTML='<i></i><span></span>';b.children[0].textContent=segO?'✓':'+';b.children[1].textContent=segO?'다 골랐어요':'고르기';b.onclick=()=>{wake();snd('ok');segO=!segO;segs()};return b})()]));
  const set=(id,ic,t)=>{$(id).children[0].innerHTML=ic;$(id).children[1].textContent=t};paintMode();set('dL',IC.lv(cfg.l),TASTE[cfg.l]);set('dF',cfg.live?IC.me:IC.bot,cfg.live?(cfg.rt?'실시간 얼굴':'사진 얼굴'):'캐릭터');set('dS',cfg.snd?IC.on:IC.off,cfg.snd?'소리 켬':'소리 끔')}
function paintMode(){if(!$('mTouch'))return;$('mTouch').setAttribute('aria-pressed',String(cfg.m!=='cam'));$('mCam').setAttribute('aria-pressed',String(cfg.m==='cam'))}
$('mTouch').onclick=()=>{wake();if(cfg.m==='touch'){snd('tok');return}snd('tok');cfg.m='touch';segs();toast('👆 손가락으로 화면을 눌러서 해요')};
$('mCam').onclick=()=>{wake();if(cfg.m==='cam'){snd('tok');return}snd('tok');cfg.m='cam';segs();toast('📷 몸을 움직여서 해요')};$('dL').onclick=()=>{wake();cfg.l=(cfg.l+1)%3;cfg.soft=cfg.l===0;snd('tok');segs();if(sel>=0)$('gD').textContent=mw(SPORTS[sel].desc);dreads();toast(!QUIZ&&sel>=0&&SPORTS[sel].mood==='dread'?SPICY[cfg.l]:['순한맛: 느긋하고 쉬워요','보통맛: 딱 알맞아요','매운맛: 빠르고 어려워요'][cfg.l])};$('dF').onclick=()=>{wake();if(cfg.live&&cfg.rt)cfg.rt=false;else if(cfg.live)cfg.live=false;else cfg.live=cfg.rt=true;applyFace();setTimeout(avatars,80);snd('tok');segs();toast(cfg.live?(cfg.rt?'지금 내 표정이 캐릭터 얼굴에 계속 나와요':'시작할 때 찍은 얼굴 사진이 캐릭터에 나와요'):'꾸미기에서 고른 얼굴로 나와요')};$('dS').onclick=()=>{wake();cfg.snd=!cfg.snd;segs();snd('ok')};
segs();
// 게임 고르기: 옆으로 밀어서 가운데 온 것이 선택됨
let sel=-1;function choose(i,quiet){if(i<0||i===sel)return;sel=i;const s=SPORTS[i];SPORTS.forEach((x,k)=>x.b.classList.toggle('on',k===i));$('pick').style.setProperty('--c',s.c);$('gN').textContent=s.name;$('gD').textContent=mw(s.desc);show('sg',QUIZ||s.id==='town');show('rc',APP&&!QUIZ&&s.mood==='dread');$('sgN').textContent=QUIZ?'쌤 메시지':'마을 꾸미기';L.forEach(h=>h.hop=1);mem.set('sel',i);if(!quiet)snd('tok')}
function start1(s){wake();recWake();snd('ok');S_quiet=false;G.back='';if(NET.on)N.send({t:'go',id:s.id});wipe(s.c,()=>ready(s))}
function wipe(c,f){const w=$('wipe');if(matchMedia('(prefers-reduced-motion:reduce)').matches)return f();w.style.setProperty('--w',c);w.classList.remove('go');void w.offsetWidth;w.classList.add('go');setTimeout(f,360);setTimeout(()=>w.classList.remove('go'),780)}
// ── v8 홈: 4개 큰 카테고리 버튼 → 종목 격자
const CATS=[
 {id:'hyodo',emoji:'👨‍👩‍👧‍👦',name:'효도 · 트로트 체조',note:'7가지 · 트로트 노래',c:'#ef8a1f',ids:['stretch','shoulder','wave','breath','retro','posefun','flamingo']},
 {id:'walk',emoji:'🌿',name:'힐링 산책',note:'하늘전망대 90초 산책',c:'#2e9e5b',go:'town'},
 {id:'sport',emoji:'🎉',name:'스포츠 · 대결',note:'11가지 · 가족 대결',c:'#d93a5c',ids:['bowl','bad','rope','run','swim','box','golf','goal','sock','dance','funny']},
 {id:'spooky',emoji:'👻',name:'공포 · 특별판',note:'6가지 · 심장 쫄깃',c:'#6b3fa0',ids:['school','lift','ghost','coast','lava','sauna']},
];
if(SPORTS.some(s=>!CATS.some(c=>(c.ids&&c.ids.includes(s.id))||c.go===s.id))){ // 큐즈(공부) 모드·새 종목이 생겨도 누락 없이 보이게
  const rest=SPORTS.filter(s=>!CATS.some(c=>(c.ids&&c.ids.includes(s.id))||c.go===s.id)).map(s=>s.id);
  if(QUIZ){CATS.length=0;CATS.push({id:'quiz',emoji:'🧠',name:'퀴즈 · 공부',note:rest.length+'가지',c:'#3a7bd9',ids:rest})}else CATS[2].ids.push(...rest);
}
let curCat='';
const catOf=i=>CATS.find(c=>c.ids&&c.ids.includes(SPORTS[i]?.id));
const itemIdx=cat=>(cat.ids||[]).map(id=>SPORTS.findIndex(s=>s.id===id)).filter(i=>i>=0);
function showCats(){curCat='';show('catView',false);show('cats',true);show('pick',false)}
function openCat(id,noSnd){
  const cat=CATS.find(c=>c.id===id);if(!cat)return;
  if(cat.go){const i=SPORTS.findIndex(s=>s.id===cat.go);if(i>=0){choose(i,true);start1(SPORTS[i])}return}
  curCat=id;wake();if(!noSnd)snd('tok');
  show('cats',false);show('catView',true);show('pick',true);
  $('catView').style.setProperty('--c',cat.c);
  $('catName').textContent=cat.emoji+' '+cat.name;
  const items=itemIdx(cat);
  $('grid').replaceChildren(...items.map(i=>SPORTS[i].b));
  $('grid').scrollTop=0;
  if(!items.includes(sel))choose(items[0],true);
  const sb=SPORTS[sel]?.b;if(sb)requestAnimationFrame(()=>sb.scrollIntoView({block:'nearest'}));
}
$('catBack').onclick=()=>{wake();snd('tok');showCats()};Object.assign(window.__g,{CATS,openCat,showCats,catOf,itemIdx});
CATS.forEach(cat=>{const b=document.createElement('button');b.type='button';b.className='catBtn';b.dataset.cat=cat.id;b.style.setProperty('--c',cat.c);b.setAttribute('aria-label',cat.name);b.innerHTML=`<i>${cat.emoji}</i><b>${cat.name}</b><small>${cat.note}</small>`;b.onclick=()=>openCat(cat.id);$('cats').append(b)});
SPORTS.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='gcard';b.style.setProperty('--c',s.c);b.setAttribute('aria-label',s.name);b.innerHTML=`<img alt=""><em>${s.tag?s.tag:s.study?(s.only==='abc'?'퀘스트':s.only==='trip'?'여행':s.only?'말하기':'퀴즈'):s.mood==='dread'?'공포':s.mood==='cozy'?'힐링':s.coop?'협동':s.park?'놀이공원':'운동회'}</em><span class="gn">${s.name}</span>`;b.onclick=()=>{wake();if(i===sel)start1(s);else choose(i)};s.b=b});
const slide=(i)=>{const s=SPORTS[i];if(!s)return;const cat=catOf(i)||CATS.find(c=>c.go===s.id);if(!cat)return;if(cat.go){openCat(cat.id,true);return}if(curCat!==cat.id)openCat(cat.id,true);choose(i);const b=s.b;if(b)requestAnimationFrame(()=>b.scrollIntoView({block:'nearest'}))};
$('go').onclick=()=>start1(SPORTS[sel]);choose(Math.min(SPORTS.length-1,mem.get('sel',0)),true);
addEventListener('keydown',e=>{if(G.state==='boot'){if(e.key==='Enter'||e.key===' '){e.preventDefault();$('boot').click()}return}if(G.state!=='home'||e.target.tagName==='INPUT')return;if(e.key==='Escape'||e.key==='Backspace'){if(curCat){e.preventDefault();showCats()}return}const d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;if(!d||!curCat)return;const items=itemIdx(CATS.find(c=>c.id===curCat));const k=items.indexOf(sel);if(k<0)return;e.preventDefault();const i=items[Math.max(0,Math.min(items.length-1,k+d))];choose(i);SPORTS[i].b.scrollIntoView({block:'nearest'})});
addEventListener('resize',()=>{if(G.state==='home'&&curCat){const b=SPORTS[sel]?.b;if(b)requestAnimationFrame(()=>b.scrollIntoView({block:'nearest'}))}});
const paint=()=>{setTimeout(avatars,60)};
function shotAV(i){const p=pr;rd.setPixelRatio(1);rd.setSize(160,160,false);const sc=world(),h=hero(i,1);sc.sun.castShadow=false;sc.background=new T.Color(['#ffd3cc','#e2d0ff','#cfe2ff','#ffd3e8','#ffffff','#ffffff','#d2f3ee','#f3d6ff','#d6d8ff','#e6f5c6'][i]);h.arm(0,-.8,.6,.2,1);h.arm(1,.8,.6,.2,1);sc.add(h);shoot(sc,{cam:[0,2.14,2.75,0,2.12,0,.3]},{x:0,y:0,w:160,h:160},160,160);AV[i]=$('gl').toDataURL('image/jpeg',.88);kill(sc);pr=p;fit()}
function avatars(){if(G.state!=='home'&&G.state!=='boot')return;petBtn();for(let i=0;i<LOOK.length;i++)shotAV(i);segs()}
const bright=s=>{s.hemi.intensity=1.9;s.hemi.color.set(0xfff0ff);s.environmentIntensity=.6;if(!s.sf){s.sf=1;s.background=new T.Color(0xb79aff);if(s.fog){s.fog.color.set(0xb79aff);s.fog.near=16;s.fog.far=60}}};
const dreads=()=>SPORTS.forEach((s,i)=>{if(s.mood==='dread')setTimeout(()=>thumbs(i,1),40+i*60)});
function thumbs(i=0,one){if(i>=SPORTS.length||G.state!=='home'&&G.state!=='boot'){if(i<SPORTS.length)setTimeout(()=>thumbs(i),1500);return}const s=SPORTS[i],sc=world(),S=s.make(sc,{kind:i%4,soft:!!cfg.soft,snd(){},id:['past','abc','trip','this','daily'].includes(s.id)?s.id:'-',goto(){},ear:null,note(){},nz(){},voice:()=>()=>true,eat(){},fun:()=>'',praise(){},zone:()=>-1,share:{},i:0,all:[2],fp:()=>false,sound:()=>false,say(){},mus(){},n:2,who:[2,3],lv:0,names:['',''],touch:false,...(s.mood==='dread'?{lv:cfg.l}:{}),study:{sub:'math',lv:[2,2],trip:{l:'en',p:2}},lag:0}),c=idle();c.live=true;c.hand=[{x:-1.2,y:-.5},{x:1.1,y:.1}];for(let k=0;k<(s.id==='run'?60:s.id==='coast'?190:s.id==='dance'?95:s.id==='funny'?112:s.id==='school'?60:s.id==='lift'?95:s.id==='eat'||s.id==='abc'?30:s.id==='town'?8:s.venue?46:s.id==='say'||s.id==='past'||s.id==='trip'||s.id==='this'||s.id==='daily'?40:s.id==='rope'?20:s.id==='quiz'?40:s.id==='ghost'?72:s.id==='lava'?90:34);k++)S.tick(.04,k*.04,s.coop?[0,1].map(()=>({...c,trail:[[],[]]})):{...c,ev:k%5===0&&(s.id==='swim'||s.id==='run')?['pump']:[]});
  if(cfg.soft&&s.mood==='dread')bright(sc);const w=340,h=340,W=innerWidth,H=innerHeight,p=pr;rd.setPixelRatio(1);rd.setSize(w,h,false);shoot(sc,S,{x:0,y:0,w,h},w,h);s.b.firstChild.src=$('gl').toDataURL('image/jpeg',.85);kill(sc);pr=p;fit();if(!one)setTimeout(()=>thumbs(i+1),30)}
let logo=null;const fontOk=()=>Promise.race([Promise.all([document.fonts.load('80px "Black Han Sans"','우당탕거실운동회냠냠퀴즈0123456789'),document.fonts.ready]).catch(()=>{}),new Promise(r=>setTimeout(r,3500))]);
fontOk().then(()=>{if(REMOTE)return;logo=new T.Group();const C=[['#ffe45a','#ff9a1f','#a84a00'],['#ff8a7a','#ee2f3f','#8a0f1f'],['#8df0ff','#1f9be8','#0b4a8f'],['#c8ff7a','#35b84b','#13652a'],['#ffb3e0','#f0409a','#8a1557']];(QUIZ?['냠냠','퀴즈']:['우당탕','거실 운동회']).forEach((w,r)=>{const L=[...w],ts=L.map((ch,i)=>ch===' '?null:text3(ch,1.75,{fill:[C[(i+r*2)%5][0],C[(i+r*2)%5][1]],side:C[(i+r*2)%5][2],edge:'#ffffff',rim:1,depth:.42})),sp=1.42,wd=L.reduce((a,c)=>a+(c===' '?.6:sp),0);let x=-wd/2;ts.forEach((t,i)=>{if(!t){x+=.6;return}t.position.x=x+sp/2;x+=sp;t.y0=r?-1.0:.85;t.position.y=t.y0;t.rotation.z=(i%2?-1:1)*.05;logo.add(t)})});logo.t0=T0;lobby.add(logo);$('boot').querySelector('h1').style.visibility='hidden';avatars();thumbs()});
/* 🧩 TV 네 컷 원격 칸(remote=1) — 카메라 없이, TV 방(sports_rooms/{room}/players/{pid}/mv)의 내 동작 숫자를 실시간(SSE)으로 받아 이 칸 게임을 굴린다.
   meta.start 가 오면 이 칸도 그 순간 3·2·1 출발. mute=1 칸은 완전 음소거. */
const RM=REMOTE?{room:{},es:null,fetchBusy:false,lastStartT:0,lastScore:-1,scoreAt:0,sm:{x:0,j:0,aL:0,aR:0,run:0,cr:0,d:0},pj:0,paL:0,paR:0,px:0,psw:0,q:[],leg:0,legT:0,legNext:0,bobT:0,lastT:0,stepN:0}:null;
function remCl(v,a,b){v=+v||0;return v<a?a:v>b?b:v}
if(REMOTE)Object.assign(RM,{
  take(){const q=RM.q;RM.q=[];return q},
  // 프레임마다 한 번: 방의 내 폰 동작 숫자(mv)를 부드럽게 따라가고, 그 변화를 게임 조작 신호(ev)로 바꾼다
  step(){
    const now=performance.now(),dt=Math.min(.06,Math.max(.006,(now-(RM.lastT||now))/1000));RM.lastT=now;RM.stepN++;
    const pl=RM.room&&RM.room.players&&RM.room.players[REMOTE.pid],fresh=!!pl&&Date.now()-(+pl.t||0)<3500,m=(fresh&&pl.mv&&typeof pl.mv==='object')?pl.mv:null;
    const tg=m?{x:remCl(m.x,-1,1),j:remCl(m.j,0,1),aL:remCl(m.aL,0,1),aR:remCl(m.aR,0,1),run:remCl(m.run,0,1),cr:m.cr?1:0,d:remCl(m.d,0,1),lg:(m.lg==null?-1:(m.lg|0)),sw:remCl(m.sw,0,1)}:{x:0,j:0,aL:0,aR:0,run:0,cr:0,d:0,lg:-1,sw:0};
    const s=RM.sm,k=1-Math.exp(-dt*16);for(const f of['x','j','aL','aR','run','cr','d'])s[f]+=(tg[f]-s[f])*k;
    const q=RM.q;
    // 점프: 위로 솟는 숫자(j)가 새로 올라갈 때
    if(tg.j>.3&&RM.pj<=.3)q.push('jump');RM.pj=tg.j;
    // 양팔 다 들면 만세(up), 한쪽 팔이 올라가면 pump(휘젓기)
    const wasBoth=RM.paL>.6&&RM.paR>.6;
    if(tg.aL>.7&&RM.paL<=.6)q.push('pump');if(tg.aR>.7&&RM.paR<=.6)q.push('pump');
    if(tg.aL>.7&&tg.aR>.7&&!wasBoth)q.push('up');
    RM.paL=tg.aL;RM.paR=tg.aR;
    // 달리기·다리 들기: run이 올라가 있는 동안 번갈아 leg0/leg1 (폰이 방금 든 쪽 lg를 알려 주면 그쪽으로 — 발차기·주먹 게임에 그대로 쓰임)
    if(tg.run>.2){if(now>=RM.legNext){const iv=340-215*tg.run;RM.legNext=Math.max(RM.legNext,now)+iv;const sd=(tg.lg>=0&&now-RM.legT<520)?tg.lg:(RM.leg?0:1);RM.leg=sd;RM.legT=now;q.push('leg'+sd);if(tg.run>.55&&RM.stepN%3===0)q.push('pump')}}else RM.legNext=0;
    // 휘두르기: 폰이 방금 휘둘렀다고 알려 주면(sw) swing
    if(tg.sw>.5&&RM.psw<=.5)q.push('swing');RM.psw=tg.sw;
    // 몸을 크게 좌우로 젖히면 bob
    if(Math.abs(tg.x-RM.px)>.9&&now-RM.bobT>260){RM.bobT=now;q.push('bob')}RM.px=tg.x;
    if(q.length>12)RM.q=q.slice(-12);
  },
  // pose.js 의 카메라 인식 결과와 같은 모양의 '가짜 선수' — game.js 의 기존 카메라 조종 경로가 그대로 읽는다
  player(){
    const s=RM.sm,now=performance.now(),duck=s.cr>.5,lg=now-RM.legT<300?RM.leg:-1;
    return {hand:[{x:-.72-.34*s.aL+s.x*.18,y:.74-2.25*s.aL},{x:.72+.34*s.aR+s.x*.18,y:.74-2.25*s.aR}],duck,rise:s.j*.6-(duck?.5:0),leg:lg,legT:lg<0?0:now-RM.legT,legs:true,roll:0,move:s.run*5.4,yaw:s.x*.8,U:1,upHeld:s.aL>.7&&s.aR>.7,lean:s.x*1.6,energy:s.run*8.5,v:[s.run*4,s.run*4],pts:null,asp:16/9,body:{}};
  }
});
function remApplyRoom(rm){if(!RM)return;RM.room=(rm&&typeof rm==='object')?rm:{};remCheck()}
function remPut(path,data){
  if(!RM)return;
  if(!path||path==='/'){remApplyRoom(data);return}
  const seg=String(path).split('/').filter(Boolean);let o=RM.room;
  for(let i=0;i<seg.length-1;i++){const k=seg[i];if(!o[k]||typeof o[k]!=='object')o[k]={};o=o[k]}
  const last=seg[seg.length-1];if(data===null||data===undefined)delete o[last];else o[last]=data;
  remCheck();
}
function remCheck(){
  if(!RM||!G.sp)return;
  const meta=(RM.room&&RM.room.meta)||{},st=meta.start&&typeof meta.start==='object'?meta.start:null,t=st?(+st.t||0):0;
  if(t>0&&t!==RM.lastStartT){RM.lastStartT=t;if(cleanTxt(st.g||'',20)===REMOTE.game)remGo()}
}
async function remFetch(){
  if(!RM||RM.fetchBusy)return;RM.fetchBusy=true;
  try{const r=await fetch(roomUrl(REMOTE.code),{cache:'no-store'});if(r.ok)remApplyRoom(await r.json())}catch(e){}
  RM.fetchBusy=false;
}
function remConnect(){
  if(!RM)return;
  try{if(RM.es){RM.es.close();RM.es=null}}catch(e){}
  if('EventSource' in window){try{
    RM.es=new EventSource(roomUrl(REMOTE.code));
    RM.es.addEventListener('put',ev=>{try{const d=JSON.parse(ev.data);remPut(d.path||'/',d.data)}catch(e){}});
    RM.es.addEventListener('patch',()=>{remFetch()});
  }catch(e){RM.es=null}}
  remFetch();
}
function remGo(){
  if(!RM||!G.sp)return;
  if(G.state==='wait'){if(!REMOTE.mute)wake();G.state='count';G.cd=1.8;G.n=-1}
  else if(G.state==='end'){if(!REMOTE.mute)wake();play();G.state='count';G.cd=1.8;G.n=-1}   // 한 판 끝난 뒤 또 출발하면 새로 시작
}
function remReset(){if(!RM||!G.sp)return;try{P.stop()}catch(e){}play();G.state='wait';G.cd=0;G.n=0;$('count').textContent=''}
function remScore(now){if(!REMOTE)return;const sc=Math.floor(G.v?.[0]?.s?.score||0);if(sc!==RM.lastScore||now-(RM.scoreAt||0)>800){RM.lastScore=sc;RM.scoreAt=now;try{window.parent.postMessage({sportsRemote:'score',slot:REMOTE.slot,pid:REMOTE.pid,score:sc,state:G.state},'*')}catch(e){}}}
function remInit(){
  if(!REMOTE)return;
  document.body.classList.add('remote');
  const st=document.createElement('style');st.textContent='body.remote .hud,body.remote #team,body.remote #back,body.remote #pFull,body.remote #eye,body.remote #pals,body.remote #soloG,body.remote #pip,body.remote #bOut,body.remote #end .btns{display:none!important}';
  document.head.append(st);
  show('boot',false);show('home',false);show('ready',false);show('end',false);
  const sp=SPORTS.find(x=>x.id===REMOTE.game);
  if(!sp)return;   // 모르는 종목이면 화면을 비워둔다 (TV가 다시 고르면 iframe을 새로 띄운다)
  cfg.g=0;cfg.who=[REMOTE.c];cfg.pick=[REMOTE.c];cfg.n=1;G.back='';G.sp=sp;
  try{applyFace()}catch(e){}
  play();
  G.state='wait';G.cd=0;G.n=0;$('count').textContent='';   // meta.start 가 올 때까지 이 종목 무대를 준비 자세로 보여 준다
  addEventListener('message',e=>{
    if(e.source!==window.parent||!e.data||typeof e.data!=='object')return;
    const d=e.data;
    if(d.sportsRemote==='start'){const t=+d.t||0;if(t&&t!==RM.lastStartT){RM.lastStartT=t;remGo()}}
    else if(d.sportsRemote==='wake'){if(!REMOTE.mute)try{wake()}catch(e){}}
    else if(d.sportsRemote==='reset')remReset();
    else if(d.sportsRemote==='mute'&&REMOTE.slot===0){cfg.snd=!d.mute;if(d.mute){try{ac?.suspend?.()}catch(e){}}else wake()}
  });
  remConnect();
  setInterval(()=>{if(!RM.fetchBusy)remFetch()},1200);   // SSE가 끊기거나 막힌 곳을 위한 안전망
}

/* 📺 TV랑 같이 하기 — 각자 폰 세로 1명 전담 → 거실 TV 전광판 (버튼·시트·전송·가이드는 party-sync.js) */
if(!REMOTE)PS.init({
  WHO, SPORTS,
  name: k => WHO[k]?.name || '친구',
  toast: m => toast(m),
  wake: () => wake(),
  snd: () => snd('ding'),
  snap: () => ({ st: G.state, gid: G.sp?.id || '', score: Math.floor(G.v?.[0]?.s?.score || 0) }),
  camMode: () => cfg.m === 'cam',
  seeing: () => !!(P.cam.players && P.cam.players[0]),
  applyChar: (k, changed) => { cfg.pick = [k]; cfg.who = [k]; cfg.n = 1; cfg.g = 0; cfg.m = 'cam'; segO = false; mem.set('cfg', cfg); if (G.state === 'home' || G.state === 'boot') { try { cast(); segs(); } catch (e) {} } },
  pickGame: id => { if (G.state !== 'home') return false; const i = SPORTS.findIndex(x => x.id === id); if (i < 0) return false; slide(i); return true; },
  // TV의 '🚀 다 같이 시작!' — 어느 화면에 있든 그 종목 준비 화면으로 가서 카메라(또는 터치)가 준비되는 대로 바로 3-2-1 카운트다운 시작
  autoStart: (id, quiet) => {
    const s = SPORTS.find(x => x.id === id); if (!s) return false;
    let n = 0;
    const tick = () => {
      if (G.sp !== s || S_auto !== id) return;
      if (G.state === 'play' || G.state === 'count') return;
      if (G.state === 'ready') {
        if (cfg.m === 'touch' || (camOk && modelOk)) { try { wake(); } catch (e) {} play(); return; }
        const b = $('rGo');
        if (b && !b.disabled && b.textContent === '카메라 켜기') b.click();
      }
      if (++n < 120) setTimeout(tick, 250);
    };
    S_auto = id; S_quiet = !!quiet;   // TV가 출발을 알렸으면 폰은 3-2-1 소리를 내지 않고 조용히 같은 박에 출발 (TV 스피커 소리와 겹침 방지)
    try { wake(); } catch (e) {}
    G.back = '';
    wipe(s.c, () => { ready(s); setTimeout(tick, 60); });
    return true;
  }
});
let S_auto = '', S_quiet = false;
BGM.init({toast:t=>toast(t),getSnd:()=>cfg.snd});
applyFace();remInit();requestAnimationFrame(frame);
if(HOST&&!REMOTE){$('bOut').hidden=false;tell('ready',{games:SPORTS.map(x=>({id:x.id,name:x.name}))})}
if(!REMOTE){let k;try{k=sessionStorage.getItem('gs_next')}catch{}const s=SPORTS.find(x=>x.id===k);if(s&&cfg.m==='cam'){show('boot',false);ready(s)}else{G.state='boot';$('boot').querySelector('h1').innerHTML=(QUIZ?['냠냠','퀴즈']:['우당탕','거실 운동회']).map((l,a)=>[...l].map((c,i)=>c===' '?' ':`<span style="--i:${a*3+i}">${c}</span>`).join('')).join('<br>');$('boot').onclick=()=>{if(G.state!=='boot')return;wake();snd('boot');L.forEach(h=>h.hop=1.6);wipe('#f0452f',()=>{show('boot',false);home()})}}}
