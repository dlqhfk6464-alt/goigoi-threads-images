// 팔 뻗기 읽기: 0 왼쪽, 1 아래, 2 위, 3 오른쪽. 어깨에서 손까지의 방향으로 보고, 어느 팔로 뻗어도 됨
export const newA=()=>({k:[-1,-1],on:[false,false,false,false],lt:[-9,-9,-9,-9]});
export function arms(c,A,t,touch){const ev=[];
  if(touch){for(const x of c.ev){const k='LDUR'.indexOf(x);if(x.length===1&&k>=0){ev.push(k);A.lt[k]=t}}A.on=[0,1,2,3].map(k=>t-A.lt[k]<.2);return ev}
  const H=c.hand,two=H[0].y<(A.on[2]?-.18:-.3)&&H[1].y<(A.on[2]?-.18:-.3);for(let h=0;h<2;h++){const s=h?1:-1,x=H[h].x*s,y=H[h].y,o=x-.45,q=A.k[h];let k=-1;
    if(two||-y>(q===2?.36:.55)&&-y>Math.max(o,-x-.3)*.95)k=2;
    else if(o>(q===(h?3:0)?.28:.44)&&y<o*.95+.12&&-y<=o*1.06)k=h?3:0;
    else if(-x>(q===(h?0:3)?.5:.72)&&y<.6&&y>-1)k=h?0:3;
    A.k[h]=k}
  // 아래: 앉거나, 두 손을 모아 아래로
  const low=Math.hypot(H[0].x-H[1].x,H[0].y-H[1].y)<(A.on[1]?.9:.62)&&Math.min(H[0].y,H[1].y)>(A.on[1]?.75:.95),dn=!!c.duck||(c.rise||0)<(A.on[1]?-.2:-.32)||low;
  for(const x of c.ev){const k=x==='leg0'?0:x==='leg1'?3:-1;if(k>=0){A.lt[k]=t;A.on[k]=false}}
  const n=[0,1,2,3].map(k=>k===1?dn:A.k[0]===k||A.k[1]===k||t-A.lt[k]<.16);
  for(let k=0;k<4;k++)if(n[k]&&!A.on[k])ev.push(k);A.on=n;return ev}
