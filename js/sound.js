'use strict'
// The sound of being there on foot: the visitor's own bare, light steps, with the echo of the hall. Nothing else, and silence while the Quran is recited.
const Sound=(()=>{
 const {min,exp,floor,random}=Math
 let out,echo,near,B,ready=false,place='',last=-1
 const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g}
 const ramp=(g,v,k=.15)=>g.gain.setTargetAtTime(v,ac.currentTime,k)
 async function build(){
  ac=new (window.AudioContext||window.webkitAudioContext)();const sr=ac.sampleRate
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=5;lim.connect(ac.destination);out=gain(0,lim)
  const n=floor(sr*2.4),ir=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const e=exp(-i/n*6.5),k=.25+.5*i/n;l+=(random()*2-1-l)*(1-k);d[i]=l*e*(i<sr*.012?0:1)}}
  const cv=ac.createConvolver();cv.buffer=ir;cv.connect(out);echo=gain(.12,cv);near=gain(1,out);near.connect(echo)
  const r=await fetch('sounds/steps.mp3');if(!r.ok)throw Error('steps');const a=await r.arrayBuffer();B=await new Promise((y,x)=>ac.decodeAudioData(a,y,x));ready=true}
 const btn=$('#snd'),show=on=>{btn.setAttribute('aria-pressed',on);btn.querySelector('span').textContent=on?'الصوت مفتوح':'الصوت مغلق'}
 const o={
  get on(){return SET.snd!==false},get state(){return {ready,ctx:ac?.state,place,out:out?.gain.value,steps:o.count,heard:o.heard}},count:0,heard:0,
  // browsers allow sound only after a touch, so the first one opens it
  // building it takes a third of a second, so it is built silent under the opening screen; the first touch only lets it play
  early(){if(o.on&&!ac)try{build().catch(()=>{})}catch{}},
  wake(){if(!o.on)return;if(!ac)build().catch(()=>{});if(ac.state!=='running')ac.resume();out&&ramp(out,1,.6)},
  toggle(){SET.snd=!o.on;keep();show(o.on);if(o.on)o.wake();else{globalThis.Quran?.stop();if(ac){ramp(out,0,.05);setTimeout(()=>o.on||ac.suspend(),250)}}},
  step(v,k){o.count++;if(!ready||ac.state!=='running'||globalThis.Quran?.on)return;o.heard++;const soft=shelter>.6&&place!=='makkah-haram';let i;do i=floor(random()*(soft?4:8));while(i===last);last=i
   let to=near;if(ac.createStereoPanner){to=ac.createStereoPanner();to.connect(near);to.pan.value=(k%2?-1:1)*.16}
   const g=gain((soft?.06:.08)*(.75+.25*min(1.6,v/2))*(.88+.24*random()),to),s=ac.createBufferSource();s.buffer=B;s.playbackRate.value=.95+.1*random();s.connect(g);s.start(0,(soft?8+i:i)*.5+.025,.47)},
  tick(dt,p,yaw,world){if(!ready||ac.state!=='running')return;const id=C[cur]?.id;if(!id)return;if(world>.9)place=id;ramp(echo,.1+.42*shelter,.5)}}
 btn.onclick=()=>o.toggle();show(o.on);for(const e of ['pointerup','click','keydown'])addEventListener(e,ev=>{if(!(ev.target.closest&&ev.target.closest('#snd')))o.wake()},{passive:true})
 document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(o.on)ac.resume()})
 return o})()
