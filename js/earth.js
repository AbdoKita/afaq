'use strict'
// The opening view: the Earth as it is lit at this very minute, a thread of gold from the visitor's country, and the way down through the clouds.
// Pictures: NASA Blue Marble and Black Marble (tools/map/earth.py). Radius 100, z towards longitude 0, x towards 90 east, y north.
globalThis.Earth3=(()=>{
 const base='places/saudi/',Rr=100,V=T.Vector3,rad=PI/180,S=new T.Scene(),E=new T.PerspectiveCamera(38,1,1,2000),sun=new V(),api={S,E}
 const at=(la,lo,r=Rr)=>new V(cos(la*rad)*sin(lo*rad),sin(la*rad),cos(la*rad)*cos(lo*rad)).multiplyScalar(r)
 // where the sun stands overhead now (good to about a degree)
 const utc=new URLSearchParams(location.search).get('utc');api.sun=()=>{const n=new Date(),h=utc!=null?+utc:n.getUTCHours()+n.getUTCMinutes()/60,d=(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate())-Date.UTC(n.getUTCFullYear(),0,0))/864e5,b=2*PI*(d-81)/364,eq=(9.87*sin(2*b)-7.53*cos(b)-1.5*sin(b))/60;sun.copy(at(-23.44*cos(2*PI/365.24*(d+10)),((180-15*(h+eq)+540)%360)-180,1));return sun}
 api.night=(la,lo)=>cl(.5-at(la,lo,1).dot(sun)*5)
 let U,air,cl0,thread,head,puffs=[],OS=new T.Scene(),OC=new T.OrthographicCamera(-1,1,1,-1,0,10),fog
 const tex=async(f,srgb)=>{const p=await picture(base+f),t=new T.Texture(p);t.flipY=p instanceof HTMLImageElement;if(srgb)t.colorSpace=T.NoColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t}
 api.load=async step=>{const [day,night,cloud]=await Promise.all([tex('day.webp'),tex('night.webp'),tex('cloud.webp')]);step?.(70);api.sun()
  U={day:{value:day},night:{value:night},cloud:{value:cloud},sun:{value:sun},t:{value:0},fade:{value:1}}
  const vs='varying vec2 u;varying vec3 n,w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}'
  const g=new T.SphereGeometry(Rr,128,80).rotateY(-PI/2),globe=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:`uniform sampler2D day,night,cloud;uniform vec3 sun;uniform float t,fade;varying vec2 u;varying vec3 n,w;
   void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w);float d=dot(N,sun),l=smoothstep(-.12,.30,d);vec3 a=texture2D(day,u).rgb;float c=texture2D(cloud,u+vec2(t,0.)).r,cs=texture2D(cloud,u+vec2(t-.0022,.0022)).r;
    float sea=clamp((a.b-max(a.r,a.g))*7.,0.,1.);float sp=pow(max(dot(reflect(-sun,N),v),0.),38.)*sea*.55;
    vec3 warm=mix(vec3(1.18,.70,.42),vec3(1.10,1.06,1.0),smoothstep(-.02,.42,d));
    vec3 lit=a*warm*(1.18*l)*(1.-.34*cs*l)+vec3(1.,.86,.62)*sp*l;
    vec3 dark=a*vec3(.17,.25,.34)+vec3(.010,.028,.036);float k=texture2D(night,u).r;dark+=vec3(1.,.72,.36)*pow(k,1.05)*2.1*(1.-.6*c);
    vec3 o=mix(dark,lit,l);o=mix(o,mix(vec3(.10,.15,.19),warm*1.02,l),c*mix(.36,.70,l)*fade);
    float r=pow(1.-max(dot(N,v),0.),3.2);o+=mix(vec3(.10,.26,.32),vec3(.50,.78,.86),l)*r*.95;gl_FragColor=vec4(o,1.);}`}));S.add(globe)
  air=new T.Mesh(new T.SphereGeometry(Rr*1.13,96,64),new T.ShaderMaterial({uniforms:U,side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:vs,fragmentShader:`uniform vec3 sun;varying vec3 n,w;void main(){vec3 v=normalize(w-cameraPosition);float b=length(cross(cameraPosition,v)),h=clamp((b-99.4)/12.,0.,1.);vec3 p=normalize(cameraPosition+v*(-dot(cameraPosition,v)));float d=dot(p,sun),l=smoothstep(-.35,.35,d);
    float g=exp(-h*6.2)*(1.-h)*step(99.,b);vec3 c=mix(vec3(.10,.28,.34),vec3(.46,.80,.90),l);c=mix(c,vec3(1.,.62,.30),exp(-d*d*16.)*.75);float s=pow(max(dot(v,sun),0.),90.);gl_FragColor=vec4(c*g*(.35+l*1.15)+vec3(1.,.8,.5)*s*exp(-h*2.2)*.9,1.);}`}));S.add(air)
  {const r=[],a=[];let q=7;const rnd=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<700;i++){const y=rnd()*2-1,f=rnd()*2*PI,s=Math.sqrt(1-y*y);r.push(900*s*cos(f),900*y,900*s*sin(f));const b=.25+.75*rnd()**4;a.push(b,b*.95,b*.82)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(r,3));g.setAttribute('color',new T.Float32BufferAttribute(a,3));S.add(new T.Points(g,new T.PointsMaterial({size:1.6*min(2,devicePixelRatio),sizeAttenuation:false,vertexColors:true,toneMapped:false,transparent:true,opacity:.8,depthWrite:false})))}
  const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,1,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.25,'#ffe3a4');q.addColorStop(1,'#ffc86000');x.fillStyle=q;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()
  head=new T.Sprite(new T.SpriteMaterial({map:dot,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));head.visible=false;S.add(head)
  // clouds that pass the eye on the way down
  {const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let q=5;const rnd=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<46;i++){const a=rnd()*2*PI,r=rnd()**.7*62,X=128+cos(a)*r*1.35,Y=128+sin(a)*r*.75,z=22+rnd()*34,g=x.createRadialGradient(X,Y,0,X,Y,z);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}const m=new T.CanvasTexture(c)
   for(let i=0;i<22;i++){const s=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:m,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));s.userData={a:rnd()*2*PI,r:.25+rnd()*.75,o:i/22,z:rnd()*PI};s.renderOrder=1;puffs.push(s);OS.add(s)}fog=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));OS.add(fog)}
  await R.compileAsync(S,E);for(const t of [day,night,cloud])R.initTexture(t);step?.(94)}
 // the thread of gold
 api.thread=(a,b)=>{api.cut();const A=at(...a,1),B=at(...b,1),w=A.angleTo(B),up=Rr*(.012+.17*sin(min(w,PI*.8)/2)),P=[];for(let i=0;i<=64;i++){const t=i/64,p=A.clone().multiplyScalar(sin((1-t)*w)/sin(w)).addScaledVector(B,sin(t*w)/sin(w));P.push(p.multiplyScalar(Rr*1.003+up*4*t*(1-t)))}
  const k=.22+.42*w,c=new T.CatmullRomCurve3(P),g=new T.TubeGeometry(c,160,k,6);thread=new T.Mesh(g,new T.MeshBasicMaterial({color:'#ffd98c',toneMapped:false,transparent:true}));thread.userData={c,k};g.setDrawRange(0,0);S.add(thread);return w}
 api.draw=(p,o=1)=>{if(!thread)return;const {c,k}=thread.userData;thread.geometry.setDrawRange(0,(160*p|0)*36);thread.material.opacity=o;head.visible=p>0&&o>.02;head.position.copy(c.getPointAt(cl(p,.001,1)));head.scale.setScalar(k*13);head.material.opacity=o}
 api.cut=()=>{if(thread){S.remove(thread);thread.geometry.dispose();thread.material.dispose();thread=null}if(head)head.visible=false}
 // eye: over (la,lo) at height h, looking at (tla,tlo); sx,sy move the picture on the screen (parts of its half size)
 const tg=new V(),n=new V();api.place=(e,W,H)=>{E.aspect=W/H;E.position.copy(at(e.la,e.lo,Rr+e.h));tg.copy(at(e.tla,e.tlo));E.up.set(0,1,0);E.near=max(.4,e.h*.2);E.updateProjectionMatrix();E.projectionMatrix.elements[8]=-e.sx;E.projectionMatrix.elements[9]=-e.sy;E.projectionMatrixInverse.copy(E.projectionMatrix).invert();E.lookAt(tg);E.updateMatrixWorld()}
 api.where=(la,lo,W,H)=>{n.copy(at(la,lo));const seen=n.clone().normalize().dot(E.position)-Rr;n.project(E);return [(n.x+1)/2*W,(1-n.y)/2*H,seen>2]}
 api.render=(t,low=0)=>{U.t.value=SET.calm?0:t*4e-7;U.fade.value=1-low;R.setClearColor('#071615',1);R.clear();R.render(S,E)}
 // k 0..1: the clouds come, cover all at .5, and part
 api.veil=(k,dark,W,H)=>{if(k<=0||k>=1)return;const c=new T.Color('#f4efe4').lerp(new T.Color('#4f646d'),dark),hi=c.clone().lerp(new T.Color('#fffaf0'),mix(.8,.26,dark)),lo=c.clone().multiplyScalar(.86),b=sin(k*PI);fog.material.color.copy(c);fog.material.opacity=cl((b-.62)/.3);for(const s of puffs){const u=s.userData,p=cl((k*1.7-u.o*.7)),z=.5+p*p*4.6,r=u.r*(.35+p*1.9);s.position.set(cos(u.a)*r,sin(u.a)*r,-1);s.scale.set(z*max(1,H/W)*1.25,z*max(1,W/H)*.95,1);s.rotation.z=u.z*.25;s.material.color.copy(u.z>1.6?hi:lo);s.material.opacity=cl(sin(p*PI)*1.3)*.8}R.autoClear=false;R.render(OS,OC)}
 return api})()
