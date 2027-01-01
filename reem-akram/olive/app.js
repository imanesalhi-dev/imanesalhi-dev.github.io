import * as THREE from 'three';
import T from './theme.js';
import * as S from './sound.js';
import {TOTAL,CATS,P,PATH,SERVICES,PARTNERS} from './data.js';
import {CONTACT} from './contact.js';
import {Veil} from './veil.js';
import {Room} from './hero.js';
import {Mixer,Still,Lamps,Chest,Board,Living,cover,put,tex} from './plates.js';
import {Book} from './book.js';
import META from './meta.js';
import BOARD from './board.js';
import {Viewer} from './viewer.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover)').matches,B=document.body;
if('scrollRestoration' in history)history.scrollRestoration='manual';
/* ---- small helpers ---- */
const tw=[];const tween=(d,f,e=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2)=>new Promise(ok=>tw.push({t:0,d,f,e,ok}));
const runTweens=dt=>{for(let i=tw.length;i--;){const q=tw[i];q.t=Math.min(1,q.t+dt/q.d);q.f(q.e(q.t));if(q.t>=1){tw.splice(tw.indexOf(q),1);q.ok()}}};
const press=(l,b)=>l.forEach(x=>x.setAttribute('aria-pressed',x==b));
const copyText=async(t,el)=>{try{await navigator.clipboard.writeText(t);return true}catch(e){const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);return document.execCommand?.('copy')}};
const mo={x:innerWidth/2,y:innerHeight/2};addEventListener('pointermove',e=>{mo.x=e.clientX;mo.y=e.clientY},{passive:true});
/* ---- one canvas for every picture that moves ---- */
const gl=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,powerPreference:'high-performance'});gl.autoClear=false;gl.setClearColor(new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()),1);gl.shadowMap.type=THREE.PCFShadowMap;gl.toneMapping=THREE.NoToneMapping;
const room=Room(T,gl),U=room.U,living=Living(gl,S,META,T.dye,calm),mixer=Mixer(gl),desk=Still(gl,'dk'),chest=Chest(gl,T.id=='ol'?[.90,.97,.87]:[1.01,.91,.81]),board=Board(gl,S,BOARD,calm);let W=0,H=0;
const size=()=>{W=document.documentElement.clientWidth;H=innerHeight;gl.setPixelRatio(Math.min(devicePixelRatio||1,W>1500?1.35:1.75));gl.setSize(W,H,false);mixer.size(W,H,gl.getPixelRatio())};size();addEventListener('resize',size);
/* ---- lights: olive wakes up lamp by lamp, cognac waits in the dark for the light in your hand ---- */
const DK=T.spot?.06:0,L={room:0,led:0,lamp:0,wr:T.spot?0:1,ws:T.spot?0:1,wl:1,t:-1};
const lights=()=>{L.t=0;L.room=DK;L.led=0;L.lamp=0;setTimeout(()=>T.lampAt&&S.lamp(),700);if(!T.spot)setTimeout(()=>S.leds(),1500)};
const lb=()=>{$('#lR').setAttribute('aria-pressed',!!L.wr);$('#lS').setAttribute('aria-pressed',!!L.ws)};
$('#lR').onclick=()=>{L.t=99;L.wr=L.wr?0:1;S.wake();S.lamp();lb()};$('#lS').onclick=()=>{L.t=99;L.ws=L.ws?0:1;S.wake();L.ws?S.leds():S.lamp();lb()};lb();
if(T.lampAt){$('#lamp').hidden=false;$('#lamp').onclick=()=>{L.t=99;L.wl=L.wl?0:1;S.wake();S.lamp()}}
let lit0=0;const stepLights=dt=>{const up=T.spot?ss(.10,.42,ht):0;if(up>.3&&!lit0){lit0=1;if(!veil.active)S.leds()}if(up<.05)lit0=0;let r=Math.max(L.wr?1:DK,up),s=Math.max(L.ws,up),l=L.wl;if(L.t>=0&&L.t<99){L.t+=dt;const t=L.t;l=t<.7?0:t<1.1?(Math.sin(t*70)>.1?1:.2):1;if(!T.spot){s=clamp((t-1.4)/1.9);r=t<.2?.05:lerp(.10,1,ss(2.6,4.6,t))}L.lamp=l;L.led+=(s-L.led)*(T.spot?.1:1);L.room+=(r-L.room)*(T.spot?.1:1);if(t>5)L.t=99;return}const e=1-Math.exp(-dt*(calm?20:7));L.room+=(r-L.room)*e;L.lamp+=(l-L.lamp)*e;L.led+=(s-L.led)*(1-Math.exp(-dt*3.4))};
/* ---- the cover ---- */
const veil=Veil(S,{app:B,tween,calm,onopen(){B.classList.add('open')}});veil.onrise=()=>{if(!veil.went){veil.went=1;scrollTo(0,0);setTimeout(lights,900)}};
/* ---- the shelves: one book for each sector, each one at its own place ---- */
const top=$('#top');let ht=0,hT=0,hover=-1;const heroMax=()=>top.offsetHeight-H,to=p=>scrollTo({top:p*heroMax(),behavior:calm?'auto':'smooth'});$('#cue').onclick=()=>{S.wake();S.glide();to(.80)};
const order=CATS.flatMap(([k])=>P.filter(p=>p.cat==k)),cnt=CATS.map(([k])=>P.filter(p=>p.cat==k).length),num=n=>n+(n>1?' projects':' project');
const Z={i:-1,z:0,c:null},bk=Book(gl,S,{tween,cats:CATS,projects:P}),bUI=$('#bUI'),nr=$('#near');
CATS.forEach(([k,n],i)=>{const b=document.createElement('button');b.innerHTML=`<b>${n}</b><span>${cnt[i]}</span>`;b.setAttribute('aria-label',`${n}, ${num(cnt[i])}. Go to the book`);const on=v=>{hover=v?i:hover==i?-1:hover;if(v){S.tick();bk.prepare(k);room.insert(Z.i<0?i:Z.i)}};b.onpointerenter=()=>on(1);b.onpointerleave=()=>on(0);b.onfocus=()=>on(1);b.onblur=()=>on(0);b.onclick=()=>{S.wake();Z.i==i?openBook():goBook(i)};$('#tags').append(b)});
let zt=0;const nrUI=()=>{const on=Z.i>=0&&!bk.active;nr.classList.toggle('on',on);B.classList.toggle('zm',Z.i>=0);if(Z.i>=0){nr.querySelector('b').textContent=CATS[Z.i][1];nr.querySelector('span').textContent=num(cnt[Z.i])}};
async function goBook(i){if(bk.active||bk.busy)return;const was=Z.i;Z.i=i;room.insert(i);bk.prepare(CATS[i][0]);S.glide();nrUI();const s=scrollY,m=heroMax();if(Math.abs(s/m-.86)>.10)scrollTo({top:.86*m,behavior:'instant'});Z.y=scrollY;if(was<0){const a=Z.z,n=++zt;Z.c=null;await tween(calm?.01:1.7,t=>{if(n==zt)Z.z=lerp(a,1,t)})}}
async function leaveBook(){if(Z.i<0||bk.active)return;Z.i=-1;nrUI();S.leave();const a=Z.z,n=++zt;await tween(calm?.01:1.2,t=>{if(n==zt)Z.z=lerp(a,0,t)})}
const rectOf=i=>{const b=T.bk[i].b,[x,y]=room.at([b[0],b[1]],W,H),[x1,y1]=room.at([b[2],b[3]],W,H);return{x:(x+x1)/2,y:(y+y1)/2,w:x1-x,h:y1-y}};
async function openBook(){if(Z.i<0||bk.active||Z.z<.9)return;B.classList.add('bk');const r=rectOf(Z.i);nr.classList.remove('on');await bk.show(CATS[Z.i][0],r);bUI.classList.add('on');bkU();bUI.querySelector('.op').focus({preventScroll:true,focusVisible:false})}
async function shutBook(){if(!bk.active||bk.busy)return;bUI.classList.remove('on');await bk.close();B.classList.remove('bk');nrUI()}
const bkU=()=>{const p=bk.list[bk.i];if(!p)return;bUI.querySelector('.pgn').textContent=`${bk.i+1} of ${bk.n}`;bUI.querySelector('.pv').disabled=!bk.i;bUI.querySelector('.nx').disabled=bk.i>=bk.n-1;bUI.querySelector('.op').setAttribute('aria-label',`${p.name}, ${p.kind}. Enter the room`)};
const flip=async d=>{S.wake();if(bk.busy||!bk.list[bk.i+d])return;const q=bk.flip(d);await q;bkU()},inPage=()=>{const p=bk.list[bk.i];if(bk.busy||!p)return;S.wake();bUI.classList.remove('on');bk.enter(()=>openCase(p))};
bUI.querySelector('.pv').onclick=()=>flip(-1);bUI.querySelector('.nx').onclick=()=>flip(1);bUI.querySelector('.cl').onclick=shutBook;{const o=bUI.querySelector('.op');o.onclick=()=>{if(!o.mv)inPage()};o.onpointerenter=()=>bk.hover=1;o.onpointerleave=()=>bk.hover=0;const l=bUI.querySelector('.lf');l.onclick=()=>flip(-1);let g=null;bUI.addEventListener('pointerdown',e=>{g=e.clientX;o.mv=0});bUI.addEventListener('pointerup',e=>{if(g==null)return;const d=e.clientX-g;g=null;if(Math.abs(d)>44){o.mv=1;flip(d<0?1:-1);setTimeout(()=>o.mv=0,60)}})}
bUI.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)+Math.abs(e.deltaX)>24&&!bk.busy)flip(e.deltaY+e.deltaX>0?1:-1)},{passive:true});
nr.querySelector('.op').onclick=()=>{S.wake();openBook()};nr.querySelector('.bkx').onclick=()=>{S.wake();leaveBook()};for(const[c,d]of[['.pv',-1],['.nx',1]])nr.querySelector(c).onclick=()=>{S.wake();goBook((Z.i+d+5)%5)};
$('#spot').onclick=()=>{S.wake();openBook()};
let pz='';
function hero(dt,time,w,h,mx,my){
 const as=w/h,e=1-Math.exp(-dt*(calm?30:6));hT=clamp(scrollY/heroMax());ht+=(hT-ht)*e;if(Math.abs(hT-ht)<1e-4)ht=hT;
 const a=clamp((ht-.10)/.62),mv=ss(0,1,a),c0=room.cover(as),c1=room.shelf(as,clamp((ht-.70)/.28));room.morph(T.cut?mv:ss(.12,.92,a));
 let x=lerp(c0.x,c1.x,mv),y=lerp(c0.y,c1.y,mv),q=c0.h*Math.pow(c1.h/c0.h,mv);if(T.cut)x+=Math.sin(mv*Math.PI)*150;else q*=1-.08*Math.sin(mv*Math.PI);
 if(Z.i>=0){const n=room.near(as,Z.i);if(!Z.c)Z.c={...n};const k=1-Math.exp(-dt*(calm?60:4.2)),d=Math.hypot(n.x-Z.c.x,n.y-Z.c.y);Z.c.x+=(n.x-Z.c.x)*k;Z.c.y+=(n.y-Z.c.y)*k;Z.c.h+=(n.h+d*.75-Z.c.h)*k}
 const zo=Z.z;if(zo>0&&Z.c){const nh=q*Math.pow(Z.c.h/q,zo),f=(q-nh)/(q-Z.c.h||1);x=lerp(x,Z.c.x,f);y=lerp(y,Z.c.y,f);q=nh}
 let dy=0;if(veil.active&&veil.went){const hd=T.spot?.295:.455;dy=q*clamp(veil.peak+.065-hd,0,.32)*(1-ss(0,.38,veil.up||0));y-=dy}
 const bo=bk.active?bk.gap:0;U.C.value.set(x,y);U.hh.value=q;U.as.value=as;U.C0.value.set(c0.x,c0.y-dy);U.h0.value=c0.h;U.slide.value=T.cut?ss(.0,.62,a):0;U.near1.value=0;U.lin.value=0;U.wp.value=0;U.tn.value.w=0;U.tmp.value.set(1,1,1);U.cut.value=T.cut;
 const inn=Z.i<0||room.io==Z.i;U.nk.value+=((room.io>=0&&inn&&zo>.02?1:0)-U.nk.value)*(1-Math.exp(-dt*12));U.gk.value=bo;U.dk.value=bk.active?ss(0,1,bk.gap)*.0+ss(.1,1,bk.open||0)*.92+bo*.0:0;
 stepLights(dt);U.room.value=L.room*(1-.14*zo);U.led.value=L.led;U.lamp.value=L.lamp;U.night.value+=((1-L.room)*(veil.active&&!veil.went?0:1)-U.night.value)*e;U.sr.value=as<1?.27:.38;
 const mm=U.m.value,wd=!fine&&T.spot,tx=wd&&!held?.5+Math.sin(time*.5)*.30:mx*.5+.5,ty=wd&&!held?.72+Math.cos(time*.37)*.10:my*.5+.5,e2=1-Math.exp(-dt*(calm?30:9));mm.x+=(tx-mm.x)*e2;mm.y+=(ty-mm.y)*e2;const o=U.o.value,k=(1-zo*.8)*(calm?0:1);o.x+=((mx*.016+Math.sin(time*.35)*.003)*k-o.x)*e;o.y+=((my*.010+Math.cos(time*.3)*.002)*k-o.y)*e;U.tm.value=calm?0:time%7;
 const hi=Z.i<0?hover:-1,on=hi>=0&&ht>.55;U.ha.value+=((on?1:0)-U.ha.value)*(1-Math.exp(-dt*8));if(on){const b=T.bk[hi].b;U.hl.value.set((b[0]+b[2])/2,(b[1]+b[3])/2,150)}
 room.render();bk.render(dt,w,h,mx,my,calm);
 const cv=1-ss(.06,.20,ht),tg=ss(.62,.74,ht)*(1-ss(.0,.35,zo))*(bk.active?0:1),key=[cv,tg,zo,W,H,x,y,q,bk.active].map(v=>+v).join();
 if(pz!=key){pz=key;const vis=(el,v)=>{el.style.opacity=v;el.style.visibility=v>.01?'visible':'hidden'};vis($('#cov'),cv);vis($('#cue'),cv);$('#cov').style.translate=`${-(1-cv)*80}px 0`;vis($('#tags'),tg);vis($('#shT'),tg);vis($('#sws'),(1-zo)*(1-ss(.9,1,ht)*.0));
  [...$('#tags').children].forEach((b,i)=>{const r=rectOf(i);b.style.setProperty('--h',r.h.toFixed(1)+'px');b.style.setProperty('--w',r.w.toFixed(1)+'px');b.style.transform=`translate(${r.x.toFixed(1)}px,${(r.y-r.h/2).toFixed(1)}px)`;b.style.opacity=r.x>14&&r.x<w-14?1:0;b.classList.toggle('rt',r.x>w-130);b.classList.toggle('lt',r.x<70)});
  const sp=$('#spot');sp.hidden=!(Z.i>=0&&zo>.9&&!bk.active);if(!sp.hidden){const r=rectOf(Z.i);sp.style.cssText=`left:${r.x-r.w/2-8}px;top:${r.y-r.h/2-8}px;width:${r.w+16}px;height:${r.h+16}px`}
  if(T.lampAt){const[X,Y]=room.spot1(T.lampAt,w,h),b=$('#lamp');b.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;b.style.visibility=ht<.16?'visible':'hidden'}}
 if(bk.active&&!bk.busy){const{r,l}=bk.rects(),o=bUI.querySelector('.op'),f=bUI.querySelector('.lf'),k=[...r,...l].map(Math.round).join();if(bUI.k!=k){bUI.k=k;o.style.cssText=`left:${r[0]}px;top:${r[1]}px;width:${r[2]-r[0]}px;height:${r[3]-r[1]}px`;f.style.cssText=`left:${l[0]}px;top:${l[1]}px;width:${l[2]-l[0]}px;height:${l[3]-l[1]}px`}}
}
let held=false;addEventListener('pointerdown',()=>held=true);for(const k of['pointerup','pointercancel'])addEventListener(k,()=>held=false);
let zone=0;const heroSound=()=>{const z=ht<.14?0:1;if(z!=zone){if(!veil.active)z>zone?S.glide():S.leave();zone=z}};
const enter={room(){living.drop()},press(){lampsOn()},works(){openDrawer(0)}};
const quad=(f,un)=>{const s=new THREE.Scene(),k=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:un,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f+'\n#include <colorspace_fragment>\n}',depthTest:false,depthWrite:false}));k.frustumCulled=false;s.add(k);return s},u=v=>({value:v}),oc=room.oc;
/* ---- about us: the years on a vertical line ---- */
const tl0=$('#tl'),ab=$('#about');PATH.forEach((p,i)=>{const l=document.createElement('li');l.innerHTML=`<button><b>${p.y}</b><strong>${p.name}</strong><span>${[p.role,p.when].filter(Boolean).join('<br>')}</span></button>`;l.firstChild.onclick=()=>{S.wake();S.tick();const m=ab.offsetHeight-H;scrollTo({top:ab.offsetTop+m*(i+.5)/PATH.length,behavior:calm?'auto':'smooth'})};tl0.append(l)});
let tlN=-1;const timeline=()=>{const m=ab.offsetHeight-H,f=clamp((scrollY-ab.offsetTop)/m),n=Math.min(PATH.length-1,Math.floor(f*PATH.length));if(n!=tlN){if(tlN>=0&&onScreen.has('about'))S.tick();tlN=n;[...tl0.children].forEach((l,i)=>{l.classList.toggle('on',i==n);l.classList.toggle('dn',i<=n)})}const d=tl0.children[n].offsetTop+14;tl0.style.setProperty('--y',d+'px')};
/* ---- services: one room, six stages ---- */
const tl=new THREE.TextureLoader(),blk=new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1);blk.needsUpdate=true;const tx=(n,c)=>{const q=u(blk);q.go=()=>{q.go=()=>{};tl.load(`i/${n}.webp`,x=>{x.colorSpace=c?THREE.SRGBColorSpace:THREE.NoColorSpace;x.anisotropy=8;q.value=x})};return q};
const US={A:tx('curve0',1),D:tx('curve0d',0),K:tx('plasters',1),B:tx('curve1',1),a:u(1),st:u(0),o:u(new THREE.Vector2()),px:u(new THREE.Vector2()),aA:u(1.46),aB:u(1.4),bp:u(new THREE.Color(T.id=='ol'?'#123a2c':'#5a2210'))};
const sS=quad(`varying vec2 v;uniform sampler2D A,D,K,B;uniform float a,st,aA,aB;uniform vec2 o,px;uniform vec3 bp;
vec2 cov(vec2 u,float i){u-=.5;return(i>a?vec2(u.x*a/i,u.y):vec2(u.x,u.y*i/a))*.95+.5;}
vec3 stage(int k,vec2 w){vec2 q=cov(w,aA);float d=texture2D(D,q).r;q-=o*(d-.45);
 if(k==0){vec3 p=vec3(.80,.755,.66);float l=smoothstep(.95,.35,dot(texture2D(K,q).rgb,vec3(.333))/.84);return p-l*.10;}
 if(k==1)return min(texture2D(K,q).rgb*1.03,vec3(1.));
 if(k==2){float l=1.-smoothstep(.45,.86,dot(texture2D(K,q).rgb,vec3(.333))/.84);vec2 e=vec2(1.3/px.x,1.3/px.y);float dd=abs(texture2D(D,q+e*vec2(1.,0.)).r-texture2D(D,q-e*vec2(1.,0.)).r)+abs(texture2D(D,q+vec2(0.,e.y)).r-texture2D(D,q-vec2(0.,e.y)).r);l=max(l*.8,smoothstep(.02,.07,dd));vec2 g=w*px/44.,f=abs(fract(g-.5)-.5)*44.,h=abs(fract(g/5.-.5)-.5)*220.;float gr=max((1.-smoothstep(0.,1.2,min(f.x,f.y)))*.13,(1.-smoothstep(0.,1.3,min(h.x,h.y)))*.26);return mix(bp,vec3(1.,.96,.88),clamp(l*.92+gr,0.,1.));}
 if(k==3){vec2 e=vec2(.0035,0.);float x=texture2D(D,q+e.xy).r-texture2D(D,q-e.xy).r,y=texture2D(D,q+e.yx).r-texture2D(D,q-e.yx).r;vec3 n=normalize(vec3(-x*7.,-y*7.,.30));float l=.5+.5*dot(n,normalize(vec3(-.5+o.x*30.,.75+o.y*20.,.6)));float ao=clamp(1.-(texture2D(D,q,5.).r-d)*2.2,.45,1.15);float ln=dot(texture2D(K,q).rgb,vec3(.333));return vec3(.93,.90,.85)*(.10+.86*l*l*l)*ao*ao*(.62+.5*d)*mix(1.,smoothstep(.2,.8,ln),.35);}
 if(k==4)return texture2D(A,q).rgb;
 vec2 z=cov(w,aB);return texture2D(B,z-o*.4*(w.y-.5)).rgb;}
void main(){float f=floor(st),t=st-f;int k=int(f);vec3 c=stage(k,v);if(t>0.&&k<5){float e=v.x+(v.y-.5)*.16,p=t*1.36-.18,w=1.-smoothstep(p-.002,p+.002,e);c=mix(c,stage(k+1,v),w);c+=vec3(1.,.86,.62)*(exp(-abs(e-p)*90.)*.7+exp(-abs(e-p)*14.)*.12)*smoothstep(0.,.04,t)*smoothstep(1.,.96,t);}
 float r=length((v-.5)*vec2(1.,.9));c*=1.-smoothstep(.45,1.,r)*.35;gl_FragColor=vec4(c,1.);`,US);
const sv=$('#sv'),sec=$('#services'),STP=27;SERVICES.forEach(([n,t],i)=>{const l=document.createElement('li');l.innerHTML=`<button>${n}</button><p>${t}</p>`;l.firstChild.onclick=()=>{S.wake();stage(i)};sv.append(l)});
let st=0,sN=-1;const stage=i=>{i=clamp(i,0,5);const m=sec.offsetHeight-H;scrollTo({top:sec.offsetTop+m*(i+.4)/6,behavior:calm?'auto':'smooth'})};
// six dots on a great circle; the one in front speaks
const orbit=(w,h)=>{const po=w<h||w<861,R=po?Math.max(w*.62,270):h*.56,cx=po?w/2:-R*.36,cy=po?h-118+R:h*.53;$('#orb').style.cssText=`width:${R*2}px;height:${R*2}px;left:${cx-R}px;top:${cy-R}px`;$('#orb').style.setProperty('--r',-st*STP+'deg');[...sv.children].forEach((l,i)=>{const a=(i-st)*STP*Math.PI/180,d=Math.abs(i-st),x=po?cx+Math.sin(a)*R:cx+Math.cos(a)*R,y=po?cy-Math.cos(a)*R:cy+Math.sin(a)*R;l.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;l.style.opacity=(po?clamp(1.15-d*.75):clamp(1.25-d*.30))*1;l.style.visibility=(po?d<1.4:d<3.6)?'visible':'hidden'})};
{let g=null;sec.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;g={x:e.clientX,y:e.clientY,s:scrollY}});addEventListener('pointerup',e=>{if(!g)return;const d=e.clientX-g.x;if(Math.abs(d)>50&&Math.abs(scrollY-g.s)<8)stage(sN+(d<0?1:-1));g=null})}
/* ---- materials ---- */
const sam=$('#sam'),seat={c:new THREE.Color(T.sw[0][2]),w:0,to:0,k:1,i:0};let kel=3000,kT=3000,lin=0,wp=.5,wT=0;
T.sw.forEach(([n,t,c],i)=>{const b=document.createElement('button');b.innerHTML=`<i class="sw" style="--c:${c};--i:${T.id=='ol'?(n.includes('linen')||n.includes('boucl')?0:1):2}"></i><span>${n}</span>`;b.style.setProperty('--r',(i%2?1:-1)*(1+i%3)+'deg');b.setAttribute('aria-pressed',!i);let g=null,sw=0;
 const put=async(x,y)=>{S.touch('velvet',.9);press([...sam.children],b);seat.i=i;const a=seat.c.clone(),z=new THREE.Color(c),w0=seat.w;$('#mtP').textContent=i?`${n} on the ${T.cut?'armchair':'sofa'}`:`The original ${T.cut?'armchair':'sofa'}`;tween(.9,k=>{seat.w=lerp(w0,i?1:0,k);seat.c.lerpColors(w0<.02?z:a,z,k)})};
 b.onpointerdown=e=>{S.wake();S.lift('velvet');g={x:e.clientX,y:e.clientY,m:0};b.setPointerCapture(e.pointerId);b.classList.add('hold')};b.onpointermove=e=>{if(!g)return;const x=e.clientX-g.x,y=e.clientY-g.y;if(!fine&&!g.m&&Math.abs(x)>Math.abs(y)&&Math.abs(x)>8){end();return}g.m=Math.max(g.m,Math.hypot(x,y));b.style.translate=`${x}px ${y}px`;b.style.rotate=clamp(x*.06,-14,14)+'deg'};
 const end=()=>{g=null;b.classList.remove('hold');b.style.translate=b.style.rotate=''};b.onpointerup=e=>{if(g&&(g.m<8||g.y-e.clientY>60)){sw=1;put()}end()};b.onpointercancel=end;b.onclick=()=>{if(!sw)put();sw=0};sam.append(b)});
wT=wp=-.05;
function seatView(dt,time,w,h,mx,my){timeline();const as=w/h,c=room.cover(as);if(T.cut&&as<1)c.x-=120;if(as<1){c.y+=c.h*.0}room.morph(0);U.C.value.set(c.x,c.y);U.hh.value=c.h;U.as.value=as;U.C0.value.set(c.x,c.y);U.h0.value=c.h;U.slide.value=0;U.near1.value=0;U.ha.value=0;U.gk.value=0;U.dk.value=0;const n=U.night.value,s=U.sp.value;U.night.value=0;U.room.value=1;U.led.value=1;U.lamp.value=1;U.tn.value.set(seat.c.r,seat.c.g,seat.c.b,seat.w);U.tmp.value.set(1,1,1);U.lin.value=0;U.wp.value=0;const o=U.o.value;o.set(calm?0:mx*.012,calm?0:my*.008);room.render();U.night.value=n;U.sp.value=s}
/* ---- the living room ---- */
const rv=$('#room .hit'),loc=e=>[e.clientX/W,e.clientY/H],rl=$('#day'),eve=()=>{rl.value=living.lit;rl.style.setProperty('--d',living.lit);rl.setAttribute('aria-valuetext',living.lit<.3?'Day':living.lit<.7?'Dusk':'Evening')};
const livingWin=(w,h)=>cover(16/9,w,h,{x:.485,y:.55,tall:1.62});
rv.addEventListener('pointerdown',e=>{S.wake();const g=living.down(...loc(e));eve();if(living.busy){rv.setPointerCapture(e.pointerId);rv.classList.add('grab')}});rv.addEventListener('touchstart',e=>{const t=e.touches[0],i=living.pick(...loc(t));if(living.busy||i&&!i.hang)e.preventDefault()},{passive:false});rv.addEventListener('pointermove',e=>{const h=living.move(...loc(e));if(!living.busy)rv.style.cursor=h?(h.hang?'pointer':'grab'):''});for(const k of['pointerup','pointercancel'])rv.addEventListener(k,()=>{living.up();rv.classList.remove('grab')});
$('#rmA').onclick=()=>{S.wake();living.drop()};let rq=0;rl.oninput=()=>{S.wake();living.light(+rl.value,1);const q=Math.round(rl.value*8);if(q!=rq){rq=q;S.tick()}eve()};
/* ---- works: a steel chest, one drawer for each sector ---- */
const cS={k:0,m:0,to:0,next:-1,z:0,zi:0,hv:[0,0,0,0],h:-1},dtb=$('#dtb'),shts=$('#shts'),drw=$('#drw');chest.set(0,order.filter(p=>p.cat==CATS[0][0]).map(p=>p.id));
const fillD=k=>{const l=order.filter(p=>p.cat==CATS[k][0]);chest.set(k,l.map(p=>p.id));shts.replaceChildren(...l.map((p,i)=>{const b=document.createElement('button');b.innerHTML=`<b>${p.name}</b>`;b.setAttribute('aria-label',`${p.name}, ${p.kind}. Enter the room`);b.onpointerenter=()=>{cS.h=i;S.tick()};b.onpointerleave=()=>cS.h=-1;b.onfocus=()=>cS.h=i;b.onblur=()=>cS.h=-1;b.onclick=async()=>{if(cS.z)return;S.wake();S.page();S.glide();cS.zi=i;shts.classList.remove('on');let d=0;await tween(calm?.05:1.1,t=>{cS.z=t;if(t>.7&&!d){d=1;openCase(p)}});setTimeout(()=>{cS.z=0},500)};return b}))};
function openDrawer(k){if(cS.to&&cS.k==k&&cS.next<0)return;[...dtb.children].forEach((b,i)=>b.setAttribute('aria-pressed',i==k));if(cS.m>0&&cS.k!=k){cS.next=k;if(cS.to)S.drawer(0);cS.to=0}else{if(cS.k!=k||!shts.children.length){cS.k=k;fillD(k)}cS.to=1;cS.next=-1;S.drawer(1)}}
const shutDrawer=()=>{if(!cS.to)return;cS.to=0;S.drawer(0);[...dtb.children].forEach(b=>b.setAttribute('aria-pressed',false))};
CATS.forEach(([k,n],i)=>{const b=document.createElement('button');b.innerHTML=`<b>${n}</b><span>${cnt[i]}</span>`;b.setAttribute('aria-label',`${n}, ${num(cnt[i])}`);b.setAttribute('aria-pressed',false);const go=()=>{S.wake();cS.k==i&&cS.to?shutDrawer():openDrawer(i)};b.onclick=go;dtb.append(b);const d=document.createElement('button');d.tabIndex=-1;d.setAttribute('aria-hidden','true');d.onclick=go;drw.append(d)});
const box4=(q,r,w,h)=>{const p=q.map(([x,y])=>put(r,x,y,w,h)),X=p.map(a=>a[0]),Y=p.map(a=>a[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
function chestView(dt,time,w,h,mx,my){const po=w<h,d=dt/(calm?.05:1.05);cS.m=clamp(cS.m+(cS.to?d:-d));if(cS.m==0&&cS.next>=0){const k=cS.next;cS.next=-1;cS.k=k;fillD(k);cS.to=1;S.drawer(1)}const m=cS.m,t=m<.5?4*m*m*m:1-Math.pow(-2*m+2,3)/2;chest.U.t.value=t;for(let i=0;i<4;i++){cS.hv[i]+=((cS.h==i?1:0)-cS.hv[i])*(1-Math.exp(-dt*9));chest.U.hv.value.setComponent(i,cS.hv[i])}
 const as=w/h;let r;if(po){const W_=.50,hh=W_*1.6/as;r={x:.5-W_/2,y:.15-.115*hh,w:W_,h:hh}}else{const hh=Math.max(.76,Math.min(1,1.6/as)*.95),ww=hh*as/1.6;r={x:.5-ww/2+mx*.004,y:.486-hh/2-my*.003,w:ww,h:hh}}
 if(cS.z>0){const b=chest.at(cS.zi),x0=(b[0][0]+b[3][0])/2,x1=(b[1][0]+b[2][0])/2,y0=b[0][1],y1=b[2][1],z=cS.z*cS.z*(3-2*cS.z),sw=Math.min((x1-x0),(y1-y0)*as/1.6)*.96,q={w:sw,h:sw*1.6/as};q.x=(x0+x1)/2-q.w/2;q.y=(y0+y1)/2-q.h/2;const k=Math.pow(q.w/r.w,z),f=(1-k)/(1-q.w/r.w);r={x:lerp(r.x,q.x,f),y:lerp(r.y,q.y,f),w:r.w*k,h:r.h*k}}
 chest.draw(r);const on=t>.985&&cS.to&&!cS.z;shts.classList.toggle('on',on);if(on)[...shts.children].forEach((b,i)=>{const q=box4(chest.at(i),r,w,h).map(v=>v.toFixed(1)),k=q.join();if(b.k!=k){b.k=k;b.style.cssText=`left:${q[0]}px;top:${q[1]}px;width:${q[2]-q[0]}px;height:${q[3]-q[1]}px`}});
 [...drw.children].forEach((b,i)=>{const op=t>.02,vis=!op||i<=cS.k;const q=box4(chest.front(i,i==cS.k?t:0),r,w,h).map(Math.round),k=q.join()+vis;if(b.k!=k){b.k=k;b.style.cssText=`left:${q[0]}px;top:${q[1]}px;width:${q[2]-q[0]}px;height:${q[3]-q[1]}px;display:${vis?'block':'none'}`}})}
/* ---- pendant lamps ---- */
const LX=[.1256,.3752,.6248,.8744],LY=[.2504,.1770,.2259,.1587],lamps=Lamps(gl,LX);let lon=0,lpC=0,lpT=0;
const LP=PARTNERS.map(([n,when,d],i)=>{const b=document.createElement('button');b.className='pl fx';b.innerHTML=`<span class="tk2"><i></i><i></i><u><b>${n}</b><em>${when}</em>${d?`<strong>${d}</strong>`:''}</u></span>`;b.setAttribute('aria-pressed',false);const q={b,n,on:0,a:0,v:0,fl:0};b.onclick=()=>{S.wake();if(W<H&&lpT!=i){lpT=i;q.v+=.3;if(!q.on)light(q,1);return}lpT=i;q.v+=.5*(i%2?1:-1);light(q,!q.on)};b.onpointermove=e=>{q.v+=clamp(e.movementX*.004,-.08,.08)};$('#lamps').append(b);return q});
{let g=null;const pe=$('#press');pe.addEventListener('pointerdown',e=>g={x:e.clientX,y:e.clientY});addEventListener('pointerup',e=>{if(!g)return;const d=e.clientX-g.x;if(W<H&&Math.abs(d)>40&&Math.abs(d)>Math.abs(e.clientY-g.y)){lpT=clamp(lpT+(d<0?1:-1),0,3);S.glide()}g=null})}
const light=(q,v)=>{q.on=v?1:0;q.b.classList.toggle('lit',!!v);q.b.setAttribute('aria-pressed',!!v);S.lamp()};const lampsOn=()=>{if(lon)return;lon=1;LP.filter(q=>q.n).forEach((q,i)=>setTimeout(()=>{light(q,1);q.v+=.25},350+i*300))};
function lampsView(dt,time,w,h){const po=w<h;lpC+=(LX[lpT]-lpC)*(1-Math.exp(-dt*5));const r=cover(1.6,w,h,po?{x:lpC,y:.5}:{y:.42});const l=lamps.U.L.value,s=lamps.U.sw.value;LP.forEach((q,i)=>{if(q.fl>0)q.fl-=dt;const t=q.fl>0?(Math.sin(q.fl*60)>.2?.55:0):q.on;l[i]+=(t-l[i])*(1-Math.exp(-dt*(q.fl>0?40:10)));q.v+=(-q.a*11-q.v*.6)*dt;q.a=clamp(q.a+q.v*dt,-.3,.3);s[i]=calm?0:q.a*.06;const[x,y]=put(r,LX[i],LY[i],w,h),z=Math.max(210,.215/r.w*w);q.b.style.setProperty('--an',(-q.a*26).toFixed(2)+'deg');const k=[x,y,z].map(Math.round).join();if(q.k!=k){q.k=k;q.b.style.cssText=`left:${x-z/2}px;top:0;width:${z}px;height:${po?h*.70:h*.80}px;--y:${y}px;--bot:${.2976/r.h*h*.34}px`}});lamps.draw(r)}
/* ---- contact: a letter that writes itself ---- */
const Q={need:['I need',['a new project','a consultation','a construction follow-up','a renovation','custom furniture'],0],type:['For',['a home','a café or restaurant','an office or shop','a public event','one piece of furniture'],0],bud:['Budget',['to be discussed','under SAR 100,000','SAR 100,000 to 500,000','over SAR 500,000'],0],when:['Start',['as soon as possible','in three months','later this year'],1],pdf:['Company profile',['not needed','please send the PDF'],1]};
const msg=()=>{const v=k=>Q[k][1][Q[k][2]];return`Hello Reem, I am looking for ${v('need')} for ${v('type')}. Budget: ${v('bud')}. I would like to start ${v('when')}.${Q.pdf[2]?' Please send me your company profile as a PDF.':''}`};
const fill=()=>{$('#blk').innerHTML=Object.values(Q).slice(0,4).map(([n,o,i])=>`<div><dt>${n}</dt><dd>${o[i]}</dd></div>`).join('');$('#mTx').textContent=msg();$('#ml').href=`mailto:${CONTACT.email}?subject=${encodeURIComponent('A new project')}&body=${encodeURIComponent(msg())}`;$('#sheet').classList.remove('ok')};
for(const[k,[n,o,s]]of Object.entries(Q)){const f=document.createElement('fieldset');f.innerHTML=`<legend>${n}</legend>`;o.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t[0].toUpperCase()+t.slice(1);b.setAttribute('aria-pressed',i==s);b.onclick=()=>{S.wake();S.click(i);Q[k][2]=i;press([...f.querySelectorAll('button')],b);fill()};f.append(b)});$('#brief').append(f)}fill();
$('#send').onclick=async e=>{S.wake();$('#sheet').classList.add('ok');S.stamp();const ok=await copyText(msg(),$('#mTx'));const b=$('#send');b.textContent=ok?'Copied, ready to paste':'Selected, copy it now';setTimeout(()=>b.textContent='Seal and copy the letter',2600)};
[['Email',CONTACT.email],['Phone',CONTACT.phone],['Instagram',CONTACT.instagram]].forEach(([n,t])=>{const b=document.createElement('button');b.innerHTML=`<span>${n}</span><b>${t}</b><em>Copy</em>`;b.onclick=async()=>{S.wake();S.glass();const ok=await copyText(t,b.children[1]);b.lastChild.textContent=ok?'Copied':'Selected';setTimeout(()=>b.lastChild.textContent='Copy',1800)};$('#ways').append(b)});
/* ---- a project: the room first, then its materials fall on the table ---- */
const cs=$('#case'),csB=$('#csB'),main=$('#main');let cur_=null,back=null,bdK=0;const viewer=Viewer(gl,S,{tween,onClose(){}});viewer.label('Back');$('#csTop').append(viewer.el);
async function openCase(p){const again=!!cur_;cur_=p;back??=document.activeElement;main.inert=true;const i=order.indexOf(p),nx=order[(i+1)%order.length],pv=order[(i+order.length-1)%order.length];if(again)S.page();board.load();board.set(p);
 csB.innerHTML=`<div class="bdT"><h3>${p.name}</h3><p class="ld">${p.brief}</p><dl><div><dt>Place</dt><dd>${p.site}</dd></div><div><dt>Idea</dt><dd>${p.strat}</dd></div></dl><ul class="mtl">${p.mats.map((m,j)=>`<li data-m="${j}"><i style="--c:${m[1]}"></i>${m[0]}</li>`).join('')}</ul>${p.note?`<p class="nte">${p.note}</p>`:''}<div class="cs4"><button data-g="${pv.id}"><span>Previous</span><b>${pv.name}</b></button><button data-g="${nx.id}"><span>Next</span><b>${nx.name}</b></button></div></div>`;
 cs.setAttribute('aria-label',p.name);cs.hidden=false;cs.scrollTop=0;B.classList.add('cs','in');csB.querySelectorAll('.cs4 button').forEach(b=>b.onclick=()=>{S.wake();openCase(P.find(q=>q.id==b.dataset.g))});csB.querySelectorAll('.mtl li').forEach(l=>{l.onpointerenter=()=>mHov=+l.dataset.m;l.onpointerleave=()=>mHov=-1});cs.querySelector('.x').focus({preventScroll:true,focusVisible:false});
 if(again){viewer.shut();viewer.el.hidden=true}await viewer.open({...p,cloth:p.c},0);if(cur_!=p&&cur_)return;viewer.el.hidden=false}
let mHov=-1;
async function closeCase(){if(!cur_)return;if(viewer.pc>=0)viewer.shut();const p=cur_;cur_=null;nm('');main.inert=false;B.classList.remove('cs','in');cs.hidden=true;if(bk.active){const j=bk.list.findIndex(q=>q.id==p.id);bk.out();if(j==bk.i){bUI.classList.add('on');bkU()}else{bk.drop();B.classList.remove('bk');nrUI()}}for(let i=0;i<40&&viewer.active;i++){viewer.close();await new Promise(r=>setTimeout(r,60))}back?.focus?.({preventScroll:true});back=null}
cs.querySelector('.x').onclick=closeCase;cs.querySelector('#vBack').onclick=closeCase;
cs.addEventListener('scroll',()=>{const y=cs.scrollTop;bdK=clamp(y/H);cs.classList.toggle('dn',y>H*.3);if(y>H*.55)board.drop();if(y>H*.3&&viewer.pc>=0)viewer.shut()},{passive:true});
$('#dnB').onclick=()=>{S.wake();cs.scrollTo({top:H,behavior:calm?'auto':'smooth'})};
addEventListener('keydown',e=>{if(e.key=='Escape'){if(viewer.pc>=0)viewer.shut();else if(cur_)closeCase();else if(bk.active)shutBook();else leaveBook()}else if(bk.active&&!cur_&&(e.key=='ArrowRight'||e.key=='ArrowLeft'))flip(e.key=='ArrowRight'?1:-1)});
const boardWin=(w,h)=>{const as=w/h;if(as<1||w<861){const k=1/.86,hh=k*1.1/as;return{x:.5-k/2,y:.49-.27*hh,w:k,h:hh}}const k=as/1.1*.98;return{x:.52-.69*k,y:.01,w:k,h:.98}};
/* ---- the name of what is under the hand ---- */
const nmE=$('#nm');let nmT='',nmL=0;const nm=t=>{if(t!=nmT){nmT=t;nmE.classList.toggle('on',!!t);if(t)nmE.textContent=t}};
const free=e=>!e.target.closest?.('.gls,button,a,input,#hd,.bdT,#sam,#tlw,.abT,#dtb');let ov=null;
const look=(x,y)=>{if(cur_){if(cs.scrollTop<H*.6)return'';const i=board.pick(x/W,y/H);return i?i.name:''}if(!ov||veil.active)return'';if(ov=='about'){const[a,b]=room.on1(x,y,W,H);for(const[n,l]of T.hot)for(const q of l)if(a>q[0]&&a<q[2]&&b>q[1]&&b<q[3])return n;return''}if(ov=='room'){const i=living.grab||living.hov;return i?RN[i.k]:''}return''};
const RN={pic:'Framed artwork',pend:'Pendant light',sofa:'Velvet sofa',lamp:'Arc floor lamp',plant:'Potted plant',table:'Coffee table',chairL:'Lounge chair',chairR:'Lounge chair',pouf:'Velvet pouf'};
const nmAt=e=>{nmE.style.transform=`translate(${clamp(e.clientX,70,W-70)}px,${Math.max(66,e.clientY)}px)`};
addEventListener('scroll',()=>nm(''),{passive:true});addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;nmAt(e);nm(free(e)?look(e.clientX,e.clientY):'')},{passive:true});addEventListener('pointerdown',e=>{if(e.pointerType=='mouse')return;nmAt(e);const t=free(e)?(ov=='room'&&!cur_?(living.move(e.clientX/W,e.clientY/H),look(e.clientX,e.clientY)):look(e.clientX,e.clientY)):'';nm(t);clearTimeout(nmL);if(t)nmL=setTimeout(()=>nm(''),1700)},{passive:true});
/* ---- navigation ---- */
$('#bSnd').onclick=e=>{S.wake();const v=e.currentTarget.getAttribute('aria-pressed')!='true';e.currentTarget.setAttribute('aria-pressed',v);S.setSound(v)};const mn=$('#bMenu'),menu=v=>{B.classList.toggle('mn',v);mn.setAttribute('aria-expanded',v)};mn.onclick=()=>{S.wake();S.click();menu(!B.classList.contains('mn'))};
addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();menu(false);S.wake();const h=a.getAttribute('href');if(h=='#top'){scrollTo({top:0,behavior:calm?'auto':'smooth'});if(scrollY<20)veil.down?.();return}S.enter();const t=$(h);t.scrollIntoView({behavior:Math.abs(t.offsetTop-scrollY)<H*2.5&&!calm?'smooth':'auto'})});
const secs=$$('main>section'),onScreen=new Set(),seen=new Set();
const io=new IntersectionObserver(l=>l.forEach(e=>{const i=e.target.id;e.isIntersecting?onScreen.add(i):onScreen.delete(i)}),{rootMargin:'120px'}),i2=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting&&!seen.has(e.target.id)){seen.add(e.target.id);e.target.classList.add('see');enter[e.target.id]?.()}}),{rootMargin:'-38% 0px -38% 0px'});secs.forEach(s=>{io.observe(s);i2.observe(s)});
/* ---- frame: one place at a time, and a dissolve between two ---- */
const pins=secs.map(s=>s.querySelector('.pin')),vO=secs.map(()=>-1);
const VIEW={
 top:(dt,t,w,h,x,y)=>{hero(dt,t,w,h,x,y);heroSound()},
 about:seatView,works:chestView,
 services(dt,time,w,h,x,y){const e=1-Math.exp(-dt*5);for(const k of['A','D','K','B'])US[k].go();const m=sec.offsetHeight-H,p=clamp((scrollY-sec.offsetTop)/m),n=Math.min(5,Math.floor(p*6)),f=p*6-n,t=n+(n<5?ss(.55,1.0,f):0);st+=(t-st)*(calm?1:1-Math.exp(-dt*9));if(Math.abs(st-t)<.002)st=t;US.st.value=Math.min(5,st);US.a.value=w/h;US.px.value.set(w,h);US.o.value.x+=(x*.018-US.o.value.x)*e;US.o.value.y+=(y*.012-US.o.value.y)*e;for(const[k,q]of[['A','aA'],['B','aB']]){const i=US[k].value.image;if(i?.width>1)US[q].value=i.width/i.height}gl.render(sS,oc);orbit(w,h);const k=Math.round(st);if(k!=sN){if(sN>=0){S.click(k);S.touch(['walnut','walnut','terrazzo','plaster','velvet','brass'][k],.35)}sN=k;[...sv.children].forEach((l,i)=>l.classList.toggle('on',i==k))}},
 room(dt,t,w,h,x,y,rt){living.step(dt);living.draw(livingWin(w,h),rt)},
 press:lampsView,
 contact(dt,t,w,h,x,y){desk.draw(cover(1.6,w,h,{x:.5-x*.004,y:.5+y*.004,z:1.03}),.86)}};
const NEED={about:['k_c','k_0'],works:['k_c','k_0','k_1','k_2','k_3','k_4'],room:['e0','e1','en','f','fn'],press:['l0','l1'],contact:['dk']};
let bdHas=false;
function step(dt,time){
 veil.step(dt,time);gl.setRenderTarget(null);gl.setScissorTest(false);gl.setViewport(0,0,W,H);gl.clear();gl.shadowMap.enabled=true;
 if(viewer.active){const K=cur_?ss(.05,.92,bdK):0;if(K<1)viewer.render(dt,mo.x/W*2-1,1-mo.y/H*2,W,H,time,calm);if(K>0&&viewer.solid){const r=boardWin(W,H);if(mHov>=0||bdHas){for(const i of board.it)if(mHov==i.m&&i.t>=1)i.us.hv.value+=(1-i.us.hv.value)*.25}bdHas=mHov>=0;if(K<1){gl.setRenderTarget(mixer.rt);gl.clear();board.draw(dt,r,1);gl.setRenderTarget(null);mixer.draw(K)}else board.draw(dt,r,0);csB.style.setProperty('--v',ss(.5,.95,bdK).toFixed(3))}if(viewer.solid)return}
 if(Z.i>=0&&!bk.active&&Z.z>.95&&Math.abs(scrollY-Z.y)>70)leaveBook();
 const T_=secs.map(s=>s.getBoundingClientRect().top);let i=0;T_.forEach((t,j)=>{if(t<=1)i=j});const j=i+1,k=j<secs.length?clamp(1-T_[j]/H):0,x=clamp(mo.x/W)*2-1,y=1-clamp(mo.y/H)*2;
 for(const n of[i,i+1,i+2])if(secs[n])NEED[secs[n].id]?.forEach(q=>tex(q));
 if(viewer.active){gl.autoClear=false}
 const K=ss(.06,.94,k);ov=secs[K>.5&&secs[j]?j:i].id;if(K<1)VIEW[secs[i].id](dt,time,W,H,x,y,0);
 if(K>0){if(K<1){gl.setRenderTarget(mixer.rt);gl.clear();VIEW[secs[j].id](dt,time,W,H,x,y,1);gl.setRenderTarget(null);mixer.draw(K)}else VIEW[secs[j].id](dt,time,W,H,x,y,0)}
 if(viewer.active)viewer.render(0,mo.x/W*2-1,1-mo.y/H*2,W,H,time,calm);
 secs.forEach((s,n)=>{if(!pins[n])return;const a=T_[n],b=a+s.offsetHeight,v=a>=H||b<=0?0:Math.min(ss(.45,.96,1-a/H),n==secs.length-1?1:ss(.35,.9,b/H));if(Math.abs(v-vO[n])>.004||v!=vO[n]&&(v==0||v==1)){vO[n]=v;pins[n].style.setProperty('--v',v.toFixed(3));pins[n].classList.toggle('off',v<.3)}});
}
let last=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;runTweens(dt);step(dt,t/1000)};
{let n=0;const bar=$('#loadB'),tot=3,tick=()=>bar.style.width=++n/tot*100+'%';document.fonts.load('400 20px Playfair');document.fonts.load('400 20px Inter');await Promise.race([Promise.all([room.ready.then(tick),veil.ready.then(tick),document.fonts.ready.then(async()=>{await Promise.all([document.fonts.load('400 40px Playfair'),document.fonts.load('400 40px Inter')]);tick()})]),new Promise(r=>setTimeout(r,20000))]);window.shelf={gl,runTweens,step,veil,room,living,viewer,LP,openCase,closeCase,L,bk,board,chest,cS,Z,goBook,openBook,openDrawer,flip,inPage,look,seat,get ht(){return ht},jump(p){scrollTo({top:p*heroMax(),behavior:'instant'})}};requestAnimationFrame(loop);$('#load').classList.add('off');B.classList.remove('boot');setTimeout(()=>$('#load').hidden=true,1200)}
