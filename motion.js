// 완료 화면의 신황제와 마히스. 그림 한 장을 촘촘한 그물로 나눠 휘어서 움직인다(WebGL).
// 화면에만 그리고 Firebase에는 아무것도 쓰지 않는다.
const W=777,H=888,NX=24,NY=28;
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
  const [king,clock,mahis]=await Promise.all(['king.webp','clock.webp','mahis.webp'].map(tex));
  const $=c=>el.querySelector(c),bang=$('.f1'),tick=$('.f2'),line=$('.say'),rift=$('.rift'),dark=$('.dark');
  let view={x:0,y:0,s:1,w:1,h:1},raf=0,t0=0,mode='',done;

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

  // 신황제: 아래에서 솟아 일어섰다가 주저앉는다. 위쪽과 망토는 조금 늦게 따라온다
  const SIT=.82;
  const tall=t=>t<SIT-.17?mix(.9,1.2,out(t/.45)):t<SIT?mix(1.2,.8,inn((t-SIT+.17)/.17)):1-.2*spring(t-SIT)+.006*sin((t-SIT)*2.1)*ss(1,2,t);
  const kingAt=t=>(u,v)=>{
    const h=1-v,side=Math.abs(u-.47)*2,cape=ss(.35,.95,side)*ss(.95,.55,h),pin=mix(ss(0,.16,u)*ss(1,.84,u),1,ss(.35,.6,h));
    const T=t-.05*h-.07*cape,st=tall(T),rise=1.15*(1-out(T/.4)),live=Math.exp(-2.2*Math.max(0,t-SIT));
    const lean=(.07*sin(T*7.5+.4)*(1-ss(SIT-.1,SIT+.1,t))+.035*sin((T-SIT)*11)*live*ss(SIT,SIT+.05,t)+.004*sin(t*1.3))*h*h;
    const wave=sin(h*9+u*5-t*7)*(.006+.04*live*ss(.1,.5,t))*cape*pin;
    const sq=mix(1,1/Math.sqrt(st),pin);
    return[(.47+(u-.47)*sq+lean*pin+wave)*W,(1-h*st+rise+wave*.6)*H];
  };
  const HX=352.5/W,HY=282/H,CW=350,CH=279,CX=167.6,CY=196.8;
  const neck=f=>{const a=f(HX,HY),b=f(HX,HY+.05);return{x:a[0],y:a[1],r:Math.atan2(b[0]-a[0],b[1]-a[1])*-1}};
  const clockAt=(n,t,dy,rot,sx,sy,k=1)=>(u,v)=>{
    let x=u*CW-CX,y=v*CH-CY;const d=Math.hypot(x,y),f=ss(60,150,d);x+=f*9*sin(d*.07-t*9+y*.03);y+=f*6*sin(d*.06-t*8+x*.04);
    x*=sx*k;y*=sy*k;const r=n.r+rot;return[n.x+x*cos(r)-y*sin(r),n.y+dy+x*sin(r)+y*cos(r)];
  };
  const DROP=.78,HIT=DROP+.3;
  function clockPose(t){
    if(t<DROP)return null;const a=t-HIT;
    const dy=a<0?-560*(1-((t-DROP)/.3)**2):-70*Math.max(0,sin(a/.26*PI))*(a<.26?1:0),q=a<0?.12:-.22*spring(a,22,9);
    return{dy,rot:a<0?-1.2*(1-(t-DROP)/.3):4*PI*(1-out((a-.05)/.85)),sx:1-q,sy:1+q};
  }
  const drawKing=t=>{const f=kingAt(t);draw(king,f);const c=clockPose(t);if(c)draw(clock,clockAt(neck(f),t,c.dy,c.rot,c.sx,c.sy))};

  // 안에서 밀려 부풀다가 가운데가 찢어지고, 어두워진다
  const RIP=.5,INSIDE=.8;
  const noise=(i,j,k)=>{const x=sin(i*127.1+j*311.7+k*74.7)*43758.5453;return x-Math.floor(x)};
  const night=t=>ss(RIP,RIP+.55,t)*(1-ss(INSIDE+1.35,INSIDE+2.1,t));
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

  // 마히스: 틈에서 걸어 나와 앉는다. 허벅지를 접어 앞모습 앉은 자세를 만든다
  const MW=407,MH=800,HIP=395,KNEE=585,OPEN=.05,STEP=.55,DOWN=2.75;
  const mahisAt=t=>(u,v)=>{
    const x=u*MW,y=v*MH,step=out((t-STEP)/.75),walk=(1-step)*ss(STEP,STEP+.1,t);
    const T=t-.05*(1-v),p=T<DOWN-.32?0:T<DOWN?inn((T-DOWN+.32)/.32):1+.13*spring(T-DOWN,12,5)*sin((T-DOWN)*9),ant=ss(DOWN-.6,DOWN-.38,T)*(1-ss(DOWN-.3,DOWN-.2,T));
    const thigh=ss(HIP,KNEE,y)*(KNEE-HIP),fold=(Math.max(0,Math.min(y,KNEE)-HIP));
    const lower=.72*(KNEE-HIP),Y0=y+p*(lower-.72*fold)+(-14*ant)*(1-v),kn=Math.exp(-(((y-KNEE+20)/110)**2));
    let X=x-165;X*=1+p*.34*kn+.012*sin(t*1.9)*Math.exp(-(((y-220)/90)**2));
    const far=ss(185,400,x+Math.max(0,150-y)*.55)*ss(400,330,y),hem=ss(560,690,y)*ss(710,640,y),hair=ss(150,60,y)*ss(190,150,x),gust=.35+Math.exp(-1.6*Math.max(0,t-STEP-.5))+.9*Math.exp(-3*Math.max(0,t-DOWN))*ss(DOWN-.3,DOWN,t);
    X+=far*26*gust*sin(x*.022+y*.012-t*3.4)+hem*9*gust*sin(x*.05-t*4.2)+hair*2.5*sin(y*.05-t*2.6)+walk*20*sin(t*11)*(1-v);
    const Y=Y0+far*20*gust*sin(x*.026-t*3.9+1)-1.6*sin(t*1.9)*ss(420,120,y);
    const s=mix(.42,1,step),lit=mix(0,1,ss(.15,.85,step));
    return[W*.47+X*s+walk*30,mix(640,872,step)-(MH-Y)*s,ss(STEP,STEP+.12,t),lit];
  };
  const edge=[...Array(15)].map((_,i)=>[noise(i,1,9),noise(i,2,9)]);
  function tear(t){
    const a=t-RIP,m=t-INSIDE,o=ss(.4,.95,a)*(1-ss(1.45,1.95,m))*(1+.06*sin(t*17));rift.style.visibility=o>.01?'visible':'hidden';if(o<=.01)return;
    const pt=(g,sgn)=>edge.map((e,i)=>{const k=i/14,w=sin(k*PI)**.6*o*g*(17+15*e[sgn>0?0:1]),y=4+92*k;return`${47+(k-.5)*-8+sgn*w+(i%2?2:-2)*o}% ${50+(y-50)*Math.min(1,.4+o)}%`});
    const poly=g=>`polygon(${[...pt(g,-1),...pt(g,1).reverse()].join()})`;rift.children[0].style.clipPath=poly(1.12);rift.children[1].style.clipPath=poly(1);
  }
  const text=(e,o,s=1)=>{e.style.opacity=o;e.style.scale=s};
  const say=(s,t,a,b)=>{const k=cl(Math.floor((t-a)/.055),0,s.length);line.textContent=s.slice(0,k);line.style.opacity=t<a?0:1-ss(b-.25,b,t)};
  const shake=(a,p=1)=>{const k=a<0?0:p*Math.exp(-9*a);el.style.transform=k>.02?`translate(${9*k*sin(a*70)}px,${12*k*cos(a*61)}px)`:''};

  const quiet=()=>{for(const e of [bang,tick,dark,line])e.style.opacity=0;rift.style.visibility='hidden';el.style.transform=''};
  function frame(now){
    raf=requestAnimationFrame(frame);const t=(now-t0)/1000;
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    if(mode==='king'){
      drawKing(t);const a=t-SIT,b=t-HIT;shake(a);text(bang,a<0?0:1-ss(.3,.5,a),mix(.4,1.1,out(a/.12)));text(tick,b<0?0:1-ss(.3,.5,b),mix(.4,1.1,out(b/.12)));
    }else{
      const m=t-INSIDE;tear(t);dark.style.opacity=.97*night(t);drawRip(t);if(m>STEP)draw(mahis,mahisAt(m));shake(m<1.5?t-RIP:m-DOWN,.8);
      if(m<2.35)say('…가 아니었나 보군.',m,.95,2.35);else say('여기서는?',m,2.42,5);if(m>DOWN+.3&&done){done();done=null}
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
