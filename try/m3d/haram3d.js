'use strict'
// Detailed Haram: meshes and baked shading from Blender (haram/haram.bin), embroidery and stone from licensed photographs.
globalThis.haram3d=(()=>{
 const names=['belts','curtain','door','weave','arcade','wall','floor','marble','medal','lace','vine','lattice','sky']
 const base='m3d/haram/',img={};let bin
 // The shared kit needs three small pictures. The Kaaba's own files (full) come only for the Haram; a texture made before its picture waits for it.
 const phone=Math.min(innerWidth,innerHeight)<600,wait=[],pic=n=>picture(base+n+(phone&&n==='belts'?'-s':'')+'.webp').then(i=>{img[n]=i;for(const [k,t] of wait)if(k===n){t.image=i;t.needsUpdate=true}}),core=['marble','lattice','floor']
 const load=Promise.all(core.map(pic));let all
 const full=()=>all??=Promise.all([load,fetch(base+'haram.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>bin=b),...names.filter(n=>!core.includes(n)).map(pic)]).then(()=>{api.ready=true},e=>{all=null;throw e})
 const api={ready:false,load,full}
 load.catch(()=>{})
 let kit
 api.kit=(T,renderer)=>{
  if(kit)return kit
  const {PI,sin,cos,tan}=Math,aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  const tex=(n,rep,data)=>{const t=new T.Texture(img[n]);if(!data)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;if(img[n])t.needsUpdate=true;else wait.push([n,t]);return t}
  // Reflections: open sky, pale building ring, white floor.
  const c=document.createElement('canvas');c.width=512;c.height=256
  const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256)
  for(const [p,k] of [[0,'#5f93cc'],[.3,'#a9cbea'],[.42,'#eef3f6'],[.43,'#cfc8ba'],[.46,'#f3eee2'],[.49,'#8a7a64'],[.5,'#3f3830'],[.53,'#b9ab95'],[.54,'#d9d6cf'],[1,'#f4f2ec']])g.addColorStop(p,k)
  x.fillStyle=g;x.fillRect(0,0,512,256)
  for(let i=0;i<40;i++){x.fillStyle=i%2?'#2a231b88':'#fffdf4aa';x.fillRect(i*12.8,104,i%3?5:9,34)}
  const s=x.createRadialGradient(400,60,2,400,60,46);s.addColorStop(0,'#fff');s.addColorStop(.25,'#fffbe8');s.addColorStop(1,'#fff0');x.fillStyle=s;x.fillRect(340,0,120,120)
  const eq=new T.CanvasTexture(c);eq.mapping=T.EquirectangularReflectionMapping;eq.colorSpace=T.SRGBColorSpace
  const pm=new T.PMREMGenerator(renderer),envMap=pm.fromEquirectangular(eq).texture;pm.dispose();eq.dispose()
  const mat=(o,thread)=>{
   const m=new T.MeshStandardMaterial({envMap,envMapIntensity:.9,roughness:.6,...o})
   m.onBeforeCompile=q=>{
    q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;')
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;')
     .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vAo;reflectedLight.indirectSpecular*=vAo*vAo;reflectedLight.directDiffuse*=mix(.55,1.,vAo);')
    // Metallic thread only where the photo shows gold or silver, matte silk elsewhere.
    if(thread)q.fragmentShader=q.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*smoothstep(.10,.42,max(diffuseColor.r,diffuseColor.b));')
   }
   m.customProgramCacheKey=()=>'haram'+!!thread
   return m
  }
  const weave=tex('weave',1),marble=tex('marble',1),cur=tex('curtain'),belt=tex('belts')
  const decal={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}
  const thread=(map,o)=>mat({map,bumpMap:map,bumpScale:.7,color:'#fff2cf',metalness:.22,roughness:.5,envMapIntensity:.8,...o},true)
  const gold=mat({color:'#f0c069',metalness:.95,roughness:.2,envMapIntensity:1.3})
  const M={
   cloth:mat({color:'#23232b',map:weave,bumpMap:weave,bumpScale:1.6,roughness:.62,envMapIntensity:.5}),
   belt:thread(belt,decal),medal:thread(tex('medal'),decal),vine:thread(tex('vine',1),decal),
   curtain:thread(cur,{alphaTest:.5,side:T.DoubleSide}),door:mat({map:tex('door'),metalness:.45,roughness:.34,envMapIntensity:1.2}),
   lace:mat({map:tex('lace'),alphaTest:.5,metalness:.55,roughness:.3,side:T.DoubleSide}),lattice:mat({map:tex('lattice'),alphaTest:.5,metalness:.7,roughness:.3,side:T.DoubleSide,envMapIntensity:1.3}),
   marble:mat({map:marble,color:'#fbf8f2',roughness:.28}),gold,sandgold:mat({color:'#c58e45',roughness:.7}),palegold:mat({color:'#f3dfa8',metalness:.88,roughness:.2,envMapIntensity:1.3}),
   silver:mat({color:'#dfe3e8',metalness:.96,roughness:.17,envMapIntensity:1.35}),stone:mat({color:'#1b1110',roughness:.16,envMapIntensity:1.2}),
   basalt:mat({color:'#2a2728',roughness:.75}),roll:mat({color:'#111115',roughness:.6}),
   glass:new T.MeshStandardMaterial({color:'#f6ffe9',emissive:'#7fc46a',emissiveIntensity:.45,roughness:.1,envMap}),glassdark:mat({color:'#4a3a22',metalness:.4,roughness:.12,envMapIntensity:1.1}),
   arcade:mat({map:tex('arcade',1),color:'#f2eadf',roughness:.85,envMapIntensity:.5}),wall:mat({map:tex('wall',1),side:T.DoubleSide,color:'#ffffff',roughness:.7,envMapIntensity:.8}),
   white:mat({color:'#f3efe6',roughness:.7}),wood:mat({color:'#6d2f1c',roughness:.6}),pale:mat({color:'#ece6da',roughness:.7}),dark:mat({color:'#3a3a40',roughness:.4})
  }
  const read=(bin,root,extra)=>{
  const M2={...M,...extra},n=new DataView(bin).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,n))),o=4+n
  const geo=d=>{
   const b=new T.BufferGeometry(),q=new Int8Array(bin,o+d.q,d.n*4),ib=new T.InterleavedBuffer(q,4)
   b.setAttribute('position',new T.BufferAttribute(new Float32Array(bin,o+d.p,d.n*3),3))
   b.setAttribute('normal',new T.InterleavedBufferAttribute(ib,3,0,true));b.setAttribute('ao',new T.InterleavedBufferAttribute(ib,1,3,true))
   b.setAttribute('uv',new T.BufferAttribute(new Float32Array(bin,o+d.u,d.n*2),2))
   b.setIndex(new T.BufferAttribute(new (d.w===2?Uint16Array:Uint32Array)(bin,o+d.t,d.i),1));return b
  }
  function put(key,places,cut){
   for(const [m,d] of Object.entries(meta[key])){
    const a=places?new T.InstancedMesh(cut?cut(geo(d)):geo(d),M2[m],places.length):new T.Mesh(geo(d),M2[m])
    places?.forEach((p,i)=>a.setMatrixAt(i,p));if(places)a.frustumCulled=false
    if(M2[m].transparent)a.renderOrder=2
    root.add(a)
   }
  }
  return {put,geo,meta}
  }
  // Evening visits keep the game's own light, so the reflections of the noon sky fade with it.
  const shine=Object.values(M).map(m=>[m,m.envMapIntensity])
  api.daylight=day=>{for(const [m,v] of shine)m.envMapIntensity=v*(day?1:.3)}
  return kit={M,mat,tex,read,get bin(){return bin}}
 }
 api.build=(T,renderer,parent,opt={})=>{
  const {PI,sin,cos,tan}=Math,{M,mat,tex,read}=api.kit(T,renderer)
  api.sky??=tex('sky')
  const root=new T.Group();parent.add(root)
  const {put}=read(bin,root)
  const around=(count,r,turn=0,s=1)=>Array.from({length:count},(_,i)=>{const a=(i+turn)*2*PI/count;return new T.Matrix4().compose(new T.Vector3(-r*sin(a),0,-r*cos(a)),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a),new T.Vector3(s,s,s))})
  put('kaaba');put('hijr')
  const before=root.children.length;put('maqam');for(const a of root.children.slice(before))a.position.set(11.2,0,.65)
  put('arcade',around(20,12.5663/2/tan(PI/20)));const ring=around(26,52),open=opt.open||[];put('upper',ring.filter((_,i)=>!open.includes(i)));if(open.length)put('upper',open.map(i=>ring[i]),opt.cut);put('minaret',opt.minarets||[...around(4,63,.42),...around(4,63,.58)])
  // White marble slabs laid in prayer rows around the Kaaba.
  const P=[],U=[],I=[],seg=160,w=4.8
  for(let b=0;b<12;b++){const r=b*w,rep=Math.max(3,Math.round(2*PI*(r+w/2)/w)),k=P.length/3
   for(let i=0;i<=seg;i++)for(let j=0;j<2;j++){const a=i/seg*2*PI,q=r+j*w;P.push(sin(a)*q,0,cos(a)*q);U.push(i/seg*rep,j)}
   for(let i=0;i<seg;i++){const e=k+i*2;I.push(e,e+1,e+2,e+2,e+1,e+3)}
  }
  const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(P,3));f.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  f.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));f.setAttribute('ao',new T.Float32BufferAttribute(new Float32Array(P.length/3).fill(1),1));f.setIndex(I)
  const floor=new T.Mesh(f,mat({map:tex('floor',1),color:'#efebe4',roughness:.52,envMapIntensity:.7}));floor.renderOrder=-4;floor.position.y=.012;root.add(floor)
  root.traverse(a=>{if(a.isMesh&&!a.material.transparent){a.castShadow=a!==floor;a.receiveShadow=true}})
  return root
 }
 return api
})()
