'use strict'
// Quba Mosque and the paving around it. Positions: the four minarets from OpenStreetMap, the rest measured on photographs (ريلز/مراجع-09-قباء).
globalThis.WORLD??={};WORLD['madinah-quba']={
 load:()=>Promise.all([quba3d.load(),qubain3d.load()]),
 build(T,R,g){
  const {PI,abs,sin,cos,hypot}=Math,root=new T.Group();g.add(root);const kit=haram3d.kit(T,R),q=quba3d.kit(T,kit),at=(...a)=>Shape.at(T,...a),put=(n,L,pick)=>q.put(root,n,L,pick),turn4=L=>L.flatMap(([x,z,s=1])=>[0,1,2,3].map(k=>at(x,0,z,k*PI/2,s)))
  const HX=28.8,HY=49.9,SY=49.1,SX=21.2,TOP=9.45,BAY=6.06,BIG=[[0,24.2],[0,39.2]],SIDE=[[-15.2,24.2],[15.2,24.2],[-15.2,39.2],[15.2,39.2]],MIN=[[25.06,46.1],[-25.06,46.1],[25.06,-46.1],[-25.06,-46.1]],GZ=[11.7,-18.8]
  put('minaret',turn4(MIN));put('dome_big',turn4(BIG));put('dome_side',turn4(SIDE))
  const small=[];for(const z of [-43.2,-37.1])for(let x=-3;x<4;x++)small.push([x*BAY,z]);for(const z of [-31,-24.8])for(let x=-4;x<5;x++)small.push([x*BAY,z]);for(const s of [-1,1]){for(const x of [3,4])for(const z of [-12.9,-6.8,-.8,5.4])small.push([s*x*BAY,z]);for(const z of [21,27.1,36.2,42.3])small.push([s*4*BAY,z])}
  put('dome_small',small.map(([x,z])=>at(x,0,z)))
  const gates=put('gate',[...GZ.flatMap(z=>[at(HX,0,z,PI/2),at(-HX,0,z,-PI/2)]),at(24.2,0,-HY,PI),at(-24.2,0,-HY,PI)])
  put('portal',[at(0,0,-HY)]);put('body',[at(0,0,0)]);put('roof',[at(0,0,0)])
  put('finial',[...BIG.map(([x,z])=>at(x,24.35,z)),...SIDE.map(([x,z])=>at(x,19.8,z)),...MIN.map(([x,z],i)=>at(x,46.9,z,i*.4,.95))].map(m=>m),()=>q.extra.bronze)
  // the crenellations: every piece is one copy, the pitch is stretched a little so that each side ends whole
  const crest=[],run=(x0,z0,x1,z1,y,r)=>{const l=hypot(x1-x0,z1-z0),n=Math.round(l/.96);for(let i=0;i<n;i++){const k=(i+.5)/n;crest.push(new T.Matrix4().compose(new T.Vector3(x0+(x1-x0)*k,y,z0+(z1-z0)*k),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(l/n/.95,1,1)))}},e=.17
  run(HX-e,-HY,HX-e,HY,TOP,PI/2);run(-HX+e,-HY,-HX+e,HY,TOP,-PI/2);run(4.25,-HY+e,HX,-HY+e,TOP,PI);run(-HX,-HY+e,-4.25,-HY+e,TOP,PI);run(SX,HY-e,HX,HY-e,TOP,0);run(-HX,HY-e,-SX,HY-e,TOP,0);run(-SX,SY-e,SX,SY-e,TOP+1,0);put('merlon',crest)
  const glassy=[...q.mirror(root,'minaret_far',turn4(MIN)),...q.mirror(root,'dome_big',turn4(BIG)),...q.mirror(root,'dome_side',turn4(SIDE)),...q.mirror(root,'body',[at(0,0,0)]),...q.mirror(root,'gate',[...GZ.map(z=>at(HX,0,z,PI/2)),at(24.2,0,-HY,PI),at(-24.2,0,-HY,PI)]),...q.mirror(root,'portal',[at(0,0,-HY)])]
  // shoe shelves along the granite, lamp posts and palms
  const paint=()=>q.extra.iron,rack=[];for(const z of [-35,-27.5,-10,-6.5,-3,18.5,22,25.5])for(const s of [-1,1])rack.push(at(s*(HX+.07),0,z,s*PI/2));for(const x of [-15,-11.5,11.5,15])rack.push(at(x,0,-HY-.07,PI));put('rack',rack,()=>q.extra.bark)
  const posts=[];for(const z of [-52,-34,-16,2,20,38,56])posts.push([41,z,PI/2],[-41,z,PI/2]);for(const x of [-27,-9,9,27])posts.push([x,63,0],[x,-64,0]);for(const z of [80,98])posts.push([-15,z,PI/2],[-1,z,PI/2]);put('lamp',posts.map(([x,z,r])=>at(x,0,z,r)),paint)
  let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,palms=[[-17,57],[-6,57.5],[7,57.5],[17,57],[35.5,-44],[35.5,-30],[36,31],[-36,44],[-36,28],[-36,-34]];for(const [x0,x1,z0,z1] of [[-46,-23,72,90]])for(let x=x0+3;x<x1;x+=8)for(let z=z0+3;z<z1;z+=8)palms.push([x+rnd()*2,z+rnd()*2])
  put('palm',palms.map(([x,z])=>at(x,0,z,rnd()*6.28,.82+rnd()*.38)),k=>k==='lattice'?q.extra.leaf:q.extra.bark)
  const shrubs=[];for(let x=-22;x<23;x+=4)shrubs.push(at(x,.2,57.6,x,.42+rnd()*.16));put('bush',shrubs,()=>q.extra.bark)
  // paving, planted beds with a granite kerb
  const u=new T.CircleGeometry(700,96).rotateX(-PI/2),p=u.attributes.position,w=u.attributes.uv;for(let i=0;i<w.count;i++)w.setXY(i,p.getX(i)/9.6,p.getZ(i)/9.6);const f=new T.Mesh(u,q.floor({map:q.maps.paving,color:'#e4e4e2',roughness:.32,envMapIntensity:.55}));f.position.y=-.03;f.receiveShadow=true;f.renderOrder=3;f.userData.air=true;root.add(f);root.userData.ground=f
  const white=kit.mat({color:'#9b9a93',roughness:.7,envMapIntensity:.5}),grass=kit.mat({color:'#46552f',roughness:1,envMapIntensity:.25}),slab=(x0,z0,x1,z1,h,m,s=0)=>{const b=new T.Mesh(Shape.box(T,x1-x0-s*2,h,z1-z0-s*2,4,.7),m);b.position.set((x0+x1)/2,0,(z0+z1)/2);b.castShadow=b.receiveShadow=true;root.add(b)}
  for(const b of [[-46,72,-23,90],[-24,55.6,24,59]]){slab(...b,.38,white);slab(...b,.42,grass,.3)}
  // what the visitor cannot walk or fly through: plain hidden shapes instead of the sculpted ones
  const hide=new T.MeshBasicMaterial(),solid=(geo,x,y,z,r=0)=>{const m=new T.Mesh(geo,hide);m.position.set(x,y,z);m.rotation.y=r;m.visible=false;root.add(m)}
  const wall=(x0,z0,x1,z1,y1=TOP,y0=0)=>solid(new T.BoxGeometry(abs(x1-x0),y1-y0,abs(z1-z0)),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2),both=(x0,z0,x1,z1,y1,y0)=>{wall(x0,z0,x1,z1,y1,y0);wall(-x0,z0,-x1,z1,y1,y0)}
  // outer walls with their four open side gates; the northern rooms stay closed
  const cuts=[-27.7,-20.12,-17.48,10.38,13.02,HY];for(let i=0;i<6;i+=2)both(27.27,cuts[i],HX,cuts[i+1]);for(const z of GZ)both(27.27,z-1.32,HX,z+1.32,TOP,2.5);wall(-HX,-HY,HX,-27.6);wall(-HX,46.7,HX,SY)
  solid(new T.BoxGeometry(5.3,8,2.2),0,4,SY+1);solid(new T.BoxGeometry(8.6,12.4,3),0,6.2,-HY+.2)
  // inside: piers, the wall between the hall and the courtyard, side walls, cases, pulpit
  const pier=new T.BoxGeometry(1.24,6.95,1.24);for(const p of qubain3d.at('pier'))solid(pier,p[0],3.475,p[1])
  for(const [x,w] of [[7.85,2.5],[15.15,1.2],[24.6,5.6]])both(x-w/2,14.2,x+w/2,16.66,9);for(const z of [15.2,31.7,46.3])both(22.3,z-1.2,27.3,z+1.2,9);both(21.3,14.2,27.3,18.1,9)
  for(const [x,z,r] of qubain3d.at('shelf')){const m=[4,.55];abs(sin(r))>.5?wall(x-.55,z-2,x+.55,z+2,2.6):wall(x-2,z-.55,x+2,z+.55,2.6)}
  wall(-10.65,42.6,-9.35,46.7,3.4)
  // overhead: the low ceilings of the arcades, the canopy, the high hall with a round opening under each dome
  both(14.4,-28,HX,15.5,9.55,9.25);wall(-15.2,-28,15.2,-21.3,9.55,9.25);wall(-15.2,-21.4,15.2,15,12.6,12.05);both(22.7,15.4,HX,SY,9.55,9.25)
  for(const x of [-15.2,0,15.2])for(const z of [24.2,39.2]){for(const k of [-1,1]){wall(x-7.65,z+k*5.2,x+7.65,z+k*7.55,14,12.1);wall(x+k*5.2,z-5.3,x+k*7.65,z+5.3,14,12.1)}}
  wall(-22.9,15,22.9,16.7,14,12.1);wall(-22.9,46.7,22.9,SY,14,9)
  for(const [x,z] of MIN){solid(new T.CylinderGeometry(3,3,20,8),x,19,z);solid(new T.CylinderGeometry(3.5,3.2,2,12),x,29,z);solid(new T.CylinderGeometry(2.4,2.6,6,8),x,33,z);solid(new T.CylinderGeometry(3,2.8,2,12),x,36.2,z);solid(new T.CylinderGeometry(.6,1.9,11,10),x,42.5,z)}
  const cap=new T.SphereGeometry(6,20,6,0,PI*2,0,PI/2),low=new T.SphereGeometry(5.2,16,5,0,PI*2,0,PI/2),tube=new T.CylinderGeometry(5.3,5.3,5,12,1,true);for(const [x,z] of BIG){solid(new T.CylinderGeometry(6.6,7.4,11,8,1,true),x,14.2,z);solid(cap,x,18.4,z)}for(const [x,z] of SIDE){solid(new T.CylinderGeometry(6.4,6.4,6,8,1,true),x,12,z);solid(cap,x,13.9,z)}for(const [x,z] of [...BIG,...SIDE]){solid(tube,x,14.6,z);solid(low,x,15.3,z)}
  const bark=new T.CylinderGeometry(.24,.3,4,8);for(const [x,z] of palms)solid(bark,x,2,z);const post=new T.CylinderGeometry(.12,.2,4,6);for(const [x,z] of posts)solid(post,x,2,z);for(const s of [-1,1])for(const [z,l] of [[-31.2,10],[-6.5,9.5],[22,9.5]])solid(new T.BoxGeometry(.45,1.8,l),s*(HX+.27),.9,z)
  WORLD.town(T,root,kit,{near:[],far:[118,128,138,150,164,180,198,218,240,266,296,330],c:[0,14],free:(x,z)=>abs(x)<84&&z>-84&&z<128,hills:[],peaks:[[60,-520,300,64],[-430,-240,220,58],[440,-120,190,50],[-160,560,240,46]],low:true})
  // the inside is drawn only from inside, or close to a gate; from within, the heavy pieces of the outside rest
  const inner=qubain3d.build(T,q.maps.granite),U=qubain3d.uniforms;inner.visible=false;root.add(inner)
  const door=gates.flatMap(m=>{const p=m.geometry.attributes.position,dark=Shape.pick(T,m.geometry,(x,y,z)=>z<-1.45&&z>-1.55&&y<2.6&&abs(x)<1.1),n=dark.index.count;if(!n)return[];m.geometry.setIndex(Shape.pick(T,m.geometry,(x,y,z)=>!(z<-1.45&&z>-1.55&&y<2.6&&abs(x)<1.1)).index);const d=new T.InstancedMesh(dark,m.material,m.count);d.instanceMatrix=m.instanceMatrix;d.userData.air=true;d.receiveShadow=true;root.add(d);return[d]})
  const heavy=root.children.filter(m=>m.userData.part&&!glassy.includes(m)&&['minaret','dome_big','dome_side','dome_small','merlon','roof','finial','portal'].includes(m.userData.part)),shell=(x,y,z)=>abs(x)<HX-.6&&z>-28&&z<SY-1&&y<13,high=inner.children.filter(m=>['smallq','bigq','chand','canopy','qibla','minbar'].includes(m.userData.part)),loc=new T.Vector3();let was=null,full=null // high: what a visitor cannot see through a gate from far away
  root.userData.inside=(x,z,y=2)=>shell(x,y,z)?(abs(x)<14.5&&z>-21.5&&z<14.2?.55:1):0
  const see=()=>{loc.copy(cam.position).applyMatrix4(inv.copy(root.matrixWorld).invert());const i=shell(loc.x,loc.y,loc.z)||(loc.y<24&&loc.y>=13&&loc.z>16&&hypot(((loc.x+7.6+45.6)%15.2)-7.6,((loc.z-16.7+30)%15)-7.5)<5.6&&abs(loc.x)<22),gap=Math.min(...GZ.map(z=>hypot(abs(loc.x)-HX,loc.z-z))),near=i||loc.y<9&&gap<20,all=i||gap<8;if(all!==full){full=all;for(const m of high)m.visible=all}if(near!==inner.visible||i!==was){inner.visible=near;for(const d of door)d.visible=!near;for(const m of heavy)m.visible=!i;U.uTop.value=i?99:8.9;was=i}return i},inv=new T.Matrix4()
  const sunC=new T.Color(),skyC=new T.Color(),sunD=new T.Vector3();quba3d.sun.value=sunD;quba3d.sunC.value=sunC;quba3d.sky.value=skyC
  root.userData.tick=()=>{quba3d.night.value=L.n;const within=see(),day=1-L.n;U.uDay.value.copy(L.up).lerp(sunC.set(1,.985,.95),.6).multiplyScalar(.10+1.0*day);U.uLamp.value.set(1,.87,.69).multiplyScalar(.34+.62*L.n);U.uCloth.value.copy(L.up).lerp(sunC.set(1,.96,.88),.72).multiplyScalar(.05+1.02*day);U.uGlow.value=2.2;const low=!within&&mode==='free'||mode==='lean'||(mode==='travel'&&s>.6),k=low&&cam.position.y<30?1:0;quba3d.shine.value+=(k-quba3d.shine.value)*.08;for(const m of glassy)m.visible=quba3d.shine.value>.01;sunD.copy(sun.position).sub(sun.target.position).normalize();sunC.copy(L.sun).multiplyScalar(L.i);skyC.copy(L.up).lerp(sunC.set(1,1,1),.35).multiplyScalar(L.h*.5+L.n*.25);sunC.copy(L.sun).multiplyScalar(L.i)}
  return root
 }
}
