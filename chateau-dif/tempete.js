import * as THREE from 'three';
/* Cas de tempête : ciel, pluie, houle, embruns, vagues sur le quai et navette qui renonce. Simulation, pas une prévision */
export const PH=[
{t:'Départ incertain',s:'Vent fort de nord-ouest, ciel bas. En vrai, la compagnie annule souvent avant de partir. Ici, on y va pour comprendre pourquoi.'},
{t:'La traversée secouée',s:'La navette tape dans la houle. Le ciel se ferme, Marseille disparaît derrière la brume.'},
{t:'L’approche du quai nord',s:'Le quai n’est qu’à 1,42 m au-dessus du niveau zéro et il fait face au large. Rien ne coupe la houle.'},
{t:'La passerelle ne tient pas',s:'Le bateau monte et descend, le quai ne bouge pas. Regardez l’écart changer : personne ne peut passer.'},
{t:'La vague passe sur le quai',s:'L’eau balaie la dalle puis retombe en cascade. Le seul chemin vers l’île est coupé.'},
{t:'Demi-tour',s:'La navette s’écarte avant de toucher et repart vers Marseille. L’île reste fermée.'},
{t:'Accès fermé',s:'Le dossier compte environ 200 jours de fermeture par an à cause de la météo.'}];
export function tempete({V,scene,U,hAt,S,ferry,cam,ctl,canvas,PPL,SCN,route,routeL,setWeather,setFov,onUI,pr}){
 const G=new THREE.Group();G.visible=false;scene.add(G);const uB={value:0},uP={value:900};
 /* pluie */
 {const n=1500,p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const a=Math.random()*50,b=Math.random()*30,c=Math.random()*50;p.set([a,b,c,a,b,c],i*6);e[i*2+1]=1}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));
  const m=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uW:U.uW,uDay:U.uDay,uStorm:U.uStorm},vertexShader:`attribute float e;uniform float uT;uniform vec2 uW;varying float a;void main(){vec3 s=vec3(50.,30.,50.),v=vec3(uW.x*13.,-21.,uW.y*13.);vec3 q=position+v*uT;q=mod(q-cameraPosition,s)-s*.5+cameraPosition;q-=v*e*.028;float d=distance(q,cameraPosition);a=(1.-e*.7)*smoothstep(25.,10.,d)*smoothstep(.6,2.5,d);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,fragmentShader:`uniform float uDay,uStorm;varying float a;void main(){gl_FragColor=vec4(vec3(.80,.86,.90)*(.12+.88*uDay),a*.34*uStorm);}`}));m.frustumCulled=false;m.renderOrder=6;G.add(m)}
 /* contour du quai nord */
 const Q=[[36,78.1],[40,78.1],[45,76.4],[53,74.4],[51.5,72],[51.5,60.5],[36,61],[30,64],[24,66.4],[21,68.5],[24,72.3],[30,74.9],[33,76.4]];
 const edge=(x,y)=>{let d=1e9,o=false;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],vx=b[0]-a[0],vy=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy)));d=Math.min(d,Math.hypot(x-a[0]-vx*k,y-a[1]-vy*k));if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])o=!o}return o?d:-d};
 const N2='float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.2;}';
 const PER=7.5,un={uT:U.uT,uDay:U.uDay,uStorm:U.uStorm,uB};
 /* la lame qui traverse la dalle */
 {const p=[],E=[],ix=[],st=.55,nx=Math.round(34/st),ny=Math.round(19/st);for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=20+i*st,y=60+j*st;p.push(x,1.47,-y);E.push(edge(x,y))}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if(Math.max(E[a],E[b],E[c],E[d])>0)ix.push(a,b,d,a,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('ed',new THREE.Float32BufferAttribute(E,1));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:un,vertexShader:N2+`attribute float ed;uniform float uT,uB;varying vec3 w;varying float vE,vH;varying float vF;void main(){vec3 p=position;float y=-p.z,x=p.x,cy=fract(uT/${PER}),s=(78.-y)/18.+(n2(vec2(x*.22,floor(uT/${PER})))-.5)*.28,fr=cy*2.1-.15;float k=.55+.45*uB;float cr=exp(-pow((s-fr)/.11,2.))*(1.-smoothstep(.5,1.5,fr))*k;float tr=smoothstep(fr,fr-.25,s)*exp(-max(cy-.25,0.)*3.2)*k;vH=cr;vF=clamp(cr*1.3+tr,0.,1.);p.y+=cr*(.95+.35*n2(vec2(x*.9,uT*2.)))+tr*.07;vE=ed;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:N2+`uniform float uT,uDay,uStorm;varying vec3 w;varying float vE,vH,vF;void main(){float f=fb(w.xz*vec2(.9,.9)+vec2(0.,-uT*1.6)),g=fb(w.xz*3.1+vec2(uT*.4,-uT*2.2));float foam=smoothstep(.62-vF*.42,.80-vF*.30,f*.6+g*.4);vec3 c=mix(vec3(.30,.40,.42),vec3(.93,.95,.95),clamp(foam+vH*.8,0.,1.))*(.10+.72*uDay);float a=vF*(.38+.62*foam)*smoothstep(-.5,.25,vE)*uStorm;gl_FragColor=vec4(c,a);
   #include <colorspace_fragment>
   }`}));m.frustumCulled=false;m.renderOrder=4;G.add(m)}
 /* l'eau qui retombe du quai */
 {const p=[],u=[],ix=[];let l=0;for(let i=9;i<Q.length+5;i++){const a=Q[i%Q.length],b=Q[(i+1)%Q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,o=p.length/3;const O=.16;for(const[q,s]of[[a,0],[b,L]])for(const z of[1.5,-.5]){p.push(q[0]+nx*O*(z<0?2.6:1),z,-(q[1]+ny*O*(z<0?2.6:1)));u.push(l+s,z)}ix.push(o,o+1,o+2,o+1,o+3,o+2);l+=L}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:un,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:N2+`uniform float uT,uDay,uStorm,uB;varying vec2 u;void main(){float c=fract(uT/${PER}),k=smoothstep(.10,.28,c)*exp(-max(c-.3,0.)*2.6)*(.6+.4*uB);float s=n2(vec2(u.x*2.6,3.))*.5+n2(vec2(u.x*9.,u.y*.8+uT*4.2))*.5;gl_FragColor=vec4(vec3(.90,.93,.94)*(.10+.75*uDay),smoothstep(.66-k*.45,.95-k*.35,s)*k*uStorm);
   #include <colorspace_fragment>
   }`}));m.renderOrder=4;G.add(m)}
 /* gerbes d'embruns le long des côtes exposées */
 {const E=[];for(const[x,y,a]of[[24,73,.7],[30,75.5,.9],[36,78.4,1.1],[41,78.2,1.15],[47,76,1],[53,74,.8]])E.push([x,y,a,0]);
  for(let x=-118;x<=128;x+=9.5){if(x>10&&x<58)continue;for(let y=118;y>-40;y-=1)if(hAt(x,y)>-.4){E.push([x,y+1.2,.65+Math.random()*.75,1]);break}}for(let y=52;y>-55;y-=12){for(let x=-158;x<-60;x++)if(hAt(x,y)>-.4){E.push([x-1,y,.7+Math.random()*.7,1]);break}}
  const M=74,n=E.length*M,p=new Float32Array(n*3),r=new Float32Array(n*4),q=new Float32Array(n*4);E.forEach((e,i)=>{const per=e[3]?5.5+Math.random()*4.5:PER,ph=e[3]?Math.random():(1-.02-Math.abs(e[0]-38)*.004);for(let k=0;k<M;k++){const j=i*M+k;p.set([e[0]+(Math.random()-.5)*7,.2,-e[1]+(Math.random()-.5)*2.4],j*3);r.set([Math.random(),Math.random(),Math.random(),Math.random()],j*4);q.set([per,ph,e[2],e[3]],j*4)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('r',new THREE.BufferAttribute(r,4));g.setAttribute('q',new THREE.BufferAttribute(q,4));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...un,uW:U.uW,uP,uFogC:U.uFogC},vertexShader:N2+`attribute vec4 r,q;uniform float uT,uP,uB;uniform vec2 uW;varying float a,sd,fg;void main(){float c=uT/q.x+q.y,k=fract(c),id=floor(c);float pw=q.z*(.55+.75*h2(vec2(id*.37,q.y*9.+q.x)))*(q.w<.5?.72+.6*uB:1.);float t=k*q.x-r.w*.35;vec3 p=position;float vy=(6.+9.*r.x*r.x)*pw,sp=(r.y-.5)*4.6;p.y+=vy*t-3.6*t*t;p.x+=sp*t*.8+uW.x*(2.2*t+1.1*t*t);p.z+=uW.y*(2.2*t+1.1*t*t)+(r.z-.5)*2.*t;float lf=clamp(t/(2.+1.2*r.z),0.,1.);a=t<0.||p.y<-.6?0.:smoothstep(0.,.06,lf)*pow(1.-lf,1.3)*.62;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min((.7+lf*4.4+r.x*1.2)*uP/max(-v.z,1.),420.);a*=smoothstep(2.,9.,-v.z);sd=r.x*40.+r.y*7.;fg=1.-exp(-pow(-v.z*.0008,2.));if(a<=0.)gl_Position=vec4(9.,9.,9.,1.);}`,
   fragmentShader:N2+`uniform float uDay,uStorm;uniform vec3 uFogC;varying float a,sd,fg;void main(){vec2 u=gl_PointCoord*2.-1.;float d=length(u);if(d>1.)discard;float n=fb(gl_PointCoord*3.2+sd);float k=smoothstep(1.,.15,d+(n-.5)*.9);gl_FragColor=vec4(vec3(.88,.91,.92)*(.10+.80*uDay)*(.82+.3*n),k*a*uStorm*(1.-fg*.6));
   #include <colorspace_fragment>
   }`}));m.frustumCulled=false;m.renderOrder=5;G.add(m)}
 /* passerelle du bateau */
 const gw=new THREE.Group(),gm=new THREE.MeshStandardMaterial({color:0xb9b4a6,roughness:.6}),rm=new THREE.MeshStandardMaterial({color:0xd8dcde,roughness:.4,metalness:.4});{const b=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;gw.add(o)};b(1.2,.09,5,0,0,-2.5,gm);for(const s of[-.58,.58]){b(.05,.05,5,s,1,-2.5,rm);for(let i=0;i<5;i++)b(.05,1,.05,s,.5,-.2-i*1.15,rm)}gw.position.set(6,2.3,-2.7);gw.visible=false;ferry.add(gw)}
 /* gens bloqués en haut de la rampe */
 for(const[c,x,y,ry,cl]of[['m1',16.9,56.4,.5,'hips'],['f1',17.7,57.6,.4,'phone'],['m2',18.3,59,.5,'standA'],['f2',16.6,58.1,.6,'talk'],['m1',17.6,55.6,.3,'standA']])PPL.add({set:'tempete',c,p:[x,Math.max(2.6,hAt(x,y)),-y],ry:Math.PI+ry,clip:cl});
 /* houle : même calcul que la mer dessinée */
 const wave=(x,z,t)=>{const F=U.uF.value,wx=U.uW.value.x,wy=U.uW.value.y,D=Math.hypot(x-cam.position.x,z-cam.position.z),f=Math.exp(-D*.0028),dz=Math.max(.06,Math.min(1,-hAt(x,-z)/5));let h=0;for(let k=0;k<5;k++){const a=(k-2)*.42,c=Math.cos(a),s=Math.sin(a),dx=wx*c-wy*s,dy=wx*s+wy*c,L=(9+16*F)*(1+.63*k*(k<3?1:-.21)),w=6.283/L;h+=(.05+F*F*.62)/(1+k*.55)*Math.sin((dx*x+dy*z)*w-t*Math.sqrt(9.8*w)+k*1.7)}return h*f*dz};
 const s1=.965,a1=route.getPointAt(s1),b1=route.getPointAt(.982);
 const IN=new THREE.CatmullRomCurve3([a1,b1,V(66,97,0),V(45.4,88.2,0)],false,'centripetal'),OUT=new THREE.CatmullRomCurve3([V(45.4,88.2,0),V(32,86.5,0),V(17,95,0),V(9,117,0),V(24,146,0),V(82,165,0),V(200,235,0),V(420,370,0)],false,'centripetal'),lI=IN.getLength(),lO=OUT.getLength();
 let on=false,run=false,ph=0,d=0,T0=0,sp=1,wx=false,free=false,K=0,hd=null,gap=0,lo=9,hi=-9,snap=true,sets='';const p=new THREE.Vector3(),g=new THREE.Vector3(),cp=new THREE.Vector3(),tg=new THREE.Vector3(),lk=new THREE.Vector3();
 canvas.addEventListener('pointerdown',()=>{if(on)free=true});canvas.addEventListener('wheel',()=>{if(on)free=true},{passive:true});
 const go=n=>{ph=n;T0=0;free=false;onUI(api)};
 function weather(v){if(v===wx)return;wx=v;G.visible=v;K=v?1:0;U.uStorm.value=K;setWeather(v)}
 function start(n=0){weather(true);on=run=true;d=n<2?20:n<3?0:lI;hd=null;snap=true;sets='';lo=9;hi=-9;gw.visible=true;go(n);if(n>=2)uB.value=0}
 function stop(){if(!on)return;on=run=false;gw.visible=false;uB.value=0;if(SCN.act.has('tempete'))SCN.use(['now']);onUI(api)}
 function tick(dt,t){uP.value=pr()*innerHeight/(2*Math.tan(cam.fov*Math.PI/360));if(!on){if(wx&&SCN.act.size===1&&SCN.act.has('now'))SCN.use(['tempete']);else if(!wx&&SCN.act.has('tempete'))SCN.use(['now']);return}const e=run?dt*sp:0;T0+=e;const L1=routeL*s1;
  if(ph===0){d+=e*14;if(T0>7)go(1)}
  else if(ph===1){d+=e*62;if(d>=L1){d=0;go(2)}}
  else if(ph===2){const r=1-d/lI;d+=e*Math.max(1.3,24*Math.min(1,r*1.6));if(d>=lI-.2){d=lI;go(3)}}
  else if(ph===3){if(T0>17)go(4)}
  else if(ph===4){if(T0>13){d=0;go(5)}}
  else if(ph===5){d+=e*Math.min(26,1.5+T0*1.5);if(T0>20)go(6)}
  else if(ph===6)d=Math.min(lO,d+e*30);
  const near=ph>=2;uB.value+=((ph===4?1:ph===3?.45:.25)-uB.value)*(1-Math.exp(-dt*1.2));
  if(ph<2){const s=Math.min(1,d/routeL);route.getPointAt(s,p);route.getTangentAt(s,g)}else if(ph===2){const s=Math.min(1,d/lI);IN.getPointAt(s,p);IN.getTangentAt(s,g)}else if(ph<5){p.copy(IN.points[3]);IN.getTangentAt(1,g);p.addScaledVector(g,Math.sin(t*.42)*1.3);p.z+=Math.sin(t*.63)*1.1-(ph===3?-1.4:0)}else{const s=Math.min(1,d/lO);OUT.getPointAt(s,p);OUT.getTangentAt(s,g)}
  let h=Math.atan2(-g.z,g.x);if(hd==null)hd=h;let q=h-hd;q-=Math.round(q/6.2832)*6.2832;hd+=q*(1-Math.exp(-dt*1.6*Math.max(1,sp)));
  const c=Math.cos(hd),s=Math.sin(hd),W=(lx,lz)=>wave(p.x+c*lx+s*lz,p.z-s*lx+c*lz,t),bo=W(8,0),st=W(-8,0),le=W(0,3),ri=W(0,-3),m=(bo+st+le+ri)/4;ferry.position.set(p.x,m-.45,p.z);const pit=Math.max(-.24,Math.min(.24,Math.atan2(bo-st,16)*1.15)),rol=Math.max(-.26,Math.min(.26,Math.atan2(le-ri,6)*.55+Math.sin(t*.9)*.05));ferry.rotation.set(-rol,hd,pit,'YXZ');ferry.userData.w.visible=ph<3||ph>4;
  gw.rotation.x=ph===3?-.12+.30*Math.sin(T0*1.05)*Math.sin(T0*.37+1):ph===2?.5:.75;gw.updateWorldMatrix(true,false);g.set(0,0,0).applyMatrix4(gw.matrixWorld);gap=g.y-1.42;if(ph===3||ph===4){lo=Math.min(lo,gap);hi=Math.max(hi,gap)}
  const k=ph<2||(ph===2&&d<lI*.35)?'now':'tempete';if(k!==sets){sets=k;SCN.use([k])}
  /* caméra */
  if(!free){let f=46,v=2.2;if(ph<2){const D=ph?40:46;cp.set(p.x-c*D+s*9,8.5+m*.5+Math.sin(t*1.3)*.5,p.z+s*D+c*9);tg.set(p.x+c*12,4.5+m*.6,p.z-s*12)}
   else if(ph===2){V2(cp,74,70,6.4);tg.copy(p).setY(3)}
   else if(ph===3){V2(cp,24.5,64.6,5.6);tg.copy(p).lerp(V(43,78,1.4),.45).setY(2.6);f=44}
   else{V2(cp,25.5,62.2,17.5);if(ph===4)tg.copy(innerWidth<861?V(40.5,81,1):V(42.5,76.5,1));else tg.copy(p).lerp(V(41,77,1.5),Math.max(.25,1-T0/12)).setY(2);f=ph===4?58:54}
   setFov(innerWidth<861?f+20:f);if(snap||T0<.06){cam.position.copy(cp);lk.copy(tg);snap=false}else{cam.position.lerp(cp,1-Math.exp(-dt*v*Math.max(1,sp)));lk.lerp(tg,1-Math.exp(-dt*3*Math.max(1,sp)))}ctl.target.copy(lk)}}
 const V2=(o,x,y,z)=>o.copy(V(x,y,z));
 const api={start,stop,tick,weather,PH,get on(){return on},get run(){return run},get ph(){return ph},get sp(){return sp},get wx(){return wx},get gap(){return gap},get span(){return[lo,hi]},pause(){run=!run;onUI(api)},setSp(v){sp=v;onUI(api)},go:n=>start(n),prog:()=>ph===0?.02:ph===1?.03+.5*Math.min(1,d/(routeL*s1)):[0,0,.55+.15*d/lI,.70+.1*Math.min(1,T0/17),.8+.08*Math.min(1,T0/13),.88+.12*Math.min(1,T0/20),1][ph],set(v,x){ph=v;T0=x;free=false;snap=true;if(v===2)d=lI*.7;onUI(api)}};return api}
