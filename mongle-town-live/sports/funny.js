// 웃긴 포즈 댄스: 막춤을 추다가, 화면에 뜬 포즈를 팔다리 쭉쭉 뻗어 따라 하면 찰칵
import {T,Lam,put,rbox,text3} from './world.js';
import {G} from './park.js';
import {stage} from './dance.js';
const cl=T.MathUtils.clamp,lerp=T.MathUtils.lerp,R=Math.random,PI=Math.PI,D2=PI/180,UP=new T.Vector3(0,1,0),A=new T.Vector3();
// 각도: 0 아래, 90 바깥쪽, 180 위, 180 넘으면 안쪽. [왼팔 위·아래, 오른팔 위·아래, 왼다리 위·아래, 오른다리 위·아래, 몸 기울기]
const P=[
 ['대왕 불가사리',[130,130,130,130,42,42,42,42,0]],
 ['화난 꽃게',[90,178,90,178,62,-12,62,-12,0]],
 ['졸린 학',[118,118,118,118,4,0,78,-40,0]],
 ['고장난 로봇',[90,178,90,2,16,0,16,0,0]],
 ['디스코 왕',[40,-70,140,140,8,0,40,40,-8]],
 ['닭 날갯짓',[70,-60,70,-60,46,-16,46,-16,0]],
 ['추락하는 비행기',[90,90,90,90,4,0,72,72,14]],
 ['머리 위로 하트',[128,218,128,218,6,0,56,-38,0]],
 ['발차기 대왕',[70,150,100,100,4,0,88,88,10]],
 ['흐물흐물 문어',[112,40,112,40,48,-4,48,-4,0]],
 ['엉덩이 씰룩',[48,-72,48,-72,8,0,30,8,-16]],
 ['벽에 붙은 개구리',[88,168,88,168,80,-8,80,-8,0]],
 ['택시 불러요',[20,20,172,172,10,0,60,60,-6]],
 ['만세 부른 문짝',[172,172,172,172,38,38,38,38,0]]];
const vec=(a,s)=>[s*Math.sin(a*D2),-Math.cos(a*D2)];
const seg=(m,a,b)=>{m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);A.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);m.scale.y=A.length();m.quaternion.setFromUnitVectors(UP,A.normalize())};
// 팔다리가 길쭉한 인형 뼈대. b 안에 관절 있는 팔다리를 붙임
export function limbs(b,am,lm,shoe,hands){const L=[];for(let k=0;k<4;k++){const arm=k<2,s=k%2?1:-1,m=arm?am:lm,r=arm?.14:.17,o={s,arm,l:arm?.68:.72,at:arm?[s*.6,1.42,0]:[s*.27,.62,0],u:vec(arm?40:8,s),w:vec(arm?40:8,s)};o.a=put(b,'c',m,[0,0,0],[r,1,r]);o.b=put(b,'c',m,[0,0,0],[r*.92,1,r*.92]);o.j=put(b,'s',m,[0,0,0],r*1.08);o.e=arm?(hands?.[k%2]||put(b,'s',shoe,[0,0,0],.24)):put(b,rbox(.46,.3,.66,.1),shoe,[0,0,0]);L.push(o)}
  const Y={cy:1};return Object.assign(Y,{L,set(v,k,roll){let low=9;L.forEach((o,i)=>{for(const[q,n]of[['u',0],['w',1]]){const g=v[i*2+n];o[q][0]+=(g[0]*(Y.cy<0?Math.min(-.45,Y.cy):Math.max(.45,Y.cy))-o[q][0])*k;o[q][1]+=(g[1]-o[q][1])*k}
      const c=Math.cos(-roll),z=Math.sin(-roll),f=q=>{const n=Math.hypot(...q)||1,x=q[0]/n,y=q[1]/n;return[x*c-y*z,x*z+y*c]},u=f(o.u),w=f(o.w),p=o.at,j=[p[0]+u[0]*o.l,p[1]+u[1]*o.l,o.arm?.16:.1],e=[j[0]+w[0]*o.l,j[1]+w[1]*o.l,o.arm?.26:.06];
      seg(o.a,p,j);seg(o.b,j,e);o.j.position.set(...j);o.e.position.set(e[0],e[1],e[2]+(o.arm?0:.1));if(!o.arm){o.e.rotation.z=Math.atan2(w[0],-w[1])*.8;low=Math.min(low,e[0]*Math.sin(roll)+e[1]*Math.cos(roll))}});return low}})}
export const shape=a=>[0,1,2,3].flatMap(i=>[vec(a[i*2],i%2?1:-1),vec(a[i*2+1],i%2?1:-1)]);
const flip=a=>[a[2],a[3],a[0],a[1],a[6],a[7],a[4],a[5],-a[8]];
// 카메라 관절 → 팔다리 방향. 안 보이는 마디는 null
const J=[[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28]];
export function read(p){if(!p)return null;return J.map(([a,b])=>{const u=p[a],w=p[b];if(!u||!w||u.s<.3||w.s<.35||w.y>1.02)return null;const x=w.x-u.x,y=u.y-w.y,n=Math.hypot(x,y);return n<.004?null:[x/n,y/n]})}
export function match(v,a){let best=0,legs=false;for(const q of[a,flip(a)]){const g=shape(q);let s=0,w=0;v.forEach((d,i)=>{if(!d)return;if(i>3)legs=true;const e=Math.acos(cl(d[0]*g[i][0]+d[1]*g[i][1],-1,1))/D2,k=i>3?1.1:1;s+=k*(1-cl((e-22)/62,0,1));w+=k});if(w>=3)best=Math.max(best,s/w)}return{m:best,legs}}

export const FUNNY=[{id:'funny',coop:1,mood:'none',name:'웃긴 포즈 댄스',desc:'팔다리 쭉쭉, 찰칵',c:'#e0386f',unit:'점',max:150,
 how:['"막춤" 이 나오면 아무렇게나 신나게 흔드세요','화면에 웃긴 포즈가 뜨면 팔다리를 쭉쭉 뻗어 따라 하세요. 좌우가 바뀌어도 괜찮아요','틀려도 점수가 나와요. 찰칵 찍힌 사진은 끝나고 다 같이 봐요'],touch:'막춤 때는 마구 누르고, 포즈가 뜨면 한 번 콕 누르세요',
 make(st,e){const S=stage(st,e),n=e.n,sc=n>2?.8:.98,sp=60/122,HOLD=[4.6,3.8,3.1][e.lv],FREE=2.4,N=8,order=[...P].sort(()=>R()-.5).slice(0,N);
  const hs=S.hs.map((h,i)=>{h.scale.setScalar(sc);h.position.x=n===1?-2.5:(i-(n-1)/2)*(n>2?3.05:5.2);h.arms.forEach(m=>m.visible=false);h.legs?.forEach(m=>m.visible=false);h.k=limbs(h.b,h.arms[0].material,h.legMat||h.arms[0].material,h.shoe||0x20242f,h.hands);h.v=shape([40,40,40,40,8,0,8,0,0]);h.roll=0;h.m=0;h.bm=0;h.tap=0;h.sum=0;return h});
  // 화면 속 시범 인형
  const M=new T.Group(),mb=new T.Group();const MS=n===1?1.85:n===2?1.7:1.42;M.position.set(n===1?3.1:0,n===1?3.0:n===2?3.6:4.75,-6.2);M.scale.setScalar(MS);M.add(mb);st.add(M);const y1=Lam({color:0xffe14a,emissive:0xffb000,emissiveIntensity:.35}),y2=Lam({color:0xff4f8f,emissive:0xff2f7a,emissiveIntensity:.35});
  put(mb,rbox(1.15,1.15,.6,.28),y2,[0,1.1,0]);put(mb,'s',y1,[0,2.12,0],[.62,.58,.5]);const pu=[-1,1].map(s=>{put(mb,'s',0xffffff,[s*.24,2.22,.42],[.21,.24,.12]);return put(mb,'s',0x1a1026,[s*.24,2.22,.54],[.09,.1,.05])});put(mb,'s',0x7a1030,[0,1.86,.45],[.24,.13,.06]);const tg=put(mb,rbox(.2,.36,.08,.08),0xff6a8a,[.06,1.7,.52]);
  const mk=limbs(mb,y1,y1,0x35e0ff);let ph='free',pt=0,k=0,bt=.7,nb=0,pB=0,cnt=0,tot=0,hint=0,fever=0;const rec=[];
  const cd=[3,2,1].map(q=>{const g=text3(q+'',2.2,{fill:['#ffffff','#ffe45a'],side:'#a84a00',edge:'#2b1a3f',rim:1,depth:.3,layers:6});g.position.set(n===1?-2.6:5.2,6.6,-5.4);g.visible=false;st.add(g);return g});
  S.score=0;S.selfie=(c,a)=>{const x=n===1?-1.2:0;c.position.set(x,2.6,n>2?7.6:6.8);c.lookAt(x,2.35,2)};S.hide=()=>true;S.bars.name='막춤';
  S.tick=(dt,t,cs)=>{const live=cs[0].live;if(live){pt+=dt;while(bt<t+.12){e.mus(32+nb%32,bt-t,sp/4);nb++;bt+=sp/4}}pB+=dt/sp;S.fl=Math.max(0,S.fl-dt*2);fever=Math.max(0,fever-dt*.8);
    const cur=order[Math.min(k,N-1)],w=Math.sin(pB*PI),z=Math.cos(pB*PI);
    cs.forEach((c,i)=>{const h=hs[i],r=c.pts3?read(c.pts3):null,wig=shape([100+w*50,100+z*70,100-w*50,100-z*70,14+w*14,-w*14,14-w*14,w*14,0]);
      if(live&&e.touch&&c.ev.length)h.tap=ph==='pose'?9:.5;h.tap=Math.max(0,h.tap-dt);
      if(e.touch)h.v=ph==='pose'&&h.tap>0?shape(cur[1]):ph==='pose'?h.v:wig;else h.v=r?r.map((d,q)=>d||(q>3?wig[q]:h.v[q])):wig;
      const rl=e.touch?(ph==='pose'&&h.tap?-cur[1][8]*D2:w*.1):c.roll||0;h.roll+=(cl(rl,-.5,.5)-h.roll)*.3;h.turn(e.touch?0:c.yaw||0);h.b.rotation.x=0;h.b.rotation.z=h.k.cy<0?-h.roll:h.roll;h.k.cy=h.cy;h.b.position.y=0;const low=h.k.set(h.v,.45,h.b.rotation.z);h.b.position.y=.2-low+(ph==='free'?Math.abs(w)*.12:0);
      if(live&&ph==='free'){const g=Math.min(5,e.touch?(h.tap>0?3:0):c.move||0);S.score+=g*dt*4/n;fever=Math.min(1,fever+g*dt*.35/n)}
      if(live&&ph==='pose'&&pt>.5){const q=e.touch?{m:h.tap?1:0,legs:true}:r?match(r,cur[1]):{m:0,legs:false};h.m=h.m*.7+q.m*.3;h.bm=Math.max(h.bm,h.m);if(!e.touch&&r&&!q.legs&&t>hint){hint=t+9;e.say('한 걸음 뒤로, 다리도 보여줘요')}}
      h.D.jt-=dt;h.j.forEach(g=>{if(h.D.jt<=0)g.visible=false;if(g.visible)g.position.set(h.position.x,4.3*sc+(.9-h.D.jt)*.4,2.5)})});
    // 시범 인형: 막춤 때는 같이 흔들고, 포즈 때는 굳음
    const mv=ph==='pose'?shape(cur[1]):shape([120+w*50,60+z*90,120-w*50,60-z*90,20+w*20,-10,20-w*20,-10,0]);const mr=ph==='pose'?-cur[1][8]*D2:w*.12,lo=mk.set(mv,ph==='pose'?.35:.25,mr);mb.rotation.z=mr;mb.position.y=-.55-lo-.72;const pop=ph==='pose'?1+Math.max(0,.35-pt)*.7:.86;M.scale.setScalar(lerp(M.scale.x,MS*pop,.3));pu.forEach((m,i)=>m.position.set((i?1:-1)*.24+Math.sin(t*6+i*2)*.08,2.22+Math.cos(t*6+i*2)*.08,.54));tg.scale.y=1+Math.sin(t*9)*.25;
    if(live){if(ph==='free'){if(pt>FREE){ph='pose';pt=0;cnt=4;hs.forEach(h=>{h.m=h.bm=0;h.tap=0});S.bars.name=cur[0];e.say(cur[0]);e.snd('woo')}}
      else if(ph==='pose'){const l=HOLD-pt,c=Math.ceil(l/.62);if(c<=3&&c!==cnt&&c>0){cnt=c;e.snd('beep')}cd.forEach((g,i)=>g.visible=c===3-i);
        if(l<=0){cd.forEach(g=>g.visible=false);let a=0;hs.forEach(h=>{a+=h.bm;h.sum+=h.bm;S.judge(h,h.bm>.72?0:1);h.D.jt=1.1;S.score+=Math.round((40+60*h.bm)/n)});a/=n;rec.push([cur[0],a]);S.fl=1;e.say(['찰칵','푸하하','대박','미쳤다'][k%4]);e.snd('shot');if([1,3,5,N-1].includes(k))S.snap=cur[0];k++;ph='free';pt=0;S.bars.name='막춤';if(k>=N){ph='end';S.bars.name='끝'}}}
      else if(pt>1.3)S.done=true}
    S.lights(dt,t,sp,ph==='free'?fever:0);S.bars.song=k/N};
  S.dbg=()=>({ph,k,hs,cur:order[Math.min(k,N-1)],rec,pt});
  S.by=()=>hs.map(h=>Math.round((h.sum||0)*100));S.end=()=>{const r=[...rec].sort((a,b)=>b[1]-a[1]);return{title:'웃음 폭탄 무대',rows:r.length>1?[['제일 똑같았던 포즈',r[0][0]],['제일 엉망이라 웃긴 포즈',r.at(-1)[0]]]:[]}};
  return S}}];
