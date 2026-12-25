'use strict'
// Walking into the Haram: a visitor who goes through King Fahd gate comes out in the hall that leads to the courtyard, and the way back is the same door.
// The two places are separate models. The other one is made ready in small pieces during the walk, and the last picture melts into the new one.
globalThis.makkahPassage=(()=>{
 const HARAM='makkah-haram',STREET='makkah-streets',TURN=-.7250+Math.PI,DOOR=84.5,{sin,cos,min,abs,hypot}=Math;let veil,rest=0,open=0,still=0,told=false,failed=0
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),find=id=>C.findIndex(c=>c?.id===id&&c.g)
 // where the place is, or the room it can take: never the room of the place we are standing in
 const slot=id=>{const i=find(id);if(i>=0)return i;const f=INDEX.featured.indexOf(id);return f>=0&&f!==cur?f:(cur+1)%3}
 // the walls and floors of a place, a few milliseconds at a time
 async function solid(c){if(c.done)return;c.g.updateMatrixWorld(true);const s=c.solid??=makeSolid(THREE,c.root,a=>a===c.root.userData.ground,true);while(c.solid===s&&!s.work(4))await wait(24);if(c.solid===s)c.done=true}
 // the graphics chip gets the other place a few pieces at a time, drawn into one pixel that the next picture covers
 async function prime(c){if(c.primed)return;const LAYER=9,view=cam.clone(),lights=[],L=[];S.traverse(o=>{if(o.isLight){o.layers.enable(LAYER);lights.push(o)}});c.root.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine)L.push(o)});view.layers.set(LAYER)
  while(L.length&&C.includes(c)&&C[cur]!==c){await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);const t=performance.now(),shown=c.g.visible,auto=R.shadowMap.needsUpdate,v=R.getViewport(new THREE.Vector4());R.shadowMap.needsUpdate=false;c.g.visible=true;R.setScissor(0,0,1,1);R.setScissorTest(true)
   for(let n=0;n<2&&L.length&&performance.now()-t<2.5;n++){const o=L.pop(),k=o.frustumCulled,m=o.layers.mask;o.layers.enable(LAYER);o.frustumCulled=false;try{R.render(S,view)}catch(e){console.warn('passage',e)}o.frustumCulled=k;o.layers.mask=m}
   R.setScissorTest(false);R.setViewport(v);c.g.visible=shown;R.shadowMap.needsUpdate=auto}
  c.primed=!L.length}
 // while the Haram is being built its town is put off, and so is the preparing of its materials: both follow afterwards, piece by piece
 function apart(id){const W=globalThis.WORLD?.[id],later=[];if(!W)return later;if(W.apart)return W.apart;/* an earlier try that never came to the building */const build=W.build;W.apart=later
  W.build=function(...a){const town=WORLD.town,all=R.compileAsync;WORLD.town=(...q)=>{later.push(()=>town(...q))};R.compileAsync=()=>Promise.resolve();queueMicrotask(()=>{R.compileAsync=all});try{return build.apply(this,a)}finally{WORLD.town=town;W.build=build;W.apart=null}};return later}
 async function finish(c,later){for(const f of later.splice(0)){await wait(60);f();c.root.traverse(o=>{const m=o.material;if(m&&m.envMapIntensity!=null&&!shine.has(m)){shine.set(m,m.envMapIntensity);m.envMapIntensity*=L.e}})}
  const seen=new Set();for(const o of (()=>{const L=[];c.root.traverse(o=>{if(o.material)L.push(o)});return L})()){const k=[].concat(o.material).map(m=>m.uuid).join()+!!o.isInstancedMesh+!!o.instanceColor;if(seen.has(k))continue;seen.add(k);if(C[cur]===c||!C.includes(c))return;await Promise.race([R.compileAsync(o,cam,S),wait(400)]);await wait(20)}}
 const jobs={}
 const make=id=>jobs[id]??=(async()=>{const i=slot(id);let later=[];if(find(id)<0){if(id===HARAM){await script('places/makkah-haram/world.js').catch(()=>0);later=apart(id)}await get(i,id)}const c=C[i];if(c?.id!==id||!c.g)throw Error(id);if(later.length)await finish(c,later);await solid(c);if(id===HARAM)await prime(c)})().then(()=>{delete jobs[id];return true},e=>{delete jobs[id];failed=performance.now();for(const u in scripts)scripts[u].catch(()=>{delete scripts[u]});/* a file that did not come may be asked for again */console.warn('passage',e);return false})
 const isReady=id=>{const c=C[find(id)];return !!(c&&c.done&&c.solid)}
 function melt(){if(!veil){veil=document.createElement('canvas');veil.id='passage';veil.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0';document.querySelector('#c').after(veil)}
  const v=R.domElement;veil.width=v.width;veil.height=v.height;R.render(S,cam);veil.getContext('2d').drawImage(v,0,0);veil.style.transition='none';veil.style.opacity=1
  requestAnimationFrame(()=>requestAnimationFrame(()=>{veil.style.transition='opacity .55s ease-in-out';veil.style.opacity=0}))}
 // from: the way the door looks on this side, to: the way it leads on the other. The visitor keeps the step and the turn of the head
 function go(id,at,from,to){const c=C[find(id)],v=Go.vel.length(),k=[...Go.stick],yaw=to+(Go.yaw-from),pitch=Go.pitch;melt();cur=C.indexOf(c);light();ready(c);setM('free');freeT=0
  const y=c.solid.floor?.(at[0],at[1],1.5,-1);Go.enter(c,new THREE.Vector3(at[0],(Number.isFinite(y)?y:0)+1.65,at[1]),yaw,pitch);Go.vel.set(sin(yaw)*v,0,cos(yaw)*v);Go.stick=k;Go.fly=false;uiFree()
  document.querySelector('#here h1').textContent=c.n;document.querySelector('#here p').textContent=c.p||'';R.shadowMap.needsUpdate=true;rest=performance.now()+1500;told=false;if(id===HARAM)back(c)}
 // at the door: through it when the other side is ready, a short word when it is not yet
 function cross(id,at,from,to){if(performance.now()<rest)return;if(isReady(id)){go(id,at,from,to);return}const bad=failed&&performance.now()-failed<6000;if(!told&&!bad){told=true;say('لحظات ويفتح الباب',6000)}if(!bad&&!jobs[id]){make(id).then(ok=>{if(!ok){say('تعذّر فتح الباب. حاول مرة أخرى');told=false}})}}
 const walking=()=>mode==='free'&&!Go.fly&&!Go.tour,HALL=[76*cos(TURN),-76*sin(TURN)],INTO=Math.atan2(-HALL[0],-HALL[1])
 let gate0=null
 // the same door seen from the hall: walking out of it leads to the square
 function back(c){const u=c.root.userData;if(u.passage)return;u.passage=true;const old=u.tick;let t0=0;u.tick=p=>{old?.(p);if(C[cur]!==c||!walking()||!gate0)return;const X=Go.pos.x*cos(TURN)-Go.pos.z*sin(TURN),Z=Go.pos.x*sin(TURN)+Go.pos.z*cos(TURN)
   if(performance.now()-t0>3000){t0=performance.now();if(performance.now()>rest+1500&&!isReady(STREET)&&!jobs[STREET])make(STREET)}
   if(X>DOOR&&X<DOOR+8&&abs(Z)<13)cross(STREET,[gate0.x+sin(gate0.r)*3,gate0.z+cos(gate0.r)*3],INTO+Math.PI,gate0.r)}}
 // called on every frame of the street. gate: the middle of the front and the way it looks, in the place's own metres
 function step(gate){gate0=gate;if(C[cur]?.id!==STREET||mode!=='free')return;const now=performance.now();open||=now
  const x=Go.pos.x-gate.x,z=Go.pos.z-gate.z,s=sin(gate.r),c=cos(gate.r),a=x*c-z*s,b=x*s+z*c;still=Go.vel.length()<.15?still||now:0
  // the other side is made ready from the moment the visitor is on the square
  if(!isReady(HARAM)&&!jobs[HARAM]&&(!failed||now-failed>8000)&&now-open>4000&&hypot(a,b)<150)make(HARAM)
  if(walking()&&abs(a)<7.4&&b<-11.5&&b>-18)cross(HARAM,HALL,gate.r+Math.PI,INTO)}
 return {step,isReady}
})()
