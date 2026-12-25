'use strict'
// What lives in a place without being touched: pigeons, and the solid ground.
let flock;const sky2=new T.Group();S.add(sky2)
const PATHS={}
function prepare(c){if(c.solid)return;c.g.updateMatrixWorld(true);c.solid=makeSolid(T,c.root,a=>a===c.root.userData.ground,true);c.solidMs=0;const go=()=>{if(c.done)return;const t=performance.now();c.done=c.solid.work(5);c.solidMs+=performance.now()-t;c.done?birds(c):requestAnimationFrame(go)};requestAnimationFrame(go)}
function ready(c){prepare(c);if(!c.done){c.solid.work();c.done=true}birds(c)}
function birds(c){ // the places are empty of people on purpose: the visitor is the camera itself
 if(sky2.userData.id===c.id)return;sky2.userData.id=c.id;sky2.userData.warm=false;sky2.clear();for(const o of C)if(o&&o!==c&&o.solid&&!Passage.joined(c.id,o.id)){o.solid=null;o.done=false}
 flock=birds3d.build(T,sky2,phone,c.d.birds?.[phone?'phone':'full']);Promise.resolve(R.compileAsync?.(sky2,cam,S)).then(()=>{if(sky2.userData.id===c.id)sky2.userData.warm=true})
}
// a part of the place with a name of its own: its card comes up once when the visitor walks in
let area=null,called='',calledIn=null;function enter(c){const p=mode==='free'?Go.pos:null,a=p?(c.d.areas||[]).find(q=>p.x>q.box[0]&&p.z>q.box[1]&&p.x<q.box[2]&&p.z<q.box[3])||null:null;if(p){const n=a?a.name:c.n;if(n!==called||c!==calledIn){called=n;calledIn=c;const e=$('#name span');e.textContent=n;e.style.fontSize='';if(innerWidth<480)for(let z=23,t=document.querySelector('header .tools')?.lastElementChild?.getBoundingClientRect().right||0;z>13&&t&&e.parentNode.getBoundingClientRect().left<t+5;z--)e.style.fontSize=z+'px'}}else called='';if(a&&a!==area&&freeT>7.5){$('#here h1').textContent=a.name;$('#here p').textContent=a.note;$('#here').classList.add('area');freeT=1.7;area=a}else if(area&&freeT>7.6&&freeT<8.5)freeT=18;if(!p)area=null}
function alive(dt,t,world){const c=C[cur];enter(c);if(c?.root?.userData.tick)c.root.userData.tick(mode==='free'?Go.pos:{x:0});const on=world>.3&&sky2.userData.id===c.id&&sky2.userData.warm;sky2.visible=on;if(!on)return
 sky2.position.copy(c.g.position);sky2.rotation.y=c.rot;sky2.updateMatrixWorld();if(c.off)sky2.position.copy(v.set(0,0,-c.off).applyMatrix4(c.g.matrixWorld))
 const e=mode==='free'&&(!Go.fly||Go.pos.y<3)?Go.pos:null;flock?.update(dt,t,c.d.birds?.area||(c.d.model.builder==='haram'?'haram':'aqsa'),e?{x:e.x,z:e.z}:null,mode==='free'?Go.pos:null)}
