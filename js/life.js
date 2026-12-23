'use strict'
// What lives in a place without being touched: pigeons, and the solid ground.
let flock;const sky2=new T.Group();S.add(sky2)
const PATHS={}
function prepare(c){if(c.solid)return;c.g.updateMatrixWorld(true);c.solid=makeSolid(T,c.root,a=>a===c.root.userData.ground,true);c.solidMs=0;const go=()=>{if(c.done)return;const t=performance.now();c.done=c.solid.work(5);c.solidMs+=performance.now()-t;c.done?birds(c):requestAnimationFrame(go)};requestAnimationFrame(go)}
function ready(c){prepare(c);if(!c.done){c.solid.work();c.done=true}birds(c)}
function birds(c){ // the places are empty of people on purpose: the visitor is the camera itself
 if(sky2.userData.id===c.id)return;sky2.userData.id=c.id;sky2.userData.warm=false;sky2.clear();for(const o of C)if(o&&o!==c&&o.solid){o.solid=null;o.done=false}
 flock=birds3d.build(T,sky2,phone);Promise.resolve(R.compileAsync?.(sky2,cam,S)).then(()=>{if(sky2.userData.id===c.id)sky2.userData.warm=true})
}
function alive(dt,t,world){const c=C[cur],on=world>.3&&sky2.userData.id===c.id&&sky2.userData.warm;sky2.visible=on;if(!on)return
 sky2.position.copy(c.g.position);sky2.rotation.y=c.rot;sky2.updateMatrixWorld();if(c.off)sky2.position.copy(v.set(0,0,-c.off).applyMatrix4(c.g.matrixWorld))
 const e=mode==='free'&&!Go.fly?Go.pos:null;flock?.update(dt,t,c.d.model.builder==='haram'?'haram':'aqsa',e?{x:e.x,z:e.z}:null,mode==='free'?Go.pos:null)}
