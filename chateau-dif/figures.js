import * as THREE from 'three';
/* Personnages : corps MakeHuman (CC0), habillés, posés et animés pour cette maquette */
const pk=h=>{const c=new THREE.Color(h);return Math.round(c.r*255)*65536+Math.round(c.g*255)*256+Math.round(c.b*255)};   // linéaire, 8 bits
const SKIN=[0xd9a78a,0xc68d6c,0xe2b79c,0xa9714f,0x7c4d33,0xcf9a78],HAIR=[0x1c1410,0x33221a,0x5a3b24,0x8b6a43,0x4a4644,0x20181a];
const TOPS=[0xe9e6dc,0x26466b,0xb24a35,0x55705a,0xd8b45a,0x3a3d45,0x8fb0c4,0x7a2f3b,0xcfc3ad,0x2f6f73],BOTS=[0x2b3648,0x51565c,0x8a7a60,0x1f2126,0x6f6a58,0x394a63],SHO=[0xe6e4de,0x2a2522,0x6a4a30,0x1c1c1f],HATS=[0xd9c79a,0x25405c,0x9c3b2e,0xe8e2d2];
export const PAL={guard:()=>[0x1f3358,0xd9d0bd,0x4a3a2c,SKIN[1],0x17140f,0xe6dfcd,0x17120e],pris:r=>[[0xb5a78c,0x9a8c74,0xa89a86,0x8d8674][r*4|0],[0x5b4a39,0x4a4238,0x6a5a45][r*3|0],HAIR[r*5|0],SKIN[(r*3)|0],0x5a4630,0x5a4630,0x2a2018],
 rich:()=>[0x5a2430,0x2a2622,0x33221a,SKIN[2],0x2a1c14,0xd8c8a0,0x1a1410],old:()=>[0xa39a88,0x5a5044,0xb9b4aa,SKIN[1],0x5a4630,0x5a4630,0x2a2018],sold:()=>[0x59604f,0x4b5148,0x33251a,SKIN[2],0x231c15,0x4a3320,0x18130f],
 m02:r=>[[0x23242a,0x3b3a3c,0x5a5348,0x2c3444][r*4|0],[0x23242a,0x4a4742,0x3a3f4a][r*3|0],HAIR[r*4|0],SKIN[r*3|0],0xd9c48e,0x1b1b22,0x17120f],f02:r=>[[0xf0ebe0,0xdfd3c8,0xc9d3da,0xe8dcc0][r*4|0],[0x3a4560,0x5a3440,0x47523f,0x2c2a30,0xb8a88c][r*5|0],HAIR[r*4|0],SKIN[r*3|0],0xdccb9c,0x5a2a34,0x17120f],
 mason:r=>[[0xcfc2a4,0xb89f78,0x9d8a6c][r*3|0],[0x6a4a34,0x4c4a3c,0x7a5a3a][r*3|0],HAIR[r*5|0],SKIN[1],0x6a4a30,0x6a4a30,0x3a2a1c]};
export function people({U,clipH,clipV}){
 const D=window.PEOPLE,s=atob(D.b64),u8=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u8[i]=s.charCodeAt(i);D.b64=null;const B=u8.buffer,NB=D.B.length,grp=new THREE.Group(),CH={};
 const HEAD=`
 attribute vec4 aJ,aW;attribute vec2 aR;attribute float ao;attribute vec4 iP,iA,iC,iD;uniform sampler2D tB;uniform float uT;varying vec3 vRest;varying vec2 vR;varying float vAo;varying vec4 vC;varying vec4 vD;
 mat4 bone(int f,float j){int x=int(j+.5)*3;vec4 a=texelFetch(tB,ivec2(x,f),0),b=texelFetch(tB,ivec2(x+1,f),0),c=texelFetch(tB,ivec2(x+2,f),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
 mat4 sk(int f){return bone(f,aJ.x)*aW.x+bone(f,aJ.y)*aW.y+bone(f,aJ.z)*aW.z+bone(f,aJ.w)*aW.w;}
 mat4 pose(){float n=iA.y,t=uT*iA.z+iA.w;float q;int a,b;if(n>2.5){q=fract(t)*n;a=int(floor(q));b=int(mod(float(a)+1.,n));q=fract(q);}else{a=0;b=1;q=.5+.5*sin(t*6.2832);q=q*q*(3.-2.*q);}int o=int(iA.x+.5);return sk(o+a)*(1.-q)+sk(o+b)*q;}`;
 const mkMat=(c,depth)=>{const m=depth?new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}):new THREE.MeshStandardMaterial({roughness:.82,envMapIntensity:.8,side:THREE.DoubleSide});m.clippingPlanes=[clipH,clipV];
  m.onBeforeCompile=s=>{s.uniforms.tB={value:c.tex};s.uniforms.uT=U.uT;s.uniforms.uEy={value:new THREE.Vector4(...c.d.eye,c.d.er)};s.uniforms.uLp={value:new THREE.Vector2(...c.d.lip)};
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD).replace('#include <begin_vertex>',`${depth?'mat4 PM=pose();float ca=cos(iP.w),sa=sin(iP.w);mat3 RY=mat3(ca,0.,-sa,0.,1.,0.,sa,0.,ca);':''}vec3 transformed=RY*((PM*vec4(position,1.)).xyz*iD.y)+iP.xyz;vRest=position;vR=aR;vAo=ao;vC=iC;vD=iD;`)
    .replace('#include <beginnormal_vertex>','mat4 PM=pose();float ca=cos(iP.w),sa=sin(iP.w);mat3 RY=mat3(ca,0.,-sa,0.,1.,0.,sa,0.,ca);vec3 objectNormal=RY*(mat3(PM)*normal);');
   const F=`varying vec3 vRest;varying vec2 vR;varying float vAo;varying vec4 vC,vD;uniform vec4 uEy;uniform vec2 uLp;vec3 un(float f){f=floor(f+.5);return vec3(floor(f/65536.),mod(floor(f/256.),256.),mod(f,256.))/255.;}
    float hq(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}`;
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+F).replace('#include <map_fragment>',depth?'if(abs(vR.x/10.-11.)<.4&&vD.z<.5)discard;':`{float g=floor(vR.x/10.+.5);if(g==11.&&vD.z<.5)discard;vec3 k;float cloth=0.;float w=nq(vRest.xy*900.)*.5+nq(vRest.zy*900.)*.5;
    if(g<.5){k=un(vC.w);vec3 e=vRest-uEy.xyz;{float z=e.z,hl=z<-.085?mix(-.09,-.012,smoothstep(-.14,-.085,z)):z<-.05?mix(-.012,.006,(z+.085)/.035):z<-.02?mix(.006,.044,(z+.05)/.03):.050;float hh=smoothstep(-.004,.010,e.y-hl+(nq(vRest.xz*420.)-.5)*.012);hh*=1.-step(.0,-.0)*0.;k=mix(k,un(vC.z)*.7,hh*(1.-smoothstep(.060,.066,abs(vRest.x))*step(e.y,.02)));}float ax=abs(vRest.x),ex=ax-uEy.x;float face=smoothstep(-.035,.0,e.z)*step(-.12,e.y);
      float n=nq(vRest.xy*60.);k*=.93+.12*n;k=mix(k,k*vec3(1.10,.80,.74),face*smoothstep(.030,.0,length(vec2(ex*.8-.012,e.y+.034)))*.55);k=mix(k,k*vec3(1.12,.82,.78),smoothstep(.013,.0,length(vec2(vRest.x,(e.y+.036)*.9)))*face*.5);
      float br=smoothstep(.0052,.0026,abs(e.y-.0205-ex*ex*-6.+.002*sign(ex)*step(.012,ex)))*smoothstep(.026,.018,abs(ex+.001))*face;k=mix(k,un(vC.z)*.8,br*.8);
      float so=smoothstep(.019,.010,length(vec2(ex*.72,e.y+.002)))*face;k*=1.-so*.22;k=mix(k,vec3(.045,.03,.025),smoothstep(.0020,.0008,abs(e.y-.0058+ex*ex*16.))*smoothstep(.016,.012,abs(ex))*face*.85);
      vec2 lp=vec2(vRest.x,vRest.y-uLp.x);float li=smoothstep(1.,.72,length(lp/vec2(.0245,.0088)))*step(uLp.y-.035,vRest.z);k=mix(k,k*vec3(.92,.58,.55),li*.75);k*=1.-li*smoothstep(.0016,.0004,abs(lp.y+.0006))*.6;}
    else if(g==9.){vec3 e=vRest-vec3(sign(vRest.x)*uEy.x,uEy.yz);float r=length(e.xy);k=vec3(.80,.77,.73);k=mix(k,vec3(.13,.075,.04),smoothstep(.0066,.0058,r)*step(0.,e.z));k=mix(k,vec3(.008),smoothstep(.0030,.0024,r)*step(0.,e.z));}
    else if(g==1.){k=un(vC.x);cloth=1.;}else if(g==2.){k=un(vC.y);cloth=1.;}else if(g==3.)k=un(vD.x);else if(g==4.){k=un(vC.z);k*=.62+.75*nq(vec2(atan(vRest.x,vRest.z)*46.,vRest.y*20.));}else if(g==5.){k=un(vD.w);cloth=.5;}else if(g==7.)k=vec3(.16,.165,.17);else if(g==11.)k=vec3(.20,.12,.06);else if(g==12.)k=vec3(.16,.075,.032);else k=un(mod(vD.w*7.,1.)<-1.?0.:vD.w)*.55;
    if(cloth>0.){float f=nq(vRest.xy*vec2(16.,5.)+vRest.z*9.);k*=(.86+.2*f)*(1.-.10*cloth*w);}
    diffuseColor.rgb=k*(.42+.58*vAo);}`);
   if(!depth)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;{float g=floor(vR.x/10.+.5);if(g==9.)roughnessFactor=.12;else if(g<.5)roughnessFactor=.52;else if(g==3.||g==5.)roughnessFactor=.5;else if(g==7.)roughnessFactor=.36;}')
     .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=mix(.45,1.,vAo);reflectedLight.indirectSpecular*=vAo*vAo;');
  };m.customProgramCacheKey=()=>'fig'+depth;return m};
 const CAP=[28,150];
 for(const[k,d]of Object.entries(D.ch)){const f=new Float32Array(B,d.m[0],d.m[1]),n=NB*3*d.nf,c=CH[k]={d,clip:Object.fromEntries(d.clips.map(q=>[q[0],q]))};c.tex=new THREE.DataTexture(f,NB*3,d.nf,THREE.RGBAFormat,THREE.FloatType);c.tex.needsUpdate=true;
  const m=mkMat(c,false),dm=mkMat(c,true);
  c.M=d.lod.map((g,l)=>{const G=new THREE.InstancedBufferGeometry(),P=new Int16Array(B,g.p[0],g.p[1]),p=new Float32Array(P.length);for(let i=0;i<P.length;i++)p[i]=P[i]/8000;const nn=new Int8Array(B,g.n[0],g.n[1]),ib=new THREE.InterleavedBuffer(nn,4);
   G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.InterleavedBufferAttribute(ib,3,0,true));G.setAttribute('ao',new THREE.InterleavedBufferAttribute(ib,1,3,true));G.setAttribute('aJ',new THREE.BufferAttribute(new Uint8Array(B,g.j[0],g.j[1]),4));G.setAttribute('aW',new THREE.BufferAttribute(new Uint8Array(B,g.w[0],g.w[1]),4,true));G.setAttribute('aR',new THREE.BufferAttribute(new Uint8Array(B,g.r[0],g.r[1]),2));G.setIndex(new THREE.BufferAttribute(new Uint16Array(B,g.i[0],g.i[1]),1));
   const A={};for(const q of['iP','iA','iC','iD']){A[q]=new THREE.InstancedBufferAttribute(new Float32Array(CAP[l]*4),4);A[q].setUsage(THREE.DynamicDrawUsage);G.setAttribute(q,A[q])}G.instanceCount=0;
   const o=new THREE.Mesh(G,m);o.customDepthMaterial=dm;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.visible=false;grp.add(o);return{o,G,A}})}
 const L=[];let seed=77;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 // o : {c personnage, p:[x,y,z] scène, ry, clip, set, pal, path:[Vector3], sp}
 const add=o=>{const c=CH[o.c],q=c.clip[o.clip||'standA'];const pal=(o.pal?PAL[o.pal](R()):[TOPS[R()*TOPS.length|0],BOTS[R()*BOTS.length|0],HAIR[R()*HAIR.length|0],SKIN[o.c==='m2'?3+(R()*2|0):R()*3|0],HATS[R()*HATS.length|0],0,SHO[R()*SHO.length|0]]).map(pk);
  o.pal=pal;o.q=q;o.s=o.s||.96+R()*.08;o.ph=R();o.rate=q[2]>2?(o.sp||.92):.045+R()*.05;if(o.path){let l=0;o.seg=o.path.slice(1).map((b,i)=>{const d=b.distanceTo(o.path[i]);l+=d;return d});o.len=l;o.v=o.rate*1.36*o.s;o.o=(o.at??R())*l*2}L.push(o);return o};
 const v=new THREE.Vector3();let on=true;
 function tick(cam,t,sets){const n={};for(const k in CH)n[k]=[0,0];
  if(on)for(const o of L){if(!sets.has(o.set))continue;let x=o.p?.[0],y=o.p?.[1],z=o.p?.[2],r=o.ry;
   if(o.path){let d=(o.o+t*o.v)%(o.len*2),bk=d>o.len;if(bk)d=2*o.len-d;let i=0;while(i<o.seg.length-1&&d>o.seg[i])d-=o.seg[i++];const a=o.path[i],b=o.path[i+1],k=Math.min(1,d/o.seg[i]);x=a.x+(b.x-a.x)*k;y=a.y+(b.y-a.y)*k;z=a.z+(b.z-a.z)*k;if(o.gz)y=o.gz(x,-z);const w=Math.atan2(b.x-a.x,b.z-a.z)+(bk?Math.PI:0);if(o.r==null)o.r=w;let e=w-o.r;e-=Math.round(e/6.2832)*6.2832;o.r+=e*.09;r=o.r}
   const D2=(cam.x-x)**2+(cam.y-y)**2+(cam.z-z)**2;if(D2>1.7e6)continue;let l=D2<1000?0:1;if(l===0&&n[o.c][0]>=CAP[0])l=1;const i=n[o.c][l];if(i>=CAP[l])continue;n[o.c][l]++;const A=CH[o.c].M[l].A,j=i*4;
   A.iP.array.set([x,y,z,r],j);A.iA.array.set([o.q[1],o.q[2],o.rate,o.ph],j);A.iC.array.set([o.pal[0],o.pal[1],o.pal[2],o.pal[3]],j);A.iD.array.set([o.pal[6],o.s,o.tool?1:0,o.pal[4]],j)}
  for(const k in CH)CH[k].M.forEach((m,l)=>{const c=n[k][l];m.o.visible=c>0;m.G.instanceCount=c;if(c)for(const q in m.A){m.A[q].clearUpdateRanges();m.A[q].addUpdateRange(0,c*4);m.A[q].needsUpdate=true}})}
 return{grp,add,tick,L,R,pal:a=>a.map(pk),show:b=>on=b,get on(){return on}}}
