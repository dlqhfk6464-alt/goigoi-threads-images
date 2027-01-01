// 얼음 판정: 카메라 떨림에는 속지 않고, 걷기·팔 흔들기·몸 흔들기처럼 눈에 보이는 움직임은 잡음
// LIM 멈춘 자리에서 얼마나 옮겨졌는지, SW 0.6초 동안 얼마나 크게 오갔는지 (어깨너비의 배수). 몸통, 양손, 양무릎, 머리
const LIM=[.45,1.05,1.05,.65,.65,.55],SW=[.17,.47,.47,.31,.31,.23];
export function still(){let r=[],T=0;return{begin(){r=[];T=0},moved(dt,cs,touch){T+=dt;const out=[];cs.forEach((c,i)=>{if(touch){if(T>.3&&c.ev.length)out.push(i);return}
  const p=c.pts3;if(!p||!c.U)return;const s=r[i]??={n:0,ref:[],f:[],w:[],bad:0},V=[{x:(p[11].x+p[12].x)/2,y:(p[11].y+p[12].y)/2,s:1},p[15],p[16],p[25],p[26],p[0]];let far=false,swap=false;
  V.forEach((q,k)=>{if(!q||q.s<.55||q.y>1){s.w[k]=[];s.ref[k]=null;s.f[k]=null;return}const f=s.f[k]??={x:q.x,y:q.y},a=Math.min(1,dt*11);f.x+=(q.x-f.x)*a;f.y+=(q.y-f.y)*a;
    const w=s.w[k]??=[];w.push([T,f.x,f.y]);while(w.length&&T-w[0][0]>.6)w.shift();if(s.n<.3||!s.ref[k]){s.ref[k]={x:f.x,y:f.y};return}
    const z=s.ref[k];z.x+=(f.x-z.x)*dt*.15;z.y+=(f.y-z.y)*dt*.15;const d=Math.hypot(f.x-z.x,f.y-z.y)/c.U;if(d>LIM[k])far=true;if(k===0&&d>2)swap=true;
    let a0=9,a1=-9,b0=9,b1=-9;for(const o of w){a0=Math.min(a0,o[1]);a1=Math.max(a1,o[1]);b0=Math.min(b0,o[2]);b1=Math.max(b1,o[2])}if(Math.hypot(a1-a0,b1-b0)/c.U>SW[k])far=true});
  s.n+=dt;if(swap){delete r[i];return}s.bad=far?s.bad+dt:Math.max(0,s.bad-dt*2);if(s.bad>.24)out.push(i)});return out}}}
