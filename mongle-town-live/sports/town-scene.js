// 우리 가족 마을 — 큰 자연 산책 마을(숲길·꽃밭·나무다리·호수 낚시터·쉼터·언덕 전망대) 장식과 지형.
// 경로(닫힌 순환 산책로) · 높이(hgt) · 흔들리는 나뭇잎/풀/꽃 · 흐르는 물 · 구름/새/오리를 여기서 만든다.
import {T,Lam,M,put,tex,rbox,plain} from './world.js';
import {G,glow,sky} from './park.js';
const PI=Math.PI,cos=Math.cos,sin=Math.sin,cl=T.MathUtils.clamp;
let seed=20270102; const rnd=()=>(seed=(seed*1664525+1013904223)&0x7fffffff)/0x7fffffff;

export const ISL=24,POND=[10.5,7,4.6];                       // 마을 광장(꾸미기) 반경과 마을 연못
export const LAKE={x:-27,z:-69,r:14.8};                       // 넓은 호수 낚시터
export const HILL={x:-43,z:-15,r:17.5,h:6.4};                 // 언덕 전망대
export const BRIDGE={x0:-10.5,x1:4.6,z:-52.4,w:3.4,y:.34};    // 나무다리
export const PIER={x:-27.5,z0:-51.4,z1:-60.4,w:2.2,y:.34};    // 호수 낚싯다리
export const REST={bench:[-53.6,-34.2],table:[-54.9,-32.3],tree:[-56.4,-37.7]};
export const OVER={x:-45.2,z:-13.6};                          // 전망대 나무 데크
export const FISH={x:-27.5,z:-65.4};                          // 찌가 뜨는 자리
// 닫힌 순환 산책로 (총 길이 ~252) — 광장 출발 → 숲길 → 꽃밭길 → 나무다리 → 호수 → 쉼터 → 언덕 → 광장
export const TRAIL=[[15.4,12.4],[30.5,9.2],[41.3,-1.6],[43.5,-15.7],[37,-28.6],[28.4,-39.4],[17.6,-47],[4.6,-52.4],[-10.5,-52.4],[-22.4,-52.4],[-33.2,-51.3],[-44,-47],[-50.5,-37.3],[-50.5,-26.5],[-42.9,-14.6],[-31,-4.9],[-15.9,3.8],[-1.9,10.2],[7.8,12.4]];
export const ZONE=[[.10,.29,'forest'],[.29,.398,'flower'],[.398,.458,'bridge'],[.458,.62,'lake'],[.62,.685,'bench'],[.685,.855,'hill']];
const STREAM=[[-6.6,-28],[-5.2,-34],[-4.2,-41],[-3.6,-47],[-3.0,-52.4],[-4.8,-57.6],[-8.2,-62],[-12,-65.6],[-15.6,-68.2]];
const SW=[2.2,2.8,3.4,4.0,4.8,5.0,5.4,5.8,6.4];

// ── 산책로 표본(호 길이 s로 위치·방향을 바로 찾음)
const SAMP=[];let LEN=0;
{const n=TRAIL.length,pts=[];
 for(let i=0;i<n;i++){const p0=TRAIL[(i+n-1)%n],p1=TRAIL[i],p2=TRAIL[(i+1)%n],p3=TRAIL[(i+2)%n];
  for(let k=0;k<24;k++){const t=k/24,t2=t*t,t3=t2*t;const f=(a,b,c,d)=>0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);
   pts.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);}}
 for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  SAMP.push({x:a[0],z:a[1],s:LEN,tx:(b[0]-a[0])/d,tz:(b[1]-a[1])/d});LEN+=d;}
}
export const trLen=()=>LEN;
export function trAt(s){s=((s%LEN)+LEN)%LEN;let lo=0,hi=SAMP.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(SAMP[m].s<=s)lo=m;else hi=m-1;}
  const a=SAMP[lo],b=SAMP[(lo+1)%SAMP.length],bS=(lo+1===SAMP.length)?b.s+LEN:b.s,d=(bS-a.s)||1,u=cl((s-a.s)/d,0,1);return{x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,tx:a.tx+(b.tx-a.tx)*u,tz:a.tz+(b.tz-a.tz)*u};}
export function trNear(x,z){let bi=0,bd=1e9;for(let i=0;i<SAMP.length;i+=2){const q=SAMP[i],d=(q.x-x)*(q.x-x)+(q.z-z)*(q.z-z);if(d<bd){bd=d;bi=i;}}
  for(let j=Math.max(0,bi-1);j<Math.min(SAMP.length,bi+2);j++){const q=SAMP[j],d=(q.x-x)*(q.x-x)+(q.z-z)*(q.z-z);if(d<bd){bd=d;bi=j;}}
  return{s:SAMP[bi].s,x:SAMP[bi].x,z:SAMP[bi].z,d:Math.sqrt(bd)};}
export const zoneAt=s=>{const f=(((s%LEN)+LEN)%LEN)/LEN;for(const[a,b,n]of ZONE)if(f>=a&&f<b)return n;return 'plaza';};
// ── 땅 높이(언덕 + 나무다리·낚싯다리 위)
export function hgt(x,z){let y=0;const dh=Math.hypot(x-HILL.x,z-HILL.z);if(dh<HILL.r){const t=1-dh/HILL.r;y=HILL.h*t*t*(3-2*t);}
  if(x>BRIDGE.x0-.3&&x<BRIDGE.x1+.3&&Math.abs(z-BRIDGE.z)<BRIDGE.w/2)y=Math.max(y,BRIDGE.y);
  if(Math.abs(x-PIER.x)<PIER.w/2+.45&&z<PIER.z0+.35&&z>PIER.z1-.45)y=Math.max(y,PIER.y);
  return y;}

// ── 그림 재료
const grassTex=()=>tex(512,512,c=>{
  c.fillStyle='#86d96f';c.fillRect(0,0,512,512);
  const bl=(x,y,w,h,col)=>{for(const dx of[-512,0,512])for(const dy of[-512,0,512]){c.fillStyle=col;c.beginPath();c.ellipse(x+dx,y+dy,w,h,0,0,7);c.fill();}};
  for(let i=0;i<70;i++)bl((i*197+37)%512,(i*131+11)%512,26+(i%5)*9,16+(i%4)*7,i%3?'rgba(116,208,98,.5)':'rgba(170,236,142,.48)');
  for(let i=0;i<46;i++)bl((i*83+5)%512,(i*211+7)%512,14+(i%3)*6,9+(i%2)*5,'rgba(98,190,88,.35)');
  for(let i=0;i<48;i++){c.fillStyle=['rgba(255,255,255,.55)','rgba(255,240,150,.55)','rgba(255,190,215,.5)'][i%3];c.beginPath();c.arc((i*149+23)%512,(i*97+51)%512,2.3,0,7);c.fill();}
},58,58);
const pathTex=()=>tex(128,256,c=>{
  c.fillStyle='#f1ddb0';c.fillRect(0,0,128,256);
  for(let i=0;i<60;i++){c.fillStyle=i%2?'rgba(224,198,150,.8)':'rgba(255,244,214,.8)';c.beginPath();c.ellipse((i*47)%128,(i*73)%256,4+i%4,2.5+i%3,i,0,7);c.fill();}
  for(let i=0;i<14;i++){c.fillStyle='rgba(190,160,120,.55)';c.beginPath();c.ellipse((i*31+9)%128,(i*53+20)%256,5+i%3,3.5,0,0,7);c.fill();}
  c.fillStyle='rgba(150,190,110,.35)';for(const y of[0,128,256]){c.fillRect(0,y-3,128,6);}
},1,1);
const waterTex=(rx=1,ry=1)=>tex(128,256,c=>{
  const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#7fd9ff');g.addColorStop(1,'#59c2f2');c.fillStyle=g;c.fillRect(0,0,128,256);
  c.lineCap='round';for(let i=0;i<18;i++){c.strokeStyle=i%2?'rgba(255,255,255,.55)':'rgba(210,246,255,.6)';c.lineWidth=3+i%3;c.beginPath();const y=i*17+5,x=(i*53)%128;c.moveTo(x,y);c.bezierCurveTo(x+22,y-6,x+44,y+6,x+66,y);c.stroke();}
  for(let i=0;i<26;i++){c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc((i*41+13)%128,(i*67+7)%256,1.6,0,7);c.fill();}
},rx,ry);

function ribbon(pts,widths,y,uvScale){
  const n=pts.length,pos=[],uv=[],idx=[];let acc=0;
  for(let i=0;i<n;i++){const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];
    let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const nx=-tz,nz=tx,w=(typeof widths==='number'?widths:widths[i])/2;
    if(i>0)acc+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);
    const yy=(typeof y==='function')?y(p[0],p[1]):y;
    pos.push(p[0]+nx*w,yy,p[1]+nz*w,p[0]-nx*w,yy,p[1]-nz*w);uv.push(0,acc/uvScale,1,acc/uvScale);
    if(i<n-1){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
const crSpline=(pts,step)=>{const out=[],n=pts.length;for(let i=0;i<n-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(n-1,i+2)];
  for(let k=0;k<step;k++){const t=k/step,t2=t*t,t3=t2*t;const f=(a,b,c,d)=>0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);}}out.push(pts[n-1]);return out;};
// 꺾은선 위에서 가장 가까운 거리
const distTo=(line,x,z)=>{let b=1e9;for(let i=0;i<line.length-1;i++){const[a,b2]=line[i],[c,d]=line[i+1];const vx=c-a,vz=d-b2,L=vx*vx+vz*vz||1;const u=cl(((x-a)*vx+(z-b2)*vz)/L,0,1);const q=Math.hypot(x-(a+vx*u),z-(b2+vz*u));if(q<b)b=q;}return b;};

// 부드러운 나무(그루터기·둥근 잎 덩이) 한 그루: 줄기는 정적, 잎은 인스턴스(살랑임)
function makeForest(st){
  const can=[],tr=[];                // can: 잎 인스턴스, tr: 줄기 인스턴스
  const add=(x,z,h=5.2,type=0,sway=1)=>{
    const gy=hgt(x,z);tr.push({x,y:gy,z,h,r:.14+h*.036});
    const C=type===1?[0x8fd35a,0xa6e06a,0x79c94e]:type===2?[0xffb7d3,0xffc9df,0xff9ec4]:type===3?[0xf2b24a,0xf7c568,0xe89a3a]:[0x4fb85a,0x63c96a,0x3fa450,0x58bd62];
    for(let i=0;i<5;i++){const a=i/5*6.283+rnd()*1.2,rr=i?h*.23:0,s=(i?h*.215:h*.31)*(.85+rnd()*.3);
      can.push({x:x+cos(a)*rr,y:gy+h*(i?.82:1.02)+(rnd()-.5)*h*.08,z:z+sin(a)*rr,sx:s,sy:s*.82,sz:s,c:C[(i+rnd()*C.length|0)%C.length],ph:x*.07+z*.05+rnd()*2,k:sway});}
    return gy;
  };
  return{can,tr,add};
}

export function buildWorld(st){
  seed=20270102;
  const skym=sky(st,'#55b0ff','#bfe7ff','#fff0d4');st.background=null;st.fog=new T.Fog(0xd4edff,52,200);
  st.hemi.intensity=1.72;st.hemi.color.set(0xfffaf2);st.hemi.groundColor.set(0x9bd47c);st.sun.intensity=2.55;st.sun.color.set(0xfff1cc);
  const BASE={hi:st.hemi.intensity,hc:st.hemi.color.clone(),hg:st.hemi.groundColor.clone(),si:st.sun.intensity,sc:st.sun.color.clone(),fog:st.fog.color.clone(),sky:skym.material.color.clone()};
  const live=[],tick=[],solids=[];
  const L=(g)=>{g.userData.live=1;live.push(g);return g;};

  // ── 해님(따뜻한 햇살)
  const sd=[.36,.79,.50];
  glow(st,0xfff0b4,[sd[0]*210,sd[1]*210,sd[2]*210],78,.5);
  glow(st,0xfffbe2,[sd[0]*205,sd[1]*205,sd[2]*205],24,.95);

  // ── 넓은 풀밭 땅 + 먼 산·언덕
  put(st,new T.PlaneGeometry(460,460),Lam({map:grassTex()}),[0,-.02,0],null,[-PI/2,0,0]);
  for(let i=0;i<22;i++){const a=i/22*PI*2+(i%3)*.12,r=125+((i*7)%5)*17,col=[0x9bd4ae,0x8fcab2,0xa9d8c2,0xa0cfa8][i%4];
    put(st,'s',col,[cos(a)*r,-7,sin(a)*r],[44+((i*3)%4)*11,20+((i*5)%4)*6,38+((i*2)%3)*9]);}

  // ── 산책로 길(흙길 리본: 언덕 높이를 따라감, 나무다리 구간은 데크가 대신)
  const tp=[];const sB0=trNear(BRIDGE.x1,BRIDGE.z).s-1,sB1=trNear(BRIDGE.x0,BRIDGE.z).s+1;
  {const step=.75;for(let s=0;s<LEN;s+=step){if(s>sB0-1&&s<sB1+1)continue;const p=trAt(s);tp.push([p.x,p.z]);}}
  // 나무다리 양끝과 길을 이어 줌
  put(st,ribbon(tp,3.3,(x,z)=>hgt(x,z)+.035,3.4),Lam({map:pathTex(),roughness:.9}),[0,0,0]);

  // ── 시냇물(샘 → 나무다리 → 호수) + 돌·갈대
  const streamLine=crSpline(STREAM,5),swid=[];for(let i=0;i<streamLine.length;i++)swid.push(SW[Math.min(SW.length-1,Math.floor(i/5))]+Math.sin(i*.7)*.25);
  const wtStream=waterTex(1,1);wtStream.repeat.set(1,1);
  const streamMesh=put(L(st),ribbon(streamLine,swid,(x,z)=>.045,3.2),Lam({map:wtStream,transparent:true,opacity:.9,roughness:.12,emissive:0x1c5f7a,emissiveIntensity:.22}),[0,0,0]);
  tick.push((t,dt,g)=>{wtStream.offset.y-=dt*(.16+g*.05);});
  // 냇물 돌(인스턴스)
  const stoneGeo=new T.SphereGeometry(1,8,6),stoneList=[];
  for(let i=0;i<streamLine.length;i+=2){const p=streamLine[i],w=swid[i]/2+.28;
    for(const s of[-1,1])if(rnd()<.8){stoneList.push({x:p[0]+s*w*(0.9+rnd()*.3),z:p[1]+(rnd()-.5)*2,y:0,sx:.28+rnd()*.22,sy:.16+rnd()*.12,sz:.26+rnd()*.2,c:[0xc9ced6,0xb4bac4,0xdde1e8][i%3]});}}
  const stoneMesh=new T.InstancedMesh(stoneGeo,Lam({color:0xffffff,roughness:.9}),stoneList.length);stoneMesh.frustumCulled=false;
  {const m=new T.Matrix4(),c=new T.Color();stoneList.forEach((q,i)=>{stoneMesh.setMatrixAt(i,m.makeScale(q.sx,q.sy,q.sz).setPosition(q.x,q.y,q.z));stoneMesh.setColorAt(i,c.set(q.c));});}
  st.add(stoneMesh);
  // 샘터 바위와 작은 폭포
  {const sx=STREAM[0][0],sz=STREAM[0][1];for(const[dx,dz,s,c]of[[-1.2,-1.4,1.5,0xaab2bd],[1.3,-1.5,1.2,0xc4cad3],[0,-2.1,1.7,0x9aa3b0],[-2.2,-.6,.8,0xb6bdc8],[2.2,-.4,.7,0xaab2bd]])put(st,'s',c,[sx+dx,.35+(s-.7)*.3,sz+dz],[s,s*.8,s*.9]);}

  // ── 나무다리(나무 데크·난간)
  {const b=BRIDGE,len=b.x1-b.x0,cx=(b.x0+b.x1)/2;const g=new T.Group();st.add(g);
    for(let x=b.x0+.4;x<b.x1;x+=.62)put(g,rbox(.56,.12,b.w,.05),0xd9a35e,[x,b.y-.06,b.z]);
    for(const s of[-1,1]){for(let x=b.x0;x<=b.x1+.01;x+=2.15)put(g,rbox(.16,1.0,.16,.05),0x9a6a40,[x,b.y+.45,b.z+s*(b.w/2-.1)]);
      put(g,rbox(len,.1,.1,.04),0xc98553,[cx,b.y+.92,b.z+s*(b.w/2-.1)]);put(g,rbox(len,.06,.06,.03),0xc98553,[cx,b.y+.5,b.z+s*(b.w/2-.1)]);}
    for(const x of[b.x0,b.x1])for(const s of[-1,1])put(g,'c',0x8a5a35,[x-.01,.1,b.z+s*(b.w/2-.25)],[.14,.7,.14]);}

  // ── 호수 + 낚싯다리
  const wtLake=waterTex(4,4);wtLake.repeat.set(3,3);
  {put(L(st),'c',Lam({map:wtLake,transparent:true,opacity:.92,roughness:.1,emissive:0x1c5f7a,emissiveIntensity:.22}),[LAKE.x,.04,LAKE.z],[LAKE.r,.03,LAKE.r]);
    put(st,new T.RingGeometry(LAKE.r-.2,LAKE.r+1.25,44),Lam({color:0xe9d7a6,roughness:.95}),[LAKE.x,.012,LAKE.z],null,[-PI/2,0,0]);
    tick.push((t,dt,g)=>{wtLake.offset.x+=dt*.012;wtLake.offset.y-=dt*(.03+g*.01);});}
  // 호수 둘레 돌·갈대·수련
  {const reeds=[];for(let i=0;i<44;i++){const a=i/44*PI*2+rnd()*.1,rr=LAKE.r+.35+rnd()*.6,x=LAKE.x+cos(a)*rr,z=LAKE.z+sin(a)*rr;if(Math.abs(x-PIER.x)<2.4&&z<PIER.z0+1)continue;reeds.push({x,z,h:1.0+rnd()*.9,c:i%3?0x63b657:0x8fcf5a,ph:rnd()*6});}
    const rt=putReeds(st,reeds);if(rt)tick.push(rt);
    const reeds2=[];for(let i=0;i<26;i++){const k=(rnd()*(streamLine.length-2))|0,p=streamLine[k],w=swid[k]/2+.45;if(Math.abs(p[1]-BRIDGE.z)<3)continue;reeds2.push({x:p[0]+(rnd()<.5?-w:w),z:p[1]+(rnd()-.5)*2,h:.7+rnd()*.7,c:i%2?0x6cbd5a:0x9ad468,ph:rnd()*6});}
    const rt2=putReeds(st,reeds2);if(rt2)tick.push(rt2);}
  for(let i=0;i<9;i++){const a=i*1.7,r=2.5+(i*3.1)%8;const x=LAKE.x+cos(a)*r,z=LAKE.z+sin(a)*r;put(st,'c',0x57b85a,[x,.055,z],[.42,.03,.42]);if(i%3===0){const p=put(st,'s',0xff9ec4,[x,.14,z],[.14,.1,.14]);for(let k=0;k<5;k++)put(st,'s',k%2?0xffc4dc:0xff8fb8,[x+cos(k*1.257)*.13,.12,z+sin(k*1.257)*.13],[.09,.05,.09]);}}
  {const p=PIER,g=new T.Group();st.add(p.g=g);const Lp=p.z0-p.z1;
    for(let z=p.z0;z>p.z1;z-=.6)put(g,rbox(p.w,.12,.55,.05),0xd9a35e,[p.x,p.y-.06,z]);
    for(const s of[-1,1]){for(let z=p.z0-.2;z>p.z1;z-=1.9)put(g,rbox(.14,.95,.14,.04),0x9a6a40,[p.x+s*(p.w/2-.08),p.y+.42,z]);
      put(g,rbox(.08,.08,Lp+.2,.03),0xc98553,[p.x+s*(p.w/2-.08),p.y+.88,(p.z0+p.z1)/2]);}
    for(const s of[-1,1])for(const z of[p.z0-.4,p.z1+.4])put(g,'c',0x8a5a35,[p.x+s*(p.w/2-.2),-.2,z],[.12,1.1,.12]);
    put(g,rbox(2.4,.1,1.6,.04),0xd9a35e,[p.x,p.y-.05,p.z1+.6]);                 // 끝 넓은 자리
    put(g,'c',0x9a6a40,[p.x+1.55,p.y+.42,p.z1+1.0],[.24,.4,.24]);                 // 물고기 통
    put(g,'c',0xc98553,[p.x-1.5,p.y+.5,p.z1+.9],[.07,1.15,.07]);put(g,rbox(1.1,.08,.08,.03),0xc98553,[p.x-1.1,p.y+1.05,p.z1+.9]);  // 낚싯대 걸이
  }
  // 물결 고리(호수·연못) — 커졌다 사라짐
  const ripples=[];{const geo=new T.TorusGeometry(1,.03,6,36);for(let i=0;i<8;i++){const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3,depthWrite:false}));m.rotation.x=-PI/2;m.visible=false;st.add(m);ripples.push(m);}}
  let ripT=0;
  // 호수 물고기 점프 자리
  const fishSpots=[[-33,-70],[-22,-66],[-30,-74],[-17,-67],[-38,-64]];

  // ── 마을 연못(광장) + 오리
  {put(st,'c',Lam({color:0x5ccdf5,roughness:.12}),[POND[0],.045,POND[1]],[POND[2],.03,POND[2]]);
    for(let i=0;i<22;i++){const a=i/22*PI*2;put(st,'s',[0xc9ced6,0xb4bac4,0xdde1e8][i%3],[POND[0]+cos(a)*(POND[2]+.15),.06,POND[1]+sin(a)*(POND[2]+.15)],[.5,.28,.45]);}
    for(let i=0;i<5;i++)put(st,'c',0x57b85a,[POND[0]+cos(i*1.7)*2.8,.08,POND[1]+sin(i*1.7)*2.6],[.45,.04,.45]);
    for(let i=0;i<5;i++)put(st,'b',0xc98553,[POND[0]-POND[2]+.2+i*.42,.25,POND[1]],[.36,.1,1.7]);
    for(let i=0;i<30;i++){const a=i/30*PI*2,q=7.4+sin(a*3)*1.1;put(st,'c',0xf6e2b8,[cos(a)*q-1.5,.025,sin(a)*q-1.5],[.62+i%3*.08,.04,.55]);}
  }
  // 오리들(연못 3마리 + 호수 3마리)
  const ducks=[];
  {const mk=(col,sc)=>{const g=new T.Group();put(g,'s',col,[0,.2,0],[.3,.2,.42]);put(g,'s',col,[0,.44,.26],[.17,.17,.17]);put(g,'k',0xff9a2e,[0,.42,.44],[.07,.16,.06],[PI/2,0,0]);put(g,'s',0xffb33a,[0,.24,-.42],[.1,.07,.2],[.5,0,0]);for(const s of[-1,1])put(g,'s',0x2b1a3f,[s*.09,.49,.36],.025);g.scale.setScalar(sc);st.add(g);return g;};
    [[POND[0],POND[1],1.5,.5,0xfff6e6,1],[POND[0],POND[1],2.2,-.7,0xfff6e6,.85],[POND[0],POND[1],1.2,2.2,0xffe066,.6],
     [LAKE.x,LAKE.z,5.2,.4,0xfff6e6,1.1],[LAKE.x,LAKE.z,6.4,-.5,0xf7f2e2,.9],[LAKE.x,LAKE.z,4.6,1.5,0xffe066,.62]].forEach(([cx,cz,r,sp,col,sc],i)=>{
      const g=mk(col,sc);ducks.push({g,cx,cz,r,a:i*1.4,sp,y:DuckY(cx,cz,i)});});
  }
  function DuckY(cx,cz,i){return .075;}
  tick.push((t,dt)=>{for(const d of ducks){d.a+=dt*d.sp*.25;const x=d.cx+cos(d.a)*d.r,z=d.cz+sin(d.a)*d.r;d.g.position.set(x,d.y+sin(t*2+d.a)*.02,z);d.g.rotation.y=Math.atan2(-sin(d.a)*Math.sign(d.sp),cos(d.a)*Math.sign(d.sp))*.8+Math.sin(t+d.a)*.25;}});

  // ── 나무: 숲길·꽃밭가·언덕·광장 둘레·먼 숲
  const F=makeForest(st);
  // 숲길 구간: 길 양옆으로 빽빽하게
  {for(let s=24;s<74;s+=2.6){const p=trAt(s),nx=-p.tz,nz=p.tx;
    for(const sd2 of[-1,1]){for(let k=0;k<2;k++){const lat=4.2+k*4.6+rnd()*2.2,x=p.x+nx*sd2*lat+(rnd()-.5)*2,z=p.z+nz*sd2*lat+(rnd()-.5)*2;
      if(Math.hypot(x-POND[0],z-POND[1])<POND[2]+2||distTo(streamLine,x,z)<3.2||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+2)continue;
      F.add(x,z,4.6+rnd()*2.6,k===0&&rnd()<.22?2:rnd()<.2?1:0,1);}}}}
  // 숲길 바깥쪽 큰 나무들
  for(let i=0;i<14;i++){const s=20+rnd()*58,p=trAt(s),side=rnd()<.5?-1:1,lat=11+rnd()*9,x=p.x-p.tz*side*lat,z=p.z+p.tx*side*lat;if(Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+2.5||distTo(streamLine,x,z)<4)continue;F.add(x,z,5.5+rnd()*2.4,rnd()<.25?1:0,rnd()<.5?1:0);}
  // 꽃밭 주변
  for(let i=0;i<7;i++){const s=74+rnd()*26,p=trAt(s),side=rnd()<.5?-1:1,lat=10.5+rnd()*3.5,x=p.x-p.tz*side*lat,z=p.z+p.tx*side*lat;if(distTo(streamLine,x,z)<4.5||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+3)continue;F.add(x,z,5+rnd()*2.2,rnd()<.5?1:rnd()<.4?2:0,1);}
  // 쉼터 큰 그루터기 나무
  {const[R1,R2]=REST.tree;F.add(R1,R2,7.6,0,1);solids.push({x:R1,z:R2,r:.8});}
  // 언덕 위 전망대 나무들
  for(const[dx,dz,h,t]of[[-4.5,4.5,5.2,1],[5.2,3.2,4.8,2],[-3.2,-5.2,5.4,0],[6.2,-3.6,4.6,1]])F.add(HILL.x+dx,HILL.z+dz,h,t,1);
  // 광장 둘레(길 바깥) 나무
  for(const[x,z,h,t]of[[24,16,5.2,1],[33,12,5.6,0],[-12,18,5.4,2],[-24,14,5.0,1],[-30,2,5.2,0],[34,-8,5.6,0],[26,3,4.6,2]])F.add(x,z,h,t,1);
  // 먼 숲 실루엣(안 흔들림)
  for(let i=0;i<44;i++){const a=i/44*PI*2+rnd()*.06,r=64+rnd()*42,x=cos(a)*r,z=sin(a)*r-22;if(Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+4||Math.hypot(x-HILL.x,z-HILL.z)<HILL.r+2)continue;
    if(distTo(streamLine,x,z)<5)continue;F.add(x,z,6+rnd()*4,i%4===0?3:i%3===0?1:0,0);}
  // 꽃밭길 근처 & 호수 반대편 & 쉼터 뒤
  for(const[x,z,h,t]of[[-40,-38,5.4,1],[-58,-28,5.2,0],[-64,-45,5.6,1],[-36,-58,4.8,2],[-18,-84,5.2,1],[-48,-76,5.8,0],[-60,-60,5.0,2],[-14,-42,5.0,1],[-30,-32,5.4,0],[6,-30,4.8,2],[12,-16,5.0,1],[0,-44,5.2,0]])F.add(x,z,h,t,1);

  // 과일나무(숲길·꽃밭가) — 손 뻗어 따는 이벤트용
  const fruits=[];
  {const spots=[[31,1],[41,-1],[50,-1],[61,1],[68,-1]];
    for(const[s,side]of spots){const p=trAt(s),nx=-p.tz,nz=p.tx,lat=3.4+rnd()*1.0,x=p.x+nx*side*lat,z=p.z+nz*side*lat;
      if(distTo(streamLine,x,z)<3||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+1.5)continue;
      const gy=F.add(x,z,3.6+rnd()*.5,4,1);
      const isPeach=side>0;for(let k=0;k<9;k++){const a=k*2.3,r=.9+rnd()*1.1;put(st,'s',isPeach?0xff8a6a:0xf23b3b,[x+cos(a)*r,gy+2.2+rnd()*1.3,z+sin(a)*r],.17);}
      fruits.push({x,z,peach:isPeach});solids.push({x,z,r:.42});}}
  // 줄기·잎 인스턴스 만들기
  {const tm=new T.InstancedMesh(new T.CylinderGeometry(.72,1,1,8),Lam({color:0x9a6a40,roughness:.9}),F.tr.length);tm.frustumCulled=false;const m=new T.Matrix4();
    F.tr.forEach((q,i)=>{tm.setMatrixAt(i,m.makeScale(q.r,q.h,q.r).setPosition(q.x,q.y+q.h/2,q.z));});tm.castShadow=tm.receiveShadow=true;st.add(tm);
    const cm=new T.InstancedMesh(new T.SphereGeometry(1,12,9),Lam({color:0xffffff,roughness:.92}),F.can.length);cm.frustumCulled=false;const c=new T.Color(),q0=new T.Quaternion(),q1=new T.Quaternion(),e=new T.Euler();
    F.can.forEach((q,i)=>{cm.setMatrixAt(i,m.compose(new T.Vector3(q.x,q.y,q.z),q0,e.set(0,0,0),new T.Vector3(q.sx,q.sy,q.sz)));cm.setColorAt(i,c.set(q.c));});
    cm.castShadow=cm.receiveShadow=true;st.add(cm);
    tick.push((t,dt,g)=>{let dirty=false;for(let i=0;i<F.can.length;i++){const q=F.can[i];if(!q.k)continue;const a=sin(t*1.25+q.ph)*.045+sin(t*2.1+q.ph*2)*.012,g2=a*(1+g*.5);m.compose(v3.set(q.x+sin(g2)*.12,q.y+cos(g2)*.03,q.z+sin(g2*1.3)*.1),q1.setFromEuler(e.set(g2*.5,0,g2*.75)),v3b.set(q.sx,q.sy,q.sz));cm.setMatrixAt(i,m);dirty=true;}if(dirty)cm.instanceMatrix.needsUpdate=true;});}
  const v3=new T.Vector3(),v3b=new T.Vector3();

  // ── 숲길 햇살 기둥(반투명)
  {const mat=new T.MeshBasicMaterial({color:0xfff6c8,transparent:true,opacity:.05,side:2,depthWrite:false,blending:T.AdditiveBlending,fog:false});
    for(const s of[29,38,47,57,66]){const p=trAt(s);const m=new T.Mesh(new T.CylinderGeometry(1.2,2.8,16,10,1,true),mat);m.position.set(p.x+ (rnd()-.5)*2, 8, p.z+(rnd()-.5)*2);m.rotation.z=.38;m.rotation.x=.15;st.add(m);} }

  // ── 꽃밭(코스모스·유채) — 띠 밑판 + 인스턴스 꽃
  const heads=[],stems=[];
  {const addFlower=(x,z,col,h)=>{const y=hgt(x,z);stems.push({x,y,z,h,ph:rnd()*6,c:0x58b84e});heads.push({x,y:y+h,z,col,ph:stems[stems.length-1].ph,k:.16+rnd()*.08});};
    // 밑판 색 띠
    for(let s=74;s<100;s+=2.2){const p=trAt(s),nx=-p.tz,nz=p.tx;
      for(const side of[-1,1]){const lat=5.6;const x=p.x+nx*side*lat,z=p.z+nz*side*lat;if(distTo(streamLine,x,z)<4||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+1.5)continue;
        put(st,'c',side>0?0xf1c6d8:0xe3e26a,[x,.018,z],[4.2,.012,3.4]);}}
    // 유채(노랑, 바깥쪽) · 코스모스(분홍·흰·연보라, 안쪽)
    for(let s=73;s<101;s+=.55){const p=trAt(s),nx=-p.tz,nz=p.tx;
      for(const side of[-1,1])for(let k=0;k<2;k++){const lat=2.4+rnd()*7.2,x=p.x+nx*side*lat+(rnd()-.5)*.9,z=p.z+nz*side*lat+(rnd()-.5)*.9;
        if(distTo(streamLine,x,z)<2.6||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+1.2||Math.abs(z-BRIDGE.z)<2.4&&x>BRIDGE.x0-1&&x<BRIDGE.x1+1)continue;
        if(side<0)addFlower(x,z,[0xffd83a,0xffe25a,0xffc82e][(rnd()*3)|0],.55+rnd()*.45);
        else addFlower(x,z,[0xff9ec9,0xffc7de,0xffffff,0xd9a8ff,0xff7fb4][(rnd()*5)|0],.5+rnd()*.45);}}}
  const flowerTick=(()=>{const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
    const sm=new T.InstancedMesh(new T.CylinderGeometry(.02,.025,1,4),Lam({color:0xffffff,roughness:.9}),stems.length),hm=new T.InstancedMesh(new T.SphereGeometry(1,7,5),Lam({color:0xffffff,roughness:.8}),heads.length);
    sm.frustumCulled=hm.frustumCulled=false;const c=new T.Color(),v=new T.Vector3(),s=new T.Vector3();
    stems.forEach((q2,i)=>{sm.setColorAt(i,c.set(q2.c));hm.setColorAt(i,c.set(heads[i].col));});
    st.add(sm);st.add(hm);
    return(t,dt,g)=>{for(let i=0;i<stems.length;i++){const a=stems[i],h=heads[i],sw=sin(t*1.9+a.ph)*.13*(1+g*.6);sm.setMatrixAt(i,m.compose(v.set(a.x,a.y+a.h/2,a.z),q.setFromEuler(e.set(sw*.4,0,sw)),s.set(1,a.h,1)));
        const hh=a.h*(1-.18*Math.abs(sw));hm.setMatrixAt(i,m.compose(v.set(a.x+sin(sw)*a.h*.6,a.y+hh,a.z+sin(sw*1.3)*a.h*.5),q.setFromEuler(e.set(0,a.ph,sw)),s.set(h.k,h.k*.72,h.k)));}
      sm.instanceMatrix.needsUpdate=hm.instanceMatrix.needsUpdate=true;};
  })();
  tick.push(flowerTick);

  // ── 풀숲(인스턴스) — 길가·들판·언덕에 살랑이는 풀
  {const gs=[];for(let i=0;i<300;i++){const s=rnd()*LEN,p=trAt(s),side=rnd()<.5?-1:1,lat=2.1+rnd()*13,x=p.x-p.tz*side*lat,z=p.z+p.tx*side*lat;
      if(Math.hypot(x-POND[0],z-POND[1])<POND[2]+.6||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+.4||distTo(streamLine,x,z)<2.2)continue;
      if(s>73&&s<101&&(lat>2.3&&lat<9.8))continue;
      gs.push({x,z,y:hgt(x,z),h:.3+rnd()*.42,c:[0x63c95c,0x7ad86a,0x4fb850,0x8fe078][(rnd()*4)|0],p:rnd()*6});}
    for(let i=0;i<130;i++){const a=rnd()*PI*2,r=6+rnd()*54,x=cos(a)*r,z=sin(a)*r-24;if(Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+.6||distTo(streamLine,x,z)<2.2||Math.hypot(x-POND[0],z-POND[1])<POND[2]+.5||Math.hypot(x-HILL.x,z-HILL.z)<HILL.r&&rnd()<.4)continue;gs.push({x,z,y:hgt(x,z),h:.3+rnd()*.4,c:[0x63c95c,0x7ad86a,0x4fb850][(rnd()*3)|0],p:rnd()*6});}
    const gm=new T.InstancedMesh(new T.ConeGeometry(.12,.62,4),Lam({color:0xffffff,roughness:.9}),gs.length);gm.frustumCulled=false;
    const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color(),v=new T.Vector3(),s=new T.Vector3();
    gs.forEach((q2,i)=>gm.setColorAt(i,c.set(q2.c)));st.add(gm);
    tick.push((t,dt,g)=>{for(let i=0;i<gs.length;i++){const a=gs[i],sw=sin(t*2.2+a.p)*.2*(1+g*.7);gm.setMatrixAt(i,m.compose(v.set(a.x,a.y+.2,a.z),q.setFromEuler(e.set(sw,0,sw*.6)),s.set(1,a.h*1.6,1)));}gm.instanceMatrix.needsUpdate=true;});}

  // ── 언덕(지형 메쉬) + 전망대
  {const rings=16,segs=40,pos=[],uv=[],idx=[];
    for(let j=0;j<=rings;j++){const d=HILL.r*j/rings;for(let k=0;k<segs;k++){const a=k/segs*PI*2,x=HILL.x+cos(a)*d,z=HILL.z+sin(a)*d;pos.push(x,hgt(x,z)+.015,z);uv.push(x/7,z/7);}}
    for(let j=0;j<rings;j++)for(let k=0;k<segs;k++){const a=j*segs+k,b=j*segs+(k+1)%segs,c2=(j+1)*segs+k,d2=(j+1)*segs+(k+1)%segs;idx.push(a,b,c2,b,d2,c2);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const hm=new T.Mesh(g,Lam({map:grassTex(),roughness:.95,side:2}));st.add(hm);}
  {const y=hgt(OVER.x,OVER.z);const g=new T.Group();st.add(g);
    put(g,rbox(4.6,.16,3.8,.08),0xd9a35e,[OVER.x,y+.08,OVER.z]);
    for(const[dx,dz]of[[-2.1,-1.7],[2.1,-1.7],[-2.1,1.7],[2.1,1.7]])put(g,'c',0x9a6a40,[OVER.x+dx,y-.2,OVER.z+dz],[.1,.9,.1]);
    for(const s of[-1,1]){for(const dx of[-2.2,-1.1,0,1.1,2.2])put(g,rbox(.11,.95,.11,.04),0x9a6a40,[OVER.x+dx,y+.6,OVER.z+s*1.8]);put(g,rbox(4.6,.09,.09,.04),0xc98553,[OVER.x,y+1.06,OVER.z+s*1.8]);}
    put(g,rbox(2.2,.08,.5,.05),0xd9a35e,[OVER.x-1.0,y+.5,OVER.z-1.5]);for(const dx of[-1.8,-.2])put(g,rbox(.12,.4,.4,.04),0x9a6a40,[OVER.x+dx,y+.25,OVER.z-1.5]); // 벤치
    // 망원경
    const tx=OVER.x+1.6,tz=OVER.z+1.1;put(g,'c',0x6a7a8a,[tx,y+.5,tz],[.05,.95,.05],[0,0,.22]);put(g,'c',0x6a7a8a,[tx-.12,y+.5,tz+.1],[.05,.95,.05],[.2,0,-.2]);put(g,'c',0x6a7a8a,[tx+.1,y+.5,tz-.1],[.05,.95,.05],[-.2,0,-.1]);
    put(g,'c',0xd9a13a,[tx+.15,y+1.05,tz-.1],[.12,1.5,.12],[-.75,2.5,0]);put(g,'c',0x4a5a7a,[tx-.1,y+1.26,tz-.62],[.13,.1,.13],[-.75,2.5,0]);
    // 현수막 깃발
    put(g,'c',0x9a6a40,[OVER.x-2.3,y+1.5,OVER.z-.6],[.06,3.0,.06]);put(g,rbox(.06,.8,1.2,.03),0xff6f61,[OVER.x-2.3,y+2.5,OVER.z-.6]);
    SOLIDS_OVER(solids);}
  function SOLIDS_OVER(sol){for(const dx of[-2.2,2.2])sol.push({x:OVER.x+dx,z:OVER.z,r:.35});}

  // ── 쉼터(나무 벤치 + 그루터기 탁자 + 물병·컵 + 표지판)
  {const[bx,bz]=REST.bench,[tx,tz]=REST.table;const yb=hgt(bx,bz);const g=new T.Group();st.add(g);
    const yaw=Math.atan2(LAKE.x-bx,LAKE.z-bz);
    const b=new T.Group();b.position.set(bx,yb,bz);b.rotation.y=yaw;g.add(b);
    for(let i=0;i<3;i++){put(b,rbox(2.3,.08,.24,.04),0xd9a05e,[0,.5,-.24+i*.25]);}
    for(let i=0;i<2;i++)put(b,rbox(2.3,.22,.08,.04),0xd9a05e,[0,.86+i*.24,-.42],[.12,0,0]);
    for(const s of[-1,1]){put(b,rbox(.1,.5,.7,.04),0x4a5a7a,[s*1.05,.28,0]);put(b,rbox(.1,.1,.66,.03),0x4a5a7a,[s*1.05,.62,.02]);}
    put(g,'c',0x9a6a40,[tx,yb+.24,tz],[.42,.52,.42]);put(g,'c',0xd9a05e,[tx,yb+.52,tz],[.46,.06,.46]);
    put(g,'c',0x8fd8ff,[tx-.1,yb+.78,tz],[.075,.28,.075]);put(g,'c',0x4f8fd0,[tx-.1,yb+.95,tz],[.05,.06,.05]);
    put(g,'c',0xffffff,[tx+.16,yb+.62,tz+.08],[.085,.12,.085]);
    solids.push({x:bx,z:bz,r:1.0},{x:tx,z:tz,r:.55});}

  // ── 이정표 표지판
  const sign=(x,z,yaw,txt)=>{const g=new T.Group();g.position.set(x,hgt(x,z),z);g.rotation.y=yaw;st.add(g);
    put(g,'c',0x9a6a40,[0,.75,0],[.07,1.5,.07]);
    put(g,rbox(1.5,.62,.1,.06),0xfff7e6,[0,1.42,0]);
    const t=plain(txt,.34,{bg:'#fff7e6',fill:'#2b6b3a',w:800});t.position.set(0,1.42,.07);g.add(t);
    solids.push({x,z,r:.22});};
  {const p=trAt(0.6);sign(p.x-p.tz*2.6,p.z+p.tx*2.6,Math.atan2(-p.tx,-p.tz),'산책로 출발');}
  {const p=trAt(26),nx=-p.tz,nz=p.tx;sign(p.x+nx*2.7,p.z+nz*2.7,Math.atan2(-p.tx,-p.tz)*.6,'햇살 숲길');}
  {const p=trAt(75),nx=-p.tz,nz=p.tx;sign(p.x-nx*2.6,p.z-nz*2.6,Math.atan2(p.tx,p.tz)*.7,'꽃밭길');}
  {const p=trAt(118),nx=-p.tz,nz=p.tx;sign(p.x-nx*2.8,p.z-nz*2.8,Math.atan2(p.tx,p.tz)*.8,'호수 낚시터');}
  sign(REST.bench[0]+1.8,REST.bench[1]+2.2,Math.atan2(-1,.3),'쉼터');
  sign(OVER.x+1.9,OVER.z-2.5,Math.atan2(1,0)*.8,'전망대');

  // ── 구름(둥실)·하늘 새
  const clouds=[];{for(let i=0;i<12;i++){const g=new T.Group();const n=3+(i%3);for(let k=0;k<n;k++)put(g,'s',0xffffff,[(k-(n-1)/2)*1.8,(k%2)*.5,(k*7%3-1)*.7],[1.5+(k%2)*.5,1.0+(k%2)*.3,1.4]);g.scale.setScalar(2.0+(i%4)*1.1);const a=i/12*PI*2,r=48+(i*13)%46;g.position.set(cos(a)*r,19+(i%4)*4.5,sin(a)*r-24);g.userData.live=1;g.userData.a=a;g.userData.r=r;g.userData.y=19+(i%4)*4.5;st.add(g);clouds.push(g);} }
  tick.push((t,dt)=>{for(const c of clouds){c.userData.a+=dt*.011;c.position.set(cos(c.userData.a)*c.userData.r,c.userData.y+sin(t*.3+c.userData.a)*.4,sin(c.userData.a)*c.userData.r-24);} });
  const birds=[];{const mat=new T.MeshBasicMaterial({color:0x3a4a6a});for(let i=0;i<5;i++){const g=new T.Group();const wl=new T.Mesh(new T.PlaneGeometry(1.1,.34),mat),wr=new T.Mesh(new T.PlaneGeometry(1.1,.34),mat);wl.position.x=-.55;wr.position.x=.55;wl.material.side=wr.material.side=2;g.add(wl);g.add(wr);const a=i*1.3,r=30+i*7;g.position.set(cos(a)*r,17+i*2.2,sin(a)*r-24);g.userData={a,r,y:17+i*2.2,sp:.09+i*.01,ph:i*1.7,wl,wr};st.add(g);birds.push(g);} }
  tick.push((t)=>{for(const b of birds){const u=b.userData;u.a+=.02*u.sp*10;b.position.set(cos(u.a)*u.r,u.y+sin(t*.9+u.ph)*.6,sin(u.a)*u.r-24);b.rotation.y=-u.a;const fl=sin(t*7+u.ph)*.55;u.wl.rotation.z=fl;u.wr.rotation.z=-fl;} });

  // ── 살랑이는 낙하 꽃잎(인스턴스)
  const petals=[];for(let i=0;i<34;i++)petals.push({x:(rnd()-.5)*90,z:rnd()*80-60,y:rnd()*8,p:rnd()*6,sp:.25+rnd()*.35,r:.4+rnd()*.8,c:[0xffc2dc,0xffe0ee,0xffffff,0xfff0b0][i%4]});
  const pm=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}),petals.length);pm.frustumCulled=false;
  {const c=new T.Color();petals.forEach((q,i)=>pm.setColorAt(i,c.set(q.c)));}st.add(pm);
  {const m=new T.Matrix4(),q0=new T.Quaternion(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3();
   tick.push((t,dt,g)=>{for(let i=0;i<petals.length;i++){const a=petals[i];a.y-=dt*(a.sp+g*.9);if(a.y<.1){a.y=7+rnd()*3;a.x=(rnd()-.5)*90;a.z=rnd()*80-60;}m.compose(v.set(a.x+sin(t*.8+a.p)*a.r,a.y,a.z+cos(t*.6+a.p)*a.r),q.setFromEuler(e.set(t*1.5+a.p,t+a.p,sin(t+a.p))),s.set(.1,.03,.07));pm.setMatrixAt(i,m);}pm.instanceMatrix.needsUpdate=true;});}

  // ── 소나기(빗줄기 인스턴스) + 무지개 — 마을의 날씨 연출
  const rainN=230,rainM=new T.InstancedMesh(new T.BoxGeometry(.045,.8,.045),new T.MeshBasicMaterial({color:0xdcecff,transparent:true,opacity:0,depthWrite:false,fog:false}),rainN);
  rainM.frustumCulled=false;rainM.visible=false;st.add(rainM);
  const rdrops=[];for(let i=0;i<rainN;i++)rdrops.push({x:(rnd()-.5)*30,y:rnd()*13,z:(rnd()-.5)*30,sp:14+rnd()*7});
  const rb=new T.Group();rb.visible=false;st.add(rb);
  {const cols=[0xff5a5a,0xffa03a,0xffe04a,0x5ad06a,0x4aa8ff,0xa06aff];cols.forEach((c,i)=>{const m=new T.Mesh(new T.TorusGeometry(9-i*.42,.3,6,44,PI),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,fog:false,depthWrite:false}));rb.add(m);});}
  let rainK=0,rainTarget=0,rbT=0;
  const nat={
    solids,fruits,ducks,fishSpots,ripples,LAKE,
    setRain(k){rainTarget=k;}, rainbow(t){rbT=t||4.5;rb.visible=true;},
    get raining(){return rainK>.05;}
  };
  nat.tick=(t,dt,gust,hx=0,hz=0)=>{
    for(const f of tick)f(t,dt,gust||0);
    // 비: 하늘·햇살이 차츰 흐려지고 빗줄기가 떨어짐
    rainK+=(rainTarget-rainK)*Math.min(1,dt*(rainTarget?1.6:1.2));
    if(Math.abs(rainTarget-rainK)<.002)rainK=rainTarget;
    const k=cl(rainK,0,1);
    st.hemi.intensity=BASE.hi*(1-k*.4);st.hemi.color.copy(BASE.hc).lerp(new T.Color(0xa8b6cc),k*.75);st.hemi.groundColor.copy(BASE.hg).lerp(new T.Color(0x6a7f7c),k*.6);
    st.sun.intensity=BASE.si*(1-k*.72);st.sun.color.copy(BASE.sc).lerp(new T.Color(0xbcc7d8),k*.7);
    st.fog.color.copy(BASE.fog).lerp(new T.Color(0x8a98ad),k*.8);skym.material.color.copy(BASE.sky).lerp(new T.Color(0x77879c),k*.75);
    if(k>.01){rainM.visible=true;rainM.material.opacity=.62*k;const rv=new T.Matrix4(),rq=new T.Quaternion(),re=new T.Euler(.12,0,.08);
      for(let i=0;i<rainN;i++){const d=rdrops[i];d.y-=d.sp*dt;if(d.y<0){d.y=12+rnd()*2;d.x=(rnd()-.5)*30;d.z=(rnd()-.5)*30;}
        rainM.setMatrixAt(i,rv.compose(new T.Vector3(hx+d.x-d.y*.1,d.y,hz+d.z),rq.setFromEuler(re),new T.Vector3(1,1,1)));}
      rainM.instanceMatrix.needsUpdate=true;}else if(rainM.visible){rainM.visible=false;}
    // 무지개: 산책 궤적 앞쪽 하늘에 짜잔
    if(rbT>0){rbT-=dt;const p=trAt(trNear(hx,hz).s+16);rb.position.set(p.x, hgt(p.x,p.z)+1.2, p.z);rb.rotation.y=Math.atan2(hx-p.x,hz-p.z);const sc=Math.min(2.0,.6+(4.5-rbT)*.9);rb.scale.setScalar(sc*1.6);rb.children.forEach((m,i)=>{m.material.opacity=.8*Math.min(1,rbT*1.2);});if(rbT<=0)rb.visible=false;}
    // 물결 고리: 호수·연못에 랜덤하게 커졌다 사라짐
    ripT-=dt;if(ripT<=0){ripT=.55;const r=ripples.find(q=>!q.visible);if(r){const own=rnd()<.55;const cx=own?LAKE.x+(rnd()-.5)*LAKE.r*1.3:POND[0]+(rnd()-.5)*POND[2],cz=own?LAKE.z+(rnd()-.5)*LAKE.r*1.3:POND[1]+(rnd()-.5)*POND[2];r.position.set(cx,.075,cz);r.scale.setScalar(.3);r.userData={t:0,x:cx,z:cz};r.visible=true;}}
    for(const r of ripples){if(!r.visible)continue;r.userData.t+=dt;const u=r.userData.t/1.6;r.scale.setScalar(.3+u*2.6);r.material.opacity=.34*(1-u);if(u>=1)r.visible=false;}
  };
  return nat;
}

// 갈대(인스턴스) — 호수 둘레와 냇가
function putReeds(st,reeds,y){
  if(!reeds.length)return;
  const m=new T.InstancedMesh(new T.ConeGeometry(.09,.9,4),Lam({color:0xffffff,roughness:.9}),reeds.length);m.frustumCulled=false;
  const mt=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color(),v=new T.Vector3(),s=new T.Vector3();
  reeds.forEach((r,i)=>m.setColorAt(i,c.set(r.c)));st.add(m);
  return(t,dt,g)=>{for(let i=0;i<reeds.length;i++){const a=reeds[i],sw=sin(t*1.8+a.ph)*.16*(1+g*.5);mt.compose(v.set(a.x,a.y+a.h/2,a.z),q.setFromEuler(e.set(sw*.5,0,sw)),s.set(1,a.h*1.5,1));m.setMatrixAt(i,mt);}m.instanceMatrix.needsUpdate=true;};
}
