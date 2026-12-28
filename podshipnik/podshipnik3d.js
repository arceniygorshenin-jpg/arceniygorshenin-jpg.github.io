'use strict';
/* Живой подшипник: рисуется прямо в браузере (WebGL2), без библиотек.
   Геометрия и свет те же, что в 3d/podshipnik.py и 3d/studio.py. Отражения честные: луч от металла
   ищет соседние шарики, кольца и уплотнение и только потом смотрит на студию (img/svet.webp). */
window.Podshipnik3D=(()=>{
const TAU=Math.PI*2,NB=13,RP=3.25,RB=.4365,B2=.8,RG=RB*1.045,ZS=B2-.13;
/* ---------- геометрия */
const nrm=(x,y)=>{const l=Math.hypot(x,y)||1;return[x/l,y/l]};
function skrugl(pts,rad,n){const o=[],L=pts.length;pts.forEach((p,i)=>{const r=rad[i];if(!r){o.push(p);return}
  const A=pts[(i+L-1)%L],B=pts[(i+1)%L],a=nrm(A[0]-p[0],A[1]-p[1]),b=nrm(B[0]-p[0],B[1]-p[1]),g=Math.acos(a[0]*b[0]+a[1]*b[1]),t=r/Math.tan(g/2),m=nrm(a[0]+b[0],a[1]+b[1]),d=r/Math.sin(g/2),c=[p[0]+m[0]*d,p[1]+m[1]*d],s=[p[0]+a[0]*t-c[0],p[1]+a[1]*t-c[1]],e=[p[0]+b[0]*t-c[0],p[1]+b[1]*t-c[1]],w=Math.acos(Math.max(-1,Math.min(1,(s[0]*e[0]+s[1]*e[1])/(r*r))));
  for(let k=0;k<=n;k++){const q=k/n,x=Math.sin((1-q)*w)/Math.sin(w),y=Math.sin(q*w)/Math.sin(w);o.push([c[0]+s[0]*x+e[0]*y,c[1]+s[1]*x+e[1]*y])}});return o}
/* тело вращения: у каждой грани свои нормали, гладкие только там, где угол мал */
function vrash(prof,seg){const L=prof.length,F=[];let pl=0;for(let i=0;i<L;i++){const a=prof[i],b=prof[(i+1)%L];pl+=a[0]*b[1]-b[0]*a[1];F.push([b[0]-a[0],b[1]-a[1],Math.hypot(b[0]-a[0],b[1]-a[1])])}
  const z=pl>0?1:-1,N=F.map(f=>nrm(f[1]*z,-f[0]*z)),P=[],I=[];
  const nk=(i,j)=>{const a=N[i],b=N[j];if(a[0]*b[0]+a[1]*b[1]<.9)return a;const wa=F[i][2],wb=F[j][2];return wa>wb*3?a:wb>wa*3?b:nrm(a[0]+b[0],a[1]+b[1])};
  for(let i=0;i<L;i++){if(F[i][2]<1e-6)continue;const a=prof[i],b=prof[(i+1)%L],na=nk(i,(i+L-1)%L),nb=nk(i,(i+1)%L),v0=P.length/6;
    for(let s=0;s<=seg;s++){const t=TAU*s/seg,c=Math.cos(t),q=Math.sin(t);P.push(a[0]*c,a[0]*q,a[1],na[0]*c,na[0]*q,na[1],b[0]*c,b[0]*q,b[1],nb[0]*c,nb[0]*q,nb[1])}
    for(let s=0;s<seg;s++){const k=v0+s*2;z>0?I.push(k,k+2,k+1,k+1,k+2,k+3):I.push(k,k+1,k+2,k+1,k+3,k+2)}}
  return{P,I}}
const duga=(c,r,a,b,n)=>Array.from({length:n+1},(_,k)=>[c+r*Math.cos(a+(b-a)*k/n),r*Math.sin(a+(b-a)*k/n)]);
function kolco(rim,sh,nar){const a=Math.acos(Math.min(1,Math.abs(RP-sh)/RG)),st=sh+(nar?1:-1)*.085,g=nar?duga(RP,RG,a,-a,28):duga(RP,RG,Math.PI-a,Math.PI+a,28);
  return vrash(skrugl([[rim,-B2],[rim,B2],[st,B2],[st,B2-.1],[sh,B2-.15],...g,[sh,-B2+.15],[st,-B2+.1],[st,-B2]],[.1,.1,.025,.02,.02,.012,...g.slice(2).map(()=>0),.012,.02,.02,.025],7),256)}
function shar(r,n,sz=1){const P=[],I=[],m=n/2;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const t=Math.PI*j/m,f=TAU*i/n,x=Math.sin(t)*Math.cos(f),y=Math.sin(t)*Math.sin(f),z=Math.cos(t),l=Math.hypot(x,y,z/sz);P.push(x*r,y*r,z*r*sz,x/l,y/l,z/sz/l)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1)}return{P,I}}
/* половина штампованного сепаратора вместе с заклёпками */
function separ(side){const Rc=RB*1.05,W=.23,z0=.035,T=.055,seg=NB*56,h=(t,u)=>{const k=Math.round(t/(TAU/NB)),s=(t-k*TAU/NB)*RP,q=Rc*Rc-s*s-u*u*.55,g=q>0?Math.sqrt(q):0;return(g+z0+Math.sqrt((g-z0)**2+.035*.035))/2};
  const P=[],I=[],toch=(t,u,w)=>{const e=1e-3,z=h(t,u),r=RP+u,dt=(h(t+e,u)-h(t-e,u))/(2*e*r),du=(h(t,u+e)-h(t,u-e))/(2*e),l=Math.hypot(dt,du,1),n=[-du/l,-dt/l,1/l];return[r+n[0]*w,t+n[1]*w/r,z+n[2]*w,n]};
  // сечение: верх, скруглённые края, низ
  const S=[],kr=.012,U=W/2;for(let j=0;j<=6;j++)S.push([-U+kr+(2*U-2*kr)*j/6,T,0,1]);for(let k=0;k<=3;k++){const a=k/3*Math.PI/2;S.push([U-kr+kr*Math.sin(a),T-kr+kr*Math.cos(a),Math.sin(a),Math.cos(a)])}for(let k=0;k<=3;k++){const a=k/3*Math.PI/2;S.push([U-kr+kr*Math.cos(a),kr-kr*Math.sin(a),Math.cos(a),-Math.sin(a)])}
  for(let j=0;j<=6;j++)S.push([U-kr-(2*U-2*kr)*j/6,0,0,-1]);for(let k=0;k<=3;k++){const a=k/3*Math.PI/2;S.push([-U+kr-kr*Math.sin(a),kr-kr*Math.cos(a),-Math.sin(a),-Math.cos(a)])}for(let k=0;k<=3;k++){const a=k/3*Math.PI/2;S.push([-U+kr-kr*Math.cos(a),T-kr+kr*Math.sin(a),-Math.cos(a),Math.sin(a)])}S.push(S[0]);
  const m=S.length;for(let i=0;i<=seg;i++){const t=TAU*i/seg;for(const[u,w,nu,nw]of S){const[r,a,z,n]=toch(t,u,w),c=Math.cos(a),s=Math.sin(a);let x=n[0]*nw+nu,y=n[1]*nw,q=n[2]*nw;const l=Math.hypot(x,y,q);x/=l;y/=l;q/=l;P.push(r*c,r*s,side*z,x*c-y*s,x*s+y*c,side*q)}}
  for(let i=0;i<seg;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;I.push(a,b,a+1,a+1,b,b+1)}
  const z=shar(.08,20,.62);for(let k=0;k<NB;k++){const a=TAU*(k+.5)/NB,o=P.length/6;for(let i=0;i<z.P.length;i+=6)P.push(z.P[i]+RP*Math.cos(a),z.P[i+1]+RP*Math.sin(a),z.P[i+2]+side*.088,z.P[i+3],z.P[i+4],z.P[i+5]);for(const i of z.I)I.push(i+o)}
  return{P,I}}
const TELA=()=>({nar:kolco(4,3.555,true),vn:kolco(2.5,2.945,false),shar:shar(RB,64),sf:separ(1),sb:separ(-1),upl:vrash(skrugl([[2.93,ZS-.05],[2.93,ZS+.02],[3.02,ZS+.05],[3.1,ZS+.02],[3.4,ZS+.02],[3.46,ZS+.055],[3.63,ZS+.055],[3.63,ZS-.05]],[.02,.02,.03,.03,.03,.03,.02,.02],5),256)});
/* ---------- матрицы (по столбцам) */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
/* как в Blender: поворот XYZ, потом сдвиг */
const mat=(x=0,y=0,z=0,a=0,b=0,c=0)=>{const A=Math.cos(a),B=Math.sin(a),C=Math.cos(b),D=Math.sin(b),E=Math.cos(c),F=Math.sin(c);return new Float32Array([C*E,C*F,-D,0,B*D*E-A*F,B*D*F+A*E,B*C,0,A*D*E+B*F,A*D*F-B*E,A*C,0,x,y,z,1])};
const obr=m=>{const o=new Float32Array(16);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[j*4+i]=m[i*4+j];for(let i=0;i<3;i++)o[12+i]=-(o[i]*m[12]+o[4+i]*m[13]+o[8+i]*m[14]);o[15]=1;return o};   // без масштаба
/* ---------- шейдеры */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 M,V;centroid out vec3 P,N,L;out vec3 Pq,Nq;void main(){vec4 w=M*vec4(p,1.);P=w.xyz;N=mat3(M)*n;L=p;Pq=P;Nq=N;gl_Position=V*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;
centroid in vec3 P,N,L;in vec3 Pq,Nq;out vec4 o;uniform vec3 C;uniform vec4 S[${NB}];uniform mat4 On,Vn,Up;uniform mat4 Om,Vm,Um;uniform sampler2D E,G;uniform int T;uniform vec3 H;uniform float R,A;uniform int id;
const float PI=3.14159265;
vec3 sv(vec3 d,float l){vec2 u=vec2(atan(d.z,d.x)/(2.*PI)+.5,acos(clamp(d.y,-1.,1.))/PI);vec3 c=textureLod(E,u,l).rgb;return c*c*16.;}
// A: 1 — детали врозь, 0 — собран, и внутри между кольцами темно
vec3 kras(vec3 n){return vec3(.36,.002,.004)*(.55+.5*sv(n,7.).g)*mix(.045,1.,A);}
vec3 fr(vec3 b,float c){float k=1.-clamp(c,0.,1.);float q=k*k;return b+(1.-b)*q*q*k;}
// ближайшее пересечение луча с кольцом: два цилиндра и два торца; жёлоб учтён поворотом нормали
void kolc(vec3 a,vec3 d,float r0,float r1,float gr,inout float t,inout vec3 n){
  float A=dot(d.xy,d.xy),B=dot(a.xy,d.xy),aa=dot(a.xy,a.xy);
  for(int k=0;k<2;k++){float r=k==0?r0:r1,D=B*B-A*(aa-r*r);if(D<0.||A<1e-6)continue;D=sqrt(D);
    for(int s=0;s<2;s++){float q=(s==0?-B-D:-B+D)/A;if(q<.02||q>t)continue;float z=a.z+d.z*q;if(abs(z)>.8)continue;vec2 h=(a.xy+d.xy*q)/r;float w=k==0?-1.:1.;vec3 m=vec3(h*w,0.);if(dot(m,d)>0.)continue;
      if(abs(r-gr)<.001&&abs(z)<.34){float y=z/${RG.toFixed(4)};m=normalize(vec3(m.xy*sqrt(1.-y*y),-y));}t=q;n=m;}}
  if(abs(d.z)>1e-5)for(int s=0;s<2;s++){float z=s==0?.8:-.8,q=(z-a.z)/d.z;if(q<.02||q>t)continue;vec2 h=a.xy+d.xy*q;float r=length(h);if(r<r0||r>r1)continue;vec3 m=vec3(0,0,sign(z));if(dot(m,d)>0.)continue;t=q;n=m;}}
// куда смотрит отражение: сосед по подшипнику или студия
vec3 luch(vec3 p,vec3 d,float l){float t=1e3;vec3 n=vec3(0);int k=0;
  for(int i=0;i<${NB};i++){if(i==id)continue;vec3 q=p-S[i].xyz;float b=dot(q,d),c=dot(q,q)-${(RB*RB).toFixed(5)},D=b*b-c;if(D<0.)continue;float s=-b-sqrt(D);if(s>.02&&s<t){t=s;n=(q+d*s)/${RB.toFixed(4)};k=1;}}
  float t1=t;vec3 m=vec3(0);kolc((Om*vec4(p,1)).xyz,mat3(Om)*d,3.555,4.,3.555,t1,m);if(t1<t){t=t1;n=mat3(On)*m;k=2;}
  t1=t;kolc((Vm*vec4(p,1)).xyz,mat3(Vm)*d,2.5,2.945,2.945,t1,m);if(t1<t){t=t1;n=mat3(Vn)*m;k=2;}
  if(T!=3){vec3 a=(Um*vec4(p,1)).xyz,e=mat3(Um)*d;if(abs(e.z)>1e-4){float q=(${ZS.toFixed(3)}-a.z)/e.z;vec2 h=a.xy+e.xy*q;float r=length(h);if(q>.03&&q<t&&r>2.93&&r<3.63){t=q;return kras(mat3(Up)*vec3(0,0,-sign(e.z)));}}}
  if(k==0)return sv(d,l);vec3 g=reflect(d,n);float te=mix(k==1?.66:.5,k==1?.88:.8,A);return fr(vec3(.69),-dot(d,n))*sv(g,max(l,1.5))*te;}
vec3 agx(vec3 c){c=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 a=c*c,b=a*a;c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;
  float y=dot(c,vec3(.2126,.7152,.0722));c=max(c,0.);c=pow(c,vec3(1.22))*1.045;c=y+(c-y)*1.12;return clamp(mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*c,0.,1.);}
void main(){vec3 n=normalize(N),v=normalize(P-C);if(dot(n,v)>0.)n=normalize(n-v*dot(n,v)*1.02);
  if(T==3){vec3 k=kras(n)+fr(vec3(.03),-dot(n,v))*sv(reflect(v,n),6.)*.35;o=vec4(agx(k),1);return;}
  vec3 r=reflect(v,n);float w=length(fwidth(reflect(normalize(Pq-C),normalize(Nq))))*${(2048/TAU).toFixed(1)},fl=log2(max(w*1.6,1.)),l=max(fl,R);vec3 b=H;
  if(T==1&&L.z>.78){float g=texture(G,vec2(L.x,-L.y)/8.4+.5).r;b=mix(b,vec3(.10),g);l=mix(l,6.,g);}
  // на тонкой кромке в один пиксель попадает целый веер отражений: берём их среднее, иначе край рябит точками
  float sm=smoothstep(4.2,6.6,fl);vec3 ot=sm<1.?luch(P+n*.002,r,l):vec3(0);if(sm>0.)ot=mix(ot,sv(r,l)*mix(.62,.85,A),sm);
  vec3 c=fr(b,-dot(v,n))*ot;
  // в щели между кольцами света меньше
  vec3 q=(Om*vec4(P,1)).xyz;float ra=length(q.xy);if(T==0&&ra>2.96&&ra<3.545)c*=mix(mix(.34,1.,smoothstep(-.45,.62,q.z)),1.,A);
  o=vec4(agx(c),1);}`;
/* второй проход: уменьшение крупного кадра мягким фильтром и сглаживание оставшихся ступенек (FXAA).
   Z — сдвиг на пиксель холста, K — разброс проб: 0, если крупный кадр не больше холста */
const VS2=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS2=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D I;uniform vec2 Z;uniform float K;
vec4 s(vec2 p){if(K<=0.)return texture(I,p);vec2 d=Z*K;return .25*(texture(I,p+vec2(d.x,d.y))+texture(I,p+vec2(-d.x,d.y))+texture(I,p+vec2(d.x,-d.y))+texture(I,p-d));}
float y(vec4 c){return dot(c.rgb+(1.-c.a)*.094,vec3(.299,.587,.114));}
void main(){vec4 m=s(u);float a=y(s(u+vec2(-1,-1)*Z)),b=y(s(u+vec2(1,-1)*Z)),c=y(s(u+vec2(-1,1)*Z)),d=y(s(u+Z)),e=y(m),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));
  if(hi-lo<max(.03,hi*.09)){o=m;return;}
  vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float q=1./(min(abs(r.x),abs(r.y))+max((a+b+c+d)*.03125,.0078));r=clamp(r*q,-6.,6.)*Z;
  vec4 A=.5*(s(u+r*(1./3.-.5))+s(u+r*(2./3.-.5))),B=A*.5+.25*(s(u-r*.5)+s(u+r*.5));float g=y(B);o=g<lo||g>hi?A:B;}`;
let telo=null,kart=null;
const zagrK=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;setTimeout(no,10000,Error('долго'));i.src=u});
/* cv — холст, pole — тангенс половины угла по ширине, kam — [y,z] камеры */
async function sozdat(cv,{pole,put='img/'}){
  const g=cv.getContext('webgl2',{antialias:false,depth:false,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!g)throw Error('нет WebGL2');
  kart=kart||Promise.all([zagrK(put+'svet.webp'),zagrK(put+'gravirovka.webp')]);const[sv,gr]=await kart;telo=telo||TELA();let zhiv=null,ss=1,bw=0,bh=0;
  // шейдер собирается в стороне, страница в это время не замирает
  async function sobrat(){bw=bh=0;const par=g.getExtension('KHR_parallel_shader_compile'),sh=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);return h},pr=g.createProgram(),fs=sh(g.FRAGMENT_SHADER,FS);g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,fs);g.linkProgram(pr);
    const p2=g.createProgram();g.attachShader(p2,sh(g.VERTEX_SHADER,VS2));g.attachShader(p2,sh(g.FRAGMENT_SHADER,FS2));g.linkProgram(p2);
    if(par)while(!g.isContextLost()&&g.isProgram(pr)&&!g.getProgramParameter(pr,par.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,12));
    if(g.isContextLost()||!g.isProgram(pr))return;if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getShaderInfoLog(fs)||g.getProgramInfoLog(pr));if(!g.getProgramParameter(p2,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p2));g.useProgram(pr);
    const U={};for(const k of['M','V','C','S','On','Vn','Up','Om','Vm','Um','E','G','T','H','R','A','id'])U[k]=g.getUniformLocation(pr,k);
    const B={};for(const k in telo){const a=g.createVertexArray();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(telo[k].P),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,24,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,3,g.FLOAT,false,24,12);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(telo[k].I),g.STATIC_DRAW);B[k]=[a,telo[k].I.length]}
    [sv,gr].forEach((im,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,i?g.CLAMP_TO_EDGE:g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)});
    const an=g.getExtension('EXT_texture_filter_anisotropic');if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
    g.uniform1i(U.E,0);g.uniform1i(U.G,1);g.clearColor(0,0,0,0);
    const f1=g.createFramebuffer(),f2=g.createFramebuffer(),rc=g.createRenderbuffer(),rd=g.createRenderbuffer(),tx=g.createTexture(),pusto=g.createVertexArray();g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,tx);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);
    zhiv={U,B,pr,p2,f1,f2,rc,rd,pusto,I:g.getUniformLocation(p2,'I'),Z:g.getUniformLocation(p2,'Z'),K:g.getUniformLocation(p2,'K')}}
  /* крупный кадр со сглаживанием; обычная текстура под него */
  function bufer(w,h){if(w===bw&&h===bh)return;bw=w;bh=h;const z=zhiv,n=Math.min(4,g.getParameter(g.MAX_SAMPLES));
    g.bindRenderbuffer(g.RENDERBUFFER,z.rc);g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.RGBA8,w,h);g.bindRenderbuffer(g.RENDERBUFFER,z.rd);g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.DEPTH_COMPONENT24,w,h);
    g.activeTexture(g.TEXTURE2);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
    g.bindFramebuffer(g.FRAMEBUFFER,z.f1);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,z.rc);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,z.rd);
    g.bindFramebuffer(g.FRAMEBUFFER,z.f2);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,g.getParameter(g.TEXTURE_BINDING_2D),0)}
  let poslednee=null;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();zhiv=null});cv.addEventListener('webglcontextrestored',()=>sobrat().then(()=>{if(poslednee)ris(poslednee)},()=>{}));await sobrat();
  const S=new Float32Array(NB*4);
  /* D: корень, детали, шарики (в мире), камера */
  function ris(D){poslednee=D;if(!zhiv)return;const{U,B}=zhiv,w=Math.max(2,Math.round(cv.width*ss)),h=Math.max(2,Math.round(cv.height*ss)),n=2,f=80,[cy,cz]=D.kam;bufer(w,h);g.bindFramebuffer(g.FRAMEBUFFER,zhiv.f1);g.useProgram(zhiv.pr);g.enable(g.DEPTH_TEST);g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    const PR=new Float32Array([1/pole,0,0,0,0,w/h/pole,0,0,0,0,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]);g.uniformMatrix4fv(U.V,false,mul(PR,mat(0,-cy,-cz)));g.uniform3f(U.C,0,cy,cz);
    D.shary.forEach((p,i)=>{S[i*4]=p[0];S[i*4+1]=p[1];S[i*4+2]=p[2]});g.uniform4fv(U.S,S);
    for(const[a,b,m]of[['On','Om',D.nar],['Vn','Vm',D.vn],['Up','Um',D.upl]]){g.uniformMatrix4fv(U[a],false,m);g.uniformMatrix4fv(U[b],false,obr(m))}
    const chast=(k,m,t,H,R)=>{g.uniformMatrix4fv(U.M,false,m);g.uniform1i(U.T,t);g.uniform3fv(U.H,H);g.uniform1f(U.R,R);g.bindVertexArray(B[k][0]);g.drawElements(g.TRIANGLES,B[k][1],g.UNSIGNED_INT,0)};
    const st=[.69,.69,.688];g.uniform1f(U.A,D.vroz);g.uniform1i(U.id,-1);chast('nar',D.nar,1,st,1.2);chast('vn',D.vn,0,st,1.2);chast('sf',D.sf,0,[.52,.52,.515],4);chast('sb',D.sb,0,[.52,.52,.515],4);chast('upl',D.upl,3,[1,1,1],0);
    D.shary.forEach((p,i)=>{g.uniform1i(U.id,i);chast('shar',mat(p[0],p[1],p[2]),0,[.74,.742,.742],0)});
    g.bindFramebuffer(g.READ_FRAMEBUFFER,zhiv.f1);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,zhiv.f2);g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT,g.NEAREST);g.invalidateFramebuffer(g.READ_FRAMEBUFFER,[g.COLOR_ATTACHMENT0,g.DEPTH_ATTACHMENT]);
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.disable(g.DEPTH_TEST);g.viewport(0,0,cv.width,cv.height);g.useProgram(zhiv.p2);g.bindVertexArray(zhiv.pusto);g.uniform1i(zhiv.I,2);g.uniform2f(zhiv.Z,1/cv.width,1/cv.height);g.uniform1f(zhiv.K,ss>1.2?.25:0);g.drawArrays(g.TRIANGLES,0,3)}
  // прогрев: первый кадр дорисован до конца ещё до начала движения
  const progret=D=>{ris(D);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))};
  return{ris,progret,get ss(){return ss},set ss(v){ss=v}}}
const toch=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
/* ---------- движение: те же траектории, что были в рендере, но без кадров */
const zazh=(a,b,c)=>Math.max(b,Math.min(c,a)),myag=x=>{x=zazh(x,0,1);return .55*x*x*(3-2*x)+.45*x*x*x*(x*(6*x-15)+10)},pyat=x=>{x=zazh(x,0,1);return x*x*x*(x*(6*x-15)+10)},gr=Math.PI/180;
const LET=[[1.230,-0.187,0.896],[1.117,-0.334,0.902],[2.185,2.602,1.265],[1.211,1.547,0.777],[1.142,-0.175,0.714],[2.198,2.716,1.307],[2.021,0.174,0.810],[1.778,2.328,1.355],[2.132,-0.253,1.106],[1.840,1.424,0.678],[1.563,-0.243,1.435],[2.112,1.591,0.800],[2.172,1.689,1.382]],DOM=Array.from({length:NB},(_,i)=>{const j=(i+7)%NB;return TAU*j/NB-(j>6?TAU:0)});
/* u: 0 — детали в воздухе, 1 — собран; kr — угол шариков и сепаратора; nx, ny — наклон за мышью */
function sborka(u,kr,nx=0,ny=0){const q=(a,b)=>1-myag((u-a)/(b-a)),o=q(0,1),K=mul(mat(0,-.1*o,0,ny,nx,0),mat(0,0,0,(-16-34*o)*gr,(32-52*o)*gr,26*o*gr)),a=q(0,.84),b=q(.04,.97),c=q(.08,1),d=q(.03,.96),e=q(.03,.9),V=mul(K,mat(0,0,0,0,0,kr));
  return{kam:[0,17.8],vroz:zazh(b*2.2,0,1),vn:mul(K,mat(0,0,2.5*a,.35*a,.25*a,0)),nar:mul(K,mat(0,0,-2.7*b,-.22*b,.3*b,0)),upl:mul(K,mul(mat(0,0,-4.2*c,-.3*c,.4*c,0),mat(0,0,0,Math.PI,0,0))),sf:mul(V,mat(0,0,3.6*d)),sb:mul(V,mat(0,0,-1.5*e)),
    shary:DOM.map((h,j)=>{const k=q(.01*j,.78+.012*j),[r,z,t]=LET[j],R=RP+r*k,A=h+t*k;return toch(V,R*Math.cos(A),R*Math.sin(A),z*k)})}}
/* t: 0 — собран, 1 — разобран по оси */
function razbor(t,kr){const k=pyat(t),q=(a,b)=>pyat((t-a)/(b-a)),K=mat(0,0,0,(-12-52*k)*gr,(25-13*k)*gr,0),V=mul(K,mat(0,0,0,0,0,kr)),zb=-.95*q(.1,.88);
  return{kam:[.12*k,21+5.2*k],vroz:1,nar:mul(K,mat(0,0,-4.7*q(0,.8))),vn:mul(K,mat(0,0,3.3*q(.03,.94))),upl:mul(K,mat(0,0,5.3*q(0,1))),sb:mul(V,mat(0,0,-2.55*q(.06,.84))),sf:mul(V,mat(0,0,1.15*q(.08,.9))),shary:DOM.map(h=>toch(V,RP*Math.cos(h),RP*Math.sin(h),zb))}}
return{sozdat,sborka,razbor,TAU,NB}})();
