/* Picking the glasses up. Drag and they leave the words and turn freely, with weight.
   When they are nearly lined up with your eyes they turn to face away and go on,
   and you see a street through lenses tinted to match the pair. */
import {T} from './shades.js';
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a)),soft=x=>x*x*(3-2*x),io=x=>x<.5?4*x**3:1-Math.pow(-2*x+2,3)/2;
const PI=Math.PI,HOME={x:.16,y:-.5},off=y=>{const a=((y%PI)+PI)%PI;return a>PI/2?a-PI:a};
const V='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// what each lens does to daylight: [bottom, top]
const TINT={black:[[.80,.88,.62],[.25,.37,.20]],red:[[.98,.35,.27],[.70,.085,.075]],yellow:[[1,.86,.42],[.72,.50,.12]],teal:[[.72,.86,.86],[.20,.32,.35]],pink:[[.98,.72,.60],[.55,.30,.22]],crystal:[[.80,.81,.83],[.27,.28,.30]]};

export function hands({R,S,cam,main,calm,ids,on}){
  const s={mode:'page',b:0,k:0,x:HOME.x,y:HOME.y,vx:0,vy:0,from:null,to:null,armed:false,calmFor:0,turned:0,idle:0,t:0,lx:0,ly:0,tx:0,ty:0,time:0};let drag=null;
  /* the street, drawn behind the glasses */
  const W3=new T.Scene,wc=new T.OrthographicCamera(-1,1,1,-1,0,1),wu={m:{value:null},a:{value:0},s:{value:new T.Vector2(1,1)},o:{value:new T.Vector2}};
  W3.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:wu,transparent:true,premultipliedAlpha:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D m;uniform float a;uniform vec2 s,o;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(m,(u-.5)*s+.5+o).rgb*a,a);}'})));
  const load=f=>{const t=new T.TextureLoader().load(f);t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t};
  const lu={a:{value:0},g:{value:null},p:{value:new T.Vector2},lo:{value:new T.Vector3},hi:{value:new T.Vector3}};
  const add=(o,order,bl,frag)=>{const m=new T.Mesh(o.geometry,new T.ShaderMaterial({uniforms:lu,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,...bl,vertexShader:V,fragmentShader:'uniform float a;uniform sampler2D g;uniform vec2 p;uniform vec3 lo,hi;varying vec2 u;'+frag}));m.renderOrder=order;m.visible=false;main.g.add(m);return m};
  const veil=main.lenses.flatMap(o=>[
    add(o,6,{blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor},'void main(){float y=smoothstep(.02,.98,u.y);vec3 t=mix(lo,hi,y);float r=length((u-.5)*vec2(1.9,1.95));t*=mix(1.,.72,smoothstep(.72,1.05,r));gl_FragColor=vec4(mix(vec3(1.),t,a),1.);}'),
    add(o,7,{blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor},'void main(){vec2 v=u+p*.10;float real=texture2D(g,vec2(1.-v.x,v.y)*.82+vec2(.02,.12)).r;float d=v.x*.62+v.y;float w=smoothstep(.98,1.02,d)*smoothstep(1.17,1.12,d)*.085+smoothstep(1.2,1.22,d)*smoothstep(1.27,1.25,d)*.05;float r=length((u-.5)*vec2(1.9,1.95));float rim=smoothstep(.86,1.02,r)*smoothstep(.2,.9,u.y)*.16;vec3 c=(vec3(1.,.95,.9)*real*.36+vec3(1.,.95,.9)*w*smoothstep(.1,.9,u.y)+mix(hi,vec3(1.),.5)*rim)*a;gl_FragColor=vec4(c,0.);}')]);
  const world=()=>{if(!wu.m.value){wu.m.value=load('m/rb-street.webp');lu.g.value=load('m/rb-glare.jpg')}};

  function pick(){if(s.mode!=='page')return;s.mode='free';s.x=HOME.x;s.y=HOME.y;s.vx=s.vy=0;s.turned=0;s.armed=false;s.calmFor=0;s.idle=0;world();on('out')}
  function home(){if(s.mode!=='free')return;s.mode='page';drag=null;on('in')}
  function putOn(){if(s.mode==='on'||s.mode==='worn')return;if(s.mode==='page')pick();drag=null;s.mode='on';s.from={x:s.x,y:s.y,k:s.k};s.to={x:0,y:Math.round((s.y-PI)/(2*PI))*2*PI+PI};s.t=0;s.vx=s.vy=s.lx=s.ly=s.tx=s.ty=0;const t=TINT[ids[main.index]];lu.lo.value.set(...t[0]);lu.hi.value.set(...t[1]);on('wear')}
  function takeOff(){if(s.mode!=='on'&&s.mode!=='worn')return;s.mode='off';s.t=0;s.from={x:s.x,y:s.y,k:s.k};s.to={x:HOME.x,y:Math.round((s.y-HOME.y)/(2*PI))*2*PI+HOME.y};drag=null;on('unwear')}
  const wearing=()=>s.mode==='on'||s.mode==='worn'||s.mode==='off';
  const turn=(dy,dx)=>{s.y+=dy;s.x=clamp(s.x+dx,-1.25,1.25);s.turned+=Math.abs(dy)+Math.abs(dx)};
  function down(e){drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,at:performance.now(),look:s.mode==='worn'};if(s.mode==='free')s.vx=s.vy=0}
  function move(e){
    if(s.mode==='worn'&&e.pointerType==='mouse'){s.tx=e.clientX/innerWidth*2-1;s.ty=e.clientY/innerHeight*2-1;return}
    if(!drag||e.pointerId!==drag.id)return;
    if(s.mode==='page'){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<7)return;pick()}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
    if(drag.look){s.tx=clamp(s.tx-dx/innerWidth*2.4,-1,1);s.ty=clamp(s.ty-dy/innerHeight*2.4,-1,1);return}
    if(s.mode!=='free')return;
    const now=performance.now(),q=Math.max(8,now-drag.at)/1000,k=4/Math.max(330,Math.min(innerWidth*.62,900));drag.at=now;
    turn(dx*k,dy*k);s.vy=mix(s.vy,clamp(dx*k/q,-14,14),.45);s.vx=mix(s.vx,clamp(dy*k/q,-8,8),.45);
  }
  function up(e){if(!drag||(e&&e.pointerId!==drag.id))return;if(!drag.look&&performance.now()-drag.at>90)s.vx=s.vy=0;drag=null}
  const look=(x,y)=>{s.tx=clamp(s.tx+x,-1,1);s.ty=clamp(s.ty+y,-1,1)};

  function step(dt){
    s.time+=dt;
    if(s.mode==='free'){
      if(!drag){if(calm)s.vx=s.vy=0;s.y+=s.vy*dt;s.x=clamp(s.x+s.vx*dt,-1.25,1.25);s.vy*=Math.exp(-dt*2.1);s.vx*=Math.exp(-dt*4);if(!calm)s.x+=(HOME.x-s.x)*(1-Math.exp(-dt*.45))}
      const a=Math.abs(off(s.y)),v=Math.hypot(s.vx,s.vy);if(a>.5||Math.abs(s.x)>.55)s.armed=true;
      if(drag&&performance.now()-drag.at>60){s.vy*=.7;s.vx*=.7}
      s.idle=drag?0:s.idle+dt;
      // takes over only after a real turn, when nearly lined up, once it has slowed to a look
      const near=s.b>.9&&s.armed&&s.idle<1.6&&s.turned>.5&&a<(drag?.3:.45)&&Math.abs(s.x)<.45&&v<(drag?1.3:2.2);
      s.calmFor=near?s.calmFor+dt:0;if(s.calmFor>(drag?.16:.05))putOn();
      else if(!drag&&s.idle>2.4&&v<.5)home();
    }else if(s.mode==='on'){
      s.t+=dt/(calm?.01:1.75);const q=clamp(s.t),r=io(seg(q,0,.72));s.x=mix(s.from.x,s.to.x,r);s.y=mix(s.from.y,s.to.y,r);s.k=mix(s.from.k,1,soft(seg(q,.06,1)));if(q>=1){s.mode='worn';s.k=1}
    }else if(s.mode==='off'){
      s.t+=dt/(calm?.01:1.2);const q=clamp(s.t),r=io(seg(q,.18,1));s.k=mix(s.from.k,0,soft(q));s.x=mix(s.from.x,s.to.x,r);s.y=mix(s.from.y,s.to.y,r);if(q>=1){s.mode='free';s.k=0;s.x=HOME.x;s.y=HOME.y;s.armed=false;s.turned=0;home()}
    }
    const e=calm?1:1-Math.exp(-dt*5),w=s.mode==='worn';s.lx+=((w?s.tx:0)-s.lx)*e;s.ly+=((w?s.ty:0)-s.ly)*e;
    s.b=calm?(s.mode==='page'?0:1):clamp(s.b+dt/(s.mode==='page'?-.75:.5));
  }
  /* blend from wherever the page has put the glasses to your hands, then to your face */
  const qa=new T.Quaternion,qb=new T.Quaternion,E=new T.Euler,mid=new T.Vector3;
  function place(q,W,H,view){
    const b=io(s.b),k=s.k,g=main.g,tall=W/H<.85;main.shade=mix(1,.6,soft(seg(k,.3,1)));
    if(b<=0&&k<=0){veil.forEach(v=>v.visible=false);main.lenses.forEach(l=>l.visible=true);return}
    const sy=Math.abs(Math.sin(s.y)),ky=Math.abs(Math.cos(s.y)),sx=Math.abs(Math.sin(s.x)),kx=Math.abs(Math.cos(s.x)),wide=ky*620+sy*590,high=sx*(ky*590+sy*620)+kx*190;
    const bh=H-(W<=820?190:230),p0=Math.min(W*(W<600?.92:.66)/wide,bh*.92/high,H*1.5/636),p1=W/(tall?452:Math.max(560,Math.min(600,330*W/H))),px=Math.exp(mix(Math.log(p0),Math.log(p1),k));
    const f1=tall?58:clamp(2*Math.atan(Math.tan(37*PI/180)*H/W)*180/PI,24,60),fov=mix(20,f1,k);view(fov,px,k);
    const f=calm||drag?0:1-k,t=s.time,br=calm?0:k*1.4;
    E.set(s.x+Math.sin(t*.9)*.035*f+s.ly*.035*k,s.y+Math.sin(t*.55)*.07*f-s.lx*.05*k,Math.sin(t*.7)*.02*f+s.lx*.012*k,'XYZ');qb.setFromEuler(E);
    mid.set(0,0,210*(1-soft(seg(k,0,.8)))).applyQuaternion(qb);
    const cy=mix((W<=820?0:-H*.01),H*(.5-(tall?.47:.485)),k),X=(mid.x-s.lx*9*k)*px,Y=(mid.y+Math.sin(t*1.1)*7*f+Math.sin(t*1.6)*br+s.ly*6*k+6*k)*px+cy,Z=mid.z*px;
    qa.copy(g.quaternion);g.quaternion.copy(qa.slerp(qb,b));g.position.set(mix(q.x,X,b),mix(q.y,Y,b),mix(0,Z,b));g.scale.setScalar(Math.exp(mix(Math.log(q.s),Math.log(px),b)));main.fold(clamp(q.f*(1-b*1.15)));
    const sure=wu.m.value?.image?1:0,thin=soft(seg(k,.5,.9))*sure;main.thin=thin;main.lenses.forEach(l=>{l.visible=thin<.99});
    lu.a.value=soft(seg(k,.45,.9))*sure;veil.forEach(v=>v.visible=lu.a.value>0);lu.p.value.set(s.lx,s.ly);
  }
  function street(W,H){const a0=soft(seg(s.k,.42,.92)),I=wu.m.value?.image;if(a0<=0||!I)return;const tall=W/H<.85,ia=I.width/I.height,z=mix(1.18,tall?1.04:1.22,s.k),a=W/H,sx=(a>ia?1:a/ia)/z,sy=(a>ia?ia/a:1)/z;wu.s.value.set(sx,sy);wu.o.value.set(s.lx*(1-sx)/2*.96,-s.ly*(1-sy)/2*.96);wu.a.value=a0;R.render(W3,wc);R.clearDepth()}
  return{s,step,place,street,down,move,up,look,putOn,takeOff,home,wearing,world,get held(){return!!drag}};
}
