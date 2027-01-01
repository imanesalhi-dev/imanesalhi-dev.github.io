// The cover: one piece of white satin with AR embroidered on it. One thread draws it up to a point, two lines are read, then it leaves.
import * as THREE from 'three';
import {HEM,MY,PX,N,COLS} from './hem.js';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export function Veil(S,{app,tween,calm,onopen}){
 const el=document.createElement('section');el.id='veil';el.setAttribute('aria-label','Cover');el.innerHTML='<canvas></canvas><p class="sr">AR, interior design. Reem Akram, Jeddah.</p><div id="thr" aria-hidden="true"><svg viewBox="0 0 40 150"><path d="M3 0C22 22 8 62 16 92S30 126 34 148"/></svg></div><p class="say l"><span>Quiet</span><b>to live in</b></p><p class="say r"><span>Hard</span><b>to forget</b></p><button id="pull"><i aria-hidden="true"></i><span>Lift the cloth</span></button>';app.append(el);
 const cv=el.querySelector('canvas'),bt=el.querySelector('button');let r;try{r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false,premultipliedAlpha:true})}catch(e){el.remove();document.body.classList.remove('veiled');onopen?.();return{active:false,step(){},down(){},ready:Promise.resolve()}}r.setClearColor(0,0);
 const u=v=>({value:v}),tl=new THREE.TextureLoader(),K=innerWidth>innerHeight?'vw':'vt',A=K=='vw'?1.6:1000/2160,blk=new THREE.DataTexture(new Uint8Array([236,234,230,255]),1,1);blk.needsUpdate=true;
 const ld=n=>new Promise(ok=>tl.load(`i/${n}.webp`,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;r.initTexture(t);ok(t)},undefined,()=>ok(blk)));
 const hem=new THREE.DataTexture(new Float32Array(HEM[K]),COLS,N,THREE.RedFormat,THREE.FloatType);hem.minFilter=hem.magFilter=THREE.NearestFilter;hem.needsUpdate=true;
 const U={C:u(blk),L:u(blk),R:u(blk),X:u(blk),Y:u(blk),H:u(hem),as:u(1),ia:u(A),i0:u(0),f:u(0),st:u(1),up:u(0),cy:u(0),ma:u(0),mb:u(0),m:u(new THREE.Vector2(0,0))};
 const F=`varying vec2 v;uniform sampler2D C,L,R,X,Y,H;uniform float as,ia,i0,f,st,up,ma,mb,cy;uniform vec2 m;
 float hm(float x,float i){float c=clamp(x,0.,1.)*${(COLS-1).toFixed(1)},a=floor(c);float y=(i+.5)/${N}.;return mix(texture2D(H,vec2((a+.5)/${COLS}.,y)).r,texture2D(H,vec2((min(a+1.,${COLS-1}.)+.5)/${COLS}.,y)).r,c-a);}
 // the monogram and the hem are the two fixed points between one photograph and the next
 float wp(float y,float mc,float ec,float mi,float ei){return y<mc?y+mi-mc:mi+(y-mc)*(ei-mi)/max(ec-mc,.02);}
 vec4 sm(sampler2D T,vec2 q){return q.y>1.?vec4(0.):texture2D(T,vec2(q.x,1.-max(q.y,.002)));}
 void main(){vec2 q=v-.5;q=as>ia?vec2(q.x,q.y*ia/as+.5*(1.-ia/as)*cy):vec2(q.x*as/ia,q.y);q+=.5;vec2 p=vec2(q.x,1.-q.y+up);
  vec3 c=texture2D(C,q).rgb;float k=clamp(m.x,-1.,1.);c=k<0.?mix(c,texture2D(L,q).rgb,-k*.9):mix(c,texture2D(R,q).rgb,k*.9);
  // the light leans with the hand
  vec2 g=(v-.5-m*.32)*vec2(as,1.);c*=.95+.09*exp(-dot(g,g)*2.6);vec4 o=vec4(c,1.);
  if(st<1.){float a=hm(p.x,i0),b=hm(p.x,i0+1.),e=mix(a,b,f);float mc=mix(ma,mb,f);vec2 qa=vec2(p.x,wp(p.y,mc,e,ma,a)),qb=vec2(p.x,wp(p.y,mc,e,mb,b));vec4 ca=sm(X,qa),cb=sm(Y,qb);float w=f;if(qa.y>1.)w=1.;if(qb.y>1.)w=0.;vec4 d=mix(ca,cb,w);
   float sh=.42*exp(-max(p.y-e,0.)*9.)*step(e,p.y)*smoothstep(1.3,.9,e);d.a=max(d.a,0.);vec4 z=vec4(d.rgb*d.a+vec3(.02,.015,.01)*sh*(1.-d.a),d.a+sh*(1.-d.a));z.rgb/=max(z.a,.001);o=mix(z,o,st*step(.001,st));}
  gl_FragColor=o;
  #include <colorspace_fragment>
  gl_FragColor.rgb*=gl_FragColor.a;}`;
 const s=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),me=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:F,transparent:true,premultipliedAlpha:true,depthTest:false}));me.frustumCulled=false;s.add(me);
 const fr=Array(N).fill(null);let all=null;const load=()=>all??=Promise.all([ld(K+'_l').then(t=>U.L.value=t),ld(K+'_r').then(t=>U.R.value=t),...fr.map((_,i)=>ld(K+'n'+String(i).padStart(2,'0')).then(t=>fr[i]=t))]);
 let k=0,want=0,on=true,done=false,drag=null,W=0,H=0;const mo={x:0,y:0};
 const th=el.querySelector('#thr'),say=[...el.querySelectorAll('.say')],hy=(x,i)=>{const c=clamp(x)*(COLS-1),a=Math.floor(c),r=HEM[K],o=i*COLS;return r[o+a]+(r[o+Math.min(a+1,COLS-1)]-r[o+a])*(c-a)};let up=0,go=null,held=false;
 const V={get active(){return on},get k(){return k},get held(){return held},went:0,ready:ld(K+'_c').then(t=>{U.C.value=t;U.L.value=U.R.value=t;load()}),
  async rise(){if(held){go?.();return}if(done||!on)return;done=true;S.wake();S.touch('velvet',.9);bt.classList.add('up');await Promise.race([load(),new Promise(r=>setTimeout(r,5000))]);S.cover();setTimeout(()=>S.enter(),700);V.onrise?.();const a=k;await tween(calm?.6:2.9,t=>k=want=a+(1-a)*t,t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2);held=true;el.classList.add('held');await new Promise(r=>{go=r;setTimeout(r,V.stay??3600)});held=false;el.classList.remove('held');S.touch('velvet',.8);await tween(calm?.5:1.7,t=>up=t,t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2);on=false;el.hidden=true;document.body.classList.remove('veiled');onopen?.()},
  async down(){if(on)return;V.w=0;on=true;done=true;el.hidden=false;document.body.classList.add('veiled');S.touch('velvet',.8);k=want=1;await tween(calm?.3:1.1,t=>up=1-t,t=>1-Math.pow(1-t,3));await tween(calm?.3:1.6,t=>k=want=1-t,t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2);k=want=0;done=false;bt.classList.remove('up')},
  step(dt,time){if(!on)return;const w=el.clientWidth,h=el.clientHeight;if(!w)return;if(w!=W||h!=H){W=w;H=h;r.setPixelRatio(Math.min(devicePixelRatio||1,1.75));r.setSize(w,h,false);U.as.value=w/h}if(!done)k+=(want-k)*(1-Math.exp(-dt*8));
   const i=clamp(k,0,1)*N-1;U.st.value=i<0?1-ss(0,1,i+1):0;const j=clamp(Math.floor(i),0,N-2),f=clamp(i-j);U.i0.value=j;U.f.value=f;U.X.value=fr[j]||U.C.value;U.Y.value=fr[j+1]||fr[j]||U.C.value;U.ma.value=MY[K][j];U.mb.value=MY[K][j+1];if(!fr[j])U.st.value=1;
   // picture to screen
   const as=w/h,tp=ss(0,.9,k),pw=as>A?w:h*A,ph=pw/A,X0=(w-pw)/2,Y0=(h-ph)/2*(1-tp),dn=.038*tp,px=X0+PX[K]*pw,pk=hy(PX[K],j)+(hy(PX[K],j+1)-hy(PX[K],j))*f,lift=up*1.18*h/ph-dn;U.up.value=lift;U.cy.value=tp;V.peak=i<0?1:(Y0+(pk-lift)*ph)/h;V.up=up;
   const rest=h-(h<700?104:122),y=i<0?rest:Math.min(rest,Y0+pk*ph)-lift*ph;bt.style.transform=`translate(${px.toFixed(1)}px,${y.toFixed(1)}px)`;th.style.transform=`translate(${px.toFixed(1)}px,${(y-h*1.5).toFixed(1)}px)`;th.style.height=h*1.5+'px';th.style.opacity=ss(.02,.16,k);say.forEach((e,n)=>{const q=ss(.66+n*.10,.92+n*.08,k);e.style.opacity=q;e.style.transform=`translateY(${((1-q)*26-(lift+dn)*ph).toFixed(1)}px)`});
   const e=1-Math.exp(-dt*3.2),m=U.m.value,au=!matchMedia('(hover:hover)').matches&&!calm;m.x+=((au?Math.sin(time*.45)*.8:mo.x)-m.x)*e;m.y+=((au?Math.cos(time*.3)*.5:mo.y)-m.y)*e;el.style.setProperty('--o',(1-ss(0,.12,k)).toFixed(3));r.render(s,oc)}};
 const pull=d=>{if(held){go?.();return}if(done||!on)return;want=clamp(want+d,0,.6);if(want>.34)V.rise()};
 bt.onclick=()=>{if(!V.mv)V.rise()};el.addEventListener('pointerdown',e=>{drag=e.clientY;V.mv=0;S.wake();S.touch('velvet',.4);load()});addEventListener('pointermove',e=>{mo.x=(e.clientX/innerWidth-.5)*2;mo.y=(.5-e.clientY/innerHeight)*2;if(drag==null||!on)return;const d=drag-e.clientY;drag=e.clientY;V.mv+=Math.abs(d);pull(d/innerHeight*.9)});addEventListener('pointerup',()=>{if(held&&drag!=null&&V.mv<6)go?.();if(drag!=null&&on&&!done){if(V.mv<6)V.rise();else want=0}drag=null;setTimeout(()=>V.mv=0,30)});
 el.addEventListener('wheel',e=>{V.w=(V.w||0)+Math.abs(e.deltaY);if(held){if(V.w>60){V.w=0;go?.()}return}if(done)return;if(V.w>90){V.w=0;return V.rise()}pull(Math.abs(e.deltaY)*.0011);clearTimeout(V.t);V.t=setTimeout(()=>{V.w=0;if(!done)want=0},700)},{passive:true});addEventListener('keydown',e=>{if(on&&(!done||held)&&['Enter',' ','ArrowDown','ArrowUp','Escape'].includes(e.key)){e.preventDefault();V.rise()}});
 document.body.classList.add('veiled');return V}
