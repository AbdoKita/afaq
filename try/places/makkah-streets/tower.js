'use strict'
// Up the clock tower: the open terrace under the dial, and what is seen from it. Fetched after the place has opened and built in small pieces.
// Shapes and heights: OpenStreetMap. The present look of the courtyard and the terrace: photographs taken from the terrace, looked at only (مرجع/شوارع-مكة/المصادر.md).
// Mapped buildings keep their place and size; the rest of the town is filler along its real streets. Nothing is written on the Kaaba's cover.
// Tiny figures without any features walk round the Kaaba in this one view: decided by the owner, 25 December 2026. Nobody is drawn anywhere else.
globalThis.makkahTop=(()=>{
 const {PI,sin,cos,abs,min,max,hypot,round,atan2,floor}=Math,TAU=2*PI,X=-68.4,FLOOR=416.6,EDGE=454.6,BACK=459.9,HALF=24.6,EYE=1.65
 let btn,busy=false,high=false,home=null
 const rest=()=>new Promise(r=>setTimeout(r,16))
 // the last picture stays for a moment and melts into the new one
 let veil;function melt(){if(!veil){veil=document.createElement('canvas');veil.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0';document.querySelector('#c').after(veil)}
  const v=R.domElement;veil.width=v.width;veil.height=v.height;R.render(S,cam);veil.getContext('2d').drawImage(v,0,0);veil.style.transition='none';veil.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{veil.style.transition='opacity 1.1s ease-in-out';veil.style.opacity=0}))}
 // the solid parts belong to the place from the start: the walls of a place are collected once
 function floorOf(T,S3,land){const s=(...a)=>S3.solid(T,land,...a);s(X,(EDGE+BACK)/2,HALF*2,.6,BACK-EDGE,0,FLOOR-.6);s(X,EDGE+.04,HALF*2,3,.08,0,FLOOR);s(X,BACK+.2,HALF*2,6,.4,0,FLOOR);for(const q of [-1,1])s(X+q*HALF,(EDGE+BACK)/2,.4,3,BACK-EDGE,0,FLOOR)}

 /* The view itself was sculpted and baked in Blender (مرجع/شوارع-مكة/نحت/top): light meshes with one day picture and one picture of their own lamps after dark. */
 const HOME='places/makkah-streets/top/',PARTS={court:['court','kaaba'],roof:['roof'],masa:['masa','north'],city:['near','far','town'],terrace:['terrace']}
 // a plain reader for the files Blender writes: meshes, their places and their materials' names, nothing else
 function meshes(T,buf){const D=new DataView(buf),n=D.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),at0=28+n,out=[],KIND={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},SIZE={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}
  const read=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],A=KIND[a.componentType],k=SIZE[a.type],b=A.BYTES_PER_ELEMENT,off=at0+(v.byteOffset||0)+(a.byteOffset||0),step=v.byteStride||k*b;let r;if(step===k*b)r=new A(buf.slice(off,off+a.count*k*b));else{r=new A(a.count*k);const s=new Uint8Array(buf),d=new Uint8Array(r.buffer);for(let j=0;j<a.count;j++)d.set(s.subarray(off+j*step,off+j*step+k*b),j*k*b)}return new T.BufferAttribute(r,k,!!a.normalized)}
  const walk=(i,M)=>{const q=J.nodes[i],m=new T.Matrix4();if(q.matrix)m.fromArray(q.matrix);else m.compose(new T.Vector3(...q.translation||[0,0,0]),new T.Quaternion(...q.rotation||[0,0,0,1]),new T.Vector3(...q.scale||[1,1,1]));m.premultiply(M);if(q.mesh!=null)for(const p of J.meshes[q.mesh].primitives){const g=new T.BufferGeometry(),a=p.attributes;for(const [s,t] of [['POSITION','position'],['NORMAL','normal'],['TEXCOORD_0','uv'],['COLOR_0','color']])if(a[s]!=null)g.setAttribute(t,read(a[s]));if(p.indices!=null)g.setIndex(read(p.indices));if(!a.NORMAL)g.computeVertexNormals();out.push({g,m,mat:J.materials[p.material].name.split('.')[0]})}for(const c of q.children||[])walk(c,m)}
  for(const i of J.scenes[J.scene||0].nodes)walk(i,new T.Matrix4());return out}
 async function sculpted(T,kit,k,small){const G=new T.Group(),load=(n,as)=>fetch(HOME+n).then(r=>{if(!r.ok)throw Error(n+' '+r.status);return r[as]()}),file=(n,as)=>load(n,as).catch(()=>new Promise(r=>setTimeout(r,900)).then(()=>load(n,as)))
  const names=Object.values(PARTS).flat(),[bufs,pics]=await Promise.all([Promise.all(Object.keys(PARTS).map(n=>file(n+'.gz','blob').then(b=>new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))),Promise.all(names.flatMap(n=>['day','night'].map(async t=>{return createImageBitmap(await file(`${small&&(t==='night'||n!=='court')?'s/':''}${n}-${t}.webp`,'blob'))})))])
  const mats={};for(let i=0;i<names.length;i++){const n=names[i],city=/near|far|town/.test(n),t=[0,1].map(j=>{const t=new T.Texture(pics[i*2+j]);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.wrapS=t.wrapT=n==='town'?T.RepeatWrapping:T.ClampToEdgeWrapping;t.anisotropy=small?4:8;t.needsUpdate=true;return t});for(const q of t){R.initTexture(q);await rest()}
   const m=kit.mat({map:t[0],emissiveMap:t[1],emissive:'#ffffff',roughness:n==='kaaba'?.8:city?.95:.6,envMapIntensity:city?.4:.6});const h=streets3d.night,old=m.onBeforeCompile;m.onBeforeCompile=q=>{old?.call(m,q);q.uniforms.uLamps=h;q.fragmentShader='uniform float uLamps;\n'+q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=uLamps;')};m.customProgramCacheKey=()=>'top-lamps';m.userData.top=city?[1,.13,.17]:n==='terrace'?[.86,.3]:n==='kaaba'?[1,.8]:n==='north'?[.86,.3]:n==='masa'?[.86,.22]:[.86,.34];mats[n]=k.fix(m,n==='terrace'?0:.05,0)}mats['Roof atlas']=mats.roof
  for(let i=0;i<bufs.length;i++){const part=Object.keys(PARTS)[i];for(const {g,m,mat} of meshes(T,bufs[i])){if(!mats[mat])continue;const q=mats[mat];if(g.attributes.color&&!q.vertexColors){q.vertexColors=true;q.needsUpdate=true}/* full numbers instead of the packed ones: a scaled mesh lights its small normals wrongly */for(const n of ['position','normal']){const p=g.attributes[n],r=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){r[i*3]=p.getX(i);r[i*3+1]=p.getY(i);r[i*3+2]=p.getZ(i)}g.setAttribute(n,new T.BufferAttribute(r,3))}g.setAttribute('ao',new T.BufferAttribute(new Uint8Array(g.attributes.position.count).fill(255),1,true));g.applyMatrix4(m);const a=new T.Mesh(g,q);if(part==='city'){if(mat!=='town')a.renderOrder=-120}else if(part==='terrace')a.userData.near=true;else a.castShadow=a.userData.haram=true;a.receiveShadow=part!=='city'||mat==='near';G.add(a)}await rest()}
  return G}

 async function build(root){const A=root.userData.above,{T,kit,k,land}=A,S3=streets3d,{prep,edges,grow}=k,small=min(innerWidth,innerHeight)<600
  const G=new T.Group(),W=[1,1,1];G.position.copy(land.position);G.visible=false
  const [view]=await Promise.all([sculpted(T,kit,k,small),script('places/makkah-streets/tawaf.js')]);G.add(view)
  const crowd={value:0},people=makkahTawaf(T,{small,night:S3.night,crowd});people.renderOrder=3;G.add(people);G.userData.crowd={people,now:crowd};await rest()

  /* the net of thin wire that follows the ribs of the terrace */
  {const x0=X-HALF,y=FLOOR,C=t=>[EDGE-.35+(BACK-EDGE+.35)*(1-cos(t*PI/2)),y+.3+5.2*sin(t*PI/2)]
   const p=[],line=(u,v)=>p.push(...u,...v),n=9,w=.62,cols=round(HALF*2/w);for(let i=0;i<cols;i++)for(let j=0;j<n;j++){const f=(a,t)=>{const q=C(.13+t/n*.87);return [x0+a*w,q[1],q[0]]};line(f(i+.5*(j%2),j),f(i+.5*(j%2)+.5,j+1));line(f(i+.5*(j%2)+.5,j),f(i+.5*(j%2),j+1))}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const net=new T.LineSegments(g,new T.LineBasicMaterial({color:'#4b4a48',transparent:true,opacity:.4,fog:false}));net.renderOrder=5;G.add(net);G.userData.net=net}
  // the masts on the roof round the courtyard
  {const top=[],O8=prep([[-8,-81],[-71,-40],[-79,4],[-39,68],[5,77],[69,36],[77,-8],[37,-72]]);for(const e of edges(grow(O8,28))){const n=max(2,round(e.l/24));for(let i=0;i<n;i++)top.push([e.a[0]+(e.c[0]-e.a[0])*i/n,31,e.a[1]+(e.c[1]-e.a[1])*i/n])}G.userData.lights=[S3.halos(T,G,top,{size:15,color:'#f2fbff'})]}
  G.traverse(a=>{a.userData.air=true;const q=a.material;if(q&&q.envMapIntensity!=null&&!shine.has(q)){shine.set(q,q.envMapIntensity);q.envMapIntensity*=L.e}});return G}

 // everything is prepared before anyone goes up: materials one by one, then a last look
 const get=root=>root.userData.top??=(async()=>{const G=await build(root);root.add(G);G.updateMatrixWorld(true);for(const a of [...G.children]){await Promise.race([R.compileAsync(a,cam,S),new Promise(r=>setTimeout(r,400))]);await rest()}return root.userData.topReady=G})().catch(e=>{console.warn('tower',e);root.userData.top=null;return null})
 const place=()=>C[cur]?.id==='makkah-streets'&&C[cur].solid?C[cur]:null
 async function go(){const c=place();if(!c||busy||mode!=='free')return;if(high){const h=home||{x:-10,z:0,yaw:1.6};melt();leave(c);Go.enter(c,new THREE.Vector3(h.x,1.65,h.z),h.yaw,0);R.shadowMap.needsUpdate=true;return}
  busy=true;if(!c.root.userData.topReady)say('لحظات ونطلع البرج',6000);const G=await get(c.root);busy=false;if(!G){say('تعذّر الطلوع. حاول مرة أخرى');return}if(place()!==c||mode!=='free'||Go.tour)return
  melt();home={x:Go.pos.x,z:Go.pos.z,yaw:Go.yaw};if(Go.fly){const s=c.safeAt;if(s)home={x:s.x,z:s.z,yaw:c.safeYaw||0}}
  const w=c.d.walk;w.reach=[...(w.reach||[]).filter(q=>!q.tower),Object.assign([X+340-HALF,EDGE-95,X+340+HALF,BACK-95],{tower:true})];Go.enter(c,new THREE.Vector3(X+340,FLOOR+EYE,EDGE-95+.45),2.993,-.62);say('شرفة برج الساعة: الحرم من فوق',4200);show(c,true);Go.toggle=()=>{}}
 const toggle=Go.toggle
 // From above only what the lamps reach is bright at night, and the paving loses the blue of the sky
 let seen=[];const dim=n=>{for(const [m,c,g,d] of seen){const v=d[0]+(d[1]-d[0])*n;m.color.copy(c).multiplyScalar(v);if(d[2]){m.color.g*=1-d[2]*.4;m.color.b*=1-d[2]}if(g&&m.userData.glow)m.userData.glow.value=g/v}}
 const look=on=>{for(const [m,c,g] of seen){m.color.copy(c);if(g&&m.userData.glow)m.userData.glow.value=g}seen=[];if(!on)return;const all=new Set;S.traverseVisible(a=>{if(a.isMesh)for(const m of [a.material].flat())if(m.isMeshStandardMaterial)all.add(m)});for(const m of all)seen.push([m,m.color.clone(),m.userData.glow?.value,m.userData.top||(m.userData.glow?[.92,.62]:[.86,.55,.3])])}
 function show(c,on){const U=c.root.userData,G=U.topReady;high=on;document.body.classList.toggle('tower',on);if(!G)return;G.visible=on;for(const a of U.above.hide)a.visible=!on;R.shadowMap.needsUpdate=true;look(on)}
 function leave(c){const w=c.d.walk;w.reach=w.reach?.filter(q=>!q.tower);if(!w.reach?.length)delete w.reach;show(c,false);Go.toggle=toggle}
 function button(){if(btn)return;const s=document.createElement('style');s.textContent='#topb{position:absolute;right:max(18px,env(safe-area-inset-right));top:68px;height:44px;padding:0 18px;border-radius:22px;background:var(--teal);color:var(--ivory);font-weight:600;font-size:15px;box-shadow:var(--edge)}#topb[hidden],body.film #topb{display:none}@media(max-height:480px){#topb{top:64px;height:40px}}body.tower #wing{visibility:hidden}';document.head.append(s)
  btn=document.createElement('button');btn.id='topb';btn.type='button';btn.hidden=true;btn.onclick=go;(document.querySelector('#umb')?.parentNode||document.body).append(btn)
  // somebody who leaves the place from up there takes nothing along
  setInterval(()=>{if(mode!=='free'||!place()){if(!btn.hidden){btn.hidden=true;shown=''}if(high){const c=C.find(c=>c?.id==='makkah-streets');c?leave(c):(high=false,Go.toggle=toggle,document.body.classList.remove('tower'))}}},400)}
 // called on every frame of the street
 let first=0,shown='';function step(root){button();const c=place(),on=!!c&&mode==='free'&&!Go.tour,t=on?(high?'انزل للساحة':'اطلع برج الساعة'):'';if(t!==shown){shown=t;btn.hidden=!t;if(t)btn.textContent=t}
  if(!c)return;if(high&&Go.pos.y<FLOOR-20)leave(c);if(!high)return on?(first||=performance.now()):0
  if(Go.fly){Go.fly=false;Go.land=null}
  S.fog.density*=.5;const G=root.userData.topReady,n=L.n;if(G){if(high)dim(n);for(const h of G.userData.lights)h.set(n*.95);const w=G.userData.crowd,t=performance.now()/1000,want=w.people.userData.level(+document.querySelector('#time').value);w.now.value+=(want-w.now.value)*min(1,(t-(w.t||t))*1.1);w.t=t;w.people.userData.step(t);const d=Go.pos.z-(EDGE-95);G.userData.net.material.opacity=.1+.35*min(1,max(0,(d-.6)/1.4))}}
 return {floorOf,step,get,go,isHigh:()=>high,ready:()=>!!place()?.root.userData.topReady}
})()
