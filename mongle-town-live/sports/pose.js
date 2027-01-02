// 카메라 → 몸 관절 → 게임 조작 신호. 영상은 이 기기 밖으로 나가지 않습니다.
// 동작인식 부품이 구글로 사용 통계를 보내려는 것을 막음
{const bad=u=>/odml\.pa\.googleapis|play\.googleapis\.com\/log/.test(String(u?.url??u)),f=window.fetch.bind(window);window.fetch=(u,o)=>bad(u)?Promise.resolve(new Response('{}')):f(u,o);const op=XMLHttpRequest.prototype.open,sd=XMLHttpRequest.prototype.send;XMLHttpRequest.prototype.open=function(m,u,...a){this._no=bad(u);return op.call(this,m,u,...a)};XMLHttpRequest.prototype.send=function(...a){if(!this._no)return sd.apply(this,a)}}
let lmCpu=false,lm=null, video=null, stream=null, lastT=-1, lastRun=0, slots=[], want=1, poses=2;
const fr=document.createElement('canvas'), fx=fr.getContext('2d'), sm=document.createElement('canvas'), sx=sm.getContext('2d');
export const cam={frame:fr,seq:0,on:false,players:[null,null,null,null],video:null,ms:0};
// TV랑 같이 하기(세로 1명 전담): 켜 두면 한 화면에서 '화면 가운데 + 가장 큰' 사람 딱 1명만 따라간다.
let SOLOG=false;
export const setSolo=(v)=>{SOLOG=!!v; cam.solo=SOLOG};
export const soloOn=()=>SOLOG;
// 가운데 밴드(화면 폭의 ±24%) 안에서 가운데에 가까울수록·클수록 높은 점수. 밴드에 아무도 없으면 최근에 쫓던 자리 주변만.
export function soloPick(ps,asp,s,now){
  if(ps.length===1) return ps[0];   // 화면에 1명만 잡혔으면 위치와 상관없이 그 사람만 따라간다 (세로 화면에서 밴드가 좁아 정가운데서 조금 비껴 서면 놓치던 문제)
  const mid=asp/2,band=asp*.42; let b=null,best=0;
  for(const o of ps){const dc=Math.abs(o.cx-mid); if(dc>band) continue; const sc=o.size*(1.2-.85*dc/band); if(sc>best){best=sc;b=o}}
  if(!b&&s&&s.x!=null&&now-s.seen<1500){let big=0; for(const o of ps){if(Math.abs(o.cx-s.x)>asp*.11) continue; if(o.size>big){big=o.size;b=o}}}
  return b;
}

async function grab(url,onp,base,span){
  const r=await fetch(url); if(!r.ok) throw new Error('load '+url);
  const total=+r.headers.get('content-length')||0, rd=r.body.getReader(), parts=[]; let n=0;
  for(;;){const {done,value}=await rd.read(); if(done)break; parts.push(value); n+=value.length; onp(base+span*(total?Math.min(1,n/total):Math.min(.95,n/14e6)));}
  onp(base+span); const u=new Uint8Array(n); let o=0; for(const p of parts){u.set(p,o);o+=p.length} return u;
}
export async function openCamera(){
  stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}});
  video=document.createElement('video'); video.playsInline=true; video.muted=true; video.srcObject=stream;
  await video.play(); cam.video=video;
}
export async function loadModel(onp){
  if(lm) return;
  const {PoseLandmarker}=await import('./lib/vision.js');
  const at=f=>new URL('./lib/'+f,import.meta.url).href;
  await grab(at('vision_wasm_internal.wasm'),onp,0,.65);
  const b64=JSON.parse(new TextDecoder().decode(await grab(at('pose.json'),onp,.65,.25)))[0], bin=atob(b64), model=Uint8Array.from(bin,c=>c.charCodeAt(0));
  const files={wasmLoaderPath:at('vision_wasm_internal.js'),wasmBinaryPath:at('vision_wasm_internal.wasm')};
  const make=d=>PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetBuffer:model.slice(),delegate:d},runningMode:'VIDEO',numPoses:2,minPoseDetectionConfidence:.4,minPosePresenceConfidence:.4,minTrackingConfidence:.4});
  try{lm=await make('GPU')}catch(e){lmCpu=true;lm=await make('CPU')}
  lmMake=async()=>{const o=await make(lmCpu?'CPU':'GPU');await o.setOptions({numPoses:1});return o};lms=[];if(want>1)more(want);
  onp(1);
}
export function start(n){want=n;slots=Array.from({length:4},newBody);cam.players=[null,null,null,null];cam.on=true;cam.t0=performance.now();tl.length=0;turn=0;if(n>1)more(n);if(lm&&poses!==n){poses=n;lm.setOptions({numPoses:n})}}
export function stop(){cam.on=false; if(stream)stream.getTracks().forEach(t=>t.stop()); stream=null; video=null; cam.video=null; cam.players=[null,null,null,null]}

const newBody=()=>({x:null,seen:0,unit:0,base:null,bx:null,hand:[{x:-.6,y:.9},{x:.6,y:.9}],v:[0,0],raw:[null,null],ext:[{hi:0,lo:0,dir:0},{hi:0,lo:0,dir:0}],last:{},up:false,t:0,pts:null,ev:[]});

export function tick(now){
  if(!cam.on||!lm||!video||video.readyState<2) return;
  if(video.currentTime===lastT||now-lastRun<(want>2?Math.min(85,Math.max(30,cam.ms*1.5)):30)) return;
  lastT=video.currentTime; lastRun=now;
  const a=performance.now(); const sc=Math.min(1,1280/Math.max(video.videoWidth,video.videoHeight)),fw=Math.round(video.videoWidth*sc),fh=Math.round(video.videoHeight*sc); if(fr.width!==fw||fr.height!==fh){fr.width=fw;fr.height=fh;const k=Math.min(1,640/Math.max(fw,fh));sm.width=Math.round(fw*k);sm.height=Math.round(fh*k)} fx.drawImage(video,0,0,fw,fh); sx.drawImage(fr,0,0,sm.width,sm.height); cam.seq++;
  const multi=want>=cam.split&&lms.length>=Math.min(want,2);if(multi){const z=Math.min(.25,Math.max(.01,(now-(zLast||now))/1000));zLast=now;lanes(now,video.videoWidth/video.videoHeight,z);cam.ms=cam.ms*.9+(performance.now()-a)*.1;return}
  let res; try{res=lm.detectForVideo(sm,now)}catch(e){return}
  cam.ms=cam.ms*.9+(performance.now()-a)*.1; const zdt=Math.min(.25,Math.max(.01,(now-(zLast||now))/1000));zLast=now;
  const asp=video.videoWidth/video.videoHeight;
  // 거울처럼 좌우를 뒤집고, 실제 비율로 바꿈
  let ps=(res.landmarks||[]).map(L=>{const p=L.map(q=>({x:(1-q.x)*asp,y:q.y,z:q.z*asp,s:q.visibility??1}));
    return {p,asp,cx:(p[11].x+p[12].x)/2,size:Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y)}}).filter(o=>o.size>.03);
  waveZone(asp,ps,zdt);
  ps=ps.filter((o,i)=>!ps.some((q,j)=>j<i&&Math.abs(q.cx-o.cx)<.08));
  if(want===1){
    let b=null; const s=slots[0];
    if(SOLOG) b=soloPick(ps,asp,s,now); else for(const o of ps) if(!b||score(o,s,now)>score(b,s,now)) b=o;
    feed(0,b,now);
  }else{
    ps.sort((a,b)=>b.size-a.size); ps=ps.slice(0,want).sort((a,b)=>a.cx-b.cx);
    const got=Array(want).fill(null);
    if(ps.length===want) ps.forEach((o,i)=>got[i]=o);            // 다 보이면 화면 왼쪽부터 차례로
    else{const pair=[]; ps.forEach((o,k)=>{for(let i=0;i<want;i++)pair.push([Math.abs(o.cx-(slots[i].x??asp*(i+.5)/want)),k,i])}); pair.sort((a,b)=>a[0]-b[0]); const used=new Set();
      for(const [,k,i] of pair) if(!got[i]&&!used.has(k)){got[i]=ps[k];used.add(k)}}
    for(let i=0;i<want;i++) feed(i,got[i],now);
  }
}
// 여럿이 나란히 설 때: 한 장에서 한꺼번에 찾으면 바로 옆 사람(특히 어른 옆 아이)을 놓침.
// 사람마다 자기 자리를 오려서 따로 찾고, 옆 사람이 있는 쪽은 가림. 왼쪽 자리부터 1번
const TS=448,at=document.createElement('canvas'),ax=at.getContext('2d'),tl=[];at.width=at.height=TS;
let lms=[],lmMake=null,lmBusy=false,turn=0,lane=40;
cam.split=2;
// 사람 수만큼 인식기를 준비. 기기가 못 버티면 만든 만큼만 돌려 씀
async function more(n){if(lmBusy||!lmMake)return;lmBusy=true;try{while(lms.length<n)lms.push(await lmMake())}catch(e){cam.few=true}lmBusy=false;if(want>n)more(want)}
const live=(s,now)=>s&&s.x!=null&&now-s.seen<450;
function tile(i,now,asp){
  const fh=fr.height,lw=asp/want,s=slots[i],on=live(s,now),mid=on?s.x:lw*(i+.5),t=tl[i]??={};
  // 보여 줄 범위(거울 좌표): 옆 사람이 잡혀 있으면 그 사람 머리 앞까지, 아니면 자기 자리 조금 바깥까지
  let a=on?0:lw*(i-.12),b=on?asp:lw*(i+1.12);const scan=!on&&now-Math.max(s.seen,cam.t0||0)>900&&(s.tr=(s.tr||0)+1)%2;if(scan){a=0;b=asp}
  for(let j=0;j<want;j++){if(j===i||scan)continue;const o=slots[j];if(live(o,now)){const r=Math.max(.05,o.size||.1)*.62;if(on?o.x<mid:j<i)a=Math.max(a,o.x+r);else b=Math.min(b,o.x-r)}else if(!on){if(j<i)a=Math.max(a,lw*(j+.88));else b=Math.min(b,lw*(j+.12))}}
  const c=on?s.x:scan?asp*((s.sc=(s.sc??i)+1)%(want*2)+.5)/(want*2):(Math.max(0,a)+Math.min(asp,b))/2;t.scan=scan;if(scan){a=Math.max(0,c-.26);b=Math.min(asp,c+.26)}t.c=t.c==null||!on?c:t.c+(c-t.c)*.08;   // 잡혀 있는 동안에는 천천히 옮김
  t.x0=asp-t.c-.5;a=Math.max(a,t.c-.5,0);b=Math.min(b,t.c+.5,asp);ax.fillStyle='#808080';ax.fillRect(0,0,TS,TS);if(b-a<.03)return null;
  const rx=asp-b;ax.drawImage(fr,rx*fh,0,(b-a)*fh,fh,(rx-t.x0)*TS,0,(b-a)*TS,TS);if(scan)for(const o of slots)if(live(o,now)){const r=Math.max(.05,o.size||.1)*.85;ax.fillRect((asp-o.x-r-t.x0)*TS,0,r*2*TS,TS)}return t}
function lanes(now,asp,zdt){
  const n=Math.min(want,lms.length),k=lane*n<46?n:Math.ceil(n/2),did=[];
  for(let z=0;z<k;z++){const i=turn++%n,t0=performance.now(),t=tile(i,now,asp);let L=null;if(t)try{L=lms[i].detectForVideo(at,now).landmarks?.[0]}catch(e){}lane=lane*.9+(performance.now()-t0)*.1;
    let o=null;if(L){const p=L.map(q=>({x:asp-(t.x0+q.x),y:q.y,z:q.z,s:q.visibility??1}));o={p,asp,cx:(p[11].x+p[12].x)/2,size:Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y)};if(o.size<.03)o=null}
    // 옆자리가 이미 잡은 사람이면 버림
    if(o)for(let j=0;j<n;j++){const q=slots[j];if(j===i||!live(q,now)||Math.abs(q.x-o.cx)>Math.max(q.size||0,o.size)*.45)continue;const l=m=>Math.abs(o.cx-asp*(m+.5)/want);if(!t.scan&&live(slots[i],now)&&l(i)<l(j)){q.x=null;q.seen=now-500}else{slots[i].x=null;o=null;break}}
    if(o)slots[i].size=o.size;did.push(o);feed(i,o,now);if(o&&t.scan){const v=slots.map((_,q)=>q).slice(0,n).filter(q=>live(slots[q],now)),w=v.map(q=>[slots[q],lms[q],tl[q]]).sort((x,y)=>x[0].x-y[0].x);v.forEach((q,m)=>{[slots[q],lms[q],tl[q]]=w[m];cam.players[q]=null})}}
  waveZone(asp,did.filter(Boolean),zdt)}
// 두 번째 방법: 관절을 못 찾아도 화면의 왼쪽·위·오른쪽에서 손이 흔들리면 알아챔. 몸이 있는 자리는 빼고 봄
let zLast=0,zP=null;const zc=document.createElement('canvas');zc.width=64;zc.height=48;const zx=zc.getContext('2d',{willReadFrequently:true});
export const zoneOf=(b,asp)=>{const cx=b?b.cx/asp:.5,S=b?Math.max(b.size,Math.hypot(b.p[0].x-b.cx,b.p[0].y-(b.p[11].y+b.p[12].y)/2)*1.1):.26,cy=b?(b.p[11].y+b.p[12].y)/2:.55,ny=b?b.p[0].y:.35,cl=(v,a,c)=>Math.max(a,Math.min(c,v)),w=S/asp;return{L:cl(cx-w*1.1,.1,.42),R:cl(cx+w*1.1,.58,.9),U:cl(ny-S*.6,.1,.4),y0:cy-S*1.5,y1:cl(cy+S*.55,.35,.95),x0:cx-w*1.1,x1:cx+w*1.1}};
export const zoneRun=(g,prev,W,H,Z,st,dt,busy)=>{const e=[0,0,0],n=[1,1,1];let all=0;for(let j=0;j<H;j++){const y=(j+.5)/H;for(let i=0;i<W;i++){const x=(i+.5)/W,m=Math.abs(g[j*W+i]-prev[j*W+i])>20;if(m)all++;const k=y<Z.U&&x>Z.x0&&x<Z.x1?1:x<Z.L&&y<Z.y1&&y>Z.y0?0:x>Z.R&&y<Z.y1&&y>Z.y0?2:-1;if(k<0)continue;n[k]++;if(m)e[k]++}}
  const q=e.map((v,k)=>v/n[k]),big=all/(W*H)>.5;st.e??=[0,0,0];st.a??=[0,0,0];let on=-1;for(let k=0;k<3;k++){st.e[k]+=(q[k]-st.e[k])*Math.min(1,dt*9);const o=Math.max(...[0,1,2].filter(z=>z!==k).map(z=>st.e[z])),hit=!big&&!busy&&st.e[k]>.055&&st.e[k]>o*1.7;st.a[k]=Math.max(0,Math.min(.6,st.a[k]+(hit?dt:-dt*1.6)));if(st.a[k]>.28&&(on<0||st.a[k]>st.a[on]))on=k}return on};
function waveZone(asp,ps,dt){zx.drawImage(sm,0,0,64,48);const d=zx.getImageData(0,0,64,48).data,g=new Uint8Array(3072);for(let j=0;j<48;j++)for(let i=0;i<64;i++){const k=(j*64+63-i)*4;g[j*64+i]=(d[k]*3+d[k+1]*6+d[k+2])/10}
  const b=[...ps].sort((a,c)=>c.size-a.size)[0],Z=zoneOf(b,asp);
  // 두 손이 또렷하게 내려와 있으면 뒤로 지나가는 사람을 손짓으로 착각하지 않게 쉼
  const down=!!b&&[15,16].every(i=>b.p[i].s>.75&&b.p[i].y<1&&b.p[i].y>(b.p[11].y+b.p[12].y)/2+b.size*1.1);
  const on=zP?zoneRun(g,zP,64,48,Z,cam.zs??={},dt,down):-1;zP=g;cam.Z=Z;cam.zone=on}
const cap1=v=>Math.max(-1.6,Math.min(1.6,v));
const score=(o,s,now)=>o.size-(s.x!=null&&now-s.seen<1500?Math.abs(o.cx-s.x)*.6:0);

function feed(i,o,now){
  const s=slots[i];
  if(!o){if(now-s.seen>700)cam.players[i]=null;return}
  // 가만히 있을 때의 떨림은 눌러 주고, 크게 움직이면 그대로 따라감
  if(s.P&&now-s.seen<400){const q=s.P,u=Math.max(.02,s.unit||o.size);for(let k=0;k<o.p.length;k++){const a=o.p[k],b=q[k],d=Math.hypot(a.x-b.x,a.y-b.y)/u,w=Math.min(1,.22+d*4.5);a.x=b.x+(a.x-b.x)*w;a.y=b.y+(a.y-b.y)*w;a.z=b.z+(a.z-b.z)*Math.min(1,w*.6)}o.cx=(o.p[11].x+o.p[12].x)/2}s.P=o.p;
  const p=o.p, dt=Math.max(.012,Math.min(.2,(now-s.t)/1000)), fresh=now-s.seen>700;
  s.t=now; s.seen=now; s.x=o.cx; s.pts=p;
  const cy=(p[11].y+p[12].y)/2, head=Math.hypot(p[0].x-o.cx,p[0].y-cy);
  const u=Math.max(o.size,head*1.15); s.unit=fresh||!s.unit?u:s.unit+(u-s.unit)*.06;
  const U=s.unit;
  if(fresh||s.base==null)s.base=cy; const rise=(s.base-cy)/U;           // + 위로, − 숙임
  s.base+=(cy-s.base)*Math.min(1,dt*(Math.abs(rise)>.3?.25:1.2));
  const mx=o.cx*.5+p[0].x*.5; if(s.bx==null)s.bx=mx; s.bx+=(mx-s.bx)*dt*.03;
  const pump=[];
  for(let h=0;h<2;h++){
    const w=p[15+h], sh=p[11+h], el=p[13+h], q=s.raw[h], A=o.asp||9;let wx=w.x,wy=w.y;
    // 팔을 쭉 뻗어 손이 화면 밖으로 나가면 어깨에서 팔꿈치 방향으로 이어서 손 위치를 짐작함
    if(w.s<.4){const out=el.x<.03||el.x>A-.03||el.y<.03||w.x<.02||w.x>A-.02||w.y<.02;if(el.s>.35||out){const dx=el.x-sh.x,dy=el.y-sh.y,l=Math.hypot(dx,dy)||1,k=Math.min(2.1,Math.max(1.8,U*.95/l*1.6));if(l>U*.12){wx=sh.x+dx*k;wy=sh.y+dy*k}else if(w.s<.25){s.v[h]*=.6;continue}}else if(w.s<.25){s.v[h]*=.6;continue}}
    const r={x:(wx-o.cx)/U,y:(wy-cy)/U,z:(w.z-sh.z)/U};
    if(q&&!fresh){const v=Math.hypot(r.x-q.x,r.y-q.y,(r.z-q.z)*.45)/dt; s.v[h]=s.v[h]*.35+v*.65}else s.v[h]=0;
    s.raw[h]=r; const H=s.hand[h]; const hk=Math.min(.95,.5+Math.hypot(r.x-H.x,r.y-H.y)*.9);H.x+=(r.x-H.x)*hk; H.y+=(r.y-H.y)*hk;
    // 휘두르기: 빨라지기 시작해서 느려질 때까지를 한 번으로 보고, 가장 빠른 순간의 세기와 움직인 방향을 남김
    const W=(s.wh??=[{},{}])[h]; if(q&&!fresh){const Z=W.z??=[];Z.push([now,r.x,r.y,r.z]);while(Z.length>2&&now-Z[1][0]>=65)Z.shift();const o=Z[0],sp=now-o[0]>300?0:Math.hypot(r.x-o[1],r.y-o[2],(r.z-o[3])*.3)/Math.max(.03,(now-o[0])/1000);   // 한 장씩 비교하면 떨림에 속으므로 0.07초 전과 비교
      
      if(!W.on){if(sp>3.4){Object.assign(W,{on:1,t0:now,x0:o[1],y0:o[2],pk:sp,top:r.y,bx:r.x})}}
      else{W.pk=Math.max(W.pk,sp);if(r.y<W.top){W.top=r.y;W.bx=r.x} if(sp<W.pk*.5||now-W.t0>450){W.on=0;const up=W.y0-W.top,dy=up>.3?up:W.y0-r.y,dx=(up>.3?W.bx:r.x)-W.x0;if(Math.hypot(dx,dy)>.4&&now-(s.last.whip||0)>380){s.last.whip=now;s.whip={p:W.pk,dx,dy,h,y0:W.y0};s.ev.push('whip')}}}}
    const e=s.ext[h];                                                     // 팔 흔들기 한 번 = 위아래 왕복 한 번
    if(e.dir>=0){e.hi=Math.max(e.hi,r.y); if(e.hi-r.y>.32){e.dir=-1;e.lo=r.y;pump.push(h)}}
    else{e.lo=Math.min(e.lo,r.y); if(r.y-e.lo>.32){e.dir=1;e.hi=r.y}}
  }
  const fire=(k,gap)=>{if(now-(s.last[k]||0)<gap)return; s.last[k]=now; if(!fresh)s.ev.push(k)};
  if(pump.length)fire('pump',170);
  if(s.v[0]>6)fire('punch0',330); if(s.v[1]>6)fire('punch1',330);
  if(Math.max(s.v[0],s.v[1])>7)fire("swing",480);
  const ny=(p[0].y-cy)/U, a=s.raw[0], b=s.raw[1], up=!!a&&!!b&&a.y<ny+.18&&b.y<ny+.18;
  if(up&&!s.up)fire('up',330); if(!up&&s.up&&!(a&&b&&(a.y>ny+.42||b.y>ny+.42))){}else s.up=up;
  if(rise>.4&&s.raw[0])fire('jump',700);
  // 다리: 서 있을 때보다 한쪽 무릎이나 발이 올라가면 든 것. 앉을 때는 양쪽이 같이 변하므로 두 다리의 차이로 봄
  const K=(s.K??=[{},{}]);let seen=true;for(let h=0;h<2;h++){const hp=p[23+h],kn=p[25+h],an=p[27+h],L=K[h];L.ok=!!kn&&hp.s>.3&&kn.s>.5&&kn.y<1.02;if(!L.ok){seen=false;continue}const ao=!!an&&an.s>.5&&an.y<1.02,k=(kn.y-hp.y)/U,a=ao?(an.y-hp.y)/U:null,o=ao?Math.abs(an.x-hp.x)/U:0,fs=fresh||L.k==null;L.k=fs?k:L.k+(k-L.k)*.6;if(a!=null)L.a=L.a==null||fs?a:L.a+(a-L.a)*.6;L.o=fs?o:(L.o||0)+(o-(L.o||0))*.6;
    L.K=L.K==null||fs?L.k:L.K+(L.k-L.K)*Math.min(1,dt*(L.k>L.K?6:.12));if(L.a!=null)L.A=L.A==null||fs?L.a:L.A+(L.a-L.A)*Math.min(1,dt*(L.a>L.A?6:.12))}
  if(seen){const d=K.map(L=>Math.max((L.K-L.k)/.24,L.a!=null?(L.A-L.a)/.42:0,(L.o-.75)/.35));for(let h=0;h<2;h++){const L=K[h],q=Math.max(d[h]-Math.max(0,d[1-h]),L.o>1?(L.o-.75)/.35-.4:0);if(!L.up&&q>1){L.up=1;L.t=now;fire('leg'+h,200)}else if(L.up&&q<.5)L.up=0}}else K[0].up=K[1].up=0;
  // 다리가 화면에 없을 때를 위한 몸 들썩임, 좌우 흔들기
  const bo=(s.bo??={y:cy,x:mx,hy:cy,hx:mx,dy:0,dx:0});if(fresh)Object.assign(bo,{hy:cy,hx:mx,dy:0,dx:0});for(const[a,w,T]of[[cy,'y',.13],[mx,'x',.3]]){const h='h'+w,q='d'+w;if(bo[q]>=0){bo[h]=Math.max(bo[h],a);if((bo[h]-a)/U>T){bo[q]=-1;bo[h]=a;if(!seen||w==='x')fire('bob',220)}}else{bo[h]=Math.min(bo[h],a);if((a-bo[h])/U>T){bo[q]=1;bo[h]=a}}}
  // 폴짝: 어깨가 아래에서 위로 올라간 순간
  const hq=(s.hp??={lo:cy,hi:cy,up:0});if(fresh)Object.assign(hq,{lo:cy,hi:cy,up:0});if(!hq.up){hq.lo=Math.max(hq.lo-dt*U*.12,cy);if((hq.lo-cy)/U>.15){hq.up=1;hq.hi=cy;fire('hop',240)}}else{hq.hi=Math.min(hq.hi,cy);if((cy-hq.hi)/U>.1){hq.up=0;hq.lo=cy}}
  // 몸을 돌린 정도: 0 정면, + 화면 오른쪽, 뒤돌면 약 3.14
  const wx=(p[12].x-p[11].x)/U,wz=(p[12].z-p[11].z)/U,hw=p[23].s>.3&&p[24].s>.3?(p[24].x-p[23].x)/U:wx*.6,fs=[0,2,5].reduce((a,k)=>a+p[k].s,0)/3;let yr=Math.atan2(cap1(wz*.75),wx+hw*.4);if(Math.abs(yr)>1.9&&fs>.92&&wx>.25)yr=0;s.yc??=1;s.ys??=0;if(fresh){s.yc=1;s.ys=0}s.yc+=(Math.cos(yr)-s.yc)*Math.min(1,dt*6);s.ys+=(Math.sin(yr)-s.ys)*Math.min(1,dt*6);const yaw=Math.atan2(s.ys,s.yc);
  // 온몸 움직임 세기(막춤용)
  let mv=0;const Z=s.Z;if(Z&&!fresh)for(const[i,w]of[[0,1],[11,.8],[12,.8],[15,.3],[16,.3],[25,1],[26,1],[27,.8],[28,.8]])if(p[i]?.s>.4&&Z[i])mv+=w*Math.max(0,Math.hypot(p[i].x-Z[i].x,p[i].y-Z[i].y)/U/dt-.35);s.Z=p;s.mv=(s.mv||0)+(Math.min(8,mv)-(s.mv||0))*Math.min(1,dt*4);
  const hx=(p[23].x+p[24].x)/2,hy=(p[23].y+p[24].y)/2,roll=p[23].s>.3&&p[24].s>.3?Math.atan2(hx-o.cx,hy-cy):0;const lg=K[0].up&&K[1].up?(K[0].t>K[1].t?0:1):K[0].up?0:K[1].up?1:-1;
  if(up)s.upT=now;
  cam.players[i]={whip:s.whip,hand:s.hand,duck:rise<-.42,leg:lg,legT:lg<0?0:now-K[lg].t,legs:seen,roll,move:s.mv,yaw,U,upHeld:up,rise,lean:Math.max(-1.6,Math.min(1.6,(mx-s.bx)/U)),energy:Math.max(s.v[0],s.v[1]),v:s.v,pts:p,asp:fr.width/(fr.height||1),body:s};
}
export function center(){for(const s of slots)s.bx=null}
export function take(i){const s=slots[i]; if(!s)return[]; const e=s.ev; s.ev=[]; return e}
export function _test(i,p,now,keep){slots.length||(slots=Array.from({length:4},newBody));feed(i,{p,cx:(p[11].x+p[12].x)/2,size:Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y)},now);return keep?0:take(i).map(k=>k==='whip'?[k,slots[i].whip]:k)}
