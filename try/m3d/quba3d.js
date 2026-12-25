'use strict'
// Quba Mosque from outside: sculpted in Blender (tools/quba), with rounded edges and the light of the sky baked by Cycles. The sun stays live, so every hour is right.
globalThis.quba3d=(()=>{
 const base='m3d/quba/',baked=['minaret','dome_big','dome_side','dome_small','merlon','gate','portal','body','roof'],flat=['body','roof'],img={};let bin,job
 const pic=n=>picture(base+n+'.webp').then(i=>{img[n]=i})
 const api={load:()=>job??=Promise.all([fetch(base+'quba.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>bin=b),...['granite','screen','rail','paving','frond'].map(pic),...baked.map(n=>pic(n+'-l')),...baked.filter(n=>!flat.includes(n)).map(n=>pic(n+'-n'))])}
 api.night={value:0};api.shine={value:0};api.baked={value:1};api.sun={value:null};api.sunC={value:null};api.sky={value:null}
 api.kit=(T,kit)=>{
  const tex=(n,srgb,rep)=>{const t=new T.Texture(img[n]);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;if(rep)t.repeat.set(rep,rep);t.anisotropy=8;t.needsUpdate=true;return t}
  const maps={granite:tex('granite',1,1/2.4),screen:tex('screen',1,1.7),rail:tex('rail',1,1.5),paving:tex('paving',1,1),frond:tex('frond',1,1)},envMap=kit.M.white.envMap,cache={}
  const look={plaster:{color:'#f8f7f3',roughness:.72,envMapIntensity:.55},paint:{color:'#ffffff',roughness:.5,envMapIntensity:.7},lattice:{color:'#f4f1ea',map:maps.screen,roughness:.8,envMapIntensity:.4},rail:{color:'#f8f7f3',map:maps.rail,alphaTest:.5,roughness:.8,envMapIntensity:.45},stone:{color:'#ffffff',map:maps.granite,roughness:.55,envMapIntensity:.6}}
  // light: how much of the sky each point sees, bounces included. Corners go warm rather than grey, as white walls do.
  function mat(part,kind){const key=part+kind;if(cache[key])return cache[key];const o={...look[kind],envMap,vertexColors:kind==='paint'},on=baked.includes(part)
   if(on){const a=tex(part+'-l');a.channel=1;o.aoMap=a;if(!flat.includes(part)){const n=tex(part+'-n');n.channel=1;o.normalMap=n}}
   const m=cache[key]=new T.MeshStandardMaterial(o)
   m.onBeforeCompile=q=>{q.uniforms.uNight=api.night;q.uniforms.uBaked=api.baked;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying float vHigh;').replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\nvHigh=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y;\n#else\nvHigh=(modelMatrix*vec4(transformed,1.)).y;\n#endif')
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNight,uBaked;varying float vHigh;')
     .replace('#include <aomap_fragment>',`float open=1.;\n#ifdef USE_AOMAP\nopen=mix(1.,texture2D(aoMap,vAoMapUv).r,uBaked);\n#endif\nvec3 soft=pow(vec3(max(open,.03)),vec3(.92,1.02,1.16));reflectedLight.indirectDiffuse*=soft*vec3(.52,.59,.70);reflectedLight.directDiffuse*=1.08;reflectedLight.indirectSpecular*=open*open;reflectedLight.directDiffuse*=mix(.72,1.,open);
      reflectedLight.indirectDiffuse+=uNight*diffuseColor.rgb*soft*vec3(1.,.86,.66)*(.16+.3*exp(-abs(vHigh-9.)*.09)+.16*exp(-abs(vHigh-29.)*.2)+.16*exp(-abs(vHigh-37.)*.25));`)}
   const thin=m.onBeforeCompile;m.onBeforeCompile=q=>{thin(q);q.fragmentShader=q.fragmentShader.replace('#include <fog_fragment>',T.ShaderChunk.fog_fragment.replace(/fogFactor \)/,'fogFactor*.4 )'))}
   m.customProgramCacheKey=()=>'quba'+kind+on;return m}
  const extra={bark:new T.MeshStandardMaterial({envMap,vertexColors:true,roughness:.95,envMapIntensity:.3}),leaf:new T.MeshStandardMaterial({envMap,vertexColors:true,map:maps.frond,alphaTest:.42,side:T.DoubleSide,roughness:.7,envMapIntensity:.45}),iron:new T.MeshStandardMaterial({envMap,vertexColors:true,roughness:.42,metalness:.35,envMapIntensity:.9}),bronze:new T.MeshStandardMaterial({envMap,vertexColors:true,color:'#fff',roughness:.38,metalness:.75,envMapIntensity:1.2})}
  const L=new DataView(bin).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,L))),o=4+L,geos={}
  function geo(n){if(geos[n])return geos[n];const d=meta[n],b=new T.BufferGeometry(),q=new Uint16Array(bin,o+d.p,d.n*3),P=new Float32Array(d.n*3),U=new Float32Array(bin,o+d.u,d.n*2),c=new Uint8Array(bin,o+d.c,d.n*4),K=new Float32Array(d.n*3)
   for(let i=0;i<d.n;i++)for(let k=0;k<3;k++){P[i*3+k]=d.lo[k]+q[i*3+k]/65535*d.s[k];K[i*3+k]=(c[i*4+k]/255)**2}
   b.setAttribute('position',new T.BufferAttribute(P,3));b.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(bin,o+d.q,d.n*4),4),3,0,true));b.setAttribute('uv',new T.BufferAttribute(U,2));b.setAttribute('uv1',new T.BufferAttribute(new Uint16Array(bin,o+d.b,d.n*2),2,true));b.setAttribute('color',new T.BufferAttribute(K,3))
   b.setIndex(new T.BufferAttribute(new (d.w===2?Uint16Array:Uint32Array)(bin,o+d.t,d.i),1));return geos[n]=b}
  // one drawing call for each surface of a part, whatever the number of copies
  api.put=(root,n,places,pick)=>{const g=geo(n),out=[];for(const [kind,a,c] of meta[n].g){const s=new T.BufferGeometry();for(const k of Object.keys(g.attributes))s.setAttribute(k,g.attributes[k]);s.setIndex(new T.BufferAttribute(g.index.array.subarray(a,a+c),1));s.computeBoundingSphere();s.computeBoundingBox()
    const m=pick?pick(kind):mat(n,kind),x=new T.InstancedMesh(s,m,places.length);places.forEach((p,i)=>x.setMatrixAt(i,p));x.computeBoundingSphere();x.userData.air=true;x.userData.part=n;x.castShadow=kind!=='lattice'||pick;x.receiveShadow=true;root.add(x);out.push(x)}return out}
  // the shine of the paving: the same pieces drawn upside down under it, with a very plain light of their own
  const under={},glass=kind=>under[kind]??=new T.ShaderMaterial({side:T.BackSide,vertexColors:kind==='paint',uniforms:{map:{value:kind==='stone'?maps.granite:null},uSun:api.sun,uSunC:api.sunC,uSky:api.sky,tint:{value:new T.Color(kind==='lattice'?'#5a5a58':look[kind].color)}},defines:kind==='stone'?{STONE:1}:{},
   vertexShader:'varying vec3 vN,vC;varying vec2 vU;varying float vY;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vY=w.y;vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vU=uv/2.4;vC=vec3(1.);\n#ifdef USE_COLOR\nvC=color;\n#endif\nw.y=-w.y-.06;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:'uniform vec3 uSun,uSunC,uSky,tint;uniform sampler2D map;varying vec3 vN,vC;varying vec2 vU;varying float vY;void main(){if(vY<0.)discard;vec3 c=tint*vC;\n#ifdef STONE\nc*=texture2D(map,vU).rgb;\n#endif\nvec3 n=normalize(vN);gl_FragColor=vec4(c*(uSunC*max(0.,dot(n,uSun))*.32+uSky*(.45+.2*n.y)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})
  const mirror=(root,n,places)=>{const L=api.put(root,n,places,glass);for(const x of L){x.castShadow=x.receiveShadow=false;x.frustumCulled=false}return L}
  // clear paving: at a low angle more of the reflection shows through
  const floor=o=>{const m=new T.MeshStandardMaterial({envMap,transparent:true,...o});m.onBeforeCompile=q=>{q.uniforms.uShine=api.shine;q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float uShine;').replace('#include <opaque_fragment>','#include <opaque_fragment>\n{float k=1.-saturate(dot(normalize(vViewPosition),normal));float wet=.6+.8*smoothstep(.45,.8,diffuseColor.r);gl_FragColor.a=1.-uShine*wet*(.05+.78*pow(k,5.));}')};m.customProgramCacheKey=()=>'qubafloor';return m}
  return {put:api.put,mat,extra,maps,envMap,mirror,floor}
 }
 return api
})()
