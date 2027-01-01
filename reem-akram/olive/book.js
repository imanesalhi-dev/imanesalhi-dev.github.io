// The book of one sector. It leaves its place on the shelf, turns, opens, and its pages really bend.
import * as THREE from 'three';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const PW=.76,T=.046,CT=.008,FOV=28,Dc=6,HW=2*Dc*Math.tan(FOV*Math.PI/360),TW=1040,TH=Math.round(TW/PW);
// where the photograph sits on the right-hand page (0..1, from the top)
export const PH=[.075,.055,.925,.64];
const COL=['#6d1a1b','#1c3a30','#1a2746','#a5671a','#cdb793'];
export function Book(gl,S,{tween,cats,projects,photoName}){
 const u=v=>({value:v}),tl=new THREE.TextureLoader(),im={};
 const img=n=>im[n]??=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=`i/${n}.webp`});
 const sc=new THREE.Scene(),cm=new THREE.PerspectiveCamera(FOV,1,.1,30);cm.position.z=Dc;const g=new THREE.Group();sc.add(g);
 const LI=`vec3 shade(vec3 c,vec3 n,float sp){n=normalize(n);if(n.z<0.)n=-n;vec3 l=normalize(vec3(-.42,.50,.80));float d=max(dot(n,l),0.);float h=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),40.);return c*(.24+.98*d)+vec3(1.,.95,.86)*h*sp;}`,END='\n#include <colorspace_fragment>\n}';
 // a sheet of paper: th 0 lies right, pi lies left
 const VP=`uniform float th,rise,flat_,w;varying vec2 v;varying vec3 n;varying float s_;
 vec2 at(float s){float K=sin(th);vec2 p=vec2(0.);float a;for(int i=0;i<10;i++){float q=(float(i)+.5)/10.*s;a=th+K*(.95-1.9*q)*.62*(1.-.35*K);p+=vec2(cos(a),sin(a))*s/10.;}float c=abs(cos(th));p.y+=(rise*(1.-exp(-s*15.))+.030*(1.-exp(-s*9.))*exp(-s*2.2)*2.)*(1.-flat_)*c*c+rise*flat_*c*c;return p*vec2(w,1.);}
 void main(){float s=position.x;s_=s;v=uv;vec2 p=at(s),a=at(max(s-.02,0.)),b=at(min(s+.02,1.));vec2 t=normalize(b-a);n=normalMatrix*vec3(-t.y,0.,t.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,position.y,p.y,1.);}`;
 const FP=`uniform sampler2D A,B;uniform float sh,th,hov;varying vec2 v;varying vec3 n;varying float s_;${LI}void main(){bool front=gl_FrontFacing;vec3 c=front?texture2D(A,v).rgb:texture2D(B,vec2(1.-v.x,v.y)).rgb;c=shade(c,n,.03);c*=1.-.46*exp(-s_*17.);c*=1.-sh*.42*smoothstep(1.,.1,s_);c*=1.+hov*.05;gl_FragColor=vec4(c,1.);${END}`;
 const white=new THREE.DataTexture(new Uint8Array([244,239,228,255]),1,1);white.colorSpace=THREE.SRGBColorSpace;white.needsUpdate=true;
 const pg=new THREE.PlaneGeometry(1,1,44,1);pg.translate(.5,0,0);
 const sheet=th=>{const U={th:u(th),rise:u(T*.5),flat_:u(0),w:u(PW),A:u(white),B:u(white),sh:u(0),hov:u(0)};const m=new THREE.Mesh(pg,new THREE.ShaderMaterial({uniforms:U,vertexShader:VP,fragmentShader:FP,side:2}));m.frustumCulled=false;return m};
 const right=sheet(0),left=sheet(Math.PI),leaf=sheet(0);leaf.visible=false;
 const VB='varying vec2 v;varying vec3 n,o;void main(){v=uv;o=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const edge=()=>new THREE.ShaderMaterial({uniforms:{},vertexShader:VB,fragmentShader:`varying vec2 v;varying vec3 n,o;${LI}void main(){float l=.90+.10*sin(o.z*2600.)*.6;gl_FragColor=vec4(shade(vec3(.80,.74,.62)*l,n,0.),1.);${END}`});
 const clothU={C:u(new THREE.Color()),A:u(white),on:u(0)};const cloth=(tx)=>new THREE.ShaderMaterial({uniforms:tx||{C:clothU.C,A:u(white),on:u(0)},vertexShader:VB,side:2,fragmentShader:`uniform vec3 C;uniform sampler2D A;uniform float on;varying vec2 v;varying vec3 n,o;${LI}void main(){vec2 w=o.xy*560.;float wv=.88+.12*sin(w.x)*sin(w.y)+.05*sin(w.x*.31+w.y*.17);vec3 c=C*wv;float sp=.015;if(on>.5){vec4 t=texture2D(A,v);c=mix(c,vec3(.80,.56,.25),t.a);sp=mix(sp,.9,t.a);}gl_FragColor=vec4(shade(c,n,sp),1.);${END}`});
 const box=(w,h,d,m)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 const M=.014,bR=box(PW+M,1+M*2,CT,cloth()),bL=new THREE.Group(),cvM=cloth({C:clothU.C,A:clothU.A,on:u(1)}),bLb=box(PW+M,1+M*2,CT,cloth()),bLf=new THREE.Mesh(new THREE.PlaneGeometry(PW+M,1+M*2),cvM),kR=box(PW*.84,1,T*.5,edge()),kL=box(PW*.84,1,T*.5,edge());
 bR.position.set((PW+M)/2,0,-CT/2);kR.position.set(PW*.58+.001,0,T*.25-.001);bLb.position.set(-(PW+M)/2,0,-CT/2);bLf.position.set(-(PW+M)/2,0,-CT-.0005);bLf.rotation.y=Math.PI;kL.position.set(-PW*.58-.001,0,T*.25-.001);
 const hinge=new THREE.Group();bL.add(bLb,bLf,kL,left);hinge.add(bL);
 // spine: the very photograph that stands on the shelf
 const sg=new THREE.PlaneGeometry(1,1,10,1),spM=new THREE.MeshBasicMaterial({side:2,toneMapped:false}),spine=new THREE.Mesh(sg,spM);spine.frustumCulled=false;
 const soft=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.7),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:u(0)},vertexShader:VB,fragmentShader:`uniform float o;varying vec2 v;varying vec3 n;void main(){vec2 q=abs(v-.5)*2.;float a=smoothstep(1.,.25,q.x)*smoothstep(1.,.35,q.y);gl_FragColor=vec4(0.,0.,0.,a*o);}`}));soft.position.set(.02,-.07,-.05);
 g.add(soft,bR,kR,right,leaf,hinge,spine);
 /* ---- what is printed on the pages ---- */
 const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const paper=()=>{const c=document.createElement('canvas');c.width=TW;c.height=TH;const x=c.getContext('2d');x.fillStyle='#f6f1e6';x.fillRect(0,0,TW,TH);return[c,x]};
 const fit=(x,i,a,b,w,h)=>{const r=i.width/i.height,q=w/h,sw=r>q?i.height*q:i.width,sh=r>q?i.height:i.width/q;x.drawImage(i,(i.width-sw)/2,(i.height-sh)/2,sw,sh,a,b,w,h)};
 const wrap=(x,t,a,b,w,l)=>{let s='';for(const q of t.split(' ')){if(x.measureText(s+q).width>w&&s){x.fillText(s.trim(),a,b);b+=l;s=''}s+=q+' '}x.fillText(s.trim(),a,b);return b+l};
 const made={};const page=(p,side,i,n)=>made[p.id+side]??=(async()=>{const[c,x]=paper(),t=tex(c),I=await img(p.id+(side=='L'?1:0));
  if(side=='L'){if(I)fit(x,I,0,0,TW,TH)}else{const[a,b,d,e]=PH;if(I)fit(x,I,a*TW,b*TH,(d-a)*TW,(e-b)*TH);x.fillStyle='#241a12';x.textBaseline='alphabetic';let fs=92;x.font=`400 ${fs}px Playfair`;while(x.measureText(p.name).width>(d-a)*TW){fs-=4;x.font=`400 ${fs}px Playfair`}x.fillText(p.name,a*TW,TH*.735);x.font='400 34px Inter';x.fillStyle='#5b4a3b';x.fillText(p.kind,a*TW,TH*.772);x.fillStyle='#33271d';wrap(x,p.text,a*TW,TH*.832,(d-a)*TW*.96,48);x.font='400 30px Inter';x.fillStyle='#5b4a3b';x.fillText(`${i+1} of ${n}`,a*TW,TH*.955);x.textAlign='right';x.font='500 36px Inter';x.fillStyle='#241a12';x.fillText('Enter the room',d*TW-64,TH*.955);x.strokeStyle='#241a12';x.lineWidth=3;x.beginPath();x.moveTo(d*TW-46,TH*.955-12);x.lineTo(d*TW-2,TH*.955-12);x.moveTo(d*TW-16,TH*.955-25);x.lineTo(d*TW-2,TH*.955-12);x.lineTo(d*TW-16,TH*.955+1);x.stroke();x.textAlign='left'}
  t.needsUpdate=true;gl.initTexture(t);return t})();
 const foil=(n)=>{const c=document.createElement('canvas');c.width=760;c.height=1000;const x=c.getContext('2d');x.strokeStyle='#fff';x.fillStyle='#fff';x.lineWidth=3;x.strokeRect(46,46,668,908);x.lineWidth=1.5;x.strokeRect(58,58,644,884);x.textAlign='center';x.font='400 96px Playfair';x.fillText(n,380,520);x.font='400 50px Playfair';x.fillText('AR',380,880);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
 let on=false,ci=0,list=[],i=0,st=null,busy=false,W=1,H=1,from=null,pos=0,open=0,zo=0,fl=0,tilt={x:0,y:0},hv=0;
 const set=async j=>{const a=await page(list[j],'L',j,list.length),b=await page(list[j],'R',j,list.length);left.material.uniforms.B.value=a;right.material.uniforms.A.value=b;[j-1,j+1].forEach(q=>list[q]&&(page(list[q],'L',q,list.length),page(list[q],'R',q,list.length)))};
 const P3=new THREE.Vector3(),scr=(x,y,z)=>{P3.set(x,y,z).applyMatrix4(g.matrixWorld).project(cm);return[(P3.x*.5+.5)*W,(.5-P3.y*.5)*H]};
 const BK={get active(){return on},get busy(){return busy},get i(){return i},get n(){return list.length},get list(){return list},get open(){return open},get gap(){return on?ss(.02,.16,pos):0},set hover(v){hv=v},
  prepare(k){const c=cats.findIndex(q=>q[0]==k),l=projects.filter(p=>p.cat==k);l.slice(0,2).forEach((p,j)=>{page(p,'L',j,l.length);page(p,'R',j,l.length)});if(!spT[c])tl.load(`i/sp${c}.webp`,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;spT[c]=t})},
  // rect: where the book stands on screen now {x,y,h,w} in pixels
  async show(k,rect){if(on)return;busy=true;ci=cats.findIndex(q=>q[0]==k);list=projects.filter(p=>p.cat==k);i=0;from=rect;BK.prepare(k);clothU.C.value.set(COL[ci]);clothU.A.value=foil(cats[ci][1]);await Promise.all([set(0),new Promise(r=>{const w=()=>spT[ci]?r():setTimeout(w,30);setTimeout(r,2500);w()})]);spM.map=spT[ci]||null;spM.needsUpdate=true;on=true;pos=open=zo=0;S.book();await tween(1.15,t=>pos=t);S.page(1);await tween(1.25,t=>open=t);busy=false},
  async flip(d){if(busy||!on||!list[i+d])return;busy=true;S.page();const a=i,b=i+d,LU=leaf.material.uniforms,[La,Ra,Lb,Rb]=await Promise.all([page(list[a],'L'),page(list[a],'R'),page(list[b],'L',b,list.length),page(list[b],'R',b,list.length)]);
   if(d>0){LU.A.value=Ra;LU.B.value=Lb;right.material.uniforms.A.value=Rb}else{LU.A.value=Rb;LU.B.value=La;left.material.uniforms.B.value=Lb}leaf.visible=true;
   await tween(1.05,t=>{const q=d>0?t:1-t;LU.th.value=q*Math.PI;fl=Math.sin(q*Math.PI);right.material.uniforms.sh.value=fl*(1-q);left.material.uniforms.sh.value=fl*q},t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2);leaf.visible=false;fl=0;i=b;await set(b);busy=false},
  async enter(cb){if(busy||!on)return;busy=true;S.glide();let did=0;await tween(1.35,t=>{zo=t;if(t>.72&&!did){did=1;cb()}},t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2);busy=false},
  out(){zo=0},
  async close(){if(!on||busy)return;busy=true;S.page(.7);zo=0;await tween(.75,t=>open=1-t);S.book();await tween(.9,t=>pos=1-t);on=false;busy=false},
  drop(){on=false;busy=false;zo=pos=open=0},
  // rectangles of both pages on the screen, for the real buttons that lie over them
  rects(){const a=scr(0,.5,T*.5),b=scr(PW,-.5,T*.5),c=scr(-PW,.5,T*.5),d=scr(0,-.5,T*.5);return{r:[a[0],a[1],b[0],b[1]],l:[c[0],c[1],d[0],d[1]]}},
  render(dt,w,h,mx,my,calm){if(!on)return;W=w;H=h;const as=w/h;cm.aspect=as;cm.updateProjectionMatrix();const e=1-Math.exp(-dt*5);tilt.x+=(my-tilt.x)*e;tilt.y+=(mx-tilt.y)*e;
   const po=as<1,s1=po?Math.min(HW*as*.86/PW,HW*.62):Math.min(HW*.76,HW*as*.86/(PW*2)),x1=po?-PW*.5*s1:0,y1=po?HW*.05:HW*.015;
   const k=ss(0,1,pos),s0=from.h/h*HW/(1+M*2),x0=(from.x/w-.5)*HW*as,y0=(.5-from.y/h)*HW,mid=ss(0,.7,k),rt=ss(.25,1,k),op=ss(0,1,open);
   let s=lerp(s0,s1*(po?.9:.86),mid);s=lerp(s,s1,op);const cx=-PW*.5*s;let x=lerp(x0,lerp(cx,x1,op),mid),y=lerp(y0,y1,mid),ry=(1-rt)*Math.PI/2,rx=0;ry-=(1-op)*rt*.26;
   const f=calm?0:(1-zo)*rt;rx=-.13*rt*(1-zo)-tilt.x*.035*f;ry+=tilt.y*.05*f;
   if(zo>0){const[a,b,c,d]=PH,pw=(c-a)*PW,ph=d-b,z=Math.max(HW*as/pw,HW/ph)*1.1,q=zo;const sz=s*Math.pow(z/s,q),t=(s-sz)/((s-z)||1);const X=-((a+c)/2*PW)*z,Y=-(.5-(b+d)/2)*z;x=lerp(x,X,t);y=lerp(y,Y,t);s=sz}
   g.position.set(x,y,-T*s*zo);g.rotation.set(rx,ry,0);g.scale.setScalar(s);right.material.uniforms.flat_.value=zo;right.material.uniforms.hov.value+=((hv&&!busy?1:0)-right.material.uniforms.hov.value)*e;
   const zh=T*.5;hinge.position.z=zh;hinge.rotation.y=(1-op)*Math.PI;bL.position.z=-zh;
   // cover edge after the turn: the spine joins it to the back board
   const an=(1-op)*Math.PI,ex=-Math.sin(an)*(-CT-zh)*-1,ez=zh+(-CT-zh)*Math.cos(an);const A=sg.attributes.position,bx=0,bz=-CT,L=Math.hypot(ex-bx,ez-bz),sw=from.w/from.h*(1+M*2);for(let r=0;r<2;r++)for(let c=0;c<=10;c++){const t=c/10,ix=r*11+c,bu=Math.sin(t*Math.PI)*L*.16;const wd=lerp(1,Math.max(1,sw/(T+CT*2)),1-rt),zz=lerp(bz,ez,1-t);A.setXYZ(ix,lerp(bx,ex,1-t)-bu-.0015,(r?-.5:.5)*(1+M*2),(zz-zh)*wd+zh)}A.needsUpdate=true;spine.visible=op<.9;
   soft.material.uniforms.o.value=.6*mid*(1-zo);soft.position.x=lerp(PW*.5,0,op);soft.scale.x=lerp(.62,1,op);g.updateMatrixWorld();gl.clearDepth();gl.render(sc,cm)}};
 const spT=[];return BK}
