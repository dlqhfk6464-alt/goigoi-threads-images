// 거실 경기장, 캐릭터, 소품
import * as T from './lib/three.js';
export {T};
// 반들반들한 장난감 재질
export const Lam=o=>new T.MeshStandardMaterial({roughness:.46,metalness:.02,...o});
const mats={};
export const M=(c,o)=>o?Lam({color:c,...o}):(mats[c]??=Lam({color:c}));
const geo={s:new T.SphereGeometry(1,28,20),b:new T.BoxGeometry(1,1,1),c:new T.CylinderGeometry(1,1,1,24),k:new T.ConeGeometry(1,1,20),d:new T.CircleGeometry(1,28)};
export function put(p,g,c,pos=[0,0,0],sc,rot){const m=new T.Mesh(typeof g==='string'?geo[g]:g,c.isMaterial?c:M(c));m.position.set(...pos);if(sc)m.scale.set(...(sc.length?sc:[sc,sc,sc]));if(rot)m.rotation.set(...rot);if(!m.material.isMeshBasicMaterial){m.receiveShadow=true;m.castShadow=!m.geometry.type.startsWith('Plane')&&!m.material.transparent}p.add(m);return m}
const rc=new Map();
// 모서리가 사방으로 둥근 진짜 입체 상자
export function rbox(w,h,d,r=.2){const key=[w,h,d,r].map(x=>x.toFixed(3)).join();if(rc.has(key))return rc.get(key);const g=d<r*1.3&&d<.35?slab(w,h,d,r):ball(w,h,d,r);rc.set(key,g);return g}
function ball(w,h,d,r){r=Math.min(r*1.25,w/2.05,h/2.05,d/2.05);const n=7,g=new T.BoxGeometry(1,1,1,n,n,n),p=g.attributes.position,q=g.attributes.normal,v=new T.Vector3(),k=.5/n,b=[w/2-r,h/2-r,d/2-r];
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const s=[Math.sign(v.x),Math.sign(v.y),Math.sign(v.z)];v.x-=s[0]*k;v.y-=s[1]*k;v.z-=s[2]*k;v.normalize();q.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,b[0]*s[0]+v.x*r,b[1]*s[1]+v.y*r,b[2]*s[2]+v.z*r)}return g}
function slab(w,h,d,r){const bv=Math.min(r/2,d*.3),s=new T.Shape(),x=w/2-r,y=h/2-r;s.absarc(x,y,r,0,Math.PI/2);s.absarc(-x,y,r,Math.PI/2,Math.PI);s.absarc(-x,-y,r,Math.PI,Math.PI*1.5);s.absarc(x,-y,r,Math.PI*1.5,Math.PI*2);
  const g=new T.ExtrudeGeometry(s,{depth:d-bv*2,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelSegments:3,curveSegments:6});g.translate(0,0,-(d-bv*2)/2);return g}
export function shadow(p,r,o=.22){const m=new T.Mesh(geo.d,new T.MeshBasicMaterial({color:0x2b1a3f,transparent:true,opacity:o*.55,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.025;m.scale.set(r,r,1);p.add(m);return m}
export function tex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}

const UP=new T.Vector3(0,1,0),A=new T.Vector3(),B=new T.Vector3();
// kind 0 = 물범, 1 = 펭귄. dir 1 = 정면, -1 = 뒷모습
export const SKIN0=0xf3c7a0,SKIN=[0,1,2,3,4,5,6,7,8,9].map(()=>new T.MeshStandardMaterial({color:0xf3c7a0,roughness:.62}));   // 사람마다 피부색을 얼굴 사진에 맞춤
export const SHIRT=Array(10).fill(null),FACE=Array(10).fill(null),STYLE={cool:true};
export const LOOK=[{nick:'대디',main:0xe0252c,sub:0xffb000,hair:0,hc:0x2b1a14,hat:1,top:0,back:1},{nick:'마미',main:0x7a35e8,sub:0xffc52e,hair:1,hc:0x6b3a1e,hat:0,top:5,back:2},{nick:'다니',main:0x1f6bff,sub:0x22e0ff,hair:4,hc:0x2b1a14,hat:3,top:1,back:6},{nick:'혜니',main:0xff5fae,sub:0x18c5c0,hair:2,hc:0x2b1a14,hat:2,top:4,back:3},{nick:'하율',main:0x1faf5a,sub:0xffe14a,hair:0,hc:0x3a2416,hat:0,top:1,back:4},{nick:'하린',main:0xffa51f,sub:0x7ad8ff,hair:2,hc:0x4a2a18,hat:0,top:4,back:2},{nick:'서노',main:0x0d9488,sub:0xfde047,hair:3,hc:0x2a2320,hat:11,top:9,back:8},{nick:'옥이',main:0xc026d3,sub:0xfef08a,hair:5,hc:0x3a2416,hat:0,top:3,back:0},{nick:'조망',main:0x4338ca,sub:0xfbbf24,hair:6,hc:0x1b1b2f,hat:4,top:2,back:5},{nick:'재망',main:0x65a30d,sub:0xfef08a,hair:7,hc:0x4a2a18,hat:6,top:8,back:0}];
// 얼굴 사진이 볼록하게 붙는 판
const flat=(()=>{const g=new T.SphereGeometry(1,36,14,0,Math.PI*2,0,1.15);g.rotateX(Math.PI/2);const p=g.attributes.position,u=g.attributes.uv,m=Math.sin(1.15);for(let i=0;i<p.count;i++){const x=p.getX(i)/m,y=p.getY(i)/m;u.setXY(i,.5+x/2,.5+y/2);p.setXYZ(i,x*.485,y*.47,(p.getZ(i)-Math.cos(1.15))*.13)}g.computeVertexNormals();return g})();
// 입체 사람 모형
export function figure(p,sc,col,o={}){const g=new T.Group(),mt=Lam({color:col,emissive:col,emissiveIntensity:o.glow??.5}),hm=Lam({color:o.hand??0xfff35a,emissive:o.hand??0xfff35a,emissiveIntensity:.6});g.scale.setScalar(sc);p.add(g);const wx=q=>q*.95,wy=q=>Math.max(.15,Math.min(3.1,1.42-q*.95));
  put(g,'s',mt,[0,2.12,0],[.44,.46,.42]);put(g,'s',mt,[0,1.12,0],[.42,.55,.3]);
  const ln=(a,b,r,m)=>{m??=put(g,'c',mt,[0,0,0],[r,1,r]);const d=Math.hypot(b[0]-a[0],b[1]-a[1]);m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,0);m.scale.y=d;m.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2;return m};
  for(const s of[-1,1]){put(g,'s',mt,[s*.5,1.45,0],.17);put(g,'s',mt,[s*.42,-.28,.08],[.19,.14,.27]);ln([s*.17,.75],[s*.42,-.25],.15)}
  const a=[-1,1].map(s=>ln([s*.5,1.45],[s,1],.12)),h=[0,1].map(()=>put(g,'s',hm,[0,0,0],.21));g.mt=mt;g.set=P=>{for(let i=0;i<2;i++){const q=[wx(P[i*2]),wy(P[i*2+1])];ln([i?.5:-.5,1.45],q,.12,a[i]);h[i].position.set(q[0],q[1],.03)}};return g}
// 두께가 있는 글자
// 읽는 글씨: 장식 없이 얇고 또렷하게. bg가 있으면 둥근 판 위에
export function plain(str,size,o={}){if(o.wrap&&str.length>o.wrap){const k=str.split(' ');let bi=1,bd=99;for(let i=1;i<k.length;i++){const d=Math.abs(k.slice(0,i).join(' ').length-k.slice(i).join(' ').length);if(d<bd){bd=d;bi=i}}str=k.slice(0,bi).join(' ')+'\n'+k.slice(bi).join(' ')}const LN=String(str).split('\n');const F=110,c=document.createElement('canvas'),x=c.getContext('2d'),font=`${o.w||600} ${F}px "Noto Sans KR",sans-serif`;x.font=font;const pad=o.bg?F*.42:12,W=Math.ceil(Math.max(...LN.map(s=>x.measureText(s).width))+pad*2),H=Math.ceil(F*(o.bg?1.62:1.36)+(LN.length-1)*F*1.2);c.width=W;c.height=H;x.font=font;x.textAlign='center';x.textBaseline='middle';if(o.bg){x.fillStyle=o.bg;x.beginPath();x.roundRect(3,3,W-6,H-6,F*.42);x.fill()}x.fillStyle=o.fill||'#ffffff';LN.forEach((s,i)=>x.fillText(s,W/2,H/2+F*.04+(i-(LN.length-1)/2)*F*1.2));
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const k=size/F,g=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(W*k,H*k),new T.MeshBasicMaterial({map:t,transparent:true,side:2,toneMapped:false,depthWrite:false}));m.renderOrder=3;g.add(m);g.w=W*k;g.hh=H*k;return g}
export function text3(str,size,o={}){const g=new T.Group(),F=128,c=document.createElement('canvas'),x=c.getContext('2d'),font=`400 ${F}px "Black Han Sans","Noto Sans KR",sans-serif`;x.font=font;const W=Math.ceil(x.measureText(str).width)+44,H=F*1.36;const mk=(fill,line)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.font=font;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(line){x.strokeStyle=line;x.lineWidth=26;x.strokeText(str,W/2,H*.53)}if(fill){if(Array.isArray(fill)){const q=x.createLinearGradient(0,H*.15,0,H*.85);fill.forEach((f,i)=>q.addColorStop(i/(fill.length-1),f));x.fillStyle=q}else x.fillStyle=fill;x.fillText(str,W/2,H*.53)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
  const k=size/F,pg=new T.PlaneGeometry(W*k,H*k),dep=o.depth??size*.22,N=o.layers??9,add=(t,z,b)=>{const m=new T.Mesh(pg,new T.MeshBasicMaterial({map:t,alphaTest:.45,transparent:false,side:2,toneMapped:false}));if(b)m.material.color.setScalar(b);m.position.z=z;g.add(m)};
  const ed=mk(o.edge??'#2b1a3f',o.edge??'#2b1a3f');if(o.rim)for(let i=0;i<N;i++)add(ed,-dep+dep*i/N,.55+.45*i/N);const sd=mk(o.side??'#8a4a10');const d2=o.rim?dep*.6:dep;for(let i=0;i<N;i++)add(sd,(o.rim?0:-dep)+d2*i/N,.6+.4*i/N);add(mk(o.fill??'#ffffff'),o.rim?d2:.004);g.w=W*k;return g}
const faceGeo=new T.SphereGeometry(1.045,30,24,Math.PI/2-.92,1.84,.72,1.72);
export function hero(kind,dir=1){
  const g=new T.Group(),b=new T.Group();g.add(b);g.shadow=shadow(g,.95);
  const seal=kind%2===0,skin=seal?0xeef1f6:0x2f4a8c,belly=seal?0xffffff:0xfff4df,band=[0xf0452f,0xffc52e,0x35b84b,0xff5fae][kind%4];
  put(b,'s',skin,[0,.95,0],[.72,.86,.62]);put(b,'s',belly,[0,.9,.13],[.57,.74,.54]);
  const hd=new T.Group();hd.position.y=1.98;b.add(hd);const h=new T.Group();hd.add(h);
  put(hd,'s',skin,[0,0,0],[.74,.66,.68]);
  const cool=STYLE.cool,K=LOOK[kind],A1=K.main,A2=K.sub,dk=0x20242f,sn=SKIN[kind],bx=(p,w,h,d,c,pos,r=.12,ro)=>put(p,rbox(w,h,d,r),c,pos,null,ro),nm=new T.MeshBasicMaterial({color:A2});
  let slv=dk;const legs=[];
  if(cool){b.clear();hd.clear();hd.add(h);b.add(hd);const tp=K.top,S2=[-1,1];
    // 옷
    if(tp===0){bx(b,1.08,.95,.62,dk,[0,1.15,0],.16);bx(b,.98,.55,.2,A1,[0,1.33,.3],.12);put(b,'c',nm,[0,1.32,.44],[.13,.06,.13],[Math.PI/2,0,0]);bx(b,1.12,.16,.68,A2,[0,.76,0],.05);bx(b,.8,.6,.16,A1,[0,1.2,-.32],.1);for(const s of S2)bx(b,.44,.34,.62,A1,[s*.7,1.58,0],.13,[0,0,-s*.2])}
    else if(tp===1){slv=A1;bx(b,1.16,1.05,.68,A1,[0,1.12,0],.22);put(b,new T.TorusGeometry(.42,.14,8,24),A1,[0,1.62,-.08],[1,.8,1],[1.3,0,0]);bx(b,.7,.3,.1,A2,[0,.92,.36],.08);for(const s of S2)put(b,'c',0xffffff,[s*.12,1.38,.38],[.025,.36,.025]);bx(b,.6,.3,.06,A2,[0,1.2,-.36],.08)}
    else if(tp===2){slv=sn;bx(b,1.1,1,.62,A1,[0,1.14,0],.16);for(const z of[.33,-.33])for(const[x,y,w,q]of[[-.02,1.42,.36,0],[.1,1.18,.46,1.1]])put(b,'b',A2,[x,y,z],[w,.1,.05],[0,0,q]);for(const s of S2){put(b,'b',A2,[s*.5,1.14,0],[.06,.92,.66]);bx(b,.4,.3,.5,A1,[s*.64,1.5,0],.1)}}
    else if(tp===3){slv=sn;bx(b,1,.7,.56,A1,[0,1.32,0],.16);const sk=new T.Mesh(new T.CylinderGeometry(.5,1.02,.85,24,1,true),Lam({color:A1,side:2}));sk.position.y=.72;b.add(sk);put(b,new T.TorusGeometry(1.01,.06,8,32),A2,[0,.31,0],null,[Math.PI/2,0,0]);put(b,new T.TorusGeometry(.53,.07,8,24),A2,[0,1.08,0],[1,.72,1],[Math.PI/2,0,0]);for(const s of S2){put(b,'s',A2,[s*.17,1.08,-.45],[.2,.15,.09]);put(b,'s',A1,[s*.6,1.52,0],[.25,.23,.25])}for(let i=0;i<9;i++)put(b,'s',nm,[Math.sin(i*.7)*.82,.5+(i%3)*.12,Math.cos(i*.7)*.8],.035)}
    else if(tp===4){bx(b,1.08,1,.6,dk,[0,1.14,0],.16);put(b,'b',A1,[0,1.2,.31],[.16,1.15,.05],[0,0,.7]);put(b,'b',A1,[0,1.2,-.31],[.16,1.15,.05],[0,0,-.7]);bx(b,1.13,.2,.66,A1,[0,.8,0],.05);put(b,'b',A1,[.35,.55,-.36],[.14,.55,.04],[0,0,.3]);bx(b,.9,.26,.7,A1,[0,1.62,0],.1)}
    else if(tp===6){slv=A1;bx(b,1.02,.62,.6,A1,[0,1.4,0],.16);const sk=new T.Mesh(new T.CylinderGeometry(.5,1.05,1.05,24,1,true),Lam({color:A2,side:2}));sk.position.y=.72;b.add(sk);put(b,'b',0xffffff,[-.09,1.5,.31],[.1,.42,.04],[0,0,-.45]);put(b,'b',0xffffff,[.09,1.5,.32],[.1,.42,.04],[0,0,.45]);put(b,'b',0xff5a7a,[.08,1.05,.52],[.1,.6,.03],[-.35,0,-.1]);put(b,'b',0xff5a7a,[-.04,1.1,.5],[.09,.45,.03],[-.35,0,.12]);for(const s of S2){put(b,'s',A1,[s*.62,1.5,0],[.26,.24,.26]);for(let i=0;i<3;i++)put(b,'b',[0xff6a8a,0xffd84a,0x6ab8ff][i],[s*.66,1.42-i*.09,.0],[.5,.07,.5])}}
    else if(tp===7){slv=A1;bx(b,1.22,1.12,.8,A1,[0,1.1,0],.34);bx(b,.8,.85,.2,A2,[0,1.05,.36],.2);for(let i=0;i<4;i++)bx(b,.6-i*.05,.05,.03,0xffffff,[0,.78+i*.18,.47],.02);for(let i=0;i<4;i++)put(b,'k',A2,[0,1.6-i*.3,-.48],[.15,.3,.1],[-1.2,0,0]);put(b,'k',A1,[0,.55,-.75],[.3,.9,.3],[-1.9,0,0])}
    else if(tp===8){slv=0xffffff;bx(b,1.06,.6,.6,0xffffff,[0,1.38,0],.16);bx(b,1.1,.6,.66,A1,[0,.95,0],.16);bx(b,.62,.42,.1,A1,[0,1.3,.31],.06);for(const s of S2){put(b,'b',A1,[s*.32,1.45,.31],[.13,.5,.05]);put(b,'s',0xffc52e,[s*.25,1.42,.38],.06)}bx(b,.3,.2,.05,A2,[0,1.28,.37],.04)}
    else if(tp===9){slv=A1;bx(b,1.16,1.06,.68,A1,[0,1.12,0],.24);for(let i=0;i<14;i++)put(b,'s',i%3?0xffffff:0xffe066,[((i*37)%90)/100-.45,.72+((i*23)%80)/100,.35],i%3?.045:.07);bx(b,.5,.14,.1,A2,[0,1.58,.32],.05);for(let i=0;i<3;i++)put(b,'s',A2,[0,1.4-i*.24,.37],.055)}
    else if(tp===10){slv=A1;bx(b,1.14,1.05,.66,A1,[0,1.12,0],.16);bx(b,.62,.12,.5,A2,[0,1.66,0],.05);const sh=SHIRT[kind],pg=new T.PlaneGeometry(1.02,.95);for(const[t,z]of[[sh?.a,1],[sh?.b,-1]])if(t){const m=new T.Mesh(pg,Lam({map:t,transparent:true,roughness:.8,depthWrite:false}));m.position.set(0,1.12,z*.342);if(z<0)m.rotation.y=Math.PI;b.add(m)}}
    else{slv=0xf2f4fa;bx(b,1.2,1.1,.76,0xf2f4fa,[0,1.12,0],.26);bx(b,.62,.42,.12,0x3a4256,[0,1.2,.4],.08);for(let i=0;i<3;i++)put(b,'c',i===1?nm:M(A1),[-.17+i*.17,1.2,.48],[.055,.05,.055],[Math.PI/2,0,0]);put(b,new T.TorusGeometry(.42,.09,8,28),A2,[0,1.45,0],null,[Math.PI/2,0,0]);for(const s of S2)bx(b,.4,.2,.5,A1,[s*.66,1.52,0],.09)}
    for(const s of S2){const Q=new T.Group(),b0=b;Q.position.set(s*.28,.72,0);b0.add(Q);legs.push(Q);g.shoe=tp===1?0xffffff:A1;const lg=tp===3?0xffffff:tp===5?0xf2f4fa:tp===2?A1:tp===1?0x2f4a7a:tp===6?0xffffff:tp===7||tp===8||tp===9?A1:dk;g.legMat=M(tp===3?sn.color.getHex():lg);bx(Q,.42,.62,.48,lg,[0,-.3,0],.1);if(tp===2)bx(Q,.38,.34,.44,sn,[0,-.36,.02],.08);bx(Q,.48,.3,.68,tp===1?0xffffff:A1,[0,-.58,.07],.1);put(Q,'b',nm,[0,-.64,.07],[.5,.06,.7])}
    // 등
    const bk=K.back;
    if(bk===1)for(const s of S2){put(b,'c',0x8b93a8,[s*.26,1.2,-.52],[.17,.7,.17]);put(b,'k',0x8b93a8,[s*.26,1.65,-.52],[.17,.22,.17]);put(b,'s',nm,[s*.26,.8,-.52],[.13,.16,.13]);put(b,'b',nm,[s*.26,1.25,-.7],[.05,.45,.03])}
    else if(bk===2){const cp=new T.Mesh(new T.CylinderGeometry(.55,1,1.5,20,1,true,Math.PI*.62,Math.PI*.76),Lam({color:A2,side:2}));cp.position.set(0,.92,-.02);b.add(cp);put(b,new T.TorusGeometry(.5,.08,8,24),A1,[0,1.66,0],[1,.75,1],[Math.PI/2,0,0])}
    else if(bk===3||bk===4)for(const s of S2)for(let i=0;i<4;i++)put(b,bk===3?'s':'k',bk===3?0xffffff:0x3a1450,[s*(.42+i*.27),1.62-i*.13+(bk===4?.1:0),-.48-i*.03],bk===3?[.17,.62-i*.1,.07]:[.24,.95-i*.12,.05],[0,0,-s*(bk===3?.75+i*.22:.35+i*.3)+(bk===4?Math.PI:0)*0]);
    else if(bk===5){bx(b,.86,.95,.4,A2,[0,1.18,-.52],.2);bx(b,.62,.4,.14,A1,[0,.98,-.76],.1);put(b,'s',0xffffff,[0,1.02,-.86],.06)}
    else if(bk===6)for(const s of S2){put(b,'b',0xd5dcea,[s*.32,1.5,-.46],[.13,1.5,.05],[0,0,s*.75]);put(b,'b',nm,[s*.32,1.5,-.5],[.04,1.4,.03],[0,0,s*.75]);put(b,'b',0xffc52e,[-s*.22,.98,-.46],[.36,.09,.12],[0,0,s*.75]);put(b,'c',dk,[-s*.36,.83,-.46],[.05,.32,.05],[0,0,s*.75])}
    else if(bk===7)for(const s of S2)for(const[y,q,w]of[[1.55,.75,.62],[1.05,2.1,.42]])put(b,'s',Lam({color:A2,transparent:true,opacity:.62,emissive:A2,emissiveIntensity:.35}),[s*.6,y,-.46],[w,.3,.04],[0,0,s*q*.6]);
    else if(bk===8){for(const[x,y,c]of[[-.35,3.1,0xff7aa8],[.3,3.3,0xffd84a],[0,3.7,0x6ab8ff]]){put(b,'s',c,[x,y,-.5],[.3,.36,.3]);put(b,'c',0xffffff,[x*.5,(y+1.4)/2-.1,-.5],[.012,y-1.6,.012],[0,0,-x*.35])}}
    else if(bk===9){put(b,'s',A2,[0,1.25,-.58],[.36,.4,.26]);put(b,'s',A2,[0,1.75,-.58],[.32,.28,.26]);for(const s of S2){put(b,'k',A2,[s*.2,2.03,-.58],[.1,.2,.08]);put(b,'s',0x24152f,[s*.11,1.79,-.83],.04);put(b,'s',A2,[s*.34,1.45,-.35],[.1,.1,.24])}}
    // 머리
    bx(hd,1.0,.94,.86,sn,[0,0,0],.24);const H=K.hc,hr=K.hair;
    if(K.hat!==1){bx(hd,1.08,.36,.96,H,[0,.42,-.03],.18);bx(hd,1.08,.78,.34,H,[0,.08,-.33],.16);for(const s of S2)bx(hd,.13,.45,.5,H,[s*.5,.17,-.1],.06);put(hd,'b',H,[.22,.3,.44],[.5,.15,.1],[0,0,-.22]);put(hd,'b',H,[-.27,.31,.44],[.4,.12,.1],[0,0,.25])}
    if(hr===1){bx(hd,1.02,1.25,.26,H,[0,-.45,-.42],.13);for(const s of S2)bx(hd,.17,.95,.36,H,[s*.52,-.32,-.14],.08)}
    else if(hr===2)for(const s of S2){put(hd,'s',A2,[s*.62,.18,-.22],.13);put(hd,'s',H,[s*.82,-.05,-.22],[.22,.3,.22]);put(hd,'s',H,[s*.86,-.42,-.22],[.16,.34,.16])}
    else if(hr===3){put(hd,'s',H,[0,.82,-.22],.33);put(hd,new T.TorusGeometry(.22,.07,8,20),A2,[0,.6,-.2],null,[Math.PI/2,0,0])}
    else if(hr===4&&K.hat!==1)for(let i=0;i<7;i++)put(hd,'k',H,[(i-3)*.16,.72-Math.abs(i-3)*.05,(i%2)*.25-.2],[.15,.5,.15],[-.3,0,-(i-3)*.22]);
    else if(hr===5){bx(hd,1.14,.94,.34,H,[0,-.1,-.34],.16);for(const s of S2)bx(hd,.16,.72,.58,H,[s*.52,-.1,-.06],.07)}   // 단발 보브
    else if(hr===6&&K.hat!==1){put(hd,'s',H,[.2,.6,.14],[.46,.28,.34],[0,0,-.32]);put(hd,'s',H,[-.3,.44,.12],[.26,.2,.26],[0,0,.2]);put(hd,'s',H,[.44,.38,.22],[.2,.17,.2])}   // 옆으로 넘긴 가르마
    else if(hr===7)for(let i=0;i<10;i++){const a=i/10*Math.PI*2;put(hd,'s',H,[Math.cos(a)*.46,.44+Math.sin(a)*.26,-.15+Math.sin(a)*.24],[.235,.235,.235])}   // 곱슬
    if(hr===7)put(hd,'s',H,[0,.62,-.14],[.31,.26,.31]);
    // 모자
    const ht=K.hat;
    if(ht===1){bx(hd,1.1,.42,.98,A1,[0,.42,-.03],.2);bx(hd,1.1,.8,.4,A1,[0,.08,-.34],.16);put(hd,'b',nm,[0,.3,.49],[.92,.07,.04]);bx(hd,.16,.34,.9,A2,[0,.68,-.08],.06);for(const s of S2){put(hd,'c',dk,[s*.58,.02,0],[.2,.14,.2],[0,0,Math.PI/2]);put(hd,'c',nm,[s*.66,.02,0],[.1,.03,.1],[0,0,Math.PI/2]);put(hd,'k',A2,[s*.6,.5,-.1],[.09,.5,.09],[0,0,-s*.3])}put(hd,'b',nm,[0,.1,-.56],[.5,.06,.02])}
    else if(ht===2){put(hd,new T.CylinderGeometry(.5,.45,.28,24,1,true),Lam({color:0xffc52e,side:2}),[0,.72,-.03]);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;put(hd,'k',0xffc52e,[Math.cos(a)*.48,.96,Math.sin(a)*.48-.03],[.13,.3,.13]);put(hd,'s',i%2?M(A1):nm,[Math.cos(a)*.5,.72,Math.sin(a)*.5-.03],.07)}}
    else if(ht===3){put(hd,new T.TorusGeometry(.62,.07,8,30,Math.PI),A1,[0,.08,-.04]);for(const s of S2){put(hd,'c',A1,[s*.6,.02,-.04],[.25,.18,.25],[0,0,Math.PI/2]);put(hd,'c',nm,[s*.71,.02,-.04],[.15,.03,.15],[0,0,Math.PI/2]);put(hd,'k',A1,[s*.36,.82,-.04],[.19,.4,.12],[0,0,-s*.3]);put(hd,'k',nm,[s*.36,.79,.04],[.1,.25,.08],[0,0,-s*.3])}}
    else if(ht===4){put(hd,'s',A1,[0,.4,-.05],[.6,.42,.56]);bx(hd,.8,.09,.5,A2,[0,.4,.6],.04);put(hd,'s',A2,[0,.83,-.05],.07)}
    else if(ht===5){put(hd,'c',A1,[0,.55,-.05],[.85,.06,.85]);put(hd,'k',A1,[0,1.15,-.1],[.5,1.25,.5],[-.12,0,.1]);put(hd,'c',A2,[0,.65,-.05],[.5,.13,.5]);for(let i=0;i<5;i++)put(hd,'s',nm,[Math.sin(i*2.1)*.3,.9+i*.13,Math.cos(i*2.1)*.3-.08],.055)}
    else if(ht===6)for(const s of S2){put(hd,'k',A1,[s*.4,.78,.05],[.15,.5,.15],[0,0,-s*.5]);put(hd,'k',nm,[s*.55,1.05,.05],[.08,.3,.08],[0,0,s*.1])}
    else if(ht===7)for(const s of S2){bx(hd,.24,.85,.16,A1,[s*.28,.95,-.05],.1,[0,0,-s*.14]);bx(hd,.12,.62,.06,A2,[s*.28,.95,.05],.05,[0,0,-s*.14])}
    else if(ht===8){put(hd,'s',A1,[0,.36,-.06],[.66,.46,.6]);for(const s of S2){put(hd,'s',A1,[s*.46,.74,-.05],[.22,.22,.14]);put(hd,'s',A2,[s*.46,.74,.04],[.13,.13,.08])}bx(hd,1.12,.75,.4,A1,[0,.05,-.34],.18)}
    else if(ht===9){put(hd,'s',0x58c24a,[0,.38,-.05],[.66,.44,.6]);for(const s of S2){put(hd,'s',0x58c24a,[s*.32,.78,.12],.23);put(hd,'s',0xffffff,[s*.32,.82,.27],.13);put(hd,'s',0x15101f,[s*.32,.82,.38],.065)}put(hd,'s',0xff9ab0,[.45,.38,.42],[.09,.06,.04]);put(hd,'s',0xff9ab0,[-.45,.38,.42],[.09,.06,.04])}
    else if(ht===10){const w=0xfff6e4;put(hd,'s',w,[0,.42,-.03],[.62,.34,.56]);for(const s of S2){put(hd,new T.TorusGeometry(.2,.11,10,22),w,[s*.62,.34,.05],null,[0,Math.PI/2,0]);put(hd,'s',A2,[s*.64,.34,.05],[.1,.12,.12])}}
    else if(ht===11)for(let i=0;i<11;i++){const a=i/11*Math.PI*2,x=Math.cos(a)*.56,z=Math.sin(a)*.5-.02;for(let k=0;k<5;k++)put(hd,'s',[0xff7aa8,0xffd84a,0xffffff,0xb08cff][i%4],[x+Math.cos(k*1.26)*.09,.46+Math.sin(k*1.26)*.09,z*1.05],.07);put(hd,'s',0xffb020,[x*1.05,.46,z*1.1],.055)}
    else if(ht===12){put(hd,'s',A1,[0,.38,-.06],[.66,.46,.62]);bx(hd,1.12,.75,.4,A1,[0,.05,-.34],.18);for(let i=0;i<4;i++)put(hd,'k',A2,[0,.88-i*.2,-.05-i*.2],[.12,.3,.12],[-i*.45,0,0]);for(let i=0;i<6;i++)put(hd,'k',0xffffff,[(i-2.5)*.16,.36,.55],[.05,.13,.05],[Math.PI,0,0]);for(const s of S2){put(hd,'s',0xffffff,[s*.34,.68,.34],.11);put(hd,'s',0x15101f,[s*.34,.68,.43],.055)}}
    for(const s of S2){put(h,'s',0xffffff,[s*.22,.02,.42],[.14,.12,.05]);put(h,'s',0x24152f,[s*.2,.01,.465],[.065,.085,.03]);put(h,'b',0x3a2416,[s*.23,.18,.45],[.24,.045,.04],[0,0,-s*.1])}put(h,new T.TorusGeometry(.13,.028,6,16,Math.PI),0x7a2c2c,[0,-.17,.44],null,[0,0,Math.PI]);
  }else if(seal){
    for(const s of[-1,1]){put(h,'s',0xffffff,[s*.16,-.14,.58],[.2,.16,.16]);put(h,'s',0xffa9b0,[s*.47,-.1,.47],[.12,.075,.05]);
      for(let i=0;i<3;i++)put(h,'c',0x8b8fa3,[s*.42,-.13-i*.055,.64],[.008,.3,.008],[0,0,Math.PI/2+s*(i-1)*.22]);
      for(const[x,y,z]of[[.3,.48,-.3],[.5,.2,-.42],[.12,.25,-.63]])put(hd,'s',0xb9c1d2,[s*x,y,z],.075)}
    put(h,'s',0x2b1a3f,[0,-.03,.7],[.1,.07,.07]);
    for(const s of[-1,1])put(b,'s',0xdfe4ee,[s*.36,.14,.25],[.32,.13,.44],[0,s*.5,0]);
    for(const[x,y]of[[.2,1.35],[-.28,1.0],[.3,.7],[-.1,.6]])put(b,'s',0xb9c1d2,[x,y,-.52],[.11,.11,.08]);
  }else{
    for(const s of[-1,1])put(h,'s',0xfff4df,[s*.25,-.05,.35],[.31,.4,.33]);
    put(h,'k',0xff9a2e,[0,-.1,.8],[.16,.34,.11],[Math.PI/2,0,0]);
    for(const s of[-1,1]){put(h,'s',0xffa9b0,[s*.45,-.18,.52],[.1,.065,.05]);put(b,'s',0xff9a2e,[s*.32,.1,.28],[.27,.1,.4])}
    for(const[s,r]of[[-.1,.3],[.02,-.1],[.12,-.5]])put(hd,'k',0x2f4a8c,[s,.74,0],[.07,.3,.07],[0,0,r]);
  }
  if(!cool){for(const s of[-1,1]){put(h,'s',0x24152f,[s*.29,.09,.6],[.1,.125,.07]);put(h,'s',0xffffff,[s*.29+.03,.14,.66],.034)}
  put(hd,new T.TorusGeometry(.69,.085,10,40),band,[0,.3,0],[.95,.9,1],[Math.PI/2,0,0])}
  const arms=[],hands=[];
  for(let i=0;i<2;i++){arms.push(put(b,'c',cool?slv:skin,[0,0,0],[.15,1,.15]));hands.push(put(b,'s',cool?(K.top===2||K.top===3||K.top===1||K.top===10?sn:A1):seal?0xdfe4ee:0x3d5ba6,[0,0,0],[.21,.21,.21]));put(b,'s',cool?slv:skin,[(i?1:-1)*.62,1.42,0],.19)}
  const fc=new T.Mesh(cool?flat:faceGeo,Lam({transparent:true,roughness:.62,depthWrite:false}));if(cool)fc.position.set(0,-.06,.425);else fc.scale.set(.74,.66,.68);hd.add(fc);g.face=()=>{const t=FACE[kind];fc.visible=!!t;h.visible=!t;if(t){fc.material.map=t;fc.material.needsUpdate=true}};g.face();g.b=b;g.h=hd;g.hands=hands;g.arms=arms;g.legs=legs;g.dir=dir;if(dir<0)b.rotation.y=Math.PI;
  g.cur=[new T.Vector3(-.8,.8,.3),new T.Vector3(.8,.8,.3)];
  // 화면 기준 좌우 손 위치(x: 오른쪽 +, y: 위 +, z: 캐릭터 앞쪽 +)
  g.arm=(i,x,y,z,k=.5)=>{const c=g.cur[i];c.lerp(A.set(x,y,z),k);const lx=c.x*dir*(g.cy<0?Math.min(-.45,g.cy):Math.max(.45,g.cy)),s=lx>0?1:-1,side=(i?1:-1)*dir;
    B.set(side*.62,1.42,0);A.set(lx,c.y,c.z);const n=side>0?1:0;hands[n].position.copy(A);const m=arms[n],len=A.distanceTo(B);
    m.position.copy(A).add(B).multiplyScalar(.5);m.scale.y=len;m.quaternion.setFromUnitVectors(UP,A.sub(B).normalize())};
  g.handAt=i=>hands[((i?1:-1)*dir)>0?1:0];
  // 몸 돌리기: 내가 옆을 보면 옆으로, 뒤돌면 뒤로
  g.yw=0;g.turn=(y,q=.25)=>{if(Math.abs(y)<.32)y=0;let d=y-g.yw;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;g.yw+=d*q;b.rotation.y=dir<0?Math.PI-g.yw:g.yw;g.cy=Math.cos(g.yw)};g.cy=1;
  // 다리: 0 내림, 1 앞으로 번쩍. i는 화면 기준 왼쪽/오른쪽
  g.lift=(i,k,q=.35)=>{const m=legs[((i?1:-1)*dir)>0?1:0];if(m)m.rotation.x+=(-k*1.25-m.rotation.x)*q};
  g.pose=(ctl,z=.55)=>{if(ctl.yaw!=null&&!g.still)g.turn(ctl.yaw);for(let i=0;i<2;i++)g.lift(i,ctl.leg===i||ctl.kick?.[i]>0?1:0);for(let i=0;i<2;i++){const q=ctl.hand[i];g.arm(i,T.MathUtils.clamp(q.x,-2,2)*.95,T.MathUtils.clamp(1.42-q.y*.95,.15,3.1),z)}
    b.position.y+=((ctl.duck?-.55:0)-b.position.y)*.3;b.rotation.x+=((ctl.duck?.35*1:0)-b.rotation.x)*.3};
  return g;
}
// 관객 = 소파에 앉은 인형들
export function room(st,o){
  const g=new T.Group();st.add(g);
  put(g,new T.PlaneGeometry(60,50),o.floor2||0xe9b872,[0,-.02,0],null,[-Math.PI/2,0,0]);
  const wall=tex(256,256,(c,w,h)=>{c.fillStyle=o.wall;c.fillRect(0,0,w,h);c.fillStyle=o.wall2;for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.beginPath();c.arc(i*64+(j%2?48:16),j*64+32,9,0,7);c.fill()}},9,4);
  put(g,new T.PlaneGeometry(60,20),Lam({map:wall}),[0,9.4,-13]);
  put(g,'b',0xfffaf0,[0,.4,-12.8],[60,.9,.3]);
  // 창문
  for(const x of[-9,9]){put(g,'b',0xffffff,[x,8.4,-12.9],[5.6,4.8,.3]);put(g,'b',0x8fdcff,[x,8.4,-12.8],[5,4.2,.3]);put(g,'s',0xffffff,[x-.8,8.3,-12.7],[1,.45,.1]);put(g,'s',0xffffff,[x-.1,8.6,-12.7],[.8,.55,.1]);put(g,'b',0xffffff,[x,8.4,-12.55],[.18,4.4,.1])}
  put(g,'b',0x8a5a35,[0,8.7,-12.9],[3.6,2.8,.3]);put(g,'b',0xfff1cf,[0,8.7,-12.75],[3.1,2.3,.2]);put(g,'s',0xffc52e,[-.4,9.1,-12.65],[.5,.5,.06]);put(g,'k',0x19b39a,[.3,8.3,-12.62],[1,1.2,.05]);
  // 소파
  const so=o.sofa;put(g,rbox(19,3.6,1.6,.7),so,[0,3.2,-11.6]);put(g,rbox(19,1.5,3.2,.6),so,[0,1.2,-10.2]);
  const dk=new T.Color(so).multiplyScalar(.86).getHex();for(const x of[-9.7,9.7])put(g,rbox(1.8,3,3.6,.7),dk,[x,1.8,-10.2]);
  for(const x of[-6,0,6])put(g,rbox(5.7,.7,2.9,.3),new T.Color(so).lerp(new T.Color(0xffffff),.2).getHex(),[x,2.1,-10]);
  // 스탠드와 화분
  put(g,'c',0x8a5a35,[-13,3,-10.5],[.13,6,.13]);put(g,new T.CylinderGeometry(1,1.8,2,24),0xffe59a,[-13,6.6,-10.5]);
  put(g,'c',0xf0452f,[13,1,-10.5],[1,2,1]);for(let i=0;i<7;i++)put(g,'s',i%2?0x1f9d6b:0x34bd80,[13+Math.cos(i*2.2)*.9,3.4+(i%3)*.8,-10.5+Math.sin(i)*.4],[.45,1.3,.25],[0,i,Math.cos(i*2.2)*-.6]);
  const cols=[0xf0452f,0xffc52e,0x19b39a,0x6f56d9,0xff8fb3,0x5bb8f0,0xfff1cf,0xc98553],n=22;
  const bod=new T.InstancedMesh(geo.s,Lam(),n),hd=new T.InstancedMesh(geo.s,Lam(),n),ear=new T.InstancedMesh(geo.s,Lam(),n*2),eye=new T.InstancedMesh(geo.s,new T.MeshBasicMaterial({color:0x24152f}),n*2);
  const c=new T.Color(),m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3();
  for(let i=0;i<n;i++){c.set(cols[(i*5+3)%8]);bod.setColorAt(i,c);hd.setColorAt(i,c);ear.setColorAt(i*2,c);ear.setColorAt(i*2+1,c)}
  for(const x of[bod,hd,ear,eye]){x.frustumCulled=false;x.castShadow=x.receiveShadow=x!==eye;g.add(x)}
  g.cheer=0;g.tick=(t,dt)=>{g.cheer=Math.max(0,g.cheer-dt);
    for(let i=0;i<n;i++){const top=i>=12,x=top?-8.1+(i-12)*1.8:-8.2+i*1.49,y=(top?5.05:2.55)+Math.abs(Math.sin(t*(g.cheer?9:2.4)+i*1.7))*(g.cheer?.55:.1),z=top?-11.5:-9.7,r=.62+(i%3)*.06;
      const set=(o,k,a,b,d,e,f,h)=>o.setMatrixAt(k,m.compose(v.set(x+a,y+b,z+d),q,s.set(e,f,h)));
      set(bod,i,0,.4,0,r*.8,r*.85,r*.7);set(hd,i,0,1.25,.05,r*.8,r*.74,r*.7);
      const long=i%2;for(const j of[0,1]){const a=(j?1:-1);set(ear,i*2+j,a*(long?.24:.38),long?1.95:1.7,0,long?.13:.2,long?.42:.2,.12);set(eye,i*2+j,a*.19,1.3,.5,.065,.08,.05)}}
    for(const o of[bod,hd,ear,eye])o.instanceMatrix.needsUpdate=true};
  g.tick(0,0);return g;
}
