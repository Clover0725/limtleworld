// 표 목록에서 수상한 묶음을 찾는다. 시각과 고른 내용만 보므로 "수상하다"까지만 말할 수 있다.
export const NEAR=600,FAST=5; // 초: 같은 내용이 이어졌다고 볼 간격, 아주 짧은 간격
const mid=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[a.length>>1]:0};
// 시간순 목록을 간격이 gap초보다 벌어지는 곳에서 끊는다
const chains=(L,gap)=>{const R=[];for(const v of L){const c=R.at(-1);if(c&&v.t-c.at(-1).t<=gap)c.push(v);else R.push([v])}return R};
const gaps=c=>c.slice(1).map((v,i)=>v.t-c[i].t);

// votes: [{id,t(초),c:['k0','d3']}] 시간순. 돌려주는 묶음: {kind,level(3 강함,2 보통,1 약함),ids,code?}
export function analyze(votes){
  const G=[],by=(f)=>{const m=new Map;for(const v of votes)for(const k of f(v)){if(!m.has(k))m.set(k,[]);m.get(k).push(v)}return m};
  const add=(kind,level,c,x={})=>{const ids=c.map(v=>v.id),key=ids.join();if(!G.some(g=>g.key===key))G.push({kind,level,ids,key,from:c[0].t,to:c.at(-1).t,gap:mid(gaps(c)),...x})};
  for(const [,L] of by(v=>[[...v.c].sort().join()]))for(const c of chains(L,NEAR)){
    const p=c[0].c,mixed=new Set(p.map(a=>a[0])).size>1,plain=!mixed&&p.length>=12; // 전부 유지나 전부 강등은 우연히도 흔하다
    if(c.length>=3)add('same',plain?1:mid(gaps(c))<=60?3:2,c);
    else if(c.length===2&&p.length>=8&&mixed)add('same',2,c);
  }
  for(const [code,L] of by(v=>v.c.length<=2?v.c.filter(a=>a[0]==='d'):[]))for(const c of chains(L,NEAR))if(c.length>=3)add('aim',2,c,{code});
  for(const c of chains(votes,FAST))if(c.length>=4)add('fast',1,c);
  return G.sort((a,b)=>b.level-a.level||b.ids.length-a.ids.length||a.from-b.from);
}
export function judge(votes,size,cut,min){
  const T=Array.from({length:size},()=>({k:0,d:0}));for(const v of votes)for(const a of v.c)T[a.slice(1)][a[0]]++;
  return T.map(({k,d})=>{const n=k+d,over=n>0&&d*100>=cut*n;return{n,d,p:n?d/n*100:null,out:!n?'표 없음':over?(n>=min?'1티어로':'보류'):'유지'}});
}
