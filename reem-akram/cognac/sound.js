// Every sound is made here with the Web Audio API, one small physical recipe per material.
let ac,out,rev,on=true,noiseB,amb;
const rnd=(a,b)=>a+Math.random()*(b-a);
export function wake(){
 if(ac){if(ac.state=='suspended')ac.resume();return}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
 out=ac.createGain();out.gain.value=on?.8:0;const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;out.connect(cp).connect(ac.destination);
 noiseB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const ir=ac.createBuffer(2,ac.sampleRate*2.2,ac.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2)}
 rev=ac.createConvolver();rev.buffer=ir;const rg=ac.createGain();rg.gain.value=.22;rev.connect(rg).connect(out);ambience();
}
export function setSound(v){on=v;if(ac)out.gain.setTargetAtTime(v?.8:0,ac.currentTime,.08)}
export const silence=v=>{if(ac)v?ac.suspend():ac.resume()};
function env(g,t,a,p,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function to(n,wet=.5){n.connect(out);const w=ac.createGain();w.gain.value=wet;n.connect(w).connect(rev)}
function tone(f,p,d,{type='sine',a=.002,t=0,f2,wet=.6}={}){const n=ac.currentTime+t,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);env(g,n,a,p,d);o.connect(g);to(g,wet);o.start(n);o.stop(n+a+d+.05)}
function hiss(f,q,p,d,{type='bandpass',a=.005,t=0,f2,wet=.3}={}){const n=ac.currentTime+t,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,n);if(f2)b.frequency.exponentialRampToValueAtTime(f2,n+a+d);env(g,n,a,p,d);s.connect(b).connect(g);to(g,wet);s.start(n,Math.random());s.stop(n+a+d+.05)}
function ambience(){ // a quiet room: air and two very soft notes
 const g=ac.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.035,ac.currentTime+5);g.connect(out);const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noiseB;s.loop=true;f.type='lowpass';f.frequency.value=420;s.connect(f).connect(g);s.start();
 amb=()=>{if(ac&&on&&ac.state=='running'&&!document.hidden){const f0=[220,246.9,293.7,329.6,370,440][Math.random()*6|0];tone(f0,.022,4.5,{a:1.2,wet:1.4});tone(f0*1.5,.012,4,{a:1.6,t:.4,wet:1.4})}setTimeout(amb,rnd(5200,9500))};setTimeout(amb,2500)}
const ready=f=>(...a)=>{if(ac&&on)f(...a)};
export const page=ready((v=1)=>{hiss(900,.7,.16*v,.34,{a:.09,f2:3800});hiss(4200,1.2,.07*v,.22,{a:.16,t:.06,f2:1500});hiss(300,.8,.13*v,.09,{t:.42});});
export const cover=ready(()=>{hiss(500,.6,.16,.5,{a:.15,f2:1600});tone(92,.3,.16,{t:.62,f2:60});hiss(240,.7,.24,.1,{t:.62})});
export const tick=ready(()=>{tone(1900,.035,.05);hiss(3500,2,.03,.03)});
export const lift=ready(k=>touch(k,.45));
export const touch=ready((k,v=1)=>{
 if(k=='velvet'){hiss(700,.5,.2*v,.26,{a:.06,f2:320});hiss(2400,.8,.05*v,.2,{a:.05})}
 if(k=='chocolate'){hiss(2600,2.5,.3*v,.035);tone(410,.2*v,.06,{type:'triangle',f2:180});hiss(1500,3,.16*v,.03,{t:.035})}
 if(k=='brass')[523,1418,2790,4620,6400].forEach((f,i)=>tone(f*rnd(.995,1.005),.13*v/(i+1),2.6/(i*.7+1),{wet:1}));
 if(k=='walnut'){tone(196,.4*v,.12,{f2:150});tone(487,.2*v,.07);tone(890,.1*v,.04);hiss(1200,1,.12*v,.02)}
 if(k=='terrazzo'){tone(1230,.14*v,.07);tone(2310,.12*v,.05);tone(140,.32*v,.09);hiss(3200,1.5,.2*v,.03)}
 if(k=='plaster'){tone(620,.13*v,.08);tone(170,.22*v,.09);hiss(1800,.6,.16*v,.1)}
 if(k=='mirror')[2093,2637,3520,4186,5274].forEach((f,i)=>tone(f*rnd(.98,1.02),.07*v,.9,{t:i*.045,wet:1.2}))});
export const grow=ready(k=>{
 if(k=='chocolate')for(let i=0;i<13;i++){const f=rnd(130,360);tone(f,.12,.13,{t:.1+i*.13+rnd(0,.08),f2:f*1.9})}
 if(k=='velvet')for(let i=0;i<6;i++)hiss(rnd(500,1100),.6,.13,.3,{a:.1,t:i*.24,f2:rnd(280,520)});
 if(k=='brass'){[131,196,262,393,524].forEach((f,i)=>tone(f,.07,3,{a:.7,t:i*.12,type:i?'sine':'triangle',wet:1.3}));hiss(300,3,.1,1.6,{a:.5,f2:2400})}
 if(k=='walnut')for(let i=0;i<8;i++){const f=rnd(170,270);tone(f,.24,.08,{t:.1+i*.15,f2:f*.8});hiss(1100,1,.07,.02,{t:.1+i*.15})}
 if(k=='terrazzo')for(let i=0;i<26;i++)tone(rnd(1100,3800),.05,.06,{t:rnd(0,1.7)});
 if(k=='plaster'){hiss(260,.6,.2,1.1,{a:.6,f2:900});hiss(340,.6,.15,1.2,{a:.6,t:.8,f2:1000})}
 if(k=='mirror')for(let i=0;i<22;i++)tone([1047,1319,1568,2093,2637][i%5]*(i>10?2:1),.04,.5,{t:i*.075,wet:1.3});
 [261.6,329.6,392,523.3].forEach((f,i)=>tone(f,.045,3,{a:.4,t:1.5+i*.09,wet:1.4}))});
export const enter=ready(()=>{hiss(180,.7,.32,1.1,{a:.7,f2:1500,wet:.9});[196,294,392].forEach((f,i)=>tone(f,.06,3,{a:.6,t:.5+i*.1,wet:1.4}))});
export const leave=ready(()=>hiss(1500,.7,.24,.8,{a:.4,f2:200,wet:.8}));
export const glass=ready(()=>[1870,3140,5020].forEach((f,i)=>tone(f*rnd(.99,1.01),.07/(i+1),1.1/(i+1),{wet:1})));
export const lamp=ready(()=>{hiss(2400,2,.3,.02);tone(160,.2,.05,{t:.012});hiss(1500,2,.16,.02,{t:.07})});
export const thud=ready((v=1)=>{tone(74,.5*v,.2,{f2:44});hiss(220,.7,.26*v,.11);hiss(900,.8,.07*v,.06)});
export const tape=ready(()=>{hiss(5200,3,.05,.018);tone(2300,.018,.02,{type:'square'})});
export const zip=ready(()=>{hiss(2400,1.4,.14,.5,{a:.02,f2:5200});tone(1500,.05,.05,{t:.5});hiss(3000,2,.2,.03,{t:.5})});
export const glide=ready(()=>{hiss(240,.6,.20,1.6,{a:.9,f2:760,wet:.8});[147,220].forEach((f,i)=>tone(f,.03,2.6,{a:.9,t:i*.2,wet:1.3}))});
export const leds=ready(()=>{[392,494,587,740,880].forEach((f,i)=>{hiss(3600,3,.05,.02,{t:i*.13});tone(f,.028,1.8,{a:.02,t:i*.13,wet:1.3})});tone(98,.02,2.4,{a:.6,wet:.4})});
export const book=ready(()=>{hiss(620,.8,.17,.26,{a:.1,f2:1300});tone(150,.12,.07,{t:.24,f2:110})});
export const blind=ready(()=>{for(let i=0;i<9;i++)hiss(1300+i*110,2,.07,.03,{t:i*.055});hiss(500,.6,.08,.55,{a:.2,f2:1000})});
export const stamp=ready(()=>{tone(88,.55,.13,{f2:52});hiss(420,.8,.35,.07);hiss(1500,1,.1,.12,{t:.12})});
export const click=ready((k=0)=>{tone(1150+k*60,.05,.03,{type:'triangle'});hiss(2800,2.4,.13,.018);tone(210,.12,.03)});
export const pencil=ready(()=>{for(let i=0;i<7;i++)hiss(rnd(2600,4200),1.6,.05,.07,{a:.03,t:i*.1})});

export const drawer=ready((o=1)=>{hiss(300,.9,.16,.75,{a:.08,f2:o?620:210,wet:.5});hiss(2600,2.2,.035,.6,{a:.05,f2:3300});tone(118,.22,.16,{t:.66,f2:84});hiss(1400,1.4,.12,.05,{t:.68})});
