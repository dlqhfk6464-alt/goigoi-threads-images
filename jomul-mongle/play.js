// 슬라임, 키캡, 뽁뽁이
import * as T from './lib/three.js';
import {S,buzz} from './snd.js';
const R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),C=h=>new T.Color(h);
// ── 슬라임: 무늬가 손가락을 따라 끌려가고 눌린 자리가 반들반들하게 패임
export const SLM=[
 {n:'딸기우유',bg:['#ffd9e5','#ff9fbd'],k:0,c:[0xff8fb3,0xffe3ee,0xff5f93]},
 {n:'무지개',bg:['#fff3c4','#9fe0ff'],k:1,c:[0xff4d6d,0xffd23e,0x35b8ff]},
 {n:'은하수',bg:['#cdbcff','#3a2a8c'],k:2,c:[0x2a1a7a,0x8a3df0,0x19c3e6]},
 {n:'수박',bg:['#ffd0d0','#ff5d68'],k:3,c:[0xff3f54,0xff8087,0x2a0f18]},
 {n:'바다젤리',bg:['#cdf7ff','#3fc4e8'],k:4,c:[0x0fa9d8,0x9af3f0,0xffffff]},
 {n:'버터',bg:['#fff6cf','#ffd869'],k:0,c:[0xffd75a,0xfff4c2,0xffc02e]},
 {n:'민트초코',bg:['#d4f7e6','#6fd6b2'],k:3,c:[0x6fe0bd,0xb6f5de,0x4a2618]},
 {n:'솜사탕',bg:['#ffe0f5','#b7d6ff'],k:1,c:[0xffa3d8,0xfff3fb,0x8fc4ff]}];
const NO=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Slime{
  constructor(rd,o,w,h,shape=-1){this.rd=rd;this.o=o;this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new T.Scene();this.mesh=new T.Mesh(new T.PlaneGeometry(2,2));this.mesh.frustumCulled=false;this.sc.add(this.mesh);
    const mk=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});this.a=mk();this.b=mk();
    const P=()=>Array.from({length:6},()=>new T.Vector4(0,0,0,0));this.uP={value:P()};this.uM={value:P()};this.asp={value:1};this.time={value:0};
    this.sim=new T.ShaderMaterial({vertexShader:VS,fragmentShader:`varying vec2 vU;uniform sampler2D t;uniform vec4 P[6],M[6];uniform float asp,dt;void main(){vec2 p=vec2(vU.x*asp,vU.y),q=p;float dn=0.,sw=0.;for(int i=0;i<6;i++){vec2 d=p-P[i].xy;float w=exp(-dot(d,d)/.012)*P[i].w;q-=M[i].xy*w*1.05;vec2 pr=vec2(-d.y,d.x);q-=pr*w*M[i].z*.5;float r=length(d);dn+=P[i].w*(exp(-r*r/.0042)*.9-exp(-pow((r-.115)/.035,2.))*.42);sw+=w*length(M[i].xy)*9.;}
      vec4 o=texture2D(t,vec2(q.x/asp,q.y));vec2 off=o.xy+q-p;float b=mix(o.z,0.,clamp(dt*2.2,0.,1.));b=mix(b,dn,clamp(abs(dn)*dt*16.,0.,1.));gl_FragColor=vec4(off,b,min(1.,o.w*(1.-dt*.25)+sw));}`,uniforms:{t:{value:null},P:this.uP,M:this.uM,asp:this.asp,dt:{value:.016}},depthTest:false});
    this.show=new T.ShaderMaterial({vertexShader:VS,fragmentShader:`varying vec2 vU;uniform sampler2D t;uniform float asp,tm,k,shp,rs;uniform vec4 st;uniform vec3 c0,c1,c2;${NO}
      float hf(vec2 p){float a=p.x*p.x+p.y*p.y-1.0;return a*a*a-p.x*p.x*p.y*p.y*p.y;}
      float sdStar5(vec2 p,float r){float an=3.141593/5.0,en=3.141593/2.5;vec2 acs=vec2(cos(an),sin(an)),ecs=vec2(cos(en),sin(en));float bn=mod(atan(p.x,p.y),2.0*an)-an;p=length(p)*vec2(cos(bn),abs(sin(bn)));p-=r*acs;p+=ecs*clamp(-dot(p,ecs),0.0,r*acs.y/ecs.y);return length(p)*sign(p.x);}
      float sdShape(vec2 q){if(shp<0.5){vec2 d=abs(q)-vec2(0.84)+0.16;return min(max(d.x,d.y),0.0)+length(max(d,0.0))-0.16;}if(shp<1.5)return length(q)-0.93;if(shp<2.5){vec2 h=q*1.202+vec2(0.0,0.1175);float f=hf(h);float e=0.01;vec2 g=vec2(hf(h+vec2(e,0.0))-f,hf(h+vec2(0.0,e))-f)/e;return f/max(1e-4,length(g))*0.832;}return sdStar5(q*1.04,0.93);}
      float H(vec2 u){vec4 o=texture2D(t,u);vec2 p=vec2(u.x*asp,u.y),q=p+o.xy;float f=ns(q*3.2+ns(q*2.1)*1.6)*.62+ns(q*8.+4.)*.16;f+=sin(q.x*9.+ns(q*3.)*5.+q.y*4.)*.07;return f*.11-o.z*.1+sin(p.x*3.+tm*.6)*.002;}
      vec3 pat(vec2 q,vec2 raw){float n=ns(q*2.3+ns(q*1.7)*1.8);if(k<.5)return mix(mix(c0,c1,smoothstep(.25,.75,n)),c2,smoothstep(.72,.98,ns(q*4.1+7.))*.5);
       if(k<1.5){float s=fract(q.x*.75+q.y*1.05+n*.25);vec3 r=.5+.5*cos(6.28318*(s+vec3(0.,.67,.33)));r=pow(r,vec3(.75));vec3 m=s<.34?mix(c0,c1,smoothstep(.1,.34,s)):s<.67?mix(c1,c2,smoothstep(.34,.67,s)):mix(c2,c0,smoothstep(.67,1.,s));return mix(m,r*1.05,c0.g<.2?.72:.0);}
       if(k<2.5){vec3 m=mix(c0,c1,smoothstep(.3,.8,n));m=mix(m,c2,smoothstep(.62,.95,ns(q*3.+9.))*.8);return m;}
       if(k<3.5){vec3 m=mix(c0,c1,smoothstep(.3,.9,n)*.7);vec2 g=q*7.5,i=floor(g),f=fract(g)-.5;float h=h2(i+3.);f-=vec2(h2(i)-.5,h2(i+9.)-.5)*.45;float a=h*6.28;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;float d=length(f*vec2(1.,1.75));m=mix(m,c2,step(.45,h)*smoothstep(.155,.125,d));return m;}
       vec3 m=mix(c0,c1,smoothstep(.2,.85,n));float b=0.;for(int j=0;j<2;j++){vec2 g=q*(6.+float(j)*5.),i=floor(g),f=fract(g)-.5-vec2(h2(i+1.)-.5,h2(i+5.)-.5)*.4;float r=.1+.16*h2(i+2.),d=length(f);b+=step(.5,h2(i+8.))*(smoothstep(r,r-.03,d)*.25+smoothstep(.04,.0,abs(d-r+.03))*.5);}return mix(m,c2,b);}
      void main(){vec4 o=texture2D(t,vU);vec2 p=vec2(vU.x*asp,vU.y),q=p+o.xy,e=vec2(.0035,0.);float h=H(vU),hx=H(vU+vec2(e.x/asp,0.)),hy=H(vU+e.yx);vec3 n=normalize(vec3(-(hx-h)/e.x,-(hy-h)/e.x,1.15));
       vec3 col=pat(q,p);float dif=.72+.38*dot(n,normalize(vec3(-.4,.75,.6)));col*=dif;col*=1.-.28*clamp(o.z,0.,1.);
       vec3 v=vec3(0,0,1),l1=normalize(vec3(-.35,.8,.75)),l2=normalize(vec3(.7,.1,.8));float s1=pow(max(0.,dot(n,normalize(l1+v))),90.),s2=pow(max(0.,dot(n,normalize(l2+v))),40.);vec3 r=reflect(-v,n);float win=smoothstep(.28,.34,r.y)*smoothstep(.62,.5,r.y)*smoothstep(-.5,-.3,r.x)*smoothstep(.5,.2,r.x);
       col+=vec3(1.)*(s1*.95+s2*.16+win*.34);col+=c1*pow(1.-n.z,2.)*.5;
       if(k>1.5&&k<2.5){vec2 g=q*46.,i=floor(g);float h3=h2(i),tw=pow(.5+.5*sin(h3*80.+tm*2.+n.x*14.+n.y*11.),5.);col+=mix(vec3(1.,.9,.6),vec3(.7,.95,1.),h2(i+4.))*step(.74,h3)*smoothstep(.45,.1,length(fract(g)-.5))*(.25+1.6*tw);}
       if(shp<-0.5){gl_FragColor=vec4(col,1.);}else{vec2 hc=vec2((st.x+st.z)*0.5*asp,(st.y+st.w)*0.5);float hsz=max(0.01,min((st.z-st.x)*asp,(st.w-st.y))*0.5*0.84);vec2 hq=(p-hc)/hsz;float sdh=sdShape(hq);float aa=(1.7/rs)/hsz;float bm=1.0-smoothstep(-aa,aa,sdh);float rim=smoothstep(-0.055,0.0,sdh)*bm;float sdS=sdShape(hq-vec2(0.0,-0.05));float sh=(1.0-smoothstep(-0.02,0.11,sdS))*(1.0-bm)*0.15;col=mix(col,vec3(1.0),rim*0.5);float al=clamp(bm+sh,0.0,1.0);gl_FragColor=vec4(col*bm+vec3(0.40,0.20,0.34)*sh,al);}
       #include <colorspace_fragment>
      }`,uniforms:{t:{value:null},asp:this.asp,tm:this.time,k:{value:0},c0:{value:C(0)},c1:{value:C(0)},c2:{value:C(0)},shp:{value:shape},st:{value:new T.Vector4(0,0,1,1)},rs:{value:600}},depthTest:false});
    this.pt=new Map();this.set(o);this.size(w,h)}
  set(o){this.o=o;const u=this.show.uniforms;u.k.value=o.k;o.c.forEach((c,i)=>u['c'+i].value.set(c))}
  setShape(i){this.show.uniforms.shp.value=i}
  setStage(s){const u=this.show.uniforms.st.value;u.set(Math.max(0,s.x0/this.w),Math.max(0,1-s.y1/this.h),Math.min(1,s.x1/this.w),Math.min(1,1-s.y0/this.h))}
  size(w,h){const s=Math.min(1,440/Math.max(w,h));this.asp.value=w/h;this.w=w;this.h=h;this.show.uniforms.rs.value=h;for(const r of[this.a,this.b]){r.setSize(Math.round(w*s),Math.round(h*s))}this.reset()}
  reset(){const c=this.rd.getClearColor(new T.Color()).clone(),a=this.rd.getClearAlpha();this.rd.setClearColor(0,0);for(const r of[this.a,this.b]){this.rd.setRenderTarget(r);this.rd.clear()}this.rd.setRenderTarget(null);this.rd.setClearColor(c,a)}
  xy(x,y){return[x/this.w*this.asp.value,1-y/this.h]}
  down(id,x,y){const[a,b]=this.xy(x,y);let s=0;const u=new Set([...this.pt.values()].map(p=>p.s));while(u.has(s))s++;if(s>5)return;this.pt.set(id,{s,x:a,y:b,ox:a,oy:b,v:1,mv:0});S.slime(.2,x/this.w*2-1);buzz(8);return true}
  move(id,x,y){const p=this.pt.get(id);if(!p)return;const[a,b]=this.xy(x,y);p.mv+=Math.hypot(a-p.x,b-p.y);p.x=a;p.y=b;if(p.mv>.07){p.mv=0;S.slime(.13,x/this.w*2-1);if(R()<.4)buzz(4);return true}}
  up(id){const p=this.pt.get(id);if(p){this.pt.delete(id);S.pop(0)}}
  tick(dt,t){this.time.value=t;for(let i=0;i<6;i++){this.uP.value[i].w=0;this.uM.value[i].set(0,0,0,0)}for(const p of this.pt.values()){const dx=cl(p.x-p.ox,-.09,.09),dy=cl(p.y-p.oy,-.09,.09);this.uP.value[p.s].set(p.ox+dx,p.oy+dy,0,1);this.uM.value[p.s].set(dx,dy,0,0);p.ox+=dx;p.oy+=dy}
    this.sim.uniforms.dt.value=dt;this.sim.uniforms.t.value=this.a.texture;this.mesh.material=this.sim;this.rd.setRenderTarget(this.b);this.rd.render(this.sc,this.cam);this.rd.setRenderTarget(null);[this.a,this.b]=[this.b,this.a]}
  draw(){this.show.uniforms.t.value=this.a.texture;this.mesh.material=this.show;this.rd.render(this.sc,this.cam)}
  free(){this.a.dispose();this.b.dispose();this.sim.dispose();this.show.dispose()}}

// 모서리가 둥근 덩어리
function rbox(w,h,d,r,tp=1){const s=new T.Shape(),x=w/2-r,y=h/2-r;s.absarc(x,y,r,0,Math.PI/2);s.absarc(-x,y,r,Math.PI/2,Math.PI);s.absarc(-x,-y,r,Math.PI,Math.PI*1.5);s.absarc(x,-y,r,Math.PI*1.5,Math.PI*2);const b=Math.min(r*.7,d*.3),g=new T.ExtrudeGeometry(s,{depth:d-b*2,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:6,curveSegments:8});g.translate(0,0,b);if(tp!==1){const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1-(1-tp)*p.getZ(i)/d;p.setX(i,p.getX(i)*k);p.setY(i,p.getY(i)*k)}g.computeVertexNormals()}return g}
const jel=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.16,clearcoat:1,clearcoatRoughness:.08,emissive:c,emissiveIntensity:.12,...o});
function label(t,c){const k=document.createElement('canvas');k.width=k.height=128;const x=k.getContext('2d');x.font='84px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(t,64,70);const m=new T.CanvasTexture(k);m.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(.52,.52),new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false}))}
const SC=[262,294,330,349,392,440,494,523,587];
export const KEY=[
 {n:'젤리 네 개',bg:['#ffe3ef','#ffb0cf'],c:2,r:2,base:0xfff3da,k:[['♥',0xff6f9f],['★',0xffc933],['♪',0x49c6ff],['☺',0x9b7bff]]},
 {n:'도레미',bg:['#dff3ff','#9ecbff'],c:3,r:3,note:1,base:0xffffff,k:[['도',0xff5d6c],['레',0xff9a3c],['미',0xffd23e],['파',0x5ed36b],['솔',0x38c9c0],['라',0x4a9dff],['시',0x8b6cff],['도',0xff6fc0],['레',0xff8a7a]]},
 {n:'초코 바둑',bg:['#f6e3d0','#d6a77c'],c:3,r:3,base:0x6b3a22,k:['말','랑','말','랑','조','물','조','물','♥'].map((t,i)=>[t,i%2?0xfff0d2:0x8a4f30])},
 {n:'길쭉이',bg:['#e6ffe9','#9fe6b4'],c:1,r:3,w:2.5,base:0xe9fff0,k:[['탁!',0x3ecf8e],['탁!',0xffa23c],['탁!',0xff6a88]]}];
export class Keys extends T.Group{
  constructor(o){super();this.o=o;const w=o.w||1,px=w+.14,py=1.14,W=px*o.c+.34,H=py*o.r+.34;this.fit=Math.max(W,H)/2.75;const bd=new T.Mesh(rbox(W,H,.5,.3),new T.MeshPhysicalMaterial({color:o.base,roughness:.45,clearcoat:.5}));bd.position.z=-.55;this.add(bd);const g=rbox(w,1,.62,.24,.86);this.ks=o.k.map(([t,c],i)=>{const h=new T.Mesh(rbox(w+.05,1.05,.06,.26),new T.MeshStandardMaterial({color:C(o.base).multiplyScalar(.55),roughness:.8}));h.position.set((i%o.c-(o.c-1)/2)*px,((o.r-1)/2-(i/o.c|0))*py,-.085);this.add(h);const m=new T.Mesh(g,jel(c));m.position.copy(h.position).setZ(0);m.z=0;m.to=0;m.v=0;m.i=i;const l=label(t,C(c).getHSL({}).l>.62?'#7a4a2a':'#ffffff');l.position.z=.625;m.add(l);this.add(m);return m});this.scale.setScalar(1/this.fit);this.rotation.x=-.62;this.on=new Map()}
  hit(rc){const h=rc.intersectObjects(this.ks,false)[0];return h?.object}
  down(id,rc,pan){const m=this.hit(rc);if(!m)return;this.on.set(id,m);m.to=-.36;S.key(pan,this.o.note?SC[m.i]:0);buzz(11);return true}
  move(id,rc,pan){const m=this.hit(rc),o=this.on.get(id);if(!m||m===o)return;if(o){o.to=0;S.keyup(pan)}return this.down(id,rc,pan)}
  rel(id,pan){const o=this.on.get(id);if(o){o.to=0;S.keyup(pan);this.on.delete(id)}}
  tick(dt){for(const m of this.ks){const h=Math.min(.033,dt);m.v+=((m.to-m.z)*900-m.v*30)*h;m.z+=m.v*h;m.position.z=m.z;m.material.emissiveIntensity+=((m.to?.6:.12)-m.material.emissiveIntensity)*Math.min(1,dt*12)}}
  reset(){} free(){this.traverse(x=>{if(x.isMesh){x.geometry.dispose();x.material.map?.dispose();x.material.dispose()}})}}

// ── 뽁뽁이
export const BUB=[
 {n:'투명 뽁뽁',bg:['#e2f5ff','#9ccbe8'],c:[0xcfefff],s:0xa9d8ef},
 {n:'젤리 뽁뽁',bg:['#fff1c9','#ffc0d8'],c:[0xff7fa8,0xffcb3d,0x6fd66f,0x56bdff,0xa88bff],s:0xfff2e2},
 {n:'초코 뽁뽁',bg:['#f4dcc8','#c48e66'],c:[0x6a3a22,0x8a5232],s:0xe9c9a6}];
export class Bub extends T.Group{
  constructor(o,asp){super();this.o=o;const nx=asp>1.2?9:5,ny=asp>1.2?4:6,n=this.n=nx*ny;this.nx=nx;this.ny=ny;const p=.62;this.scale.setScalar(3.1/Math.max(nx*p/Math.min(1.6,Math.max(.8,asp)),ny*p));
    const b=new T.Mesh(rbox(nx*p+.2,ny*p+.2,.1,.16),new T.MeshPhysicalMaterial({color:o.s,roughness:.25,clearcoat:.8}));b.position.z=-.1;this.add(b);const g=new T.SphereGeometry(.27,28,16,0,Math.PI*2,0,Math.PI/2);g.rotateX(Math.PI/2);
    this.d=Array.from({length:n},(_,i)=>{const c=o.c[(i*7+(i/nx|0)*3)%o.c.length],m=new T.Mesh(g,jel(c,{transparent:o.c.length===1,opacity:o.c.length===1?.62:1,roughness:.06,emissiveIntensity:.08}));m.position.set((i%nx-(nx-1)/2)*p,((ny-1)/2-(i/nx|0))*p,0);m.z=.01;m.to=1;m.v=0;m.at=i*.018;this.add(m);return m});this.rotation.x=-.28;this.T=0}
  hit(rc){return rc.intersectObjects(this.d,false)[0]?.object}
  down(id,rc,pan){const m=this.hit(rc);if(!m||m.p||m.at>0)return;m.p=1;m.to=.13;m.v=-9;m.material.color.multiplyScalar(.82);S.bub(pan);buzz(14);if(this.d.every(x=>x.p)){this.done=1.1;this.onDone?.()}return true}
  move(id,rc,pan){return this.down(id,rc,pan)} rel(){}
  tick(dt){if(this.done>0&&(this.done-=dt)<=0)this.reset();const h=Math.min(.033,dt);for(const m of this.d){if(m.at>0){m.at-=dt;if(m.at>0){m.scale.setScalar(.01);continue}}m.v+=((m.to-m.z)*420-m.v*(m.p?34:17))*h;m.z=Math.max(.05,m.z+m.v*h);m.scale.set(m.p?1.06:1,m.p?1.06:1,m.z)}}
  reset(){this.d.forEach((m,i)=>{if(m.p)m.material.color.set(this.o.c[(i*7+(i/this.nx|0)*3)%this.o.c.length]);m.p=0;m.to=1;m.z=.05;m.v=0;m.at=(i%this.nx+(i/this.nx|0))*.03});this.done=0}
  free(){this.traverse(x=>{if(x.isMesh){x.geometry.dispose();x.material.dispose()}})}}
