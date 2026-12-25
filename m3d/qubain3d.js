'use strict'
// The inside of Quba: sculpted in Blender (tools/quba/inside.py). Its light was worked out by Cycles once for the day and once for the lamps,
// and kept in a small grid of points; each wall, arch and dome reads the light at its own place, so a hundred copies still look different.
globalThis.qubain3d=(()=>{
 const base='m3d/quba/',names=['deco','marble','court','carpet','star','in-floor'],img={};let bin,job
 const api={load:()=>job??=Promise.all([fetch(base+'inside.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>bin=b),...names.map(n=>picture(base+n+'.webp').then(i=>{img[n]=i}))])}
 const U=api.uniforms={uDay:{value:null},uLamp:{value:null},uCloth:{value:null},uGlow:{value:1},uTop:{value:99}}
 const head=()=>{const L=new DataView(bin).getUint32(0,true);return JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,L)))}
 api.at=n=>head().places[n]
 api.build=(T,granite)=>{
  U.uDay.value=new T.Color(1,1,1);U.uLamp.value=new T.Color(1,.8,.55);U.uCloth.value=new T.Color(1,1,1)
  const tex=(n,srgb=1)=>{const t=new T.Texture(img[n]);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t}
  const L=new DataView(bin).getUint32(0,true),{parts,places,grid:G}=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,L))),o=4+L
  const light=new T.DataTexture(new Uint8Array(bin,o+G.o,G.n[0]*6*G.n[1]*G.n[2]*2),G.n[0]*6,G.n[1]*G.n[2],T.RGFormat);light.minFilter=light.magFilter=T.LinearFilter;light.unpackAlignment=1;light.needsUpdate=true
  const map={stone:granite,deco:tex('deco'),marble:tex('marble'),star:tex('star'),court:tex('court'),carpet:tex('carpet')},fl=tex('in-floor',0);fl.generateMipmaps=false;fl.minFilter=T.LinearFilter;fl.wrapS=fl.wrapT=T.ClampToEdgeWrapping
  const v3=a=>`vec3(${a.map(x=>(+x).toFixed(4)).join()})`,common={...U,uL:{value:light},uFloor:{value:fl}}
  const mats={},mat=k=>mats[k]??=new T.ShaderMaterial({uniforms:{...common,map:{value:map[k]||null}},defines:{['K_'+k.toUpperCase()]:1,...(map[k]?{MAP:1}:{})},
   vertexShader:`attribute vec4 tint;varying vec3 vP,vN;varying vec4 vC;varying vec2 vU;varying vec3 vE;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vP=p.xyz;vN=n;vC=tint;vU=uv;vec4 w=modelMatrix*p;vE=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform vec3 uDay,uLamp,uCloth;uniform float uGlow,uTop;uniform sampler2D map,uL,uFloor;varying vec3 vP,vN;varying vec4 vC;varying vec2 vU;varying vec3 vE;
const vec3 N=${v3(G.n)};const vec3 O=${v3(G.at)};const vec3 D=${v3(G.step)};
vec2 tap(vec3 g,float d,float y){return texture2D(uL,vec2((d*N.x+clamp(g.x,0.,N.x-1.)+.5)/(6.*N.x),(y*N.z+clamp(g.z,0.,N.z-1.)+.5)/(N.y*N.z))).rg;}
vec2 dir(vec3 g,float d){float y=clamp(g.y,0.,N.y-1.),a=min(floor(y),N.y-2.);vec2 q=mix(tap(g,d,a),tap(g,d,a+1.),y-a);return q*q;}
vec2 field(vec3 p,vec3 n){vec3 g=(p+n*.45-O)/D,w=n*n;return dir(g,n.x>0.?0.:1.)*w.x+dir(g,n.y>0.?2.:3.)*w.y+dir(g,n.z>0.?4.:5.)*w.z;}
void main(){if(vP.y>uTop)discard; // seen from outside, nothing of the inside may rise above the roof
 vec3 n=normalize(vN),c=vC.rgb,e=vec3(0.);float ao=vC.a;
#if defined(K_GLOW)
{float f=max(0.,dot(n,normalize(vE-vP)));gl_FragColor=vec4(mix(vec3(1.,.50,.17)*.62,vec3(1.,.84,.60)*uGlow,smoothstep(.12,.8,f)),1.);}
#elif defined(K_CLOTH)
{float s=.80+.22*clamp((12.42-vP.y)*2.,0.,1.)+.02*sin(vP.x*1.3+sin(vP.z*.7)*2.);gl_FragColor=vec4(c*uCloth*s+uLamp*.012*c,1.);}
#else
#ifdef K_STONE
c=texture2D(map,vU/2.4).rgb*vec3(1.18,1.18,1.17);
#elif defined(MAP)
c=texture2D(map,vU).rgb;
#endif
#ifdef K_DECO
{vec2 q=vU*1024.;if(q.x>768.&&q.x<960.&&q.y<192.){float b=smoothstep(.55,.9,c.b);e=c*b*uCloth*1.15;}}
#endif
#if defined(K_COURT)||defined(K_CARPET)
vec2 fu=vec2((vP.x+28.5)/57.,(28.5+vP.z)/77.);fu.y=1.-fu.y;vec2 l=vec2(texture2D(uFloor,vec2(fu.x*.5,fu.y)).r,texture2D(uFloor,vec2(fu.x*.5+.5,fu.y)).r);l*=l*${(G.top||2).toFixed(3)};
#else
vec2 l=field(vP,n)*${(G.top||2).toFixed(3)};
#endif
vec3 I=uDay*l.x+uLamp*l.y;I*=1.2*pow(max(dot(I,vec3(.3,.5,.2)),.02),-.46);
vec3 shade=pow(vec3(max(ao,.04)),vec3(.95,1.05,1.15));
gl_FragColor=vec4(c*I*shade+e,1.);
#if defined(K_COURT)||defined(K_STONE)||defined(K_MARBLE)
{vec3 v=normalize(vE-vP);float k=1.-max(0.,dot(v,n));k*=k;k*=k;vec3 r=reflect(-v,n);
#ifdef K_COURT
float up=(12.-vP.y)/max(.05,r.y);vec2 h=vP.xz+r.xz*up;float s=smoothstep(15.5,13.5,abs(h.x))*smoothstep(-22.6,-20.,h.y)*smoothstep(15.5,13.5,h.y);float st=.86+.14*sin((h.y-14.1)*.977);gl_FragColor.rgb+=(uCloth*s*st*.62+I*.10)*(.03+.42*k)*smoothstep(.05,.5,c.r+.12);
#else
gl_FragColor.rgb+=I*ao*(.012+.10*k);
#endif
}
#endif
#endif
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})
  const root=new T.Group(),s8=new T.Matrix4()
  for(const [n,d] of Object.entries(parts)){const q=new Uint16Array(bin,o+d.p,d.n*3),P=new Float32Array(d.n*3),c=new Uint8Array(bin,o+d.c,d.n*4),K=new Float32Array(d.n*4);for(let i=0;i<d.n;i++){for(let k=0;k<3;k++){P[i*3+k]=d.lo[k]+q[i*3+k]/65535*d.s[k];K[i*4+k]=(c[i*4+k]/255)**2}K[i*4+3]=c[i*4+3]/255}
   const pos=new T.BufferAttribute(P,3),nor=new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(bin,o+d.q,d.n*4),4),3,0,true),uv=new T.BufferAttribute(new Float32Array(bin,o+d.u,d.n*2),2),col=new T.BufferAttribute(K,4),ix=new (d.w===2?Uint16Array:Uint32Array)(bin,o+d.t,d.i)
   for(const [kind,a,cn] of d.g){const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('uv',uv);g.setAttribute('tint',col);g.setIndex(new T.BufferAttribute(ix.subarray(a,a+cn),1))
    // copies are kept in groups by place, so what is behind the visitor is not drawn
    const by={};for(const p of places[n]){const k=places[n].length<9?0:p[1]>15.5?1:p[1]<-21?2:p[0]>0?3:4;(by[k]??=[]).push(p)}
    for(const list of Object.values(by)){const x=new T.InstancedMesh(g,mat(kind==='paint'?'plaster':kind),list.length);list.forEach(([X,Z,r,k=1,kz=1],i)=>x.setMatrixAt(i,s8.compose(new T.Vector3(X,0,Z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(k,1,kz))));x.computeBoundingSphere();x.userData.air=true;x.userData.part=n;root.add(x)}}}
  // a soft glow around the lamps
  {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,214,150,.55)');g.addColorStop(.25,'rgba(255,196,120,.18)');g.addColorStop(1,'rgba(255,180,100,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const m=new T.PointsMaterial({map:new T.CanvasTexture(c),size:.62,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),P=[];
   for(const [X,Z] of places.chand)for(const [r,y,n] of [[2.05,5.85,32],[1.45,6.65,22],[.88,7.35,14]])for(let i=0;i<n;i++){const f=2*Math.PI*(i+.5)/n;P.push(X+r*Math.cos(f),y-.3,Z-r*Math.sin(f))}
   for(const [X,Z] of places.lamp)for(let i=0;i<12;i++){const f=2*Math.PI*(i+.5)/12;P.push(X+.72*Math.cos(f),4.58,Z-.72*Math.sin(f))}
   const p=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3)),m);p.userData.air=true;p.renderOrder=5;root.add(p)}
  // floors: carpet in the hall, marble elsewhere
  const floor=(x0,z0,x1,z1,k,size,y)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2).translate((x0+x1)/2,y,(z0+z1)/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,p.getX(i)/size,-p.getZ(i)/size);g.setAttribute('tint',new T.Float32BufferAttribute(Array(16).fill(1),4));const m=new T.Mesh(g,mat(k));m.userData.air=true;root.add(m)}
  floor(-27.95,-28,27.95,16,'court',12,.012);floor(-27.4,16,27.4,46.75,'carpet',3.6,.02);floor(-5.3,46.75,5.3,48.2,'carpet',3.6,.02)
  return root}
 return api
})()
