import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/* Mobilier et figurants des scènes. (u,v,z) : repère du château, mètres, z NGF */
export const LOC=(u,v,z)=>[-85.3+.9873*u-.1588*v,-12.25+.1588*u+.9873*v,z];
export function scenes({V,P,hAt,clipH,clipV,hull,U,pz}){
 const E=(u,v,z)=>V(...LOC(u,v,z)),RY=Math.atan2(.1588,.9873),sets={},g0=new THREE.Group();
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:THREE.DoubleSide,clippingPlanes:[clipH,clipV]}),fire=new THREE.MeshBasicMaterial({color:0xffb45a,clippingPlanes:[clipH,clipV]});
 const col=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),q=new THREE.Color(c);let s=c%997;for(let i=0;i<n;i++){const k=.9+.2*((s=(s*16807)%2147483647)/2147483647);a.set([q.r*k,q.g*k,q.b*k],i*3)}g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g};
 const bx=(w,h,d,x,y,z,c,ry=0,rz=0)=>col(new THREE.BoxGeometry(w,h,d).rotateZ(rz).rotateY(ry).translate(x,y,z),c),cy=(r1,r2,h,x,y,z,c,n=14,rx=0,rz=0)=>col(new THREE.CylinderGeometry(r1,r2,h,n).rotateX(rx).rotateZ(rz).translate(x,y,z),c);
 // un objet est dessiné avec x = u, y = hauteur, z = -v, puis posé dans le repère du château
 const prop=(set,parts,o=[0,0,0],loc=true,ry=0)=>{const m=new THREE.Mesh(mergeGeometries(parts),mat);if(loc){m.position.copy(E(0,0,0));m.rotation.y=RY}else{m.position.copy(V(...o));m.rotation.y=ry}m.castShadow=m.receiveShadow=true;m.userData.set=set;m.visible=false;g0.add(m);return m};
 const flame=(set,u,v,z,s=1)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.018*s,8,8).scale(1,2.1,1),fire);m.position.copy(E(u,v,z));m.userData.set=set;m.visible=false;g0.add(m)};
 const W=0x5a3c22,W2=0x6d4c2c,ST=0xa9905a,CL=0x9a8f7a,IR=0x34302c;
 const straw=(u0,u1,v0,v1,z,n)=>{const a=[];let s=n*7+3;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const L=.16+r()*.26;a.push(bx(L,.007,.012,u0+r()*(u1-u0),z+.01+r()*r()*.09,-(v0+r()*(v1-v0)),[0xa88a4a,0x8f7440,0xbd9d58,0x77613a][r()*4|0],r()*3.14,(r()-.5)*.35))}return a};
 const door=(u,v,z,ry,open=1.1)=>{const p=[];for(let i=0;i<5;i++)p.push(bx(.158,1.92,.05,.08+i*.16,.98,0,i%2?W:W2));for(const y of[.35,1.6])p.push(bx(.80,.07,.07,.4,y,.02,IR));p.push(bx(.26,.24,.06,.4,1.5,.005,0x0d0b0a));for(let i=0;i<4;i++)p.push(cy(.009,.009,.26,.31+i*.06,1.5,.03,IR,6));return p.map(g=>g.rotateY(ry+open).translate(u,z,-v))};
 /* ---- cachot commun, rez-de-chaussée (sans fenêtre) ---- */
 const z0=23.12,z1=28.02;
 prop('prison',[...straw(4.5,6.4,7.1,13,z0,900),cy(.17,.14,.30,8.0,z0+.15,-7.5,W2),cy(.10,.08,.20,6.9,z0+.10,-8.4,0x6b5a44),bx(.34,.03,.24,7.3,z0+.42,-9.2,W2),bx(.05,.4,.05,7.18,z0+.2,-9.1,W),bx(.05,.4,.05,7.42,z0+.2,-9.3,W),cy(.055,.045,.03,7.3,z0+.45,-9.2,0x3b3630),cy(.014,.016,.09,7.3,z0+.50,-9.2,0xe8dcc0,8),...door(7.62,13.18,z0,0,-.55)]);
 flame('prison',7.3,9.2,z0+.565);
 const pr=(c,u,v,z,ry,clip,x={})=>P.add({set:'prison',c,p:E(u,v,z).toArray(),ry:ry+RY,clip,pal:c==='gar'?'guard':c==='old'?'old':'pris',...x});
 pr('pri',5.0,8.1,z0,1.2,'sitG');pr('old',4.9,9.9,z0,1.55,'sitG');pr('pri',5.3,11.9,z0+.05,.1,'lie');pr('pri',6.7,7.7,z0,.5,'cross');pr('old',6.6,10.9,z0,2.4,'standA');
 P.add({set:'prison',c:'pri',clip:'walk',pal:'pris',sp:.55,path:[E(7.6,7.8,z0),E(7.6,12.2,z0)]});
 /* ---- chambre à la pistole, premier étage ---- */
 prop('prison',[bx(.95,.10,2.0,4.15,z1+.42,-12,W),bx(.88,.17,1.92,4.15,z1+.55,-12,0xcfc4ab),bx(.60,.12,.36,4.15,z1+.69,-12.72,0xe6dcc6),bx(.92,.05,1.2,4.15,z1+.655,-11.7,0x6d2f35),...[[3.72,11.05],[4.58,11.05],[3.72,12.95],[4.58,12.95]].map(([u,v])=>bx(.08,v>12?1.05:.75,.08,u,z1+(v>12?.52:.37),-v,W)),
  bx(1.15,.05,.68,5.7,z1+.75,-12.05,W2),...[[5.2,11.78],[6.2,11.78],[5.2,12.32],[6.2,12.32]].map(([u,v])=>bx(.06,.73,.06,u,z1+.37,-v,W)),bx(.30,.004,.21,5.6,z1+.78,-12.1,0xe9e0c8,.2),bx(.20,.05,.27,5.32,z1+.80,-11.92,0x5a2a24,.4),bx(.18,.04,.25,5.33,z1+.845,-11.93,0x2e4434,.1),cy(.03,.035,.05,5.95,z1+.80,-12.25,0x1a1a1e),cy(.016,.018,.16,6.1,z1+.86,-11.95,0xeee3c6,8),cy(.06,.065,.02,6.1,z1+.785,-11.95,0x8a6a34),
  bx(.40,.05,.40,5.7,z1+.42,-12.72,W2),...[[-.16,-.16],[.16,-.16],[-.16,.16],[.16,.16]].map(([a,b])=>bx(.045,.42,.045,5.7+a,z1+.21,-12.72+b,W)),
  bx(1.7,.18,.42,6.7,z1+1.36,-10.92,0xb8a78a),bx(.22,1.3,.36,5.95,z1+.65,-10.90,0xa9987c),bx(.22,1.3,.36,7.45,z1+.65,-10.90,0xa9987c),bx(1.3,1.27,.05,6.7,z1+.63,-10.74,0x15110f),bx(1.36,1.5,.30,6.7,z1+2.2,-10.86,0xb3a285),cy(.05,.05,.7,6.65,z1+.10,-10.98,0x3a2417,8,0,1.45),cy(.045,.05,.65,6.8,z1+.17,-11.02,0x4a2c1a,8,.25,1.7),bx(1.5,.02,1.9,6.2,z1+.012,-13.4,0x6a3a34),cy(.12,.10,.24,7.3,z1+1.57,-10.95,0x9a6a3a),...door(8.12,14.1,z1,1.57,-.35)]);
 flame('prison',6.1,11.95,z1+.965);for(const[a,b,s]of[[6.6,.24,3.4],[6.75,.30,4.2],[6.88,.22,2.8]])flame('prison',a,11.0,z1+b,s);
 P.add({set:'prison',c:'h02',p:E(5.7,12.66,z1-.02).toArray(),ry:RY,clip:'write',pal:'rich'});
 /* ---- la ronde : coursive, cour, terrasse ---- */
 P.add({set:'prison',c:'gar',clip:'walkG',pal:'guard',sp:.72,at:.1,path:[[9.62,14.2],[9.62,10.38],[18.78,10.38],[18.78,19.6],[13.2,19.6]].map(q=>E(...q,28))});
 P.add({set:'prison',c:'gar',clip:'walkG',pal:'guard',sp:.7,path:[E(11,11.1,23.1),E(17.6,11.1,23.1),E(17.6,18.4,23.1)]});
 P.add({set:'prison',c:'gar',clip:'walkG',pal:'guard',sp:.7,path:[E(22,3.2,35.3),E(22,25,35.3)]});P.add({set:'prison',c:'gar',clip:'guard',pal:'guard',p:E(27.4,9.6,35.3).toArray(),ry:1.57+RY});
 P.add({set:'prison',c:'pri',clip:'bars',pal:'pris',p:E(16.5,12.3,23.1).toArray(),ry:-2.2});P.add({set:'prison',c:'old',clip:'standA',pal:'old',p:E(12.6,17.6,23.1).toArray(),ry:2.2});
 /* ---- le contrôle à la porte ---- */
 const G=(x,y)=>[x,hAt(x,y),-y],D=(a,b)=>Math.atan2(b[0]-a[0],-(b[1]-a[1])),ct=(set,c,x,y,to,clip,pal,x2={})=>P.add({set,c,p:G(x,y),ry:D([x,y],to),clip,pal,...x2});
 const c0=LOC(42.6,14.9,0);ct('prison','gar',c0[0]-2.2,c0[1]+1.5,[c0[0]+4,c0[1]+1],'guard','guard');ct('prison','gar',c0[0]-2.0,c0[1]-1.9,[c0[0]+4,c0[1]-1],'guard','guard');ct('prison','h02',c0[0]-.6,c0[1]+.1,[c0[0]+3,c0[1]+.3],'talk','rich');
 ct('prison','pri',c0[0]+1.0,c0[1]+.35,[c0[0]-1,c0[1]],'cross','pris');ct('prison','old',c0[0]+1.9,c0[1]-.6,[c0[0]-1,c0[1]],'cross','old');ct('prison','gar',c0[0]+3.0,c0[1]+.4,[c0[0],c0[1]],'guard','guard');
 {const h=hAt(c0[0]-1.2,c0[1]+1.7);prop('prison',[bx(.9,.05,.55,0,.76,0,W2),bx(.06,.76,.06,-.38,.38,-.2,W),bx(.06,.76,.06,.38,.38,-.2,W),bx(.06,.76,.06,-.38,.38,.2,W),bx(.06,.76,.06,.38,.38,.2,W),bx(.34,.03,.24,0,.80,0,0xe4d9bf),cy(.03,.03,.06,.28,.81,.1,0x17171a)],[c0[0]-.9,c0[1]+1.75,h],false,.5)}
 /* ---- chantier 1524-1531 ---- */
 const S=[-40,-3];{const a=[];let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<34;i++){const x=S[0]-7+r()*15,y=S[1]-7+r()*13,h=.32+r()*.2;a.push(bx(.5+r()*.5,h,.4+r()*.25,x,hAt(x,y)+h/2-.03,-y,[0xc9b393,0xbfa684,0xd2bfa2][r()*3|0],r()*3))}
  for(let l=0;l<3;l++)for(let i=0;i<5-l;i++)a.push(bx(.78,.4,.5,S[0]+4+i*.84+l*.4,hAt(S[0]+5,S[1]+7)+.2+l*.41,-(S[1]+7),0xc7b08e));
  const cx=-46.5,cy_=0,h=hAt(cx,cy_);a.push(bx(.34,9,.34,cx,h+4.5,-cy_,W),bx(.26,.26,8.6,cx,h+8.7,-cy_-.8,W2),bx(.2,.2,5,cx,h+6.9,-cy_-2.2,W,0,0),bx(4.6,.26,.3,cx,h+.13,-cy_,W2),bx(.3,.26,4.6,cx,h+.13,-cy_,W2));for(const q of[-1,1])a.push(cy(.09,.09,3.2,cx+q*1.1,h+1.3,-cy_,W,8,0,q*.72));
  a.push(col(new THREE.TorusGeometry(1.55,.09,6,28).rotateY(1.57).translate(cx+.5,h+1.75,-cy_+.0),W2),col(new THREE.TorusGeometry(1.55,.09,6,28).rotateY(1.57).translate(cx+1.15,h+1.75,-cy_),W2));for(let i=0;i<22;i++){const t=i/22*6.283;a.push(bx(.70,.03,.30,cx+.82,h+1.75+Math.sin(t)*1.5,-cy_+Math.cos(t)*1.5,W).clone())}
  a.push(cy(.018,.018,5.2,cx,h+6.05,-cy_-4.9,0x8a7650,6),bx(.8,.45,.55,cx,h+3.2,-cy_-4.9,0xcbb592));prop('chantier',a,[0,0,0],false)}
 const M=(x,y,to,clip,c='pri',x2={})=>ct('chantier',c,x,y,to,clip,'mason',x2);M(S[0]-3,S[1]-1,[S[0]-3,S[1]-3],'carve','pri',{tool:1});M(S[0]+2.4,S[1]+1.5,[S[0]+4,S[1]+1.4],'carve','pri',{tool:1});M(S[0]-1,S[1]-5,[S[0]+2,S[1]-5],'carve','pri',{tool:1});M(-45.2,-3.2,[-46.5,-5],'bars');M(-47.6,-4,[-46.5,-5],'bars');
 ct('chantier','h02',S[0]+1,S[1]+4.6,[S[0]-1,S[1]+4],'talk','rich');ct('chantier','h02',S[0]-.4,S[1]+4.3,[S[0]+1,S[1]+4.6],'hips','rich');ct('chantier','gar',-49.5,4.6,[-40,0],'guard','guard');
 for(let i=0;i<4;i++)P.add({set:'chantier',c:i%2?'old':'pri',clip:'walk',pal:'mason',sp:.8,gz:hAt,path:[V(S[0]+6-i*2,S[1]-6+i,0),V(-47+i,2-i*2.2,0)]});
 /* ---- garnison, Vauban ---- */
 for(const[a,b]of[[[-40,-9],[-30,7]],[[-44,6],[-26,5]]])P.add({set:'garnison',c:'gar',clip:'walkG',pal:'guard',gz:hAt,sp:.8,path:[V(...a,0),V(...b,0)]});for(let i=0;i<6;i++)ct('garnison','gar',-41+i*1.1,1.5,[-41+i*1.1,-10],'guard','guard');
 P.add({set:'garnison',c:'gar',clip:'walkG',pal:'guard',sp:.7,path:[E(3,5,35.3),E(3,20,35.3)]});P.add({set:'garnison',c:'gar',clip:'guard',pal:'guard',p:E(5,3.2,35.3).toArray(),ry:RY});
 /* ---- le cercueil de Kléber ---- */
 {const k=[4.6,23.9],zt=35.32;prop('kleber',[...[-.6,.6].map(q=>bx(.12,.55,.7,0,.275,q,W)),col(new THREE.BoxGeometry(.62,.42,1.95).translate(0,.76,0),0x3a2416),bx(.68,.05,2.0,0,.99,0,0x4a2f1c),bx(.70,.02,.68,0,1.02,-.68,0x24386e),bx(.70,.02,.66,0,1.021,0,0xe6e1d6),bx(.70,.02,.68,0,1.02,.68,0xa52a2c),bx(.02,.34,.68,.35,.86,-.68,0x24386e),bx(.02,.34,.66,.35,.86,0,0xe6e1d6),bx(.02,.34,.68,.35,.86,.68,0xa52a2c),bx(.02,.34,.68,-.35,.86,-.68,0x24386e),bx(.02,.34,.66,-.35,.86,0,0xe6e1d6),bx(.02,.34,.68,-.35,.86,.68,0xa52a2c)],LOC(...k,zt),false,RY+2.38);
  for(const q of[-1,1])for(const w of[-1,1])P.add({set:'kleber',c:'gar',clip:'guard',pal:'guard',p:E(k[0]+q*1.25*.69+w*.85*.72,k[1]+q*1.25*.72-w*.85*.69,zt).toArray(),ry:.81+RY})}
 /* ---- le cachot de Dantès ---- */
 prop('dantes',[...straw(8.6,11,3.6,5.6,z0,520),cy(.16,.13,.28,13.2,z0+.14,-4,W2),cy(.09,.075,.18,11.6,z0+.09,-5.1,0x6b5a44),bx(.34,.03,.24,11.4,z0+.40,-4.2,W2),bx(.05,.4,.05,11.3,z0+.2,-4.1,W),bx(.05,.4,.05,11.5,z0+.2,-4.3,W),cy(.014,.016,.09,11.4,z0+.46,-4.2,0xe8dcc0,8),...[...Array(9)].map((_,i)=>bx(.18+.1*(i%3),.13,.2,9.2+(i%4)*.24,z0+.06+(i>4?.12:0),-(7.2-(i%2)*.18),0x9d8a6b,i))]);flame('dantes',11.4,4.2,z0+.525);
 P.add({set:'dantes',c:'pri',p:E(9.6,4.6,z0).toArray(),ry:.95+RY,clip:'sitG',pal:'pris'});P.add({set:'dantes',c:'old',p:E(10.4,6.3,z0).toArray(),ry:.1+RY,clip:'talk',pal:'old'});P.add({set:'dantes',c:'gar',clip:'walkG',pal:'guard',sp:.7,path:[E(9.62,14.2,28),E(9.62,10.38,28),E(18.78,10.38,28)]});
 /* ---- 1848 : on taille son nom ---- */
 for(const[u,k]of[[18.3,1],[15.75,1]])P.add({set:'atelier',c:'pri',tool:k,p:E(u,11.05,23.1).toArray(),ry:RY+(u>17?-.12:.12),clip:'carve',pal:'pris'});P.add({set:'atelier',c:'old',p:E(17.0,11.9,23.1).toArray(),ry:RY,clip:'standA',pal:'old'});P.add({set:'atelier',c:'pri',p:E(18.2,13.4,23.1).toArray(),ry:.1+RY,clip:'sitG',pal:'pris'});P.add({set:'atelier',c:'gar',p:E(18.4,15.2,23.1).toArray(),ry:.2+RY,clip:'guard',pal:'guard'});
 prop('atelier',[...[...Array(26)].map((_,i)=>bx(.03+.03*(i%4),.02,.04,15.4+(i*.37)%3.3,z0+.01,-(10.4+(i*.13)%.6),0xcdb68f,i)),bx(.5,.3,.36,14.4,z0+.15,-11.2,0xb9a27d,.3),bx(.5,.34,.4,18.6,z0+.17,-12.6,0xb9a27d,.9)]);
 /* ---- 1902 : la foule du quai et le vapeur ---- */
 {let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647,Q=(c,cl,o={})=>{const x=32+r()*13,y=65+r()*8;P.add({set:'quai02',c,p:[x,1.42,-y],ry:r()*6.28,clip:cl,pal:c==='f02'?'f02':'m02',...o})};for(let i=0;i<26;i++)Q(i%5<3?'h02':'f02',['standA','talk','hips','standA'][i%4]);
  for(let i=0;i<8;i++)P.add({set:'quai02',c:i%2?'h02':'f02',clip:'walk',pal:i%2?'m02':'f02',sp:.75,path:[V(32+i*1.6,64+r()*3,1.42),V(34+i*1.3,72.5,1.42)]});
  const v=[hull(27,6,1.9,0x1d2226),col(new THREE.BoxGeometry(26,.16,5.4).translate(-1,1.55,0),0x8a6b45),col(new THREE.BoxGeometry(11,1.9,3.6).translate(-2,2.5,0),0xe9e2d0),col(new THREE.BoxGeometry(12.5,.12,4.8).translate(-2,3.5,0),0xcfc6b2),cy(.55,.6,4.4,-.6,5.5,0,0x8f2f26,18),cy(.57,.57,.6,-.6,7.5,0,0x17171a,18),cy(.06,.09,8,9.5,5.5,0,W,8),cy(.05,.08,7,-11,5,0,W,8),col(new THREE.BoxGeometry(2.2,1.7,2.4).translate(4.6,2.4,0),0xe9e2d0)];const m=new THREE.Mesh(mergeGeometries(v),mat);m.position.set(49,-.35,-84);m.rotation.y=.62;m.castShadow=true;m.userData.set='quai02';m.visible=false;g0.add(m)}
 /* ---- 1942-1944 : garde et contrôle ---- */
 const so=(x,y,to,clip,o)=>ct('occupation','sol',x,y,to,clip,'sold',o);so(-52,-60,[-60,-90],'guard');so(-58,-56,[-90,-80],'guard');so(-44,-52,[-30,-90],'guard');P.add({set:'occupation',c:'sol',clip:'walkG',pal:'sold',gz:hAt,sp:.8,path:[V(-50,-52,0),V(-32,-46,0)]});P.add({set:'occupation',c:'sol',clip:'walkG',pal:'sold',gz:hAt,sp:.8,path:[V(-42,-8,0),V(-28,8,0)]});P.add({set:'occupation',c:'sol',clip:'guard',pal:'sold',p:E(27.2,8,35.3).toArray(),ry:1.6});
 {const q=(c,x,y,to,clip,pal)=>P.add({set:'occupation',c,p:[x,1.42,-y],ry:D([x,y],to),clip,pal});q('sol',36.4,69.6,[42,72],'guard','sold');q('sol',37.6,67.2,[42,72],'talk','sold');q('h02',39.4,68.4,[37,67.4],'cross','m02');q('h02',40.6,69.4,[37,67.4],'standA','m02');q('sol',42.4,71,[36,67],'guard','sold');
  prop('occupation',[cy(.05,.05,1.05,0,.52,0,0xd9d4c6,10),cy(.09,.09,.3,-3.4,.95,0,0x3a3a38,12,0,1.57),cy(.04,.04,3.6,-1.7,.98,0,0xd9d4c6,10,0,1.57),...[0,1,2,3].map(i=>cy(.043,.043,.4,-.4-i*.8,.98,0,0x9c2b26,10,0,1.57)),cy(.05,.05,1.05,-3.3,.52,0,0xd9d4c6,10)],[36.6,66,1.42],false,-.6)}
 /* ---- aujourd'hui ---- */
 {let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647,C=['m1','f1','m2','f2','m1','f1'],K=['standA','talk','phone','hips','standA','phone'],put=(n,x,y,rx,ry,z)=>{for(let i=0;i<n;i++){const a=r()*6.28,q=Math.sqrt(r()),X=x+Math.cos(a)*q*rx,Y=y+Math.sin(a)*q*ry;P.add({set:'now',c:C[r()*6|0],p:[X,z===2.05?pz(X,Y):z??hAt(X,Y),-Y],ry:r()*6.28,clip:K[r()*6|0]})}},walk=(n,f,z)=>{for(let i=0;i<n;i++){const[a,b]=f(r);P.add({set:'now',c:C[r()*6|0],clip:'walk',sp:.8+r()*.25,path:[V(...a,z?pz(...a):0),V(...b,z?pz(...b):0)],gz:z==null?hAt:null})}};
  put(44,3850,1810,28,75,2.05);put(18,3805,1800,6,40,2.05);walk(34,r=>{const x=3828+r()*44;return[[x,1738+r()*20],[x+r()*8-4,1862+r()*16]]},2.05);put(14,38,69,8,5,1.42);put(12,-37,0,9,8);walk(9,r=>[[-47+r()*18,-8+r()*14],[-47+r()*18,-8+r()*14]]);put(6,60,18,12,8);put(5,-66,3,4,4,35.3);put(5,-72,-8,6,1.4,35.3);put(4,28,48,2,5);
  for(const[u,v,ry,c]of[[12.4,12.2,2.4,'f1'],[16.6,12.4,-2.6,'m1'],[16.8,17.4,-.6,'f2'],[13,17.8,.6,'m2']])P.add({set:'now',c,p:E(u,v,23.1).toArray(),ry,clip:c==='f1'?'phone':'standA'})}
 const act=new Set(['now']);return{grp:g0,act,use(l){act.clear();l.forEach(q=>act.add(q));for(const m of g0.children)m.visible=act.has(m.userData.set)}}}
