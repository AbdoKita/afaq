'use strict'
// The gate, the hall behind it, the Masa and the old market. Meshes: haram/places.bin; stone and ornament: photographs and our own drawing.
globalThis.places3d=(()=>{
 const names=['gmarble','band','studs','leaf','coffer','safa','marwa','teak','view'],img={};let bin,extra,tints
 // As in haram3d: a small shared part, and the rest (full) only for the Haram.
 const wait=[],pic=n=>picture('m3d/haram/'+n+'.webp').then(i=>{img[n]=i;for(const [k,t] of wait)if(k===n){t.image=i;t.needsUpdate=true}})
 const load=Promise.all([globalThis.haram3d?.load??Promise.reject(Error('haram')),pic('coffer')]);let all
 const full=()=>all??=Promise.all([load,haram3d.full(),fetch('m3d/haram/places.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>bin=b),...names.filter(n=>n!=='coffer').map(pic)]).then(()=>{api.ready=true},e=>{all=null;throw e})
 const api={ready:false,load,full}
 load.catch(()=>{})
 // Plain painted parts share one material and one draw call.
 const flat={pale:'#ece5d6',white:'#f5f1e8',ink:'#2b2d33',jade:'#1f5a45',wood:'#7a4a2b',brick:'#a8563b',plaster:'#e6d3b3',stonewall:'#cdb594',plaster2:'#efe3cd',warm:'#c99a63',steel:'#b9bec4',p0:'#5b2f1c',p1:'#b8742f',p2:'#7c9a4e',p3:'#d9b36a',p4:'#7fc3c9',p5:'#1d7f78',p6:'#b2355a',p7:'#33507a',p8:'#d98b2b'}
 function merge(T,geo,layers){
  const parts=Object.keys(layers).filter(k=>flat[k]).map(k=>[flat[k],geo(layers[k])]);if(!parts.length)return null
  const n=parts.reduce((a,[,g])=>a+g.attributes.position.count,0),m=parts.reduce((a,[,g])=>a+g.index.count,0)
  const P=new Float32Array(n*3),N=new Int8Array(n*4),C=new Uint8Array(n*4),I=new (n<65536?Uint16Array:Uint32Array)(m);let v=0,w=0
  for(const [hex,g] of parts){
   const k=g.attributes.position.count,c=new T.Color(hex);P.set(g.attributes.position.array,v*3);N.set(g.attributes.normal.data.array,v*4)
   for(let i=0;i<k;i++)C.set([c.r*255,c.g*255,c.b*255,255],(v+i)*4)
   const q=g.index.array;for(let i=0;i<q.length;i++)I[w+i]=q[i]+v
   v+=k;w+=q.length
  }
  const g=new T.BufferGeometry(),ib=new T.InterleavedBuffer(N,4);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(ib,3,0,true));g.setAttribute('ao',new T.InterleavedBufferAttribute(ib,1,3,true));g.setAttribute('color',new T.BufferAttribute(C,4,true));g.setIndex(new T.BufferAttribute(I,1));return g
 }
 api.flat=flat;api.merge=merge;api.bin=()=>bin
 api.prepare=(T,renderer)=>{
  const kit=haram3d.kit(T,renderer),{mat}=kit,both=T.DoubleSide
  const tex=n=>{const t=new T.Texture(img[n]);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(img[n])t.needsUpdate=true;else wait.push([n,t]);return t}
  const relief=(n,o)=>{const map=tex(n);return mat({map,bumpMap:map,bumpScale:1.4,roughness:.6,envMapIntensity:.55,...o})}
  if(!extra){
   const glow=(c,k)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k,roughness:.4,side:both})
   extra={gmarble:mat({map:tex('gmarble'),color:'#eef1f4',roughness:.42,envMapIntensity:.7,side:both}),band:relief('band',{side:both}),studs:relief('studs',{side:both}),leaf:relief('leaf',{side:both}),coffer:relief('coffer',{side:both,color:'#fffaf0'}),
    safa:relief('safa',{roughness:.9,bumpScale:3,side:both,color:'#ffece0'}),marwa:relief('marwa',{roughness:.5,bumpScale:3,side:both}),teak:mat({map:tex('teak'),roughness:.6,side:both}),
    grille:mat({map:kit.tex('lattice',1),color:'#caa869',metalness:.5,roughness:.4,side:both}),marble:kit.M.marble.clone(),
    glow:glow('#fff0c4',1.1),glow2:glow('#ffcf7a',.7),warm2:glow('#ffb95e',.8),glassy:new T.MeshStandardMaterial({color:'#dff2ee',transparent:true,opacity:.16,roughness:.05,depthWrite:false,side:both}),
    paint:mat({vertexColors:true,roughness:.62,envMapIntensity:.6,side:both})}
   extra.marble.onBeforeCompile=kit.M.marble.onBeforeCompile;extra.marble.customProgramCacheKey=kit.M.marble.customProgramCacheKey;extra.marble.side=both
   tints=Object.values(extra).map(m=>[m,m.envMapIntensity])
  }
  api.extra=extra
 }
 api.build=(T,renderer,parent,name)=>{
  const {PI}=Math,kit=haram3d.kit(T,renderer),{read,mat}=kit;api.prepare(T,renderer)
  const tex=n=>{const t=new T.Texture(img[n]);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t}
  const view3=()=>{const t=new T.Texture(img.view);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t}
  const root=new T.Group();parent.add(root)
  const {meta,geo}=read(bin,root)
  const at=(x,y,z,r=0,s=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(s,s,s))
  const add=(g,m,places)=>{const a=new T.InstancedMesh(g,m,places.length);places.forEach((p,i)=>a.setMatrixAt(i,p));a.frustumCulled=false;if(m.transparent)a.renderOrder=3;root.add(a)}
  const put=(key,places)=>{
   for(const [m,d] of Object.entries(meta[key]))if(!flat[m])add(geo(d),extra[m]??kit.M[m],places)
   const g=merge(T,geo,meta[key]);if(g)add(g,extra.paint,places)
  }
  const ground=(w,d,z,size=4.8)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/size,u.getY(i)*d/size);g.setAttribute('ao',new T.Float32BufferAttribute([1,1,1,1],1));const a=new T.Mesh(g,mat({map:kit.tex('floor',1),color:'#efebe4',roughness:.4,envMapIntensity:.7}));a.position.set(0,.012,z);a.renderOrder=-4;root.add(a)}
  if(name==='gallery'){
   put('masa',Array.from({length:14},(_,i)=>at(0,0,35-i*5)));ground(24,84,0)
   put('safa',[at(0,0,35,PI)]);put('marwa',[at(0,0,-35)])
  }else{
   put('gate',[at(0,0,0)]);put('hall',[0,1,2,3].map(i=>at(0,0,-14.3-i*6)));ground(120,120,14)
   const main=new T.Group();root.add(main);read(kit.bin,main).put('minaret',[at(-15.5,7.6,-11.6),at(15.5,7.6,-11.6)])
   const view=new T.Mesh(new T.PlaneGeometry(24,12.6),new T.MeshBasicMaterial({map:view3(),fog:false,toneMapped:false}));view.position.set(0,6.2,-40.5);root.add(view)
   if(name==='market'){
    const row=[['shopA','shopB','shopC','shopB','shopA','shopC'],['shopB','shopC','shopA','shopA','shopC','shopB']],by={}
    row.forEach((r,k)=>r.forEach((h,j)=>(by[h]??=[]).push(at(k?17:-17,0,16+j*7.9,k?-PI/2:PI/2))))
    for(const h in by)put(h,by[h])
    put('post',[-1,1].flatMap(d=>[14,23,32,41,50].map(z=>at(d*8.4,0,z))))
   }
  }
  const outside=name!=='gallery'
  root.traverse(a=>{if(a.isMesh&&!a.material.transparent&&!a.material.isMeshBasicMaterial){a.castShadow=outside&&a.renderOrder!==-4;a.receiveShadow=outside}})
  return root
 }
 api.daylight=day=>{for(const [m,v] of tints||[])m.envMapIntensity=v*(day?1:.3)}
 return api
})()
