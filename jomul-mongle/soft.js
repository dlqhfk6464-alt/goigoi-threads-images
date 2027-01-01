// 말랑한 몸: 점마다 용수철이 달려 있어서 누르면 들어가고, 놓으면 돌아옴. 겉껍질(와작볼)도 여기서 씀
import * as T from './lib/three.js';
import {S,buzz} from './snd.js';
const R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),C=h=>new T.Color(h),mix=(a,b,t)=>a.clone().lerp(b,cl(t,0,1)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const N=34;
// 상자를 부풀려 만든 공(이음매 없음)
function ball(n){const id=new Map(),v=[],ix=[];const at=(x,y,z)=>{const k=x+','+y+','+z;let i=id.get(k);if(i==null){i=v.length/3;id.set(k,i);const a=[x,y,z].map(q=>Math.tan((q/n*2-1)*Math.PI/4)),l=Math.hypot(...a);v.push(a[0]/l,a[1]/l,a[2]/l)}return i};
  for(let f=0;f<6;f++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=(a,b)=>f===0?at(a,b,n):f===1?at(n-a,b,0):f===2?at(n,b,n-a):f===3?at(0,b,a):f===4?at(a,n,n-b):at(a,0,b);const a=q(i,j),b=q(i+1,j),c=q(i+1,j+1),d=q(i,j+1);ix.push(a,b,c,a,c,d)}return{v:new Float32Array(v),ix}}
const B=ball(N),VN=B.v.length/3,NB=(()=>{const s=Array.from({length:VN},()=>new Set());for(let i=0;i<B.ix.length;i+=3){const[a,b,c]=B.ix.slice(i,i+3);s[a].add(b);s[b].add(a);s[b].add(c);s[c].add(b);s[a].add(c);s[c].add(a)}const o=new Int32Array(VN*8).fill(-1);s.forEach((q,i)=>[...q].slice(0,8).forEach((k,j)=>o[i*8+j]=k));return o})();

// ── 얼굴
const dark=new T.MeshStandardMaterial({color:0x2a1626,roughness:.25}),white=new T.MeshBasicMaterial({color:0xffffff}),blush=new T.MeshBasicMaterial({color:0xff7f9d,transparent:true,opacity:.55,depthWrite:false}),sg=new T.SphereGeometry(1,20,14),capG=new T.CapsuleGeometry(.03,.13,4,8);
export const FACES=['방긋','놀람','졸려','메롱','얼굴 없음'];
function eye(ty){const g=new T.Group(),o=new T.Group(),x=new T.Group();if(ty===2){const a=new T.Mesh(new T.TorusGeometry(.1,.026,8,16,Math.PI),dark);a.rotation.z=Math.PI;o.add(a)}else{const e=new T.Mesh(sg,dark),k=ty===1?1.2:1;e.scale.set(.1*k,.125*k,.05);const h=new T.Mesh(sg,white);h.scale.set(.034,.04,.02);h.position.set(.032,.045,.045);const h2=new T.Mesh(sg,white);h2.scale.set(.016,.018,.015);h2.position.set(-.03,-.04,.046);o.add(e,h,h2)}
  for(const q of[-1,1]){const m=new T.Mesh(capG,dark);m.position.set(0,q*.042,.02);m.rotation.z=Math.PI/2+q*.55;x.add(m)}g.add(o,x);g.o=o;g.x=x;x.visible=false;return g}
function mouth(ty){const g=new T.Group();if(ty===1){const m=new T.Mesh(sg,dark);m.scale.set(.06,.075,.03);g.add(m)}else{const m=new T.Mesh(new T.TorusGeometry(.075,.021,8,18,Math.PI),dark);m.rotation.z=Math.PI;g.add(m);if(ty===3){const t=new T.Mesh(sg,new T.MeshStandardMaterial({color:0xff5f86,roughness:.35}));t.scale.set(.05,.085,.035);t.position.set(.015,-.1,.02);g.add(t)}}return g}

// ── 모양: [이름, 크기, 튀어나온 곳[x,y,z,높이,뾰족함], 네모난 정도]
export const SHAPE={
 mochi:{s:[1.3,1.08,1.2],b:[[0,-1,0,-.12,3]],p:2.3},
 paw:{s:[1.05,1,.72],b:[[-.78,.34,.25,.42,13],[-.32,.86,.25,.5,13],[.32,.86,.25,.5,13],[.78,.34,.25,.42,13],[0,-.6,.5,.2,5]],p:2},
 mango:{s:[1.02,1.34,.98],b:[[.6,.65,0,.16,4],[-.5,-.75,0,.14,4]],p:2},
 toast:{s:[1.16,1.1,.55],b:[[-.7,.65,0,.2,7],[.7,.65,0,.2,7]],p:4.2},
 dump:{s:[1.35,.9,.95],b:[[0,1,0,.22,9],[-.35,.92,0,.13,24],[.35,.92,0,.13,24],[-.7,.7,0,.1,24],[.7,.7,0,.1,24]],p:2.2},
 peach:{s:[1.22,1.16,1.14],b:[[0,1,.1,-.24,11],[0,.5,.86,-.1,14],[0,0,1,-.07,18],[0,-.5,.86,-.05,18]],p:2},
 octo:{s:[1.08,1.06,1.06],b:[[.95,-.75,.3,.42,16],[.45,-.75,.9,.42,16],[-.45,-.75,.9,.42,16],[-.95,-.75,.3,.42,16],[.5,-.75,-.8,.42,16],[-.5,-.75,-.8,.42,16],[0,-1,0,-.3,5]],p:2},
 cat:{s:[1.24,1.06,1.05],b:[[-.66,.82,.08,.46,26],[.66,.82,.08,.46,26]],p:2.3},
 egg:{s:[1.04,1.26,1.04],b:[[0,-1,0,.02,3]],p:2},
 round:{s:[1.2,1.2,1.2],b:[],p:2},
 apple:{s:[1.24,1.12,1.2],b:[[0,1,0,-.32,12],[0,-1,0,-.2,14],[.6,.6,.3,.06,4],[-.6,.6,-.3,.06,4]],p:2.1},
 star:{s:[.86,.86,.6],b:[0,1,2,3,4].map(i=>{const a=Math.PI/2+i*1.2566;return[Math.cos(a),Math.sin(a),0,.66,11]}),p:2},
 clover:{s:[.92,.92,.6],b:[[1,1,0,.46,7],[-1,1,0,.46,7],[1,-1,0,.46,7],[-1,-1,0,.46,7]],p:2},
 flower:{s:[.98,.98,.55],b:[0,1,2,3,4,5].map(i=>[Math.cos(i*1.0472+.52),Math.sin(i*1.0472+.52),0,.36,16]),p:2},
 cloud:{s:[1.16,.86,.8],b:[[0,1,0,.44,9],[-.85,.35,0,.3,10],[.85,.35,0,.3,10],[-.7,-.6,0,.16,10],[.7,-.6,0,.16,10]],p:2.3},
 drop:{s:[1.1,1.06,1.06],b:[[0,1,0,.62,11]],p:2},
 tri:{s:[.98,.95,.62],b:[[0,1,0,.6,7],[-.9,-.6,0,.6,8],[.9,-.6,0,.6,8]],p:2},
 bear:{s:[1.2,1.1,1.05],b:[[-.72,.78,0,.34,34],[.72,.78,0,.34,34]],p:2.2},
 rabbit:{s:[1.08,.96,.96],b:[[-.38,.95,0,.85,60],[.38,.95,0,.85,60]],p:2.1},
 frog:{s:[1.3,1,1.02],b:[[-.5,.82,.2,.32,24],[.5,.82,.2,.32,24]],p:2.3},
 lemon:{s:[1.16,.98,.98],b:[[-1,0,0,.34,20],[1,0,0,.34,20]],p:2},
 straw:{s:[1.16,1.1,1.08],b:[[0,-1,0,.26,4],[0,1,0,-.14,8]],p:2},
 disc:{s:[1.26,1.22,.6],b:[],p:2.6},
 heart:{s:[1.12,1.02,.72],b:[[-.62,.72,0,.34,6],[.62,.72,0,.34,6],[0,1,0,-.42,14],[0,-1,0,.34,8]],p:2}};
export const FEEL={soft:{k:46,c:6.5,n:'말랑'},chew:{k:9,c:8,n:'쫀득'},boing:{k:190,c:4.4,n:'탱글'},jel:{k:150,c:2.1,n:'찰랑'}};
const shapeCache={};
// 젤리 틀로 찍은 모양: 아래가 넓고 물결 주름
function mold(fl,am,tp){const P=new Float32Array(VN*3);for(let i=0;i<VN;i++){const x=B.v[i*3],y=B.v[i*3+1],z=B.v[i*3+2],h=Math.hypot(x,z),l=Math.pow(h**5+Math.abs(y)**5,-.2),Y=y*l,a=Math.atan2(z,x),r=l*(1-tp*(Y+1)/2)*(1+am*Math.cos(a*fl)*ss(.25,.8,h*l)*(1-.5*ss(.6,1,Y)))*1.42;P[i*3]=x*r;P[i*3+1]=Y*1.02+.1*ss(.9,.2,h*l)*(Y>0?-1:0);P[i*3+2]=z*r}return P}
function shaped(k){if(shapeCache[k])return shapeCache[k];if(k==='pud')return shapeCache[k]=mold(10,.0,.3);if(k==='mold')return shapeCache[k]=mold(9,.075,.34);if(k==='cube')return shapeCache[k]=(()=>{const P=new Float32Array(VN*3);for(let i=0;i<VN;i++){const v=[0,1,2].map(j=>B.v[i*3+j]),l=Math.pow(v.reduce((a,q)=>a+Math.abs(q)**7,0),-1/7);for(let j=0;j<3;j++)P[i*3+j]=v[j]*l*[1.08,1.02,1.02][j]}return P})();const o=SHAPE[k],P=new Float32Array(VN*3);for(let i=0;i<VN;i++){const x=B.v[i*3],y=B.v[i*3+1],z=B.v[i*3+2],l=Math.pow(Math.abs(x)**o.p+Math.abs(y)**o.p+Math.abs(z)**o.p,-1/o.p);let r=l;for(const[a,b,c,h,q]of o.b){const d=Math.hypot(a,b,c);r+=h*Math.exp(q*((x*a+y*b+z*c)/d-1))}P[i*3]=x*r*o.s[0];P[i*3+1]=y*r*o.s[1];P[i*3+2]=z*r*o.s[2]}return shapeCache[k]=P}
// ── 겉껍질 조각 지도: 어느 조각인지, 금까지 얼마나 가까운지
const SD=170,VW=1024,VH=512;let VT=null;
function voro(){if(VT)return VT;const s=[];for(let i=0;i<SD;i++){const y=1-2*(i+.5)/SD,a=i*2.39996+R()*.9,r=Math.sqrt(1-y*y),p=[Math.cos(a)*r+(R()-.5)*.12,y+(R()-.5)*.1,Math.sin(a)*r+(R()-.5)*.12],l=Math.hypot(...p);s.push(p.map(q=>q/l))}
  const I=new Uint8Array(VW*VH*4),D=new Uint8Array(VW*VH*4);for(let j=0;j<VH;j++){const th=(j+.5)/VH*Math.PI,y=-Math.cos(th),q=Math.sin(th),L=s.map((p,i)=>[p[0],p[1],p[2],i]).filter(p=>Math.abs(p[1]-y)<.46);for(let i=0;i<VW;i++){const ph=(i+.5)/VW*Math.PI*2-Math.PI,x=Math.cos(ph)*q,z=Math.sin(ph)*q;let a=9,b=9,k=0;for(const p of L){const d=(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2;if(d<a){b=a;a=d;k=p[3]}else if(d<b)b=d}const o=(j*VW+i)*4;I[o]=k;I[o+3]=255;D[o]=Math.min(255,(Math.sqrt(b)-Math.sqrt(a))*900);D[o+3]=255}}
  const t=(d,f)=>{const x=new T.DataTexture(d,VW,VH,T.RGBAFormat);x.magFilter=x.minFilter=f;x.wrapS=T.RepeatWrapping;x.needsUpdate=true;return x};return VT={s,I:t(I,T.NearestFilter),D:t(D,T.LinearFilter)}}

const IX=new Uint16Array(B.ix);
function normals(X,at){const A=at.array;A.fill(0);for(let i=0;i<IX.length;i+=3){const a=IX[i]*3,b=IX[i+1]*3,c=IX[i+2]*3,ux=X[c]-X[b],uy=X[c+1]-X[b+1],uz=X[c+2]-X[b+2],vx=X[a]-X[b],vy=X[a+1]-X[b+1],vz=X[a+2]-X[b+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;A[a]+=x;A[a+1]+=y;A[a+2]+=z;A[b]+=x;A[b+1]+=y;A[b+2]+=z;A[c]+=x;A[c+1]+=y;A[c+2]+=z}for(let i=0;i<A.length;i+=3){const l=Math.hypot(A[i],A[i+1],A[i+2])||1;A[i]/=l;A[i+1]/=l;A[i+2]/=l}at.needsUpdate=true}
const tmp=new T.Vector3(),tn=new T.Vector3(),q0=new T.Quaternion(),Z=new T.Vector3(0,0,1),UP=new T.Vector3(0,1,0);
// o: shape, col(x,y,z 방향, 위치)->색, feel, face, rough, coat, ext[], shell{col,rough,coat}
export class Soft extends T.Group{
  constructor(o){super();this.o=o;const P=shaped(o.shape),g=this.g=new T.BufferGeometry();this.P=P;this.X=new Float32Array(P);this.D=new Float32Array(VN*3);this.V=new Float32Array(VN*3);this.feel=FEEL[o.feel||'soft'];
    g.setAttribute('position',new T.BufferAttribute(this.X,3).setUsage(T.DynamicDrawUsage));g.setAttribute('rest',new T.BufferAttribute(B.v,3));g.setIndex(B.ix);g.computeVertexNormals();this.N0=new Float32Array(g.attributes.normal.array);g.attributes.normal.setUsage(T.DynamicDrawUsage);g.boundingSphere=new T.Sphere(new T.Vector3(),2.6);
    const paint=(f,nm)=>{const c=new Float32Array(VN*3);for(let i=0;i<VN;i++){const k=f(B.v[i*3],B.v[i*3+1],B.v[i*3+2],P[i*3],P[i*3+1],P[i*3+2]);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}g.setAttribute(nm,new T.BufferAttribute(c,3))};paint(o.col,'color');
    const mt=(x)=>{const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:x.rough??.42,clearcoat:x.coat??.35,clearcoatRoughness:.22,iridescence:x.iri||0,iridescenceIOR:1.5,metalness:0,envMapIntensity:1});return m};
    const m=mt(o);this.glit={value:o.glit?1:0};m.onBeforeCompile=s=>{s.uniforms.gl=this.glit;s.vertexShader='attribute vec3 rest;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=rest;');
      s.fragmentShader='uniform float gl;varying vec3 vR;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      {float f=1.-max(0.,dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=diffuseColor.rgb*(.1+.3*f*f);
       if(gl>.5){vec3 q=vR*34.,c=floor(q);float h=fract(sin(dot(c,vec3(12.99,78.23,37.72)))*43758.5),d=length(fract(q)-.5);float tw=pow(.5+.5*sin(h*90.+dot(normalize(vNormal),vec3(7.,9.,3.))*9.),6.);totalEmissiveRadiance+=vec3(1.,.95,.8)*step(.72,h)*smoothstep(.42,.1,d)*(.25+tw*1.6);}}`)};
    this.m=new T.Mesh(g,m);this.m.castShadow=false;this.add(this.m);this.pt=new Map();this.att=[];this.q=0;this.bl=2;this.sq=0;
    if(o.face!=null&&o.face<4)this.face(o.face);for(const[mesh,d,lift,up]of o.ext||[])this.stick(mesh,d,lift||0,up);
    if(o.shell)this.mkShell(o.shell,paint,mt);if(o.jel)this.mkJel(o)}
  // 찰랑젤리: 통째로 출렁이는 움직임(좌우, 앞뒤, 위아래, 비틀기, S자)과 속이 비치는 겉
  mkJel(o){this.J={x:[0,0],z:[0,0],y:[0,0],w:[0,0],b:[0,0],g:[0,0]};this.nt=2;const m=this.m.material;m.transparent=true;m.opacity=o.op??.5;m.depthWrite=false;m.roughness=.05;m.clearcoat=1;m.clearcoatRoughness=.03;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float fz=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));diffuseColor.a=clamp(diffuseColor.a+fz*fz*.5,0.,1.);outgoingLight+=diffuseColor.rgb*(.12+.25*fz);float hl=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);diffuseColor.a=clamp(diffuseColor.a+max(0.,hl-1.)*.8,0.,1.);
      #include <opaque_fragment>`)};this.m.renderOrder=5;
    if(!o.liq){const bk=new T.Mesh(this.g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,transparent:true,opacity:o.bk??.9}));bk.material.onBeforeCompile=s=>{s.vertexShader='varying vec3 vN;varying float vY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvN=normalize(normalMatrix*normal);vY=position.y;');s.fragmentShader='varying vec3 vN;varying float vY;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=outgoingLight*(.72+.5*abs(vN.z))+vec3(1.)*.16*smoothstep(.2,-1.,vY);\n#include <opaque_fragment>')};bk.renderOrder=1;this.add(bk)}
    else{const L=o.liq;this.lq={n:{value:new T.Vector3(0,1,0)},h:{value:L.h??.05},t:{value:0},a:{value:0},c1:{value:C(L.c)},c2:{value:C(L.d)},top:{value:C(L.t)}};const mm=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:this.lq,vertexShader:'varying vec3 P,N,V;void main(){vec3 p=position*.945;P=(modelMatrix*vec4(p,1.)).xyz;N=normalize(mat3(modelMatrix)*normal);vec4 m=modelViewMatrix*vec4(p,1.);V=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:`varying vec3 P,N,V;uniform vec3 n,c1,c2,top;uniform float h,t,a;void main(){float s=dot(P,n)-h-(sin(P.x*4.5+t*5.)*cos(P.z*3.7+t*4.)*.07+sin(P.x*9.-t*8.)*.02)*a;if(s>0.)discard;vec3 c;if(gl_FrontFacing){float f=1.-max(0.,dot(N,V));c=mix(c1,c2,smoothstep(.1,-1.3,P.y))*(.85+.3*N.y*.5+.2)+c1*f*f*.35;float b=fract(sin(dot(floor(P*9.),vec3(12.9,78.2,37.7)))*43758.5);vec3 q=fract(P*9.+vec3(0.,-t*.0,0.))-.5;c+=.22*step(.93,b)*smoothstep(.34,.2,length(q));c+=top*.45*smoothstep(-.07,0.,s);}else c=top*(.92+.12*sin(P.x*7.+t*4.)*a);gl_FragColor=vec4(c,gl_FrontFacing?.66:.9);
      #include <colorspace_fragment>
      }`});const lm=new T.Mesh(this.g,mm);lm.renderOrder=3;this.add(lm);this.S=[[0,0],[0,0]]}
    this.ins=(typeof o.ins==='function'?o.ins():o.ins||[]).map(([mesh,p,fl])=>{mesh.traverse(x=>{if(x.isMesh){x.renderOrder=fl?4:2;if(this.lq){x.material=x.material.clone();x.material.transparent=true}}});this.add(mesh);return{m:mesh,p:new T.Vector3(...p),o:new T.Vector3(),v:new T.Vector3(),i:this.near(...p),fl,r:mesh.userData.flat?0:R()*6}});
    if(o.dish){const d=new T.Mesh(new T.CylinderGeometry(1.78,1.35,.16,48),new T.MeshPhysicalMaterial({color:o.dish,roughness:.25,clearcoat:1}));d.position.y=-1.24;d.renderOrder=0;this.add(d)}}
  // 출렁임을 더함
  jolt(x,y,z=0){const J=this.J;if(!J)return;J.x[1]+=x;J.y[1]+=y;J.z[1]+=z;J.b[1]+=x*.8;J.w[1]+=x*.5;if(this.S){this.S[0][1]+=x*.9;this.S[1][1]+=z*.9+y*.3}this.ag=Math.min(1.4,(this.ag||0)+Math.hypot(x,y,z)*.12)}
  bend(x,y,z,out){const J=this.J,h=this.o.dish?cl((y+1.02)/2.04,0,1.2):cl((y+1.3)/2.6,0,1.1),q=Math.pow(h,1.35),s=Math.sin(h*Math.PI*1.5),k=1+J.y[0]*(this.o.dish?h:1),f=1/Math.sqrt(Math.max(.4,k)),r=1+(f-1)*(this.o.dish?ss(0,.35,h)*.9+.1:1),a=J.w[0]*q,c=Math.cos(a),n=Math.sin(a),X=x*r,Zz=z*r,b=this.o.dish?-1.02:0;return out.set(X*c-Zz*n+J.x[0]*q+J.b[0]*s*.35,b+(y-b)*k-(J.x[0]**2+J.z[0]**2)*q*.22,X*n+Zz*c+J.z[0]*q)}
  jtick(dt,t){const J=this.J,pt=[...this.pt.values()];let tx=0,ty=0,tz=0;for(const p of pt){tx+=p.m.x*.95;ty+=p.m.y*.3-p.d*.26;tz-=p.d*.42}const on=pt.length,h=Math.min(.033,dt)/3;this.nt-=dt;if(!on&&this.nt<0){this.nt=2.4+R()*2;this.jolt((R()-.5)*2.2,(R()-.5)*1.5,R()-.5)}
    const sp=(a,to,w,c)=>{a[1]+=((to-a[0])*w*w-a[1]*c)*h;a[0]+=a[1]*h};for(let i=0;i<3;i++){const w=on?17:12.5,c=on?7:1.05;sp(J.x,cl(tx,-1,1),w,c);sp(J.z,cl(tz,-.8,.8),w*.96,c);sp(J.y,cl(ty,-.42,.35),w*1.35,c*1.3);sp(J.w,tx*.25,w*.8,c);sp(J.b,0,w*2.1,c*2);if(this.S){sp(this.S[0],0,7.4,1.05);sp(this.S[1],0,6.8,1.05)}}
    for(const k in J)J[k][0]=cl(J[k][0],-1.05,1.05);J.y[0]=cl(J.y[0],-.45,.45);this.ag=(this.ag||0)*Math.exp(-dt*.9)}
  near(x,y,z){const l=Math.hypot(x,y,z);let b=-9,k=0;for(let i=0;i<VN;i++){const d=(B.v[i*3]*x+B.v[i*3+1]*y+B.v[i*3+2]*z)/l;if(d>b){b=d;k=i}}return k}
  stick(mesh,d,lift=0,up){this.add(mesh);this.att.push({m:mesh,i:this.near(...d),lift,up});return mesh}
  face(ty){const f=this.o.fy??0,s=this.o.fs??1,w=this.o.fw??.34;this.eyes=[-1,1].map(q=>{const e=eye(ty);e.scale.setScalar(s);return this.stick(e,[q*w,f+.06,1],.0)});const m=mouth(ty);m.scale.setScalar(s);this.stick(m,[0,f-.13,1],.01);this.mo=m;for(const q of[-1,1]){const c=new T.Mesh(new T.CircleGeometry(.11,20),blush);c.scale.set(s*1.15,s*.72,1);this.stick(c,[q*w*1.75,f-.1,1],.012)}}
  mkShell(o,paint,mt){const v=voro();paint(o.col,'shc');this.cr=new Float32Array(SD);this.cd=new Uint8Array(256*4);this.ct=new T.DataTexture(this.cd,256,1,T.RGBAFormat);this.ct.magFilter=this.ct.minFilter=T.NearestFilter;this.ct.needsUpdate=true;this.left=SD;
    const m=mt(o);m.onBeforeCompile=s=>{Object.assign(s.uniforms,{vi:{value:v.I},vd:{value:v.D},ct:{value:this.ct},ln:{value:C(o.line??0xffffff)}});s.vertexShader='attribute vec3 rest;attribute vec3 shc;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=rest;transformed+=normal*.035;').replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb=shc;');
      s.fragmentShader='uniform sampler2D vi,vd,ct;uniform vec3 ln;varying vec3 vR;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 r=normalize(vR);vec3 rr=normalize(r+vec3(sin(r.y*37.+r.z*21.),sin(r.z*33.+r.x*25.),sin(r.x*35.+r.y*23.))*.014);vec2 u=vec2(atan(rr.z,rr.x)/6.2831853+.5,acos(-clamp(rr.y,-1.,1.))/3.14159265);
      float id=texture2D(vi,u).r*255.,e=texture2D(vd,u).r,cr=texture2D(ct,vec2((floor(id+.5)+.5)/256.,.5)).r;if(cr>.985)discard;
      float w=cr*.2;if(cr>.02&&e<w*.62)discard;float L=cr>.02?smoothstep(w*1.5+.02,w*.6,e):0.;diffuseColor.rgb=mix(diffuseColor.rgb,ln,L*.85);`)};
    this.sh=new T.Mesh(this.g,m);this.sh.renderOrder=1;this.add(this.sh);
    const G=new T.CylinderGeometry(.11,.13,.05,5),im=this.im=new T.InstancedMesh(G,new T.MeshPhysicalMaterial({roughness:o.rough??.3,clearcoat:o.coat??.6}),140);im.frustumCulled=false;this.fl=Array.from({length:140},()=>({l:0}));this.fi=0;const M=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<140;i++){im.setMatrixAt(i,M);im.setColorAt(i,C(0xffffff))}this.add(im);
    this.sc=v.s.map(p=>{const i=this.near(...p);return{i,p,c:new T.Color().fromArray(this.g.attributes.shc.array,i*3)}})}
  hurt(x,y,z,str,pan){if(!this.sh?.visible)return 0;let n=0,t=0;const l=Math.hypot(x,y,z);this.sc.forEach((s,k)=>{if(this.cr[k]>=1)return;const d=Math.acos(cl((s.p[0]*x+s.p[1]*y+s.p[2]*z)/l,-1,1));if(d>.7)return;t=1;const a=str*(1-d/.7)*(.6+R()*.8);this.cr[k]+=a;if(this.cr[k]>=1){n++;this.chip(k)}this.cd[k*4]=Math.min(255,this.cr[k]*250)});
    if(t){this.ct.needsUpdate=true;S.crack(Math.min(7,2+n),pan);buzz(n?[12,18,22]:9)}if(this.left<SD*.7&&this.sh.visible)this.open();return n}
  chip(k){this.cr[k]=1;this.cd[k*4]=255;this.left--;const s=this.sc[k],i=s.i,f=this.fl[this.fi=(this.fi+1)%140];Object.assign(f,{l:1.5,s:.7+R()*.9,x:this.X[i*3]*1.05,y:this.X[i*3+1]*1.05,z:this.X[i*3+2]*1.05,a:s.p[0]*1.6+(R()-.5)*1.6,b:1.2+R()*2.6,c:s.p[2]*1.8+.8+R(),r:R()*6,w:(R()-.5)*16});this.im.setColorAt(this.fi,s.c);this.im.instanceColor.needsUpdate=true}
  open(){this.sc.forEach((_,k)=>{if(this.cr[k]<1)this.chip(k)});this.ct.needsUpdate=true;this.sh.visible=false;this.opened=true;for(let i=0;i<VN;i++){const a=(R()-.5)*2;this.V[i*3]+=this.N0[i*3]*(3+a);this.V[i*3+1]+=this.N0[i*3+1]*(3+a);this.V[i*3+2]+=this.N0[i*3+2]*(3+a)}this.onOpen?.()}
  reset(){this.D.fill(0);this.V.fill(0);this.pt.clear();if(this.sh){this.cr.fill(0);this.cd.fill(0);this.ct.needsUpdate=true;this.left=SD;this.sh.visible=true;this.opened=false}this.rotation.set(0,0,0)}
  // h: 눌린 곳(몸 기준), dir: 누르는 방향(몸 기준)
  press(id,h,dir,pan=0){const r=.44,L=[];let bi=0,bd=9;for(let i=0;i<VN;i++){const dx=this.X[i*3]-h.x,dy=this.X[i*3+1]-h.y,dz=this.X[i*3+2]-h.z,d=dx*dx+dy*dy+dz*dz;if(d<bd){bd=d;bi=i}const w=Math.exp(-d/(r*r));if(w>.02)L.push(i,w,this.D[i*3],this.D[i*3+1],this.D[i*3+2])}
    this.pt.set(id,{L:new Float32Array(L),i:bi,dir:dir.clone(),d:.1,m:new T.Vector3(),pan,mv:0,tp:.34+R()*.06});this.hurt(B.v[bi*3],B.v[bi*3+1],B.v[bi*3+2],1.05,pan);return bi}
  drag(id,mv){const p=this.pt.get(id);if(!p)return;p.m.add(mv);const l=p.m.length();if(l>1.1)p.m.multiplyScalar(1.1/l);p.mv+=mv.length();if(p.mv>.16){p.mv=0;this.sh?.visible?this.hurt(B.v[p.i*3]+p.m.x*.8,B.v[p.i*3+1]+p.m.y*.8,B.v[p.i*3+2],.5,p.pan):S.knead(p.pan);return true}}
  lift(id){this.pt.delete(id)}
  tick(dt,t){const{X,P,D,V,N0}=this,F=this.feel,n=this.pt.size;let q=0;for(const p of this.pt.values()){p.d+=((p.tp+Math.min(.28,(p.h=(p.h||0)+dt)*.1))-p.d)*Math.min(1,dt*15);q+=p.d}this.q+=(Math.min(1.3,q)-this.q)*Math.min(1,dt*12);
    const bu=this.q*.12+(n?0:Math.sin(t*2)*.006),st=2,h=Math.min(.033,dt)/st,dm=Math.exp(-F.c*h),lp=F.k*.5;
    for(let s=0;s<st;s++){for(let i=0;i<VN;i++){const a=i*3,o=i*8;let x=0,y=0,z=0,c=0;for(let j=0;j<8;j++){const k=NB[o+j];if(k<0)break;x+=D[k*3];y+=D[k*3+1];z+=D[k*3+2];c++}x=x/c-D[a];y=y/c-D[a+1];z=z/c-D[a+2];
        V[a]=(V[a]+(F.k*(N0[a]*bu-D[a])+lp*8*x)*h)*dm;V[a+1]=(V[a+1]+(F.k*(N0[a+1]*bu-D[a+1])+lp*8*y)*h)*dm;V[a+2]=(V[a+2]+(F.k*(N0[a+2]*bu-D[a+2])+lp*8*z)*h)*dm}
      for(let i=0;i<VN*3;i++)D[i]+=V[i]*h;
      for(const p of this.pt.values()){const L=p.L,k=Math.min(1,h*26);for(let j=0;j<L.length;j+=5){const a=L[j]*3,w=L[j+1],kk=k*Math.min(1,w*1.6),tx=p.dir.x*p.d*w+p.m.x*w*.85,ty=p.dir.y*p.d*w+p.m.y*w*.85,tz=p.dir.z*p.d*w+p.m.z*w*.85,f=1-w;const ox=(tx+N0[a]*bu*f-D[a])*kk,oy=(ty+N0[a+1]*bu*f-D[a+1])*kk,oz=(tz+N0[a+2]*bu*f-D[a+2])*kk;D[a]+=ox;D[a+1]+=oy;D[a+2]+=oz;V[a]*=1-kk*.8;V[a+1]*=1-kk*.8;V[a+2]*=1-kk*.8}}}
    if(this.J){this.jtick(dt,t);for(let i=0;i<VN*3;i+=3){this.bend(P[i]+D[i],P[i+1]+D[i+1],P[i+2]+D[i+2],tmp);X[i]=tmp.x;X[i+1]=tmp.y;X[i+2]=tmp.z}this.inner(dt,t)}else for(let i=0;i<VN*3;i++)X[i]=P[i]+D[i];this.g.attributes.position.needsUpdate=true;normals(X,this.g.attributes.normal);
    const NN=this.g.attributes.normal.array;for(const a of this.att){const i=a.i*3;if(this.sh){if(a.ce==null){let b=-9;this.sc.forEach((s,k)=>{const d=s.p[0]*B.v[i]+s.p[1]*B.v[i+1]+s.p[2]*B.v[i+2];if(d>b){b=d;a.ce=k}})}a.m.visible=!!a.up||!this.sh.visible||this.cr[a.ce]>=1}tn.set(NN[i],NN[i+1],NN[i+2]);a.m.position.set(X[i],X[i+1],X[i+2]).addScaledVector(tn,a.lift);if(a.up)a.m.quaternion.setFromUnitVectors(UP,tn);else a.m.quaternion.setFromUnitVectors(Z,tn)}
    if(this.eyes){this.bl-=dt;if(this.bl<-.12)this.bl=1.5+R()*3;const sq=this.q>.2;for(const e of this.eyes){e.x.visible=sq;e.o.visible=!sq;e.o.scale.y=this.bl<0?.12:1}this.mo.scale.set((this.o.fs??1)*(sq?1.25:1),(this.o.fs??1)*(sq?1.5:1),1)}
    if(this.im){const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),s=new T.Vector3();this.fl.forEach((f,i)=>{if(f.l<=0&&!f.z0)return;f.l-=dt;f.b-=9*dt;f.x+=f.a*dt;f.y+=f.b*dt;f.z+=f.c*dt;if(f.y<-1.55&&f.b<0){f.y=-1.55;f.b*=-.35;f.a*=.6;f.c*=.6;f.w*=.5}f.r+=f.w*dt;f.z0=f.l>0;const k=f.l>0?f.s*Math.min(1,f.l*3):0;M.compose(tmp.set(f.x,f.y,f.z),Q.setFromEuler(E.set(f.r,f.r*.7,f.r*1.3)),s.setScalar(k));this.im.setMatrixAt(i,M)});this.im.instanceMatrix.needsUpdate=true}}
  inner(dt,t){if(this.lq){const S=this.S,l=this.lq;for(const s of S)s[0]=cl(s[0],-.62,.62);l.t.value+=dt;l.a.value=Math.min(1,.12+this.ag+Math.abs(S[0][1])*.12);l.n.value.set(-Math.sin(S[0][0]),1,-Math.sin(S[1][0])).normalize()}
    for(const q of this.ins){const a=q.i*3,D=this.D;if(q.fl){const n=this.lq.n.value,h=this.lq.h.value;q0.copy(this.quaternion).invert();tmp.set(q.p.x+this.S[0][0]*-.5,0,q.p.z);tmp.y=(h-tmp.x*n.x-tmp.z*n.z)/n.y+q.fl+Math.sin(t*2.4+q.r)*.03;tmp.applyQuaternion(q0);q.m.position.copy(tmp);q.m.quaternion.copy(q0);q.m.rotateZ(-this.S[0][0]*.9+Math.sin(t*1.7+q.r)*.07);q.m.rotateX(this.S[1][0]*.6);continue}
      const w=.45;this.bend(q.p.x+D[a]*w,q.p.y+D[a+1]*w,q.p.z+D[a+2]*w,tmp);q.v.addScaledVector(tmp.sub(q.p),1);q.o.lerp(tmp,Math.min(1,dt*13));q.v.set(0,0,0);if(this.lq){q.m.position.set(q.p.x+Math.sin(t*.7+q.r)*.18-this.S[0][0]*.4,q.p.y+Math.sin(t*1.1+q.r)*.07,q.p.z);q.m.rotation.y=Math.sin(t*.7+q.r)*.7;q.m.rotation.z=this.S[0][0]*.7}else{q.m.position.copy(q.p).add(q.o);q.m.rotation.set(q.r+this.J.z[0]*.6,q.r*.7,q.r*.4-this.J.x[0]*.6)}}}
  free(){this.g.dispose();this.traverse(x=>{if(x.isMesh&&x.material&&![dark,white,blush].includes(x.material))x.material.dispose()});this.ct?.dispose();this.im?.dispose()}}

// ── 장난감 목록
const H=h=>C(h),std=(c,r=.5)=>new T.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.4}),grad=(a,b,lo=-1,hi=1)=>{a=H(a);b=H(b);return(x,y)=>mix(a,b,ss(lo,hi,y))};
const leaf=(c=0x4cae3f)=>{const g=new T.Group(),st=new T.Mesh(new T.CylinderGeometry(.035,.05,.34,8),std(0x7a4a24));st.position.y=.12;const l=new T.Mesh(sg,std(c,.35));l.scale.set(.26,.035,.12);l.position.set(.24,.2,0);l.rotation.z=.35;g.add(st,l);return g};
const pads=()=>{const c=0xff8fab,m=(w,h)=>{const q=new T.Mesh(sg,std(c,.38));q.scale.set(w,h,.07);return q};return[[m(.34,.27),[0,-.25,1],.0],[m(.15,.18),[-.66,.34,.72],0],[m(.15,.19),[-.27,.74,.72],0],[m(.15,.19),[.27,.74,.72],0],[m(.15,.18),[.66,.34,.72],0]]};
const seeds=(c,n,r0=.05,lo=-.7,hi=.75)=>Array.from({length:n},(_,i)=>{const y=lo+(hi-lo)*(i+.5)/n,a=i*2.4,r=Math.sqrt(1-y*y),m=new T.Mesh(sg,std(c,.3));m.scale.set(r0*.7,r0*1.25,.02);return[m,[Math.cos(a)*r,y,Math.sin(a)*r],.004]});
const beak=()=>{const m=new T.Mesh(sg,std(0xff9a2a,.35));m.scale.set(.2,.1,.17);return[m,[0,-.06,1],.03]};
const spotty=(a,b,n,k)=>{a=H(a);b=H(b);const s=Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,t=i*2.4+1,r=Math.sqrt(1-y*y);return[Math.cos(t)*r,y,Math.sin(t)*r,.5+((i*37)%10)/12]});return(x,y,z)=>{let m=0;for(const p of s)m=Math.max(m,ss(k-.012,k+.004,1-(1-(x*p[0]+y*p[1]+z*p[2]))/p[3]));return mix(a,b,m)}};
const sh=(col,line,rough=.16,coat=1,iri=0)=>({col,line,rough,coat,iri});
// ── 찰랑젤리 목록
const bits=(mk,L)=>()=>L.map(p=>[mk(),p]),one=(c,s,r=.3)=>()=>{const m=new T.Mesh(sg,std(c,r));m.scale.set(...s);return m};
const berry=()=>{const g=new T.Group(),m=new T.Mesh(sg,std(0xe8203c,.3));m.scale.set(.25,.3,.25);g.add(m);for(let i=0;i<9;i++){const y=.7-i*.16,a=i*2.4,r=Math.sqrt(1-y*y),d=new T.Mesh(sg,std(0xffe08a));d.scale.setScalar(.022);d.position.set(Math.cos(a)*r*.25,y*.3,Math.sin(a)*r*.25);g.add(d)}const l=new T.Mesh(new T.ConeGeometry(.17,.1,6),std(0x45b24a));l.position.y=.3;g.add(l);return g};
const duck=()=>{const g=new T.Group(),y=std(0xffd633,.25);const b=new T.Mesh(sg,y);b.scale.set(.33,.23,.25);const tl=new T.Mesh(sg,y);tl.scale.set(.12,.1,.1);tl.position.set(-.3,.12,0);const h=new T.Mesh(sg,y);h.scale.setScalar(.2);h.position.set(.19,.29,.04);const k=new T.Mesh(sg,std(0xff8a1f));k.scale.set(.11,.045,.08);k.position.set(.36,.26,.08);g.add(b,tl,h,k);for(const q of[.17,-.1]){const e=new T.Mesh(sg,dark);e.scale.setScalar(.033);e.position.set(.28,.34,q+.05);g.add(e)}g.rotation.order='YXZ';return g};
const fish=c=>()=>{const g=new T.Group(),m=std(c,.3),b=new T.Mesh(sg,m);b.scale.set(.25,.17,.1);const t=new T.Mesh(new T.ConeGeometry(.13,.2,4),m);t.rotation.z=-Math.PI/2;t.position.x=-.3;t.scale.z=.35;g.add(b,t);for(const q of[-1,1]){const e=new T.Mesh(sg,dark);e.scale.setScalar(.032);e.position.set(.13,.04,q*.085);g.add(e)}return g};
const starG=c=>()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.11:.23;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const g=new T.ExtrudeGeometry(s,{depth:.05,bevelSize:.025,bevelThickness:.025,bevelSegments:2});return new T.Mesh(g,std(c,.25))};
const J=(n,bg,o)=>({n,bg,feel:'jel',jel:1,...o}),D0=0xffffff;
export const JEL=[
 J('딸기젤리',['#ffe0e6','#ff9fb0'],{shape:'mold',col:grad(0xff2f55,0xff7d93,-1,.8),op:.34,dish:D0,ins:bits(berry,[[-.5,-.2,.35],[.45,.1,.3],[0,-.5,.5],[.1,.45,-.1],[-.3,.35,-.4]])}),
 J('카라멜 푸딩',['#fff1cf','#ffce7d'],{shape:'pud',col:(x,y,z)=>mix(H(0xffd873),H(0x8a3f12),ss(.56,.62,y+Math.sin(Math.atan2(z,x)*7)*.035)),op:.93,bk:1,dish:0x8fd3ff,face:0,fy:-.2}),
 J('찰랑오리',['#d6f6ff','#7cd0f2'],{shape:'round',col:()=>H(0xd9f6ff),op:.13,liq:{c:0x49c4f2,d:0x1c83d8,t:0xb5f0ff,h:-.02},ins:()=>[[duck(),[0,0,.25],.13]]}),
 J('포도젤리',['#eadcff','#b48bff'],{shape:'mold',col:grad(0x6a22d9,0xb07bff,-1,.9),op:.36,dish:0xfff0b8,ins:bits(one(0x4a12a0,[.24,.24,.24]),[[-.55,-.3,.3],[.5,-.2,.35],[0,.2,.45],[-.25,.5,-.1],[.3,.5,-.1],[0,-.5,.5]])}),
 J('바다젤리볼',['#cdfbf3','#4fcfc4'],{shape:'round',col:()=>H(0xd6fff6),op:.12,liq:{c:0x2ed3c6,d:0x0b6fa8,t:0xc6fff2,h:.42},ins:()=>[[fish(0xff7a3c)(),[-.35,-.15,.45]],[fish(0xffd23e)(),[.45,-.5,.3]],[fish(0xff6fa8)(),[.1,-.85,.35]]]}),
 J('무지개젤리',['#fff4d2','#ffc0dd'],{shape:'cube',col:(x,y,z)=>{const k=Math.pow(Math.abs(x)**7+Math.abs(y)**7+Math.abs(z)**7,-1/7)*y;return[0xff4d6d,0xff9a3c,0xffe04a,0x4fd675,0x45b0ff,0xa066ff].map(H).reverse().reduce((a,c,i)=>i?mix(a,c,ss(-1+i/3-.03,-1+i/3+.03,k)):c)},op:.42,dish:D0}),
 J('별밤소다',['#d8ccff','#5b46c9'],{shape:'heart',col:()=>H(0xe3dcff),op:.13,liq:{c:0x8a52ff,d:0x2a1a8f,t:0xffb8f2,h:.12},ins:()=>[[starG(0xffe04a)(),[-.3,0,.2],.06],[starG(0xffa6e0)(),[.35,0,.15],.06],[starG(0x9ff0ff)(),[.0,-.45,.3]]]}),
 J('초코푸딩냥',['#f6dfcd','#c99570'],{shape:'cat',col:grad(0x5a2b16,0x9a5a34,-1,.9),op:.9,bk:1,face:0,coat:1})];
// ── 합치기 친구들: 작은 것부터 큰 것까지 열한 단계
const tw=(c,w,h,d=w)=>{const m=new T.Mesh(sg,std(c,.4));m.scale.set(w,h,d);return m},cone=(c,r,h,n=12)=>new T.Mesh(new T.ConeGeometry(r,h,n),std(c,.45)),crown=(c,n=5)=>{const g=new T.Group();for(let i=0;i<n;i++){const l=tw(c,.07,.03,.2),a=i/n*6.283;l.position.set(Math.sin(a)*.17,.02,Math.cos(a)*.17);l.rotation.y=a;g.add(l)}return g},tuft=c=>{const g=new T.Group();for(let i=0;i<9;i++){const l=cone(c,.1,.5,5),a=i*2.4,r=i/9*.5;l.rotation.set(Math.cos(a)*r*1.5,0,Math.sin(a)*r*1.5);l.position.set(-Math.sin(a)*r*.35,.2,Math.cos(a)*r*.35);g.add(l)}return g};
const mf=(shape,col,o={})=>({shape,col:typeof col==='number'?()=>H(col):col,face:0,coat:.6,rough:.3,...o}),snout=(c,d=dark.color)=>()=>{const g=new T.Group(),a=tw(c,.27,.18,.1);g.add(a);for(const q of[-1,1]){const n=tw(0x8a3a52,.035,.06,.03);n.position.set(q*.09,0,.09);g.add(n)}return[[g,[0,-.16,1],.02]]};
const ears=(c,x,y,w,h)=>[-1,1].map(q=>[tw(c,w,h,.04),[q*x,y,.34],.0]),nose=c=>[tw(c,.075,.055,.05),[0,-.02,1],.02],belly=(a,b)=>(x,y,z)=>mix(H(a),H(b),ss(.02,.08,z-.45-(x*x*1.1+(y+.35)**2*.55)));
export const MRG=[
 {n:'동글이',bg:['#ffeecb','#ffb98f'],L:null},
 {n:'과일',bg:['#e9fbd0','#ffc36b'],L:[
  mf('round',grad(0x3a49c9,0x7486ff),{ext:()=>[[crown(0x2c378f,6),[0,1,.25],.0,1]]}),
  mf('straw',grad(0xe8142f,0xff4d5e),{ext:()=>[...seeds(0xffe08a,26,.05,-.85,.6),[crown(0x4cae3f,6),[0,1,0],.04,1]],fy:.05}),
  mf('lemon',grad(0xffc81f,0xffee66)),
  mf('mochi',0xff8a1c,{ext:()=>[[leaf(),[0,1,0],-.03,1]],rough:.5}),
  mf('apple',grad(0xd9142b,0xff5a4a),{ext:()=>[[leaf(),[0,1,0],-.02,1]]}),
  mf('peach',(x,y,z)=>mix(H(0xffd2a8),H(0xff7088),ss(-.6,1,y*.7-x*.5)),{ext:()=>[[leaf(),[0,1,.05],-.03,1]],rough:.7,coat:.1}),
  mf('egg',(x,y,z)=>mix(H(0xffb01f),H(0xffd95a),ss(-.2,.5,Math.sin(Math.atan2(z,x)*6+y*9)*Math.sin(Math.atan2(z,x)*6-y*9))),{ext:()=>[[tuft(0x3f9e45),[0,1,0],-.03,1]],fy:-.05}),
  mf('mango',(x,y)=>mix(H(0xffb41f),H(0xff6f4a),ss(-.1,1.1,y*.8+x*.4)),{ext:()=>[[leaf(),[.35,1,0],0,1]]}),
  mf('round',(x,y,z)=>mix(H(0xa9dd6a),H(0xe9ffc4),ss(.82,.97,Math.max(Math.abs(Math.sin(Math.atan2(z,x)*9+Math.sin(y*8))),Math.abs(Math.sin(y*11+Math.sin(x*7)))))),{ext:()=>[[leaf(0x6a9a3a),[0,1,0],0,1]],rough:.6,coat:.2}),
  mf('round',grad(0xff2f86,0xff77b4),{ext:()=>Array.from({length:14},(_,i)=>{const y=.9-i*.13,a=i*2.4,r=Math.sqrt(1-y*y);return[cone(0x8fdc5a,.13,.34,6),[Math.cos(a)*r,y,Math.sin(a)*r-(Math.sin(a)*r>.6&&Math.abs(y)<.5?2:0)],.08,1]})}),
  mf('round',(x,y,z)=>mix(H(0x49b25a),H(0x14613a),ss(-.05,.25,Math.sin(Math.atan2(z,x)*8+Math.sin(y*9)*.7))),{ext:()=>[[leaf(0x3a7a35),[0,1,0],0,1]]})]},
 {n:'동물',bg:['#dff4ff','#a9d98c'],L:[
  mf('mochi',0xffd83b,{ext:()=>[beak()],fy:.1}),
  mf('frog',grad(0xcdf29a,0x5fc94a,-.9,-.1),{face:0,fy:.05}),
  mf('bear',belly(0xf0a860,0xfff3e0),{ext:()=>[...ears(0xffb9c4,.72,.8,.13,.13),nose(0xff7f9d)],fw:.36}),
  mf('rabbit',0xfffafa,{ext:()=>[...[-1,1].map(q=>[tw(0xffb3c6,.07,.24,.03),[q*.37,.95,.12],.0]),nose(0xff8fa8)]}),
  mf('cat',(x,y,z)=>mix(H(0x8f95a8),H(0x5d6378),ss(.55,.8,Math.sin(x*13))*ss(.25,.6,y)),{ext:()=>[...ears(0xffb9c9,.66,.84,.1,.14),nose(0xff8fa8)]}),
  mf('cat',0xffa3ba,{ext:snout(0xff7f9f),fy:.1}),
  mf('bear',0x9a6238,{ext:()=>[...ears(0xd9a878,.72,.8,.13,.13),[tw(0xe8c49c,.25,.18,.08),[0,-.12,1],-.02],[tw(0x2a1626,.08,.06,.05),[0,-.02,1],.07]],fy:.08}),
  mf('egg',belly(0x2f3a5c,0xffffff),{ext:()=>[beak()],fy:.1,fw:.3}),
  mf('octo',grad(0xff9a86,0xff5a4d,-.9,.4),{face:1,fy:.14}),
  mf('egg',belly(0x45b96a,0xd9f7b0),{face:1,ext:()=>[-.42,0,.42].map(q=>[cone(0xffb03a,.16,.3),[q,1.1,-.1],.08,1])}),
  mf('dump',belly(0x3f8fe0,0xe6f6ff),{ext:()=>{const g=new T.Group();for(const q of[-.5,0,.5]){const m=tw(0xa9e4ff,.06,.2);m.position.set(q*.3,.2,0);m.rotation.z=-q;g.add(m)}return[[g,[0,1,0],0,1]]}})]},
 {n:'간식',bg:['#ffe7f0','#e3b3ff'],L:[
  mf('round',(x,y,z)=>mix(H(0xff4f7f),H(0xffffff),ss(-.15,.15,Math.sin(Math.atan2(y,x)*5+Math.hypot(x,y)*3)))),
  mf('disc',spotty(0xe0a765,0x5a3016,30,.985),{rough:.8,coat:0}),
  mf('mochi',(x,y)=>mix(H(0xff9fc4),H(0xfff6ea),ss(.17,.12,Math.abs(y))),{rough:.6,coat:.1}),
  mf('dump',grad(0xffdcae,0xfff8ea,-.9,.2),{face:1}),
  JEL[0],
  mf('toast',(x,y,z)=>mix(H(0xc67a33),H(0xffe3ad),ss(.5,.62,Math.abs(z)/Math.max(Math.abs(x),Math.abs(y),.01)*.62)),{face:2,fw:.55,rough:.75,coat:0}),
  {...JEL[1],dish:0},
  mf('round',(x,y,z)=>mix(H(0xffd7e6),H(0x5a2c16),ss(-.05,.02,y+Math.sin(Math.atan2(z,x)*7)*.13)),{ext:()=>[[tw(0xff2f4f,.2,.2),[0,1,0],.12,1]],fy:-.3}),
  {...JEL[3],dish:0},JEL[7],{...JEL[5],dish:0}].map(o=>o.dish?{...o,dish:0}:o)},
 {n:'모양',bg:['#fff6cf','#9fd8ff'],L:[
  mf('drop',grad(0x2f9bff,0x9fe0ff)),mf('heart',grad(0xff2f6a,0xff86ad),{fy:.12}),mf('star',grad(0xffb400,0xffe95a)),mf('clover',grad(0x2fae55,0x86e07a)),mf('tri',grad(0xff7a1f,0xffb55a),{fy:-.14}),
  mf('cloud',grad(0xbfe3ff,0xffffff),{rough:.7,coat:.1}),mf('flower',(x,y)=>mix(H(0xffdf4f),H(0xff8fc8),ss(.44,.52,Math.hypot(x,y))),{fs:.8,fw:.26}),{...JEL[5],dish:0,jel:0,op:1,face:0,feel:'soft'},
  mf('star',(x,y)=>new T.Color().setHSL((.02+(y+1)*.42)%1,.95,.66),{glit:1}),mf('heart',grad(0x7a4dff,0xff9fe0),{glit:1,fy:.12}),mf('clover',(x,y)=>x*y>0?H(0xff6f9f):H(0x59c8ff),{glit:1})]}];
// 내가 만드는 것
export const PAT=['한 가지 색','위아래','반반','물방울','무지개'];
export function custom(c){const a=H(c.a),b=H(c.b),p=c.p,dots=p===3?spotty(c.a,c.b,30,.965):null;const col=(x,y,z)=>p===0?a:p===1?mix(a,b,ss(-.7,.7,y)):p===2?mix(a,b,ss(-.03,.03,x)):p===3?dots(x,y,z):new T.Color().setHSL((.02+(y+1)*.42)%1,.95,.62);
  const o={n:(c.n||'내 젤리').replace('말랑이','내 젤리'),bg:['#'+mix(a,H(0xffffff),.7).getHexString(),'#'+mix(b,H(0xffffff),.35).getHexString()],shape:c.s,face:c.f,feel:c.k,glit:c.g,fy:c.s==='heart'||c.s==='octo'?.12:0,coat:.6,rough:.28,mine:1};o.col=col;if(c.k==='jel')Object.assign(o,{jel:1,op:.5,bk:.95});return o}
export const build=o=>new Soft({...o,ext:typeof o.ext==='function'?o.ext():o.ext});
