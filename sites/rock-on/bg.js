// The colour worlds behind the type, matched to the backdrops in the film.
const FS=`precision highp float;uniform vec2 R;uniform float t,wa,wb,k,px;uniform vec2 c;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float f4(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float f2(vec2 p){float a=.62,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=mat2(1.36,1.06,-1.06,1.36)*p;a*=.4;}return s;}
vec3 marble(vec2 p,vec3 d,vec3 m,vec3 l){vec2 q=vec2(f4(p*1.3+t*.05),f4(p*1.3+vec2(5.2,1.3)-t*.04));vec2 r=vec2(f4(p*1.2+3.4*q+vec2(1.7,9.2)+t*.06),f4(p*1.2+3.4*q+vec2(8.3,2.8)));
  float f=f4(p*1.1+3.*r);vec3 o=mix(m,d,smoothstep(.5,.72,q.x+.22*(f-.5)));o=mix(o,l,smoothstep(.42,.6,f)*.92);float v=1.-smoothstep(0.,.05,abs(f-.47));return mix(o,l,v*.7);}
vec3 world(float w,vec2 uv){vec2 p=(uv-.5)*vec2(R.x/R.y,1.);p*=R.x<R.y?1.7:1.;float d=length(p*vec2(.8,1.));
  if(w<.5)return mix(vec3(1.),vec3(.87,.88,.905),smoothstep(.15,.95,d));
  if(w<1.5){vec2 q=vec2(f4(p*1.1+t*.04),f4(p*1.1+7.-t*.03));float a=f4(p*.9+2.2*q),s=pow(1.-abs(a-.5)*2.,26.),g=pow(1.-abs(f4(p*.8+2.*q+4.)-.5)*2.,18.);return mix(vec3(.17,0.,.005),vec3(.3,.0,.012),uv.y)+vec3(.72,.05,.05)*s*smoothstep(.35,.6,q.y)+vec3(.42,.0,.02)*g*.6;}
  if(w<2.5)return marble(p+21.,vec3(.98,.68,.13),vec3(1.,.82,.42),vec3(1.,.985,.93));
  if(w<3.5)return marble(p+3.,vec3(.16,.62,.57),vec3(.47,.85,.79),vec3(.92,1.,.985));
  if(w<4.5)return marble(p+7.,vec3(.93,.42,.64),vec3(.97,.66,.79),vec3(1.,.965,.98));
  if(w<5.5){ // red satin, the same cloth as the film
  vec2 q=p*mat2(.88,-.47,.47,.88);float t1=t*.09;
  vec2 z=vec2(f2(q*.6+t1),f2(q*.6+vec2(4.1,2.3)-t1));
  float e=.012;vec2 a=q*vec2(.5,1.)+1.5*z;
  float f=f2(a),fx=f2(a+vec2(e,0.))-f,fy=f2(a+vec2(0.,e))-f;
  vec3 N=normalize(vec3(-vec2(fx,fy)/e*1.5,1.));
  float di=clamp(dot(N,normalize(vec3(-.5,.65,.6))),0.,1.),sp=pow(clamp(dot(N,normalize(vec3(-.32,.42,.85))),0.,1.),22.),ri=pow(clamp(dot(N,normalize(vec3(.8,-.35,.45))),0.,1.),7.);
  float vg=mix(1.,.42,smoothstep(.3,1.15,d));
  return (vec3(.20,.0,.008)+vec3(.62,.0,.035)*di+vec3(.42,.10,.10)*sp+vec3(.12,.0,.0)*ri)*1.3*mix(1.,.72,smoothstep(.45,1.3,d));}
  if(w<6.5)return vec3(.03);
  return vec3(.882,.0,.055)*mix(1.,.9,smoothstep(.3,1.2,d));}
void main(){vec2 uv=gl_FragCoord.xy/R;vec3 o=world(wa,uv);
  if(k>0.){vec2 q=(gl_FragCoord.xy-c)/min(R.x,R.y);float a=atan(q.y,q.x);vec2 z=abs(q)*vec2(.86,1.);float d=pow(pow(z.x,2.7)+pow(z.y,2.7),1./2.7);d+=.05*sin(k*3.14)*(f4(q*4.+k*2.)-.5);float r=k*k*2.6;float e=smoothstep(r,r-.006,d);o=mix(o,world(wb,uv),e);}
  o+=(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(o,1.);}`;
export function backdrop(cv){
  const g=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:true});if(!g)return null;
  const sh=(ty,s)=>{const o=g.createShader(ty);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);
  const u=n=>g.getUniformLocation(p,n),U={R:u('R'),t:u('t'),wa:u('wa'),wb:u('wb'),k:u('k'),c:u('c')};
  return{draw(s,W,H){const q=Math.min(1,1100/Math.max(W,H)),w=Math.round(W*q),h=Math.round(H*q);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}g.viewport(0,0,w,h);
    g.uniform2f(U.R,w,h);g.uniform1f(U.t,s.t);g.uniform1f(U.wa,s.a);g.uniform1f(U.wb,s.b);g.uniform1f(U.k,s.k);g.uniform2f(U.c,(W/2+s.x)*q,(H/2+s.y)*q);g.drawArrays(g.TRIANGLES,0,3)}};
}
