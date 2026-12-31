import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {people} from './figures.js?v=3';
import {scenes,LOC} from './scenes.js?v=3';
import {visite} from './visite.js?v=3';
import {tempete} from './tempete.js?v=3';
import {CH,VIEWS,LABELS,LAYERS,GAB,GR} from './content.js?v=3';

const $=s=>document.querySelector(s),mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const small=matchMedia('(max-width:860px)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const step=(t,p)=>{$('#ltx').textContent=t;$('#lbar').style.width=p+'%';return new Promise(r=>setTimeout(r,16))};
const V=(x,y,z)=>new THREE.Vector3(x,z,-y);              // site (est, nord, NGF) -> scène

/* ---------- données ---------- */
function bin(o){const s=atob(o.b64),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);o.b64=null;const b=u.buffer;
  return {idx:o.idx,f32:a=>new Float32Array(b,a[0],a[1]),u32:a=>new Uint32Array(b,a[0],a[1]),i16:a=>new Int16Array(b,a[0],a[1]),u16:a=>new Uint16Array(b,a[0],a[1]),i8:a=>new Int8Array(b,a[0],a[1]),u8:a=>new Uint8Array(b,a[0],a[1])}}
await step('Lecture du relevé topographique',12);
const MD=bin(window.MODEL);await step('Lecture de Marseille et du Frioul',24);
const CT=bin(window.CITY),AN=bin(window.ANA);

const canvas=$('#c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
let PR=Math.min(devicePixelRatio||1,small?1.4:1.75);renderer.setPixelRatio(PR);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.localClippingEnabled=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,1,60000);
const ctl=new OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.dampingFactor=.07;ctl.minDistance=1.1;ctl.maxDistance=11000;ctl.maxPolarAngle=2.2;ctl.zoomToCursor=true;ctl.zoomSpeed=.9;

const S={h:10.2,day:1,wind:0,force:.45,mode:'voir',layer:null,cut:0,cutv:0,night:0,light:true,labels:true};
/* ---------- uniforms partagés ---------- */
const U={uStorm:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color(1,1,1)},uT:{value:0},uDay:{value:1},uDusk:{value:0},uNight:{value:0},uW:{value:new THREE.Vector2(1,0)},uF:{value:.4},uHaze:{value:.00012},uFogC:{value:new THREE.Color()},uCloud:{value:.25}};
const SKY=`
uniform vec3 uSun;uniform float uDay,uDusk,uCloud,uT,uStorm;uniform vec2 uW;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
vec3 skyBase(vec3 d){
  float h=max(d.y,0.);vec3 zen=mix(vec3(.0035,.007,.020),vec3(.060,.185,.50),uDay),hor=mix(vec3(.012,.020,.042),vec3(.50,.66,.84),uDay);
  float az=dot(normalize(d.xz+vec2(1e-4,2e-4)),normalize(uSun.xz+vec2(1e-4,2e-4)))*.5+.5;az=clamp(az,0.,1.);
  hor+=uDusk*mix(vec3(.16,.09,.16),vec3(.95,.36,.06),pow(az,2.5));zen+=uDusk*vec3(.05,.03,.08);
  vec3 c=mix(hor,zen,pow(h,.42));float m=max(dot(d,uSun),0.);
  c+=(vec3(1.,.86,.66)*pow(m,7.)*.10+vec3(1.,.9,.75)*pow(m,90.)*.5)*(uDay+uDusk)*(1.-uStorm);c=mix(c,vec3(.30,.345,.375)*mix(.05,1.,uDay)*(1.-.35*pow(h,.6)),uStorm*.92);return clamp(c,vec3(0.),vec3(12.));}
vec3 sky(vec3 d){vec3 c=skyBase(d);if(d.y>.02){vec2 p=d.xz/(d.y+.12)*1.4;p-=uW*uT*.004;float w=fbm(p*vec2(1.,1.)+fbm(p*1.7)*.8);float k=smoothstep(1.-uCloud*.75,1.05,w+.22)*smoothstep(.02,.22,d.y);
  c=mix(c,mix(vec3(.02,.025,.04),vec3(.96,.95,.95)+uDusk*vec3(.3,-.1,-.25),clamp(uDay+uDusk*.6,0.,1.)),k*.72*(1.-uStorm));if(uStorm>.01){vec2 q=d.xz/(d.y+.16)*.9-uW*uT*.02;float z=fbm(q*1.3+fbm(q*2.6)*1.1);c*=mix(1.,mix(.52,1.42,smoothstep(.25,.75,z)),uStorm*smoothstep(.03,.25,d.y));}}return c;}`;
const sky=new THREE.Mesh(new THREE.SphereGeometry(30000,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;gl_Position.z*=.99999;}`,
  fragmentShader:SKY+`varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=sky(v);float m=dot(v,uSun);c+=smoothstep(.99985,.99995,m)*vec3(14.,11.,8.)*uDay*(1.-uStorm);
  if(uDay<.4&&v.y>0.){vec2 g=floor(v.xz/(v.y+1.)*520.);float s=h21(g);c+=step(.9975,s)*(.4+.6*sin(uT*2.+s*900.))*(1.-uDay*2.5)*.55*smoothstep(0.,.3,v.y);}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
scene.fog=new THREE.FogExp2(0xbfd4e6,.00012);
const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(small?2048:4096,small?2048:4096);sun.shadow.bias=-.00025;sun.shadow.normalBias=.12;scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xbcd6f2,0x8d8069,.55);scene.add(hemi);
const pm=new THREE.PMREMGenerator(renderer),envS=new THREE.Scene();{const m=sky.material.clone();m.uniforms=U;m.fragmentShader=SKY+`varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=v.y>0.?skyBase(v):mix(skyBase(vec3(v.x,.02,v.z))*.7,vec3(.16,.17,.16)*(uDay+.03),smoothstep(0.,-.25,v.y));c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.5)*vec3(1.03,1.,.97);if(!(c.r>=0.&&c.g>=0.&&c.b>=0.&&c.r+c.g+c.b<60.))c=vec3(.25,.30,.36)*(uDay+.05);gl_FragColor=vec4(c,1.);}`;m.vertexShader=`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;envS.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),m))}
let envRT=null,envAt=-9;
const ePx=new Uint16Array(4*64);let envOK=null;
function envBad(r){try{for(const[x,y]of[[8,8],[r.width>>2,r.height>>1],[r.width>>1,r.height>>2],[r.width-40,r.height-24]]){renderer.readRenderTargetPixels(r,x,y,8,8,ePx);for(const v of ePx)if((v&0x7c00)===0x7c00)return true}}catch(e){}return false}
function envUpdate(){const r=pm.fromScene(envS,0,.1,100);if(envRT&&envBad(r)){r.dispose();return}if(envRT)envRT.dispose();envRT=r;scene.environment=r.texture}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();hint('La carte graphique s’est interrompue. La maquette se recharge…');setTimeout(()=>location.reload(),1500)});

/* ---------- textures ---------- */
await step('Pierre, rocher et prises de vue aériennes',38);
const TL=new THREE.TextureLoader(),aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const tex=(f,srgb,rep=true)=>new Promise((ok,no)=>TL.load(f,t=>{if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;ok(t)},undefined,()=>no(new Error(f))));
const T={};await Promise.all([['rubble',1],['rubble_n'],['rubble2',1],['rubble2_n'],['ashlar',1],['ashlar_n'],['rock',1],['rock_n'],['paving',1],['paving_n'],['tile',1],['tile_n'],['ortho',1,1],['sea',1,1]].map(async([n,s,c])=>{T[n]=await tex(n+'.jpg',s,!c)}));

/* ---------- matériaux ---------- */
const clipH=new THREE.Plane(new THREE.Vector3(0,-1,0),999),clipV=new THREE.Plane(new THREE.Vector3(-1,0,0),9999);
const TINT={value:new THREE.Color(0,0,0)};
function stone(o){
  const m=new THREE.MeshStandardMaterial({map:o.map||null,normalMap:o.n||null,color:o.c??0xffffff,roughness:o.r??.93,metalness:o.m??0,envMapIntensity:o.e??.75});
  if(o.map){o.map=o.map.clone();o.map.repeat.set(1/o.sx,1/o.sy);m.map=o.map;if(o.n){m.normalMap=o.n.clone();m.normalMap.repeat.copy(o.map.repeat);m.normalScale.setScalar(o.ns??1)}}
  m.userData.m2=o.map2;m.userData.tint={value:new THREE.Vector4(0,0,0,0)};m.userData.glow={value:o.glow??0};
  if(o.clip){m.clippingPlanes=[clipH,clipV];m.clipShadows=true;m.side=THREE.DoubleSide;m.shadowSide=THREE.FrontSide}
  m.onBeforeCompile=s=>{if(o.hole)s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
{vec2 q=vWp.xz-vec2(${o.hole[0].toFixed(3)},${o.hole[1].toFixed(3)});if(dot(q,q)<1.16&&vWp.y>28.04&&vWp.y<35.6)discard;}`);s.uniforms.uTint=m.userData.tint;if(o.map2)s.uniforms.tM2={value:o.map2};s.uniforms.uGlow=m.userData.glow;s.uniforms.uNight=U.uNight;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;varying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vAo;varying vec3 vWp;varying vec3 vWn;uniform vec4 uTint;${o.map2?'uniform sampler2D tM2;':''}uniform float uGlow,uNight;
float q21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float qn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(q21(i),q21(i+vec2(1,0)),f.x),mix(q21(i+vec2(0,1)),q21(i+vec2(1,1)),f.x),f.y);}
float q3(vec3 p){return (qn(p.xy)+qn(p.yz+7.)+qn(p.zx+13.))/3.;}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
    ${o.map&&!o.plain?`{float a=q3(vWp*.16),b=q3(vWp*.55+4.),c=q3(vWp*vec3(1.1,.10,1.1));vec2 k=vMapUv*.37+vec2(.31,.17);vec3 alt=texture2D(map,k).rgb;
    diffuseColor.rgb=mix(diffuseColor.rgb,alt*diffuseColor.rgb/(dot(diffuseColor.rgb,vec3(.333))+.02)*1.02,smoothstep(.42,.62,b)*.45);
    ${o.map2?`vec3 m2=texture2D(tM2,vMapUv*vec2(${(o.sx/6.7).toFixed(3)},${(o.sy/4.6).toFixed(3)})).rgb*vec3(1.05,.99,.90);diffuseColor.rgb=mix(diffuseColor.rgb,m2,smoothstep(.36,.62,a*.55+b*.45)*.72+.12);`:''}
    {float nr=1.-smoothstep(3.,11.,length(cameraPosition-vWp));if(nr>0.){float g=dot(texture2D(map,vMapUv*4.3+.17).rgb,vec3(.333))*.6+dot(texture2D(map,vMapUv.yx*11.+.4).rgb,vec3(.333))*.4;diffuseColor.rgb*=mix(1.,.45+g*1.35,nr*.8);}}
    diffuseColor.rgb*=mix(.80,1.16,a)*mix(.90,1.07,b);
    float st=smoothstep(.56,.85,c)*(1.-abs(vWn.y))*.26;diffuseColor.rgb*=1.-st*vec3(.75,.85,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.93,.82),smoothstep(.5,.75,q3(vWp*.09+9.))*.7);
    float up=smoothstep(.75,.95,vWn.y);diffuseColor.rgb*=1.-up*.10*smoothstep(.45,.7,b);}`:''}
    diffuseColor.rgb=mix(diffuseColor.rgb,uTint.rgb*(dot(diffuseColor.rgb,vec3(.333))*1.1+.25),uTint.a);`)
    .replace('#include <aomap_fragment>',`{float a=mix(.17,1.,pow(max(vAo,0.),1.15));reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a;reflectedLight.directDiffuse*=mix(.72,1.,vAo);}
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.56,.24)*uGlow*uNight*(exp(-max(vWp.y-22.,0.)/8.5)*1.5+.10)*(1.-smoothstep(.5,.9,vWn.y))*mix(.35,1.,vAo)*step(20.,vWp.y)*step(vWp.x,90.);`)
    .replace('#include <opaque_fragment>',`#include <opaque_fragment>
    ${o.clip?'if(!gl_FrontFacing){gl_FragColor=vec4(vec3(.30,.028,.035)*(.55+.45*uTint.a+.45),1.);}':''}`)};
  m.customProgramCacheKey=()=>(o.map?'m':'')+(o.plain?'p':'')+(o.clip?'c':'')+(o.map2?'2':'')+(o.n?'n':'');
  return m}
const MT={
 castle:stone({hole:[-85.3+.9873*9.5-.1588*10.1,12.25-.1588*9.5-.9873*10.1],map:T.rubble2,map2:T.rubble,n:T.rubble2_n,sx:8.6,sy:4.7,ns:.62,clip:1,glow:1,c:0xf6efe6}),
 ashlar:stone({map:T.ashlar,n:T.ashlar_n,sx:5.4,sy:4.2,ns:1,clip:1,glow:1,c:0xf4e6da}),
 paving:stone({map:T.paving,n:T.paving_n,sx:5.5,sy:5.5,ns:.8,clip:1}),
 wall:stone({map:T.rubble,n:T.rubble_n,sx:6.7,sy:4.6,ns:.8,glow:.35}),
 concrete:stone({map:T.rubble,n:T.rock_n,sx:17,sy:12,ns:.3,c:0xd2c8b8}),
 plaster:stone({map:T.rubble,sx:9,sy:9,c:0xf0d9ba,glow:.5}),rubwall:stone({map:T.rubble,n:T.rubble_n,sx:6.7,sy:4.6,c:0xf0e2d2,glow:.5}),
 tile:stone({map:T.tile,n:T.tile_n,sx:1.8,sy:1.8,ns:1.2,plain:1}),white:stone({c:0xe6e2d8}),trim:stone({c:0xcdb79c}),shutter:stone({c:0xa7b0ae}),
 sheet:stone({c:0x9b978c,r:.6}),reddoor:stone({c:0x7c1f27,r:.6,clip:1}),planks:stone({map:T.paving,sx:9,sy:1.4,c:0x9a7a5a,plain:1}),iron:stone({c:0x3a342e,r:.55,m:.5,clip:1}),
 glass:stone({c:0x1c2a30,r:.12,m:.2,e:1.4}),red:stone({c:0xb3202a,r:.45}),lamp:stone({c:0xfff2cc,r:.2})};
const site=new THREE.Group(),chateau=new THREE.Group(),picks=[];scene.add(site);site.add(chateau);
await step('Maçonneries',52);
for(const[k,g]of Object.entries(MD.idx)){if(!g.p)continue;
  const P=MD.i16(g.p),n=P.length/3,p=new Float32Array(n*3),Nn=MD.i8(g.n),nn=new Int8Array(n*4),uvs=MD.i16(g.u),uv=new Float32Array(n*2);
  for(let i=0;i<n;i++){p[i*3]=P[i*3]*.005;p[i*3+1]=P[i*3+2]*.005;p[i*3+2]=-P[i*3+1]*.005;nn[i*4]=Nn[i*4];nn[i*4+1]=Nn[i*4+2];nn[i*4+2]=-Nn[i*4+1];uv[i*2]=uvs[i*2]*.01;uv[i*2+1]=uvs[i*2+1]*.01}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.setAttribute('ao',new THREE.BufferAttribute(MD.u8(g.a),1,true));G.setIndex(new THREE.BufferAttribute(MD.u32(g.i),1));
  const m=new THREE.Mesh(G,MT[k]||MT.white);m.castShadow=!['glass','lamp'].includes(k);m.receiveShadow=true;m.name=k;(['castle','ashlar','paving','reddoor','iron','planks'].includes(k)?chateau:site).add(m);if(k!=='iron')picks.push(m)}

/* ---------- terrain ---------- */
await step('Rocher de l’île',62);
const TR=MD.idx.terrain,ZZ=MD.u16(TR.z),AOo=MD.u8(TR.a);
const hAt=(x,y)=>{let i=(x-TR.x0)/TR.s,j=(y-TR.y0)/TR.s;if(i<0||j<0||i>=TR.w-1||j>=TR.h-1)return -20;const a=i|0,b=j|0;i-=a;j-=b;const q=b*TR.w+a;return ((ZZ[q]*(1-i)+ZZ[q+1]*i)*(1-j)+(ZZ[q+TR.w]*(1-i)+ZZ[q+TR.w+1]*i)*j)/800-30};
let terr;{const w=TR.w,h=TR.h,p=new Float32Array(w*h*3);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=j*w+i;p[q*3]=TR.x0+i*TR.s;p[q*3+1]=ZZ[q]/800-30;p[q*3+2]=-(TR.y0+j*TR.s)}
 const I=[];for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;if(Math.max(ZZ[a],ZZ[b],ZZ[c],ZZ[d])<21600)continue;I.push(a,b,d,a,d,c)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));G.computeVertexNormals();G.setAttribute('ao',new THREE.BufferAttribute(AOo,1,true));
 const m=new THREE.MeshStandardMaterial({roughness:.96,envMapIntensity:.7});m.userData.ov={value:null};m.userData.ovA={value:0};m.userData.ct={value:0};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tO:{value:T.ortho},tR:{value:T.rock},tN:{value:T.rock_n},tV:m.userData.ov,uV:m.userData.ovA,uCt:m.userData.ct,uB:{value:new THREE.Vector4(-135,-90,300,180)},uG:{value:new THREE.Vector4(-160,-120,345,235)}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;varying vec3 vWp,vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;vWp=position;vWn=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vAo;varying vec3 vWp,vWn;uniform sampler2D tO,tR,tN,tV;uniform float uV,uCt;uniform vec4 uB,uG;vec3 gN;`)
  .replace('#include <map_fragment>',`vec2 p=vec2(vWp.x,-vWp.z);vec3 N=normalize(vWn);vec2 uo=(p-uB.xy)/uB.zw;vec3 o=texture2D(tO,clamp(uo,.001,.999)).rgb;
  vec3 w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;const float k=.085;
  vec3 rx=texture2D(tR,vec2(p.y,vWp.y)*k).rgb,ry=texture2D(tR,p*k).rgb,rz=texture2D(tR,vec2(p.x,vWp.y)*k).rgb;vec3 rk=(rx*w.x+ry*w.y+rz*w.z);
  float steep=smoothstep(.90,.60,N.y);vec3 d1=texture2D(tR,p*.42).rgb;float l1=dot(d1,vec3(.333))*.62+dot(texture2D(tR,p.yx*1.37).rgb,vec3(.333))*.38;
  vec3 c=o*vec3(.90,.885,.86)*mix(.95,.28+l1*1.45,.80*smoothstep(260.,20.,length(cameraPosition-vWp)));c=mix(c,rk*mix(vec3(1.),o/(dot(o,vec3(.333))+.05),.22)*1.0,steep*.82);
  float wl=vWp.y+sin(p.x*.7)*.15+sin(p.y*1.1)*.12;c=mix(c,c*vec3(.95,.74,.36)*.78,smoothstep(1.5,.7,wl)*.75);c*=mix(.42,1.,smoothstep(.15,.75,wl));
  if(uCt>0.){float z=vWp.y;float f=abs(fract(z-.5)-.5)/fwidth(z),g=abs(fract(z/5.-.5)-.5)/fwidth(z/5.);c=mix(c,vec3(.02,.05,.07),max((1.-min(f,1.))*.55,(1.-min(g/1.6,1.))*.95)*uCt*step(.4,z));}
  if(uV>0.){vec4 v=texture2D(tV,(p-uG.xy)/uG.zw);v.rgb=pow(v.rgb,vec3(1.9));c=mix(c,v.rgb*(.45+dot(c,vec3(.333))*1.1),v.a*uV);}
  diffuseColor.rgb=c;vec3 n1=texture2D(tN,p*.42).xyz*2.-1.,n2=texture2D(tN,p*k).xyz*2.-1.,n3=texture2D(tN,vec2(mix(p.x,p.y,step(w.z,w.x)),vWp.y)*k).xyz*2.-1.;
  gN=normalize(N+vec3(n1.x*.35+n2.x*.4,0.,-(n1.y*.35+n2.y*.4))*w.y*.8+(w.x>w.z?vec3(0.,n3.y,-n3.x):vec3(n3.x,n3.y,0.))*steep*.7);`)
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')
  .replace('#include <aomap_fragment>','{float a=mix(.12,1.,vAo);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a;reflectedLight.directDiffuse*=mix(.75,1.,vAo);}')};
 terr=new THREE.Mesh(G,m);terr.castShadow=terr.receiveShadow=true;terr.name='terrain';site.add(terr);picks.push(terr)}

/* ---------- végétation ---------- */
const img=T.ortho.image,oc=document.createElement('canvas');oc.width=750;oc.height=450;const ox=oc.getContext('2d',{willReadFrequently:true});ox.drawImage(img,0,0,750,450);const OD=ox.getImageData(0,0,750,450).data;
const oAt=(x,y)=>{const i=clamp(((x+135)/300*750)|0,0,749),j=clamp(((90-y)/180*450)|0,0,449),q=(j*750+i)*4;return[OD[q]/255,OD[q+1]/255,OD[q+2]/255]};
function card(kind){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let r=5;const R=()=>(r=(r*16807)%2147483647)/2147483647;
 if(kind==='g'){for(let i=0;i<95;i++){const x=20+R()*216,h=90+R()*150,b=(R()-.5)*90;g.strokeStyle=`rgb(${190+R()*60|0},${195+R()*60|0},${140+R()*70|0})`;g.lineWidth=2+R()*3;g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x+b*.2,256-h*.6,x+b,256-h);g.stroke()}}
 else{const B=[];for(let i=0;i<17;i++){const a=R()*3.3-.08,q=.25+R()*.75;B.push([128+Math.cos(a)*q*92,206-Math.sin(a)*q*138,16+R()*26])}for(let i=0;i<2100;i++){const b=B[i%17],a=R()*6.283,q=Math.sqrt(R())*b[2],x=b[0]+Math.cos(a)*q*1.25,y=b[1]+Math.sin(a)*q,l=.34+.5*(1-y/256)+R()*.34;g.fillStyle=`rgb(${205*l|0},${216*l|0},${165*l|0})`;g.beginPath();g.ellipse(x,y,2.4+R()*4,1.6+R()*2,R()*3,0,7);g.fill()}g.strokeStyle='rgb(95,80,60)';g.lineWidth=3;for(const b of B){g.beginPath();g.moveTo(128,256);g.quadraticCurveTo(128+(b[0]-128)*.3,220,b[0],b[1]);g.stroke()}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function sway(m,k){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.uT,uW:U.uW,uF:U.uF});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uF;uniform vec2 uW;').replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec3 o=vec3(instanceMatrix[3]);float g=sin(uT*(2.+uF*5.)+dot(o.xz,uW)*-.35+o.x*.7)*.5+.5;float g2=sin(uT*7.+o.z*3.)*.12;float b=position.y*position.y*${k}*(uF*(.45+g*.85)+g2*uF);mat3 im=mat3(instanceMatrix);vec3 dw=vec3(uW.x,-.25*b,uW.y)*b;transformed+=transpose(im)*dw/dot(im[0],im[0]);}`).replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(position.x*.55,1.,position.z*.55));');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}}
const cross=(n,w,h)=>mergeGeometries([...Array(n)].map((_,i)=>new THREE.PlaneGeometry(w,h).translate(0,h/2,0).rotateY(i*Math.PI/n)));
const vg=MD.idx.veg,VD=MD.i16(vg.d),O4=new THREE.Object3D(),col=new THREE.Color();
const mkV=(kind,geo,k,scale)=>{const id=[];for(let i=0;i<vg.n;i++)if(VD[i*5+4]===kind)id.push(i);const m=new THREE.MeshStandardMaterial({map:card(kind?'s':'g'),alphaTest:.42,side:THREE.DoubleSide,roughness:1,envMapIntensity:.6});sway(m,k);
 const I=new THREE.InstancedMesh(geo,m,id.length);id.forEach((q,i)=>{const x=VD[q*5]/100,y=VD[q*5+1]/100,z=VD[q*5+2]/100,s=VD[q*5+3]/1000*scale;O4.position.copy(V(x,y,z-.03));O4.rotation.set(0,(q*2.399)%6.28,0);O4.scale.set(s*(1+.3*Math.sin(q)),s*(.8+.3*Math.cos(q*3)),s);O4.updateMatrix();I.setMatrixAt(i,O4.matrix);const c=oAt(x,y);col.setRGB(clamp(c[0]*1.16+.09,0,1),clamp(c[1]*1.18+.09,0,1),clamp(c[2]*.98+.05,0,1),THREE.SRGBColorSpace);I.setColorAt(i,col)});I.receiveShadow=true;I.castShadow=!!kind;I.frustumCulled=false;site.add(I);return I};
const grass=mkV(0,cross(3,1.1,1),.55,1.3),shrub=mkV(1,mergeGeometries([0,1,2,3,4].map(i=>new THREE.PlaneGeometry(1.9-i*.12,1.3-i*.08).translate(0,.62,0).rotateX((i%2?1:-1)*.22).rotateY(i*.68).translate(Math.cos(i*2.4)*.16,0,Math.sin(i*2.4)*.16))),.16,1);
{const pines=[[-26.5,-27,18.7,3.1],[-29.5,-29.5,18.6,2.8],[-24,-31,17.4,2.4],[-53.6,14.5,20.9,1.75],[-52.8,12.6,20.9,1.45]],m=new THREE.MeshStandardMaterial({map:card('s'),alphaTest:.4,side:THREE.DoubleSide,roughness:1});sway(m,.02);const I=new THREE.InstancedMesh(cross(5,1.7,1.35),m,pines.length*14);let k=0;for(const[x,y,z,s]of pines)for(let i=0;i<14;i++){const a=i*2.4,r=s*.42*Math.sqrt(i/14);O4.position.copy(V(x+Math.cos(a)*r,y+Math.sin(a)*r,z+s*.15+((i*7)%5)*.14*s));O4.rotation.set((i%3-1)*.25,a,0);O4.scale.setScalar(s*(.62+.05*(i%4)));O4.updateMatrix();I.setMatrixAt(k,O4.matrix);col.setRGB(.42+.03*(i%4),.5+.03*(i%3),.26);I.setColorAt(k++,col)}I.castShadow=I.receiveShadow=true;I.frustumCulled=false;site.add(I)}

/* ---------- Marseille & Frioul ---------- */
await step('Marseille, le Vieux-Port, le Frioul',74);
const city=new THREE.Group();scene.add(city);const swap=a=>{for(let i=0;i<a.length;i+=3){const y=a[i+1];a[i+1]=a[i+2];a[i+2]=-y}return a};
const landM=new THREE.MeshStandardMaterial({roughness:1,envMapIntensity:.6});landM.onBeforeCompile=s=>{s.uniforms.tR={value:T.rock};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position;vWn=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;uniform sampler2D tR;\n'+SKY.match(/float h21[\s\S]*?float fbm[^\n]*/)[0]).replace('#include <map_fragment>',`vec2 p=vWp.xz;float a=fbm(p*.004),b=fbm(p*.021+5.),d=fbm(p*.11);vec3 r=texture2D(tR,p*.006).rgb*.55+texture2D(tR,p*.045).rgb*.45;
 float urb=smoothstep(8200.,5200.,length(p-vec2(3700.,-1200.)))*step(900.,p.x)*smoothstep(230.,120.,vWp.y);vec3 g=mix(vec3(.085,.115,.055),vec3(.16,.165,.085),b);vec3 rock=r*vec3(.95,.93,.88)*.86;float bare=smoothstep(.36,.62,a*.5+b*.35+d*.25+(1.-normalize(vWn).y)*.9+smoothstep(60.,300.,vWp.y)*.10);
 vec3 c=mix(g,rock,bare);c=mix(c,mix(vec3(.30,.275,.24),vec3(.13,.15,.085),smoothstep(.45,.62,b)),urb*.85);{float vp=smoothstep(620.,420.,length(p-vec2(3420.,-1760.)))*smoothstep(3.6,2.6,vWp.y);vec2 g=vec2(dot(p,vec2(.99,-.14)),dot(p,vec2(.14,.99)))/vec2(1.9,1.25);g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);float j=smoothstep(.485,.465,max(f.x,f.y));vec3 s=vec3(.40,.375,.335)*(.82+.3*h21(floor(g)))*mix(.72,1.,mix(j,1.,smoothstep(.15,.5,fwidth(g.x))));c=mix(c,s,vp);}c=mix(c,vec3(.42,.38,.32),smoothstep(4.,2.2,vWp.y)*.8*step(620.,length(p-vec2(3420.,-1760.))));diffuseColor.rgb=c;`)};
const addLand=(g,f=1)=>{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(swap(CT.f32(g.p)),3));G.setIndex(new THREE.BufferAttribute(CT.u32(g.i),1));G.computeVertexNormals();const m=new THREE.Mesh(G,landM);city.add(m);return m};
const mainLand=addLand(CT.idx.main),pRay=new THREE.Raycaster(),pz=(x,y)=>{pRay.set(new THREE.Vector3(x,90,-y),new THREE.Vector3(0,-1,0));const h=pRay.intersectObject(mainLand,false)[0];return h?Math.max(h.point.y,2.02):2.05};CT.idx.isl.forEach(g=>addLand(g));
{const p=[],ix=[];for(const s of CT.idx.skirt){const a=CT.f32(s),n=a.length/2;for(let i=0;i<n-1;i++){const b=p.length/3;for(const[q,z]of[[i,2.05],[i,-4],[i+1,2.05],[i+1,-4]])p.push(a[q*2],z,-a[q*2+1]);ix.push(b,b+1,b+2,b+1,b+3,b+2)}}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(ix);G.computeVertexNormals();city.add(new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:0xa39880,roughness:1,side:THREE.DoubleSide})))}
{const n=CT.idx.B.n,D=CT.f32(CT.idx.B.d),P=[],K=[];const q=(a,b,c,d,k)=>{for(const v of[a,b,c,a,c,d]){P.push(...v);K.push(k)}},t=(a,b,c,k)=>{for(const v of[a,b,c]){P.push(...v);K.push(k)}};
 const x=.5;q([-x,0,x],[x,0,x],[x,1,x],[-x,1,x],0);q([x,0,-x],[-x,0,-x],[-x,1,-x],[x,1,-x],0);q([x,0,x],[x,0,-x],[x,1,-x],[x,1,x],1);q([-x,0,-x],[-x,0,x],[-x,1,x],[-x,1,-x],1);
 q([-x,1,x],[x,1,x],[x,2,0],[-x,2,0],2);q([x,1,-x],[-x,1,-x],[-x,2,0],[x,2,0],3);t([x,1,x],[x,1,-x],[x,2,0],4);t([-x,1,-x],[-x,1,x],[-x,2,0],5);
 const G=new THREE.InstancedBufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('kind',new THREE.Float32BufferAttribute(K,1));G.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(.577),3));
 const A=new Float32Array(n*4),B=new Float32Array(n*4),C=new Float32Array(n);for(let i=0;i<n;i++){A.set([D[i*9],D[i*9+2],-D[i*9+1],D[i*9+6]],i*4);B.set([D[i*9+3],D[i*9+5],D[i*9+4],D[i*9+7]],i*4);C[i]=D[i*9+8]}
 G.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));G.setAttribute('iB',new THREE.InstancedBufferAttribute(B,4));G.setAttribute('iC',new THREE.InstancedBufferAttribute(C,1));G.instanceCount=n;
 const m=new THREE.MeshStandardMaterial({roughness:.9,envMapIntensity:.7});m.onBeforeCompile=s=>{s.uniforms.uNight=U.uNight;s.uniforms.tT={value:T.tile};
  const f=`float R=iB.w>.5?.02:iB.z*.21;vec3 q=position;q.x*=iB.x;q.z*=iB.z;q.y=position.y<=1.?position.y*iB.y:iB.y+R;if(position.y>1.)q.x-=sign(q.x)*min(iB.z*.42,iB.x*.45);float c=cos(iA.w),s1=sin(iA.w);mat3 M=mat3(c,0.,-s1,0.,1.,0.,s1,0.,c);`;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 iA,iB;attribute float iC,kind;varying vec3 vL;varying float vK,vC,vTy;')
  .replace('#include <beginnormal_vertex>',f+`vec3 nn=kind<.5?vec3(0.,0.,sign(position.z)):kind<1.5?vec3(sign(position.x),0.,0.):kind<2.5?vec3(0.,.92,.39):kind<3.5?vec3(0.,.92,-.39):kind<4.5?vec3(.5,.86,0.):vec3(-.5,.86,0.);vec3 objectNormal=M*nn;`)
  .replace('#include <begin_vertex>','vec3 transformed=M*q+iA.xyz;vL=vec3(kind<.5?q.x:q.z,q.y,kind<3.5?q.x:q.z);vK=kind;vC=iC;vTy=iB.w;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vL;varying float vK,vC,vTy;uniform float uNight;uniform sampler2D tT;float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}')
  .replace('#include <map_fragment>',`vec3 em=vec3(0.);{vec3 wall=vC<.3?vec3(.66,.53,.38):vC<.55?vec3(.70,.60,.47):vC<.72?vec3(.62,.44,.30):vC<.88?vec3(.74,.68,.58):vec3(.60,.36,.26);if(vTy>.5)wall=vec3(.66,.64,.60)*(.8+.3*vC);wall*=.62;
  if(vK<1.5){vec2 g=vec2(vL.x/(vTy>.5?3.2:2.5),(vL.y-2.6)/3.1);vec2 f=fract(g),id=floor(g);float fw=fwidth(g.x)+fwidth(g.y);float w=smoothstep(.29,.33,f.x)*smoothstep(.71,.67,f.x)*smoothstep(.2,.25,f.y)*smoothstep(.82,.77,f.y);w*=step(0.,g.y);w=mix(w,.21,smoothstep(.5,1.6,fw));
   diffuseColor.rgb=mix(wall,vec3(.045,.05,.055),w*.82);diffuseColor.rgb*=mix(.72,1.,smoothstep(0.,9.,vL.y));float on=step(.62,h1(id+vC*91.));em=mix(vec3(1.,.62,.28),vec3(.9,.85,.7),h1(id*3.+vC))*w*mix(on,.38,smoothstep(.5,1.6,fw))*uNight*1.5;}
  else{vec3 r=vTy>.5?vec3(.33,.32,.31):vec3(.40,.175,.085)*(.72+.55*vC);diffuseColor.rgb=r*(vTy>.5?1.:mix(.75,1.15,texture2D(tT,vL.xz*.5).r));}}`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=em;')};
 const M=new THREE.Mesh(G,m);M.frustumCulled=false;city.add(M)}
const LMm={stone:new THREE.MeshStandardMaterial({color:0xcbbb9f,roughness:.95}),gold:new THREE.MeshStandardMaterial({color:0xd8a53a,roughness:.28,metalness:.95}),dark:new THREE.MeshStandardMaterial({color:0x3b3d40,roughness:.7}),glass:new THREE.MeshStandardMaterial({color:0x4d6c80,roughness:.16,metalness:.6}),steel:new THREE.MeshStandardMaterial({color:0xdfe6ea,roughness:.08,metalness:.95}),roof:new THREE.MeshStandardMaterial({color:0x5a6066,roughness:.7})};
for(const m of Object.values(LMm)){m.flatShading=true}LMm.stone.onBeforeCompile=s=>{s.uniforms.uNight=U.uNight;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.3)*uNight*.2;')};
for(const[k,g]of Object.entries(CT.idx.lm)){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(swap(CT.f32(g.p)),3));G.setIndex(new THREE.BufferAttribute(CT.u32(g.i),1));G.computeVertexNormals();city.add(new THREE.Mesh(G,LMm[k]))}
/* bateaux */
const colr=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),q=new THREE.Color(c);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g};
function hull(L,W,H,c=0xf2f1ec){const s=new THREE.Shape();s.moveTo(-L/2,-W*.42);s.lineTo(L*.18,-W/2);s.quadraticCurveTo(L*.4,-W*.36,L/2,0);s.quadraticCurveTo(L*.4,W*.36,L*.18,W/2);s.lineTo(-L/2,W*.42);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:H,bevelEnabled:false,curveSegments:8});g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<H*.5){p.setZ(i,p.getZ(i)*.68);p.setX(i,p.getX(i)*.93)}g.computeVertexNormals();return colr(g,c)}
const box=(w,h,d,x,y,z,c)=>colr(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c);
{const G=mergeGeometries([hull(10,3.1,1.3),box(3.6,.7,1.9,-.4,1.6,0,0xdedbd2),box(.13,13,.13,.8,7.6,0,0xd8d8d8),box(4,.22,.22,-1.2,2.7,0,0x2c4a6a)]);const n=CT.idx.boats.n,D=CT.f32(CT.idx.boats.d),I=new THREE.InstancedMesh(G,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5}),n);
 for(let i=0;i<n;i++){O4.position.set(D[i*5],-.35,-D[i*5+1]);O4.rotation.set(0,D[i*5+2],0);O4.scale.setScalar(D[i*5+3]/10);O4.updateMatrix();I.setMatrixAt(i,O4.matrix)}I.frustumCulled=false;city.add(I)}
const ferry=new THREE.Group();{const G=mergeGeometries([hull(24,6.4,2.2,0xf4f4f1),hull(23.2,5.9,.07,0xb08a5e).translate(0,2.17,0),box(.5,.45,3.2,6.9,2.45,0,0xe9e4d6),hull(24.3,6.62,.35,0x1c4f86).translate(-.05,1.33,0),box(13,2.1,5,-2,3.2,0,0xf4f4f1),box(13.1,.9,5.06,-2,3.5,0,0x16242e),box(3.4,1.9,3.8,2.2,5.2,0,0xf4f4f1),box(3.45,.8,3.86,2.2,5.5,0,0x16242e),box(8,.1,5.2,-4.4,4.3,0,0xd8d4c6),box(.12,3.4,.12,1.4,7.8,0,0xeeeeee)]);const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45}));m.castShadow=true;ferry.add(m);
 const wk=new THREE.PlaneGeometry(130,26,40,6);wk.rotateX(-Math.PI/2);wk.translate(-72,.22,0);const w=new THREE.Mesh(wk,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uDay:U.uDay},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY.replace(/uniform[^;]+;/g,'').replace(/vec3 skyBase[\s\S]*/,'')+'uniform float uT,uDay;varying vec2 u;void main(){float x=1.-u.x,y=abs(u.y-.5)*2.;float e=mix(.12,.95,x);float a=smoothstep(.16,0.,abs(y-e*.92))*.8+smoothstep(e*.55,0.,y)*.7*(1.-x);a*=fbm(vec2(u.x*46.+uT*2.4,u.y*14.))*1.5*(1.-x)*smoothstep(0.,.03,x);gl_FragColor=vec4(vec3(.95)*(uDay*.9+.06),clamp(a,0.,.85));}'}));ferry.add(w);ferry.userData.w=w}
city.add(ferry);{const f=ferry.children[0].clone();f.position.set(3772,-.5,-1762);f.rotation.y=1.72;city.add(f)}
/* personnages et scènes */
const PPL=people({U,clipH,clipV});scene.add(PPL.grp);const SCN=scenes({V,P:PPL,hAt,clipH,clipV,hull,U,pz});scene.add(SCN.grp);
const route=new THREE.CatmullRomCurve3([[3785,1800],[3560,1745],[3250,1690],[2960,1668],[2700,1755],[2380,1800],[1700,1360],[900,760],[320,300],[95,130],[53,86.6],[43,83.4]].map(p=>V(p[0],p[1],.0)),false,'centripetal'),routeL=route.getLength();
const routeLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints(route.getPoints(220).map(p=>p.setY(3))),new THREE.LineDashedMaterial({color:0xff5a4a,dashSize:34,gapSize:22,fog:false}));routeLine.computeLineDistances();routeLine.visible=false;scene.add(routeLine);

/* ---------- mer ---------- */
await step('Mer et lumière',88);
const htex=(()=>{const n=TR.w*TR.h,a=new Uint16Array(n);for(let i=0;i<n;i++)a[i]=THREE.DataUtils.toHalfFloat(clamp(ZZ[i]/800-30,-20,20));const t=new THREE.DataTexture(a,TR.w,TR.h,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const wn=(()=>{const N=256,h=new Float32Array(N*N),r=[];let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<70;i++){const k=1+Math.floor(Math.pow(R(),1.6)*22),a=(R()-.5)*2.5;r.push([Math.round(k*Math.cos(a)),Math.round(k*Math.sin(a)),R()*6.28,1/Math.pow(k,1.05)])}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let z=0;for(const[a,b,p,m]of r){const s=Math.sin((a*i+b*j)/N*6.28318+p);z+=m*(1-Math.abs(s))*1.2+m*s*.4}h[j*N+i]=z}
 const d=new Uint8Array(N*N*4);let mn=1e9,mx=-1e9;for(const z of h){mn=Math.min(mn,z);mx=Math.max(mx,z)}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,gx=h[j*N+(i+1)%N]-h[j*N+(i+N-1)%N],gy=h[((j+1)%N)*N+i]-h[((j+N-1)%N)*N+i];const l=1/Math.hypot(gx*1.6,gy*1.6,1);d.set([(-gx*1.6*l*.5+.5)*255,(-gy*1.6*l*.5+.5)*255,l*255,(h[q]-mn)/(mx-mn)*255],q*4)}
 const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.needsUpdate=true;return t})();
const rRT=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType}),rCam=new THREE.PerspectiveCamera(),rM=new THREE.Matrix4();let useRef=true;
T.sea.wrapS=T.sea.wrapT=THREE.ClampToEdgeWrapping;
const sea=(()=>{const A=180,B=150,p=[],ix=[];for(let j=0;j<=B;j++){const r=j===0?0:2.2*Math.pow(j,1.02)*Math.exp(j*.0535);for(let i=0;i<A;i++){const a=i/A*6.28318;p.push(Math.cos(a)*r,0,Math.sin(a)*r)}}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*A+i,b=j*A+(i+1)%A,c=a+A,d=b+A;ix.push(a,b,c,b,d,c)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(ix);
 const m=new THREE.ShaderMaterial({transparent:true,uniforms:{...U,uC:{value:new THREE.Vector2()},tN:{value:wn},tH:{value:htex},tS:{value:T.sea},tR:{value:rRT.texture},rM:{value:rM},uRef:{value:1}},
 vertexShader:`uniform float uT,uF;uniform vec2 uW,uC;uniform mat4 rM;uniform sampler2D tH;varying vec3 vP;varying vec4 vR;varying float vH;
 float dep(vec2 p){vec2 u=(vec2(p.x,-p.y)-vec2(-159.875,-119.875))/vec2(345.,235.);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return -20.;return texture2D(tH,u).r;}
 void main(){vec3 p=position;p.xz+=uC;vec2 q=p.xz;float D=length(position);float f=exp(-D*.0028),z=clamp(-dep(q)/5.,.06,1.);float h=0.;vec2 o=vec2(0.);
 for(int i=0;i<5;i++){float k=float(i);float a=(k-2.)*.42;vec2 d=vec2(uW.x*cos(a)-uW.y*sin(a),uW.x*sin(a)+uW.y*cos(a));float L=mix(9.,25.,uF)*(1.+.63*k*(k<3.?1.:-.21));float w=6.283/L;float ph=dot(d,q)*w-uT*sqrt(9.8*w)+k*1.7;float am=(.05+uF*uF*.62)/(1.+k*.55);h+=am*sin(ph);o-=d*am*.8*cos(ph);}
 h*=f*z;p.xz+=o*f*z;p.y=h-.02;vH=h;vP=p;vR=rM*vec4(p,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:SKY+`uniform float uF,uNight,uHaze,uRef;uniform vec3 uSunC,uFogC;uniform sampler2D tN,tH,tS,tR;varying vec3 vP;varying vec4 vR;varying float vH;
 vec3 nm(vec2 p,float s,float v,float a){vec2 d=vec2(uW.x*cos(a)-uW.y*sin(a),uW.x*sin(a)+uW.y*cos(a));vec2 e=vec2(-d.y,d.x);return texture2D(tN,vec2(dot(p,d),dot(p,e))/s-vec2(uT*v/s,0.)).xyz*2.-1.;}
 void main(){vec2 p=vP.xz;vec3 v=cameraPosition-vP;float D=length(v);v/=D;
 vec2 uh=(vec2(p.x,-p.y)-vec2(-159.875,-119.875))/vec2(345.,235.);float dp=20.;if(uh.x>0.&&uh.y>0.&&uh.x<1.&&uh.y<1.)dp=vH-texture2D(tH,uh).r;
 float am=.16+uF*.55;vec2 n=(nm(p,7.3,1.3,.25).xy*.55*exp(-D*.006)+nm(p,23.,2.2,-.3).xy*.6*exp(-D*.0014)+nm(p,71.,3.6,.12).xy*.5*exp(-D*.00035)+nm(p,310.,6.,-.2).xy*.30)*am;
 vec2 W=vec2(uW.x*n.x-uW.y*n.y,uW.y*n.x+uW.x*n.y);vec3 N=normalize(vec3(W.x,1.,W.y));
 vec2 us=(vec2(p.x,-p.y)-vec2(-180.,-128.))/vec2(370.,274.);vec2 eb=min(us,1.-us);float inb=smoothstep(0.,.16,min(eb.x,eb.y));vec3 deep=mix(vec3(.0012,.030,.068),vec3(.0016,.044,.080),fbm(p*.0016));vec3 bs=deep;if(inb>0.)bs=mix(deep,texture2D(tS,clamp(us+W*.006,0.,1.)).rgb*.92,inb);
 bs=mix(bs,vec3(.022,.052,.056)+bs*.25,uStorm*.85);float el=max(uSun.y,0.);vec3 lit=uSunC*(.10+.42*el)+skyBase(vec3(0.,1.,0.))*.55;vec3 c=bs*lit*1.5;c+=vec3(.0,.16,.15)*max(vH,0.)*lit*.35*uF;
 float nv=max(dot(N,v),.0);float F=.02+.98*pow(1.-nv,5.);F=min(F,mix(.80,.52,uF));vec3 r=reflect(-v,N);r.y=abs(r.y)+.015;r=normalize(r);vec3 R=sky(r);
 if(uRef>.5){vec2 ur=vR.xy/vR.w+W*vec2(.055,.085);vec4 q=texture2D(tR,clamp(ur,.002,.998));R=mix(R,q.rgb,clamp(q.a,0.,1.));}
 c=mix(c,R,F);vec3 H=normalize(v+uSun);float s1=pow(max(dot(N,H),0.),mix(520.,150.,smoothstep(50.,3000.,D)));c+=uSunC*s1*mix(3.2,1.3,smoothstep(200.,3000.,D))*smoothstep(-.02,.08,uSun.y);
 float ft=texture2D(tN,p/19.+uW*uT*.02).a,ft2=texture2D(tN,p/6.1-uW*uT*.05).a;vec2 cq=vec2(dot(p,uW)-uT*(2.+uF*3.),dot(p,vec2(-uW.y,uW.x)));float cf=fbm(cq*vec2(.085,.030)+fbm(cq*.018)*2.);float cap=smoothstep(.70-uF*.17-uStorm*.05,.82-uF*.10-uStorm*.04,cf+vH*.10)*smoothstep(.34,.9,uF)*smoothstep(.40,.60,vn(cq*vec2(.9,.35))*.6+vn(cq*2.3)*.4);
 float sw=sin(uT*.8+ft*5.+dot(p,uW)*.12)*.4;float sh=smoothstep(1.5+uF*1.6,.1,dp+sw*(.4+uF))*smoothstep(.36,.62,ft2*.6+ft*.5+uF*.12);float fo=clamp(cap*.75*exp(-D*.0004)+sh*(.45+uF*.5),0.,1.);
 c=mix(c,vec3(.93)*(uSunC*(.10+.30*el)+skyBase(vec3(0.,1.,0.))*.55),fo);
 float fg=1.-exp(-pow(D*uHaze,2.));c=mix(c,uFogC,fg);float al=max(smoothstep(-.02,.75,dp),fo);
 gl_FragColor=vec4(c,al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const M=new THREE.Mesh(G,m);M.frustumCulled=false;M.renderOrder=2;return M})();scene.add(sea);

/* ---------- mouettes, faisceau du phare ---------- */
const gulls=(()=>{const g=new THREE.BufferGeometry();const w=.62;g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.22,0,0,.2,w,.12,-.05,w,.12,-.05,0,0,.2,w*1.15,.1,.05,w,.12,-.05,w*1.15,.1,.05,w*2,.02,.12, 0,0,.2,0,0,-.22,-w,.12,-.05,0,0,.2,-w,.12,-.05,-w*1.15,.1,.05,-w*1.15,.1,.05,-w,.12,-.05,-w*2,.02,.12, -.07,0,.3,.07,0,.3,0,.03,-.45],3));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({color:0xf4f4f2,side:THREE.DoubleSide,roughness:.8});m.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float ph=instanceMatrix[3].y*3.+float(gl_InstanceID)*1.7;float b=sin(uT*5.+ph)*smoothstep(-.2,.6,sin(uT*.35+ph));transformed.y+=abs(position.x)*abs(position.x)*.42*b;}')};const I=new THREE.InstancedMesh(g,m,46);I.frustumCulled=false;scene.add(I);return I})();
const LHT=V(117.65,45.4,26.4),beam=new THREE.Group();{const g=new THREE.CylinderGeometry(.6,22,420,20,1,true);g.translate(0,-210,0);g.rotateZ(Math.PI/2);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uNight:U.uNight},vertexShader:'varying float a;void main(){a=1.-abs(position.x)/420.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uNight;varying float a;void main(){gl_FragColor=vec4(vec3(1.,.86,.6),a*a*.10*uNight);}'});beam.add(new THREE.Mesh(g,m));const b=new THREE.Mesh(g,m);b.rotation.y=Math.PI;beam.add(b);beam.position.copy(LHT);scene.add(beam)}

/* ---------- vent : champ pré-calculé + filets d'air ---------- */
const WI=AN.idx.wind,WF=WI.d.map(d=>AN.i8(d));
function windAt(x,y,ag,out){const F=WF[S.wind],w=WI.w,h=WI.h;let i=(x+160)/4-.5,j=(y+120)/4-.5;if(i<0||j<0||i>=w-1||j>=h-1){const a=WI.deg[S.wind]*Math.PI/180;out[0]=-Math.sin(a)*1.15;out[1]=-Math.cos(a)*1.15;out[2]=0;return out}
 const l=ag<2?0:ag<9?(ag-2)/7:ag<20?1+(ag-9)/11:2,l0=Math.min(l|0,1),lt=Math.min(l-l0,1),a=i|0,b=j|0;i-=a;j-=b;for(let k=0;k<3;k++){let r=0;for(let q=0;q<2;q++){const o=(l0+q)*w*h*3,s=(u,v)=>F[o+((b+v)*w+a+u)*3+k];r+=(q?lt:1-lt)*((s(0,0)*(1-i)+s(1,0)*i)*(1-j)+(s(0,1)*(1-i)+s(1,1)*i)*j)}out[k]=r/60}return out}
const NP=small?700:1500,HL=22,wp=new Float32Array(NP*HL*3),wl=new Float32Array(NP*2),wpos=new Float32Array(NP*(HL-1)*6),wc=new Float32Array(NP*(HL-1)*8);
const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.BufferAttribute(wpos,3).setUsage(THREE.DynamicDrawUsage));wg.setAttribute('color',new THREE.BufferAttribute(wc,4).setUsage(THREE.DynamicDrawUsage));
const wind=new THREE.LineSegments(wg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false}));wind.frustumCulled=false;wind.visible=false;wind.renderOrder=5;scene.add(wind);
const ramp=[[.16,.35,.78],[.20,.68,.86],[.93,.96,.93],[1,.72,.30],[.95,.22,.16]],rampC=t=>{t=clamp(t,0,.9999)*4;const i=t|0,f=t-i;return ramp[i].map((a,k)=>mix(a,ramp[i+1][k],f))};
function seed(i){const a=WI.deg[S.wind]*Math.PI/180,r=Math.random;let x,y;if(r()<.6){x=-135+r()*285;y=-95+r()*185}else{const o=(r()-.5)*260;x=-Math.sin(a)*-150+Math.cos(a)*o+10;y=-Math.cos(a)*-150-Math.sin(a)*o}const g=Math.max(hAt(x,y),0),z=g+.8+Math.pow(r(),1.8)*24;for(let k=0;k<HL;k++)wp.set([x,z,-y],(i*HL+k)*3);wl[i*2]=r()*3+1.6;wl[i*2+1]=0}
let windInit=false;const wv=[0,0,0];
function windStep(dt){if(!windInit){for(let i=0;i<NP;i++){seed(i);wl[i*2+1]=Math.random()*3}windInit=true}
 const sp=11+S.force*24;for(let i=0;i<NP;i++){const b=i*HL*3;wl[i*2+1]+=dt;let x=wp[b],z=wp[b+1],y=-wp[b+2];const g=Math.max(hAt(x,y),0);windAt(x,y,z-g,wv);const m=Math.hypot(wv[0],wv[1]);if(wl[i*2+1]>wl[i*2]||x<-165||x>190||Math.abs(y)>125||m<.03){seed(i);continue}
  wp.copyWithin(b+3,b,b+(HL-1)*3);x+=wv[0]*sp*dt;y+=wv[1]*sp*dt;z+=wv[2]*sp*dt;const g2=Math.max(hAt(x,y),0);if(z<g2+.6)z=g2+.6;wp[b]=x;wp[b+1]=z;wp[b+2]=-y;
  const c=rampC(m/1.4),life=Math.min(1,wl[i*2+1]*3,(wl[i*2]-wl[i*2+1])*2.5);for(let k=0;k<HL-1;k++){const o=i*(HL-1)*6+k*6;for(let q=0;q<6;q++)wpos[o+q]=wp[b+k*3+q];const e=i*(HL-1)*8+k*8;for(let q=0;q<2;q++){wc[e+q*4]=c[0];wc[e+q*4+1]=c[1];wc[e+q*4+2]=c[2];wc[e+q*4+3]=life*(1-(k+q)/(HL-1))*.9}}}
 wg.attributes.position.needsUpdate=wg.attributes.color.needsUpdate=true}

/* ---------- calques d'analyse ---------- */
const ZN=AN.idx.zone,ZB=AN.u8(ZN.z),ZD=AN.u8(ZN.d),SL=AN.u8(AN.idx.slope.d),SU=AN.idx.sun.d.map(d=>AN.u8(d));
const cell=(x,y)=>{const i=(x+160)|0,j=(y+120)|0;return i<0||j<0||i>=ZN.w||j>=ZN.h?-1:j*ZN.w+i};
function ovTex(f){const n=ZN.w*ZN.h,d=new Uint8Array(n*4);for(let q=0;q<n;q++){const r=f(q,q%ZN.w-159.5,((q/ZN.w)|0)-119.5);if(r)d.set([r[0]*255,r[1]*255,r[2]*255,(r[3]??.8)*255],q*4)}const t=new THREE.DataTexture(d,ZN.w,ZN.h);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
const ov=(t,a=1)=>{const u=terr.material.userData;if(u.ov.value)u.ov.value.dispose();u.ov.value=t;u.ovA.value=t?a:0};
const tint=(k,c,a)=>{const v=MT[k].userData.tint.value;if(!c)v.set(0,0,0,0);else{col.set(c);v.set(col.r,col.g,col.b,a)}};
const fluxG=new THREE.Group();scene.add(fluxG);const flowPts=[];
function tube(P,c,r=.35){const cv=new THREE.CatmullRomCurve3(P.map(p=>V(p[0],p[1],p[2]+.5)),false,'centripetal'),m=new THREE.Mesh(new THREE.TubeGeometry(cv,P.length*10,r,6),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.92,fog:false,depthTest:false}));m.renderOrder=6;fluxG.add(m);return cv}
{const pub=[[41,70,1.4],[30,70,1.4],[20,62,2],[14,53,3.8],[10.5,49,5],[6,46.5,7.2],[8,43.8,8.2],[13.5,41.6,10.3],[14.5,38,10.8],[4,34.8,13.5],[-5,32.2,15.8],[-11,35.5,16.4],[-16.5,40.5,17.1],[-21.5,39.5,17.6],[-24,34,18.6],[-27,20,18.8],[-33,11.8,19],[-44,9.4,21.9],[-50.8,8.2,23],[-59,6.9,23.2]],liv=[[36,68,1.4],[31,62.5,1.4],[27,56.5,16.6],[24,50,16.6],[22,38,17],[21,20,17.8],[8,8,18.2],[-8,12,18.6],[-26,12,18.9],[-34,11.4,19.2]],sud=[[-26,-59,1.7],[-28,-55.5,2.2],[-25,-52.5,4.6],[-20,-48.5,5.6],[-10,-38.7,13.8],[-9.6,-35.5,15.7],[-4,-25,16.8],[8,-12,17.8],[10,2,18.2]];
 fluxG.userData={pub:tube(pub,0xff4b3e),liv:tube(liv,0xffc23d),sud:tube(sud,0x5fd0ff,.25)};const g=new THREE.SphereGeometry(.75,12,8);for(let i=0;i<26;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:i<18?0xffffff:0x3b2a00,fog:false}));m.userData={c:i<18?'pub':'liv',o:i<18?i/18:(i-18)/8};fluxG.add(m);flowPts.push(m)}fluxG.visible=false}
const sight=new THREE.Group();scene.add(sight);{const o=V(-57,4,37),pt=CT.idx.pts,L=[pt.omb,pt.ndg,pt.pharo,pt.fj,[1949,670,4],[1902,325,20]];for(const p of L){const e=V(p[0],p[1],(p[2]||0)+(p===pt.ndg?30:6)),l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([o,e]),new THREE.LineBasicMaterial({color:0xffe2a8,transparent:true,opacity:.85,fog:false}));sight.add(l)}sight.visible=false}
function setLayer(k){S.layer=S.layer===k?null:k;const L=S.layer;ov(null);for(const m of['castle','ashlar','wall','plaster','rubwall','tile','concrete','paving'])tint(m);fluxG.visible=L==='flux';sight.visible=routeLine.visible=L==='vues';terr.material.userData.ct.value=L==='relief'?1:0;wind.visible=L==='vent'||S.mode==='vent';
 if(L==='protection'){for(const m of['castle','ashlar','wall'])tint(m,0xc9262f,.62);for(const m of['plaster','rubwall','concrete'])tint(m,0x2f7fd0,.6);ov(ovTex(q=>ZB[q]===2||ZB[q]===4?[.18,.50,.86,.62]:ZB[q]===1?[.35,.72,.42,.55]:0))}
 if(L==='soleil')sunLayer();
 if(L==='vent')windLayer();
 if(L==='relief')ov(ovTex((q,x,y)=>{if(!ZB[q])return 0;const t=clamp(hAt(x,y)/24,0,1);return[...rampC(.1+t*.85),.55]}));
 if(L==='plats')ov(ovTex((q,x,y)=>{if(ZB[q]!==2)return 0;const s=SL[q]/4,d=ZD[q]/4;if(hAt(x,y)<4&&hAt(x,y)>1.1&&y>50)return[.98,.75,.25,.75];return s<5&&d>3?[.20,.78,.52,.78]:s<8&&d>2?[.93,.80,.30,.6]:[.80,.26,.22,.42]}));
 document.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.layer===L));const i=LAYERS.find(l=>l.id===L);$('#lay').innerHTML=i?i.html:$('#lay').dataset.vide;dirty=3;
 if(i&&i.view)fly(i.view);if(i&&i.time!=null)setHour(i.time)}
function sunLayer(){if(S.layer!=='soleil')return;const A=SU[S.day],mx=[8.5,11.5,14.5][S.day];ov(ovTex(q=>{if(!ZB[q])return 0;const h=A[q]/12;return[...[[.12,.10,.30],[.45,.15,.45],[.86,.30,.30],[.98,.66,.25],[1,.95,.60]].reduce((a,c,i,L)=>{const t=clamp(h/mx,0,.999)*4;return(t|0)===i?c.map((v,k)=>mix(v,L[i+1][k],t-i)):a},[0,0,0]),.72]}))}
function windLayer(){if(S.layer!=='vent')return;const o=[0,0,0];ov(ovTex((q,x,y)=>{if(!ZB[q]||ZB[q]===3)return 0;windAt(x,y,2,o);return[...rampC(Math.hypot(o[0],o[1])/1.4),.82]}))}

/* ---------- repères ---------- */
const lab=$('#labels'),LB=LABELS.map(l=>{const b=document.createElement('button');b.className='lb '+(l.k||'');b.innerHTML=`<i></i><span>${esc(l.t)}</span>`;b.onclick=()=>card2(l);lab.append(b);return{...l,b,p:V(...l.p)}});
function card2(l){$('#card').hidden=false;$('#cardt').textContent=l.t;$('#cardb').innerHTML=l.d;if(l.v)fly(l.v)}
$('#cardx').onclick=()=>$('#card').hidden=true;
const tv=new THREE.Vector3();
function labels(){const D=cam.position.distanceTo(ctl.target),far=D>900;const W=innerWidth,H=innerHeight,used=[];for(const l of LB){const dl=cam.position.distanceTo(l.p);let on=S.labels&&fovT<40&&(l.near?dl<16&&dl>5&&D<60&&(SCN.act.has('g48')||SCN.act.has('now')):D<9?false:l.far?far||dl<700&&l.p.length()>1000:!far&&dl<900)&&(!l.m||l.m===S.mode||l.m===S.layer);if(on){tv.copy(l.p).project(cam);on=tv.z<1&&Math.abs(tv.x)<1.02&&Math.abs(tv.y)<1.02;if(on){const x=(tv.x*.5+.5)*W,y=(-tv.y*.5+.5)*H;for(const u of used)if(Math.abs(u[0]-x)<118&&Math.abs(u[1]-y)<24){on=false;break}if(on){used.push([x,y]);l.b.style.transform=`translate(${x|0}px,${y|0}px)`}}}l.b.classList.toggle('on',on)}}

/* ---------- graffitis : photos et relevés 2018, posés sur les murs ---------- */
const grG=new THREE.Group(),uL={value:0},lampe=new THREE.PointLight(0xffdcae,0,9,1.6);chateau.add(grG);scene.add(lampe);let grS=null,lampI=0;
{const E=(u,v,z)=>V(-85.3+.9873*u-.1588*v,-12.25+.1588*u+.9873*v,z),J=[29.98,30.6];
 for(const g of GR){if(g.a!=null){const q=g.a*Math.PI/180;g.n=[-Math.cos(q),-Math.sin(q)];g.c=[J[0]+Math.cos(q)*3.24,J[1]+Math.sin(q)*3.24,29.5]}
  const[u,v,z]=g.c,H=g.w*g.k,P=E(u+g.n[0]*.02,v+g.n[1]*.02,z),N=E(u+g.n[0],v+g.n[1],z).sub(E(u,v,z)).normalize();
  const m=new THREE.MeshStandardMaterial({roughness:.95,transparent:true,envMapIntensity:.8,clippingPlanes:[clipH,clipV],polygonOffset:true,polygonOffsetFactor:-2});m.userData.l={value:null};
  m.onBeforeCompile=s=>{s.uniforms.uL=uL;s.uniforms.tL=m.userData.l;s.uniforms.uSz={value:new THREE.Vector2(g.w,H)};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tL;uniform float uL;uniform vec2 uSz;').replace('#include <map_fragment>',`#include <map_fragment>
   {vec2 e=min(vMapUv,1.-vMapUv)*uSz;diffuseColor.a*=smoothstep(0.,.07,min(e.x,e.y));vec3 l=texture2D(tL,vMapUv).rgb;float mn=min(l.r,min(l.g,l.b)),mx=max(l.r,max(l.g,l.b)),k=clamp((.90-mn)*1.7,0.,1.);vec3 ink=mix(vec3(1.,.93,.78),l*l*1.1,smoothstep(.12,.35,mx-mn));
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.30,uL);diffuseColor.rgb=mix(diffuseColor.rgb,ink,k*uL);grK=k*uL;grI=ink;}`).replace('void main() {','float grK=0.;vec3 grI=vec3(0.);\nvoid main() {').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=grI*grK*.45;')};
  const o=new THREE.Mesh(new THREE.PlaneGeometry(g.w,H),m);o.position.copy(P);o.lookAt(P.clone().add(N));o.receiveShadow=true;o.userData.g=g;o.visible=false;grG.add(o);{const f=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry),new THREE.LineBasicMaterial({color:0xfff1d6,clippingPlanes:[clipH,clipV]}));f.position.copy(P).addScaledVector(N,.02);f.quaternion.copy(o.quaternion);scene.add(f)}
  g.v={p:[0,0,0],t:[0,0,0],f:74};const C=P.clone().addScaledVector(N,g.r*1.36);const lo=g.r*.13;C.y+=.12-lo;g.v.p=[C.x,-C.z,C.y];g.v.t=[P.x,-P.z,P.y-lo];g.L=P.clone().addScaledVector(N,1.5);g.L.y+=.55;
  LB.push({p:P.clone().addScaledVector(N,.1),near:1,b:(b=>{b.className='lb';b.innerHTML=`<i></i><span>${esc(g.t)}</span>`;b.onclick=()=>graf(g);lab.append(b);return b})(document.createElement('button'))});}
 CH.find(c=>c.graf).v=GR[0].v}
let grL=true;/* version publique : relevés non diffusés */async function grLoad(){if(grL)return;grL=true;await Promise.all(grG.children.map(async o=>{const g=o.userData.g;try{const[a,b]=await Promise.all([tex(`graf/${g.id}.jpg`,1,false),tex(`graf/${g.id}_l.png`,1,false)]);o.material.map=a;o.material.bumpMap=a;o.material.bumpScale=1.2;o.material.userData.l.value=b;o.material.needsUpdate=true;o.visible=true}catch(e){}}));dirty=3}
function graf(g,go=true){grLoad();grS=g;$('#card').hidden=true;if(S.mode!=='histoire'||!CH[ch].graf){ch=CH.findIndex(c=>c.graf);if(S.mode!=='histoire')mode('histoire');else chap(ch,false)}S.cut=0;$('#cut').value=0;S.cutv=0;$('#cutv').value=0;setCut();
 $('#gri').innerHTML=`<b>${esc(g.t)}</b><p>${esc(g.d)}</p>`;
 document.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===g.id));lampe.position.copy(g.L);lampI=6;SCN.use(['g48']);sceneBtn(0);if(go)fly(g.v,2400)}
const grUI=()=>{return`<div id="gri"></div>`};
const grLi=()=>{let s='';return'<div class="grl">'+GR.map(g=>`${g.s!==s?`<h4>${esc(s=g.s)}</h4>`:''}<button data-g="${g.id}">${esc(g.t)}</button>`).join('')+'</div>'};
$('#chb').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){graf(GR.find(g=>g.id===b.dataset.g));$('#panel').scrollTo({top:$('#chi').offsetTop-8,behavior:calm?'auto':'smooth'})}});
$('#chi').addEventListener('input',e=>{if(e.target.id==='grl'){uL.value=e.target.value/100;const i=$('#gri img:last-of-type');if(i)i.style.opacity=uL.value}});

/* ---------- caméra ---------- */
let flyA=null,follow=false,fovT=38,fSpd=1,sideV=null;
/* ---------- visite à pied ---------- */
const WK=visite({V,scene,PPL,SCN,site,cam,ctl,canvas,lampe,calm,setLamp:(i,p)=>{lampI=i;if(p)lampe.position.copy(p)},setFov:f=>{fovT=f},onUI:walkUI});
/* ---------- cas de tempête ---------- */
let calmW=null;
const TP=tempete({V,scene,U,hAt,S,ferry,cam,ctl,canvas,PPL,SCN,route,routeL,pr:()=>PR,setFov:f=>{fovT=f},onUI:stormUI,setWeather:v=>{const w=$('#veil');w.style.transition='none';w.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{w.style.transition='opacity 1.1s';w.style.opacity=0}));if(v){calmW=[S.wind,S.force];S.wind=0;S.force=1}else if(calmW){[S.wind,S.force]=calmW}$('#force').value=S.force*100;$('#force').disabled=v;document.querySelectorAll('[data-wind]').forEach(q=>{q.setAttribute('aria-pressed',+q.dataset.wind===S.wind);q.disabled=v});$('#stm').setAttribute('aria-pressed',v);windInit=false;setWind()}});
function storm(i=0){if(S.mode!=='voir')mode('voir');follow=false;WK.stop();rideUI();S.cut=S.cutv=0;$('#cut').value=$('#cutv').value=0;setCut();flyA=null;$('#card').hidden=true;hint('');TP.start(i)}
function stormUI(w){if(cls.contains('sto')!==w.on)cls.toggle('sto',w.on);if(!w.on)return;const s=w.PH[w.ph],f=w.ph===6;$('#st').textContent=s.t;$('#sx').textContent=s.s;$('#sp').textContent=w.run?'Pause':'Reprendre';$('#sfin').hidden=!f;$('#smes').hidden=f;$('#sgap').hidden=w.ph<3||f;$('#sctl').hidden=f;document.querySelectorAll('[data-ss]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ss===w.sp));$('#skq').hidden=w.ph>1}
function walk(i=0){TP.stop();TP.weather(false);if(S.mode!=='voir')mode('voir');follow=false;rideUI();S.cut=S.cutv=0;$('#cut').value=$('#cutv').value=0;setCut();flyA=null;tFerry=1;$('#card').hidden=true;WK.go(i)}
function walkUI(w){if(cls.contains('walk')!==w.on){cls.toggle('walk',w.on);light()}if(!w.on)return;const s=w.ST[Math.max(0,w.st)];$('#wt').textContent=s.t;$('#wx').textContent=s.s;$('#wn').textContent=`Étape ${Math.max(0,w.st)+1} sur ${w.ST.length}`;$('#wp').textContent=w.done?'Rejouer':w.run?'Pause':'Reprendre';$('#we').textContent=w.eye?'Le suivre':'Voir par ses yeux';document.querySelectorAll('[data-ws]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ws===w.sp));document.querySelectorAll('[data-st]').forEach(b=>{b.setAttribute('aria-current',+b.dataset.st===w.st?'step':'false');b.classList.toggle('ok',+b.dataset.st<w.st)})}
function fly(v,ms=2600){follow=false;WK.stop();TP.stop();rideUI();fovT=v.f||38;const p=V(...v.p),t=V(...v.t);if(calm||ms===0){cam.fov=fovT;cam.position.copy(p);ctl.target.copy(t);flyA=null;dirty=3;return}
 flyA={p0:cam.position.clone(),t0:ctl.target.clone(),p,t,s:performance.now(),ms:ms*clamp(cam.position.distanceTo(p)/260,.75,2.1)}}
canvas.addEventListener('pointerdown',()=>{flyA=null});canvas.addEventListener('wheel',()=>{flyA=null},{passive:true});

/* ---------- heure ---------- */
const DAYS=[355,79,172],DN=['21 décembre','20 mars','21 juin'];let dirty=3;
function sunDir(doy,h){const r=Math.PI/180,la=43.28*r,d=23.44*r*Math.sin(2*Math.PI*(doy-81)/365),H=15*(h-12)*r,el=Math.asin(Math.sin(la)*Math.sin(d)+Math.cos(la)*Math.cos(d)*Math.cos(H)),az=Math.atan2(-Math.sin(H),Math.tan(d)*Math.cos(la)-Math.sin(la)*Math.cos(H));return{el,az}}
let twn=null;const RISE=[7.65,6.05,4.45],MOM=()=>({matin:RISE[S.day]+1.35,midi:12.4,nuit:22.4});
function setHour(h,t){if(!t)twn=null;S.h=h;$('#hour').value=h;const m=Math.round(h*60);$('#hv').textContent=`${m/60|0} h ${String(m%60).padStart(2,'0')}`;const el=sunDir(DAYS[S.day],h).el,w=el<-.03?'nuit':h<10.6?'matin':h<16.5?'midi':'';document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===w));light()}
function moment(m){const b=MOM()[m];if(calm){setHour(b);return}twn={a:S.h,b,k:0,s:performance.now()}}
function light(){const{el,az}=sunDir(DAYS[S.day],S.h),se=Math.sin(el);const d=new THREE.Vector3(Math.sin(az)*Math.cos(el),se,-Math.cos(az)*Math.cos(el));U.uSun.value.copy(d);
 U.uDay.value=sm(-.13,.22,se);U.uDusk.value=Math.exp(-Math.pow((se-.035)/.115,2))*.9;U.uNight.value=1-sm(-.10,.05,se);
 const w=sm(0,.45,se);U.uSunC.value.setRGB(1*3.3,mix(.52,.93,w)*3.3,mix(.22,.82,w)*3.3).multiplyScalar(sm(-.03,.16,se));
 const moon=U.uNight.value;if(se>-.02){sun.color.setRGB(1,mix(.52,.93,w),mix(.22,.82,w));sun.intensity=mix(1.6,4.3,sm(.02,.4,se))*sm(-.02,.07,se)}else{sun.color.setRGB(.55,.68,1);sun.intensity=.62*moon;d.set(-.45,.62,.55).normalize()}
 sun.userData.d=d.clone();hemi.intensity=mix(.30,.5,U.uDay.value);hemi.color.setRGB(.80,.88,1);scene.environmentIntensity=mix(.55,.95,U.uDay.value);renderer.toneMappingExposure=mix(1.5,.80,U.uDay.value)*(cls.contains('walk')?1.3:1);
 const fc=new THREE.Color().setRGB(mix(.010,.40,U.uDay.value)+U.uDusk.value*.20,mix(.018,.545,U.uDay.value)+U.uDusk.value*.09,mix(.04,.73,U.uDay.value));const K=U.uStorm.value;if(K){const y=mix(.02,1,U.uDay.value);fc.setRGB(.30*y,.345*y,.375*y);sun.intensity*=.16;U.uSunC.value.multiplyScalar(.16);hemi.intensity*=2.1;hemi.color.setRGB(.86,.93,1);U.uDusk.value*=.15;renderer.toneMappingExposure*=1.05}U.uFogC.value.copy(fc);scene.fog.color.copy(fc);
 const south=S.wind===2;U.uHaze.value=scene.fog.density=south?.000165:S.wind===0?.000088:.00013;U.uCloud.value=south?.95:S.wind===0?.16:.5;if(K)U.uHaze.value=scene.fog.density=.00062;
 MT.lamp.emissive.setRGB(1,.85,.55);MT.lamp.emissiveIntensity=U.uNight.value*4;MT.glass.emissive.setRGB(1,.6,.28);MT.glass.emissiveIntensity=U.uNight.value*.5;for(const k of['castle','ashlar'])MT[k].userData.glow.value=S.light?1:0;MT.wall.userData.glow.value=S.light?.35:0;envAt=-1;dirty=4;sunInfo()}
function sunInfo(){const{el,az}=sunDir(DAYS[S.day],S.h);$('#si').textContent=el>0?`Soleil à ${Math.round(el*57.3)}° de hauteur, azimut ${Math.round((az*57.3+360)%360)}°`:'Soleil couché'}
const WN=['Mistral, 320°','Vent d’est, 115°','Vent de sud, 200°'];
function setWind(){const a=WI.deg[S.wind]*Math.PI/180;U.uW.value.set(-Math.sin(a),Math.cos(a));U.uF.value=U.uStorm.value?1.38:S.force;const k=Math.round(S.force*100);$('#fv').textContent=k+' km/h';$('#wa').style.transform=`rotate(${WI.deg[S.wind]+180}deg)`;$('#acc').textContent=k>=50?'Mer formée : accostage très improbable':k>=30?'Accostage incertain, à confirmer le jour même':'Conditions favorables à l’accostage';$('#acc').dataset.l=k>=50?2:k>=30?1:0;windLayer();light()}

/* ---------- coupe ---------- */
function setCut(){const h=S.cut?mix(47,21.5,S.cut/100):999;clipH.constant=h;const v=S.cutv/100;if(v){const n=new THREE.Vector3(-.1588,0,-.9873);clipV.normal.copy(n);const c=V(-72.7,5.3,0);clipV.constant=-n.dot(c)+mix(18,-16,v)}else{clipV.normal.set(-1,0,0);clipV.constant=9999}
 $('#cz').textContent=S.cut?`Plan de coupe à ${h.toFixed(1)} m NGF · ${h>41.6?'terrasse de la tour Saint-Christophe':h>35.3?'deuxième étage et terrasse':h>28?'premier étage, cellules':h>23.1?'rez-de-chaussée':'fondations'}`:'Glissez pour ouvrir le château niveau par niveau';dirty=4}

/* ---------- gabarits de projet ---------- */
const PR_G=new THREE.Group();scene.add(PR_G);let gabs=[],sel=null,placing=null;const gM=new THREE.MeshStandardMaterial({color:0xfaf6ee,roughness:.55,side:THREE.DoubleSide}),gS=new THREE.MeshStandardMaterial({color:0xff6a57,roughness:.55,side:THREE.DoubleSide}),gV=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.62,side:THREE.DoubleSide,roughness:.7});
const bxg=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z);
function gGeo(g){const{w,d,h}=g;if(g.k==='float')return[[bxg(w,1.1,d,0,-.35,0),0],[bxg(w,.12,d,0,.8,0),0],...[-1,1].flatMap(a=>[-1,1].map(b=>[bxg(.35,h,.35,a*(w/2-.4),.8,b*(d/2-.4)),0])),[bxg(w,.35,.35,0,.6+h,-d/2+.4),0],[bxg(w,.35,.35,0,.6+h,d/2-.4),0]];
 if(g.k==='gradin'){const n=Math.max(2,Math.round(d/.85)),o=[];for(let i=0;i<n;i++)o.push([bxg(w,(i+1)*h/n,d/n+.01,0,0,d/2-(i+.5)*d/n),0]);return o}
 if(g.k==='voile'){const p=new THREE.PlaneGeometry(w,d,24,16);p.rotateX(-Math.PI/2);const a=p.attributes.position;for(let i=0;i<a.count;i++){const u=a.getX(i)/w*2,v=a.getZ(i)/d*2;a.setY(i,h*.62+u*v*h*.38)}p.computeVertexNormals();return[[p,1],...[[1,1],[-1,-1],[1,-1],[-1,1]].map(([a,b])=>[new THREE.CylinderGeometry(.11,.14,h*(a*b>0?1:.24),10).translate(a*w/2,h*(a*b>0?1:.24)/2,b*d/2),0])]}
 const o=[[bxg(w,.18,d),0],[bxg(w,.22,d,0,h,0),1]];for(let i=0;i<=Math.round(w/3);i++)for(const s of[-1,1])o.push([bxg(.12,h,.12,-w/2+.1+i*(w-.2)/Math.round(w/3),0,s*(d/2-.1)),0]);return o}
function gBuild(g){if(g.o){PR_G.remove(g.o);g.o.traverse(m=>m.geometry&&m.geometry.dispose())}const o=new THREE.Group();for(const[q,v]of gGeo(g)){const m=new THREE.Mesh(q,v?gV:g===sel?gS:gM);m.castShadow=m.receiveShadow=true;m.userData.g=g;o.add(m)}g.o=o;PR_G.add(o);gPos(g)}
function gPos(g){const z=g.k==='float'?0:gz(g);g.z=z;g.o.position.copy(V(g.x,g.y,z));g.o.rotation.y=g.r*Math.PI/180;dirty=4}
function corners(g){const c=Math.cos(g.r*Math.PI/180),s=Math.sin(g.r*Math.PI/180);return[[-1,-1],[1,-1],[1,1],[-1,1],[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]].map(([a,b])=>{const u=a*g.w/2,v=b*g.d/2;return[g.x+u*c-v*s,g.y+u*s+v*c]})}
function gz(g){const Z=corners(g).map(p=>hAt(...p));return Math.max(0,Math.max(...Z))}
function info(g){const C=corners(g),q=C.map(p=>cell(...p)),z=C.map(p=>hAt(...p)),zn=q.map(i=>i<0?0:ZB[i]),mid=cell(g.x,g.y),sea_=zn.every(v=>!v),d=Math.min(...q.map(i=>i<0?255:ZD[i]))/4,al=[];const o=[0,0,0],keep=S.wind,wr=[0,1,2].map(k=>{S.wind=k;let m=0;for(const p of C.slice(0,5)){windAt(p[0],p[1],2.5,o);m+=Math.hypot(o[0],o[1])/5}return m});S.wind=keep;
 const su=mid<0?[8.5,11.5,14.5]:SU.map(a=>a[mid]/12),dz=Math.max(...z)-Math.min(...z),area=g.w*g.d,dq=Math.hypot(g.x-41,g.y-70);
 if(zn.includes(3))al.push('Emprise sur une maçonnerie classée : à déplacer.');else if(d<1.5)al.push(`Moins de 1,5 m d’un ouvrage classé (${d.toFixed(1)} m) : garder un jeu et ne rien ancrer.`);
 if(zn.includes(4))al.push('Emprise sur un bâtiment inscrit.');if(zn.includes(2))al.push('Sols inscrits en 2021 : lestage ou plots réglables, aucun scellement.');if(zn.includes(1))al.push('Rocher hors enceinte : milieu naturel du Parc national.');
 if(!sea_&&dz>.6)al.push(`Dénivelé de ${dz.toFixed(1)} m sous l’emprise : prévoir des pieds réglables.`);if(sea_)al.push('En mer : posidonies sur le flanc nord, éviter les corps-morts sur l’herbier ; garder libre l’approche du quai.');if(g.k==='float'&&!sea_)al.push('Une scène flottante doit être entièrement sur l’eau.');
 if(Math.max(...wr)>1.1)al.push(`Site accéléré par le vent (×${Math.max(...wr).toFixed(1)}) : voilure à affaler, structure ajourée.`);
 return{area,z:g.z,d,wr,su,al,dq,cap:g.k==='gradin'?Math.floor(g.w/.5)*Math.round(g.d/.85):null}}
function gUI(){const L=$('#glist');L.innerHTML=gabs.length?gabs.map((g,i)=>`<button class="gi" data-i="${i}" aria-pressed="${g===sel}">${esc(GAB.find(a=>a.k===g.k).t)}<em>${g.w} × ${g.d} m</em></button>`).join(''):'<p class="mut">Aucun gabarit posé. Choisissez-en un ci-dessus, puis cliquez dans la maquette.</p>';
 const e=$('#ged');if(!sel){e.innerHTML='';return}const f=info(sel),r=(n,k,a,b,s,u)=>`<label for="g-${k}">${n}<output>${sel[k]}${u}</output><input id="g-${k}" data-k="${k}" type="range" min="${a}" max="${b}" step="${s}" value="${sel[k]}"></label>`;
 e.innerHTML=r('Longueur','w',2,60,1,' m')+r('Profondeur','d',2,40,1,' m')+r('Hauteur','h',1,20,.5,' m')+r('Rotation','r',0,355,5,'°')+
 `<dl><dt>Surface</dt><dd>${f.area} m²${f.cap?`, environ ${f.cap} places`:''}</dd><dt>Niveau</dt><dd>${f.z.toFixed(1)} m NGF</dd><dt>Ouvrage classé le plus proche</dt><dd>${f.d>=63?'plus de 60 m':f.d.toFixed(1)+' m'}</dd><dt>Quai nord</dt><dd>${Math.round(f.dq)} m à vol d’oiseau</dd><dt>Soleil direct (déc. / mars / juin)</dt><dd>${f.su.map(v=>v.toFixed(1).replace('.',',')).join(' / ')} h</dd><dt>Vent relatif (mistral / est / sud)</dt><dd>${f.wr.map(v=>'×'+v.toFixed(1).replace('.',',')).join(' / ')}</dd></dl>${f.al.map(a=>`<p class="al">${esc(a)}</p>`).join('')}<div class="row"><button id="gmv">Déplacer</button><button id="gdel">Supprimer</button></div>`}
const save=()=>{try{localStorage.setItem('if-gabarits',JSON.stringify(gabs.map(({k,x,y,w,d,h,r})=>({k,x,y,w,d,h,r}))))}catch(e){}};
$('#ged').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;sel[k]=+e.target.value;gBuild(sel);e.target.previousElementSibling.textContent=sel[k]+(k==='r'?'°':' m');save()});$('#ged').addEventListener('change',gUI);
$('#ged').addEventListener('click',e=>{if(e.target.id==='gmv'){placing=sel;hint('Cliquez le nouvel emplacement')}if(e.target.id==='gdel'){PR_G.remove(sel.o);gabs=gabs.filter(g=>g!==sel);sel=null;gUI();save();dirty=4}});
$('#glist').addEventListener('click',e=>{const b=e.target.closest('.gi');if(!b)return;pick(gabs[b.dataset.i])});
function pick(g){const o=sel;sel=g;if(o&&o!==g)gBuild(o);if(g)gBuild(g);gUI()}
$('#gadd').innerHTML=GAB.map(g=>`<button data-k="${g.k}"><b>${esc(g.t)}</b><span>${esc(g.s)}</span></button>`).join('');
$('#gadd').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const g=GAB.find(a=>a.k===b.dataset.k);placing={k:g.k,w:g.w,d:g.d,h:g.h,r:g.r||0,neu:1};hint(g.k==='float'?'Cliquez sur la mer pour poser la scène':'Cliquez sur le sol pour poser le gabarit')};
try{const a=JSON.parse(localStorage.getItem('if-gabarits')||'null');if(Array.isArray(a))for(const g of a)if(GAB.some(q=>q.k===g.k)&&[g.x,g.y,g.w,g.d,g.h,g.r].every(Number.isFinite)){gabs.push(g);gBuild(g)}}catch(e){}
const hint=t=>{const h=$('#hint');h.textContent=t||'';h.hidden=!t};
/* mesure */
let meas=null;const mG=new THREE.Group();scene.add(mG);const mk=()=>new THREE.Mesh(new THREE.SphereGeometry(.3,12,8),new THREE.MeshBasicMaterial({color:0xff4b3e,depthTest:false,fog:false}));
function measure(p){if(!meas||meas.length===2){mG.clear();meas=[]}meas.push(p);const m=mk();m.position.copy(p);m.scale.setScalar(clamp(cam.position.distanceTo(p)/70,.5,40));m.renderOrder=9;mG.add(m);if(meas.length===2){const[a,b]=meas,l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(meas),new THREE.LineBasicMaterial({color:0xff4b3e,depthTest:false,fog:false}));l.renderOrder=9;mG.add(l);const h=Math.hypot(a.x-b.x,a.z-b.z);hint(`Distance ${a.distanceTo(b).toFixed(2)} m · à plat ${h.toFixed(2)} m · dénivelé ${Math.abs(a.y-b.y).toFixed(2)} m (de ${a.y.toFixed(2)} à ${b.y.toFixed(2)} NGF)`)}else hint(`Point à ${p.y.toFixed(2)} m NGF. Cliquez le second point.`);dirty=2}
const ray=new THREE.Raycaster(),mp=new THREE.Vector2();let dn=null;
canvas.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
canvas.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>5)return;mp.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mp,cam);
 if(!placing&&!S.meas){const q=cam.position.distanceTo(ctl.target)<60&&ray.intersectObjects(grG.children.filter(o=>o.visible),false)[0];if(q&&S.mode!=='projet'){const w=ray.intersectObjects(picks,false).find(h=>clipH.distanceToPoint(h.point)>0&&clipV.distanceToPoint(h.point)>0);if(!w||w.distance>q.distance-.1){graf(q.object.userData.g);return}}const g=ray.intersectObjects(PR_G.children,true)[0];if(g&&S.mode==='projet')pick(g.object.userData.g);return}
 const hs=ray.intersectObjects(picks,false).filter(h=>(!h.object.material.clippingPlanes||(clipH.distanceToPoint(h.point)>0&&clipV.distanceToPoint(h.point)>0)));let p=hs[0]&&hs[0].point;const w=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3());if(!p||(w&&w.distanceTo(cam.position)<p.distanceTo(cam.position)))p=w;if(!p)return;
 if(S.meas){measure(p);return}const g=placing;g.x=p.x;g.y=-p.z;if(g.neu){delete g.neu;gabs.push(g)}placing=null;hint('');const o=sel;sel=g;if(o&&o!==g)gBuild(o);gBuild(g);gUI();save()});
$('#meas').onclick=e=>{S.meas=!S.meas;e.currentTarget.setAttribute('aria-pressed',S.meas);if(!S.meas){mG.clear();meas=null;hint('')}else hint('Cliquez un premier point dans la maquette')};

/* ---------- export ---------- */
(async()=>{let dl=null;try{dl=await window.claude?.use?.('downloads')}catch(e){}if(!dl)return;$('#exp').hidden=false;$('#exp').onclick=async()=>{hint('Préparation du fichier OBJ…');await new Promise(r=>setTimeout(r,40));const L=['# Chateau d\'If - maquette de site','# metres, Z = NGF IGN69. Origine locale = CC44 (E 1888780, N 3122645)'];let b=1;
 const put=(n,G,M)=>{L.push('o '+n);const p=G.attributes.position,I=G.index;const v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(M)v.applyMatrix4(M);L.push(`v ${v.x.toFixed(2)} ${(-v.z).toFixed(2)} ${v.y.toFixed(2)}`)}const n3=I?I.count:p.count;for(let i=0;i<n3;i+=3)L.push(I?`f ${I.getX(i)+b} ${I.getX(i+1)+b} ${I.getX(i+2)+b}`:`f ${i+b} ${i+1+b} ${i+2+b}`);b+=p.count};
 for(const m of picks)if(m.name!=='terrain')put(m.name,m.geometry);{const w=TR.w,s=4,W=Math.floor((TR.w-1)/s)+1,H=Math.floor((TR.h-1)/s)+1;L.push('o terrain');for(let j=0;j<H;j++)for(let i=0;i<W;i++)L.push(`v ${(TR.x0+i*s*TR.s).toFixed(2)} ${(TR.y0+j*s*TR.s).toFixed(2)} ${(ZZ[j*s*w+i*s]/800-30).toFixed(2)}`);for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i+b;L.push(`f ${a} ${a+1} ${a+W+1}`,`f ${a} ${a+W+1} ${a+W}`)}b+=W*H}
 gabs.forEach((g,i)=>g.o.children.forEach((m,k)=>{m.updateWorldMatrix(true,false);put(`gabarit_${i+1}_${g.k}_${k}`,m.geometry,m.matrixWorld)}));
 try{await dl.save({filename:'chateau-dif-maquette.obj',data:new Blob([L.join('\n')],{type:'text/plain'})});hint('');}catch(e){hint('Export annulé ou refusé par le navigateur.');setTimeout(()=>hint(''),4000)}}})();

/* ---------- interface ---------- */
$('#views').innerHTML=VIEWS.map((v,i)=>`<button data-i="${i}">${esc(v.n)}</button>`).join('');$('#views').onclick=e=>{const b=e.target.closest('[data-i]');if(b)fly(VIEWS[b.dataset.i])};
$('#layers').innerHTML=LAYERS.map(l=>`<button data-layer="${l.id}" aria-pressed="false">${esc(l.t)}</button>`).join('');$('#lay').dataset.vide=$('#lay').innerHTML;$('#layers').onclick=e=>{const b=e.target.closest('[data-layer]');if(b)setLayer(b.dataset.layer)};
let ch=0;function chap(i,go=true){ch=(i+CH.length)%CH.length;const c=CH[ch];$('#chy').textContent=c.y;$('#cht').textContent=c.t;$('#chb').innerHTML=c.graf?grLi()+c.b:c.b;$('#chn').textContent=`${ch+1} sur ${CH.length}`;SCN.use([c.set||(c.y==='1516'?'-':'now')]);if(!c.graf)lampI=0;$('#scn').innerHTML=(c.sc||[]).map((q,k)=>`<button data-sc="${k}" aria-pressed="false"><svg><use href="#i-${q.lamp?'cell':q.f&&!q.lamp?'pers':'maq'}"/></svg><span><b>${esc(q.t)}</b>${q.s?`<small>${esc(q.s)}</small>`:''}</span></button>`).join('');$('#chi').innerHTML=0?`<figure><img src="arch/${c.img}.jpg" alt="${esc(c.alt)}"><figcaption>${esc(c.cap)}</figcaption></figure>`:c.graf?grUI():'';if(c.graf)graf(grS||GR[0],false);$('#chd').innerHTML=CH.map((q,k)=>`<button data-c="${k}" aria-pressed="${k===ch}">${esc(q.y.split(/[ ,–]/)[0])}</button>`).join('');{const b=$('#chd').children[ch];$('#chd').scrollLeft=b.offsetLeft-120}if(go){S.cut=c.cut||0;$('#cut').value=S.cut;S.cutv=0;$('#cutv').value=0;setCut();if(c.day!=null){S.day=c.day;syncDay()}if(c.graf){setHour(c.h);fly(grS.v,3200)}else if(c.sc)scene1(0,3200);else{setHour(c.h);fly(c.v,3200)}}}
$('#chd').onclick=e=>{const b=e.target.closest('[data-c]');if(b)chap(+b.dataset.c)};$('#prev').onclick=()=>chap(ch-1);$('#next').onclick=()=>chap(ch+1);
const sceneBtn=k=>document.querySelectorAll('[data-sc]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sc===k));
function scene1(k,ms=2600){const c=CH[ch],q=c.sc[k];if(q.g){setHour(c.h);graf(grS||GR[0]);sceneBtn(k);return}sceneBtn(k);SCN.use([q.set||c.set]);S.cut=q.cut||0;$('#cut').value=S.cut;S.cutv=0;$('#cutv').value=0;setCut();setHour(q.h??c.h);const v=q.l?{p:LOC(...q.l.p),t:LOC(...q.l.t)}:q.v;if(q.lamp){lampe.position.copy(V(...LOC(...q.lamp)));lampI=q.lamp[3]*1.9}else lampI=0;fly({...v,f:q.f},ms)}
$('#scn').onclick=e=>{const b=e.target.closest('[data-sc]');if(b)scene1(+b.dataset.sc)};
function mode(m){S.mode=m;if(m==='histoire')TP.weather(false);if(m!=='histoire'){SCN.use(['now']);lampI=0;if(fovT!==38)fly(VIEWS[0])}document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-selected',b.dataset.mode===m));document.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==m);$('#panel').scrollTop=0;document.body.dataset.m=m;if(m!=='analyse'&&S.layer)setLayer(S.layer);wind.visible=(S.layer==='vent')||$('#wv').checked;if(m==='histoire')chap(ch);else if(S.cut&&m!=='voir'){S.cut=0;$('#cut').value=0;setCut()}$('#panel').classList.remove('min')}
/* un clic ouvre, un double-clic masque ou rappelle toute l'interface */
let was=[false,false];const cls=document.body.classList,clean=v=>{cls.toggle('clean',v);$('#restore').hidden=!v;if(v)hint('')};
const text=v=>{cls.toggle('notext',!v);document.querySelectorAll('[data-mode]').forEach(b=>b.dataset.mode===S.mode?b.setAttribute('aria-expanded',v):b.removeAttribute('aria-expanded'))};
/* clic sur l'icône active : cache ou rappelle le texte ; autre icône : ouvre ; double-clic : masque tout */
document.querySelectorAll('[data-mode]').forEach(b=>{b.onclick=e=>{if(e.detail>1)return;const c=cls.contains('clean'),n=cls.contains('notext'),same=S.mode===b.dataset.mode;was=[c,same&&n];if(c){clean(false);if(!same)mode(b.dataset.mode);text(true)}else if(same)text(n);else{mode(b.dataset.mode);text(true)}};b.ondblclick=()=>{text(!was[1]);clean(!was[0])}});
$('#hide').onclick=()=>clean(true);$('#restore').onclick=()=>clean(false);
$('#pers').onclick=e=>{const v=!PPL.on;PPL.show(v);e.currentTarget.setAttribute('aria-pressed',v)};
$('#names').onclick=e=>{S.labels=!S.labels;$('#lbl').checked=S.labels;e.currentTarget.setAttribute('aria-pressed',S.labels)};
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>moment(b.dataset.m));
document.querySelectorAll('[data-spd]').forEach(b=>b.onclick=()=>{fSpd=+b.dataset.spd;rideUI()});$('#quit').onclick=()=>fly(VIEWS[0]);$('#skip').onclick=()=>walk(0);
$('#wk').insertAdjacentHTML('beforeend',WK.ST.map((s,i)=>`<button data-st="${i}" style="left:${(s.d/WK.len*100).toFixed(1)}%" aria-label="${esc(s.t)}" title="${esc(s.t)}"></button>`).join(''));$('#wk').onclick=e=>{const b=e.target.closest('[data-st]');if(b)WK.go(+b.dataset.st)};
$('#wq').onclick=()=>fly(VIEWS[0]);$('#wp').onclick=()=>WK.pause();$('#we').onclick=()=>WK.setEye(!WK.eye);$('#wb').onclick=()=>WK.go(Math.max(0,WK.st-1));$('#wf').onclick=()=>WK.go(Math.min(WK.ST.length-1,WK.st+1));document.querySelectorAll('[data-ws]').forEach(b=>b.onclick=()=>WK.setSp(+b.dataset.ws));$('#walk0').onclick=()=>walk(0);
$('#sgo').onclick=()=>storm(0);$('#stm').onclick=()=>{if(TP.wx){if(TP.on)fly(VIEWS[0]);TP.weather(false)}else{if(follow||WK.on)fly(VIEWS[0]);TP.weather(true)}};$('#sq').onclick=()=>{fly(VIEWS[0]);TP.weather(false)};$('#sp').onclick=()=>TP.pause();$('#skq').onclick=()=>TP.go(2);$('#sre').onclick=()=>TP.go(0);$('#sca').onclick=()=>{TP.stop();TP.weather(false);$('#ferry').click()};$('#sis').onclick=()=>fly({p:[74,104,15],t:[-10,30,12],f:50});document.querySelectorAll('[data-ss]').forEach(b=>b.onclick=()=>TP.setSp(+b.dataset.ss));$('#fold').onclick=()=>{const m=$('#panel').classList.toggle('min');$('#fold').setAttribute('aria-expanded',!m);$('#fold').textContent=m?'Ouvrir':'Réduire'};
function syncDay(){document.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.day===S.day))}
document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{S.day=+b.dataset.day;syncDay();setHour(S.h);sunLayer()});document.querySelectorAll('[data-wind]').forEach(b=>b.onclick=()=>{S.wind=+b.dataset.wind;windInit=false;document.querySelectorAll('[data-wind]').forEach(q=>q.setAttribute('aria-pressed',q===b));setWind()});
$('#hour').oninput=e=>{setHour(+e.target.value)};$('#force').oninput=e=>{S.force=e.target.value/100;setWind()};$('#cut').oninput=e=>{if(!S.cut&&!flyA)fly({p:[-36,-36,72],t:[-73,5,27]});S.cut=+e.target.value;setCut()};$('#cutv').oninput=e=>{if(!S.cutv)fly({p:[-60,-66,40],t:[-74,6,30]});S.cutv=+e.target.value;setCut()};$('#wv').onchange=e=>{wind.visible=e.target.checked||S.layer==='vent'};$('#lbl').onchange=e=>S.labels=e.target.checked;$('#lit').onchange=e=>{S.light=e.target.checked;light()};

$('#ferry').onclick=()=>{if(follow)return;TP.stop();TP.weather(false);if(S.mode==='histoire')mode('voir');S.cut=0;$('#cut').value=0;setCut();follow=true;flyA=null;fovT=38;tFerry=.004;fy=null;fSpd=1;rideUI()};
function rideUI(){document.body.classList.toggle('ride',follow);document.querySelectorAll('[data-spd]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.spd===fSpd))}
let rT=0;function ride(s){if(fr%6)return;$('#trk i').style.width=$('#trk svg').style.left=(s*100).toFixed(1)+'%';const m=(1-s)*routeL,sec=m/(62*fSpd);$('#left').textContent=m<60?'Accostage':`${(m/1000).toFixed(1).replace('.',',')} km, encore ${sec>59?Math.floor(sec/60)+' min ':''}${Math.round(sec%60)} s`}
addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if(S.mode==='histoire'){if(e.key==='ArrowRight')chap(ch+1);if(e.key==='ArrowLeft')chap(ch-1)}if(e.key==='h'||e.key==='H')clean(!document.body.classList.contains('clean'));if(e.key==='Escape'){if(document.body.classList.contains('clean'))clean(false);placing=null;hint('');$('#card').hidden=true}});
{const n=new Date(),d0=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate());document.querySelectorAll('[data-date]').forEach(e=>{const[y,m,d]=e.dataset.date.split('-').map(Number),k=Math.round((Date.UTC(y,m-1,d)-d0)/864e5);e.textContent=k>1?`dans ${k} jours`:k===1?'demain':k===0?'aujourd’hui':'passé'})}

/* ---------- boucle ---------- */
function size(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;sideV=null;cam.updateProjectionMatrix();const k=small?.35:.5;rRT.setSize(Math.max(256,w*PR*k|0),Math.max(256,h*PR*k|0));dirty=4}
addEventListener('resize',size);
const rp=new THREE.Plane(),rq=new THREE.Vector4(),q4=new THREE.Vector4(),va=new THREE.Vector3(),vb=new THREE.Vector3();
function mirror(){va.setFromMatrixPosition(cam.matrixWorld);const m=cam.matrixWorld.elements;rCam.position.set(va.x,-va.y,va.z);vb.set(-m[8],-m[9],-m[10]);const tx=va.x+vb.x,ty=va.y+vb.y,tz=va.z+vb.z;rCam.up.set(m[4],-m[5],m[6]).multiplyScalar(1);rCam.up.set(0,1,0).applyQuaternion(cam.quaternion);rCam.up.y*=-1;rCam.lookAt(tx,-ty,tz);rCam.near=cam.near;rCam.far=cam.far;rCam.updateMatrixWorld();rCam.projectionMatrix.copy(cam.projectionMatrix);
 rM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rCam.projectionMatrix).multiply(rCam.matrixWorldInverse);
 rp.setFromNormalAndCoplanarPoint(vb.set(0,1,0),va.set(0,-.12,0)).applyMatrix4(rCam.matrixWorldInverse);rq.set(rp.normal.x,rp.normal.y,rp.normal.z,rp.constant);const p=rCam.projectionMatrix;q4.x=(Math.sign(rq.x)+p.elements[8])/p.elements[0];q4.y=(Math.sign(rq.y)+p.elements[9])/p.elements[5];q4.z=-1;q4.w=(1+p.elements[10])/p.elements[14];rq.multiplyScalar(2/rq.dot(q4));p.elements[2]=rq.x;p.elements[6]=rq.y;p.elements[10]=rq.z+1;p.elements[14]=rq.w;
 const vis=[sky,sea,grass,PPL.grp,wind,fluxG,sight,routeLine,mG,beam].map(o=>[o,o.visible]);vis.forEach(v=>v[0].visible=false);const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rRT);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,rCam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=au;vis.forEach(v=>v[0].visible=v[1])}
let last=performance.now(),tFerry=.35,fy=null,frames=0,acc=0,slow=0,fr=0;const fp=new THREE.Vector3(),fd=new THREE.Vector3();
renderer.shadowMap.autoUpdate=false;let shK='';
function frame(now){const dt=Math.min((now-last)/1000,.08);last=now;U.uT.value+=calm?dt*.25:dt;const t=U.uT.value;fr++;
 if(flyA){let k=(now-flyA.s)/flyA.ms;if(k>=1){k=1}const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;cam.position.lerpVectors(flyA.p0,flyA.p,e);const lift=Math.min(flyA.p0.distanceTo(flyA.p)*.10,400)*Math.sin(Math.PI*e);cam.position.y+=lift;ctl.target.lerpVectors(flyA.t0,flyA.t,e);if(k===1)flyA=null}
 if(!TP.wx||follow)tFerry+=dt*(follow?62*fSpd:11)/routeL;if(tFerry>1.06){tFerry=0;if(follow)walk(0)}if(follow&&tFerry>=1.0)walk(0);if(WK.on){tFerry=1;WK.tick(dt,t);if(fr%6===0){const k=WK.d/WK.len*100;$('#wk i').style.width=$('#wk svg').style.left=k.toFixed(1)+'%';$('#wl').textContent=WK.done?'Arrivé':`encore ${Math.round(WK.left())} m`}}const s=clamp(tFerry,0,1);route.getPointAt(s,fp);route.getTangentAt(s,fd);ferry.position.copy(fp);ferry.position.y=-.55+Math.sin(t*1.1)*(.06+S.force*.35)*(WK.on?.2:1);ferry.rotation.set(Math.sin(t*.9)*S.force*.07,Math.atan2(-fd.z,fd.x),Math.sin(t*1.3)*S.force*.05);ferry.userData.w.visible=s>.012&&s<.985;ferry.rotation.order='XYZ';TP.tick(dt,t);if(TP.on&&fr%6===0){$('#sk i').style.width=$('#sk svg').style.left=(TP.prog()*100).toFixed(1)+'%';if(TP.ph>=3&&TP.ph<5){const m=v=>(v<0?'−':'+')+Math.abs(v).toFixed(1).replace('.',',')+' m';$('#sg').textContent=m(TP.gap);const[a,b]=TP.span;$('#sr').textContent=`de ${m(a)} à ${m(b)}`}}PPL.tick(cam.position,t,SCN.act);if(follow)ride(s);
 if(follow){const D=mix(48,95,sm(0,.35,s)),g=tv.copy(fp).addScaledVector(fd,-D).add(vb.set(0,mix(17,26,s),0));if(!fy)cam.position.copy(g);else cam.position.lerp(g,1-Math.exp(-dt*1.8*Math.max(1,fSpd*.95)));fy=1;ctl.target.lerp(vb.copy(fp).addScaledVector(fd,60).setY(8),1-Math.exp(-dt*2.5*Math.max(1,fSpd*.95)))}
 if(Math.abs(cam.fov-fovT)>.05)cam.fov+=(fovT-cam.fov)*(1-Math.exp(-dt*2.4));if(twn){twn.k=Math.min(1,(performance.now()-twn.s)/1500);const e=twn.k*twn.k*(3-2*twn.k);setHour(twn.a+(twn.b-twn.a)*e,true);if(twn.k===1){twn=null;envAt=-1}}
 {const w=innerWidth,g=cls.contains('clean')||cls.contains('notext')||w<=860?0:WK.on||TP.on?-150:follow?0:208;if(sideV==null||Math.abs(sideV-g)>.5){sideV=sideV==null?g:sideV+(g-sideV)*(1-Math.exp(-dt*6));cam.setViewOffset(w,innerHeight,-sideV,small&&!cls.contains('clean')&&!cls.contains('notext')?innerHeight*(TP.on?.24:WK.on?.15:.12):0,w,innerHeight)}}
 ctl.update();const gy=Math.max(hAt(cam.position.x,-cam.position.z),0)+1.55;if(cam.position.y<gy)cam.position.y=gy;
 const D=cam.position.distanceTo(ctl.target);cam.near=clamp(Math.min(D*.03,cam.position.y*.25),.25,30);cam.updateProjectionMatrix();
 if(cam.position.distanceToSquared(lampe.position)<900)grLoad();lampe.intensity=lampI*sm(15,8,cam.position.distanceTo(lampe.position));grG.visible=D<400;
 sky.position.copy(cam.position);sea.material.uniforms.uC.value.set(cam.position.x,cam.position.z);
 for(let i=0;i<46;i++){const a=t*(.10+.05*Math.sin(i*7))*(i%2?1:-1)+i*1.9,r=26+((i*37)%95);O4.position.set(-48+Math.cos(a)*r*1.25,33+((i*13)%26)+Math.sin(t*.4+i)*3,-2+Math.sin(a)*r);O4.rotation.set(0,-a+(i%2?Math.PI:0),(i%2?1:-1)*.32);O4.scale.setScalar(.62);O4.updateMatrix();gulls.setMatrixAt(i,O4.matrix)}gulls.instanceMatrix.needsUpdate=true;gulls.visible=U.uDay.value>.15;
 beam.visible=U.uNight.value>.03;beam.rotation.y=t*.62;if(wind.visible)windStep(dt||.016);
 if(fluxG.visible)for(const m of flowPts){fluxG.userData[m.userData.c].getPointAt((m.userData.o+t*(m.userData.c==='pub'?.022:.016))%1,m.position);m.position.y+=.4}
 if(envAt<0&&(!twn||fr%8===0)){envUpdate();envAt=1}
 // ombres : cadrage selon la distance
 const near=Math.hypot(ctl.target.x+10,ctl.target.z)<420,R=clamp(D*.75,26,185),cx=near?ctl.target.x:0,cz=near?ctl.target.z:0,RR=near&&D<250?R:185,px=RR*2/sun.shadow.mapSize.x*6,X=Math.round((RR===185?-5:cx)/px)*px,Zc=Math.round((RR===185?0:cz)/px)*px,k=[X.toFixed(1),Zc.toFixed(1),RR.toFixed(0)].join();
 if(dirty>0||k!==shK||fr%40===0){shK=k;const d=sun.userData.d;sun.target.position.set(X,15,Zc);sun.position.copy(sun.target.position).addScaledVector(d,400);const c=sun.shadow.camera;c.left=c.bottom=-RR;c.right=c.top=RR;c.near=80;c.far=760;c.updateProjectionMatrix();sun.shadow.normalBias=.03+RR*.0008;renderer.shadowMap.needsUpdate=true;if(dirty>0)dirty--}
 cam.updateMatrixWorld();sea.material.uniforms.uRef.value=useRef?1:0;if(useRef&&cam.position.y<2600)mirror();
 renderer.render(scene,cam);labels();
 acc+=dt;frames++;if(acc>2.5){const f=frames/acc;frames=acc=0;if(document.visibilityState==='visible'){if(f<24){if(++slow>=2){slow=0;if(PR>.9){PR=Math.max(.85,PR*.82);renderer.setPixelRatio(PR);size()}else if(useRef)useRef=false;else if(grass.visible)grass.visible=false}}else slow=0}}
 requestAnimationFrame(frame)}
window.__if={TP,storm,U,WK,walk,scene1,clean,PPL,SCN,moment,LOC,get fol(){return follow},graf,GR,uL,grG,lampe,S,fly,setHour,setLayer,setCut,mode,chap,VIEWS,cam,ctl,light,setWind,hAt,info,gabs,setFerry:v=>{tFerry=v},wind,syncDay,add(g){gabs.push(g);sel=g;gBuild(g);gUI()}};
text(true);size();fly(VIEWS[0],0);syncDay();setHour(S.h);$('#force').value=S.force*100;setWind();setCut();gUI();mode('voir');chap(0,false);await step('Première image',97);envUpdate();
requestAnimationFrame(t=>{last=t;frame(t);$('#load').classList.add('off');setTimeout(()=>$('#load').remove(),900)});
