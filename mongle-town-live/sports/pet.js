// 몬스터 펫: 문제를 맞혀 모은 별로 밥 주고 꾸밈. 굶거나 아프지 않음. 기록은 이 휴대폰에만
import {T,Lam,put} from './world.js';
import {G} from './park.js';
import {funmon,KIND} from './funmon.js';
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put_=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},PI=Math.PI;
export const pet=k=>({s:0,q:k%2?13:0,f:0,own:[],on:[],...get('gs_pet'+k,{})}),save=(k,p)=>put_('gs_pet'+k,p);
export const addStar=(k,n)=>{const p=pet(k);p.s+=n;save(k,p);return p.s};
export const mons=()=>[...new Set([0,13,...get('gs_mon',[])])].filter(q=>KIND[q]);
// 먹을 것: 낱말, 뜻, 그림, 말하는 문장
export const FOOD=[['apple','사과','🍎','an apple'],['banana','바나나','🍌','a banana'],['milk','우유','🥛','some milk'],['bread','빵','🍞','some bread'],['pizza','피자','🍕','some pizza'],['cookie','쿠키','🍪','a cookie'],['egg','달걀','🥚','an egg'],['water','물','💧','some water'],['cake','케이크','🍰','some cake'],['orange','오렌지','🍊','an orange'],['ice cream','아이스크림','🍦','some ice cream'],['juice','주스','🧃','some juice'],['strawberry','딸기','🍓','a strawberry'],['candy','사탕','🍬','some candy'],['chicken','치킨','🍗','some chicken'],['grapes','포도','🍇','some grapes']];
export const WEAR=[['hat','모자',4],['ribbon','리본',4],['glasses','안경',5],['bow tie','나비넥타이',5],['balloon','풍선',6],['crown','왕관',10],['wings','날개',12]];
export const level=p=>Math.min(10,1+Math.floor(p.f/5));
export function model(p){const g=new T.Group(),m=funmon(g,p.q);m.visible=true;const b=new T.Box3().setFromObject(m),top=b.max.y,j=m.jw.position,has=w=>p.on.includes(w),c=(o,x)=>Lam({color:x,...o});
  if(has('hat')){put(g,'c',0x3a6ae0,[0,top+.02,0],[.62,.07,.62]);put(g,'c',0x3a6ae0,[0,top+.3,0],[.38,.55,.38]);put(g,'c',0xffd23e,[0,top+.12,0],[.395,.12,.395])}
  if(has('crown')){const y=top+(has('hat')?.62:.02);put(g,'c',c({emissive:0x6a4200},0xffc92e),[0,y+.1,0],[.42,.24,.42]);for(let i=0;i<6;i++){const a=i/6*PI*2;put(g,'k',c({emissive:0x6a4200},0xffc92e),[Math.cos(a)*.36,y+.34,Math.sin(a)*.36],[.13,.34,.13]);put(g,'s',[0xff4a6a,0x4ab8ff][i%2],[Math.cos(a)*.42,y+.1,Math.sin(a)*.42],.06)}}
  if(has('ribbon')){for(const s of[-1,1])put(g,'k',0xff5a9a,[.42+s*.2,top-.12,.3],[.17,.34,.1],[0,0,s*1.57]);put(g,'s',0xff8aba,[.42,top-.12,.36],.09)}
  if(has('glasses')){for(const s of[-1,1])put(g,new T.TorusGeometry(.24,.045,8,26),0x20202c,[s*.29,j.y+.43,j.z+.3]);put(g,'b',0x20202c,[0,j.y+.45,j.z+.3],[.14,.05,.05])}
  if(has('bow tie')){for(const s of[-1,1])put(g,'k',0xe8344a,[s*.19,j.y-.42,j.z+.16],[.17,.32,.1],[0,0,s*1.57]);put(g,'s',0xff6a7a,[0,j.y-.42,j.z+.2],.09)}
  if(has('balloon')){put(g,'s',c({roughness:.2},0xff5a5a),[1.25,top+.75,.2],[.42,.5,.42]);put(g,'c',0xffffff,[1.15,top-.35,.3],[.015,1.4,.015],[0,0,-.12])}
  if(has('wings'))for(const s of[-1,1])for(let i=0;i<4;i++)put(g,'s',0xffffff,[s*(.85+i*.24),.35-i*.22,-.5],[.42,.17,.09],[0,0,s*(.75-i*.3)]);
  return g}
export const kind=q=>KIND[q]+' 몬스터';
