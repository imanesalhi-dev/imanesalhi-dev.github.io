// One room, one camera. Reem's photograph and the bookcase photograph are joined by their common points, so the view can glide from her to the shelves and into one opening.
import * as THREE from 'three';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
// homography from four points to four points
export function homo(P,Q){const A=[],n=8;for(let i=0;i<4;i++){const[x,y]=P[i],[u,v]=Q[i];A.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])}
 for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];for(let r=0;r<n;r++)if(r!=c){const f=A[r][c]/A[c][c];for(let k=c;k<=n;k++)A[r][k]-=f*A[c][k]}}
 const h=A.map((r,i)=>r[8]/r[i]);return[...h,1]}
const F=`varying vec2 v;uniform sampler2D FG,P1,P2,NI,M1,M2,D1,D2,CT,LN;uniform mat3 HA,HB;uniform vec2 C,C0,S1,m,o;uniform float hh,h0,as,mb,led,lamp,room,slide,cut,ha,sg,tm,lin,wp,night,near1;uniform vec4 NR,tn;uniform vec3 hl,tmp,offc;uniform float bl,sp,sr,nk,gk,dk;uniform vec4 gp;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 lit(vec3 c,vec3 k,vec2 p){float cas=clamp((led*1.7-p.y)*5.,0.,1.);vec2 g=(v-m)*vec2(as,1.);float to=sp>.5?0.:exp(-dot(g,g)*7.)*night;
 float w=clamp(k.r*cas+k.g*lamp+room+to*.95,0.,1.);vec3 off=c*offc+c*c*.05;vec3 r=mix(off,c,w);r+=c*k.r*cas*.16*(1.+.5*night);r+=c*to*vec3(.30,.20,.08);return r;}
// one soft lamp in the hand: a wide disc of light travels on the wall behind her, she and the sofa stay softly lit
vec3 hand(vec3 c,vec3 k,vec2 q){vec2 c0=vec2(m.x,clamp(m.y,.42,.95));vec2 g=(v-c0)*vec2(as,1.);float d=length(g),S=smoothstep(sr*1.22,sr*.80,d),H=exp(-d*d*.9/(sr*sr*2.4));float t=1.-q.y,f=texture2D(FG,q).r;
 float wl=smoothstep(.715,.60,t)*smoothstep(.668,.60,q.x);vec2 o=(q-vec2(.33,.55))-vec2(0.);vec2 dir=normalize(vec2((.5-c0.x)*.9,-.35)+1e-4);float sh=textureLod(FG,q-dir*vec2(.011,.026),5.2).r;float n=clamp(dot(c,vec3(.33))/.012,.72,1.25);
 vec3 wall=c*(.30+.55*H)+S*wl*(1.-.72*sh)*vec3(.180,.094,.064)*(.72+.34*(1.-d/(sr*1.3)))+(1.-wl)*c*H*.75;
 vec3 sub=c*(.64+.52*H)*vec3(1.03,1.,.96);return mix(wall,sub,f)+c*(k.g*lamp*.55+k.r*led*.5);}
vec3 tint(vec3 c,float k){float L=dot(c,vec3(.2126,.7152,.0722)),r=L/bl,lc=dot(tn.rgb,vec3(.2126,.7152,.0722));vec3 n=tn.rgb*r*(1.-.45*min(1.,lc*1.6));n=n/(1.+n*.55);return mix(c,n,k*tn.a);}
vec4 one(vec2 s,out vec3 mk,out vec2 uv){vec3 q=HA*vec3(s,1.);uv=q.xy/q.z/S1;uv.y=1.-uv.y;if(cut<.5)uv=vec2(max(uv.x,.002),clamp(uv.y,.003,.997));uv-=o*(texture2D(D1,uv).r-.35);mk=texture2D(M1,uv).rgb;vec2 e=smoothstep(vec2(0.),vec2(.035),uv)*smoothstep(vec2(0.),vec2(.035),1.-uv);if(cut<.5)e=vec2(smoothstep(0.,.035,1.-uv.x),1.);float w=q.z>0.?mix(e.x*e.y,step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.),near1):0.;return vec4(texture2D(P1,uv).rgb,w);}
void main(){vec2 s=C+vec2((v.x-.5)*as,.5-v.y)*hh;vec3 k1,k2;vec2 u1,u2;
 vec3 q=HB*vec3(s,1.);vec2 px=q.xy/q.z;u2=vec2(px.x/2576.,1.-px.y/1449.);u2-=o*.8*(texture2D(D2,clamp(u2,0.,1.)).r-.5)*(1.-cut*0.);vec2 cl=clamp(u2,.0015,.9985);float out2=length((u2-cl)*vec2(1.78,1.));vec3 c=textureLod(P2,cl,out2>0.?min(7.,3.+out2*50.):0.).rgb;if(out2<=0.)c=texture2D(P2,cl).rgb;k2=texture2D(M2,cl).rgb;
 vec2 nq=vec2((u2.x*2576.-NR.x)/(NR.z-NR.x),((1.-u2.y)*1449.-NR.y)/(NR.w-NR.y));vec2 ne=smoothstep(vec2(0.),vec2(.08),nq)*smoothstep(vec2(0.),vec2(.08),1.-nq);float nw=ne.x*ne.y*nk;if(nw>0.)c=mix(c,texture2D(NI,vec2(nq.x,1.-nq.y)).rgb,nw);
 if(gk>0.){vec2 a=smoothstep(vec2(-1.5),vec2(1.5),px-gp.xy)*smoothstep(vec2(-1.5),vec2(1.5),gp.zw-px);float d=(px.y-gp.y)/(gp.w-gp.y);c=mix(c,c*.02+vec3(.012,.010,.007)*d*d,gk*a.x*a.y);}
 vec3 g=mix(vec3(1.),vec3(.34,.36,.40)*.9,ha*(1.-exp(-pow(length((px-hl.xy)/hl.z),4.))));c=lit(c,k2,1.-u2.yy)*g*(1.+.22*ha*(1.-dot(g,vec3(.333)))*0.);
 vec4 a=one(s,k1,u1);float mp=cut>.5?mb:smoothstep(0.,1.,mb*2.3-(1.-v.x)*1.3);float w=a.a*(1.-mp);vec3 b=a.rgb;if(lin>.5){float side=step(u1.x,wp);b=mix(b,texture2D(LN,u1).rgb,side);}
 if(cut>.5)w*=1.-smoothstep(.02,.22,textureLod(CT,u1,4.5).a);
 b=tint(b,k1.b);{vec3 b0=b;b=lit(b,k1,1.-u1.yy);if(sp>.5&&night>.01)b=mix(b,hand(b0,k1,u1),night);}c=mix(c,b,w);
 if(cut>.5&&slide<1.){float z=1.+slide*.12;vec2 t=C0+vec2((v.x-.5)*as/z+slide*(as*.5+.55),(.5-v.y)+(1.-1./z)*-.5*0.)*h0;vec3 k3;vec2 u3;vec4 d=one(t,k3,u3);vec4 f=texture2D(CT,u3);if(u3.x>0.&&u3.x<1.&&u3.y<1.&&u3.y>-.05){vec3 r=tint(f.rgb,k3.b);r=lit(r,vec3(k3.r*.6,k3.g,0.),1.-u3.yy);c=mix(c*(1.-.35*smoothstep(.0,.6,textureLod(CT,u3+vec2(-.012,.01),5.).a)*slide*0.),r,f.a);}}
 if(lin>.5){float d=abs(u1.x-wp)*S1.x;c=mix(c,vec3(1.,.93,.82),smoothstep(3.,1.2,d)*step(0.,u1.y));}
 if(dk>0.)c=mix(c,textureLod(P2,cl,4.6).rgb*.34,dk);c*=tmp;float r=length((v-.5)*vec2(1.,.9));c*=1.-smoothstep(.42,.95,r)*.34;c+=(h1(v*917.+fract(tm))-.5)*.0025;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
export function Room(T,gl){
 const tl=new THREE.TextureLoader(),blk=new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1);blk.needsUpdate=true;const u=v=>({value:v}),wait=[];
 const t=(n,c,mip=true)=>{const q=u(blk);wait.push(new Promise(ok=>tl.load(`i/${n}.webp`,x=>{x.colorSpace=c?THREE.SRGBColorSpace:THREE.NoColorSpace;x.anisotropy=8;if(!mip){x.generateMipmaps=false;x.minFilter=THREE.LinearFilter}q.value=x;gl.initTexture(x);ok()},undefined,ok)));return q};
 const U={P1:t('p1',1),P2:t('p2',1),FG:T.spot?t('fg'):u(blk),NI:u(blk),M1:t('k1'),M2:t('k2'),D1:t('d1'),D2:t('d2'),CT:T.cut?t('cut',1):u(blk),LN:u(blk),HA:u(new THREE.Matrix3()),HB:u(new THREE.Matrix3()),C:u(new THREE.Vector2()),C0:u(new THREE.Vector2()),S1:u(new THREE.Vector2(...T.S1)),m:u(new THREE.Vector2(.5,.5)),o:u(new THREE.Vector2()),hh:u(1),h0:u(1),as:u(1),mb:u(0),led:u(0),lamp:u(0),room:u(0),slide:u(0),cut:u(T.cut?1:0),ha:u(0),sg:u(T.M[0]),tm:u(0),lin:u(0),wp:u(.5),night:u(0),near1:u(0),sp:u(T.spot?1:0),sr:u(.24),nk:u(0),gk:u(0),dk:u(0),gp:u(new THREE.Vector4()),NR:u(new THREE.Vector4(0,0,1,1)),tn:u(new THREE.Vector4()),hl:u(new THREE.Vector3(1,1,1)),tmp:u(new THREE.Vector3(1,1,1)),offc:u(new THREE.Vector3(...T.off)),bl:u(T.bl)};
 const sc=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),me=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:F,depthTest:false,depthWrite:false}));me.frustumCulled=false;sc.add(me);
 const M=([x,y])=>[x*T.M[0]+T.M[1],y*T.M[0]+T.M[2]],MB=T.B.map(M),ins=[];let K=-1;
 const R={U,sc,oc,M,ready:Promise.all(wait),loadLining(){if(T.lining&&U.LN.value==blk)tl.load('i/lin.webp',x=>{x.colorSpace=THREE.SRGBColorSpace;U.LN.value=x;U.lin.value=R.seat?1:0})},
  morph(k){if(k==K)return;K=k;const Q=T.A.map((a,i)=>[lerp(a[0],MB[i][0],k),lerp(a[1],MB[i][1],k)]);U.HA.value.set(...homo(Q,T.A1));U.HB.value.set(...homo(Q,T.B));U.mb.value=T.cut?ss(.40,.58,k):ss(.42,.90,k)},
  cover(as){const c=T.cover,h=Math.min(c.h,c.w/as),po=ss(1.35,.75,as);return{x:lerp(c.x,c.px,po),y:c.b-h/2,h}},
  shelf(as,p=.5){const h=as>=1.3?1384:Math.min(2150,Math.max(1384,lerp(1900,1080,ss(1.3,.8,as))/as)),x=as<1?lerp(T.L[0],T.L[1],ss(.1,.9,p)):T.L[2],q=M([x,724]);return{x:q[0],y:q[1],h:h*T.M[0]}},
  // close to one book: the camera stops where its title can be read
  near(as,i){const{b}=T.bk[i],h=(b[3]-b[1])*(as<1?2.5:2.15),q=M([(b[0]+b[2])/2+(as<1?0:h*as*.10),(b[1]+b[3])/2]);return{x:q[0],y:q[1],h:h*T.M[0]}},
  insert(i){const n=ins[i]??=new Promise(ok=>tl.load(`i/b${i}.webp`,x=>{x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;ok(x)}));R.ic=i;n.then(x=>{if(R.ic!=i)return;U.NI.value=x;U.NR.value.set(...T.bk[i].r);U.gp.value.set(...T.bk[i].b);R.io=i})},ic:-1,io:-1,
  // what is under a point of the screen, in Reem's photograph (0..1 from the top left)
  on1(X,Y,W,H){const x=U.C.value.x+(X/W-.5)*U.as.value*U.hh.value,y=U.C.value.y+(Y/H-.5)*U.hh.value,h=U.HA.value.elements,w=h[2]*x+h[5]*y+h[8];return[(h[0]*x+h[3]*y+h[6])/w/T.S1[0],(h[1]*x+h[4]*y+h[7])/w/T.S1[1]]},
  // place on screen (0..1) of a point of the bookcase photograph, for the current camera (valid once the room has turned)
  at(p,W,H){const q=M(p);return[((q[0]-U.C.value.x)/U.hh.value/U.as.value+.5)*W,((q[1]-U.C.value.y)/U.hh.value+.5)*H,H/U.hh.value*T.M[0]]},
  spot1(p,W,H){const s=p;return[((s[0]-U.C.value.x)/U.hh.value/U.as.value+.5)*W,((s[1]-U.C.value.y)/U.hh.value+.5)*H]},
  render(){gl.render(sc,oc)}};return R}
