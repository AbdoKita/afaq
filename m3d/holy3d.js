'use strict'
// The Prophet's Mosque, Al-Aqsa and their prayer halls. Meshes: holy/*.bin; the tile front of the Dome of the Rock comes from a licensed photograph, the other surfaces are drawn.
globalThis.holy3d=(()=>{
 const sets={madina:['madina',['ashlar','brick','court','lead','brass','cloth']],aqsa:['aqsa',['ashlar','pave','lead','brass','rock','drum','gilt','ceil','leaves']],pillars:['halls',['ashlar','brass','ceil','coffer2','rugm']],qibli:['halls',['ashlar','brass','ceil','ceilred','dome','glass','coffer2','rugq']]}
 const img={},pics={},bins={},loads={}
 // Each place is fetched only when somebody goes there.
 const api={ready:{},has:k=>Object.hasOwn(sets,k),load:k=>loads[k]??=Promise.all([places3d.load,
  bins[sets[k][0]]?.then?bins[sets[k][0]]:bins[sets[k][0]]=fetch('m3d/holy/'+sets[k][0]+'.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),
  ...sets[k][1].map(n=>pics[n]??=picture('m3d/holy/'+n+'.webp').then(i=>{img[n]=i}))]).then(r=>{api.ready[k]=r[1]})}
 Object.assign(places3d.flat,{cream:'#efe4cc',teal:'#2f8f9e',cobalt:'#234a93',timber:'#6b4329',timber2:'#83573a',dusk:'#2e2a2c',rose:'#b3796c',sand1:'#ecd6b2',sand2:'#d9bd92',greenm:'#5d8470',bark:'#6a5340',pale2:'#efe6d6',gpale:'#f3e2cc',gcream:'#f2dfc0',rosedark:'#b98d79',white2:'#f8f5ee',greend:'#0a3f1e',greystone:'#9a9da2',tileb:'#5f8aab',granite2:'#d2b7a2',steel2:'#d8d9d6',glassb:'#54758c',towerb:'#e2cfb2',towerc:'#d9c0a4',ink2:'#4b4f57'})
 const mats={};let tints=[]
 function material(T,renderer,m){
  if(mats[m])return mats[m]
  const {mat,M}=haram3d.kit(T,renderer),both=T.DoubleSide
  const tex=(n,x=1,y=x)=>{const t=new T.Texture(img[n]);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);t.anisotropy=8;t.needsUpdate=true;return t}
  const relief=(n,o,x,y)=>{const map=tex(n,x,y);return mat({map,bumpMap:map,bumpScale:1,side:both,envMapIntensity:.55,...o})}
  const glow=(c,k)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k,roughness:.4,side:both})
  const make={
   ashlar:()=>relief('ashlar',{color:'#fff1d6',roughness:.9,bumpScale:1.6}),granite:()=>relief('brick',{color:'#fff0e4',roughness:.7,bumpScale:.8}),
   rock:()=>relief('rock',{roughness:.34,bumpScale:.8,envMapIntensity:.8}),drum:()=>relief('drum',{roughness:.34,envMapIntensity:.8},1,1/3),band2:()=>relief('drum',{roughness:.34,envMapIntensity:.8},1,.8),
   gilt:()=>relief('gilt',{metalness:.86,roughness:.27,envMapIntensity:1.5,bumpScale:2}),lead:()=>relief('lead',{metalness:.35,roughness:.46,bumpScale:2}),
   brass:()=>relief('brass',{metalness:.5,roughness:.36,envMapIntensity:1},.8),ceil:()=>relief('ceil',{roughness:.5}),coffer2:()=>relief('coffer2',{roughness:.6}),
   cloth:()=>{const m=mat({map:tex('cloth'),color:'#f7f7f6',roughness:.9,side:both,envMapIntensity:.8});m.emissive=new T.Color('#ffffff');m.emissiveMap=m.map;m.emissiveIntensity=.2;return m},
   leaves:()=>mat({map:tex('leaves'),alphaTest:.45,roughness:.9,side:both,envMapIntensity:.6}),
   stained:()=>{const m=glow('#ffffff',.8);m.map=m.emissiveMap=tex('glass');return m},ceilred:()=>relief('ceilred',{roughness:.6}),dome:()=>relief('dome',{roughness:.5,metalness:.15,color:'#ffe9c8'}),mosaic:()=>relief('brass',{color:'#ffdc7a',roughness:.45,metalness:.35},1),brassy:()=>mat({color:'#c9a04a',metalness:.75,roughness:.36,envMapIntensity:1.1,side:both}),lantern:()=>glow('#e8f3f0',.55),
   goldp:()=>mat({color:'#e8b64c',metalness:.9,roughness:.26,envMapIntensity:1.3,side:both}),gilt2:()=>mat({color:'#f2b63c',metalness:.88,roughness:.28,envMapIntensity:1.4,side:both}),
   greenp:()=>mat({color:'#17612f',roughness:.4,metalness:.08,envMapIntensity:.85,side:both,bumpMap:tex('lead'),bumpScale:1.2}),
   marble:()=>places3d.extra.marble,marble2:()=>places3d.extra.marble,glow:()=>places3d.extra.glow,glow2:()=>places3d.extra.glow2,grille:()=>places3d.extra.grille,white:()=>M.white,gold:()=>M.gold
  }[m]
  const a=make?make():M[m];if(!a)throw Error('material '+m)
  if(make&&!Object.values(places3d.extra).includes(a)&&a.envMapIntensity!=null)tints.push([a,a.envMapIntensity])
  return mats[m]=a
 }
 api.build=(T,renderer,parent,name,opt={})=>{
  const {PI,sin,cos}=Math,kit=haram3d.kit(T,renderer);places3d.prepare(T,renderer)
  const root=new T.Group();parent.add(root);const far=root.userData.far=new T.Group();root.add(far)
  const {meta,geo}=kit.read(api.ready[name],root),flat=places3d.flat
  const at=(x,y,z,r=0,s=1,sy=s)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(s,sy,s))
  const add=(g,m,places,to=root)=>{
   if(m===mats.leaves)g.userData.air=true
   const a=places.length===1?new T.Mesh(g,m):new T.InstancedMesh(g,m,places.length)
   if(places.length===1)a.applyMatrix4(places[0]);else{places.forEach((p,i)=>a.setMatrixAt(i,p));a.frustumCulled=false}
   to.add(a);return a
  }
  // Large plain faces only have corner vertices, which sit inside the plinths: keep that shade from spreading over the wall.
  const open={granite:.86,ashlar:.62,marble:.5,coffer2:.5,ceilred:.7}
  const lit=(m,g)=>{const k=open[m];if(k){const a=g.attributes.ao;for(let i=0;i<a.count;i++)a.setX(i,k+(1-k)*a.getX(i))}return g}
  const sets={},from=n=>n?sets[n]??=kit.read(api.ready[n],root):{meta,geo}
  const put=(key,places,to,edit,set)=>{if(!places.length)return;const {meta,geo}=from(set),e=g=>edit?edit(g):g
   for(const [m,d] of Object.entries(meta[key]))if(!flat[m]){const g=e(lit(m,geo(d)));if(g.index.count)add(g,material(T,renderer,m),places,to)}
   const g=places3d.merge(T,geo,meta[key]);if(g){const q=e(g);if(q.index.count)add(q,places3d.extra.paint,places,to)}
  }
  const ground=(n,w,d,z,size,o)=>{
   const g=new T.CircleGeometry(700,96);g.rotateX(-PI/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/size,p.getZ(i)/size);g.setAttribute('ao',new T.Float32BufferAttribute(new Float32Array(u.count).fill(1),1))
   const t=new T.Texture(img[n]);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true
   const a=new T.Mesh(g,kit.mat({map:t,roughness:.7,envMapIntensity:.6,...o}));a.position.set(0,-.03,0);a.renderOrder=-4;root.add(a);root.userData.ground=a;return a
  }
  let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  if(name==='aqsa'){
   ground('pave',240,240,0,5.2,{color:'#f7e6c8',roughness:.85})
   if(!opt.room){ // the hall alone, when the courts belong to the street place
   const dk=opt.deck||0;put('rock',[at(0,dk,-13)]);put('chain',[at(16.8,dk,-13)])
   put('qanatir',[at(0,dk,7),at(0,dk,-33),at(25,dk,-13,PI/2),at(-25,dk,-13,PI/2)])
   put('qibli',[at(0,0,44,PI)],root,opt.qibli)
   put('riwaq',[-1,1].flatMap(d=>Array.from({length:15},(_,j)=>at(d*49.5,0,(j-7)*6.9,-d*PI/2))).concat(Array.from({length:14},(_,j)=>at((j-6.5)*6.9,0,-52))))
   put('min',[at(-47,0,-49),at(47,0,-49),at(-47,0,50)])
   const cy=[],ol=[];for(let i=0;i<34;i++){const d=i%2?1:-1,x=d*(27+rnd()*17),z=-44+i*2.7+rnd()*2;if(Math.abs(z+13)<9&&Math.abs(x)<33)continue;if(opt.tree?.(x,z)===false){rnd();rnd();rnd();continue}(i%3===0?cy:ol).push(at(x,0,z,rnd()*6,.8+rnd()*.5,.85+rnd()*.5))}
   for(let i=0;i<8;i++)cy.push(at(-24+i*7+rnd()*3,0,-43-rnd()*4,rnd()*6,1.1))
   put('cypress',cy);put('olive',ol);root.userData.trees=[...cy,...ol].map(m=>[m.elements[12],m.elements[14],1.1])
   const by={h1:[],h2:[],h3:[]};for(let r=0;r<3;r++)for(let i=0;i<44;i++){const a=(i+r*.5)*2*PI/44,q=70+r*11+rnd()*4,k=['h1','h2','h3'][Math.floor(rnd()*3)];by[k].push(at(sin(a)*q,r*2.2-1,cos(a)*q,a+PI+(rnd()-.5)*.4,1,.8+rnd()*.5))}
   for(const k in by)put(k,by[k],far)}
  }else if(name==='madina'){
   ground('court',220,220,0,8,{color:'#fbf6ee',roughness:.5,envMapIntensity:.8})
   const A=[],B=[];for(let i=-10;i<=10;i++)(i%3===0?A:B).push(at(i*5.02,0,-23));put('wallA',A);put('wallB',B)
   const roof=new T.Mesh(new T.PlaneGeometry(106,14).rotateX(-PI/2),kit.M.pale);roof.geometry.setAttribute('ao',new T.Float32BufferAttribute([1,1,1,1],1));roof.position.set(0,8.35,-31);root.add(roof)
   {/* on its own, so the street can show this very dome */const q=new T.Group();q.userData.greenDome=true;root.add(q);put('green',[at(5.6,0,-31)],q)}put('oldmin',[at(-3.4,0,-33)]);put('silver',[at(14.5,0,-33),at(-10,0,-34),at(20,0,-35,0,.8,1)])
   if(!opt.minarets)put('minaret',[at(-39,0,-29),at(-19,0,-29),at(24,0,-29),at(41,0,-29)])
   const spots=[];for(const x of [-40,-24,-8,8,24,40])for(const z of [-3,13,29,45])if(Math.abs(x)!==8||z>=20)spots.push([x,z])
   put('shaft',spots.map(([x,z])=>at(x,0,z)))
   api.cloths=spots.map(([x,z])=>{const g=new T.Group();g.position.set(x,0,z);put('cloth',[at(0,0,0)],g);root.add(g);return g})
   put('side',[-1,1].flatMap(d=>Array.from({length:18},(_,i)=>at(d*54,0,(i-6)*5.02,-d*PI/2)).filter((_,i)=>!opt.side?.(i,d))).concat(Array.from({length:8},(_,i)=>at(-54+i*5.02+2,0,57,PI)),Array.from({length:8},(_,i)=>at(54-i*5.02-2,0,57,PI))))
   const by={t1:[],t2:[],t3:[]};for(let i=0;i<40;i++){const a=.42*PI+i*(1.16*PI)/39-PI/2+(-.08),q=79+(i%3)*5,k=['t1','t2','t3'][i%3];by[k].push(at(sin(a+PI/2-PI*.0)*q,0,-cos(a+PI/2)*q,-(a+PI/2),1,.75+rnd()*.7))}
   if(!opt.town)for(const k in by)put(k,by[k],far)
  }else{
   const q=name==='qibli',X=[-12,-6,0,6,12],Z=[-11,-5,1,7,13],cells=X.flatMap(x=>Z.map(z=>at(x,0,z)))
   ground(q?'rugq':'rugm',36,36,0,3,{roughness:.95,envMapIntensity:.3})
   put(q?'qbay':'nbay',cells)
   const mid=[-15,-9,-3,3,9,15].flatMap(x=>[-14,-8,-2,4,10,16].map(z=>at(x,0,z)));put(q?'qceil':'nceil',q?mid.filter(m=>m.elements[12]!==3||m.elements[14]!==-8):mid);if(q)put('qdome',[at(3,0,-8)])
   put(q?'qlamp':'chand',[-9,-3,3,9].flatMap(x=>[-8,-2,4,10].filter(z=>!q||x!==3||z!==-8).map(z=>at(x,0,z))))
   const w=[];for(let i=-2;i<=3;i++){const t=i*6-3;w.push(at(t,0,-15.2),at(t,0,15.6,PI),at(-15.2,0,t,PI/2),at(15.2,0,t,-PI/2))}put(q?'qwall':'nwall',w)
   if(q)put('mihrab',[at(3,0,-14.6)])
  }
  const outside=name==='aqsa'||name==='madina'
  root.traverse(a=>{if(a.isMesh&&!a.material.transparent){a.castShadow=outside&&a.renderOrder!==-4;a.receiveShadow=outside}})
  root.userData.tool={put,at,add,material:m=>material(T,renderer,m),tex:n=>{const t=new T.Texture(img[n]);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t}}
  return root
 }
 api.daylight=day=>{for(const [m,v] of tints)m.envMapIntensity=v*(day?1:.3)}
 return api
})()
