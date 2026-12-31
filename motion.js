// 완료 화면의 신황제와 마히스. 그림 한 장을 촘촘한 그물로 나눠 고무처럼 휘어서 움직인다(WebGL).
// 화면에만 그리고 Firebase에는 아무것도 쓰지 않는다.
const W=777,H=888,NX=30,NY=40;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const out=x=>1-(1-cl(x))**3,inn=x=>cl(x)**3,sin=Math.sin,cos=Math.cos,PI=Math.PI;
const spring=(t,f=13,d=5.5)=>t<=0?1:Math.exp(-d*t)*cos(f*t); // 1에서 0으로 출렁이며 멈춤

export async function actor(el,still){
  const cv=el.querySelector('canvas'),gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:true});
  if(!gl||still)return null;
  const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec2 u;attribute vec2 k;varying vec2 v;varying vec2 q;void main(){v=u;q=k;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D t;uniform float cut;varying vec2 v;varying vec2 q;void main(){vec4 c=texture2D(t,v);vec3 g=c.rgb*q.y;if(cut!=0.){float e=.47+.018*sin(v.y*31.)+.013*sin(v.y*73.+1.)+.007*sin(v.y*171.),d=(v.x-e)*cut;if(d<0.)discard;g=mix(vec3(.75,.05,.04)*c.a,g,smoothstep(0.,.022,d));}gl_FragColor=vec4(g,c.a)*q.x;}'));
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
  gl.useProgram(pr);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const uc=gl.getUniformLocation(pr,'cut'),buf=gl.createBuffer(),D=new Float32Array(NX*NY*36);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,D.byteLength,gl.DYNAMIC_DRAW);
  ['p','u','k'].forEach((n,i)=>{const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,24,i*8)});
  const load=async f=>{const im=new Image;im.src=f+new URL(import.meta.url).search;await im.decode();return upload(im)},upload=im=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x};
  const [king,clock,mahis,hall]=await Promise.all(['king.webp','clock.webp','mahis.webp','throne.webp'].map(load));
  // 만화 효과 그림(연기, 별, 땀)은 여기서 직접 그린다
  const doodle=f=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.lineJoin='round';f(g);return upload(c)};
  const puffT=doodle(g=>{const B=[[42,72,26],[70,48,30],[92,76,24],[66,84,28]];for(const [c,p] of [['#0a0809',6],['#fff',0]]){g.fillStyle=c;for(const [x,y,r] of B){g.beginPath();g.arc(x,y,r+p,0,7);g.fill()}}});
  const starT=doodle(g=>{g.beginPath();for(let i=0;i<16;i++){const r=i%2?24:i%4?48:58,a=i/8*PI;g.lineTo(64+cos(a)*r,64+sin(a)*r)}g.closePath();g.lineWidth=9;g.strokeStyle='#0a0809';g.stroke();g.fillStyle='#F4B80F';g.fill()});
  const sweatT=doodle(g=>{g.beginPath();g.moveTo(64,10);g.bezierCurveTo(74,48,98,62,98,86);g.arc(64,86,34,0,PI);g.bezierCurveTo(30,62,54,48,64,10);g.lineWidth=9;g.strokeStyle='#0a0809';g.stroke();g.fillStyle='#8fd8ff';g.fill()});
  const eyeT=doodle(g=>{g.beginPath();g.arc(64,64,56,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=3;g.strokeStyle='#D9261C';for(let i=0;i<9;i++){const a=i*.7+.2;g.beginPath();g.moveTo(64+cos(a)*55,64+sin(a)*55);g.lineTo(64+cos(a+.12)*44,64+sin(a+.12)*44);g.lineTo(64+cos(a-.05)*34,64+sin(a-.05)*34);g.stroke()}g.beginPath();g.arc(64,64,56,0,7);g.lineWidth=8;g.strokeStyle='#0a0809';g.stroke()});
  const dotT=doodle(g=>{g.beginPath();g.arc(64,64,60,0,7);g.fillStyle='#0a0809';g.fill();g.beginPath();g.arc(44,42,15,0,7);g.fillStyle='#fff';g.fill()});
  const tubeT=doodle(g=>{const c=g.createLinearGradient(0,0,128,0);c.addColorStop(0,'#c9a9a4');c.addColorStop(.5,'#fff');c.addColorStop(1,'#c9a9a4');g.fillStyle=c;g.fillRect(6,0,116,128);g.fillStyle='#0a0809';g.fillRect(4,0,15,128);g.fillRect(109,0,15,128)});
  // 도망치는 둘은 왕좌 그림 밖, 화면 전체를 가로지른다
  const over=document.createElement('div');over.setAttribute('aria-hidden','true');over.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:5;display:none';
  over.innerHTML='<i></i>'.repeat(8)+'<u></u><u></u><b class="fx">파우웅!!</b>';document.body.append(over);
  const dust=[...over.querySelectorAll('i')],[girl,beast]=over.querySelectorAll('u'),cry=over.querySelector('b');
  for(const d of dust)d.style.cssText='position:absolute;left:0;top:0;background:#fff;border:3px solid #0a0809;border-radius:50%';
  const RUNIMG='run.webp'+new URL(import.meta.url).search;await(async()=>{const i=new Image;i.src=RUNIMG;await i.decode()})();
  for(const e of [girl,beast])e.style.cssText=`position:absolute;left:0;top:0;background:url(${RUNIMG}) 0 0/400% 100%`;
  const $=c=>el.querySelector(c),bang=$('.f1'),tick=$('.f2'),line=$('.say'),rift=$('.rift'),dark=$('.dark'),lines=$('.lines path');
  let view={x:0,y:0,s:1,w:1,h:1},raf=0,t0=0,mode='',done,kind=0,warp=null; // warp: 카메라나 몸 전체를 한꺼번에 찌그러뜨리는 함수

  const clampA=r=>Math.max(-.35,Math.min(.35,r));
  const noise=(i,j,k)=>{const x=sin(i*127.1+j*311.7+k*74.7)*43758.5453;return x-Math.floor(x)};
  function fit(){
    const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,2);view={x:0,y:0,s:w/W,w,h};cv.width=w*d;cv.height=h*d;gl.viewport(0,0,cv.width,cv.height);
  }
  // 그물 한 장 그리기. at(u,v)가 [x,y,투명도,밝기,그림 속 가로,그림 속 세로]를 준다
  function draw(t,at,cut=0,nx=NX,ny=NY){
    gl.uniform1f(uc,cut);
    const G=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const g=at(i/nx,j/ny);G.push(warp?warp(g):g)}
    let n=0;const put=(g,i,j)=>{D[n++]=(view.x+g[0]*view.s)/view.w*2-1;D[n++]=1-(view.y+g[1]*view.s)/view.h*2;D[n++]=g[4]??i/nx;D[n++]=g[5]??j/ny;D[n++]=g[2]??1;D[n++]=g[3]??1};
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const q=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]],g=q.map(([a,b])=>G[b*(nx+1)+a]);
      for(const k of [0,1,2,1,3,2])put(g[k],q[k][0],q[k][1]);
    }
    gl.bindTexture(gl.TEXTURE_2D,t);gl.bufferSubData(gl.ARRAY_BUFFER,0,D);gl.drawArrays(gl.TRIANGLES,0,nx*ny*6);
  }
  const sprite=(t,x,y,s,r=0,o=1)=>{if(o>0&&s>0)draw(t,(u,v)=>{const a=(u-.5)*s,b=(v-.5)*s;return[x+a*cos(r)-b*sin(r),y+a*sin(r)+b*cos(r),o]},0,1,1)};
  // 사방으로 튀는 연기나 별
  const burst=(t,x,y,a,n,far,size,flat=1,dur=.55)=>{if(a<0||a>dur)return;const k=a/dur;for(let i=0;i<n;i++){const g=(i+noise(i,n,3)*.7)/n*2*PI,d=far*(.6+.5*noise(i,n,5))*out(k);sprite(t,x+cos(g)*d,y+sin(g)*d*flat+(t===starT?260*k*k:-50*k),size*(.6+.6*noise(i,n,8))*(t===starT?1.1-k*.7:.5+k*.8),g+k*3,1-ss(.55,1,k))}};

  // 달리기: 한 걸음마다 튀고, 어깨가 번갈아 나오고, 카메라가 얼굴로 밀고 들어간다
  const CUT=1,STRIDE=.4;
  const cam=(p,F,Z,sh=0)=>[W*.5+(p[0]-F[0])*Z+sh*sin(F[2]*51),H*.47+(p[1]-F[1])*Z+sh*cos(F[2]*43),...p.slice(2)];
  const dash=t=>(u,v)=>{
    const h=1-v,f=t/STRIDE*2*PI,b=Math.abs(sin(f)),side=(u-.47)*2,edge=ss(.45,1,Math.abs(side))*ss(1,.4,h);
    let x=(u-.47)*W,y=v*H;
    const lf=Math.exp(-(((u-.27)/.13)**2)-(((v-.45)/.2)**2)),rf=Math.exp(-(((u-.86)/.2)**2)-(((v-.66)/.24)**2)),s=sin(f);
    x*=1+.12*s*side*ss(.3,.7,h);                       // 어깨 비틀기
    x+=lf*(50*s+20)+rf*(-60*s)+edge*side*45*(1+sin(v*9-t*21));
    y+=-lf*110*s+rf*130*s+edge*34*sin(u*9+v*6-t*19)-38*b+30*s*side*ss(.25,.8,h);
    const r=.085*sin(f+.5),dy=y-H;[x,y]=[x*cos(r)-dy*sin(r),H+x*sin(r)+dy*cos(r)];
    return[W*.47+x,y,1,1];
  };
  const dashKing=t=>{
    const k=t/CUT,p=ss(.15,.95,k),Z=mix(1.22,3,p*p),g=dash(t),n=g(352.5/W,282/H),F=[mix(W*.47,n[0],ss(.1,.6,k)),mix(H*.5,n[1],ss(.1,.75,k)),t];
    return[(u,v)=>cam(g(u,v),F,Z,5),Z];
  };
  // 배경이 앞으로 쏟아지는 느낌: 왕좌 그림을 키우며 겹쳐 그린다
  const rush=t=>{for(let i=0;i<5;i++){const z=1+((t*1.9+i/5)%1)*1.5,a=i?.34:1;draw(hall,(u,v)=>[W*.5+(u-.5)*W*(i?z:1.35),H*.4+(v-.4)*H*(i?z:1.35),a,.82])}};
  let beat=-1;
  const speed=(t,on,col)=>{ // 집중선: 두 박자마다 새로 그린다
    lines.parentNode.style.opacity=on;const b=Math.floor(t*15);if(!on||b===beat)return;beat=b;lines.setAttribute('fill',col);
    lines.setAttribute('d',[...Array(46)].map((_,i)=>{const a=(i+noise(i,b,2))/46*2*PI,w=.006+.022*noise(i,b,5),r=39+17*noise(b,i,7),q=(g,k)=>`${(50+cos(g)*k).toFixed(1)} ${(50+sin(g)*k).toFixed(1)}`;return`M${q(a,r)}L${q(a-w,90)}L${q(a+w,90)}Z`}).join(''));
  };

  // 앉은 자세를 기준으로 몸을 고무처럼 바꾼다
  // S 일어서기, B 숙이기, C 구겨짐, P 옷자락 뜨기, hgt 키, fat 풍선, tap 아랫도리 오므리기, 그리고 통째로 옮기고 돌리기
  const SEAT=650,PX=W*.47,PY=560;
  const boing=(a,f=15,d=4.6)=>a<0?0:-Math.exp(-d*a)*cos(f*a);              // -1에서 튀어 올랐다가 0으로
  const bow=a=>ss(-.28,-.05,a)*(1-ss(.05,.4,a)),crush=a=>a<0?0:Math.exp(-7*a)*ss(0,.04,a);
  const puff=a=>ss(-.26,.03,a)*(1-ss(.1,.42,a))-.25*sin(Math.max(0,a-.42)*12)*Math.exp(-5*Math.max(0,a-.42));
  const pose=({S=0,B=0,C=0,P=0,hgt=1,fat=0,tap=0,x:ox=0,y:oy=0,sx=1,sy=1,rot=0,t=0,wag=0,lean=0})=>(u,v)=>{
    const h=1-v,y0=v*H,side=Math.abs(u-.47)*2,cape=ss(.35,.95,side)*ss(.95,.5,h),up=cl((SEAT-y0)/470),leg=cl((y0-SEAT)/(H-SEAT)),wide=1+(1/Math.sqrt(hgt)-1)*.85;
    let x=(u-.47)*W,y=y0<SEAT?SEAT-(SEAT-y0)*(1-.26*B)*hgt:y0;
    y-=S*92*(1-leg);x*=mix(1,wide,ss(1,.75,side*leg))*(1+.2*B*up)*(1+.2*C*leg*ss(1,.7,side));
    y+=C*18*sin(u*34+v*9)*ss(.55,.75,v)*(1-leg);
    y-=cape*170*P*(1-leg);x+=cape*Math.sign(u-.47)*60*Math.max(0,P)+cape*7*sin(h*9+u*5-t*7);
    if(fat){const b=fat*1.05*Math.exp(-(((y0-540)/190)**2));x+=x*b*ss(1.1,.4,side);y+=(y-540)*b*.3}
    if(tap){const R=270;x=mix(x,R*Math.tanh(x/R)*(1-.86*ss(0,1,leg)),tap);x+=tap*leg*26*sin(leg*7-t*55)}
    x+=wag*sin(t*9)*24*up+lean*46*up*up;
    const o=1-tap*ss(.8,1,side),a=x*sx,b=(y-PY)*sy;
    return[PX+ox+a*cos(rot)-b*sin(rot),PY+oy+a*sin(rot)+b*cos(rot),o,1];
  };
  const HX=352.5/W,HY=282/H,CW=350,CH=279,CX=167.6,CY=196.8;
  const neck=f=>{const a=f(HX,HY),b=f(HX,HY+.05);return{x:a[0],y:a[1],r:Math.atan2(b[0]-a[0],b[1]-a[1])*-1}};
  const clockAt=(n,t,dy,rot,sx,sy,k=1)=>(u,v)=>{
    let x=u*CW-CX,y=v*CH-CY;const d=Math.hypot(x,y),f=ss(60,150,d);x+=f*9*sin(d*.07-t*9+y*.03);y+=f*6*sin(d*.06-t*8+x*.04);
    x*=sx*k;y*=sy*k;const r=n.r+rot;return[n.x+x*cos(r)-y*sin(r),n.y+dy+x*sin(r)+y*cos(r)];
  };
  const LAND=[1.95,1.55],TICK=[.12,.42],GO=.75,POP=1.12;
  const crossing=()=>GO+1.9+innerWidth/2400;           // 다 지나가는 때
  function chase(t){ // 파우웅이 울면서 도망치고 괴물이 물어뜯으며 쫓아간다. 두 자세를 0.1초마다 바꾼다
    const end=crossing();if(t<GO||t>end){over.style.display='none';return null}
    const r=el.getBoundingClientRect(),z=Math.min(230,Math.max(120,r.height*.37)),wide=z*2.25,at=s=>mix(innerWidth+10,-wide-10,(s-GO)/(end-GO)),x=at(t);
    const base=Math.max(z*1.25,Math.min(innerHeight-4,r.bottom-r.height*.02)),f=Math.floor(t*10)%2,hop=Math.abs(sin(t*10*PI/2)),gap=z*(.12+.13*sin(t*6.3));over.style.display='block';
    for(const e of [girl,beast])e.style.width=e.style.height=z+'px';
    girl.style.transform=`translate(${x}px,${base-z-hop*z*.1}px) rotate(${f?-7:5}deg)`;girl.style.backgroundPositionX=f*100/3+'%';
    beast.style.transform=`translate(${x+z*.93+gap}px,${base-z*1.04+hop*z*.05}px) rotate(${f?4:-6}deg) scale(${f?1.16:1.24})`;beast.style.backgroundPositionX=(f+2)*100/3+'%';
    cry.style.cssText=`left:0;top:0;opacity:1;font-size:${z*.27}px;transform:translate(${x+z*.12}px,${base-z*1.2-hop*z*.1}px) rotate(${f?-9:-3}deg)`;
    dust.forEach((d,i)=>{const age=((t+i*.08)%.64),b=t-age,k=age/.64,s=z*(.1+.22*k)*(.7+.6*noise(i,2,3));d.style.opacity=b<GO?0:1-k*k;d.style.width=d.style.height=s+'px';d.style.transform=`translate(${at(b)+z*(.6+noise(i,1,4)*1.1)}px,${base-s-z*.18*k}px)`});
    return{x:(x+z*.5-r.left)/r.width*W,y:(base-z*.5-r.top)/r.height*H,near:Math.exp(-(((x+wide/2-r.left-r.width/2)/r.width)**2))};
  }
  // 눈알이 시계판을 뚫고 튀어나온다. e는 튀어나온 정도, g는 바라보는 방향
  function eyes(n,e,g,rim=1){
    if(e<=.01)return;const c=cos(n.r),s=sin(n.r);
    for(const k of [-1,1]){
      const sx=n.x+c*k*27+s*6,sy=n.y+s*k*27-c*6,a=g-k*.17*(1+.2*sin(e*20)),L=e*(k>0?165:145),z=(46+68*Math.min(1.25,e))*rim,x=sx+cos(a)*L,y=sy+sin(a)*L,w0=13,w1=z*.3;
      draw(tubeT,(u,v)=>{const w=mix(w0,w1,v)*(u-.5)*2,q=v*L;return[sx+cos(a)*q-sin(a)*w,sy+sin(a)*q+cos(a)*w]},0,1,6);
      sprite(eyeT,x,y,z*1.12,a);sprite(dotT,x+cos(a)*z*.27,y+sin(a)*z*.27,z*.36);
    }
  }
  const room=a=>{const w=boing(a,19,5);draw(hall,(u,v)=>[W*(.5+(u-.5)*(1.02-.05*w*(1-v))),H*(1.02-(1-v)*(1.04+.09*w))],0,8,8)}; // 왕좌도 같이 출렁
  // 하늘에서 떨어져 납작해졌다가 뽀용 튀어 오르고, 엉덩이로 한 번 더 뛴다
  const land=(a,t)=>{
    if(a<0){const k=cl(1+a/.13);return{t,y:-1350*(1-k*k),sy:1.35,sx:.8,tap:1-ss(.9,1,k),P:1}}
    const hop=sin(cl((a-.24)/.34)*PI),b=boing(a),c=boing(a-.58,17,7);
    return{t,hgt:Math.max(.36,1+.62*b+(a>.58?.24*c:0)),C:crush(a)*1.5+crush(a-.58),S:1.25*hop,P:puff(a)+.5*hop,wag:.9*Math.exp(-3*a)*ss(.1,.3,a)};
  };
  const head=(n,t,dy=0,rot=0,sq=0,k=1)=>draw(clock,clockAt(n,t,dy,rot,1-sq,1+sq,k));
  const plop=(a,at)=>a<at?0:-70*Math.abs(sin((a-at)*11))*Math.exp(-5.5*(a-at));              // 머리가 목 위에서 통통
  function drawKing(t){
    const L=LAND[kind],a=t-L;
    if(kind===0&&t<CUT+.55){ // 달려오다가 화면에 철퍽 부딪혀 주르륵 미끄러진다
      const s=t-CUT;rush(Math.min(t,CUT));
      if(s<0)for(const [d,o] of [[.045,.22],[.022,.35]]){const [f]=dashKing(Math.max(0,t-d));draw(king,(u,v)=>{const g=f(u,v);g[2]=o;return g})}
      else{const q=boing(s,24,7),slip=inn((s-.2)/.35);warp=g=>[W*.5+(g[0]-W*.5)*(1.22-.3*q),H*.47+(g[1]-H*.47)*(.82+.24*q)+slip*H*1.5,...g.slice(2)]}
      const [f,Z]=dashKing(Math.min(t,CUT-.02));draw(king,f);const n=neck(f);n.r=clampA(n.r);head(n,Math.min(t,CUT)*1.6,0,s<0?.1*sin(t*30):.25*boing(s,18,6),0,Z);
      warp=null;burst(starT,W*.5,H*.45,s,9,430,120);return;
    }
    if(kind===2){ // 앉아서 째깍거리다가, 지나가는 둘을 보고 눈이 튀어나온다
      const p=chase(t),end=crossing(),b=t-POP,back=t-end-.12,far=p||{x:t<GO?W:-W*.3,y:H*.8,near:0},side=cl((far.x-PX)/(W*.6),-1,1)*ss(GO-.2,GO+.1,t)*(1-ss(.35,.8,back));
      const jolt=b>0&&back<0?boing(b,17,5):0,shut=back>0?boing(back,20,6):0;
      room(9);const f=pose({t,lean:side,hgt:b>0?(back<0?1.09-.3*jolt*-1*ss(0,.05,b):1+.12*shut):1,P:b>0&&back<0?.45*Math.exp(-2*b)+.18:0,C:back>0?.7*crush(back):0,x:p?3*p.near*sin(t*70):0});draw(king,f);
      const n=neck(f);let rot=side*.3;for(const T of [...TICK,end+.95]){const z=t-T;if(z>0)rot+=.32*Math.exp(-7*z)*cos(z*24)}
      n.r=clampA(n.r);head(n,t,b>0&&back<0?-46*Math.exp(-3*b)*Math.abs(cos(b*9)):0,rot,back>0?-.22*shut*-1:.12*jolt);
      const e=b<0?0:back<0?ss(0,.05,b)*(1+.55*boing(b-.03,21,4.2)*-1*Math.exp(-b)):Math.max(0,1-inn(back/.09))+(back>.09?0:0);
      eyes({x:n.x,y:n.y+(b>0&&back<0?-46*Math.exp(-3*b)*Math.abs(cos(b*9)):0),r:rot},Math.max(0,e),Math.atan2(far.y-n.y,far.x-n.x));
      if(b>0)burst(starT,n.x,n.y,b,8,300,90,.8,.45);if(back>.35)for(const x of [96]){const z=back-.35;if(z<.8)sprite(sweatT,n.x+x,n.y-40+110*z*z,56,.3,1-ss(.55,.8,z))}
      return;
    }
    room(a);
    const seat=pose({t});let n;
    if(a>=-.13){
      const f=pose(land(a,t));draw(king,f);n=neck(f);
      if(kind===0){const F=.5;if(a>F-.16){const k=cl((a-F+.16)/.16);head(n,t,a<F?-900*(1-k*k):plop(a,F),a<F?-3*(1-k):.3*boing(a-F,14,4),a<F?-.12:-.32*boing(a-F,20,7)*-1)}} // 머리는 한 박자 늦게 온다
      else if(kind===1){const k=inn((a-.02)/.26);head({x:mix(PX,n.x,k),y:mix(300,n.y,k),r:n.r*k},t,plop(a,.28),.5*(1-k)*sin(t*40)+.25*boing(a-.28,14,4)*(a>.28?1:0),-.3*Math.exp(-7*Math.max(0,a-.28))*(a>.28?1:0))}
    }else if(kind===1){ // 움츠렸다가 몸만 슝 날아가고 머리는 공중에 남는다
      const c=ss(0,.17,t),k=cl((t-.3)/.17),low=pose({t,hgt:1-.5*c+.02*sin(t*90)*c,C:c*.6,P:-.15*c}),m=t-.42;
      if(k<1){const f=k<=0?low:pose({t,y:-1450*k*k,sy:1+.9*k,sx:1-.3*k,tap:ss(0,.35,k),hgt:.5+.5*ss(0,.3,k)});draw(king,f)}
      const p=neck(low),q=out((t-.3)/.2),look=ss(.5,.56,t)*-1+ss(.72,.78,t)*2-ss(.98,1.03,t);
      n={x:mix(p.x,PX,q)+look*26,y:mix(p.y,300+8*sin(t*9),q),r:p.r*(1-q)+look*.42};
      head(n,t,0,t>1.05?.09*sin(t*75):0,.16*boing(m,16,6)*(m>0?1:0));
      for(const [s,x] of [[.8,-78],[1.02,88]]){const z=t-s;if(z>0)sprite(sweatT,n.x+x+Math.sign(x)*50*z,n.y-60-90*z+420*z*z,54,x<0?-.4:.4,ss(0,.06,z))}
      burst(puffT,PX,SEAT+90,t-.31,9,330,170,.4,.6);
    }
    burst(puffT,PX,SEAT+120,a,10,420,190,.35);burst(starT,PX,SEAT-40,a,8,430,110,.8);
  }

  // 안에서 밀려 부풀다가 가운데가 찢어지고, 어두워진다
  const RIP=1.2,RUN=RIP+.55,SNAP=RUN+2.2,POKE=[[.12,.34,.5],[.42,.64,.58],[.68,.44,.7]]; // 콩, 콩, 콩 하고 안에서 두드린다
  const night=t=>ss(RIP,RIP+.55,t)*(t<SNAP?1:0);
  function drawRip(t){
    const a=t-RIP,push=ss(.86,RIP,t)*(1.5+.3*sin(t*48)),base=pose({t,fat:.7*push,P:.3*push}),knock=POKE.map(([T,x,y])=>[x*W,y*H,t<T?0:Math.exp(-7*(t-T))*sin(Math.min(1,(t-T)/.05)*PI/2)]),open=out(a/.35),peel=inn((a-.2)/.75),lit=1-ss(.1,.75,a);
    if(a>1.05)return;
    const half=k=>(u,v)=>{
      let [x,y]=base(u,v);const dx=x-W*.47,dy=y-H*.47,b=push*.34*Math.exp(-(dx*dx+dy*dy)/26000);x+=dx*b+push*2.5*sin(t*83+v*5);y+=dy*b;
      for(const [kx,ky,k1] of knock){const ax=x-kx,ay=y-ky,g=k1*2.3*Math.exp(-(ax*ax+ay*ay)/12000);x+=ax*g;y+=ay*g-14*k1}
      const lens=Math.exp(-(((v-.47)/.23)**2)),far=Math.abs(u-.47)*2;
      x+=k*(open*lens*95*(1-.45*far)+peel*W*(.62+.3*sin(v*3+.4)))+k*open*(1-peel)*7*sin(v*17-t*20)*(1-far);y+=peel*170*far+peel*50*v;
      return[x,y,1-ss(.85,1.05,a),lit];
    };
    if(a<=0)draw(king,half(0));else{const f=half(0),k=.9*(1-ss(.45,.85,a));if(k>0)draw(king,(u,v)=>{const g=f(u,v);return[g[0],g[1],k/.9,0]});draw(king,half(-1),-1);draw(king,half(1),1)}
    const f=Math.max(0,a-.08),n=neck(half(0));draw(clock,(u,v)=>{const g=clockAt(n,t,a>0?-1500*f+4200*f*f:-55*knock.reduce((s,q)=>s+q[2],0),push*.12*sin(t*60)+f*22+knock.reduce((s,q)=>s+q[2]*(q[0]<PX?-.5:.5),0),1,1)(u,v);return[g[0]+f*260,g[1],1,Math.max(.12,lit)]});
  }

  // 마히스: 찢어진 틈에서 전력질주로 튀어나와 얼굴까지 들어온 다음, 컷이 바뀌면 왕좌 앞에서 하늘로 뛰었다가 엉덩이로 떨어진다.
  // 그림의 팔, 다리, 코트, 뒤쪽 촉수를 따로 휘어 새 자세를 만든다
  const MW=407,MH=800,HIP=395,KNEE=585,DOWN=SNAP+1.12,FACE=DOWN+.8;
  const tail=(x,y)=>ss(185,400,x+Math.max(0,150-y)*.55)*ss(400,330,y);
  const runner=t=>(u,v)=>{
    const x0=u*MW,y0=v*MH,f=t/STRIDE*2*PI,s=sin(f),b=Math.abs(cos(f)),far=tail(x0,y0),up=ss(470,150,y0);let x=x0-160,y=y0,lit=1;
    // 다리: 한쪽은 뒤로 접혀 올라가고 다른 쪽은 앞으로 뻗는다
    const L=ss(185,140,x0),low=ss(430,770,y0);
    for(const [w,cx,k] of [[L,-62,s],[1-L,58,-s]]){const m=w*low,a=Math.max(0,k),q=Math.max(0,-k);y+=m*(-250*a+34*q);x+=m*((cx*.35-x*.2)*a+(x-cx)*.32*q-(x-cx)*.3*a);lit-=m*.55*a}
    // 팔: 다리와 반대로 흔든다. 앞으로 나온 주먹은 커지고 올라온다
    for(const [w,k,d,ex,ey] of [[ss(172,205,x0)*ss(268,250,x0),s,1,65,310],[ss(88,48,x0),-s,-1,-112,300]]){
      const m=w*ss(165,300,y0)*ss(470,425,y0),e=w*ss(290,400,y0)*ss(480,430,y0),a=Math.max(0,k),q=Math.max(0,-k);
      x+=m*d*(-26*a+64*q)+e*(-d*62*a+d*34*q+(x-ex)*.45*a);y+=e*(-175*a-60*q)+m*-24*a;lit+=m*(.16*a-.22*q);
    }
    const hem=ss(470,690,y0);x+=x*hem*(.2+.16*b)+hem*17*sin(y0*.02+x0*.03-t*17);y-=hem*(26*b+14*sin(x0*.045-t*15));
    x+=far*(34+46*sin(x0*.022+y0*.012-t*13));y+=far*(-30+40*sin(x0*.026-t*12+1));
    const hair=ss(165,60,y0)*ss(190,150,x0);x+=hair*7*sin(y0*.06-t*19);
    x+=up*(20*s+.13*x*s);y-=34*b;                      // 어깨 비틀기와 통통 튀기
    const r=.1*sin(f+.6),dy=y-HIP;return[x*cos(r)-dy*sin(r),x*sin(r)+dy*cos(r),1,lit];
  };
  const shot=t=>{ // 높은 데서 내려다보다가 얼굴 앞까지 내려온다
    const k=cl(t/(SNAP-RUN)),p=ss(.12,.8,k),high=1-ss(0,.6,k),g=runner(t),Z=mix(.62,1,ss(0,.15,k))*mix(.92,4.1,p**1.7),tilt=mix(-.34,.06,ss(0,.7,k));
    const view=(u,v)=>{const q=g(u,v),far=(q[1]+390)/800,s=1+high*(.34-.62*far);return[(q[0]*cos(tilt)-q[1]*sin(tilt))*s,(q[0]*sin(tilt)+q[1]*cos(tilt)*(1-.22*high))*s,q[2],q[3]]};
    const face=view(118/MW,118/MH),F=[mix(0,face[0],ss(.1,.55,k)),mix(0,face[1]+28*(1-p),ss(.1,.65,k)),t];
    const b=boing(t-1.76,22,5);return(u,v)=>{const g=cam(view(u,v),F,Z,3+5*(1-p));return[W*.5+(g[0]-W*.5)*(1-.16*b),H*.47+(g[1]-H*.47)*(1+.16*b),g[2],g[3]]};
  };
  function drawRun(t){const l=ss(0,.35,t);for(const [d,a] of [[.05,.2],[.025,.35],[0,1]]){const f=shot(Math.max(0,t-d));draw(mahis,(u,v)=>{const g=f(u,v);g[2]=a*ss(0,.1,t);g[3]*=l*1.75;return g})}}
  // 주저앉기: 윗몸과 코트는 그물 한 장, 허벅지와 정강이는 그림에서 떼어 관절에 맞춰 따로 그린다
  const K=1.1,FL=874,CX0=W*.47+6;
  const shin=[[582,73,133],[675,82,127],[724,82,127],[742,60,127],[772,32,128]],row=y=>{let i=0;while(i<3&&y>shin[i+1][0])i++;const [a,b]=[shin[i],shin[i+1]],k=cl((y-a[0])/(b[0]-a[0]));return[mix(a[1],b[1],k),mix(a[2],b[2],k)]};
  const flight=(a,m)=>{const k=cl((m-.52)/.15),d=cl(1+a/.13);if(a>=0||k<=0)return null;const y=a<-.13?-1500*k*k:-1400*(1-d*d),s=a<-.13?1+.6*k:1.3;return g=>[CX0+(g[0]-CX0)/Math.sqrt(s),FL+(g[1]-FL)*s+y,...g.slice(2)]};
  const punch=t=>{const b=t-FACE;if(b<0||b>2.4)return null;const k=out(b/.09)*(1-ss(2.1,2.35,b)),z=1+k*(1.9+.35*boing(b-.05,26,7)),r=-.1*k*ss(.75,.85,b),fx=326,fy=352;return g=>{const x=(g[0]-fx)*z,y=(g[1]-fy)*z;return[mix(fx,W*.5,k)+x*cos(r)-y*sin(r),mix(fy,H*.42,k)+x*sin(r)+y*cos(r),...g.slice(2)]}}; // 얼굴로 확 당기기
  function drawMahis(t){
    const a=t-DOWN,m=t-SNAP;warp=punch(t);room(a);
    if(!warp)warp=flight(a,m);drawSeat(t);if(a<0)warp=null;
    burst(puffT,CX0,FL-20,m-.53,9,330,170,.3);burst(puffT,CX0,SEAT+120,a,11,440,200,.35);burst(starT,CX0,SEAT-40,a,9,450,115,.8);warp=null;
  }
  function drawSeat(t){
    const a=t-DOWN,m=t-SNAP,duck=ss(.32,.5,m)*(1-ss(.52,.56,m)),fly=cl((m-.52)/.15);
    if(fly>=1&&a<-.13)return; // 빈 왕좌만 보이는 한 박자
    const S=a>-.14?(a<0?.1:-.42*sin(a*13)*Math.exp(-4.6*a)):1-.5*duck,p=1-S,q=cl(p),B=a<-.14?duck*.8:bow(a),C=crush(a)*1.3,P=a<-.14?-.1*duck:a<0?1:puff(a),kick=a<0?0:1.5*sin(cl(a/.4)*PI),back=ss(.45,.8,a),live=Math.exp(-2.4*Math.max(0,a)),gust=.35+1.5*live*(a>-.4?1:.4);
    const hip=mix(FL-405*K,SEAT+16,p),tall=Math.max(.36,(1-.06*q-.26*B-.1*C+.03*back+.006*sin(t*1.9))*(1+.5*boing(a,15,4.6))),long=mix(305*K,132,q),fade=1-ss(.12,.3,q);
    const body=(x,y)=>{ // 윗몸
      const up=cl((HIP-y)/330),far=tail(x,y),hair=ss(150,60,y)*ss(190,150,x),nod=ss(190,120,y)*ss(215,170,x);
      let X=(x-165)*K*(1+.22*B*up+.16*C*(1-up)+.012*sin(t*1.9)*Math.exp(-(((y-220)/90)**2))),Y=hip-(HIP-y)*K*tall;
      Y+=C*13*sin(y*.075+x*.02)*(1-up)+nod*(16*B+9*ss(.95,1.25,a)*(1-ss(1.6,2,a)));X+=up*up*(20*sin(a*10)*live*(a>0?1:0)-9*back);
      X+=far*(26*gust*sin(x*.022+y*.012-t*3.4)+34*P)+hair*(2.5+9*live)*sin(y*.05-t*5);Y+=far*(20*gust*sin(x*.026-t*3.9+1)-95*P)-hair*16*P;
      return[X,Y];
    };
    draw(mahis,(u,v)=>{ // 허리 아래 코트는 앉는 자리에 구겨져 퍼진다
      const x=u*MW,y=v*MH;let [X,Y]=body(x,Math.min(y,HIP)),o=1,l=1;
      if(y>HIP){
        const d=cl((y-HIP)/305),arm=ss(198,212,x)*ss(268,256,x)*ss(450,425,y),w=1+.34*q*ss(0,.5,d);
        const cy=hip+d*long+Math.max(0,y-700)*K*(1-q)+q*d*(9*sin(x*.11)+6*sin(x*.05+2))-d*P*115*(.35+.65*Math.abs(x-165)/150);
        X=X*w+d*(x-165)*.55*Math.max(0,P)+d*10*gust*sin(x*.05-t*6);Y=mix(cy,hip+(y-HIP)*K*tall,arm);if(y>700)o=fade;l=1-.45*q*ss(0,.3,d)*ss(120,60,Math.abs(x-165));
      }
      return[CX0+X,Y,o,l];
    });
    const show=ss(.08,.22,q);if(show<=0)return;
    const J=[-1,1].map(s=>{const w=s<0?1:1.04,hx=s*mix(34,50,q),kx=s*(mix(50,86,q)+30*C),fx=s*(mix(54,84,q)+16*kick);
      const fy=FL-(s<0?46:30)*kick;return{s,w,h:[hx,hip+8],k:[kx,Math.min(mix(hip+190*K,SEAT+66,q),fy-120)-24*kick],f:[fx,fy]}});
    for(const j of J)draw(mahis,(u,v)=>{ // 정강이와 신발
      const y=mix(582,772,v),[l,r]=row(y),x=mix(l,r,u),c=mix(j.k[0],j.f[0],v),bend=Math.sin(v*PI)*6*j.s;
      return[CX0+c+bend+j.s*-(x-104)*K*1.12,mix(j.k[1],j.f[1],v),show,mix(.6,1.9,v)*(1.15-.5*Math.abs(u-.5)),x/MW,y/MH];
    });
    for(const j of J){ // 허벅지: 앞으로 나올수록 굵고 밝다. 무릎 끝은 둥글다
      const dx=j.k[0]-j.h[0],dy=j.k[1]-j.h[1],n=Math.hypot(dx,dy),e=[dx/n,dy/n],cap=mix(30,40,q),wa=mix(40,46,q),wb=mix(36,60,q)*(1+.14*C);
      draw(mahis,(u,v)=>{
        const m=v*(n+cap),z=m/n,r=mix(wa,wb,ss(0,.9,z))*(m>n?Math.sqrt(Math.max(0,1-((m-n)/cap)**2)):1),g=(u-.5)*2*r;
        return[CX0+j.h[0]+e[0]*m-e[1]*g,j.h[1]+e[1]*m+e[0]*g,show,mix(1,mix(.6,2.7,ss(.1,1.2,z)),q)*(1.12-.75*((u-.5)*2)**2)*(1-.3*C*(sin(m*.35)>.2?1:0)),mix(86,146,j.s<0?u:1-u)/MW,mix(452,574,v)/MH];
      });
    }
    draw(mahis,(u,v)=>{ // 주먹은 허벅지 위에 얹는다
      const x=mix(203,258,u),y=mix(330,432,v),[X,Y]=body(x,Math.min(y,HIP));return[CX0+X,y>HIP?hip+(y-HIP)*K*tall:Y,show*ss(330,350,y),1.25,x/MW,y/MH];
    });
  }
  const edge=[...Array(15)].map((_,i)=>[noise(i,1,9),noise(i,2,9)]);
  function tear(t){
    const a=t-RIP,o=ss(.35,.8,a)*(1+5*inn((t-RUN-.15)/.6))*(1+.06*sin(t*17))*(t<RUN+.75?1:0);rift.style.visibility=o>.01?'visible':'hidden';if(o<=.01)return;
    const pt=(g,sgn)=>edge.map((e,i)=>{const k=i/14,w=sin(k*PI)**.6*o*g*(17+15*e[sgn>0?0:1]),y=4+92*k;return`${47+(k-.5)*-8+sgn*w+(i%2?2:-2)*o}% ${50+(y-50)*Math.max(.4,o)}%`});
    const poly=g=>`polygon(${[...pt(g,-1),...pt(g,1).reverse()].join()})`;rift.children[0].style.clipPath=poly(1.12);rift.children[1].style.clipPath=poly(1);
  }
  // 효과음 글자: 톡 튀어나와 흔들리다 사라진다
  const fx=(e,s,a,x,y,r=-10,z=1,d=.5)=>{if(a<0||a>d)return;const q=e.style;e.textContent=s;q.opacity=1-ss(d*.65,d,a);q.scale=z*(1+.8*boing(a,24,9)*(a<.02?1.2:1));q.left=x+'%';q.right='auto';q.top=y+'%';q.rotate=r+4*sin(a*40)*Math.exp(-6*a)+'deg'};
  const say=(s,t,a,b)=>{const k=cl(Math.floor((t-a)/.055),0,s.length);line.textContent=s.slice(0,k);line.style.opacity=t<a?0:1-ss(b-.25,b,t)};
  const shake=(a,p=1)=>{const k=a<0?0:p*Math.exp(-9*a);el.style.transform=k>.02?`translate(${9*k*sin(a*70)}px,${12*k*cos(a*61)}px)`:''};

  const quiet=()=>{for(const e of [bang,tick,dark,line])e.style.opacity=0;over.style.display='none';rift.style.visibility='hidden';lines.parentNode.style.opacity=0;el.style.transform=''};
  function frame(now){
    raf=requestAnimationFrame(frame);const t=(now-t0)/1000;
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    bang.style.opacity=tick.style.opacity=0;warp=null;
    if(mode==='king'){
      drawKing(t);const a=t-LAND[kind];speed(t,kind===0&&t<CUT?.85:0,'#fff');if(kind<2)shake(kind===0&&a<-.2?t-CUT:a,1.5);else shake(t-POP);
      if(kind===0)fx(bang,'철퍽!',t-CUT,8,60,-12,1.15,.5);
      if(kind===1){fx(bang,'슝!',t-.31,58,40,12);fx(tick,'…?',t-.62,66,20,8,1,.8)}
if(kind===2){const end=crossing();[...TICK,end+.95].forEach((T,i)=>fx(i%2?bang:tick,'째깍',t-T,i%2?6:64,12,i%2?-14:12,.9,.3));fx(tick,'두두두두',t-GO+.2,50,48,6,.95,.5);fx(bang,'띠용!!',t-POP,5,10,-14,1.2,.7);fx(bang,'쏙!',t-end-.18,64,16,10,1,.4)}
      if(kind<2){fx(bang,'쿵!',a,7,60,-14,1.2,.4);fx(tick,'뽀용',a-.25,62,30,12,1,.5)}
    }else{
      const r=t-RUN;if(t<RIP)room(9);
      tear(t);dark.style.opacity=.97*night(t);dark.style.background=rift.lastElementChild.style.background=r>0&&t<SNAP?`radial-gradient(circle at 50% 45%,rgb(${110*ss(0,.4,r)|0},${14*ss(0,.4,r)|0},${10*ss(0,.4,r)|0}),#050304 72%)`:'';drawRip(t);speed(t,r>.2&&r<1.76?.8*ss(.2,.5,r):0,'#C3150F');
      burst(puffT,PX,H*.5,t-RIP,14,560,230,1,.7);burst(starT,PX,H*.45,t-RIP,12,620,130,1,.8);
      if(r>0&&t<SNAP)drawRun(r);if(t>=SNAP)drawMahis(t);
      POKE.forEach(([T,x,y],i)=>fx(i%2?tick:bang,'콩!',t-T,x*100+(x<.47?-26:12),y*100-14,x<.47?-12:12,.85,.28));
      fx(bang,'파우웅!',t-RIP,12,34,-10,1.45,.7);fx(tick,'끼익!',r-1.5,62,14,12,1,.5);fx(bang,'슝!',t-SNAP-.53,58,46,12);fx(bang,'쿵!',t-DOWN,7,60,-14,1.3,.45);fx(tick,'뽀용',t-DOWN-.25,64,24,12,1,.5);
      shake(t<RIP?-1:t<RUN?t-RIP:t<SNAP?r-1.76:t-DOWN,1.5);
      if(t<SNAP)say('…가 아니었나 보군.',r,1.15,SNAP-RUN+.1);else say('여기서는?',t,FACE+.15,FACE+2.3);if(t>FACE+.6&&done){done();done=null}
    }
  }
  const go=m=>{cancelAnimationFrame(raf);quiet();mode=m;fit();t0=performance.now();raf=requestAnimationFrame(frame)};
  addEventListener('resize',()=>{if(mode)fit()});
  el.classList.add('live');
  return{
    sit(n=0){done=null;kind=n%3;go('king')}, // 0 달려와 철퍽, 1 머리 두고 날아가기, 2 도망치는 둘을 보고 눈 튀어나오기
    rip(){return new Promise(r=>{go('rip');done=r})},
    stop(){cancelAnimationFrame(raf);mode='';done=null;quiet()}
  };
}
