// 내가 그리는 캐릭터: 얼굴, 옷 앞, 옷 뒤. 그림은 이 기기에만 저장
import {T,LOOK,FACE,SKIN,SKIN0,SHIRT} from './world.js';
const N=256,mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c},$=i=>document.getElementById(i);
const COL=['#1d1230','#ffffff','#e0252c','#ff7a1a','#ffc52e','#35b84b','#18c5c0','#1f6bff','#7a35e8','#ff5fae','#ffb3c8','#8a5a34','#f3c7a0','#9aa3b5'],STAMP=['⭐','❤️','🌈','🦄','🐱','👑','🦖','⚽','🌸','🔥','🍓','💎'],TAB=[['f','얼굴'],['a','옷 앞'],['b','옷 뒤']];
export const DRAWN=[];   // DRAWN[사람]={f,a,b} 캔버스
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
export function initDraw(o){const{mem,snd,shoot1,wear,done,name}=o;let k=0,tab='f',col=COL[0],size=10,tool='pen',mir=false,undo=[],p=null;
  const has=(k,z)=>!!DRAWN[k]?.[z];
  // 그린 그림을 캐릭터에 입힘
  const apply=k=>{const d=DRAWN[k]||{};if(d.f){d.tf??=tex(d.f);d.tf.needsUpdate=true;wear(k,{t:d.tf,skin:SKIN[k].color.clone().set(SKIN0)})}for(const z of['a','b'])if(d[z]){const q='t'+z;d[q]??=tex(d[z]);d[q].needsUpdate=true}SHIRT[k]=d.a||d.b?{a:d.a&&d.ta,b:d.b&&d.tb}:null};
  const load=()=>Promise.all([0,1,2,3,4,5,6,7,8,9].flatMap(k=>TAB.map(([z])=>new Promise(r=>{const u=mem.get('dr'+z+k,null);if(!u)return r();const im=new Image();im.onload=()=>{const c=mk();c.getContext('2d').drawImage(im,0,0,N,N);(DRAWN[k]??={})[z]=c;r()};im.onerror=()=>r();im.src=u})))).then(()=>{for(const k in DRAWN)if(DRAWN[k])apply(+k)});
  const cur=()=>(DRAWN[k]??={})[tab]??=mk(),x=()=>cur().getContext('2d');
  const hex=n=>'#'+n.toString(16).padStart(6,'0');
  const paint=()=>{const c=$('drC'),g=c.getContext('2d'),S=c.width;g.clearRect(0,0,S,S);g.fillStyle=tab==='f'?hex(SKIN0):hex(LOOK[k].main);g.beginPath();if(tab==='f')g.ellipse(S/2,S/2,S*.497,S*.497,0,0,7);else g.roundRect?g.roundRect(0,0,S,S,S*.12):g.rect(0,0,S,S);g.fill();
    if(DRAWN[k]?.[tab])g.drawImage(DRAWN[k][tab],0,0,S,S);
    // 아직 아무것도 안 그렸으면 눈코입 자리를 흐리게 보여 줌
    if(tab==='f'&&!undo.length&&!mem.get('drf'+k,null)){g.save();g.globalAlpha=.28;g.strokeStyle='#1d1230';g.lineWidth=S/70;g.setLineDash([S/40,S/50]);for(const s of[-1,1]){g.beginPath();g.ellipse(S/2+s*S*.2,S*.42,S*.08,S*.1,0,0,7);g.stroke()}g.beginPath();g.arc(S/2,S*.58,S*.17,.35,2.8);g.stroke();g.restore()}};
  let pvT=0;const pv=(now)=>{clearTimeout(pvT);pvT=setTimeout(()=>{apply(k);if(DRAWN[k]?.a||DRAWN[k]?.b)LOOK[k].top=10;$('drP').src=shoot1(k,tab)},now?0:120)};
  const save=()=>{mem.set('dr'+tab+k,cur().toDataURL('image/png'));if(tab!=='f'){LOOK[k].top=10;mem.set('look'+k,LOOK[k])}};
  const push=()=>{undo.push(x().getImageData(0,0,N,N));if(undo.length>15)undo.shift()};
  const E=(t,s,c)=>{const e=document.createElement(t);if(s!=null)e.textContent=s;if(c)e.className=c;return e};
  const ui=()=>{$('drT').textContent=name(k)+' 캐릭터 그리기';$('drB').replaceChildren(...TAB.map(([z,t])=>{const b=E('button',t);b.setAttribute('aria-pressed',tab===z);b.onclick=()=>{tab=z;undo=[];ui();paint();pv(1);snd('tok')};return b}));
    $('drK').replaceChildren(...COL.map((c,i)=>{const b=E('button','','sw');b.style.background=c;b.setAttribute('aria-label','색 '+(i+1));b.setAttribute('aria-pressed',col===c);b.onclick=()=>{col=c;if(tool==='era'||STAMP.includes(tool))tool='pen';ui()};return b}));
    const T1=[['pen','붓'],['fill','채우기'],['era','지우개']],w=$('drW');w.replaceChildren(...T1.map(([v,t])=>{const b=E('button',t);b.setAttribute('aria-pressed',tool===v);b.onclick=()=>{tool=v;ui()};return b}),...[[5,'얇게'],[10,'보통'],[22,'굵게']].map(([v,t])=>{const b=E('button',t,'sz');b.setAttribute('aria-pressed',size===v);b.onclick=()=>{size=v;ui()};return b}));
    const m=E('button','양쪽 똑같이');m.setAttribute('aria-pressed',mir);m.onclick=()=>{mir=!mir;ui()};const u=E('button','되돌리기');u.onclick=()=>{if(!undo.length)return;x().putImageData(undo.pop(),0,0);save();paint();pv()};const z=E('button','다 지우기');z.onclick=()=>{push();x().clearRect(0,0,N,N);save();paint();pv();snd('poof')};$('drU').replaceChildren(m,u,z);
    $('drS').replaceChildren(...STAMP.map(s=>{const b=E('button',s);b.setAttribute('aria-pressed',tool===s);b.onclick=()=>{tool=s;ui()};return b}))};
  const at=e=>{const r=$('drC').getBoundingClientRect();return[(e.clientX-r.left)/r.width*N,(e.clientY-r.top)/r.height*N]};
  const seg=(a,b)=>{const g=x();g.save();g.lineCap=g.lineJoin='round';g.lineWidth=tool==='era'?size*1.8:size;g.strokeStyle=col;g.globalCompositeOperation=tool==='era'?'destination-out':'source-over';for(const s of mir?[0,1]:[0]){const f=v=>s?N-v:v;g.beginPath();g.moveTo(f(a[0]),a[1]);g.lineTo(f(b[0])+.01,b[1]);g.stroke()}g.restore()};
  const c=$('drC');c.onpointerdown=e=>{e.preventDefault();if(p)return;try{c.setPointerCapture(e.pointerId)}catch{}const q=at(e);push();
    if(tool==='fill'){flood(x(),q,col);if(mir)flood(x(),[N-q[0],q[1]],col);save();paint();pv();snd('ok');return}
    if(STAMP.includes(tool)){const g=x();for(const s of mir?[0,1]:[0]){g.save();g.font=(size*3+22)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(tool,s?N-q[0]:q[0],q[1]);g.restore()}save();paint();pv();snd('coin');return}
    p={id:e.pointerId,a:q};seg(q,q);paint()};
  c.onpointermove=e=>{if(!p||p.id!==e.pointerId)return;for(const o of e.getCoalescedEvents?.()?.length?e.getCoalescedEvents():[e]){const q=at(o);seg(p.a,q);p.a=q}paint()};
  c.onpointerup=c.onpointercancel=e=>{if(!p||p.id!==e.pointerId)return;p=null;save();pv()};
  // 선 안쪽만 색칠. 그림이 없는 곳은 투명이라 투명도까지 비교
  const flood=(g,q,c)=>{const im=g.getImageData(0,0,N,N),d=im.data,X=Math.max(0,Math.min(N-1,q[0]|0)),Y=Math.max(0,Math.min(N-1,q[1]|0)),i0=(Y*N+X)*4,B=[d[i0],d[i0+1],d[i0+2],d[i0+3]],C=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),same=i=>Math.abs(d[i+3]-B[3])<70&&(B[3]<40||Math.abs(d[i]-B[0])+Math.abs(d[i+1]-B[1])+Math.abs(d[i+2]-B[2])<90),seen=new Uint8Array(N*N),st=[Y*N+X];while(st.length){const n=st.pop();if(seen[n]||!same(n*4))continue;seen[n]=1;const a=n%N;if(a)st.push(n-1);if(a<N-1)st.push(n+1);if(n>=N)st.push(n-N);if(n<N*N-N)st.push(n+N)}
    // 선과 만나는 곳에 틈이 안 보이게 한 칸 넓힘
    for(let n=0;n<N*N;n++){const a=n%N,e=seen[n]||a&&seen[n-1]===1||a<N-1&&seen[n+1]===1||n>=N&&seen[n-N]===1||n<N*N-N&&seen[n+N]===1;if(!e)continue;const i=n*4;if(seen[n]){d[i]=C[0];d[i+1]=C[1];d[i+2]=C[2];d[i+3]=255}else{const al=d[i+3]/255;for(let z=0;z<3;z++)d[i+z]=d[i+z]*al+C[z]*(1-al);d[i+3]=255}}g.putImageData(im,0,0)};
  $('drX').onclick=()=>{const z=tab;mem.set('dr'+z+k,null);if(DRAWN[k]){DRAWN[k][z]=null;DRAWN[k]['t'+z]=null}if(z==='f'){FACE[k]=null;wear(k,null)}apply(k);if(!SHIRT[k]&&LOOK[k].top===10){LOOK[k].top=1;mem.set('look'+k,LOOK[k])}undo=[];paint();pv(1);snd('tok')};
  $('drO').onclick=()=>{$('draw').hidden=true;for(const[z]of TAB)if(DRAWN[k]?.[z]&&!mem.get('dr'+z+k,null)){DRAWN[k][z]=null}apply(k);done(k)};
  return{load,has,open(i){k=i;tab='f';undo=[];$('draw').hidden=false;ui();paint();pv(1)}}}
