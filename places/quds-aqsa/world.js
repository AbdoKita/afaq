'use strict'
// The courts of Al-Aqsa with the Qibli hall open to walk in, up to its mihrab. The Dome of the Rock is seen from outside only: we have no documented interior for it yet.
globalThis.WORLD??={};WORLD['quds-aqsa']={
 build(T,R,g){
  const {PI,abs}=Math,S=Shape
  const DOME=[-8.5,10.4,-8.6,8.5,30,7.6] // the lead dome belongs over the bay before the mihrab, so it moves back with the room
  // with the new courts there to walk into, this place is the hall alone, and its door shows those courts
  const city=typeof INDEX!=='undefined'&&INDEX?.start==='map'&&!/[?&]hall/.test(location.search)&&INDEX.places.some(p=>p.joins?.includes('quds-aqsa'))
  // our room, in the building's own directions (it is turned by half a circle): x -18.3…12.3, back from the porch wall
  const root=holy3d.build(T,R,g,'aqsa',{room:city,deck:2.4,tree:(x,z)=>!(x>22&&z>-17&&z<13),qibli:q0=>{const q=S.hole(T,q0,DOME);return S.hole(T,S.hole(T,q,[-18.25,-1,-9,12.25,8.95,8.4]),[-1.5,-.1,8.3,1.5,3.5,8.75])}}),tool=root.userData.tool,at=tool.at,kit=haram3d.kit(T,R)
  const DOMEZ=59.3;const stone=tool.material('ashlar'),blk=(w,h,d,L)=>tool.add(S.box(T,w,h,d,4,.8),stone,L)
  const rug=kit.mat({map:tool.tex('rugq'),roughness:.95,envMapIntensity:.3}),M=at(3,0,51.3,PI)
  WORLD.hall(T,root,tool,{set:'qibli',bay:'qbay',ceil:'qceil',lamp:'qlamp',wall:'qwall',X:[-12,-6,0,6,12],Z:[-11,-5,1,7,13],box:[-15.2,-15.2,15.2,15.6],M,noCeil:(x,z)=>x===3&&z===-8,open:(s,t)=>s==='s'&&abs(t-3)<.1,rug})
  tool.put('qdome',[M.clone().multiply(at(3,0,-8))],root,null,'qibli');tool.put('mihrab',[M.clone().multiply(at(3,0,-14.6))],root,null,'qibli')
  blk(.3,3.5,.9,[at(-1.62,0,35.6),at(1.62,0,35.6)]);blk(3.5,.3,.9,[at(0,3.5,35.6)])
  const body=S.pick(T,S.box(T,37,9.7,15,4,.8),(x,y,z)=>z>-7&&y>.1);tool.add(body,stone,[at(0,0,59.9)]);blk(37,2.3,.5,[at(0,8.95,52.3)])
  blk(37.6,.8,.5,[at(0,9.5,67.3)]);blk(.5,.8,15,[at(-18.5,9.5,59.9),at(18.5,9.5,59.9)])
  if(!city)tool.put('qibli',[at(0,0,DOMEZ,PI)],root,q=>{let g=q;for(const [a,v,s] of [[0,DOME[0],1],[0,DOME[3],-1],[1,DOME[1],1],[2,DOME[2],1],[2,DOME[5],-1]])g=S.cut(T,g,a,v,s);return g})
  blk(17,.5,16.4,[at(0,10.05,44.4)])
  if(city){ // plain masonry keeps the daylight out where the old front stood
   blk(10.5,.5,17.4,[at(-13.6,10.05,43.9),at(13.6,10.05,43.9)]);blk(.5,10,17.4,[at(-18.6,0,43.9),at(18.6,0,43.9)]);blk(17,10,.4,[at(-10.1,0,35.1),at(10.1,0,35.1)]);blk(3.4,6.4,.4,[at(0,3.6,35.1)])
   root.userData.tick=WORLD.outside(T,root,{path:'places/quds-aqsa/',door:[0,35.9],face:PI,out:1,R:9,wide:PI,lo:-.1833,hi:2,seen:p=>p.z>30})
  }else{
  WORLD.town(T,root,kit,{near:[],far:[104,113,123,134,146,160,176,194,214,238,266,298,334],free:(x,z)=>false,hills:[],peaks:[[380,60,230,58],[330,-330,240,52],[-420,-120,260,46],[-120,470,250,50]],low:true})
  // the raised court of the Dome of the Rock, with a flight of steps under each of its arcades
  const HI=2.4,N=15,RISE=HI/N,RUN=.36,WIDE=13,pave=kit.mat({map:tool.tex('pave'),color:'#f7e6c8',roughness:.8,envMapIntensity:.55}),slab=(w,h,d,m,L)=>tool.add(S.box(T,w,h,d,5.2,.7),m,L)
  slab(53.6,HI,43.6,pave,[at(0,0,-13)]);slab(54,.22,44,stone,[at(0,HI-.32,-13)])
  const steps=[];for(const [x,z,r,half] of [[0,-13,0,21.8],[0,-13,PI,21.8],[0,-13,PI/2,26.8],[0,-13,-PI/2,26.8]])for(let i=0;i<N-1;i++)steps.push(new T.Matrix4().makeTranslation(x,0,z).multiply(new T.Matrix4().makeRotationY(r)).multiply(at(0,0,half+RUN*(i+.5))).multiply(new T.Matrix4().makeScale(1,HI-RISE*(i+1),1)))
  tool.add(S.box(T,WIDE,1,RUN,5.2,.8),pave,steps)}
  root.userData.inside=(x,z)=>x>-12.2&&x<18.2&&z>35.7&&z<66.5?1:0
  root.traverse(a=>{if(a.isMesh&&!a.material.transparent&&a.renderOrder!==-4){a.castShadow=true;a.receiveShadow=true}});return root
 }
}
