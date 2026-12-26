import {T,pair,studio,lights,COLOURS} from './shades.js';
import {backdrop} from './bg.js';
import {hands,clamp,mix,seg,soft} from './hands.js';
import {LOGO} from './logo.js';
const gsap=window.gsap;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],B=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(calm)B.classList.add('calm');
const INK=['#0a0a0a','#ffffff','#171003','#031f1c','#2a0216','#ffffff','#ffffff','#ffffff'];
const secs=$$('[data-k]'),type=$('#type'),FONT='"Barlow Condensed"';
let W=innerWidth,H=innerHeight,k=-1,prog=.5,chosen=0,picked=false,moved=false,time=0,ready=false,splash=!calm;
const phone=()=>W<=820&&H>W*.95;

/* ---------- type ---------- */
const mc=document.createElement('canvas').getContext('2d');mc.font=`800 1000px ${FONT}`;
const adv=s=>mc.measureText(s).width/1000,INK_={};
// where a letter's ink really starts and ends, read from its pixels
const ink=c=>INK_[c]||(INK_[c]=(()=>{const n=400,v=document.createElement('canvas');v.width=n*1.6;v.height=n*1.4;const x=v.getContext('2d',{willReadFrequently:true});x.font=`800 ${n}px ${FONT}`;x.fillText(c,n*.3,n);const d=x.getImageData(0,0,v.width,v.height).data;let l=1e9,r=-1;for(let i=3,q=0;i<d.length;i+=4,q++)if(d[i]>127){const X=q%v.width;if(X<l)l=X;if(X>r)r=X}return r<0?[0,adv(c)]:[.3-l/n,(r+1)/n-.3]})());
const CAP=.7,ASC=1;
// Works out where the glasses go: both O's stacked, or a double O lying down.
function plan(a,b,flat){
  const rows=[a,b].map(s=>s.toUpperCase().trim()),os=rows.map(r=>[...r].flatMap((c,i)=>c==='O'||c==='0'?[i]:[]));
  const dbl=rows.findIndex(r=>/[O0]{2}/.test(r));
  if(!flat&&os[0].length&&os[1].length){let best;for(const i of os[0])for(const j of os[1]){const L=Math.max(adv(rows[0].slice(0,i)),adv(rows[1].slice(0,j))),R=Math.max(adv(rows[0].slice(i+1)),adv(rows[1].slice(j+1))),q=L+R+.3*Math.abs(L-R);if(!best||q<best.q)best={q,i,j}}return{kind:'stack',rows,at:[best.i,best.j]}}
  if(dbl>=0)return{kind:'lie',rows,row:dbl,at:rows[dbl].search(/[O0]{2}/)};
  return null;
}
// Lays letters out around the glasses. Measurements come from the film: 632 long, letters 232 tall.
// The glasses are then measured as they are drawn and moved to the exact middle of the gap.
const inkw=t=>t?adv(t)+ink(t[0])[0]-(adv(t.at(-1))-ink(t.at(-1))[1]):0;
function outline(q){put(main,q);main.g.updateMatrixWorld(true);cam.updateMatrixWorld();const v=new T.Vector3,b={l:1e9,r:-1e9,t:1e9,b:-1e9};main.g.traverse(o=>{if(!o.isMesh||!o.visible)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).project(cam);const X=(v.x+1)*W/2,Y=(1-v.y)*H/2;if(X<b.l)b.l=X;if(X>b.r)b.r=X;if(Y<b.t)b.t=Y;if(Y>b.b)b.b=Y}});return b}
function centre(q,cx,cy){let b;for(let i=0;i<3;i++){b=outline(q);q.x+=cx-(b.l+b.r)/2;q.y-=cy-(b.t+b.b)/2}return outline(q)}
// The left and right edge of a letter at 48 heights, from its pixels, in ems.
const EDGE={},edge=c=>EDGE[c]||(EDGE[c]=(()=>{const n=300,v=document.createElement('canvas');v.width=n*1.6;v.height=n;const x=v.getContext('2d',{willReadFrequently:true});x.font=`800 ${n}px ${FONT}`;x.fillText(c,n*.3,n*.8);const o=[];for(let q=0;q<48;q++){const y=Math.round(n*(.8-.7*(q+.5)/48)),d=x.getImageData(0,y,v.width,1).data;let l=1e9,r=-1e9;for(let i=0;i<v.width;i++)if(d[i*4+3]>127){if(i<l)l=i;r=i+1}o.push([l/n-.3,r/n-.3])}return o})());
// Slides each side of each line so its closest point is the same distance from the frame.
function even(out,q,gap){
  put(main,q);main.g.updateMatrixWorld(true);const m=main.g.children[0],a=m.geometry.attributes.position,v=new T.Vector3,pt=[];
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).project(cam);pt.push([(v.x+1)*W/2,(1-v.y)*H/2])}
  const mid=pt.reduce((t,p)=>t+p[0],0)/pt.length;
  for(const base of new Set(out.map(g=>g.y)))for(const side of[-1,1]){
    const row=out.filter(g=>g.y===base&&g.c!==' '&&Math.sign(g.x+adv(g.c)*g.e/2-mid)===side);if(!row.length)continue;
    const g=side<0?row.at(-1):row[0],e=edge(g.c),h=.7*g.e/48;let near=1e9;
    for(let i=0;i<48;i++){const y=base-(i+.5)*h,x=g.x+(side<0?e[i][1]:e[i][0])*g.e;if(Math.abs(x)>1e6)continue;let f=side*-1e9;for(const p of pt)if(Math.abs(p[1]-y)<h*1.5)f=side<0?Math.min(f,p[0]):Math.max(f,p[0]);near=Math.min(near,side*(x-f))}
    if(near<1e8)for(const o of out)if(o.y===base&&(row.includes(o)||(o.c===' '&&Math.sign(o.x-mid)===side)))o.x+=side*(gap-near)}
}
function lay(p,x,y,w,h,z=1){ // z: size of the glasses in a lying lock-up
  const out=[];let s,em,pose,cx,cy;
  const put=(txt,edge,base,side,e=em)=>{if(!txt)return;let q=side<0?edge-(adv(txt)-adv(txt.at(-1))+ink(txt.at(-1))[1])*e:edge+ink(txt[0])[0]*e;[...txt].forEach((c,i)=>out.push({c,x:q+(adv(txt.slice(0,i+1))-adv(c))*e,y:base,e}))};
  if(p.kind==='stack'){
    const E=331,g=121,L=Math.max(...p.rows.map((r,i)=>p.at[i]?inkw(r.slice(0,p.at[i]))*E+g:97)),R=Math.max(...p.rows.map((r,i)=>r.slice(p.at[i]+1)?inkw(r.slice(p.at[i]+1))*E+g:97));
    s=Math.min(w/(L+R),h/645);em=E*s;cx=x+w/2+(L-R)/2*s;cy=y+h/2;
    p.rows.forEach((r,i)=>{const base=cy+(i?157:-157)*s+116*s;put(r.slice(0,p.at[i]),cx-g*s,base,-1);put(r.slice(p.at[i]+1),cx+g*s,base,1)});
    pose={x:cx-W/2,y:H/2-cy,s,rx:0,ry:0,rz:Math.PI/2,f:1};
  }else{
    const E=277,g=30+311*z,r=p.rows[p.row],o=p.rows[1-p.row],a=r.slice(0,p.at),b=r.slice(p.at+2),L=a?inkw(a)*E+g:320,R=b?inkw(b)*E+g:320;
    let f=o?(z<1?1.06:(L+R)/(inkw(o)*E)):1;if(z===1&&(f<.74||f>1.3))f=Math.min(1,f*1.3);               // the other line is set to the same width when it can be
    const oh=o?194*f:0,gap=o?50:0,wide=Math.max(L+R,o?inkw(o)*E*f:0),tall=200+gap+oh;
    s=Math.min(w/wide,h/tall);em=E*s;cx=x+w/2+(L-R)/2*s;const up=p.row===1;cy=y+h/2+(up?1:-1)*(oh+gap)/2*s;const base=cy+97*s;
    put(a,cx-g*s,base,-1);put(b,cx+g*s,base,1);if(o){const e=em*f;put(o,x+w/2-inkw(o)*e/2,up?cy-(97+gap)*s:cy+(97+gap+oh)*s,1,e)}
    pose={x:cx-W/2,y:H/2-cy,s:s*z,rx:0,ry:0,rz:0,f:1};
  }
  const box=centre(pose,cx,cy);
  if(p.kind==='stack')even(out,pose,s*17);
  return{out,em,pose,box};
}
const scene=i=>type.querySelector(`[data-s="${i}"]`);
function letters(el,l){const old=el.querySelectorAll('.g');old.forEach(n=>n.remove());l.out.forEach((g,i)=>{if(g.c===' ')return;const n=document.createElement('span');n.className='g';n.textContent=g.c;n.style.cssText=`left:${g.x}px;top:${g.y-ASC*g.e}px;font-size:${g.e}px;--i:${i};--y:${i%2?70:-70}vh`;el.append(n)})}
const words=(t,y0=0)=>[...t].map((c,i)=>c===' '?' ':`<b style="--i:${i+y0};--y:${(i*7+y0)%3?45:-45}vh">${c}</b>`).join('');
type.innerHTML=`<div class="sc" data-s="0"></div><div class="sc" data-s="1"><div class="big a">${words('Born in')}</div><div class="big n">${words('1952',5)}</div></div><div class="sc" data-s="2"><div class="big a">${words('Not shy.')}</div><div class="big n">${words('Not sorry.',7)}</div></div><div class="sc" data-s="3"></div><div class="sc" data-s="4"><div class="rows"></div><div class="big a">${words('Cool')}</div></div><div class="sc" data-s="5"><div class="rows"></div><div class="big a">${words('Never')}</div><div class="big n">${words('Hide.',5)}</div></div><div class="sc" data-s="6"></div><div class="sc" data-s="7"></div><div class="sc" data-s="8"></div><div class="sc" data-s="9"><div class="big a">${words('Rock on.')}</div></div><div class="sc" data-s="r"><div class="big a">${words('Ready?')}</div></div>`;
const LOCK={};
function area(i){const p=phone(),bot=(p?66:84)+16;
  if(i===0){const top=p?162:138,b=bot+(p?152:150);return[W*(p?.05:.08),top,W*(p?.9:.84),H-top-b]}
  if(i===3){const top=p?90:80,b=bot+80;return[W*.05,top,W*.9,H-top-b]}
  if(p){const ph=$('.panel').offsetHeight;return[W*.07,66,W*.86,Math.max(120,H-66-ph-bot-34)]}
  const l=Math.max(20,W*.05)+Math.min(370,W*.4)+W*.04;return[l,90,W-l-W*.05,H-90-bot-20]}
function relay(){
  for(const c in INK_)delete INK_[c];for(const c in EDGE)delete EDGE[c];
  mc.font=`800 1000px ${FONT}`;
  LOCK[0]=lay(plan('ROCK','ON!'),...area(0));LOCK[3]=lay(plan('MADE YOU','LOOK',1),...area(3),.7);letters(scene(0),LOCK[0]);letters(scene(3),LOCK[3]);
  const p=phone(),fit=(t,max,hi)=>Math.min(W*max/adv(t),H*hi),set=(i,c,fs,top)=>{const e=scene(i).querySelector('.'+c);e.style.fontSize=fs+'px';e.style.top=top+'px'};
  {const f=Math.min(fit('1952',.9,p?.5:.8),(H-(p?390:375))/.98),q=f*.27,y=p?H*.16:72;set(1,'a',q,y);set(1,'n',f,y+q*.84);const l=W/2-adv('1952')*f/2,a=adv('19')*f,b=adv('52')*f;scene(1).querySelector('.a').style.transform=`translateX(${l+ink('1')[0]*f+(adv('BORN IN')/2+ink('B')[0]*-1)*q-W/2}px)`;LOCK.year={x:l+a+b*.55-W/2,y:H/2-(y+q*.84+f*.13),s:b*.84/636,mid:l+(a+b)/2-W/2,wide:a+b,foot:H/2-(y+q*.84+f*.83),tall:f*.7}}
  {const f=fit('NOT SORRY.',.92,.42),y=H*(p?.32:.4)-f*.88;set(2,'a',f,y);set(2,'n',f,y+f*.86)}
  {const f=fit('COOL',.86,.66);set(4,'a',f,H*(p?.3:.36)-f*.46);const r=scene(4).querySelector('.rows');r.style.fontSize=f*(p?1:.62)+'px';r.innerHTML=('<div>'+'COOL '.repeat(12)+'</div>').repeat(p?5:4)}
  {const f=fit('NEVER',.9,.46),y=H*(p?.3:.42)-f*.88;set(5,'a',f,y);set(5,'n',f,y+f*.86);const r=scene(5).querySelector('.rows');r.style.fontSize=f*.8+'px';r.innerHTML=('<div>'+'NEVER HIDE '.repeat(7)+'</div>').repeat(p?7:4)}
  {const f=fit('ROCK ON.',.86,p?.26:.42);set(9,'a',f,p?H*.13:H*.11);LOCK.end=(p?H*.13:H*.11)+f*.9}
  set('r','a',fit('READY?',.8,.6),H*.5-fit('READY?',.8,.6)*.46);
  {const b=LOCK[0].box,e=$('#hint');e.style.left=(b.l+b.r)/2+'px';e.style.top=b.t-12+'px'}
  // each letter is its own box, so there is no kerning: add up the real boxes, then trim the empty edges of the first and last letter
  $$('footer .huge').forEach(h=>{const t=h.dataset.t,l=-ink(t[0])[0],z=adv(t.at(-1))-ink(t.at(-1))[1],w=[...t].reduce((a,c)=>a+adv(c),0)-l-z,f=(h.parentNode.clientWidth-2)/w;h.style.fontSize=f+'px';h.style.marginLeft=-l*f+'px'});
  make();
}

/* ---------- your own lock-up ---------- */
let mine=null;
function make(){
  const a=$('#w1').value,b=$('#w2').value,p=plan(a,b),say=$('#say');
  if(p){mine=p;LOCK[8]=lay(p,...area(8));letters(scene(8),LOCK[8]);say.textContent=''}
  else{const has=/[o0]/i;say.textContent=!a.trim()&&!b.trim()?'Type something with an O in it.':has.test(a)||has.test(b)?'Both lines need an O, or one line needs a double O.':'No O, no glasses. Try a word with an O.';if(!mine){mine=plan('GO','LOUD');LOCK[8]=lay(mine,...area(8));letters(scene(8),LOCK[8])}}
}
$('#w1').oninput=$('#w2').oninput=make;
$$('.pre button').forEach(b=>b.onclick=()=>{const[x,y]=b.textContent.split('/');$('#w1').value=x.trim().toUpperCase();$('#w2').value=y.trim().toUpperCase();make()});

/* ---------- picker ---------- */
const dock=$('.dock');
dock.innerHTML=COLOURS.map((c,i)=>`<button aria-pressed="${!i}" aria-label="${c.name}" title="${c.name}"><svg viewBox="0 0 66 26" aria-hidden="true"><path fill="${c.frame}" ${c.clear?'stroke="#8d929b" stroke-width="1.4"':''} fill-rule="evenodd" d="M1 2q15-3 28 1.600q4 1.200 8 0Q50-1 65 2v6l-3 1.600C61 19 56 24 48 24c-9 0-12-8-13.300-14h-3.400C30 16 27 24 18 24 10 24 5 19 4 9.600L1 8z"/><path fill="${c.lens}" d="M7 5.500q11-2.500 20 1.500C27 14 24 21.500 18 21.500 11 21.500 6.500 16 7 5.500zM59 5.500q-11-2.500-20 1.500c0 7 3 14.500 9 14.500 7 0 11.500-5.500 11-16z"/></svg></button>`).join('');
const btn=[...dock.children];
btn.forEach((b,i)=>b.onclick=()=>{chosen=i;picked=true;splash=false;if(k>=1&&k<=5&&!H0.wearing())($('#'+COLOURS[i].id)||$('#make')).scrollIntoView({behavior:calm?'instant':'smooth'});apply()});
$$('svg.rb').forEach(v=>v.innerHTML=`<path d="${LOGO}"/>`);
const active=()=>k>=2&&k<=5?k-1:k===1?0:chosen;
const RED=.3,worldOf=()=>splash?7:k===7?6:k===6?0:k===1&&(calm||prog>RED)?7:active();let shown=-1;
function apply(){
  const w=worldOf(),c=active();shown=w;main.colour(c);btn.forEach((b,i)=>b.setAttribute('aria-pressed',i===c));
  B.style.setProperty('--ink',INK[w]);if(w!==wipe.b){if(wipe.k>.55||wipe.a===wipe.b)wipe.a=wipe.b;wipe.b=w;wipe.k=calm?1:.0001;if(calm)wipe.a=w}
  $('#yours').textContent=picked?`${COLOURS[chosen].name} suits you. Wear it loud.`:'Which one’s yours?';
}
const wipe={a:7,b:7,k:0};if(!splash){wipe.a=wipe.b=0}

/* ---------- 3D ---------- */
const R=new T.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true,powerPreference:'high-performance'}),S=new T.Scene,cam=new T.PerspectiveCamera(20,1,100,30000);
R.toneMapping=T.NoToneMapping;S.environment=studio(R);lights(S);
const main=pair(0);S.add(main.g);let crew=null;
const bg=backdrop($('#bg'));
R.autoClear=false;
/* ---------- picking them up ---------- */
const worn=$('#worn'),off=$('#off');let from=null,swing=0;
// The words open like the arms of the glasses: the left half swings from the left edge, the right half from the right.
function doors(out){
  if(calm||!gsap)return;clearTimeout(swing);const el=out?[...scene(k).querySelectorAll('.g,.big b')]:[...type.querySelectorAll('.g,.big b')].filter(e=>e.sd!=null);if(!el.length)return;
  if(out)for(const e of el){const x=e.offsetLeft+(e.offsetParent===type||e.classList.contains('g')?0:+(e.parentNode.dataset.x||0)),w=e.offsetWidth,l=x+w/2<W/2;e.style.setProperty('--sd',l?-1:1);e.style.setProperty('--ox',(l?-x-W*.02:W*1.02-x)+'px');e.sd=Math.abs(x+w/2-W/2)/W}
  gsap.killTweensOf(el);gsap.to(el,out?{'--sw':104,duration:.75,ease:'power3.in',stagger:(i,e)=>(.5-(e.sd||0))*.16}:{'--sw':0,duration:1.25,ease:'back.out(1.25)',stagger:(i,e)=>.12+(e.sd||0)*.2});
}
const H0=hands({R,S,cam,main,calm,ids:COLOURS.map(c=>c.id),on(w){
  if(w==='out'){moved=true;hint();B.classList.add('away');doors(true)}
  if(w==='in'){B.classList.remove('away');doors(false)}
  if(w==='wear'){from=document.activeElement;B.classList.add('wearing');worn.hidden=false;$('#wsay').textContent=matchMedia('(hover:hover)').matches?'Move to look around.':'Drag to look around.';off.focus({preventScroll:true})}
  if(w==='unwear'){B.classList.remove('wearing');worn.hidden=true;from?.focus?.({preventScroll:true})}
}});
off.onclick=()=>H0.takeOff();$$('.try').forEach(b=>b.onclick=()=>{if(!splash)H0.putOn()});
/* footer letters drop in once */
let footed=false;$$('footer .huge').forEach(h=>{h.innerHTML=[...h.textContent].map(c=>c===' '?' ':`<span aria-hidden="true">${c}</span>`).join('')});
if(!calm&&gsap)gsap.set('footer .huge span',{yPercent:i=>i%2?-115:115,scaleY:1.7});
function foot(){if(footed||calm||!gsap)return;footed=true;gsap.to('footer .huge span',{yPercent:0,scaleY:1,duration:.95,ease:'expo.out',stagger:.035})}
const keys=['x','y','s','rx','ry','rz','f'],P={x:0,y:0,s:1,rx:0,ry:0,rz:Math.PI/2,f:1},Vv={},mouse={x:0,y:0};keys.forEach(q=>Vv[q]=0);
function pose(i,p){
  const ph=phone(),m=Math.min(W,H*1.25),w=q=>m*q/636,u=p-.5;
  if(splash)return{x:W*.9,y:H*.1,s:w(.7),rx:.6,ry:1.6,rz:1,f:0};
  switch(i){
    case 0:case 3:case 8:return LOCK[i].pose;
    case 1:{ // as in the film: low and to the right so the year can be read, then they fly up, spin twice and land on it
      const Y=LOCK.year,A={x:Y.mid+Y.wide*(ph?.1:.2),y:Y.foot+Y.tall*(ph?-.16:.1),s:Y.wide*(ph?.78:.62)/636},v=calm?1:seg(p,.46,.78),m=soft(v),B={x:Y.x,y:Y.y+Y.s*78,s:Y.s};
      return{x:mix(A.x,B.x,m),y:mix(A.y,B.y,m)+Math.sin(v*Math.PI)*H*.1,s:mix(A.s,B.s,m)*(1+.12*Math.sin(v*Math.PI)),rx:mix(.13,Math.PI*4+.06,m),ry:mix(-.86+p*.9,0,soft(seg(v,0,.4))),rz:mix(-.07,-.1,m),f:soft(seg(v,.02,.3))}}
    case 2:return{x:ph?0:W*.02,y:ph?-H*.1:-H*.1,s:w(ph?.84:.62),rx:.3,ry:-.62+u*.7,rz:-.42,f:0};
    case 4:return{x:0,y:ph?-H*.1:-H*.13,s:w(ph?.86:.62),rx:.1,ry:.45-u*1.3,rz:.05,f:0};
    case 5:return ph?{x:-W*.2,y:-H*.15,s:w(1.45),rx:.08,ry:-.72+u*.3,rz:0,f:0}:{x:-W*.27,y:-H*.03,s:w(1.12),rx:.08,ry:-.78+u*.35,rz:0,f:0};
    case 6:case 7:return{x:0,y:H*1.1,s:w(.6),rx:.9,ry:.4,rz:.3,f:0};
    case 9:return slot(chosen);
  }
}
function slot(i){const ph=phone(),cols=ph?2:6,rows=ph?3:1,cw=W*(ph?.9:.92)/cols,s=cw*.84/636,bot=(ph?66:84)+16+(ph?70:80),top=LOCK.end,mid=(top+H-bot)/2,rh=Math.min((H-bot-top)/rows,cw*.62),c=i%cols,r=Math.floor(i/cols),on=i===chosen;
  return{x:(c-(cols-1)/2)*cw,y:H/2-mid+((rows-1)/2-r)*rh,s:s*(on?1:.9),rx:.06,ry:0,rz:0,f:0}}
const put=(o,q)=>{o.g.position.set(q.x,q.y,0);o.g.scale.setScalar(q.s);o.g.rotation.set(q.rx,q.ry,q.rz,'ZYX');o.fold(Math.max(0,Math.min(1,q.f)))};
let crewT=0;
function size(){W=innerWidth;H=document.getElementById('bg').clientHeight||innerHeight;H=Math.min(H,innerHeight+120);H=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(W,H,false);$('#gl').style.height=$('#bg').style.height=type.style.height=H+'px';view(W,H);relay()}
function view(w,h,fov=20,near=0){cam.aspect=w/h;cam.fov=fov;const d=h/2/Math.tan(fov*Math.PI/360);cam.position.z=d;cam.near=near||d*.2;cam.far=d*4+4000;cam.updateProjectionMatrix()}

function find(){const m=scrollY+innerHeight/2;let n=0;secs.forEach((s,i)=>{if(m>=s.offsetTop)n=i});const s=secs[n];prog=Math.max(0,Math.min(1,(m-s.offsetTop)/s.offsetHeight));if(n!==k){const o=k;k=n;const t=pose(k,prog);if(o>=0&&!splash)P.rx-=2*Math.PI*Math.round((P.rx-t.rx)/(2*Math.PI));show()}else if(!splash&&worldOf()!==shown)apply();
  const ft=$('footer').getBoundingClientRect().top;B.classList.toggle('foot',ft<H-90);B.classList.toggle('below',ft<56);if(ft<H*.72)foot();
  secs.forEach((s,i)=>{const b=s.getBoundingClientRect(),v=Math.min(1,Math.max(0,(b.bottom/H-.88)/.12),i?Math.max(0,1-(b.top/H-.12)/.3):1);s.firstElementChild.style.opacity=v;s.firstElementChild.style.visibility=v<.02?'hidden':''})}
let cnt=-1;
const hint=()=>$('#hint').classList.toggle('on',k===0&&!splash&&!moved&&H0.s.mode==='page');
function show(){hint();B.classList.toggle('atop',k===0&&!splash);B.classList.toggle('shop',k===6);type.querySelectorAll('.sc').forEach(e=>e.classList.toggle('on',splash?e.dataset.s==='r':e.dataset.s===''+k));if(k!==7)$('video').pause();if(k===9&&!crew){crew=COLOURS.map((c,i)=>{const p=pair(i);p.g.visible=false;S.add(p.g);return p})}apply()}
let mark='';
function step(dt,n=1){
  for(let q=0;q<n;q++){
    time+=dt;
    if(wipe.a!==wipe.b){wipe.k+=dt/.85;if(wipe.k>=1){wipe.a=wipe.b;wipe.k=0}}
    const t=pose(k,prog),held=H0.s.mode!=='page';
    for(const c of keys){if(calm){P[c]=t[c];continue}const d=t[c]-P[c];Vv[c]+=(d*70-Vv[c]*13.5)*dt;P[c]+=Vv[c]*dt}
    H0.step(dt);
    main.tick(calm?1:1-Math.exp(-dt*9));
    crewT+=((k===9&&!held?1:0)-crewT)*(calm?1:1-Math.exp(-dt*3.2));
    {const v=k===1?calm?52:Math.round(52*soft(seg(prog,.1,.32))):cnt;if(v!==cnt&&v>=0){cnt+=calm?v-cnt:Math.sign(v-cnt)*Math.max(1,Math.ceil(Math.abs(v-cnt)*.12));const t=''+(1900+cnt);scene(1).querySelectorAll('.n b').forEach((b,i)=>b.textContent=t[i])}}
  }
  draw();
}
function draw(){
  const sway=calm?0:1,lk=k===0||k===3||k===8,q={...P};q.ry+=mouse.x*sway*(lk?.03:.1);q.rx+=mouse.y*sway*(lk?.02:.06);if(k===1){const e=1-P.f;q.ry=P.ry+mouse.x*sway*.1*e;q.rx=P.rx+mouse.y*sway*.06*e}if(!lk&&!calm&&!(k===1&&P.f>.6)){q.y+=Math.sin(time*1.1)*6;q.rz+=Math.sin(time*.8)*.012}
  put(main,q);main.thin=0;view(W,H);H0.place(q,W,H,(fov,px,z)=>view(W,H,mix(20,fov,z>0?1:0),z>0?20*px:0));
  if(crew)crew.forEach((o,i)=>{const on=i!==chosen&&crewT>.01;o.g.visible=on;if(on){const s=slot(i),e=calm?1:Math.max(0,Math.min(1,crewT*1.9-i*.13));const z=1-Math.pow(1-e,3);put(o,{...s,y:s.y-(1-z)*H,rz:(1-z)*-.8,ry:(1-z)*1.4+mouse.x*.15})}});
  if(k===4||k===5)scene(k).querySelectorAll('.rows div').forEach((d,i)=>{const w=d.scrollWidth/(k===4?12:7),o=((calm?0:time*46)+prog*260+i*90)%w;d.style.transform=`translateX(${i%2?-o:o-w}px)`});
  bg?.draw({t:calm?4:time+4,a:wipe.a,b:wipe.b,k:wipe.a===wipe.b?0:wipe.k,x:P.x,y:P.y},W,H);
  R.clear();H0.street(W,H);R.render(S,cam);
}
const grab=e=>!e.target.closest('a,button,input,video,dialog,label');
const sy0={y:0};
addEventListener('pointerdown',e=>{if(e.button||!grab(e)||splash||((k===6||k===7)&&!H0.wearing())||e.target.closest('footer'))return;H0.down(e);sy0.y=scrollY;B.classList.add('held')});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!H0.held){mouse.x=e.clientX/W*2-1;mouse.y=e.clientY/H*2-1}H0.move(e)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{B.classList.remove('held');H0.up(e)});addEventListener('blur',()=>{B.classList.remove('held');H0.up()});
addEventListener('scroll',()=>{if(H0.s.mode==='free'&&Math.abs(scrollY-sy0.y)>60)H0.home()},{passive:true});
addEventListener('wheel',e=>{if(H0.wearing()){e.preventDefault();if(H0.s.mode==='worn'&&Math.abs(e.deltaY)>8)H0.takeOff()}},{passive:false});
addEventListener('touchmove',e=>{if(H0.wearing())e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if(!H0.wearing())return;const a={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[e.key];if(e.key==='Escape')H0.takeOff();else if(e.key==='Tab')e.preventDefault(),off.focus();else if(a)e.preventDefault(),H0.look(...a);else if(/^(Page|Home|End)/.test(e.key)||(e.key===' '&&e.target!==off))e.preventDefault()});
addEventListener('scroll',find,{passive:true});let rw=innerWidth,rt;addEventListener('resize',()=>{if(innerWidth===rw&&Math.abs(innerHeight-H)<120&&matchMedia('(pointer:coarse)').matches)return;rw=innerWidth;clearTimeout(rt);rt=setTimeout(()=>{size();find()},80)});

/* ---------- poster ---------- */
let blob;
async function poster(){
  const w=1080,h=1350,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),keep=[W,H],world=chosen;
  W=w;H=h;view(w,h);const l=lay(mine,90,190,900,960);const bc=$('#bg');bg?.draw({t:time+4,a:world,b:world,k:0,x:0,y:0},w,h);if(bg)x.drawImage(bc,0,0,w,h);
  x.fillStyle=INK[world];x.textBaseline='alphabetic';for(const g of l.out){x.font=`800 ${g.e}px ${FONT}`;x.fillText(g.c,g.x,g.y)}
  x.textAlign='center';x.font=`800 46px ${FONT}`;x.fillText('#LEGENDSNEVERDIE',w/2,118);x.font=`800 30px ${FONT}`;x.fillText('ROCK ON. A CAMPAIGN CONCEPT BY KERRIE VINCENT.',w/2,h-70);
  const pr=R.getPixelRatio();H0.home();crew?.forEach(o=>o.g.visible=false);R.setPixelRatio(1);R.setSize(w,h,false);view(w,h);put(main,l.pose);main.tick(1);R.clear();R.render(S,cam);x.drawImage(R.domElement,0,0);
  [W,H]=keep;R.setPixelRatio(pr);R.setSize(W,H,false);view(W,H);draw();
  blob=await new Promise(r=>c.toBlob(r,'image/png'));$('#pimg').src=URL.createObjectURL(blob);$('#pimg').alt=`Your poster: ${mine.rows.join(' ')}, with ${COLOURS[chosen].name.toLowerCase()} Wayfarers as the O’s`;$('#dlg').showModal();
}
$('#save').onclick=poster;$('#shut').onclick=()=>$('#dlg').close();
let dl;(async()=>{dl=await window.claude?.use?.('downloads')})();
$('#keep').onclick=async()=>{try{if(dl)await dl.save({filename:'rock-on-poster.png',data:blob});else{const a=document.createElement('a');a.href=$('#pimg').src;a.download='rock-on-poster.png';a.click()}$('#pmsg').textContent='Saved. If nothing arrived, press and hold or right click the picture.'}catch{$('#pmsg').textContent='That didn’t save. Press and hold, or right click, to keep the picture.'}};

/* ---------- go ---------- */
await Promise.race([Promise.all([document.fonts.load(`800 100px ${FONT}`),document.fonts.load('500 18px Barlow')]),new Promise(r=>setTimeout(r,4000))]);
document.fonts.addEventListener?.('loadingdone',()=>relay());
if(scrollY>innerHeight*.6||location.hash)splash=false,wipe.a=wipe.b=0;
size();B.classList.add('now');find();Object.assign(P,pose(k,prog));void B.offsetWidth;B.classList.remove('now');show();
const J=window.rockon={LOCK,manual:false,step,get k(){return k},P,go(){splash=false;show()},jump(){splash=false;B.classList.add('now');find();show();wipe.a=wipe.b;wipe.k=0;Object.assign(P,pose(k,prog));keys.forEach(c=>Vv[c]=0);crewT=k===9?1:0;main.tick(1)},H0};
if(splash)setTimeout(()=>J.manual||J.go(),1250);
let last=performance.now();(function loop(t){requestAnimationFrame(loop);if(J.manual||document.hidden){last=t;return}const dt=Math.min(.05,(t-last)/1000||0);last=t;const n=Math.max(1,Math.ceil(dt/.017));if(n>1){for(let i=1;i<n;i++)0;step(dt/n,n)}else step(dt)})(last);
window.ready=true;
