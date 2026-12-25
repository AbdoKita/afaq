'use strict'
// The sound of being there on foot: bare, light steps on marble, far steps around you, a flutter of doves, and the echo of the hall. No music, no words.
const Sound=(()=>{
 const {sin,cos,min,max,exp,floor,random}=Math,cl=(x,a=0,b=1)=>min(b,max(a,x)),B={},G={}
 // where people are heard from, in each place's own metres: x, z, share
 const AT={'makkah-haram':[[0,0,1],[38,34,.5],[-46,-30,.5]],'madinah-nabawi':[[0,-30,.8],[60,-20,.6],[-40,40,.5]],'quds-aqsa':[[3,50,.7],[0,0,.5],[-40,-30,.4]]}
 let out,dry,echo,near,ready=false,srcs=[],place='',last=-1,bird=6,speed=0
 const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},filt=(type,f,to,Q=.7)=>{const q=ac.createBiquadFilter();q.type=type;q.frequency.value=f;q.Q.value=Q;q.connect(to);return q}
 const pan=(to)=>{if(!ac.createStereoPanner)return {node:to,set(){}};const p=ac.createStereoPanner();p.connect(to);return {node:p,set:v=>p.pan.setTargetAtTime(v,ac.currentTime,.08)}}
 const ramp=(g,v,k=.15)=>g.gain.setTargetAtTime(v,ac.currentTime,k)
 const loop=(b,to,from=0)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;if(b!==B.air){s.loopStart=.1;s.loopEnd=.1+14}s.connect(to);s.start(0,from);return s}
 function shot(b,at,len,to,rate=1,delay=0){const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(to);s.start(ac.currentTime+delay,at,len)}
 async function build(){
  ac=new (window.AudioContext||window.webkitAudioContext)();const sr=ac.sampleRate
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=5;lim.connect(ac.destination);out=gain(0,lim);dry=gain(1,out)
  const n=floor(sr*2.4),ir=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const e=exp(-i/n*6.5),k=.25+.5*i/n;l+=(random()*2-1-l)*(1-k);d[i]=l*e*(i<sr*.012?0:1)}}
  const cv=ac.createConvolver();cv.buffer=ir;cv.connect(out);echo=gain(.12,cv);near=gain(1,dry);near.connect(echo)
  const b=B.air=ac.createBuffer(1,sr*5,sr),d=b.getChannelData(0),x=floor(sr*.5);let l=0;const w=new Float32Array(d.length+x);for(let i=0;i<w.length;i++){l=l*.975+(random()*2-1)*.05;w[i]=l*2.4}for(let i=0;i<d.length;i++){const k=i<x?i/x:1;d[i]=w[i]*Math.sqrt(k)+(i<x?w[d.length+i]*Math.sqrt(1-k):0)}
  G.airF=filt('lowpass',900,G.air=gain(.05,dry));loop(b,G.airF);G.rushF=filt('bandpass',480,G.rush=gain(0,dry),.5);loop(b,G.rushF,2);G.cloth=gain(0,dry);loop(b,filt('bandpass',2100,G.cloth,.6),3.1)
  await Promise.all(['steps','walkers','doves'].map(async k=>{const r=await fetch(`sounds/${k}.mp3`);if(!r.ok)throw Error(k);const a=await r.arrayBuffer();B[k]=await new Promise((y,x)=>ac.decodeAudioData(a,y,x))}));ready=true}
 function settle(id){srcs.forEach(s=>s.stop.forEach(q=>q.stop()));srcs=[];place=id;(AT[id]||[]).forEach(([x,z,v],i)=>{const g=gain(0,dry),e=gain(.5,echo),p=pan(g);g.connect(e);const f=filt('lowpass',2400,p.node);srcs.push({x,z,v,g,p,f,stop:[loop(B.walkers,f,i*4.3+1)]})})}
 // a street, far off: now and then a few steps go by somewhere, sparrows by day. Never a bed of noise: between two sounds there is silence.
 // places/<id>/place.json may give sound.mosque [x, z, metres]: everything softens on the way to it
 let pass=2,chirp=4
 function street(dt,d,at,night){const q=d?.sound?.mosque,mute=q?.length?.25+.75*cl(Math.hypot(q[0]-at.x,q[1]-at.z)/(q[2]||120)):1,t=ac.currentTime
  if((pass-=dt)<0){const len=3.2+random()*2.6;pass=len+5+random()*9;const g=ac.createGain(),p=pan(g),f=filt('lowpass',1100+random()*700,p.node),k=random()*1.6-.8,v=.19*(.6+.4*random())*mute*(1-.5*night);g.connect(dry);g.connect(echo);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+len*.4);g.gain.linearRampToValueAtTime(0,t+len);if(p.node.pan){p.node.pan.setValueAtTime(k,t);p.node.pan.linearRampToValueAtTime(-k*.4,t+len)}shot(B.walkers,.1+random()*7,len,f,.94+.1*random());o.far++}
  if(night<.4&&(chirp-=dt)<0){chirp=6+random()*11;const g=gain(.02*mute*(.5+.5*random()),dry),e=gain(.5,echo),p=pan(g);g.connect(e);p.set(random()*1.8-.9);const b=3300+random()*900;let a=t+.05;for(let i=2+floor(random()*4);i--;){const s=ac.createOscillator(),v=ac.createGain(),n=.05+random()*.05,h=b*(.92+.16*random());s.frequency.setValueAtTime(h*1.22,a);s.frequency.exponentialRampToValueAtTime(h*.86,a+n);v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(1,a+n*.25);v.gain.exponentialRampToValueAtTime(.001,a+n);s.connect(v);v.connect(p.node);s.start(a);s.stop(a+n+.01);a+=n+.05+random()*.12}o.birds++}}
 const btn=$('#snd'),show=on=>{btn.setAttribute('aria-pressed',on);btn.querySelector('span').textContent=on?'الصوت مفتوح':'الصوت مغلق'}
 const o={
  get on(){return SET.snd!==false},get state(){return {ready,ctx:ac?.state,place,speed,out:out?.gain.value,rush:G.rush?.gain.value,echo:echo?.gain.value,src:srcs.map(s=>+s.g.gain.value.toFixed(4)),steps:o.count,far:o.far,birds:o.birds}},count:0,far:0,birds:0,
  // browsers allow sound only after a touch, so the first one opens it
  // building it takes a third of a second, so it is built silent under the opening screen; the first touch only lets it play
  early(){if(o.on&&!ac)try{build().catch(()=>{})}catch{}},
  wake(){if(!o.on)return;if(!ac)build().catch(()=>{});if(ac.state!=='running')ac.resume();out&&ramp(out,1,.6)},
  toggle(){SET.snd=!o.on;keep();show(o.on);if(o.on)o.wake();else if(ac){ramp(out,0,.05);setTimeout(()=>o.on||ac.suspend(),250)}},
  step(v,k){o.count++;if(!ready||ac.state!=='running')return;const soft=shelter>.6&&place!=='makkah-haram';let i;do i=floor(random()*(soft?4:8));while(i===last);last=i;const p=pan(near);p.node.pan&&(p.node.pan.value=(k%2?-1:1)*.16);const g=gain((soft?.08:.11)*(.75+.25*min(1.6,v/2))*(.88+.24*random()),p.node);shot(B.steps,(soft?8+i:i)*.5+.025,.47,g,.95+.1*random())},
  tick(dt,p,yaw,world,night){if(!ready||ac.state!=='running')return;const id=C[cur]?.id;if(!id)return;const here=world>.9;if(here&&place!==id)settle(id);const walking=mode==='free'&&!Go.fly&&!Go.tour,v=mode==='free'?Go.vel.length():0;speed+=(v-speed)*(1-exp(-4*dt));const k=cl(speed/3.4);
   ramp(G.air,0);G.airF.frequency.setTargetAtTime(300,ac.currentTime,.4)
   ramp(G.rush,(walking?0:.12*cl(speed/16))*(1-.65*shelter));G.rushF.frequency.setTargetAtTime(330+420*k,ac.currentTime,.2)
   ramp(G.cloth,walking?.005*k*(.35+.65*Math.abs(sin(Go.stride*Math.PI))):0,.03);ramp(echo,.1+.42*shelter,.5)
   for(const s of srcs){const x=s.x-p.x,z=s.z-p.z,d=Math.hypot(x,z)+.01,r=(-x*cos(yaw)+z*sin(yaw))/d,front=(x*sin(yaw)+z*cos(yaw))/d;s.p.set(r*.75*cl(d/12));s.f.frequency.setTargetAtTime((front<0?1500:2600)*(1-.35*cl(d/120))+500*shelter,ac.currentTime,.2);ramp(s.g,here?s.v*(.2/(1+(d/26)**1.3))*(1-.4*night)*cl(1.2-p.y/60,.15,1):0,.25)}
   if(here&&id.endsWith('-streets'))street(dt,C[cur].d,p,night)
   if(here&&shelter<.5&&night<.5&&(bird-=dt)<0){bird=7+random()*11;const g=gain(.05+.05*random(),echo),q=pan(g);g.connect(dry);q.set(random()*1.6-.8);shot(B.doves,.03,1.62,q.node,.94+.12*random(),.05)}}}
 btn.onclick=()=>o.toggle();show(o.on);for(const e of ['pointerup','click','keydown'])addEventListener(e,ev=>{if(!(ev.target.closest&&ev.target.closest('#snd')))o.wake()},{passive:true})
 document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(o.on)ac.resume()})
 return o})()
