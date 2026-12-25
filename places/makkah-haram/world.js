'use strict'
// Around the courtyard: the mosque's body, a hall and the Masa on the east, a gate and an open plaza on the west, and the town.
// Halls, gate and Masa are the studio's own models; distances are shortened, the order of the places is kept.
globalThis.WORLD??={};WORLD['makkah-haram']={
 build(T,R,g){
  const {PI,sin,cos,hypot,abs,max,min}=Math,S=Shape,at=(...a)=>S.at(T,...a),TURN=-.7250,open=[16,17,3,4]
  const E=new T.Matrix4().makeRotationY(TURN),W=new T.Matrix4().makeRotationY(TURN+PI),ea=(M,L)=>L.map(m=>M.clone().multiply(m)),GATE=70.2+14.3
  const round=[[-49.8,38.6],[-38.6,49.8],[49.8,-38.6],[38.6,-49.8]].map(([x,z])=>at(x,0,z)),root=haram3d.build(T,R,g,{open,cut:q=>S.cut(T,q,1,11.35,1),minarets:[...round,...ea(E,[at(64,0,16.4),at(64,0,-16.4)]),...ea(W,[at(GATE-11.6,7.6,15.5),at(GATE-11.6,7.6,-15.5)])]})
  places3d.prepare(T,R);const kit=haram3d.kit(T,R),X=places3d.extra,{read,mat,M}=kit,{meta,geo}=read(places3d.bin(),root),solid=[]
  const add=(q,m,L,to=root)=>{const a=new T.InstancedMesh(q,m,L.length);L.forEach((p,i)=>a.setMatrixAt(i,p));a.frustumCulled=false;if(m.transparent)a.renderOrder=3;else a.castShadow=a.receiveShadow=true;to.add(a);return a}
  const put=(key,L,edit=q=>q)=>{for(const [m,d] of Object.entries(meta[key]))if(!places3d.flat[m]){const q=edit(geo(d));q.index.count&&add(q,X[m]??M[m],L)}const q=places3d.merge(T,geo,meta[key]);if(q){const e=edit(q);e.index.count&&add(e,X.paint,L)}}
  const long=[1,2,3].map(i=>at(52.2+i*6,0,0,PI/2)) // along +x of a wing
  put('hall',[...ea(E,long),...ea(W,long)])
  // the gate, without its long side walls; the same walls are then used all round
  put('gate',ea(W,[at(GATE,0,0,PI/2)]),q=>S.cut(T,S.cut(T,q,0,-26,1),0,26,-1))
  const wing=q=>S.cut(T,q,0,26,1),A=GATE-9.6,half=Math.atan(26/A),n=16,step=(2*PI-2*half)/n,k=2*A*Math.tan(step/2)/26,rim=[]
  for(let i=0;i<n;i++){const a=half+step*(i+.5),east=abs(Math.atan2(sin(a-PI),cos(a-PI)));if(east<.47)continue;rim.push(W.clone().multiply(new T.Matrix4().makeRotationY(a)).multiply(at(A+9.6,0,39*k,PI/2,k,1,1)))}
  const mx=82.2,out=mx+14.7
  const side=[-1,0,1].map(i=>at(out+9.5,0,37.83+i*25.2,PI/2,.97,1,1)),ends=[at(mx-39*.95,0,38.4+9.5,0,.95,1,1),at(mx+39*.95,0,-38.4-9.5,PI,.95,1,1)]
  put('gate',[...rim,...ea(E,[...side,...ends])],wing)
  // the Masa: Safa to the south, Marwa to the north
  const all=Array.from({length:10},(_,i)=>25-i*5),door=z=>z<=10&&z>=-5
  put('masa',ea(E,all.filter(z=>!door(z)).map(z=>at(mx,0,z))));put('masa',ea(E,all.filter(door).map(z=>at(mx,0,z))),q=>S.pick(T,q,(x,y)=>x>-10.6||y>8.15))
  put('safa',ea(E,[at(mx,0,25,PI)]));put('marwa',ea(E,[at(mx,0,-25)]))
  // plain masonry that closes the joints
  const stone=mat({map:kit.tex('marble',1),color:'#eee8dc',roughness:.6,envMapIntensity:.6}),roof=mat({map:kit.tex('floor',1),color:'#ded6c8',roughness:.75,envMapIntensity:.45}),blk=(w,h,d,L,m=stone)=>add(S.box(T,w,h,d,4.8,.8),m,L)
  for(const V of [E,W])blk(1.5,11.4,2.4,ea(V,[at(52,0,12.35),at(52,0,-12.35)])),blk(19,.4,22.6,ea(V,[at(61.5,11.45,0)]))
  blk(1,8.3,1.5,ea(E,[at(70.2,0,10.7),at(70.2,0,-10.7)]));blk(1.4,5.2,23.5,ea(E,[at(70,8.3,0)]))
  blk(28.6,.5,77.6,ea(E,[at(mx+1.6,13.1,0)]),roof);blk(.6,13.2,25.6,ea(E,[at(70.05,0,24),at(70.05,0,-24)]))
  const cap=new T.RingGeometry(53,75.4,96,1).rotateX(-PI/2),u=cap.attributes.uv,p=cap.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/4.8,p.getZ(i)/4.8);cap.setAttribute('ao',new T.Float32BufferAttribute(new Float32Array(u.count).fill(1),1));add(cap,roof,[at(0,13.9,0)])
  // roof lanterns and shade masts give the flat roof its scale
  const rl=[];for(let i=0;i<52;i++){const a=i*2*PI/52;for(const r of [59,68]){const x=r*sin(a),z=r*cos(a),e=x*cos(TURN)-z*sin(TURN),f=x*sin(TURN)+z*cos(TURN);if(abs(e)>50&&abs(f)<23)continue;rl.push(at(x,13.9,z,a))}}blk(3,1.1,3,rl);add(S.box(T,2.5,.12,2.5,2,1),mat({color:'#7d8f95',roughness:.2,metalness:.3,envMapIntensity:1.1}),rl.map(m=>m.clone().multiply(at(0,1.1,0))))
  // with the city there to walk into, what stands outside the gate is that same city, painted from its own doorstep (tools/outlook.py). Alone, the place keeps its own town
  const city=typeof INDEX!=='undefined'&&!!INDEX?.places?.some(p=>p.joins?.includes('makkah-haram'))
  if(!city)WORLD.town(T,root,kit,{near:[84,92,98.5],far:[112,122,132,143,155,168,182,198,216,236,258,284,312,344],free:(x,z)=>{const e=x*cos(TURN)-z*sin(TURN),f=x*sin(TURN)+z*cos(TURN);return (e>50&&abs(f)<49)||(e<-60&&abs(f)<34+max(0,-e-100)*.1&&e>-150)||hypot(x,z)<80},hills:[],peaks:[[430,120,130,120],[380,-260,150,150],[40,-470,170,135],[-330,-330,160,165],[-480,40,150,120],[-280,390,170,140],[170,450,160,110]]})
  // lamp posts of the plaza
  // the plaza belongs to the street place as long as the city is there to walk into
  const L=[];if(!city)for(let e=-106;e>=-142;e-=12)for(const f of [-24,-8,8,24])L.push(W.clone().multiply(at(-e,0,f)));const post=S.join(T,[S.box(T,.7,.5,.7,4,.6),S.box(T,.16,7.4,.16,4,1),S.box(T,.5,.12,.5,4,1).applyMatrix4(at(0,7.3,0))]);if(L.length){add(post,mat({color:'#8d8a80',roughness:.45,metalness:.4,envMapIntensity:.8}),L);const lamp=S.box(T,.42,.6,.42,4,1).applyMatrix4(at(0,7.42,0)),lm=add(lamp,mat({color:'#fff3d8',roughness:.4,emissive:'#ffd595',emissiveIntensity:.5}),L);lm.castShadow=false}
  if(city){const F=-2.2958,ox=-63.25+17*sin(F),oz=-56.03+17*cos(F),Q=75,wide=3.4907,N=64,P=[],V=[],I=[];for(let i=0;i<=N;i++){const a=F+wide/2-wide*i/N;for(const [y,v] of [[-.0206,0],[1.15,1]]){P.push(Q*sin(a),1.65+Q*y,Q*cos(a));V.push(i/N,v)}if(i<N){const q=i*2;I.push(q,q+1,q+2,q+2,q+1,q+3)}}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(V,2));q.setIndex(I)
   const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false,fog:false}),o=new T.Mesh(q,m);o.position.set(ox,0,oz);o.visible=false;o.userData.air=true;root.add(o);let has=-1,ask=-1
   // one picture at a time, asked for on the way to the gate; the courtyard never sees it
   root.userData.tick=p=>{const near=hypot(p.x,p.z)>46&&p.x*sin(F)+p.z*cos(F)>30,h=min(4,max(0,Math.round(tau)));if(near&&h!==has&&h!==ask){ask=h;new T.TextureLoader().load(`places/makkah-haram/outside-${h}.webp`,t=>{if(ask!==h)return t.dispose();t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;m.map?.dispose();m.map=t;m.needsUpdate=true;has=h;ask=-1},0,()=>setTimeout(()=>ask=-1,6000))}o.visible=near&&has>=0}}
  root.userData.inside=(x,z)=>{const e=x*cos(TURN)-z*sin(TURN),f=x*sin(TURN)+z*cos(TURN);return (abs(e)>52&&abs(e)<71&&abs(f)<11.2)||(e>70&&e<94.5&&abs(f)<36)?1:0}
  return root
 }
}
