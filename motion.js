// 완료 화면의 신황제와 마히스. 그림 한 장을 촘촘한 그물로 나눠 휘어서 움직인다(WebGL).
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
  const tex=async f=>{const im=new Image;im.src=f;await im.decode();const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x};
  const [king,clock,mahis,hall]=await Promise.all(['king.webp','clock.webp','mahis.webp','throne.webp'].map(tex));
  const $=c=>el.querySelector(c),bang=$('.f1'),tick=$('.f2'),line=$('.say'),rift=$('.rift'),dark=$('.dark'),lines=$('.lines path');
  let view={x:0,y:0,s:1,w:1,h:1},raf=0,t0=0,mode='',done;

  const clampA=r=>Math.max(-.35,Math.min(.35,r));
  const noise=(i,j,k)=>{const x=sin(i*127.1+j*311.7+k*74.7)*43758.5453;return x-Math.floor(x)};
  function fit(){
    const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,2);view={x:0,y:0,s:w/W,w,h};cv.width=w*d;cv.height=h*d;gl.viewport(0,0,cv.width,cv.height);
  }
  // 그물 한 장 그리기. at(u,v)가 [x,y,투명도,밝기]를 준다
  function draw(t,at,cut=0){
    gl.uniform1f(uc,cut);
    const G=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)G.push(at(i/NX,j/NY));
    let n=0;const put=(g,i,j)=>{D[n++]=(view.x+g[0]*view.s)/view.w*2-1;D[n++]=1-(view.y+g[1]*view.s)/view.h*2;D[n++]=i/NX;D[n++]=j/NY;D[n++]=g[2]??1;D[n++]=g[3]??1};
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
      const q=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]],g=q.map(([a,b])=>G[b*(NX+1)+a]);
      for(const k of [0,1,2,1,3,2])put(g[k],q[k][0],q[k][1]);
    }
    gl.bindTexture(gl.TEXTURE_2D,t);gl.bufferSubData(gl.ARRAY_BUFFER,0,D);gl.drawArrays(gl.TRIANGLES,0,NX*NY*6);
  }

  // 달리기: 한 걸음마다 튀고, 어깨가 번갈아 나오고, 카메라가 얼굴로 밀고 들어간다
  const CUT=1,SIT=1.1,STRIDE=.4;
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

  // 컷 뒤: 이미 주저앉는 중. 위쪽과 망토는 조금 늦게 따라온다
  const tall=t=>t<SIT?mix(1.2,.78,inn((t-SIT+.17)/.17)):1-.22*spring(t-SIT)+.006*sin((t-SIT)*2.1)*ss(1,2,t);
  const kingAt=t=>(u,v)=>{
    const h=1-v,side=Math.abs(u-.47)*2,cape=ss(.35,.95,side)*ss(.95,.55,h),pin=mix(ss(0,.16,u)*ss(1,.84,u),1,ss(.35,.6,h));
    const T=t-.05*h-.07*cape,st=tall(T),live=Math.exp(-2.2*Math.max(0,t-SIT));
    const lean=(.035*sin((T-SIT)*11)*live*ss(SIT,SIT+.05,t)+.004*sin(t*1.3))*h*h,wave=sin(h*9+u*5-t*7)*(.006+.05*live)*cape*pin;
    return[(.47+(u-.47)*mix(1,1/Math.sqrt(st),pin)+lean*pin+wave)*W,(1-h*st+wave*.6)*H];
  };
  const HX=352.5/W,HY=282/H,CW=350,CH=279,CX=167.6,CY=196.8;
  const neck=f=>{const a=f(HX,HY),b=f(HX,HY+.05);return{x:a[0],y:a[1],r:Math.atan2(b[0]-a[0],b[1]-a[1])*-1}};
  const clockAt=(n,t,dy,rot,sx,sy,k=1)=>(u,v)=>{
    let x=u*CW-CX,y=v*CH-CY;const d=Math.hypot(x,y),f=ss(60,150,d);x+=f*9*sin(d*.07-t*9+y*.03);y+=f*6*sin(d*.06-t*8+x*.04);
    x*=sx*k;y*=sy*k;const r=n.r+rot;return[n.x+x*cos(r)-y*sin(r),n.y+dy+x*sin(r)+y*cos(r)];
  };
  const STOP=SIT+.8;
  function drawKing(t){
    if(t<CUT){
      rush(t);
      for(const [d,a] of [[.045,.22],[.022,.35],[0,1]]){const [f]=dashKing(Math.max(0,t-d));draw(king,(u,v)=>{const g=f(u,v);g[2]=a;return g})} // 잔상
      const [f,Z]=dashKing(t),n=neck(f);n.r=clampA(n.r);draw(clock,clockAt(n,t*1.6,0,.1*sin(t*30),1,1,Z));return;
    }
    const f=kingAt(t),a=t-SIT,q=a<0?.1:-.2*spring(a,22,9);draw(king,f);
    draw(clock,clockAt(neck(f),t,a<0?-30:-26*Math.max(0,sin(a/.24*PI))*(a<.24?1:0),a<0?0:4*PI*out(a/.8),1-q,1+q));
  }

  // 안에서 밀려 부풀다가 가운데가 찢어지고, 어두워진다
  const RIP=.5,RUN=1.05,SNAP=3.25;
  const night=t=>ss(RIP,RIP+.55,t)*(t<SNAP?1:0);
  function drawRip(t){
    const base=kingAt(3+t),a=t-RIP,push=ss(.05,RIP,t)*(1+.25*sin(t*38)),open=out(a/.35),peel=inn((a-.2)/.75),lit=1-ss(.1,.75,a);
    if(a>1.05)return;
    const half=k=>(u,v)=>{
      let [x,y]=base(u,v);const dx=x-W*.47,dy=y-H*.47,b=push*.34*Math.exp(-(dx*dx+dy*dy)/26000);x+=dx*b+push*2.5*sin(t*83+v*5);y+=dy*b;
      const lens=Math.exp(-(((v-.47)/.23)**2)),far=Math.abs(u-.47)*2;
      x+=k*(open*lens*95*(1-.45*far)+peel*W*(.62+.3*sin(v*3+.4)))+k*open*(1-peel)*7*sin(v*17-t*20)*(1-far);y+=peel*170*far+peel*50*v;
      return[x,y,1-ss(.85,1.05,a),lit];
    };
    if(a<=0)draw(king,half(0));else{const f=half(0),k=.9*(1-ss(.45,.85,a));if(k>0)draw(king,(u,v)=>{const g=f(u,v);return[g[0],g[1],k/.9,0]});draw(king,half(-1),-1);draw(king,half(1),1)}
    const f=Math.max(0,a-.08),n=neck(half(0));draw(clock,(u,v)=>{const g=clockAt(n,t,-160*f+1500*f*f,push*.1*sin(t*60)+f*8,1,1)(u,v);return[g[0]+f*260,g[1],1,Math.max(.12,lit)]});
  }

  // 마히스: 찢어진 틈에서 전력질주로 튀어나와 얼굴까지 들어온 다음, 컷이 바뀌면 앉아 있다.
  // 그림의 팔, 다리, 코트, 뒤쪽 촉수를 따로 휘어 새 자세를 만든다
  const MW=407,MH=800,HIP=395,KNEE=585,DOWN=SNAP+.12;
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
    return(u,v)=>cam(view(u,v),F,Z,3+5*(1-p));
  };
  function drawRun(t){const l=ss(0,.35,t);for(const [d,a] of [[.05,.2],[.025,.35],[0,1]]){const f=shot(Math.max(0,t-d));draw(mahis,(u,v)=>{const g=f(u,v);g[2]=a*ss(0,.1,t);g[3]*=l*1.75;return g})}}
  const seated=t=>(u,v)=>{
    const x=u*MW,y=v*MH,T=t-.05*(1-v),p=T<DOWN?mix(.55,1.13,inn((T-SNAP+.1)/.22)):1+.15*spring(T-DOWN,14,5.5);
    const thigh=Math.max(0,Math.min(y,KNEE)-HIP),lower=.72*(KNEE-HIP),kn=Math.exp(-(((y-KNEE+20)/110)**2)),far=tail(x,y),live=Math.exp(-2.4*Math.max(0,t-DOWN));
    let X=(x-165)*(1+p*.34*kn+.012*sin(t*1.9)*Math.exp(-(((y-220)/90)**2))),Y=y+p*(lower-.72*thigh);
    const hem=ss(560,690,y)*ss(710,640,y),hair=ss(150,60,y)*ss(190,150,x),gust=.35+1.5*live,nod=ss(190,120,y)*ss(215,170,x);
    X+=far*26*gust*sin(x*.022+y*.012-t*3.4)+hem*22*gust*sin(x*.05-t*6)+hair*(2.5+9*live)*sin(y*.05-t*5);
    Y+=far*20*gust*sin(x*.026-t*3.9+1)-hem*30*live*sin((t-DOWN)*9)-1.6*sin(t*1.9)*ss(420,120,y)+nod*9*ss(.35,.7,t-DOWN)*(1-ss(1.1,1.5,t-DOWN)); // 고개 까딱
    return[W*.47+X,872-(MH-Y),1,1];
  };
  const edge=[...Array(15)].map((_,i)=>[noise(i,1,9),noise(i,2,9)]);
  function tear(t){
    const a=t-RIP,o=ss(.35,.8,a)*(1+5*inn((t-RUN-.15)/.6))*(1+.06*sin(t*17))*(t<RUN+.75?1:0);rift.style.visibility=o>.01?'visible':'hidden';if(o<=.01)return;
    const pt=(g,sgn)=>edge.map((e,i)=>{const k=i/14,w=sin(k*PI)**.6*o*g*(17+15*e[sgn>0?0:1]),y=4+92*k;return`${47+(k-.5)*-8+sgn*w+(i%2?2:-2)*o}% ${50+(y-50)*Math.max(.4,o)}%`});
    const poly=g=>`polygon(${[...pt(g,-1),...pt(g,1).reverse()].join()})`;rift.children[0].style.clipPath=poly(1.12);rift.children[1].style.clipPath=poly(1);
  }
  const text=(e,o,s=1)=>{e.style.opacity=o;e.style.scale=s};
  const say=(s,t,a,b)=>{const k=cl(Math.floor((t-a)/.055),0,s.length);line.textContent=s.slice(0,k);line.style.opacity=t<a?0:1-ss(b-.25,b,t)};
  const shake=(a,p=1)=>{const k=a<0?0:p*Math.exp(-9*a);el.style.transform=k>.02?`translate(${9*k*sin(a*70)}px,${12*k*cos(a*61)}px)`:''};

  const quiet=()=>{for(const e of [bang,tick,dark,line])e.style.opacity=0;rift.style.visibility='hidden';lines.parentNode.style.opacity=0;el.style.transform=''};
  function frame(now){
    raf=requestAnimationFrame(frame);const t=(now-t0)/1000;
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    if(mode==='king'){
      drawKing(t);speed(t,t<CUT?.85:0,'#fff');const a=t-SIT,b=t-STOP;shake(a);text(bang,a<0?0:1-ss(.3,.5,a),mix(.4,1.1,out(a/.12)));text(tick,b<0?0:1-ss(.3,.5,b),mix(.4,1.1,out(b/.12)));
    }else{
      const r=t-RUN;tear(t);dark.style.opacity=.97*night(t);dark.style.background=rift.lastElementChild.style.background=r>0&&t<SNAP?`radial-gradient(circle at 50% 45%,rgb(${110*ss(0,.4,r)|0},${14*ss(0,.4,r)|0},${10*ss(0,.4,r)|0}),#050304 72%)`:'';drawRip(t);speed(t,r>.2&&t<SNAP?.8*ss(.2,.5,r):0,'#C3150F');
      if(r>0&&t<SNAP)drawRun(r);if(t>=SNAP)draw(mahis,seated(t));shake(t<RUN?t-RIP:t-DOWN,.9);
      if(t<SNAP)say('…가 아니었나 보군.',t,2,SNAP+.2);else say('여기서는?',t,DOWN+.4,DOWN+3);if(t>DOWN+.6&&done){done();done=null}
    }
  }
  const go=m=>{cancelAnimationFrame(raf);quiet();mode=m;fit();t0=performance.now();raf=requestAnimationFrame(frame)};
  addEventListener('resize',()=>{if(mode)fit()});
  el.classList.add('live');
  return{
    sit(){done=null;go('king')},
    rip(){return new Promise(r=>{go('rip');done=r})},
    stop(){cancelAnimationFrame(raf);mode='';done=null;quiet()}
  };
}
