'use strict'
// The courtyard with a prayer hall on either side, entered through open doors. The noble chamber and what is under the green dome stay closed.
globalThis.WORLD??={};WORLD['madinah-nabawi']={
 build(T,R,g){
  const {PI,abs}=Math,S=Shape,open=[7,8,9],front=[4,5,6,7,8,9,10,11,12],zc=2*5.02
  // prepared from the street, the heavy pieces wait and come one by one; opened directly, all at once
  const late=WORLD.hold||(f=>f())
  // the hall on the west has a door to the city, as long as the city is there to walk into
  const city=typeof INDEX!=='undefined'&&!!INDEX?.places?.some(p=>p.joins?.includes('madinah-nabawi'))
  /* the street's own minarets, when its files came along */const tall=city&&globalThis.minaret3d&&globalThis.streets3d
  const root=holy3d.build(T,R,g,'madina',{town:true,minarets:!!tall,side:i=>front.includes(i)}),tool=root.userData.tool,at=tool.at,kit=haram3d.kit(T,R)
  const granite=tool.material('granite'),roof=kit.mat({map:kit.tex('marble',1),color:'#ece4d6',roughness:.7,envMapIntensity:.5}),blk=(w,h,d,L,m=granite)=>{const a=tool.add(S.box(T,w,h,d,4,.75),m,L);return a}
  const wall=[-1,1].flatMap(d=>front.map(i=>[at(d*54,0,(i-6)*5.02,-d*PI/2),open.includes(i)])),pick=o=>wall.filter(w=>w[1]===o).map(w=>w[0]),bare=q=>S.pick(T,q,(x,y,z)=>z>-.12)
  tool.put('wallA',pick(false),root,q=>bare(q));tool.put('wallA',pick(true),root,q=>S.hole(T,bare(q),[-1.5,-.1,-1,1.5,3.95,.34]))
  blk(5.02,8.4,.55,pick(false).map(m=>m.clone().multiply(at(0,0,-.3))));blk(5.02,4.45,.55,pick(true).map(m=>m.clone().multiply(at(0,3.95,-.3))));blk(1.01,3.95,.55,pick(true).flatMap(m=>[-1,1].map(s=>m.clone().multiply(at(s*2.005,0,-.3)))))
  let mi=null;if(tall)late(()=>{mi=minaret3d.build(T,root,kit,[-39,-19,24,41].map(x=>at(x,0,-29,0,.4,.4,.4)))})
  // the open side of the courtyard: walls on either side of the covered passage
  if(city)blk(6.2,8.4,.7,[at(-11.4,0,57.3),at(11.4,0,57.3)])
  const halls=[];for(const d of [-1,1])late(()=>{const M=at(d*69.8,0,zc,d<0?PI:0)
   halls.push([d,nabawi3d.hall(T,root,kit,tool,M,city&&d>0)]);blk(.5,1.6,45.2,[at(d*54.4,8.38,zc)])
   // the outer body and its flat roof
   const body=S.pick(T,S.box(T,32.6,9.95,45.2,5,.75),(x,y,z)=>x>-16&&y>.1);tool.add(city&&d>0?S.hole(T,body,[15,-.1,-1.45,17,3.75,1.45]):body,granite,[at(d*71,0,zc,d<0?PI:0)]);blk(33.6,.35,46.2,[at(d*71,9.95,zc)],roof);const rim=[];for(const z of [-1,1])rim.push(at(d*71,10.25,zc+z*22.9));blk(33.6,.75,.4,rim,roof);blk(.4,.75,46.2,[at(d*87.6,10.25,zc),at(d*54.4,10.25,zc)],roof)
   const dome=new T.SphereGeometry(1.9,28,12,0,2*PI,0,PI/2);dome.setAttribute('ao',new T.Float32BufferAttribute(new Float32Array(dome.attributes.position.count).fill(1),1));tool.add(dome,roof,[-9,-3,3,9].flatMap(x=>[-12,-6,0,6,12].map(z=>at(d*69.8+x,10.27,zc+z))))})
  if(!city)WORLD.town(T,root,kit,{near:[60,70,80,90],far:[112,122,133,145,158,172,188,206,226,250,278,310,344],c:[0,10],free:(x,z)=>(abs(x)<96&&z>-46&&z<66)||(abs(x)<50&&z>50&&z<122)||(abs(x)<16&&z>50&&z<137)||nabawiSquare.HOTELS.some(h=>(x-h[0])**2+(z-h[1])**2<400),hills:[],peaks:[[60,-520,300,70],[-420,-260,220,60],[430,-160,190,52]]})
  late(()=>nabawiSquare.build(T,root,kit,city));if(!city)late(()=>nabawiSquare.towers(T,kit,nabawiSquare.HOTELS,root.userData.wide));nabawi3d.cloth(T,root,kit)
  const spots=[];for(const x of [-40,-24,-8,8,24,40])for(const z of [-3,13,29,45])if(abs(x)!==8||z>=20)spots.push([x,5.3,z,(x+z)%32===0||z===29?PI/2:0])
  nabawi3d.fans(T,root,kit,tool,spots,[])
  // the far hall is not drawn while the visitor stands in the other one
  root.userData.tick=p=>{if(mi){const k=Math.min(1,Math.max(0,(tau-2.6)/.4));mi.hour(k*k*(3-2*k))}for(const [d,h] of halls){h.visible=abs(p.x-d*70)<116;const v=h.userData.court;if(v)v.visible=p.x>40&&p.x<87.3&&abs(p.z-zc)<18}}
  root.userData.inside=(x,z)=>abs(x)<2.9&&(city?z>58&&z<84:z>104&&z<129)?1:abs(x)>54.6&&abs(x)<85&&abs(z-zc)<18.2||city&&x>84&&x<87&&abs(z-zc)<1.5?1:0
  late(()=>root.traverse(a=>{if(a.isMesh&&!a.material.transparent&&!a.material.isMeshBasicMaterial&&!a.parent.userData.inner&&a.renderOrder!==-4){a.castShadow=true;a.receiveShadow=true}}));return root
 }
}
