// 우리 가족 마을 — 하늘전망대 일직선 힐링 산책(6단계 · 총 420 유닛)의 지형·장식·배경.
// 출발 소나무 숲길(0~70) → 들꽃·나비 언덕길(70~140) → 폭포 나무다리(140~210) → 호수 낚시터(210~282)
// → 동네 산책길(282~350) → 구름 위 하늘전망대(350~420).
// 배경: 실제 숲·유채꽃밭·폭포·호수·동네 골목길·구름 사진 6장(sports/assets/skywalk) ↔ 3D 자연 배경 1탭 전환.
import {T,Lam,M,put,tex,rbox,plain,text3} from './world.js';
import {G,glow,sky} from './park.js';
const PI=Math.PI,cos=Math.cos,sin=Math.sin,cl=T.MathUtils.clamp;
let seed=20270102; const rnd=()=>(seed=(seed*1664525+1013904223)&0x7fffffff)/0x7fffffff;
const ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};

export const LEN=420,ISL=24;
export const PLAZA={x:-20,z:-316};                             // 꾸미기 광장 — 동네 산책길 옆
export const POND=[PLAZA.x+10.5,PLAZA.z+7,4.6];                // 광장 연못
export const LAKE={x:15.5,z:-252,r:11};                        // 호수 낚시터
export const PIER={z:-252,x0:1.7,x1:11.2,w:2.4,y:.36};         // 낚싯다리(길에서 호수 쪽 +x로)
export const FISH={x:15.4,z:-252};                             // 찌가 뜨는 자리
export const BRIDGE={s0:164,s1:186,y:.42,w:3.6,z0:-186,z1:-164}; // 폭포 나무다리
export const HILL={x:-11,z:-112,r:12,h:2.2};                   // 들꽃 언덕
export const REST={bench:[-3.4,-119],table:[-4.9,-117.2],tree:[-6.8,-123]};
export const OVER={x:0,z:-404,y:10.2};                         // 하늘전망대 데크
export const SKY={s0:352,s1:392,h:10.2};                       // 하늘전망대 계단 오르막
export const ZONE=[[0,70,'forest'],[70,140,'flower'],[140,210,'bridge'],[210,282,'lake'],[282,350,'village'],[350,LEN+1,'sky']];
export const PHOTOS=['assets/skywalk/01_forest.jpg','assets/skywalk/05_flower.jpg','assets/skywalk/02_waterfall.jpg','assets/skywalk/03_lake.jpg','assets/skywalk/06_village.jpg','assets/skywalk/04_sky.jpg'];
const ZP={forest:0,flower:1,bridge:2,lake:3,village:4,sky:5};
export const photoFor=z=>ZP[z]??0;

export const trLen=()=>LEN;
export const trAt=s=>{s=cl(s,0,LEN);return{x:0,z:-s,tx:0,tz:-1}};
export const trNear=(x,z)=>{const s=cl(-z,0,LEN);return{s,x:0,z:-s,d:Math.abs(x)}};
export const zoneAt=s=>{for(const[a,b,n]of ZONE)if(s>=a&&s<b)return n;return 'sky'};
export const groundY=s=>s<=SKY.s0?0:SKY.h*ss(SKY.s0,SKY.s1,s);
export function hgt(x,z){const s=-z;let y=groundY(s);
  if(s>BRIDGE.s0-.3&&s<BRIDGE.s1+.3&&Math.abs(x)<BRIDGE.w/2)y=Math.max(y,BRIDGE.y);
  if(Math.abs(z-PIER.z)<PIER.w/2+.5&&x>PIER.x0-.6&&x<PIER.x1+1.5)y=Math.max(y,PIER.y);
  if(s<SKY.s0){const dh=Math.hypot(x-HILL.x,z-HILL.z);if(dh<HILL.r){const t=1-dh/HILL.r;y+=HILL.h*t*t*(3-2*t);}}
  return y;}

// ── 그림 재료
const grassTex=(rx,ry)=>tex(512,512,c=>{
  c.fillStyle='#86d96f';c.fillRect(0,0,512,512);
  const bl=(x,y,w,h,col)=>{for(const dx of[-512,0,512])for(const dy of[-512,0,512]){c.fillStyle=col;c.beginPath();c.ellipse(x+dx,y+dy,w,h,0,0,7);c.fill();}};
  for(let i=0;i<70;i++)bl((i*197+37)%512,(i*131+11)%512,26+(i%5)*9,16+(i%4)*7,i%3?'rgba(116,208,98,.5)':'rgba(170,236,142,.48)');
  for(let i=0;i<46;i++)bl((i*83+5)%512,(i*211+7)%512,14+(i%3)*6,9+(i%2)*5,'rgba(98,190,88,.35)');
  for(let i=0;i<48;i++){c.fillStyle=['rgba(255,255,255,.55)','rgba(255,240,150,.55)','rgba(255,190,215,.5)'][i%3];c.beginPath();c.arc((i*149+23)%512,(i*97+51)%512,2.3,0,7);c.fill();}
},rx,ry);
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
// 폭포 떨어지는 물결
const fallTex=()=>tex(128,256,c=>{
  c.clearRect(0,0,128,256);
  for(let i=0;i<52;i++){const x=(i*29)%128,w=2+(i%4)*2;c.fillStyle=i%3?'rgba(255,255,255,.9)':'rgba(215,244,255,.85)';c.fillRect(x,0,w,256);}
  for(let i=0;i<46;i++){c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse((i*53)%128,(i*37)%256,2.6,10+i%6,0,0,7);c.fill();}
  for(let i=0;i<26;i++){c.fillStyle='rgba(190,232,255,.8)';c.beginPath();c.ellipse((i*71)%128,(i*59)%256,1.8,7,0,0,7);c.fill();}
},1,1);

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
const distTo=(line,x,z)=>{let b=1e9;for(let i=0;i<line.length-1;i++){const[a,b2]=line[i],[c,d]=line[i+1];const vx=c-a,vz=d-b2,L=vx*vx+vz*vz||1;const u=cl(((x-a)*vx+(z-b2)*vz)/L,0,1);const q=Math.hypot(x-(a+vx*u),z-(b2+vz*u));if(q<b)b=q;}return b;};

// 부드러운 나무 한 그루: 줄기는 인스턴스, 잎은 살랑이는 인스턴스
function makeForest(){
  const can=[],tr=[];
  const add=(x,z,h=5.2,type=0,sway=1)=>{
    const gy=hgt(x,z);tr.push({x,y:gy,z,h,r:type===5?.1+h*.028:.14+h*.036});
    const C=type===5?[0x2f8f5a,0x3fa564,0x267348,0x37a05e]:type===1?[0x8fd35a,0xa6e06a,0x79c94e]:type===2?[0xffb7d3,0xffc9df,0xff9ec4]:type===3?[0xf2b24a,0xf7c568,0xe89a3a]:[0x4fb85a,0x63c96a,0x3fa450,0x58bd62];
    if(type===5){for(let i=0;i<6;i++){const a=i*1.05+rnd()*1.4,rr=i?h*.15*(1-i*.09):0,s=h*(.205-i*.016)*(.9+rnd()*.25);
        can.push({x:x+cos(a)*rr,y:gy+h*(.6+i*.083),z:z+sin(a)*rr,sx:s,sy:s*.62,sz:s,c:C[(i+rnd()*C.length)|0],ph:x*.07+z*.05+rnd()*2,k:sway});}}
    else for(let i=0;i<5;i++){const a=i/5*6.283+rnd()*1.2,rr=i?h*.23:0,s=(i?h*.215:h*.31)*(.85+rnd()*.3);
        can.push({x:x+cos(a)*rr,y:gy+h*(i?.82:1.02)+(rnd()-.5)*h*.08,z:z+sin(a)*rr,sx:s,sy:s*.82,sz:s,c:C[(i+rnd()*C.length)|0],ph:x*.07+z*.05+rnd()*2,k:sway});}
    return gy;
  };
  return{can,tr,add};
}

export function buildWorld(st){
  seed=20270102;
  const skym=sky(st,'#55b0ff','#bfe7ff','#fff0d4');st.background=null;st.fog=new T.Fog(0xd4edff,50,150);
  st.hemi.intensity=1.72;st.hemi.color.set(0xfffaf2);st.hemi.groundColor.set(0x9bd47c);st.sun.intensity=2.55;st.sun.color.set(0xfff1cc);
  const BASE={hi:st.hemi.intensity,hc:st.hemi.color.clone(),hg:st.hemi.groundColor.clone(),si:st.sun.intensity,sc:st.sun.color.clone(),fog:st.fog.color.clone(),sky:skym.material.color.clone()};
  const live=[],tick=[],solids=[];
  const L=g=>{g.userData.live=1;live.push(g);return g};

  // ── 해님(히어로를 따라다님)
  const sunG=new T.Group();st.add(sunG);
  glow(sunG,0xfff0b4,[80,168,110],80,.5);glow(sunG,0xfffbe2,[78,164,108],24,.95);

  // ── 넓은 풀밭 땅(z +80 ~ -392)
  put(st,new T.PlaneGeometry(210,472),Lam({map:grassTex(26,59)}),[0,-.02,-156],null,[-PI/2,0,0]);

  // ── 먼 산·언덕(3D 배경 모드에서만)
  const hillsG=new T.Group();st.add(hillsG);L(hillsG);
  for(let i=0;i<22;i++){const s=6+i*19,x=(i%2?1:-1)*(74+((i*7)%5)*7),col=[0x9bd4ae,0x8fcab2,0xa9d8c2,0xa0cfa8][i%4];
    put(hillsG,'s',col,[x,-8,-s],[40+((i*3)%4)*10,21+((i*5)%4)*6,36+((i*2)%3)*9]);}
  for(let i=0;i<9;i++)put(hillsG,'s',[0x9fd0c0,0x8fc8b4,0xa6d6c6][i%3],[((i*3)%5-2)*34,-12,-486-i*16],[64,32,28]);

  // ── 흙길 산책로(다리·계단 구간은 데크가 대신)
  const pathMat=Lam({map:pathTex(),roughness:.9});
  put(st,ribbon([[0,1],[0,-BRIDGE.s0]],3.4,(x,z)=>hgt(x,z)+.035,3.4),pathMat,[0,0,0]);
  put(st,ribbon([[0,-BRIDGE.s1],[0,-SKY.s0]],3.4,(x,z)=>hgt(x,z)+.035,3.4),pathMat,[0,0,0]);

  // ── 나무·꽃 심을 자리(나중에 인스턴스로 한꺼번에)
  const F=makeForest();
  const hillBlock=HILL.r+2.2;

  // ══════ 1) 출발 소나무 숲길 (s 0~70) ══════
  for(let s=2;s<70;s+=2.3){for(const sd of[-1,1])for(let k=0;k<2;k++){const lat=4.0+k*4.3+rnd()*2.4,x=sd*lat+(rnd()-.5)*1.6,z=-s+(rnd()-.5)*1.8;
    if(Math.abs(x)<2.7)continue;F.add(x,z,5.4+rnd()*2.6,(k===0&&rnd()<.18)||rnd()<.1?1:5,1);}}
  for(let s=8;s<70;s+=7){for(const sd of[-1,1]){const x=sd*(12.5+rnd()*8),z=-s+(rnd()-.5)*4;F.add(x,z,6.6+rnd()*2.6,rnd()<.3?1:5,rnd()<.55?1:0);}}

  // ══════ 2) 들꽃·나비 언덕길 (s 70~140) ══════
  for(let s=74;s<140;s+=5.5){for(const sd of[-1,1]){const x=sd*(10.5+rnd()*8),z=-s+(rnd()-.5)*3;if(Math.hypot(x-HILL.x,z-HILL.z)<hillBlock)continue;F.add(x,z,4.6+rnd()*2.4,rnd()<.45?1:rnd()<.3?2:0,1);}}
  for(const[dx,dz,t]of[[-3.4,2.6,2],[4.6,-3.4,1]])F.add(HILL.x+dx,HILL.z+dz,4.6,t,1);
  // 들꽃 밭(줄기+꽃잎 인스턴스)
  {const heads=[],stems=[];
   const addFl=(x,z,col,h)=>{const y=hgt(x,z),ph=rnd()*6;stems.push({x,y,z,h,ph,c:0x58b84e});heads.push({x,y:y+h,z,col,ph,k:.16+rnd()*.08});};
   for(let s=71;s<139;s+=2.4)for(const side of[-1,1])put(st,'c',side>0?0xf1e08a:0xf1c6d8,[side*6.2,hgt(side*6.2,-s)+.018,-s],[4.6,.012,3.8]);
   for(let s=72;s<139;s+=.78)for(const side of[-1,1])for(let k=0;k<2;k++){const lat=2.3+rnd()*7.0,x=side*lat+(rnd()-.5)*.9,z=-s+(rnd()-.5)*.9;
     if(hgt(x,z)>.25||Math.abs(x-REST.bench[0])<1.8&&Math.abs(z-REST.bench[1])<1.6)continue;
     if(side>0)addFl(x,z,[0xffd83a,0xffe25a,0xffc82e][(rnd()*3)|0],.5+rnd()*.45);
     else addFl(x,z,[0xff9ec9,0xffc7de,0xffffff,0xd9a8ff,0xff7fb4][(rnd()*5)|0],.45+rnd()*.45);}
   if(stems.length){const sm=new T.InstancedMesh(new T.CylinderGeometry(.02,.025,1,4),Lam({color:0xffffff,roughness:.9}),stems.length),hm=new T.InstancedMesh(new T.SphereGeometry(1,7,5),Lam({color:0xffffff,roughness:.8}),heads.length);
     sm.frustumCulled=hm.frustumCulled=false;const c=new T.Color(),v=new T.Vector3(),s=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
     stems.forEach((q2,i)=>{sm.setColorAt(i,c.set(q2.c));hm.setColorAt(i,c.set(heads[i].col));});st.add(sm);st.add(hm);
     tick.push((t,dt,g)=>{for(let i=0;i<stems.length;i++){const a=stems[i],h=heads[i],sw=sin(t*1.9+a.ph)*.13*(1+g*.6);
       sm.setMatrixAt(i,m.compose(v.set(a.x,a.y+a.h/2,a.z),q.setFromEuler(e.set(sw*.4,0,sw)),s.set(1,a.h,1)));
       const hh=a.h*(1-.18*Math.abs(sw));hm.setMatrixAt(i,m.compose(v.set(a.x+sin(sw)*a.h*.6,a.y+hh,a.z+sin(sw*1.3)*a.h*.5),q.setFromEuler(e.set(0,a.ph,sw)),s.set(h.k,h.k*.72,h.k)));}
       sm.instanceMatrix.needsUpdate=hm.instanceMatrix.needsUpdate=true;});}}
  // 들꽃 언덕 지형
  {const rings=14,segs=34,pos=[],uv=[],idx=[];
   for(let j=0;j<=rings;j++){const d=HILL.r*j/rings;for(let k=0;k<segs;k++){const a=k/segs*PI*2,x=HILL.x+cos(a)*d,z=HILL.z+sin(a)*d;pos.push(x,hgt(x,z)+.02,z);uv.push(x/7,z/7);}}
   for(let j=0;j<rings;j++)for(let k=0;k<segs;k++){const a=j*segs+k,b=j*segs+(k+1)%segs,c2=(j+1)*segs+k,d2=(j+1)*segs+(k+1)%segs;idx.push(a,b,c2,b,d2,c2);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   st.add(new T.Mesh(g,Lam({map:grassTex(9,9),roughness:.95,side:2})));}
  // 쉼터 벤치(물 한 모금 쉬어가기) — 길 왼쪽
  {const[bx,bz]=REST.bench,[tx2,tz2]=REST.table;const yb=hgt(bx,bz);const g=new T.Group();st.add(g);
   const b=new T.Group();b.position.set(bx,yb,bz);b.rotation.y=PI/2;g.add(b);
   for(let i=0;i<3;i++)put(b,rbox(2.3,.08,.24,.04),0xd9a05e,[0,.5,-.24+i*.25]);
   for(let i=0;i<2;i++)put(b,rbox(2.3,.22,.08,.04),0xd9a05e,[0,.86+i*.24,-.42],[.12,0,0]);
   for(const s of[-1,1]){put(b,rbox(.1,.5,.7,.04),0x4a5a7a,[s*1.05,.28,0]);put(b,rbox(.1,.1,.66,.03),0x4a5a7a,[s*1.05,.62,.02]);}
   put(g,'c',0x9a6a40,[tx2,yb+.24,tz2],[.42,.52,.42]);put(g,'c',0xd9a05e,[tx2,yb+.52,tz2],[.46,.06,.46]);
   put(g,'c',0x8fd8ff,[tx2-.1,yb+.78,tz2],[.075,.28,.075]);put(g,'c',0x4f8fd0,[tx2-.1,yb+.95,tz2],[.05,.06,.05]);
   put(g,'c',0xffffff,[tx2+.16,yb+.62,tz2+.08],[.085,.12,.085]);
   solids.push({x:bx,z:bz,r:.95},{x:tx2,z:tz2,r:.5});}

  // ══════ 3) 폭포 나무다리 (s 140~210) ══════
  const streamLine=crSpline([[13.0,-175.6],[9,-175.2],[5,-175],[0,-175],[-4,-175.2],[-8,-175.8],[-13,-177],[-18,-178.6],[-21,-179.6]],4);
  const swid=[];for(let i=0;i<streamLine.length;i++)swid.push(3.0+sin(i*.55)*.45);
  const wtStream=waterTex(1,1);wtStream.repeat.set(1,1);
  put(L(st),ribbon(streamLine,swid,()=>.05,3.2),Lam({map:wtStream,transparent:true,opacity:.9,roughness:.12,emissive:0x1c5f7a,emissiveIntensity:.22}),[0,0,0]);
  tick.push((t,dt)=>{wtStream.offset.y-=dt*.24;});
  {put(L(st),'c',Lam({map:waterTex(2,2),transparent:true,opacity:.9,roughness:.1,emissive:0x1c5f7a,emissiveIntensity:.2}),[-22.8,.045,-180.2],[4.8,.03,3.8]);}
  // 냇물 돌
  {const gStone=new T.SphereGeometry(1,8,6),list=[];
   for(let i=0;i<streamLine.length;i+=2){const p=streamLine[i],w=swid[i]/2+.28;for(const s of[-1,1])if(rnd()<.8)list.push({x:p[0]+(rnd()-.5)*.6,z:p[1]+s*w*(.9+rnd()*.3),sx:.3+rnd()*.22,sy:.17+rnd()*.12,sz:.28+rnd()*.2,c:[0xc9ced6,0xb4bac4,0xdde1e8][i%3]});}
   const sm=new T.InstancedMesh(gStone,Lam({color:0xffffff,roughness:.9}),list.length);sm.frustumCulled=false;const m=new T.Matrix4(),c=new T.Color();
   list.forEach((q,i)=>{sm.setMatrixAt(i,m.makeScale(q.sx,q.sy,q.sz).setPosition(q.x,q.sy*.5,q.z));sm.setColorAt(i,c.set(q.c));});st.add(sm);}
  // 폭포(바위 절벽 + 흐르는 물 + 물안개 + 포말)
  {for(const[x,y,z,sx,sy,sz,c]of[[18.8,4.4,-175.6,5.6,9.6,7.6,0x9aa5b0],[18.0,3.8,-182.4,4.6,7.8,5.2,0xa7b0ba],[18.0,3.4,-169.2,4.6,7.0,5.0,0x8f99a4],[21.2,5.8,-175.6,5.4,9.2,6.4,0x87919c]])put(st,'s',c,[x,y,z],[sx,sy,sz]);
   for(const[x,y,z,s]of[[16.4,8.8,-179.8,2.0],[16.2,7.0,-172.0,1.7],[17.6,9.6,-175.6,2.2],[15.2,3.0,-182.0,1.4],[15.2,2.7,-169.6,1.3]])put(st,'s',0x4fb85a,[x,y,z],[s,s*.6,s]);
   const wf=fallTex(),wf2=wf.clone();wf2.needsUpdate=true;
   const wm1=new T.MeshBasicMaterial({map:wf,transparent:true,opacity:.95,fog:false,side:2,depthWrite:false}),wm2=wm1.clone();wm2.map=wf2;wm2.opacity=.6;
   const p1=new T.Mesh(new T.PlaneGeometry(3.8,9.0),wm1);p1.position.set(15.5,5.0,-175.6);p1.rotation.y=-PI/2;st.add(p1);
   const p2=new T.Mesh(new T.PlaneGeometry(5.4,8.8),wm2);p2.position.set(15.9,4.9,-175.6);p2.rotation.y=-PI/2;st.add(p2);
   tick.push((t,dt)=>{wf.offset.y-=dt*1.5;wf2.offset.y-=dt*1.08;});
   const mist=[];for(let i=0;i<10;i++){const sp=glow(st,0xffffff,[15.0+(rnd()-.5)*2.4,1.2+rnd()*1.7,-175.6+(rnd()-.5)*4.2],3.2+rnd()*2.4,.22);sp.userData={ph:rnd()*6,y:sp.position.y};mist.push(sp);}
   tick.push((t)=>{for(const sp of mist){const u=sp.userData;sp.position.y=u.y+sin(t*1.1+u.ph)*.35;sp.material.opacity=.16+.1*(.5+.5*sin(t*1.4+u.ph));}});
   const foamMat=Lam({color:0xffffff,emissive:0xdff2ff,emissiveIntensity:.35});const foam=[];
   for(let i=0;i<12;i++)foam.push(put(st,'s',foamMat,[14.4+(rnd()-.5)*1.8,.12+rnd()*.15,-175.6+(rnd()-.5)*3.4],.16+rnd()*.12));
   tick.push((t)=>{foam.forEach((m,i)=>{m.position.y=.12+.1*Math.abs(sin(t*4+i));});});}
  // 나무다리 (s 164~186)
  {const b=BRIDGE,g=new T.Group();st.add(g);const len=b.s1-b.s0,zc=-(b.s0+b.s1)/2;
   for(let z=-b.s0;z>-b.s1;z-=.62)put(g,rbox(b.w,.12,.55,.05),0xd9a35e,[0,b.y-.06,z]);
   for(const s of[-1,1]){for(let z=-b.s0;z>=-b.s1-.01;z-=2.2)put(g,rbox(.16,1.0,.16,.05),0x9a6a40,[s*(b.w/2-.1),b.y+.45,z]);
     put(g,rbox(.1,.1,len,.04),0xc98553,[s*(b.w/2-.1),b.y+.92,zc]);put(g,rbox(.06,.06,len,.03),0xc98553,[s*(b.w/2-.1),b.y+.5,zc]);}
   for(const z of[-b.s0,-b.s1])for(const s of[-1,1])put(g,'c',0x8a5a35,[s*(b.w/2-.25),.1,z],[.14,.8,.14]);}

  // ══════ 4) 호수 낚시터 (s 210~282) ══════
  const wtLake=waterTex(4,4);wtLake.repeat.set(3,3);
  {put(L(st),'c',Lam({map:wtLake,transparent:true,opacity:.92,roughness:.1,emissive:0x1c5f7a,emissiveIntensity:.22}),[LAKE.x,.04,LAKE.z],[LAKE.r,.03,LAKE.r]);
   put(st,new T.RingGeometry(LAKE.r-.2,LAKE.r+1.25,44),Lam({color:0xe9d7a6,roughness:.95}),[LAKE.x,.014,LAKE.z],null,[-PI/2,0,0]);
   tick.push((t,dt)=>{wtLake.offset.x+=dt*.012;wtLake.offset.y-=dt*.03;});}
  {const reeds=[];for(let i=0;i<40;i++){const a=i/40*PI*2+rnd()*.1,rr=LAKE.r+.35+rnd()*.6,x=LAKE.x+cos(a)*rr,z=LAKE.z+sin(a)*rr;if(Math.abs(z-PIER.z)<2.6&&x<PIER.x1+1.2)continue;reeds.push({x,z,h:1.0+rnd()*.9,c:i%3?0x63b657:0x8fcf5a,ph:rnd()*6});}
   const rt=putReeds(st,reeds);if(rt)tick.push(rt);
   const reeds2=[];for(let i=0;i<22;i++){const k=(rnd()*(streamLine.length-2))|0,p=streamLine[k],w=swid[k]/2+.45;if(Math.abs(p[1]+175)<3)continue;reeds2.push({x:p[0]+(rnd()<.5?-w:w),z:p[1]+(rnd()-.5)*2,h:.7+rnd()*.7,c:i%2?0x6cbd5a:0x9ad468,ph:rnd()*6});}
   const rt2=putReeds(st,reeds2);if(rt2)tick.push(rt2);}
  for(let i=0;i<9;i++){const a=i*1.7,r=2.5+(i*3.1)%8;const x=LAKE.x+cos(a)*r,z=LAKE.z+sin(a)*r;put(st,'c',0x57b85a,[x,.055,z],[.42,.03,.42]);if(i%3===0){put(st,'s',0xff9ec4,[x,.14,z],[.14,.1,.14]);for(let k=0;k<5;k++)put(st,'s',k%2?0xffc4dc:0xff8fb8,[x+cos(k*1.257)*.13,.12,z+sin(k*1.257)*.13],[.09,.05,.09]);}}
  {const p=PIER,g=new T.Group();st.add(g);const Lp=p.x1-p.x0;
   for(let x=p.x0;x<p.x1;x+=.6)put(g,rbox(.55,.12,p.w,.05),0xd9a35e,[x,p.y-.06,p.z]);
   for(const s of[-1,1]){for(let x=p.x0+.3;x<p.x1;x+=1.9)put(g,rbox(.14,.95,.14,.04),0x9a6a40,[x,p.y+.42,p.z+s*(p.w/2-.08)]);
     put(g,rbox(Lp+.2,.08,.08,.03),0xc98553,[(p.x0+p.x1)/2,p.y+.88,p.z+s*(p.w/2-.08)]);}
   for(const s of[-1,1])for(const x of[p.x0+.3,p.x1-.25])put(g,'c',0x8a5a35,[x,-.35,p.z+s*(p.w/2-.2)],[.12,1.4,.12]);
   put(g,rbox(2.8,.1,2.2,.04),0xd9a35e,[p.x1-.15,p.y-.05,p.z]);                        // 끝 넓은 자리
   put(g,'c',0x9a6a40,[p.x1-.25,p.y+.42,p.z+1.65],[.24,.4,.24]);                       // 물고기 통
   put(g,'c',0xc98553,[p.x1-.85,p.y+.5,p.z-1.05],[.07,1.15,.07]);put(g,rbox(.08,.08,1.1,.03),0xc98553,[p.x1-.85,p.y+1.05,p.z-.6]); // 낚싯대 걸이
  }

  // ══════ 5) 동네 산책길 (s 282~350) — 꾸미기 광장(PLAZA) 포함 ══════
  {const pondM=Lam({color:0x5ccdf5,roughness:.12});put(st,'c',pondM,[POND[0],.045,POND[1]],[POND[2],.03,POND[2]]);
   for(let i=0;i<22;i++){const a=i/22*PI*2;put(st,'s',[0xc9ced6,0xb4bac4,0xdde1e8][i%3],[POND[0]+cos(a)*(POND[2]+.15),.06,POND[1]+sin(a)*(POND[2]+.15)],[.5,.28,.45]);}
   for(let i=0;i<5;i++)put(st,'c',0x57b85a,[POND[0]+cos(i*1.7)*2.8,.08,POND[1]+sin(i*1.7)*2.6],[.45,.04,.45]);
   for(let i=0;i<5;i++)put(st,'b',0xc98553,[POND[0]-POND[2]+.2+i*.42,.25,POND[1]],[.36,.1,1.7]);
   for(let i=0;i<30;i++){const a=i/30*PI*2,q=7.4+sin(a*3)*1.1;put(st,'c',0xf6e2b8,[POND[0]+cos(a)*q,.025,POND[1]+sin(a)*q],[.62+i%3*.08,.04,.55]);}}
  // 동네 집 몇 채(길 오른쪽·왼쪽)
  {const house=(x,z,yaw,col,roof)=>{const g=new T.Group();g.position.set(x,hgt(x,z),z);g.rotation.y=yaw;st.add(g);
    put(g,rbox(3.2,2.3,2.8,.2),col,[0,1.15,0]);
    const rf=new T.Mesh(new T.ConeGeometry(2.7,1.8,4,1),Lam({color:roof}));rf.rotation.y=PI/4;rf.position.y=3.15;rf.castShadow=true;g.add(rf);
    put(g,rbox(.82,1.4,.12,.08),0x8a5a3a,[0,.75,1.4]);put(g,rbox(.7,.7,.12,.06),0xbdeaff,[1.0,1.4,1.4]);put(g,rbox(.7,.7,.12,.06),0xbdeaff,[-1.0,1.4,1.4]);
    put(g,rbox(.4,.9,.4,.06),0xe8b48a,[.8,3.1,-.4]);for(const s of[-1,1])put(g,'k',col,[s*.72,2.4,.6],[.5,.7,.7],[0,0,-s*.35]);
    solids.push({x:x,y:0,z,r:2.3});};
   house(8.6,-291,-PI/2-.15,0xfff3df,0xff6f61);house(9.4,-314,-PI/2+.1,0xffffff,0x6fb8ff);house(8.8,-338,-PI/2-.1,0xfff0dc,0xff9a5a);
   house(-8.4,-289,PI/2+.15,0xfff7ea,0x6cc85a);house(-8.8,-345,PI/2-.12,0xffeef4,0xe0386f);}
  // 가로등
  for(let k=0;k<6;k++){const s=288+k*12,sd=k%2?1:-1,x=sd*2.75,z=-s,y=hgt(x,z);
    put(st,'c',0x4a5a7a,[x,y+1.4,z],[.07,2.8,.07]);put(st,'c',0x4a5a7a,[x,y+.1,z],[.24,.2,.24]);
    put(st,'s',G(0xfff2b8),[x,y+2.95,z],.24);glow(st,0xffe08a,[x,y+2.95,z],2.2,.5);solids.push({x,z,r:.24});}
  // 하얀 울타리(오른쪽)
  for(let s=318;s<344;s+=1.1){put(st,rbox(.16,1.0,.1,.05),0xffffff,[4.3,hgt(4.3,-s)+.5,-s]);}

  // ══════ 6) 구름 위 하늘전망대 (s 350~420) ══════
  { // 초록 능선(계단 아래)
   const ns=18,nx=14,pos=[],uv=[],idx=[];
   for(let i=0;i<=ns;i++){const s=346+(400-346)*i/ns,z=-s;for(let j=0;j<=nx;j++){const x=-17+34*j/nx;const prof=Math.pow(Math.max(0,1-(Math.abs(x)/17)**2),.55);pos.push(x,Math.max(0,groundY(s))*prof-.14*(s>388?1:0),z);uv.push(x/7,z/7);}}
   for(let i=0;i<ns;i++)for(let j=0;j<nx;j++){const a=i*(nx+1)+j,b=a+1,c2=a+nx+1,d2=c2+1;idx.push(a,c2,b,b,c2,d2);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   st.add(new T.Mesh(g,Lam({map:grassTex(10,10),roughness:.95,side:2})));}
  { // 나무 계단(완만한 오르막)
   for(let s=SKY.s0;s<SKY.s1;s+=.85)put(st,rbox(3.6,.16,1.0,.05),0xd9a35e,[0,groundY(s+.42)+.05,-(s+.42)]);
   for(let s=SKY.s0;s<SKY.s1;s+=2.2){const y1=groundY(s),y2=groundY(s+2.2),dy=y2-y1,len=Math.hypot(2.2,dy),ang=Math.atan2(dy,2.2);
     for(const sd of[-1,1]){put(st,rbox(.14,1.0,.14,.05),0x9a6a40,[sd*1.8,y1+.5,-s]);put(st,rbox(.11,.11,len,.03),0xc98553,[sd*1.82,(y1+y2)/2+.95,-(s+1.1)],[ang,0,0]);put(st,rbox(.06,.06,len,.03),0xc98553,[sd*1.82,(y1+y2)/2+.55,-(s+1.1)],[ang,0,0]);}}
  }
  { // 하늘전망대 데크(s 392~410) + 유리 스카이워크(s 410~418)
   const y=SKY.h;
   for(let z=-392;z>-410;z-=.62)put(st,rbox(10,.14,.56,.05),z%2?0xd9a35e:0xcf9450,[0,y-.07,z]);
   for(let z=-410;z>-418;z-=.55)put(st,rbox(3.2,.1,.5,.04),0xb8e2ff,[0,y-.05,z]);                 // 유리 바닥
   for(const sd of[-1,1]){ // 데크 난간
     for(let z=-392;z>=-410;z-=1.8)put(st,rbox(.16,1.05,.16,.05),0x9a6a40,[sd*4.85,y+.52,z]);
     put(st,rbox(.1,.1,18,.04),0xc98553,[sd*4.85,y+1.08,-401]);put(st,rbox(.06,.06,18,.03),0xc98553,[sd*4.85,y+.62,-401]);
     for(let z=-410;z>=-418;z-=1.6)put(st,rbox(.12,1.05,.12,.04),0x9a6a40,[sd*1.62,y+.52,z]);
     put(st,rbox(.09,.09,8,.03),0xc98553,[sd*1.62,y+1.08,-414]);}
   for(const sd of[-1,1]){put(st,rbox(3.2,.9,.12,.05),0xc98553,[sd*3.3,y+.75,-410]);}
   put(st,rbox(3.15,.9,.1,.05),0xc98553,[0,y+.75,-418]);
   // 망원경
   put(st,'c',0x6a7a8a,[2.3,y+.5,-407],[.06,1.0,.06],[0,0,.2]);put(st,'c',0xd9a13a,[2.35,y+1.1,-407.1],[.12,1.5,.12],[-.75,2.2,0]);put(st,'c',0x4a5a7a,[2.1,y+1.32,-407.62],[.13,.1,.13],[-.75,2.2,0]);
   // 깃발
   put(st,'c',0x9a6a40,[-2.6,y+1.6,-408],[.07,3.2,.07]);put(st,rbox(.07,.9,1.3,.03),0xff6f61,[-2.6,y+2.8,-407.35]);
   // 벤치
   put(st,rbox(2.2,.14,.6,.05),0xd9a35e,[-2.6,y+.5,-397]);for(const dx of[-.85,.85])put(st,rbox(.14,.5,.5,.04),0x9a6a40,[-2.6+dx,y+.25,-397]);
   // 무지개 아치(데크 위)
   const cols=[0xff5a5a,0xffa03a,0xffe04a,0x5ad06a,0x4aa8ff,0xa06aff];
   cols.forEach((c,i)=>{const m=new T.Mesh(new T.TorusGeometry(6.6-i*.3,.2,8,40,PI),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.8,fog:false,depthWrite:false}));m.position.set(0,y,-401);st.add(m);});
   // 스카이워크 위 작은 무지개
   cols.forEach((c,i)=>{const m=new T.Mesh(new T.TorusGeometry(2.9-i*.15,.11,8,32,PI),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,fog:false,depthWrite:false}));m.position.set(0,y,-414);st.add(m);});
  }
  // 구름 바다(데크 아래·앞쪽) + 구름 뭉게구름(항상 보임)
  const puffs=new T.Group();st.add(puffs);L(puffs);
  const cloudMat=Lam({color:0xffffff,roughness:1,emissive:0xeaf4ff,emissiveIntensity:.18});
  put(puffs,new T.CircleGeometry(1,44),cloudMat,[0,2.0,-462],[80,76,1],[-PI/2,0,0]);
  const pf=[];for(let i=0;i<26;i++){const g=new T.Group();const n=3+(i%3);for(let k=0;k<n;k++)put(g,'s',cloudMat,[(k-(n-1)/2)*1.7,(k%2)*.5,(k*5%3-1)*.6],[1.5+(k%2)*.4,1.0+(k%2)*.3,1.3]);
    const a=i/26*PI*2+(i%3)*.2,r=13+(i%4)*3.2,x=cos(a)*r,z=-405+sin(a)*r;const y=2.4+(i%5)*1.5;
    g.position.set(x,y,z);g.scale.setScalar(1.6+(i%4)*.9);puffs.add(g);pf.push({g,x0:x,y,z0:z,ph:i*1.7});}
  tick.push((t)=>{for(const q of pf){q.g.position.set(q.x0+sin(t*.25+q.ph)*.8,q.y+sin(t*.5+q.ph)*.35,q.z0);}});

  // ══════ 과일나무(숲길·들꽃길) — 손 뻗어 따는 이벤트 ══════
  const fruits=[];
  {for(const[s,side]of[[28,1],[46,-1],[86,1],[100,-1]]){const lat=3.7+rnd()*.9,x=side*lat,z=-s;if(hgt(x,z)>.3)continue;const gy=F.add(x,z,3.7+rnd()*.5,4,1);
    const isPeach=side>0;for(let k=0;k<9;k++){const a=k*2.3,r=.9+rnd()*1.1;put(st,'s',isPeach?0xff8a6a:0xf23b3b,[x+cos(a)*r,gy+2.2+rnd()*1.3,z+sin(a)*r],.17);}
    fruits.push({x,z,peach:isPeach});solids.push({x,z,r:.42});}}

  // ══════ 나무 줄기·잎 인스턴스 ══════
  {const tm=new T.InstancedMesh(new T.CylinderGeometry(.72,1,1,8),Lam({color:0x9a6a40,roughness:.9}),F.tr.length);tm.frustumCulled=false;const m=new T.Matrix4();
   F.tr.forEach((q,i)=>{tm.setMatrixAt(i,m.makeScale(q.r,q.h,q.r).setPosition(q.x,q.y+q.h/2,q.z));});tm.castShadow=tm.receiveShadow=true;st.add(tm);
   const cm=new T.InstancedMesh(new T.SphereGeometry(1,12,9),Lam({color:0xffffff,roughness:.92}),F.can.length);cm.frustumCulled=false;const c=new T.Color(),q0=new T.Quaternion(),q1=new T.Quaternion(),e=new T.Euler(),v3=new T.Vector3(),v3b=new T.Vector3();
   F.can.forEach((q,i)=>{cm.setMatrixAt(i,m.compose(v3.set(q.x,q.y,q.z),q0,e.set(0,0,0),v3b.set(q.sx,q.sy,q.sz)));cm.setColorAt(i,c.set(q.c));});
   cm.castShadow=cm.receiveShadow=true;st.add(cm);
   tick.push((t,dt,g)=>{let dirty=false;for(let i=0;i<F.can.length;i++){const q=F.can[i];if(!q.k)continue;const a=sin(t*1.25+q.ph)*.045+sin(t*2.1+q.ph*2)*.012,g2=a*(1+g*.5);m.compose(v3.set(q.x+sin(g2)*.12,q.y+cos(g2)*.03,q.z+sin(g2*1.3)*.1),q1.setFromEuler(e.set(g2*.5,0,g2*.75)),v3b.set(q.sx,q.sy,q.sz));cm.setMatrixAt(i,m);dirty=true;}if(dirty)cm.instanceMatrix.needsUpdate=true;});}

  // ══════ 풀숲(인스턴스) — 길가에 살랑이는 풀 ══════
  {const gs=[];for(let i=0;i<300;i++){const s=rnd()*(SKY.s0-4),side=rnd()<.5?-1:1,lat=2.1+rnd()*12,x=side*lat,z=-s;
      if(Math.hypot(x-POND[0],z-POND[1])<POND[2]+.6||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+.4||distTo(streamLine,x,z)<2.2)continue;
      if(s>70&&s<140&&lat<9.4)continue;if(s>BRIDGE.s0-1&&s<BRIDGE.s1+1)continue;
      if(x>PLAZA.x-16&&x<PLAZA.x+18&&z>PLAZA.z-20&&z<PLAZA.z+22)continue;
      gs.push({x,z,y:hgt(x,z),h:.3+rnd()*.42,c:[0x63c95c,0x7ad86a,0x4fb850,0x8fe078][(rnd()*4)|0],p:rnd()*6});}
    const gm=new T.InstancedMesh(new T.ConeGeometry(.12,.62,4),Lam({color:0xffffff,roughness:.9}),gs.length);gm.frustumCulled=false;
    const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color(),v=new T.Vector3(),s=new T.Vector3();
    gs.forEach((q2,i)=>gm.setColorAt(i,c.set(q2.c)));st.add(gm);
    tick.push((t,dt,g)=>{for(let i=0;i<gs.length;i++){const a=gs[i],sw=sin(t*2.2+a.p)*.2*(1+g*.7);gm.setMatrixAt(i,m.compose(v.set(a.x,a.y+.2,a.z),q.setFromEuler(e.set(sw,0,sw*.6)),s.set(1,a.h*1.6,1)));}gm.instanceMatrix.needsUpdate=true;});}

  // ══════ 오리(광장 연못 2 + 호수 3) ══════
  const ducks=[];
  {const mk=(col,sc)=>{const g=new T.Group();put(g,'s',col,[0,.2,0],[.3,.2,.42]);put(g,'s',col,[0,.44,.26],[.17,.17,.17]);put(g,'k',0xff9a2e,[0,.42,.44],[.07,.16,.06],[PI/2,0,0]);put(g,'s',0xffb33a,[0,.24,-.42],[.1,.07,.2],[.5,0,0]);for(const s of[-1,1])put(g,'s',0x2b1a3f,[s*.09,.49,.36],.025);g.scale.setScalar(sc);st.add(g);return g;};
    [[POND[0],POND[1],1.5,.5,0xfff6e6,1],[POND[0],POND[1],2.2,-.7,0xfff6e6,.85],
     [LAKE.x,LAKE.z,5.2,.4,0xfff6e6,1.1],[LAKE.x,LAKE.z,6.4,-.5,0xf7f2e2,.9],[LAKE.x,LAKE.z,4.6,1.5,0xffe066,.62]].forEach(([cx,cz,r,sp,col,sc],i)=>{
      const g=mk(col,sc);ducks.push({g,cx,cz,r,a:i*1.4,sp,y:.075});});}
  tick.push((t,dt)=>{for(const d of ducks){d.a+=dt*d.sp*.25;const x=d.cx+cos(d.a)*d.r,z=d.cz+sin(d.a)*d.r;d.g.position.set(x,d.y+sin(t*2+d.a)*.02,z);d.g.rotation.y=Math.atan2(-sin(d.a)*Math.sign(d.sp),cos(d.a)*Math.sign(d.sp))*.8+sin(t+d.a)*.25;}});

  // ══════ 이정표·안내 표지판 ══════
  const sign=(x,z,yaw,txt,size=.26,h=1.42)=>{const g=new T.Group();g.position.set(x,hgt(x,z),z);g.rotation.y=yaw;st.add(g);
    const t=plain(txt,size,{bg:'#fff7e6',fill:'#2b6b3a',w:800});const bw=Math.max(.9,t.w+.22);
    for(const q of[-bw/2+.22,bw/2-.22])put(g,'c',0x9a6a40,[q,h*.5,0],[.07,h*.95,.07]);
    put(g,rbox(bw,.56,.1,.06),0xfff7e6,[0,h-.02,-.02]);t.position.set(0,h-.02,.075);g.add(t);
    solids.push({x,z,r:.24});return g;};
  sign(2.75,-5,0,'⛰️ 하늘전망대까지 420m!',.3,1.5);
  sign(2.6,-70,-.08,'하늘전망대 350m',.2);
  sign(-2.6,-140,.08,'하늘전망대 280m',.2);
  sign(2.6,-212,-.08,'하늘전망대 210m',.2);
  sign(-2.6,-284,.08,'하늘전망대 140m',.2);
  sign(2.7,-350,-.08,'🌈 하늘전망대 70m',.22);
  sign(-3.0,-122.4,.12,'💧 물 한 모금 쉬어가기',.22,1.3);
  sign(3.0,-403,0,'🌈 하늘전망대',.3,2.0);
  // 🎣 낚시터 큰 목판 표지판
  {const g=new T.Group();g.position.set(3.4,0,-247.6);g.rotation.y=-.3;st.add(g);
   for(const q of[-1.6,1.6])put(g,'c',0x8a5a2a,[q,1.3,0],[.15,2.6,.15]);
   put(g,rbox(4.8,1.9,.2,.16),0xfff0c4,[0,2.9,0]);put(g,rbox(4.96,.22,.3,.08),0xe0386f,[0,3.95,0]);put(g,rbox(4.96,.22,.3,.08),0xe0386f,[0,1.86,0]);
   const sg=text('🎣 낚시터',1.3);sg.scale.setScalar(Math.min(1,4.4/sg.w));sg.position.set(0,2.87,.16);g.add(sg);
   solids.push({x:3.4,z:-247.6,r:.5});}

  // ══════ 구름(둥실)·하늘 새(3D 배경 모드) ══════
  const cloudsG=new T.Group();st.add(cloudsG);L(cloudsG);
  const clouds=[];for(let i=0;i<24;i++){const g=new T.Group();const n=3+(i%3);for(let k=0;k<n;k++)put(g,'s',0xffffff,[(k-(n-1)/2)*1.8,(k%2)*.5,(k*7%3-1)*.7],[1.5+(k%2)*.5,1.0+(k%2)*.3,1.4]);g.scale.setScalar(2.2+(i%4)*1.2);
    const x=(i%2?1:-1)*(26+(i*11)%32),z=16-i*16,y=22+(i%4)*5;g.position.set(x,y,z);g.userData={x0:x,z,y,ph:i*1.3};cloudsG.add(g);clouds.push(g);}
  tick.push((t)=>{for(const c of clouds){const u=c.userData;c.position.set(u.x0+sin(t*.06+u.ph)*3,u.y+sin(t*.3+u.ph)*.4,u.z);}});
  const birds=[];{const mat=new T.MeshBasicMaterial({color:0x3a4a6a});for(let i=0;i<5;i++){const g=new T.Group();const wl=new T.Mesh(new T.PlaneGeometry(1.1,.34),mat),wr=new T.Mesh(new T.PlaneGeometry(1.1,.34),mat);wl.position.x=-.55;wr.position.x=.55;wl.material.side=wr.material.side=2;g.add(wl);g.add(wr);g.position.set((i%2?1:-1)*8,16+i*2.2,-20-i*22);g.userData={y:16+i*2.2,x:(i%2?1:-1)*(8+i*3),z0:-20-i*22,ph:i*1.7,sp:.09+i*.01,wl,wr};cloudsG.add(g);birds.push(g);} }
  tick.push((t)=>{for(const b of birds){const u=b.userData;b.position.set(u.x+sin(t*.35+u.ph)*4,u.y+sin(t*.9+u.ph)*.6,u.z0+cos(t*.3+u.ph)*3);b.rotation.y=sin(t*.35+u.ph)*1.4;const fl=sin(t*7+u.ph)*.55;u.wl.rotation.z=fl;u.wr.rotation.z=-fl;} });

  // ══════ 살랑이는 낙하 꽃잎 ══════
  const petals=[];for(let i=0;i<30;i++)petals.push({x:(rnd()-.5)*9,s:10+rnd()*120,z:0,y:rnd()*8,p:rnd()*6,sp:.25+rnd()*.35,r:.4+rnd()*.8,c:[0xffc2dc,0xffe0ee,0xffffff,0xfff0b0][i%4]});
  const pm=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}),petals.length);pm.frustumCulled=false;
  {const c=new T.Color();petals.forEach((q,i)=>pm.setColorAt(i,c.set(q.c)));}st.add(pm);
  {const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3();
   tick.push((t,dt,g)=>{for(let i=0;i<petals.length;i++){const a=petals[i];a.y-=dt*(a.sp+g*.9);if(a.y<.1){a.y=7+rnd()*3;a.s=10+rnd()*120;}m.compose(v.set(a.x+sin(t*.8+a.p)*a.r,a.y,-a.s+cos(t*.6+a.p)*a.r),q.setFromEuler(e.set(t*1.5+a.p,t+a.p,sin(t+a.p))),s.set(.1,.03,.07));pm.setMatrixAt(i,m);}pm.instanceMatrix.needsUpdate=true;});}

  // ══════ 소나기(빗줄기 인스턴스) + 무지개 ══════
  const rainN=230,rainM=new T.InstancedMesh(new T.BoxGeometry(.045,.8,.045),new T.MeshBasicMaterial({color:0xdcecff,transparent:true,opacity:0,depthWrite:false,fog:false}),rainN);
  rainM.frustumCulled=false;rainM.visible=false;st.add(rainM);
  const rdrops=[];for(let i=0;i<rainN;i++)rdrops.push({x:(rnd()-.5)*30,y:rnd()*13,z:(rnd()-.5)*30,sp:14+rnd()*7});
  const rb=new T.Group();rb.visible=false;st.add(rb);
  {const cols=[0xff5a5a,0xffa03a,0xffe04a,0x5ad06a,0x4aa8ff,0xa06aff];cols.forEach((c,i)=>{const m=new T.Mesh(new T.TorusGeometry(9-i*.42,.3,6,44,PI),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,fog:false,depthWrite:false}));rb.add(m);});}
  let rainK=0,rainTarget=0,rbT=0;const RHC=new T.Color(0xa8b6cc),RHG=new T.Color(0x6a7f7c),RSC=new T.Color(0xbcc7d8),RFOG=new T.Color(0x8a98ad),RSKY=new T.Color(0x77879c);

  // ══════ 실제 사진 배경(파노라마 평면 2겹 — 구간마다 부드럽게 크로스페이드) ══════
  const texs=PHOTOS.map(url=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=576;const cx=cv.getContext('2d');
    const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;
    const im=new Image();im.onload=()=>{try{cx.drawImage(im,0,0,1024,576);cx.globalCompositeOperation='destination-out';const g=cx.createLinearGradient(0,0,0,576*.14);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(0,0,1024,576*.14);const g2=cx.createLinearGradient(0,576,0,576*.93);g2.addColorStop(0,'rgba(0,0,0,1)');g2.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g2;cx.fillRect(0,576*.93,1024,576*.07);cx.globalCompositeOperation='source-over';}catch{}t.needsUpdate=true;};
    im.src=url;return t;});
  const bgG=new T.Group();st.add(bgG);L(bgG);
  const mkPlane=(map)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,opacity:1,side:2,depthWrite:false,fog:false,toneMapped:false}));m.renderOrder=-1;m.frustumCulled=false;bgG.add(m);return m;};
  const plA=mkPlane(texs[0]),plB=mkPlane(texs[1]);plB.material.opacity=0;
  let bgMode=1,curP=0,nxtP=-1,mix=0;
  const applyBg=()=>{bgG.visible=!!bgMode;hillsG.visible=!bgMode;cloudsG.visible=!bgMode;};
  const bill=(x,z,hd,dir,asp)=>{const a=asp||((window.innerWidth||390)/Math.max(1,window.innerHeight||844));const tanH=Math.max(.649*a,.54)*1.42,R=120,W=2*R*tanH,H=W*9/16;
    bgG.position.set(x+sin(hd)*R*dir,hgt(x,z)+.35*H,z+cos(hd)*R*dir);bgG.rotation.y=hd+PI;bgG.scale.set(W,H,1);};

  const nat={solids,fruits,ducks,fishSpots:[[-33,-70]],ripples:[],LAKE,
    setRain(k){rainTarget=k;}, rainbow(t){rbT=t||4.5;rb.visible=true;},
    get raining(){return rainK>.05;},
    setBg(m){bgMode=m==='3d'?0:1;applyBg();},
    get bg(){return bgMode?'photo':'3d';},
    bill,
    dbg(){return{mode:bgMode?'photo':'3d',cur:curP,nxt:nxtP,mix:+mix.toFixed(2),vis:bgG.visible};},
  };
  // 물결 고리(호수·연못)
  {const geo=new T.TorusGeometry(1,.03,6,36);for(let i=0;i<8;i++){const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3,depthWrite:false}));m.rotation.x=-PI/2;m.visible=false;st.add(m);nat.ripples.push(m);}}
  let ripT=0;
  applyBg();

  nat.tick=(t,dt,gust,hx=0,hz=0,hd=PI)=>{
    for(const f of tick)f(t,dt,gust||0);
    skym.position.set(hx,0,hz);sunG.position.set(hx,0,hz);
    bill(hx,hz,hd,1);
    // 구간 사진으로 크로스페이드
    {const pz=photoFor(zoneAt(cl(-hz,0,LEN)));
     if(nxtP<0&&pz!==curP){nxtP=pz;mix=0;plB.material.map=texs[pz];plB.material.needsUpdate=true;plB.material.opacity=0;}
     if(nxtP>=0){mix=Math.min(1,mix+dt*1.1);plB.material.opacity=mix;if(mix>=1){curP=nxtP;plA.material.map=texs[curP];plA.material.needsUpdate=true;plB.material.opacity=0;nxtP=-1;}}}
    // 비: 하늘·햇살이 차츰 흐려지고 빗줄기가 떨어짐
    rainK+=(rainTarget-rainK)*Math.min(1,dt*(rainTarget?1.6:1.2));
    if(Math.abs(rainTarget-rainK)<.002)rainK=rainTarget;
    const k=cl(rainK,0,1);
    st.hemi.intensity=BASE.hi*(1-k*.4);st.hemi.color.copy(BASE.hc).lerp(RHC,k*.75);st.hemi.groundColor.copy(BASE.hg).lerp(RHG,k*.6);
    st.sun.intensity=BASE.si*(1-k*.72);st.sun.color.copy(BASE.sc).lerp(RSC,k*.7);
    st.fog.color.copy(BASE.fog).lerp(RFOG,k*.8);skym.material.color.copy(BASE.sky).lerp(RSKY,k*.75);
    if(k>.01){rainM.visible=true;rainM.material.opacity=.62*k;const rv=new T.Matrix4(),rq=new T.Quaternion(),re=new T.Euler(.12,0,.08);
      for(let i=0;i<rainN;i++){const d=rdrops[i];d.y-=d.sp*dt;if(d.y<0){d.y=12+rnd()*2;d.x=(rnd()-.5)*30;d.z=(rnd()-.5)*30;}
        rainM.setMatrixAt(i,rv.compose(new T.Vector3(hx+d.x-d.y*.1,d.y+(hgt(hx,hz)),hz+d.z),rq.setFromEuler(re),new T.Vector3(1,1,1)));}
      rainM.instanceMatrix.needsUpdate=true;}else if(rainM.visible){rainM.visible=false;}
    // 무지개: 산책 궤적 앞쪽 하늘에 짜잔
    if(rbT>0){rbT-=dt;const p=trAt(cl(-hz,0,LEN)+16);rb.position.set(p.x,hgt(p.x,p.z)+1.2,p.z);rb.rotation.y=Math.atan2(hx-p.x,hz-p.z);const sc=Math.min(2.0,.6+(4.5-rbT)*.9);rb.scale.setScalar(sc*1.6);rb.children.forEach((m)=>{m.material.opacity=.8*Math.min(1,rbT*1.2);});if(rbT<=0)rb.visible=false;}
    // 물결 고리: 호수·연못에 랜덤하게 커졌다 사라짐
    ripT-=dt;if(ripT<=0){ripT=.55;const r=nat.ripples.find(q=>!q.visible);if(r){const own=rnd()<.6;const cx=own?LAKE.x+(rnd()-.5)*LAKE.r*1.3:POND[0]+(rnd()-.5)*POND[2],cz=own?LAKE.z+(rnd()-.5)*LAKE.r*1.3:POND[1]+(rnd()-.5)*POND[2];r.position.set(cx,.075,cz);r.scale.setScalar(.3);r.userData={t:0};r.visible=true;}}
    for(const r of nat.ripples){if(!r.visible)continue;r.userData.t+=dt;const u=r.userData.t/1.6;r.scale.setScalar(.3+u*2.6);r.material.opacity=.34*(1-u);if(u>=1)r.visible=false;}
  };
  return nat;
}

// 작은 글씨(text3 래퍼 — 큰 목판 표지판용)
function text(str,size){return text3(str,size,{fill:['#ffffff','#ffe45a'],side:'#b23a1a',edge:'#3a1a10',rim:1,depth:.12,layers:4});}

// 갈대(인스턴스) — 호수 둘레와 냇가
function putReeds(st,reeds){
  if(!reeds.length)return;
  const m=new T.InstancedMesh(new T.ConeGeometry(.09,.9,4),Lam({color:0xffffff,roughness:.9}),reeds.length);m.frustumCulled=false;
  const mt=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color(),v=new T.Vector3(),s=new T.Vector3();
  reeds.forEach((r,i)=>m.setColorAt(i,c.set(r.c)));st.add(m);
  return(t,dt,g)=>{for(let i=0;i<reeds.length;i++){const a=reeds[i],sw=sin(t*1.8+a.ph)*.16*(1+g*.5);mt.compose(v.set(a.x,a.y+a.h/2,a.z),q.setFromEuler(e.set(sw*.5,0,sw)),s.set(1,a.h*1.5,1));m.setMatrixAt(i,mt);}m.instanceMatrix.needsUpdate=true;};
}
