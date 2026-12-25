'use strict'
// King Fahd gate and the minarets beside it, sculpted in Blender (مرجع/شوارع-مكة/نحت) with the light of the sky baked by Cycles. The sun stays live, so every hour is right.
// Shapes were read by eye from the photographs listed in مرجع/شوارع-مكة/المصادر.md. Stone, lace and bands are our own patterns.
globalThis.makkahSculpt=(()=>{
 const base='places/makkah-streets/sculpt/',img={},pool={},jobs={},api={},NAMES=['stone','stone-h','lace','lace-h','leaves','leaves-h','gate-l','minaret-l','hwall-l'];let bin,job
 // asked for before every building of the place: only what is not there is fetched
 api.load=()=>Promise.all([job??=fetch(base+'makkah.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>bin=b).catch(e=>{job=null;throw e}),...NAMES.filter(n=>!img[n]).map(n=>jobs[n]??=picture(base+n+'.webp').then(i=>{img[n]=i}).finally(()=>{delete jobs[n]}))])
 api.kit=(T,kit,k)=>{
  const night=streets3d.night,envMap=kit.mat({}).envMap,TILE={stone:1/6,lace:1,leaves:1},cache={}
  // one picture is one texture, whatever number of materials share it. Its copy in memory is let go once the graphics chip has it (freeAfterUpload in js/main.js, which also opens the place again if the chip loses it);
  // a texture that is thrown away takes its name along, so that load() brings the picture again
  const tex=(n,srgb,rep)=>{if(pool[n])return pool[n];const p=img[n],t=pool[n]=new T.Texture(p);if(p.close)freeAfterUpload(t,p);t.addEventListener('dispose',()=>{if(pool[n]===t){delete pool[n];delete img[n]}});if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;if(rep)t.repeat.set(rep,rep);t.anisotropy=8;t.needsUpdate=true;return t}
  const maps={};for(const n of ['stone','lace','leaves']){maps[n]=tex(n,1,TILE[n]);maps[n+'-h']=tex(n+'-h',0,TILE[n])}
  // bronze screens: a slanted net of bars with a small star on every crossing. One picture is .8 m
  for(const [n,col] of [['screen',1],['screen-h',0]]){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=col?'#2a1c0c':'#000';g.fillRect(0,0,256,256);g.lineWidth=13;g.strokeStyle=col?'#80602c':'#999';g.beginPath();for(let i=-4;i<9;i++){g.moveTo(i*64,0);g.lineTo(i*64+256,256);g.moveTo(i*64,0);g.lineTo(i*64-256,256)}g.stroke();for(let j=0;j<3;j++)for(let i=0;i<3;i++){g.fillStyle=col?'#d9b25e':'#fff';g.beginPath();for(let k=0;k<16;k++){const r=k%2?11:23,a=k*Math.PI/8;g.lineTo(i*128+r*Math.cos(a),j*128+r*Math.sin(a))}g.fill()}img[n]=c;maps[n]=tex(n,col,1/.8)}
  const look={white:{color:'#d8d2c5',roughness:.62,envMapIntensity:.5},paint:{roughness:.45,envMapIntensity:.7},lace:{color:'#efece6',map:maps.lace,bumpMap:maps['lace-h'],bumpScale:1.3,roughness:.7,envMapIntensity:.4},leaves:{color:'#efece6',map:maps.leaves,bumpMap:maps['leaves-h'],bumpScale:1.5,roughness:.7,envMapIntensity:.4},screen:{map:maps.screen,bumpMap:maps['screen-h'],bumpScale:1.2,roughness:.38,metalness:.25,envMapIntensity:.8},stone:{map:maps.stone,bumpMap:maps['stone-h'],bumpScale:.9,roughness:.42,envMapIntensity:.6}}
  const n0=new DataView(bin).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,n0))),o=4+n0,geos={}
  // light: how much of the sky each point sees. uGate: the porch has lamps of its own; the shafts are flood lit after dark, the top one green
  function mat(part,kind){const key=(meta[part]?.l||part)+kind;if(cache[key])return cache[key];const src=meta[part]?.l||part,on=!!img[src+'-l'],gate=part==='gate',row=src==='hwall',o={...look[kind],envMap,vertexColors:kind==='paint'||kind==='white'}
   if(kind==='white')o.color='#ebe7dd';if(on){const a=tex(src+'-l');a.channel=1;o.aoMap=a}const m=new T.MeshStandardMaterial(o)
   m.onBeforeCompile=q=>{q.uniforms.uNight=night;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>','#include <begin_vertex>\nvObj=position;')
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNight;varying vec3 vObj;').replace('#include <aomap_fragment>',`float open=1.;
#ifdef USE_AOMAP
open=texture2D(aoMap,vAoMapUv).r;
#endif
vec3 soft=pow(vec3(max(open,.03)),vec3(.95,1.02,1.12));reflectedLight.indirectDiffuse*=soft*vec3(.56,.62,.72);reflectedLight.indirectSpecular*=open*open;reflectedLight.directDiffuse*=1.12*mix(.7,1.,open);
${gate?`float inn=smoothstep(.2,2.2,-vObj.z)*step(abs(vObj.x),7.5)*step(vObj.y,12.7);
reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.78,.5)*inn*(.10+1.1*uNight)*(.35+.65*exp(-abs(vObj.y-7.)*.22));
float hall=inn*smoothstep(-7.5,-8.3,vObj.z);reflectedLight.indirectDiffuse+=hall*diffuseColor.rgb*vec3(1.,.8,.55)*(.12+.62*exp(-abs(vObj.y-5.6)*.34))*(.45+.55*abs(normalize(vNormal).x)+.35*soft)*(1.-.5*uNight);
reflectedLight.indirectDiffuse+=uNight*(1.-inn)*diffuseColor.rgb*(.25+.75*soft)*vec3(1.,.93,.8)*(.17+.34*exp(-max(vObj.y-3.,0.)*.055));`
:row?`reflectedLight.indirectDiffuse+=uNight*diffuseColor.rgb*(.25+.75*soft)*vec3(1.,.93,.8)*(.17+.34*exp(-max(vObj.y-3.,0.)*.055));${kind==='screen'?'totalEmissiveRadiance+=vec3(1.,.62,.24)*(.012+.10*uNight)*open*(1.2-diffuseColor.g);':''}`
:`float fl=.34+.42*exp(-abs(vObj.y-35.)*.16)+.30*exp(-abs(vObj.y-46.)*.09)+.42*exp(-abs(vObj.y-71.)*.2);vec3 tn=mix(vec3(1.,.95,.86),vec3(.35,1.,.55),smoothstep(70.6,71.4,vObj.y)*(1.-smoothstep(74.2,75.2,vObj.y)));
reflectedLight.indirectDiffuse+=uNight*diffuseColor.rgb*(.3+.7*soft)*tn*fl*.92;`}`).replace('#include <fog_fragment>','#ifdef USE_FOG\nfloat fF=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*.08);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fF);\n#endif')}
   m.customProgramCacheKey=()=>'mksculpt'+gate+on+row+(row&&kind==='screen');return cache[key]=m}
  function geo(n){if(geos[n])return geos[n];const d=meta[n],b=new T.BufferGeometry(),q=new Uint16Array(bin,o+d.p,d.n*3),P=new Float32Array(d.n*3),c=new Uint8Array(bin,o+d.c,d.n*4),C=new Float32Array(d.n*3)
   for(let i=0;i<d.n;i++)for(let k=0;k<3;k++){P[i*3+k]=d.lo[k]+q[i*3+k]/65535*d.s[k];C[i*3+k]=(c[i*4+k]/255)**2}
   b.setAttribute('position',new T.BufferAttribute(P,3));b.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(bin,o+d.q,d.n*4),4),3,0,true));b.setAttribute('uv',new T.BufferAttribute(new Float32Array(bin,o+d.u,d.n*2),2));b.setAttribute('uv1',new T.BufferAttribute(new Uint16Array(bin,o+d.b,d.n*2),2,true));b.setAttribute('color',new T.BufferAttribute(C,3))
   b.setIndex(new T.BufferAttribute(new (d.w===2?Uint16Array:Uint32Array)(bin,o+d.t,d.i),1));return geos[n]=b}
  // one drawing call for each surface of a part, whatever the number of copies
  const put=(to,n,places,pick)=>{const g=geo(n),out=[];for(const [kind,a,c] of meta[n].g){const s=new T.BufferGeometry();for(const k of Object.keys(g.attributes))s.setAttribute(k,g.attributes[k]);s.setIndex(new T.BufferAttribute(g.index.array.subarray(a,a+c),1));s.computeBoundingSphere();s.computeBoundingBox()
    const x=new T.InstancedMesh(s,pick?pick(kind):mat(n,kind),places.length);places.forEach((p,i)=>x.setMatrixAt(i,p));x.computeBoundingSphere();x.userData.air=true;x.userData.part=n;x.castShadow=x.receiveShadow=true;to.add(x);out.push(x)}return out}
  /* The shine of the marble. The square is painted flat, before everything else; the pieces are then drawn upside down over it, thin when seen
     from above and clearer at a low angle, and only where a painted mask says there is polished marble. Solid things are drawn afterwards. */
  const U={uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color()},uSky:{value:new T.Color()},uNight:night,uMask:{value:null},uBox:{value:new T.Vector4()},uCam:{value:new T.Vector3()},uInv:{value:new T.Matrix4()}},shiny=[]
  const glass=(map,scale,color,vc,pre)=>new T.ShaderMaterial({side:T.BackSide,vertexColors:vc,colorWrite:!pre,...(pre?{}:{blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,depthFunc:T.LessEqualDepth}),uniforms:{...U,map:{value:map},uScale:{value:scale},tint:{value:new T.Color(color)}},defines:map?{MAPPED:1}:{},
   vertexShader:'varying vec3 vN,vC,vW;varying vec2 vU;uniform float uScale;void main(){mat4 I=modelMatrix;\n#ifdef USE_INSTANCING\nI=modelMatrix*instanceMatrix;\n#endif\nvec4 w=I*vec4(position,1.);vN=normalize(mat3(I)*normal);vU=uv*uScale;vC=vec3(1.);\n#ifdef USE_COLOR\nvC=color;\n#endif\nw.y=-w.y;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`uniform vec3 uSun,uSunC,uSky,uCam,tint;uniform vec4 uBox;uniform mat4 uInv;uniform float uNight;uniform sampler2D map,uMask;varying vec3 vN,vC,vW;varying vec2 vU;void main(){if(vW.y>0.)discard;vec3 f=uCam+(vW-uCam)*(uCam.y/(uCam.y-vW.y));vec2 m=((uInv*vec4(f,1.)).xz-uBox.xy)/uBox.zw;if(m.x<0.||m.y<0.||m.x>1.||m.y>1.)discard;float k=1.-uCam.y/distance(uCam,f),a=texture2D(uMask,m).r*(.035+.27*pow(k,3.5))*(.06+.94*exp(vW.y*.085))*(1.-.45*uNight);if(a<.004)discard;
vec3 c=tint*vC;
#ifdef MAPPED
c*=texture2D(map,vU).rgb;
#endif
c=mix(c,vec3(.42,.4,.37)*mix(1.,vC.r,.3),.6);
vec3 n=normalize(vN);gl_FragColor=vec4(c*(uSunC*max(0.,dot(n,uSun))*.075+uSky*(.13+.06*n.y)+uNight*vec3(.42,.39,.33)),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})
  const store={},glassy=(key,...a)=>store[key]??=[glass(...a,true),glass(...a,false)]
  let first=true;const under=(x,pair)=>{if(first){first=false;x.userData.first=1;x.onBeforeRender=q=>{q.state.buffers.depth.setMask(true);q.clearDepth()}}pair.forEach((m,i)=>{const y=i?x.clone():x;y.material=m;y.renderOrder=-20+i-(!i&&x.userData.first?1:0);y.castShadow=y.receiveShadow=false;y.frustumCulled=false;y.userData={air:true,mirror:true};if(i)x.parent.add(y);shiny.push(y)})}
  // the ground gets its depth back after the reflections
  const seal=ground=>{const y=new T.Mesh(ground.geometry,new T.MeshBasicMaterial({colorWrite:false}));y.position.copy(ground.position);y.renderOrder=-18;y.userData={air:true,mirror:true};ground.parent.add(y);shiny.push(y)}
  const mirror=(to,n,places)=>{for(const x of put(to,n,places,()=>null))under(x,glassy(x.geometry.index.count+n,null,1,'#fff',false))}
  const kinds={white:[null,1,'#ebe7dd',true],paint:[null,1,'#fff',true],lace:[maps.lace,1,'#efece6',false],leaves:[maps.leaves,1,'#efece6',false],stone:[maps.stone,1/6,'#fff',false],screen:[maps.screen,1/.8,'#fff',false]}
  const mirrorPart=(to,n,places)=>{meta[n].g.forEach(([kind])=>glassy(kind,...kinds[kind]));for(const [i,x] of put(to,n,places,kind=>store[kind][0]).entries())under(x,store[meta[n].g[i][0]])}
  // any mesh already standing in the scene, mirrored with the picture it wears
  const mirrorMesh=x=>{const c=x.clone(),m=x.material;x.parent.add(c);under(c,glassy(m.uuid,m.map||null,1,m.color?.getStyle?.()||'#fff',!!x.geometry.attributes.color))}
  // polished: outlines (metres of the root) that shine
  const mask=(root,rings,holes=[])=>{const xs=rings.flat().map(p=>p[0]),zs=rings.flat().map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,h=Math.max(...zs)-z0,c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),draw=(R,s)=>{g.fillStyle=s;g.beginPath();for(const p of R)g.lineTo((p[0]-x0)/w*512,(p[1]-z0)/h*512);g.fill()};g.fillStyle='#000';g.fillRect(0,0,512,512);for(const r of rings)draw(r,'#fff');for(const r of holes)draw(r,'#000');const t=new T.CanvasTexture(c);t.flipY=false;U.uMask.value=t;U.uBox.value.set(x0,z0,w,h);api.root=root}
  // soft dark at the foot of a wall, painted on the ground. path: points with the outside on its left
  const foot=(to,L,w=2.2,a=.5)=>{const P=[],A=[],I=[],n=L.length;L.forEach((p,i)=>{const e=L[Math.max(i-1,0)],f=L[Math.min(i+1,n-1)],N=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,-(b[0]-a[0])/l]},u=i?N(e,p):N(p,f),v=i<n-1?N(p,f):u,x=u[0]+v[0],z=u[1]+v[1],q=Math.max(.35,(x*x+z*z)/2);[[0,1],[.12,.62],[.35,.26],[1,0]].forEach(([d,o])=>{P.push(p[0]-x/q*w*d,.004,p[1]-z/q*w*d);A.push(0,0,0,o*a)})
    if(i)for(let k=0;k<3;k++){const a=(i-1)*4+k,b=i*4+k;I.push(a,b,a+1,b,b+1,a+1)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(A,4));g.setIndex(I)
   const m=store.foot??=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,fog:false}),x=new T.Mesh(g,m);m.transparent=false;x.renderOrder=-17;x.userData={air:true,flat:true};to.add(x);return x}
  const v=new T.Vector3(),tick=(cam,L,sun,on)=>{for(const x of shiny)x.visible=on;if(!on)return;U.uCam.value.setFromMatrixPosition(cam.matrixWorld);U.uInv.value.copy(api.root.matrixWorld).invert();U.uSun.value.copy(sun.position).sub(sun.target.position).normalize();U.uSunC.value.copy(L.sun).multiplyScalar(L.i);U.uSky.value.copy(L.up).multiplyScalar(L.h*.5)}
  const bulb=new T.MeshStandardMaterial({color:'#fff3da',emissive:'#ffd9a0',emissiveIntensity:.75,roughness:.3,envMap}),lantern=(to,L)=>put(to,'lantern',L,n=>n==='leaves'?bulb:mat('lantern',n))
  /* The outer wall of the Haram. Every straight side gets its row of doors and windows, and plain wall between them.
     sides: {a,c,n,l} with a and c its two ends (c is on the left for someone outside), turn: how the wall bends at both ends */
  const SIZE={wdoor:11.6,wtriple:10,wwin:7,wdouble:13.4}
  const row=(to,sides,far='')=>{const R={},V={},spots=[];for(const e of sides){const u=[(e.a[0]-e.c[0])/e.l,(e.a[1]-e.c[1])/e.l],r=Math.atan2(e.n[0],e.n[1]),L=e.row,free=e.l-L.reduce((s,n)=>s+SIZE[n],0),gap=free/(L.length+1);let x=0
    const run=(x0,w,l,r2)=>(R[1]??=[]).push([e,u,x0,w,l,r2]);const [i0,i1]=e.into;run(-i0,(L.length?gap:e.l+i1)+i0,e.turn[0],L.length?0:e.turn[1]);x=L.length?gap:e.l;L.forEach((n,i)=>{const p=x+SIZE[n]/2,m=new T.Matrix4().makeRotationY(r).setPosition(e.c[0]+u[0]*p,0,e.c[1]+u[1]*p);(V[n]??=[]).push(m);if(n==='wdoor'||n==='wdouble')spots.push(m);x+=SIZE[n];run(x,gap+(i===L.length-1?i1:0),0,i===L.length-1?e.turn[1]:0);x+=gap})}
   // one mesh for each surface: the panels at their places, and the plain wall cut to length and mitred at the corners
   const bag=()=>({P:[],Q:[],U:[],B:[],C:[],I:[],n:0}),pour=(o,g,a,c,fn)=>{const p=g.attributes.position,q=g.attributes.normal,uv=g.attributes.uv,b=g.attributes.uv1,cl=g.attributes.color,ix=g.index.array,ids=new Map();for(let i=a;i<a+c;i++)if(!ids.has(ix[i]))ids.set(ix[i],ids.size);for(const k of ids.keys()){fn(p.getX(k),p.getY(k),p.getZ(k),q.getX(k),q.getY(k),q.getZ(k),uv.getX(k),uv.getY(k));B2(o,b,cl,k)}for(let i=a;i<a+c;i++)o.I.push(o.n+ids.get(ix[i]));o.n+=ids.size}
   const B2=(o,b,cl,k)=>{o.B.push(b.getX(k),b.getY(k));o.C.push(cl.getX(k),cl.getY(k),cl.getZ(k))}
   const build=(far)=>{const K={};for(const n in V)for(const [kind,a,c] of meta[n+far].g)for(const m of V[n]){const o=K[kind]??=bag(),E=m.elements;pour(o,geo(n+far),a,c,(x,y,z,nx,ny,nz,u,v)=>{o.P.push(E[0]*x+E[8]*z+E[12],y,E[2]*x+E[10]*z+E[14]);o.Q.push(E[0]*nx+E[8]*nz,ny,E[2]*nx+E[10]*nz);o.U.push(u,v)})}
    for(const [kind,a,c] of meta.wrun.g)for(const [e,u,x0,w,l,r] of R[1]){const o=K[kind]??=bag();pour(o,geo('wrun'),a,c,(x,y,z,nx,ny,nz,U,v)=>{const t=(x+2)/4,X=x0+t*w-z*l*(1-t)+z*r*t;o.P.push(e.c[0]+u[0]*X+e.n[0]*z,y,e.c[1]+u[1]*X+e.n[1]*z);o.Q.push(u[0]*nx+e.n[0]*nz,ny,u[1]*nx+e.n[1]*nz);o.U.push(kind==='stone'?x0+t*w:U*w/4,v)})}
    const out=[];for(const kind in K){const o=K[kind],G=new T.BufferGeometry();for(const [n,A,s] of [['position',o.P,3],['normal',o.Q,3],['uv',o.U,2],['uv1',o.B,2],['color',o.C,3]])G.setAttribute(n,new T.Float32BufferAttribute(A,s));G.setIndex(o.I);out.push([kind,G])}return out}
   for(const [kind,G] of build(far)){const x=new T.Mesh(G,mat('wrun',kind));x.castShadow=x.receiveShadow=true;x.userData={air:true,part:'wrun'};to.add(x)}
   if(!far)for(const [kind,G] of build('_far')){const y=new T.Mesh(G);to.add(y);under(y,glassy(kind,...kinds[kind]))}
   return spots}
  return {row,seal,lantern,put,mirror:mirrorPart,mirrorMesh,mask,foot,tick,maps,mat}
 }
 return api
})()
