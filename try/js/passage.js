'use strict'
// Doors between two places of one city. The visitor walks through and is on the other side: no page, no button, and the way back is the same door.
// A city gives only data: "doors" in the place.json of its street (how: مرجع/العبور-بين-الأماكن.md), and "joins" of that street in places/index.json.
// Grown from places/makkah-streets/passage.js. The other place is made ready in small pieces during the walk, and the last picture melts into the new one.
globalThis.Passage=(()=>{
 const {sin,cos,min,max,abs,hypot}=Math,all={},jobs={},failed={},last={},lists={};let veil,open=0,told=false,here='',next=0
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),find=id=>C.findIndex(c=>c?.id===id&&c.g),turned=a=>Math.atan2(sin(a),cos(a))
 // a door seen from one side: at = the middle of the doorway, face = the way of someone walking out of this place through it
 const side=(d,a,b,to)=>({name:d.name,to,at:a.at,face:a.face,wide:a.wide||2,deep:a.deep||6,near:d.near||90,out:b})
 async function load(id){return all[id]??=(async()=>{const L=[];for(const p of INDEX.places)if(p.joins&&(p.id===id||p.joins.includes(id))){const d=await fetch(`places/${p.id}/place.json`).then(r=>{if(!r.ok)throw Error(p.id);return r.json()});for(const q of d.doors||[]){if(!INDEX.places.some(x=>x.id===q.to))continue;if(p.id===id)L.push(side(q,q.here,q.there,q.to));else if(q.to===id)L.push(side(q,q.there,q.here,p.id))}}lists[id]=L;return L})().catch(e=>{setTimeout(()=>delete all[id],5000);console.warn('doors',e);return []})}
 const doors=id=>lists[id]||[],joined=(a,b)=>doors(a).some(d=>d.to===b)
 // where the place is, or the room it can take: never the room of the place we are standing in
 const slot=id=>{const i=find(id);if(i>=0)return i;const f=INDEX.featured.indexOf(id);return f>=0&&f!==cur?f:(cur+1)%3}
 async function solid(c){if(c.done&&c.solid)return;c.g.updateMatrixWorld(true);const s=c.solid??=makeSolid(T,c.root,a=>a===c.root.userData.ground,true);while(c.solid===s&&!s.work(4))await wait(24);if(c.solid===s)c.done=true}
 // the graphics chip gets the other place a few pieces at a time, drawn into one pixel that the next picture covers
 async function prime(c){if(c.primed||c.settled)return;const LAYER=9,view=cam.clone(),P=[];S.traverse(o=>{if(o.isLight)o.layers.enable(LAYER)});c.root.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine)P.push(o)});view.layers.set(LAYER)
  while(P.length&&C.includes(c)&&C[cur]!==c){await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);const t=performance.now(),shown=c.g.visible,auto=R.shadowMap.needsUpdate,v=R.getViewport(new T.Vector4());R.shadowMap.needsUpdate=false;c.g.visible=true;R.setScissor(0,0,1,1);R.setScissorTest(true)
   for(let n=0;n<2&&P.length&&performance.now()-t<2.5;n++){const o=P.pop(),k=o.frustumCulled,m=o.layers.mask;o.layers.enable(LAYER);o.frustumCulled=false;try{R.render(S,view)}catch(e){console.warn('passage',e)}o.frustumCulled=k;o.layers.mask=m}
   R.setScissorTest(false);R.setViewport(v);c.g.visible=shown;R.shadowMap.needsUpdate=auto}
  c.primed=!P.length}
 // while a place is being built its town is put off, and so is the preparing of its materials: both follow afterwards, piece by piece
 function apart(id){const W=globalThis.WORLD?.[id],later=[];if(!W)return null;if(W.apart)return W.apart;const build=W.build;W.apart=later
  // a place may also put off pieces of its own: WORLD.hold(f) while it is being built
  W.build=function(...a){const town=WORLD.town,comp=R.compileAsync;WORLD.hold=f=>later.push(f);WORLD.town=(...q)=>{const u=q[1].userData,held={};for(const k of ['far','wide']){held[k]=u[k]=new T.Group();q[1].add(held[k])}/* what the place itself adds to its town waits in these */later.push(()=>{town(...q);for(const k in held){for(const x of [...held[k].children])u[k].add(x);held[k].removeFromParent()}})};R.compileAsync=()=>Promise.resolve();queueMicrotask(()=>{R.compileAsync=comp});try{return build.apply(this,a)}finally{WORLD.town=town;delete WORLD.hold;W.build=build;W.apart=null}};return later}
 async function finish(c,later){const stone=()=>c.root.traverse(o=>{const m=o.material;if(m&&m.envMapIntensity!=null&&!shine.has(m)){shine.set(m,m.envMapIntensity);m.envMapIntensity*=L.e}});for(const f of later.splice(0)){await wait(60);f();stone()}
  oneSide(c.root);const seen=new Set(),P=[];c.root.traverse(o=>{if(o.material)P.push(o)});for(const o of P){const k=[].concat(o.material).map(m=>m.uuid).join()+!!o.isInstancedMesh+!!o.instanceColor+o.receiveShadow;if(seen.has(k))continue;seen.add(k);if(C[cur]===c||!C.includes(c))return;await Promise.race([R.compileAsync(o,cam,S),wait(400)]);await wait(20)}}
 const make=id=>jobs[id]??=(async()=>{const i=slot(id);last[id]=i;if(find(id)<0){const d=await fetch(`places/${id}/place.json`).then(r=>{if(!r.ok)throw Error(id);return r.json()});await Promise.all(d.model.scripts.map(script));const later=apart(id);await get(i,id);if(later&&C[i]?.id===id)await finish(C[i],later)}
   const c=C[i];if(c?.id!==id||!c.g)throw Error(id);await solid(c);await prime(c);await load(id)})().then(()=>{delete jobs[id];delete failed[id];return true},e=>{delete jobs[id];const h=C[last[id]];if(h?.id===id&&h.g&&!h.root){S.remove(h.g);C[last[id]]=null}/* half built: begin again next time */failed[id]=performance.now();for(const u in scripts)scripts[u].catch(()=>{delete scripts[u]});/* a file that did not come may be asked for again */console.warn('passage',e);return false})
 const isReady=id=>{const c=C[find(id)];return !!(c&&c.done&&c.solid&&!jobs[id])}
 function melt(){if(!veil){veil=document.createElement('canvas');veil.id='passage';veil.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0';cv.after(veil)}
  const v=R.domElement;veil.width=v.width;veil.height=v.height;R.render(S,cam);veil.getContext('2d').drawImage(v,0,0);veil.style.transition='none';veil.style.opacity=1
  requestAnimationFrame(()=>requestAnimationFrame(()=>{veil.style.transition='opacity .55s ease-in-out';veil.style.opacity=0}))}
 // the visitor keeps the step, the turn of the head, the side of the doorway, and a stick that was locked
 function go(d,across){const c=C[find(d.to)],o=d.out,into=o.face+Math.PI,by=turned(into-d.face),stick=[...Go.stick],lock=Go.lock,vel=[Go.vel.x,Go.vel.z],yaw=Go.yaw+by,ty=Go.ty+by,pitch=Go.pitch,tp=Go.tp,sp=Go.speed,q=max(0,(o.wide||2)-.5),k=max(-q,min(q,across)),inn=o.in||1.2,x=o.at[0]+sin(into)*inn-cos(into)*k,z=o.at[1]+cos(into)*inn+sin(into)*k,rot=(a,b)=>[a*cos(by)+b*sin(by),b*cos(by)-a*sin(by)]
  melt();cur=C.indexOf(c);light();ready(c);setM('free');freeT=0;const y0=o.at[2]||0,y=c.solid.floor?.(x,z,y0+1.5,y0-1)
  Go.enter(c,new T.Vector3(x,(Number.isFinite(y)?y:y0)+1.65,z),yaw,pitch);Go.ty=ty;Go.tp=tp;Go.speed=sp;const w=rot(...vel);Go.vel.set(w[0],0,w[1]);Go.stick=stick;if(lock){const l=rot(lock.x,lock.z);Go.lock={...lock,x:l[0],z:l[1],t:0,slow:0}}uiFree()
  $('#here h1').textContent=c.n;$('#here p').textContent=c.p||'';$('#here').classList.add('area');R.shadowMap.needsUpdate=true;told=false;here=c.id;open=performance.now()}
 // called on every frame
 function tick(){if(mode!=='free'){here='';return}const c=C[cur];if(!c)return;const now=performance.now();if(here!==c.id){here=c.id;open=now;told=false;load(c.id)}
  const L=doors(c.id);if(!L.length)return;const walking=!Go.fly&&!Go.tour&&!Go.land,p=Go.pos;let want=null,far=1e9
  for(const d of L){const x=p.x-d.at[0],z=p.z-d.at[1],s=sin(d.face),k=cos(d.face),along=x*s+z*k,across=z*s-x*k,q=hypot(x,z);if(q<d.near&&q<far){far=q;want=d}
   if(!walking||along<0||along>d.deep||abs(across)>d.wide||(d.at[2]!=null&&abs(p.y-1.65-d.at[2])>2))continue
   if(isReady(d.to)&&find(d.to)>=0){if(Go.vel.x*s+Go.vel.z*k>-.05)go(d,across);return}
   // the other side is not there yet: the door stays shut, and says so once
   p.x-=s*(along+.02);p.z-=k*(along+.02);const bad=now-(failed[d.to]??-1e9)<6000;if(!told&&!bad){told=true;say('لحظات ويفتح الباب',6000)}
   if(!bad&&!jobs[d.to])make(d.to).then(ok=>{told=!ok;if(ok)$('#say').classList.remove('on');else say(navigator.onLine===false?'النت مقطوع، والمكان ده محتاج نت أول مرة':'تعذّر فتح الباب. حاول مرة أخرى');if(!ok)setTimeout(()=>told=false,6000)})}
  if(want&&now>next){next=now+500;if(now-open>3000&&!isReady(want.to)&&!jobs[want.to]&&now-(failed[want.to]??-1e9)>8000)make(want.to)}}
 return {tick,load,doors,joined,isReady,make}
})()
