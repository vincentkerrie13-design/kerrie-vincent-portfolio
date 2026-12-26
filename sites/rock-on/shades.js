// A Wayfarer built in code. The front outline and lens shape were traced from the
// ROCK ON! lock-up in the campaign film. Units: the frame is 636 wide, centred on 0.
import * as T from './lib/three.module.min.js';
import {LOGO} from './logo.js';

export const COLOURS=[
  {id:'black',  name:'Black',  frame:'#08080a', lens:'#2e4a29', mark:'#e9e9ea'},
  {id:'red',    name:'Red',    frame:'#c9000f', lens:'#3d0206', mark:'#f3d5d6'},
  {id:'yellow', name:'Yellow', frame:'#f0ad00', lens:'#2f4a22', mark:'#fff6dc'},
  {id:'teal',   name:'Teal',   frame:'#17a596', lens:'#131416', mark:'#e6fffb'},
  {id:'pink',   name:'Pink',   frame:'#f0448f', lens:'#4a210e', mark:'#ffe3f0'},
  {id:'crystal',name:'Crystal',frame:'#d6dae0', lens:'#121314', mark:'#ffffff', clear:1}
];

const V=(a)=>a.map(p=>new T.Vector2(p[0],868-p[1]));
const TOP=[[0,799],[16,798],[32,795],[48,791],[64,786],[84,780.5],[104,777],[136,772.5],[168,771],[200,771.7],[232,774],[264,778],[290,783],[308,787.4]];
const CORNER=[[315,789.5],[318,794],[318.5,806],[318.5,832],[317,842],[311,848],[304,853]];
const LOW=[[299,865],[296,880],[292,896],[286,909],[278,923],[264,938],[248,949.5],[232,957],[212,962.5],[190,965],[168,965],[144,963],[120,958.8],[104,954],[88,946],[72,933],[56,915],[44,897],[34,878],[26,860],[19,847],[10,838.5],[0,836.5]];
const LENS=[[36,843],[39.5,829],[48,818],[62,806],[80,798],[104,790.5],[136,786.4],[170,785],[204,788],[236,794.5],[256,803.5],[268,814],[274.5,829],[276.5,850],[275,872],[270,893],[258,920],[240,937.5],[216,949.5],[184,953.3],[152,951.2],[120,946],[96,936],[72,916],[55,893],[43,868]];

function curve(pts,n,closed){return new T.SplineCurve(closed?[...pts,pts[0].clone()]:pts).getPoints(n)}
function closedCurve(pts,n){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p.x,p.y,0)),true,'centripetal');return c.getPoints(n).slice(0,-1).map(p=>new T.Vector2(p.x,p.y))}
const mir=a=>a.map(p=>new T.Vector2(-p.x,p.y));
const bend=x=>-x*x*2.3e-4;

function smooth(geo,deg){ // average normals across soft edges, keep hard ones
  const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position,n=p.count,N=new Float32Array(n*3),F=[],map=new Map(),a=new T.Vector3,b=new T.Vector3,c=new T.Vector3,cos=Math.cos(deg*Math.PI/180);
  const key=i=>Math.round(p.getX(i)*20)+','+Math.round(p.getY(i)*20)+','+Math.round(p.getZ(i)*20);
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);b.sub(a);c.sub(a);b.cross(c);const l=b.length()||1e-9;F.push([b.x/l,b.y/l,b.z/l,Math.min(l,60)]);for(let j=0;j<3;j++){const k=key(i+j);(map.get(k)||map.set(k,[]).get(k)).push(i/3)}}
  for(let i=0;i<n;i++){const f=F[i/3|0];let x=0,y=0,z=0;for(const q of map.get(key(i))){const g=F[q];if(f[0]*g[0]+f[1]*g[1]+f[2]*g[2]>cos){x+=g[0]*g[3];y+=g[1]*g[3];z+=g[2]*g[3]}}const l=Math.hypot(x,y,z)||1;N[i*3]=x/l;N[i*3+1]=y/l;N[i*3+2]=z/l}
  g.setAttribute('normal',new T.BufferAttribute(N,3));return g;
}
// Real acetate is tumbled until its faces swell a little. Lean the flat faces' normals out towards each edge so light rolls across them.
function pillow(g,cap,k){
  const p=g.attributes.position,N=g.attributes.normal,m=new Map,key=i=>Math.round(p.getX(i)*10)+','+Math.round(p.getY(i)*10)+','+Math.round(p.getZ(i)*10);
  for(let i=0;i<p.count;i++)if(!cap[i]){const q=key(i),v=m.get(q)||m.set(q,[0,0,0]).get(q);v[0]+=N.getX(i);v[1]+=N.getY(i);v[2]+=N.getZ(i)}
  for(let i=0;i<p.count;i++)if(cap[i]){const v=m.get(key(i));if(!v)continue;const n=[N.getX(i),N.getY(i),N.getZ(i)],d=v[0]*n[0]+v[1]*n[1]+v[2]*n[2],t=v.map((a,j)=>a-d*n[j]),l=Math.hypot(...t)||1,o=n.map((a,j)=>a+k*t[j]/l),L=Math.hypot(...o);N.setXYZ(i,o[0]/L,o[1]/L,o[2]/L)}
  return g;
}
function frontGeo(){
  const r=[...curve(V(TOP),70),...curve(V(CORNER),24).slice(1),...curve(V(LOW),110).slice(1)];
  const l=mir(r).reverse().slice(1,-1),s=new T.Shape([...r,...l]);
  const h=closedCurve(V(LENS),120);s.holes.push(new T.Path(h),new T.Path(mir(h).reverse()));
  const g=new T.ExtrudeGeometry(s,{depth:12,bevelEnabled:true,bevelThickness:5,bevelSize:5,bevelOffset:-5,bevelSegments:4,curveSegments:1});
  g.translate(0,0,-6);const u=g.index?g.toNonIndexed():g,p=u.attributes.position,cap=[];
  for(let i=0;i<p.count;i++){const z=p.getZ(i);cap.push(Math.abs(z)>10.95?Math.sign(z):0);p.setZ(i,z+bend(p.getX(i)))}
  const o=smooth(u,42),N=o.attributes.normal; // flat faces take the normal of the curve, not of each triangle
  for(let i=0;i<p.count;i++)if(cap[i]){const nx=4.6e-4*p.getX(i),l=Math.hypot(nx,1);N.setXYZ(i,cap[i]*nx/l,0,cap[i]/l)}
  return pillow(o,cap,.34);
}
function lensGeo(sign){
  const b=closedCurve(V(LENS),96).map(p=>new T.Vector2(p.x*sign,p.y)),cx=158*sign,cy=2,R=16,pos=[],idx=[],uv=[],n=b.length;
  for(let r=0;r<=R;r++)for(let i=0;i<n;i++){const q=r/R,x=cx+(b[i].x-cx)*q*1.02,y=cy+(b[i].y-cy)*q*1.02;pos.push(x,y,bend(x)+2+8*(1-q*q));uv.push((x-cx)/240+.5,(y-cy)/180+.5)}
  for(let r=0;r<R;r++)for(let i=0;i<n;i++){const a=r*n+i,c=r*n+(i+1)%n,d=a+n,e=c+n;sign>0?idx.push(a,e,d,a,c,e):idx.push(a,d,e,a,e,c)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const N=g.attributes.normal;if(N.getZ(n*3)<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}g.setIndex(idx);g.computeVertexNormals()}
  return g;
}
const ARM=[[0,78],[2,79],[120,78],[260,75.5],[400,70],[470,62],[520,48],[556,26],[584,-4],[602,-36],[612,-66],[612,-78],[604,-84],[594,-80],[582,-60],[566,-36],[544,-14],[516,2],[488,8],[466,8],[440,13],[400,19],[260,22],[120,19],[2,17],[0,18]];
function sideGeo(pts,t,bev,seg){ // profile in (depth, height), pushed out sideways
  const s=new T.Shape(seg?closedCurve(pts.map(p=>new T.Vector2(...p)),seg):pts.map(p=>new T.Vector2(...p)));
  const g=new T.ExtrudeGeometry(s,{depth:t-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:3,curveSegments:1});
  g.translate(0,0,-(t-2*bev)/2);return g;
}
function armGeo(){
  const top=ARM.slice(1,13),low=ARM.slice(13,25);
  const c=(a,n)=>new T.SplineCurve(a.map(p=>new T.Vector2(...p))).getPoints(n).map(p=>[p.x,p.y]);
  const g=sideGeo([...c(top,90),...c(low,90)],15,3.2),g0=g.index?g.toNonIndexed():g,p=g0.attributes.position,cap=[]; // x=depth y=height z=thickness
  for(let i=0;i<p.count;i++)cap.push(Math.abs(p.getZ(i))>7.45?1:0);
  for(let i=0;i<p.count;i++){const d=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,z*(1-.25*Math.min(1,d/600))-26*Math.pow(Math.max(0,d-60)/550,2),y,-d)}
  return pillow(smooth(g0,40),cap,.42);
}
function endGeo(){
  const g=sideGeo([[-1,17],[44,17],[44,79],[-1,79]],17,3),g0=g.index?g.toNonIndexed():g,p=g0.attributes.position,cap=[];for(let i=0;i<p.count;i++)cap.push(Math.abs(p.getZ(i))>8.45?1:0);
  for(let i=0;i<p.count;i++){const d=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,z,y,-d)}return pillow(smooth(g0,40),cap,.3);
}
function logoTex(){const c=document.createElement('canvas');c.width=512;c.height=300;const x=c.getContext('2d');x.scale(512/84,512/84);x.fillStyle='#fff';x.fill(new Path2D(LOGO));const t=new T.CanvasTexture(c);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t}

export function studio(renderer){ // softboxes for the plastic and glass to catch
  const s=new T.Scene,box=(w,h,x,y,z,i,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  s.add(new T.Mesh(new T.SphereGeometry(50,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float u=p.y*.5+.5;gl_FragColor=vec4(mix(vec3(.02),vec3(.17),smoothstep(.2,1.,u)),1.);}'})));
  box(16,5,0,16,7,9);box(4,16,-17,2,5,5);box(3,14,18,3,2,6);box(12,2.2,3,-13,9,1.2);box(7,5,-7,11,16,7);box(26,1.1,0,2.5,17,8);box(1.4,18,9,0,16,7);box(20,2,0,-9,14,2.2);box(5,12,0,6,-18,5);box(26,1.2,0,3,-17,5);
  const g=new T.PMREMGenerator(renderer),t=g.fromScene(s,.008,.1,100).texture;g.dispose();return t;
}
export function lights(scene){
  const h=new T.HemisphereLight('#fff','#6f6f7a',1.05),a=new T.DirectionalLight('#fff',2.3),b=new T.DirectionalLight('#fff',.6);a.position.set(-.7,1.25,.8);b.position.set(1,.1,.5);scene.add(h,a,b);
}

function gradTex(){const c=document.createElement('canvas');c.width=4;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#6f6f6f');g.addColorStop(.45,'#b9b9b9');g.addColorStop(1,'#ffffff');x.fillStyle=g;x.fillRect(0,0,4,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}

let G;
export function pair(ci=0){
  G??={front:frontGeo(),lr:lensGeo(1),ll:lensGeo(-1),arm:armGeo(),end:endGeo(),riv:new T.SphereGeometry(1,20,12),pad:new T.SphereGeometry(1,20,14),logo:new T.PlaneGeometry(92,54),tex:logoTex(),grad:gradTex(),pin:new T.CylinderGeometry(3.4,3.4,11,16),leaf:new T.BoxGeometry(2.2,30,26)};
  const fm=new T.MeshPhysicalMaterial({roughness:.4,specularIntensity:.25,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:.55}), // polished acetate
    lm=new T.MeshPhysicalMaterial({map:G.grad,side:T.DoubleSide,roughness:.1,clearcoat:1,clearcoatRoughness:.015,envMapIntensity:1.05,transparent:true,opacity:.95}), // both faces, darker at the top
    mm=new T.MeshStandardMaterial({color:'#dcdde0',roughness:.25,metalness:1,envMapIntensity:1.3}),
    tm=new T.MeshBasicMaterial({map:G.tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const clr={value:0};fm.onBeforeCompile=q=>{q.uniforms.clr=clr;q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float clr;').replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\niblIrradiance*=.62;').replace('#include <opaque_fragment>','if(clr>.5){float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.5);float sp=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b))-.8;diffuseColor.a=clamp(mix(.2,.95,fr)+max(0.,sp)*1.1,0.,1.);}\n#include <opaque_fragment>')}; // clear plastic: see-through face on, bright at the edges
  const g=new T.Group,add=(geo,m,x=0,y=0,z=0,p=g)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
  const front=add(G.front,fm),l1=add(G.lr,lm),l2=add(G.ll,lm);l1.renderOrder=l2.renderOrder=2;
  const arms=[];
  for(const s of[1,-1]){
    const e=add(G.end,fm,s*309.5,0,-22);
    const r=add(G.riv,mm,s*300,56,-10);r.scale.set(8.5,4.4,3);
    const p=add(G.pad,fm,s*37,-14,-15);p.scale.set(7,22,12);p.rotation.set(.2,s*-.5,s*.42);
    const h=new T.Group;h.position.set(s*309.5,0,-68);g.add(h);const a=add(G.arm,fm,0,0,0,h);if(s<0)a.scale.x=-1;
    const k=add(G.logo,tm,s*8.3,45,-92,h);k.rotation.y=s*Math.PI/2;k.renderOrder=3;
    for(const y of[36,48,60]){const c=add(G.pin,mm,s*300,y,-66);c.scale.y=.94}add(G.leaf,mm,s*300.5,48,-52); // hinge, seen when you turn them round
    arms.push([h,s]);h.userData.a=a;h.userData.k=k;
  }
  const lg=add(G.logo,tm,-232,58,-1.5);lg.scale.setScalar(.44);lg.renderOrder=4;lg.rotation.y=-.1;
  const cur={f:new T.Color,l:new T.Color,m:new T.Color,o:1},to={f:new T.Color,l:new T.Color,m:new T.Color,o:1};
  const api={g,index:ci,lenses:[l1,l2],fm,lm,shade:1,thin:0,
    fold(f){for(const[h,s]of arms){h.rotation.y=s*f*(Math.PI/2-(s<0?.02:0))*1;h.position.z=-68-(s<0?17*f:0);h.position.x=s*(309.5-f*6);h.scale.y=1-.34*f}lm.opacity=(.94+.06*f)*(1-api.thin)},
    colour(i,now){api.index=i;const c=COLOURS[i];to.f.set(c.frame);to.l.set(c.lens);to.m.set(c.mark);to.o=c.clear?.5:1;fm.iridescence=c.clear?.35:0;fm.iridescenceIOR=1.5;fm.envMapIntensity=c.clear?1.6:1.5;clr.value=c.clear?1:0;if(now)api.tick(1)},
    tick(k){cur.f.lerp(to.f,k);cur.l.lerp(to.l,k);cur.m.lerp(to.m,k);cur.o+=(to.o-cur.o)*k;fm.color.copy(cur.f).multiplyScalar(api.shade);lm.color.copy(cur.l);tm.color.copy(cur.m);fm.opacity=cur.o;const t=cur.o<.985;if(t!==fm.transparent){fm.transparent=t;fm.needsUpdate=true}},
    opacity(o){lm.opacity=o}};
  api.fold(0);api.colour(ci,true);return api;
}
export {T};
