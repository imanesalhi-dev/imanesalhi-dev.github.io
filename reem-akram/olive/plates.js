// The house, photographed by a path tracer. Every section is a place in the same building, and one place dissolves into the next.
import * as THREE from 'three';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const u=v=>({value:v}),VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',END='\n#include <colorspace_fragment>\n}';
const blk=new THREE.DataTexture(new Uint8Array([10,8,6,255]),1,1);blk.needsUpdate=true;const tl=new THREE.TextureLoader(),all={};
export const tex=(n,c=1)=>all[n]??=(()=>{const q=u(blk);q.ok=false;q.p=new Promise(ok=>tl.load(`i/${n}.webp`,x=>{x.colorSpace=c?THREE.SRGBColorSpace:THREE.NoColorSpace;x.anisotropy=8;q.value=x;q.ok=true;ok()},undefined,ok));return q})();
const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
export const quad=(f,U,o={})=>{const s=new THREE.Scene(),k=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:f+END,depthTest:false,depthWrite:false,...o}));k.frustumCulled=false;s.add(k);return s};
// the picture goes on past its own edge as a soft reflection, so a tall phone never shows an end
const SAMP=`vec3 pic(sampler2D T,vec2 q){vec2 c=clamp(q,.001,.999),o=q-c;vec2 z=c-o;float d=max(abs(o.x),abs(o.y));vec3 a=textureLod(T,z,d>0.?min(7.,1.5+d*26.):0.).rgb;return d>0.?a*(1.-.45*smoothstep(0.,.5,d)):texture2D(T,c).rgb;}`;
/* ---- dissolve ---- */
export function Mixer(gl){const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false}),U={T:u(rt.texture),k:u(0),a:u(1)},s=quad(`varying vec2 v;uniform sampler2D T;uniform float k,a;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=(v-.5)*(1.-.07*(1.-k))+.5;vec3 c=texture2D(T,q).rgb;float n=ns(v*vec2(a,1.)*1.7+3.)*.55+ns(v*vec2(a,1.)*4.1)*.2+(1.-v.y)*.25;float l=dot(c,vec3(.3,.6,.1));float e=k*1.9-.45;float m=smoothstep(n-.02,n+.42,e+l*.12);c*=1.+.30*m*(1.-m);gl_FragColor=vec4(c,m);`,U,{transparent:true});
 return{rt,size(w,h,p){rt.setSize(Math.round(w*p),Math.round(h*p));U.a.value=w/h},draw(k){U.k.value=k;gl.render(s,oc)}}}
/* ---- window on a picture: x0,y0 (top left) and size in picture units ---- */
export const cover=(ia,w,h,{x=.5,y=.5,z=1,tall=0}={})=>{const a=w/h;let W,Hh;if(a>ia){W=1;Hh=ia/a}else{Hh=1;W=a/ia}if(tall&&a<1){const f=lerp(1,tall,ss(1,.6,a));W*=f;Hh*=f}W/=z;Hh/=z;const mx=(1-W)/2,my=(1-Hh)/2;return{x:W>=1?mx:clamp(x-W/2,0,1-W),y:Hh>1?0:clamp(y-Hh/2,0,1-Hh),w:W,h:Hh}};
export const put=(r,x,y,w,h)=>[(x-r.x)/r.w*w,(y-r.y)/r.h*h];
const V4=()=>u(new THREE.Vector4());
/* ---- a single still: desk, room behind Reem ---- */
export function Still(gl,n){const U={A:tex(n),R:V4(),d:u(1),bl:u(0)},s=quad(`varying vec2 v;uniform sampler2D A;uniform vec4 R;uniform float d,bl;${SAMP}void main(){vec2 q=vec2(R.x+v.x*R.z,1.-(R.y+(1.-v.y)*R.w));vec3 c=pic(A,q);if(bl>0.)c=mix(c,textureLod(A,clamp(q,0.,1.),bl).rgb,.999);float r=length((v-.5)*vec2(1.,.9));c*=d*(1.-smoothstep(.45,1.,r)*.35);gl_FragColor=vec4(c,1.);`,U);return{U,draw(r,d=1,bl=0){U.R.value.set(r.x,r.y,r.w,r.h);U.d.value=d;U.bl.value=bl;gl.render(s,oc)}}}
/* ---- four pendants ---- */
export function Lamps(gl,X){const U={A:tex('l0'),B:tex('l1'),R:V4(),L:u(new Float32Array(4)),X:u(new Float32Array(X)),sw:u(new Float32Array(4))};const s=quad(`varying vec2 v;uniform sampler2D A,B;uniform vec4 R;uniform float L[4],X[4],sw[4];${SAMP}void main(){vec2 p=vec2(R.x+v.x*R.z,R.y+(1.-v.y)*R.w);float t=0.,k=0.,s=0.;for(int i=0;i<4;i++){float d=(p.x-X[i])/.19;float w=exp(-d*d*(3.4-1.2*p.y));t+=w;k+=w*L[i];float e=(p.x-X[i])/.085;s+=sw[i]*exp(-e*e*e*e)*smoothstep(.0,.42,p.y)*smoothstep(.52,.40,p.y);}k/=max(t,1e-3);p.x-=s;vec2 q=vec2(p.x,1.-p.y);vec3 c=mix(pic(A,q),pic(B,q),k);float r=length((v-.5)*vec2(1.,.9));c*=1.-smoothstep(.5,1.,r)*.3;gl_FragColor=vec4(c,1.);`,U);return{U,draw(r){U.R.value.set(r.x,r.y,r.w,r.h);gl.render(s,oc)}}}
/* ---- the steel chest: one photograph closed, one for each open drawer; the drawer itself travels in true perspective ---- */
const CP=[0,-2.3,2.95],CT_=[0,.02,.28],FF=32/36,nz=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const Cf=nz(CT_.map((a,i)=>a-CP[i])),Cr=[1,0,0],Cu=cr(Cr,Cf),DH=.118,OP=.70,zk=k=>.075+(4-k)*(DH+.006);
export const sheets=n=>n==4?[[-.315,.505,.585,.285],[.315,.505,.585,.285],[-.315,.195,.585,.285],[.315,.195,.585,.285]]:n==3?[[-.315,.505,.585,.285],[.315,.505,.585,.285],[0,.195,.585,.285]]:n==2?[[-.318,.35,.61,.42],[.318,.35,.61,.42]]:[[0,.35,.92,.56]];
const cpj=(x,y,z)=>{const d=[x-CP[0],y-CP[1],z-CP[2]],D=dt3(d,Cf);return[.5+dt3(d,Cr)/D*FF,.5-dt3(d,Cu)/D*FF*1.6]};
export function Chest(gl,tint=[1,1,1]){const g=a=>`vec3(${a.map(v=>v.toFixed(6)).join()})`,U={C:tex('k_c'),O:u(blk),M:u(blk),R:V4(),t:u(0),z0:u(0),n:u(0),sh:u([0,1,2,3].map(()=>new THREE.Vector4())),pa:u(new THREE.Vector4(1,1,1,1)),hv:u(new THREE.Vector4()),P0:u(blk),P1:u(blk),P2:u(blk),P3:u(blk),dim:u(1),tn:u(new THREE.Vector3(...tint))};
 const s=quad(`varying vec2 v;uniform sampler2D C,O,M,P0,P1,P2,P3;uniform vec4 R,sh[4],pa,hv;uniform float t,z0,n,dim;uniform vec3 tn;${SAMP}
 const vec3 CP=${g(CP)},f=${g(Cf)},r=${g(Cr)},u=${g(Cu)};
 vec2 pj(vec3 P){vec3 d=P-CP;float D=dot(d,f);return vec2(.5+dot(d,r)/D*${FF.toFixed(6)},.5+dot(d,u)/D*${(FF*1.6).toFixed(6)});}
 vec4 OP_(vec2 q){return vec4(texture2D(O,q).rgb,texture2D(M,q).r);}
 vec3 ph(sampler2D T,vec2 q,float a,float b){q-=.5;q=b>a?vec2(q.x*a/b,q.y):vec2(q.x,q.y*b/a);return texture2D(T,q+.5).rgb;}
 void main(){vec2 p=vec2(R.x+v.x*R.z,R.y+(1.-v.y)*R.w),q=vec2(p.x,1.-p.y);vec3 c0=pic(C,q),c=c0;
  if(t>.0005&&p.y<1.&&p.y>0.&&p.x>0.&&p.x<1.){vec4 o=OP_(q);c=mix(c0,o.rgb,t*(1.-o.a))*(1.-o.a*t*.34);vec3 d=f+r*((q.x-.5)/${FF.toFixed(6)})+u*((q.y-.5)/${(FF*1.6).toFixed(6)});float mv=${OP.toFixed(2)}*(1.-t),yf=-.022-${OP.toFixed(2)}*t;
   float s=(yf-CP.y)/d.y;vec3 P=CP+d*s;bool hit=false;if(abs(P.x)<.68&&P.z>z0-.05&&P.z<z0+${DH.toFixed(3)}+.002){vec4 a=OP_(pj(P-vec3(0.,mv,0.)));if(a.a>.02){c=mix(c,a.rgb,a.a);hit=P.z>z0;}}
   if(!hit){s=(z0+.0189-CP.z)/d.z;P=CP+d*s;if(abs(P.x)<.67&&P.y<-.018&&P.y>yf){vec4 a=OP_(pj(P-vec3(0.,mv,0.)));vec3 k=a.rgb;float ly=P.y+${OP.toFixed(2)}*t;
     for(int i=0;i<4;i++){if(float(i)>=n)break;vec4 h=sh[i];vec2 e=(vec2(P.x,ly)-vec2(h.x,-h.y+${OP.toFixed(2)}+0.))/h.zw;e.y=(ly-h.y)/h.w;vec2 m=e/vec2(1.-.030/h.z,1.-.030/h.w)+.5;if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){float pr=h.z/h.w;vec3 x=i==0?ph(P0,m,pr,pa.x):i==1?ph(P1,m,pr,pa.y):i==2?ph(P2,m,pr,pa.z):ph(P3,m,pr,pa.w);float li=dot(k,vec3(.333))/.50;float hh=i==0?hv.x:i==1?hv.y:i==2?hv.z:hv.w;k=(x*clamp(li,.25,1.25)*(.92+.22*hh)+.012)/tn;}}
     c=mix(c,k,smoothstep(.02,.5,a.a)*smoothstep(-.018,-.03,P.y));}}
  }
  c*=tn;float w=length((v-.5)*vec2(1.,.9));c*=dim*(1.-smoothstep(.5,1.,w)*.35);gl_FragColor=vec4(c,1.);`,U);
 const ph={};const K={U,k:0,list:[],set(k,ids){K.k=k;K.list=ids;U.O.value=tex('k_'+k).value;U.M.value=tex('km_'+k,0).value;U.z0.value=zk(k);U.n.value=ids.length;K.sh=sheets(ids.length);K.sh.forEach((h,i)=>{U.sh.value[i].set(...h);const e=ph[ids[i]]??=tex(ids[i]+'0');K[i]=e})},
  // place of sheet i on the picture: centre and lower edge
  at(i,z=.0189){const h=K.sh[i],y=h[1]-OP*U.t.value;return[cpj(h[0]-h[2]/2,y+h[3]/2,zk(K.k)+z),cpj(h[0]+h[2]/2,y+h[3]/2,zk(K.k)+z),cpj(h[0]+h[2]/2,y-h[3]/2,zk(K.k)+z),cpj(h[0]-h[2]/2,y-h[3]/2,zk(K.k)+z)]},
  front(k,t=0){const y=-.03-OP*t;return[cpj(-.67,y,zk(k)+DH),cpj(.67,y,zk(k)+DH),cpj(.67,y,zk(k)),cpj(-.67,y,zk(k))]},
  draw(r){U.O.value=tex('k_'+K.k).value;U.M.value=tex('km_'+K.k,0).value;for(let i=0;i<K.list.length;i++){const e=K[i],I=e.value.image;U['P'+i].value=e.value;if(I?.width>1)U.pa.value.setComponent(i,I.width/I.height)}U.R.value.set(r.x,r.y,r.w,r.h);gl.render(s,oc)}};return K}
/* ---- the board of one project: real materials that fall, one on the other, on a plaster table ---- */
const FAM={linen:0,velvet:1,dark:3,stone:2,glass:5,wood:4,terrazzo:2,rod:6,block:6,marble:3,lacquer:5,cube:3},GEN={linen:'velvet',terrazzo:'terrazzo',rod:'brass',block:'brass',wood:'walnut',velvet:'velvet',glass:'mirror',lacquer:'mirror'};
export function Board(gl,S,META,calm){const U={A:tex('bd0'),R:V4()},base=quad(`varying vec2 v;uniform sampler2D A;uniform vec4 R;void main(){vec2 p=vec2(R.x+v.x*R.z,1.-(R.y+(1.-v.y)*R.w));vec2 c=clamp(p,.002,.998);vec2 o=p-c,z=c-o;vec3 a=abs(o.x)+abs(o.y)>0.?textureLod(A,clamp(z,.0,1.),4.).rgb:texture2D(A,c).rgb;float e=length((v-vec2(.55,.55))*vec2(1.,.9));a*=vec3(1.10,1.0,.875)*(1.-smoothstep(.35,1.,e)*.42);gl_FragColor=vec4(a,1.);`,U);
 const V='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',g1=new THREE.PlaneGeometry(1,1),sc=new THREE.Scene(),cm=new THREE.OrthographicCamera(0,1,0,1,-10,10);
 const TO={linen:1.1,velvet:1,dark:.85,stone:1.25,glass:1.7,wood:1.05,terrazzo:1.35,rod:1,block:1.05,marble:1.3,lacquer:1,cube:.8},TX={terrazzo:.95,marble:.6,stone:.6,wood:.6};const it=META.map(([k,b,rf],j)=>{const us={rf:u(rf||.2),to:u(TO[k]||1),tx:u(TX[k]||.3),T:tex('bi_'+k),H:tex('bs_'+k,0),d:u(new THREE.Color(1,1,1)),dy:u(0),o:u(0),hv:u(0),enc:u(1),bl:u(0)};
  const sp=new THREE.Mesh(g1,new THREE.ShaderMaterial({uniforms:us,vertexShader:V,transparent:true,side:2,depthTest:false,fragmentShader:`varying vec2 v;uniform sampler2D T;uniform vec3 d;uniform float dy,o,hv,bl,rf,to,tx;void main(){vec4 c=texture2D(T,v);if(bl>.01){c=vec4(0.);for(int i=0;i<5;i++)c+=texture2D(T,v+vec2(0.,(float(i)-2.)*bl))*.2;}float L=dot(c.rgb,vec3(.2126,.7152,.0722));vec3 n=d*to*L/rf+max(L/rf-2.4,0.)*.03;n=n/(1.+n*.30);vec3 w=c.rgb/max(L,.001);c.rgb=mix(c.rgb,n*mix(vec3(1.),w,tx),dy)*(1.+hv*.14);gl_FragColor=vec4(c.rgb,c.a*o);${END}`}));
  const sh=new THREE.Mesh(g1,new THREE.ShaderMaterial({uniforms:us,vertexShader:V,transparent:true,side:2,depthTest:false,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor,fragmentShader:`varying vec2 v;uniform sampler2D H;uniform float o,enc;void main(){float r=texture2D(H,v).r;vec2 e=smoothstep(vec2(0.),vec2(.05),v)*smoothstep(vec2(0.),vec2(.05),1.-v);gl_FragColor=vec4(vec3(pow(mix(1.,r,min(o,1.)*e.x*e.y),enc)),1.);}`}));
  // shadow and piece carry their own strength
  sh.material.uniforms={...us,o:u(0),enc:us.enc};sh.renderOrder=j*2;sp.renderOrder=j*2+1;sc.add(sh,sp);return{k,b,us,sp,sh,j,t:0,hit:0,name:'',z:1}});
 let t0=-1,T=0,hov=null,r={x:0,y:0,w:1,h:1};const lin=h=>{const c=new THREE.Color(h),l=c.r*.2126+c.g*.7152+c.b*.0722;return c.lerp(new THREE.Color(l,l,l),.14)};
 const fam=n=>{n=n.toLowerCase();return/velvet|velour|boucle|bouclé/.test(n)?1:/weave|linen|garden|palm|planting|cream/.test(n)?0:/leather|vinyl|raspberry/.test(n)?1:/walnut|timber|panel|wood|oak|deck/.test(n)?4:/marble|crystal|chocolate|black|dark stone/.test(n)?3:/brass|gold|steel|metal|caramel/.test(n)?6:/glass|water|pool|mirror|lacquer|light|tile|blue/.test(n)?5:2};
 const NE={0:[0,1,2],1:[1,0,2],2:[2,3,0],3:[3,2,5],4:[4,3,2],5:[5,3,2],6:[6,4,5]};
 const B={it,load(){tex('bd0');it.forEach(i=>{i.us.T;i.us.H})},
  set(p){const f=p.mats.map(m=>fam(m[0]));const use=[0,0,0,0];for(const i of it){let b=-1;for(const q of NE[FAM[i.k]]){b=f.indexOf(q);if(b>=0&&use[b]<3)break;b=-1}if(b<0)b=use.indexOf(Math.min(...use));use[b]++;i.m=b}
   // every material of the project has at least one piece
   use.forEach((n,m)=>{if(!n&&it.length){const i=[...it].reverse().find(i=>use[i.m]>1&&!['rod','cube'].includes(i.k));use[i.m]--;i.m=m;use[m]++}});
   for(const i of it){const m=p.mats[i.m];i.name=m[0];i.us.d.value.copy(lin(m[1]));const same=NE[FAM[i.k]][0]==f[i.m];i.us.dy.value=i.k=='glass'?.92:i.k=='wood'&&f[i.m]==4?.80:i.k=='terrazzo'&&same?.35:i.k=='stone'&&same?.75:1;i.t=0;i.hit=0}t0=-1},
  drop(){if(t0>=0)return;t0=T},get done(){return it.every(i=>i.t>=1)},
  pick(px,py){if(t0<0)return hov=null;const x=r.x+px*r.w,y=r.y+py*r.h;hov=null;for(const i of[...it].reverse()){const[a,b,c,d]=i.b,u_=(x-a)/(c-a),v_=(y-b)/(d-b);if(i.t<1||u_<0||u_>1||v_<0||v_>1)continue;if(!i.al&&i.us.T.ok){const q=document.createElement('canvas');q.width=q.height=48;const g=q.getContext('2d',{willReadFrequently:true});g.drawImage(i.us.T.value.image,0,0,48,48);i.al=g.getImageData(0,0,48,48).data}if(!i.al||i.al[((v_*47.9|0)*48+(u_*47.9|0))*4+3]>90){hov=i;break}}return hov},
  draw(dt,R,rt){T+=dt;r=R;U.R.value.set(R.x,R.y,R.w,R.h);gl.render(base,oc);if(t0<0)return;cm.left=R.x;cm.right=R.x+R.w;cm.top=R.y;cm.bottom=R.y+R.h;cm.updateProjectionMatrix();
   for(const i of it){const q=clamp((T-t0-.15-i.j*(calm?0:.15))/(calm?.01:.52));i.t=q;const e=q*q,h=1-e,cx=(i.b[0]+i.b[2])/2,cy=(i.b[1]+i.b[3])/2,w=i.b[2]-i.b[0],l=i.b[3]-i.b[1];if(q>=1&&!i.hit){i.hit=1;i.th=T;S.touch(GEN[i.k]||'terrazzo',.7);S.thud(.28)}const bo=i.hit?Math.exp(-(T-i.th)*9)*Math.abs(Math.sin((T-i.th)*13))*.018:0;const z=1+h*.9+bo+i.us.hv.value*.018;
    i.sp.visible=i.sh.visible=q>0;i.sp.position.set(cx+h*(i.j%2?.10:-.08),cy-h*1.25,0);i.sp.scale.set(w*z,-l*z,1);i.sp.rotation.z=h*(i.j%2?.5:-.42);i.us.o.value=ss(0,.15,q)*(i.k=='glass'?.86:1);i.us.bl.value=calm?0:(q<1?q*.035:0);i.sh.position.set(cx+h*.05,cy+h*.06,0);i.sh.scale.set(w*(1+h*.5),-l*(1+h*.5),1);i.sh.material.uniforms.o.value=e*(1-i.us.hv.value*.0);i.us.enc.value=rt?2.2:1;i.us.hv.value+=((hov==i?1:0)-i.us.hv.value)*(1-Math.exp(-dt*10))}gl.render(sc,cm)}};return B}
/* ---- the living room ---- */
const F=29.5/36,CX=-.15,CY=-5.35,CZ=1.32,TI=Math.atan2(1.32-1.16,7.35);
// floor or air point (metres) to picture (0..1, y down) and the scale there
const pj=(x,y,z)=>{const d=y-CY,h=z-CZ,c=Math.cos(TI),s=Math.sin(TI),D=d*c-h*s,V=h*c+d*s;return[.5+(x-CX)/D*F,.5-V/D*F*16/9,1/D]};
const inv=(px,py,z)=>{const a=(px-.5)/F,b=-(py-.5)*9/16/F,c=Math.cos(TI),s=Math.sin(TI),dy=c-b*s,dz=b*c-s;if(dz>-.02)return null;const t=(z-CZ)/dz*1;return[CX+a*t,CY+dy*t]};
const IT=[['pic',0,2.45,1.94,.10,'walnut',1],['pend',-.35,.35,2.1,.78,'brass',2],['sofa',-.25,1.62,0,.20,'walnut'],['lamp',1.42,1.72,0,.46,'brass'],['plant',-3.05,1.75,0,.38,'terrazzo'],['table',-.35,.35,0,.56,'terrazzo'],['chairL',-2.25,.35,0,.66,'walnut'],['chairR',1.72,.18,0,.74,'walnut'],['pouf',.78,-.62,0,.88,'velvet']];
export function Living(gl,S,META,DYE,calm){
 const U={E0:tex('e0'),E1:tex('e1'),EN:tex('en'),FD:tex('f'),FN:tex('fn'),N1:tex('n1',0),R:V4(),rug:u(0),full:u(0),nt:u(0),d1:u(new THREE.Color()),d2:u(new THREE.Color()),d3:u(new THREE.Color()),bl:u(0)};
 const DY=`vec3 dye(vec3 c,vec3 t,float k){float L=dot(c,vec3(.2126,.7152,.0722));float s=pow(max(L,0.)/.66,2.3);vec3 w=c/max(L,.001);vec3 n=t*s*mix(vec3(1.),w,.55)*1.02+pow(L,6.)*.05*w;return mix(c,n,k);}`;
 const base=quad(`varying vec2 v;uniform sampler2D E0,E1,EN,FD,FN,N1;uniform vec4 R;uniform float rug,full,nt,bl;uniform vec3 d1,d2,d3;${SAMP}${DY}
 void main(){vec2 p=vec2(R.x+v.x*R.z,R.y+(1.-v.y)*R.w),q=vec2(p.x,1.-p.y);vec3 day=pic(E0,q);if(rug>0.){float e=rug*1.25-.12;float w=smoothstep(e,e-.012,(p.x-.10)/.78);vec3 r=pic(E1,q);float sh=exp(-abs((p.x-.10)/.78-e)*60.)*step(.70,p.y)*step(p.y,.92)*(1.-step(1.,rug));day=mix(day,r,w)*(1.-.45*sh);}
  vec3 c=mix(day,pic(EN,q),nt);if(full>0.){vec3 a=pic(FD,q),b=pic(FN,q);vec3 m=texture2D(N1,clamp(q,0.,1.)).rgb*step(abs(q.y-.5),.5);vec3 f=mix(a,b,nt);float gn=mix(1.,3.4,nt);f=dye(dye(dye(f*mix(1.,gn,max(m.r,max(m.g,m.b))),d1,m.r),d2,m.g),d3,m.b)*mix(1.,1./gn,max(m.r,max(m.g,m.b)));c=mix(c,f,full);}
  if(bl>0.)c=mix(c,textureLod(E1,clamp(q,0.,1.),3.).rgb,bl);gl_FragColor=vec4(c,1.);`,U);
 const sc=new THREE.Scene(),cm=new THREE.OrthographicCamera(0,1,0,1,-10,10),g1=new THREE.PlaneGeometry(1,1);const it=IT.map(([k,x,y,z,t,snd,hang])=>{const m=META[k],b=m.b,T=tex('i_'+k),H=tex('s_'+k,0),V='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const us={T,H,nt:U.nt,g:u(new THREE.Color(...m.g)),d:u(new THREE.Color(1,1,1)),o:u(1),enc:u(1),hv:u(0)};
  const sp=new THREE.Mesh(g1,new THREE.ShaderMaterial({uniforms:us,vertexShader:V,transparent:true,side:2,depthTest:false,fragmentShader:`varying vec2 v;uniform sampler2D T,H;uniform vec3 g,d;uniform float nt,o,hv;${DY}void main(){vec4 c=texture2D(T,v);float k=texture2D(H,v).g;if(k>.01)c.rgb=dye(c.rgb,d,k);c.rgb*=mix(vec3(1.),g,nt)*(1.+hv*.16);gl_FragColor=vec4(c.rgb,c.a*o);${END}`}));
  const sh=new THREE.Mesh(g1,new THREE.ShaderMaterial({uniforms:us,vertexShader:V,transparent:true,side:2,depthTest:false,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor,fragmentShader:`varying vec2 v;uniform sampler2D H;uniform float o,enc,nt;void main(){float r=texture2D(H,v).r*1.25;vec2 e=smoothstep(vec2(0.),vec2(.06),v)*smoothstep(vec2(0.),vec2(.06),1.-v);r=mix(1.,min(r,1.06),o*e.x*e.y*(1.-.5*nt));gl_FragColor=vec4(vec3(pow(r,enc)),1.);}`}));
  sc.add(sh,sp);return{k,hang,x0:x,y0:y,z0:z,x,y,z:0,vx:0,vy:0,vz:0,tk:t,snd,b,us,sp,sh,rot:0,vr:0,land:0,st:0,w:m.w,h:m.h}});
 const by=k=>it.find(i=>i.k==k);const dyes=[['sofa',0,U.d1],['chairL',1,U.d2],['chairR',1,U.d2],['pouf',2,U.d3]];const ci=[0,0,0],cc=DYE.map(l=>new THREE.Color(l[0]));
 let t0=-1,time=0,full=0,touched=false,grab=null,r={x:0,y:0,w:1,h:1},sz=[1,1],hov=null,nt=0;
 const at=(px,py)=>[r.x+px*r.w,r.y+py*r.h];
 // is the pointer on a visible pixel of this piece? a small copy of its outline answers
 const hit=(i,x,y)=>{const m=i.sp,p=m.position,s=m.scale,dx=x-i.ax,dy=(y-i.ay)*(9/16),c=Math.cos(-i.rot),q=Math.sin(-i.rot),X=i.ax+dx*c-dy*q,Y=i.ay+(dx*q+dy*c)*16/9,a=(X-(p.x-s.x/2))/s.x,b=(Y-(p.y+s.y/2))/-s.y;if(a<0||a>1||b<0||b>1)return false;if(!i.al&&i.us.T.ok){const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i.us.T.value.image,0,0,64,64);i.al=g.getImageData(0,0,64,64).data}return!i.al||i.al[((b*63.9|0)*64+(a*63.9|0))*4+3]>60};
 const ord=()=>[...it].sort((a,b)=>(b.hang==2?-9:b.hang?9:b.y)-(a.hang==2?-9:a.hang?9:a.y));
 const L={it,get lit(){return nt},get started(){return t0>=0},get busy(){return!!grab},get settled(){return full>.98},load(){['e0','e1','en','f','fn'].forEach(n=>tex(n))},
  drop(){t0=time;full=0;touched=false;for(const i of it){i.x=i.x0;i.y=i.y0;i.z=3.2;i.st=0;i.land=0;i.rot=i.vr=0;i.vx=i.vy=i.vz=0}S.blind()},
  light(v,q){nt=v;if(!q)S.lamp()},get hov(){return hov},get grab(){return grab?.i},
  pick(px,py){const[x,y]=at(px,py),o=ord().reverse();for(const i of o)if(i.st&&hit(i,x,y))return i;return null},
  down(px,py){const i=L.pick(px,py);if(!i)return null;if(i.k=='pend'){L.light(nt>.5?0:1);i.vr+=.9;touched=true;return i}if(i.k=='lamp'&&0)return i;const[x,y]=at(px,py);if(i.hang){i.vr+=1.1;touched=true;S.touch('walnut',.5);return null}const[gx,gy]=pj(i.x,i.y,i.z);grab={i,ox:x-gx,oy:y-gy,m:0,x,y,t:time};S.touch(i.snd,.5);return i},
  move(px,py){const[x,y]=at(px,py);if(grab){grab.m+=Math.hypot(x-grab.x,y-grab.y);grab.x=x;grab.y=y;if(grab.m>.006)touched=true;return grab.i}hov=L.pick(px,py);return hov},
  up(){if(!grab)return;const{i,m}=grab;grab=null;if(m<.008){const d=dyes.find(d=>d[0]==i.k);if(d){ci[d[1]]=(ci[d[1]]+1)%DYE[d[1]].length;S.touch('velvet',.9);if(full<.9)i.vz+=.9}else{S.touch(i.snd,.8);i.vz+=.8;touched=true}}},
  step(dt){time+=dt;const T=time-t0,D=calm?.01:1;U.rug.value=t0<0?0:clamp(T/(.55*D));
   for(const i of it){if(t0<0)continue;if(!i.st){if(T>=i.tk*D*1.15){i.st=1;i.vz=-2.5;if(calm)i.z=0}continue}
    if(grab?.i==i){const p=inv(grab.x-grab.ox,grab.y-grab.oy,0);if(p){const tx=clamp(p[0],-3.4,2.9),ty=clamp(p[1],-1.9,2.0),e=1-Math.exp(-dt*16);i.vx=(tx-i.x)*9;i.vy=(ty-i.y)*9;i.x+=(tx-i.x)*e;i.y+=(ty-i.y)*e}i.z+=((i.mv?0:.10)-i.z)*(1-Math.exp(-dt*12));i.vz=0;i.vr+=(-i.rot*120-i.vr*9+clamp(i.vx,-5,5)*.55)*dt;i.rot+=i.vr*dt;continue}
    if(i.z>0||i.vz){i.vz-=15*dt;i.z+=i.vz*dt;if(i.z<=0){i.z=0;const v=-i.vz;if(v>.5){S.thud(Math.min(.8,v*.1));if(!i.land)S.touch(i.snd,.4)}i.land=1;i.vz=v>.9?v*(i.k=='pouf'?.42:i.hang?0:.16):0;i.vr+=(Math.random()-.5)*Math.min(v,6)*(i.k=='pend'?.02:.06)}}
    const fr=Math.exp(-dt*(i.z>0?.4:5));i.vx*=fr;i.vy*=fr;i.x=clamp(i.x+i.vx*dt,-3.4,2.9);i.y=clamp(i.y+i.vy*dt,-1.9,2.0);const kk=i.k=='pend'?9:140;i.vr+=(-i.rot*kk-i.vr*(i.k=='pend'?.7:10))*dt;i.rot+=i.vr*dt}
   const done=t0>=0&&it.every(i=>i.st&&i.z==0&&Math.abs(i.rot)<(i.k=='pend'?.02:.004)&&Math.abs(i.vz)<.01)&&!touched;full+=((done?1:0)-full)*(1-Math.exp(-dt*(done?5:22)));if(!done&&full<.01)full=0;if(done&&full>.995)full=1;
   U.nt.value+=(nt-U.nt.value)*(1-Math.exp(-dt*9));const e=1-Math.exp(-dt*6);cc.forEach((c,j)=>c.lerp(new THREE.Color(DYE[j][ci[j]]),e));U.d1.value.copy(cc[0]);U.d2.value.copy(cc[1]);U.d3.value.copy(cc[2]);for(const[k,j]of dyes)by(k).us.d.value.copy(cc[j])},
  draw(R,rt){r=R;U.R.value.set(R.x,R.y,R.w,R.h);U.full.value=full;gl.render(base,oc);if(full>=1&&!hov)return;if(t0<0)return;cm.left=R.x;cm.right=R.x+R.w;cm.top=R.y;cm.bottom=R.y+R.h;cm.updateProjectionMatrix();let n=0;
   for(const i of ord()){const[b0,b1,b2,b3]=i.b,[gx,gy,s0]=pj(i.x0,i.y0,i.z0),q=pj(i.x,i.y,i.z0+i.z),k=q[2]/s0,f=pj(i.x,i.y,i.z0);const cx=(b0+b2)/2-gx,cy=(b1+b3)/2-gy,vis=i.st&&full<1;i.sp.visible=!!vis;i.sh.visible=!!vis;if(!vis)continue;i.ax=q[0];i.ay=i.hang==2?-.1:i.hang?b1:q[1];if(i.hang==2)i.ax=gx;
    const c=Math.cos(i.rot),s=Math.sin(i.rot),X=q[0]+cx*k-i.ax,Y=(q[1]+cy*k-i.ay)*9/16;i.sp.position.set(i.ax+X*c-Y*s,i.ay+(X*s+Y*c)*16/9,0);i.sp.scale.set((b2-b0)*k,-(b3-b1)*k,1);i.sp.rotation.z=0;
    // turn in real proportions: shear the unit square through the aspect of the picture
    const w=(b2-b0)*k,h=(b3-b1)*k*9/16;i.sp.matrixAutoUpdate=false;i.sp.matrix.set(w*c,h*s,0,i.sp.position.x,w*s*16/9,-h*c*16/9,0,i.sp.position.y,0,0,1,0,0,0,0,1);
    i.sh.position.set(f[0]+cx*k,f[1]+cy*k,0);i.sh.scale.set((b2-b0)*k,-(b3-b1)*k,1);i.us.o.value=1-full;i.us.hv.value+=((hov==i&&full<1?1:0)-i.us.hv.value)*.2;i.sh.material.uniforms.enc.value=rt?2.2:1;i.sh.renderOrder=n++;i.sp.renderOrder=n++;const fo=clamp(1-i.z/1.4);i.sh.material.uniformsNeedUpdate=true;i.fo=fo}
   // shadows first need their own strength
   for(const i of it)if(i.sh.visible){if(i.sh.material.uniforms.o===i.us.o){i.sh.material.uniforms={...i.us,o:u(1),enc:u(1)}}i.sh.material.uniforms.o.value=i.fo*(1-full);i.sh.material.uniforms.enc.value=rt?2.2:1}
   gl.render(sc,cm)}};return L}
