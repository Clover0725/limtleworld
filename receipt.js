// 투표 영수증 번호: 익명 번호를 되돌릴 수 없게 줄인 12자리(60비트). 같은 표는 언제 계산해도 같은 번호가 나온다.
const ABC='0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // 헷갈리는 I, L, O, U는 뺐다
export async function receipt(round,uid){
  const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`limtleworld:${round}:${uid}`)));
  return Array.from({length:12},(_,i)=>ABC[h[i]&31]).join('').replace(/(.{4})(?=.)/g,'$1-');
}
