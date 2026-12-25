'use strict'
// Safareya: the house, the choice, the change of scale, the arrival. In a place 1 unit = 1 metre.
const $=s=>document.querySelector(s),T=THREE,{PI,sin,cos,min,max,abs,exp,hypot,atan2}=Math,mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>min(b,max(a,x)),st=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}
const phone=min(innerWidth,innerHeight)<600
const SLOTS=[[0,200],[-300,0],[300,0]],C=[],SET=Object.assign({q:'auto',eve:false,bob:true,calm:matchMedia('(prefers-reduced-motion:reduce)').matches,sens:1},JSON.parse(localStorage.set||'{}')),keep=()=>localStorage.set=JSON.stringify(SET)
// a place is only data: places/<id>/place.json. Its scripts load the first time somebody asks for it.
const scripts={},script=u=>scripts[u]??=new Promise((y,n)=>{const e=document.createElement('script');e.async=false;e.src=u+'?v=10';e.onload=y;e.onerror=()=>n(Error(u));document.head.append(e)});let INDEX
async function fetchPlace(id,slot){const d=await fetch(`places/${id}/place.json`).then(r=>{if(!r.ok)throw Error(id);return r.json()}),w=d.walk;await Promise.all(d.model.scripts.map(script))
 return {id,d,x:SLOTS[slot][0],z:SLOTS[slot][1],R:d.mini.radius,rot:d.model.yaw,mid:d.model.offset,pitch:d.mini.pitch,way:d.camera.way,to:d.camera.reveal,piv:d.camera.pillar,face:d.camera.face,up:d.camera.up,tz:d.timezone,city:d.city,land:d.country,n:d.name,p:d.caption,low:d.model.neighbourHeight}}
let cur=0,mode='load',s=0,goal=0,auto=false,q=0,qg=0,leanB=0,hold=0,look=[0,0],hv=[0,0],hl=[0,0],orb=0,orbV=0,pos=new T.Vector3(),walk=0,keys={},trip=null,intro=0,tau=1.4,tauG=1.4,wlk=null,freeT=0,home=new T.Vector3()
const cv=$('#c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.debug.checkShaderErrors=/[?&]check/.test(location.search);let PR=1;const TIER={low:[.8,1024],mid:[1.15,2048],high:[2,3072]},tier=()=>TIER[SET.q]||(phone?[1.45,1536]:[1.5,3072]);PR=min(devicePixelRatio||1,tier()[0]);R.setPixelRatio(PR);R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=phone&&SET.q!=='high'?T.PCFShadowMap:T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.autoClear=false
const S=new T.Scene(),X=new T.Scene(),cam=new T.PerspectiveCamera(48,1,1,4000),hemi=new T.HemisphereLight(),sun=new T.DirectionalLight();S.add(hemi,sun,sun.target);S.fog=new T.FogExp2('#fff',.0001)
sun.castShadow=true;sun.shadow.mapSize.set(tier()[1],tier()[1]);Object.assign(sun.shadow.camera,{left:-108,right:108,top:108,bottom:-108,near:10,far:460});sun.shadow.bias=-.0006;sun.shadow.normalBias=.12

/* ---- the hour ---- */
const c3=h=>new T.Color(h),K=[ // dawn, morning, noon, sunset, night
 {az:1.9,el:.2,sun:'#ffc9a0',i:1.5,up:'#b9c4e6',dn:'#8d7f80',h:.95,e:.45,a:'#f3b48c',b:'#9fa8c6',c:'#3f5686',f:'#c9b0ae',x:.95,n:.12},
 {az:2.3,el:.66,sun:'#ffe6bd',i:3,up:'#fff4e4',dn:'#d3b48e',h:1.15,e:.85,a:'#f2dcc0',b:'#a9c6dc',c:'#3f76ac',f:'#e6d7c4',x:.86,n:0},
 {az:3.2,el:1.15,sun:'#fff6e4',i:3.1,up:'#f4f8ff',dn:'#d8c6aa',h:1.25,e:1,a:'#e4e8e6',b:'#8fbbdf',c:'#2f6db0',f:'#dfe4e4',x:.82,n:0},
 {az:4.5,el:.2,sun:'#ffae66',i:3,up:'#ffd9b0',dn:'#b18a72',h:.85,e:.6,a:'#ffb56b',b:'#e2a08a',c:'#4a5f92',f:'#e0a983',x:.92,n:0},
 {az:5.2,el:1,sun:'#ffe9c9',i:1.05,up:'#ffe6c4',dn:'#8d7050',h:.8,e:.42,a:'#2c3a5e',b:'#16233f',c:'#070d1c',f:'#27304a',x:1.02,n:1}].map(k=>{for(const n of ['sun','up','dn','a','b','c','f'])k[n]=c3(k[n]);return k})
const L={},cA=new T.Color();function hour(t){const i=min(3,t|0),f=t-i,a=K[i],b=K[i+1];for(const n in a)L[n]=a[n].isColor?(L[n]??=c3('#fff')).copy(a[n]).lerp(b[n],f):mix(a[n],b[n],f)}
const U={k:{value:0},d:{value:new T.Vector3()},a:{value:null},b:{value:null},c:{value:null},s:{value:null},n:{value:0},t:{value:0},w0:{value:0}}
const sky=new T.Mesh(new T.SphereGeometry(1900,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 d,a,b,c,s;uniform float n,t,w0;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float o(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 w=normalize(v);float y=max(w.y,0.);vec3 q=mix(a,b,smoothstep(0.,.24,y));q=mix(q,c,smoothstep(.14,.85,y));float g=max(dot(w,d),0.);q+=s*(pow(g,8.)*.22+pow(g,200.)*.6)*(1.-n);
 vec2 p=w.xz/(y+.16)*1.5+t*.004;float f=o(p)*.5+o(p*2.3+4.)*.28+o(p*5.1)*.14+o(p*11.)*.08;f=smoothstep(.5,.78,f+w0*.2*pow(g,14.))*smoothstep(.02,.2,y);q=mix(q,mix(q*1.05+.04,s*.55+a*.5,.7),f*.6*(1.-.75*n));
 vec2 z=floor(vec2(atan(w.z,w.x)*150.,asin(clamp(w.y,-1.,1.))*150.));q+=n*step(.9965,h(z))*h(z+3.)*smoothstep(.08,.4,y)*(1.-f);gl_FragColor=vec4(q,1.);
 #include <colorspace_fragment>
 }`}));sky.frustumCulled=false;X.add(sky)
/* ---- places ---- */
const shine=new Map();let dar
function city(root,kit){ // plain neighbouring blocks and hills around the Haram: an impression, not a survey
 let sd=11;const r=()=>(sd=sd*16807%2147483647)/2147483647,cn=document.createElement('canvas');cn.width=cn.height=128;const g=cn.getContext('2d');g.fillStyle='#f3e8d5';g.fillRect(0,0,128,128);for(let y=0;y<4;y++)for(let x=0;x<8;x++){g.fillStyle='#cdb48c';g.fillRect(x*16+3,y*32+7,10,18);g.fillStyle=(x*7+y*5)%3?'#4b3c2e':'#6d5a44';g.fillRect(x*16+5,y*32+9,6,14)}g.fillStyle='#d8c4a2';for(let y=0;y<4;y++)g.fillRect(0,y*32+29,128,3)
 const t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;const far=new T.Group();root.add(far)
 const geo=(w,h,d)=>{const b=new T.BoxGeometry(w,h,d).translate(0,h/2,0),u=b.attributes.uv,n=b.attributes.normal;for(let i=0;i<u.count;i++){const top=abs(n.getY(i))>.5;u.setXY(i,top?.02:u.getX(i)*Math.round((abs(n.getX(i))>.5?d:w)/3.2)/4,top?.02:u.getY(i)*Math.round(h/3.2)/4)}b.setAttribute('ao',new T.Float32BufferAttribute(new Float32Array(u.count).map((_,i)=>b.attributes.position.getY(i)<.1?.55:1),1));return b}
 const m=kit.mat({map:t,color:'#f4e6cf',roughness:.9,envMapIntensity:.45});const tint=new T.Color(),kinds=[[7,5,7],[9,7,6],[6,8.5,6],[11,4.5,7],[8,10,7]],P=kinds.map(()=>[]);const hill=(x,z)=>max(0,1-hypot(x-30,z+92)/34)+max(0,1-hypot(x+62,z+74)/26)
 for(let k=0;k<4;k++){const R=74+k*8.2,n=Math.floor(2*PI*R/10.4);for(let i=0;i<n;i++){const a=(i+r()*.35+k*.4)*2*PI/n,q=R+r()*2,x=q*sin(a),z=q*cos(a);if(q>99.5||hill(x,z)>.12||r()<.07)continue;const o=new T.Matrix4().compose(new T.Vector3(x,0,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a+(r()-.5)*.3),new T.Vector3(.8+r()*.3,.7+r()*.55,.8+r()*.3));P[r()*5|0].push(o)}}
 kinds.forEach((k,i)=>{const a=new T.InstancedMesh(geo(...k),m,P[i].length);P[i].forEach((o,j)=>{a.setMatrixAt(j,o);a.setColorAt(j,tint.setHSL(.09+r()*.025,.18+r()*.22,.72+r()*.2))});a.frustumCulled=false;a.castShadow=a.receiveShadow=true;far.add(a)})
 const rock=kit.mat({color:'#a08a70',roughness:1,envMapIntensity:.3});for(const [x,z,R,h] of [[30,-90,14,17],[52,-78,12,12],[-60,-72,14,14],[8,-94,9,9]]){const b=new T.IcosahedronGeometry(1,5),p=b.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),w=1+.22*sin(X*7+Z*4)*cos(Z*6-X*3)+.1*sin(X*17+Y*9)*sin(Z*15);p.setXYZ(i,X*R*w,max(0,Y)*h*w*(1-.25*hypot(X,Z)),Z*R*w)}b.computeVertexNormals();b.setAttribute('ao',new T.Float32BufferAttribute(new Float32Array(p.count).fill(1),1));const a=new T.Mesh(b,rock);a.position.set(x,-.05,z);a.castShadow=a.receiveShadow=true;far.add(a)}
}
function floorOf(root,kit){const u=new T.CircleGeometry(700,96).rotateX(-PI/2),p=u.attributes.position,w=u.attributes.uv;for(let i=0;i<w.count;i++)w.setXY(i,p.getX(i)/4.8,p.getZ(i)/4.8);u.setAttribute('ao',new T.Float32BufferAttribute(new Float32Array(w.count).fill(1),1));const f=new T.Mesh(u,kit.mat({map:kit.tex('floor',1),color:'#e6e0d6',roughness:.6,envMapIntensity:.6}));f.position.y=-.03;f.receiveShadow=true;f.renderOrder=-4;f.userData.air=true;root.add(f);root.userData.ground=f}
function place(c){const t0=performance.now();
 const g=c.g=new T.Group();g.position.set(c.x,0,c.z);g.rotation.y=c.rot;S.add(g);let root
 if(globalThis.WORLD?.[c.id]){root=WORLD[c.id].build(T,R,g);const kit=haram3d.kit(T,R);if(!root.userData.ground)floorOf(root,kit);root.position.z=-(c.mid||0)}
 else if(c.d.model.builder==='haram'){root=haram3d.build(T,R,g);const kit=haram3d.kit(T,R),u=new T.CircleGeometry(700,96).rotateX(-PI/2),p=u.attributes.position,w=u.attributes.uv;for(let i=0;i<w.count;i++)w.setXY(i,p.getX(i)/4.8,p.getZ(i)/4.8);u.setAttribute('ao',new T.Float32BufferAttribute(new Float32Array(w.count).fill(1),1));const f=new T.Mesh(u,kit.mat({map:kit.tex('floor',1),color:'#e6e0d6',roughness:.6,envMapIntensity:.6}));f.position.y=-.03;f.receiveShadow=true;f.renderOrder=-4;root.add(f);root.userData.ground=f;city(root,kit)}
 else{root=holy3d.build(T,R,g,c.d.model.key);root.position.z=-(c.mid||0)}
 c.root=root;c.off=c.mid||0;root.traverse(a=>{const m=a.material;if(m&&m.envMapIntensity!=null&&!shine.has(m))shine.set(m,m.envMapIntensity)});g.updateMatrixWorld(true)
 const w=p=>new T.Vector3(...p).applyMatrix4(root.matrixWorld);c.W=c.way.map(w);c.curve=new T.CatmullRomCurve3(c.W,false,'centripetal');c.F=c.W[4];c.T=w(c.to);c.P=w(c.piv);c.hide=c.F.clone().sub(c.P).setY(0).normalize();c.dir=new T.Vector3(sin(c.face+c.rot),0,cos(c.face+c.rot));c.safeAt=new T.Vector3(...c.to);c.safeYaw=c.face;c.inv=root.matrixWorld.clone().invert();c.track=track(c.d.camera.journey,c);(window.__ms??={})[c.id]=Math.round(performance.now()-t0)
}
// before the first place has come, the house stands alone
const NONE={id:'',x:0,z:200,d:{light:{exposure:1,clouds:1}},root:{userData:{}},inv:new T.Matrix4()}
const sd=new T.Vector3();function light(){hour(tau);const c=C[cur]||NONE,q=c.d.light.sun;if(q){const i=min(3,tau|0);L.az=mix(q[i],q[i+1],tau-i)+c.rot}sd.set(cos(L.el)*sin(L.az),sin(L.el),cos(L.el)*cos(L.az));U.d.value.copy(sd);U.a.value=L.a;U.b.value=L.b;U.c.value=L.c;U.s.value=L.sun;U.n.value=L.n;U.w0.value=c.d.light.clouds||0;sun.target.position.set(c.x,0,c.z);sun.position.copy(sun.target.position).addScaledVector(sd,230);sun.target.updateMatrixWorld();sun.color.copy(L.sun);sun.intensity=L.i;hemi.color.copy(L.up);hemi.groundColor.copy(L.dn);hemi.intensity=L.h;S.fog.color.copy(L.f);for(const [m,x] of shine)m.envMapIntensity=x*L.e;R.shadowMap.needsUpdate=true}

/* ---- small touches of stone and brass; the sound of walking is in sound.js ---- */
let ac,shelter=0 // sound.js opens the audio
function tap(f,g,len){if(!ac||ac.state!=='running')return;const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*exp(-i/d.length*7);n.buffer=b;const w=ac.createBiquadFilter();w.type='bandpass';w.frequency.value=f;w.Q.value=1.4;const a=ac.createGain();a.gain.value=g;n.connect(w).connect(a).connect(ac.destination);n.start()}

/* ---- interface ---- */
const setM=m=>{mode=m;document.body.dataset.m=m},tags=SLOTS.map((c,i)=>{const b=document.createElement('button');b.onclick=()=>pick(i);$('#tags').append(b);return b})
function fly(to,ms,then){trip={p:cam.position.clone(),l:aim.clone(),t:0,ms,then,to}}
let asked=-1
function pick(i){if(mode==='travel'||mode==='free'||mode==='lean')return;if(!C[i]?.g){asked=i;say('لحظات ويصل '+(tags[i].textContent||'المكان'),9000);get(i).then(()=>{if(asked===i&&C[i]?.g&&(mode==='home'||mode==='table'))pick(i)},()=>say('تعذّر تحميل المكان. حاول مرة أخرى'));return}asked=-1;$('#say').classList.remove('on');cur=i;tauG=tau;light();orb=orbV=0;$('#table h2').textContent=C[i].city;$('#table p').textContent=C[i].n+' · '+C[i].land;s=goal=0;setM('table');fly('table',SET.calm?300:2300);tap(180,.2,.3);const c=C[i];setTimeout(()=>{if(cur===i&&(mode==='table'||mode==='travel'))prepare(c)},SET.calm?400:2500)}
// a place that is not on show takes the last slot
const got=[],slotOf=[]
function get(i,id=slotOf[i]||INDEX.featured[i],step){if(got[i]&&slotOf[i]===id)return got[i];slotOf[i]=id
 return got[i]=(async()=>{const c=await fetchPlace(id,i);step?.(30);await kitFor(c);step?.(65);if(slotOf[i]!==id)return;await rest();if(C[i]?.g)S.remove(C[i].g);C[i]=c;place(c);show(i);step?.(78);const k=R.compileAsync(S,cam);await warm(c.root);await k;R.shadowMap.needsUpdate=true})().catch(e=>{if(slotOf[i]===id)got[i]=null;throw e})}
async function want(id){let i=C.findIndex(c=>c?.id===id);if(i<0){i=INDEX.featured.indexOf(id);if(i<0||slotOf[i]&&slotOf[i]!==id)i=2;tags[i].textContent=INDEX.places.find(p=>p.id===id).city;get(i,id).catch(()=>{})}pick(i)}
const show=i=>{oneKind(C[i].root);dar.plate(i,C[i].n);tags[i].textContent=C[i].city};const kitFor=c=>globalThis.WORLD?.[c.id]?.load?WORLD[c.id].load():c.d.model.builder==='haram'?places3d.full():Promise.all([c.d.model.key,...c.d.model.interior||[]].map(holy3d.load))
const goHome=(ms=2200)=>{s=goal=0;hl=[0,0];home.copy(H0());setM('home');fly('home',SET.calm?300:ms)};$('#all').onclick=()=>goHome()
const norm=x=>x.toLowerCase().replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim(),fi=$('#find'),res=$('#res')
function search(go){const v=norm(fi.value);res.replaceChildren();if(!v)return;const m=INDEX.places.filter(p=>p.search.includes(v)).slice(0,5);if(go&&m.length){fi.value='';fi.blur();want(m[0].id);return}
 for(const i of m){const b=document.createElement('button');b.type='button';b.textContent=i.name;b.onclick=()=>{fi.value='';res.replaceChildren();want(i.id)};res.append(b)}
 if(!m.length&&v.length>1){const b=document.createElement('button');b.type='button';b.textContent='المكان غير متاح بعد. أضفه إلى قائمة أمنياتي';b.onclick=()=>{const w=JSON.parse(localStorage.wish||'[]');w.push(fi.value.trim());localStorage.wish=JSON.stringify(w);const o=document.createElement('span');o.textContent='حفظناه في قائمتك على هذا الجهاز';res.replaceChildren(o);fi.value=''};res.append(b)}}
fi.oninput=()=>search();$('#home form').onsubmit=e=>{e.preventDefault();search(true)};$('#rnd').onclick=()=>pick((cur+1+(Math.random()*2|0))%3)
const tm=$('#time'),tb=[...document.querySelectorAll('.tt button')],setT=v=>{tauG=v;tm.value=v;tb.forEach((b,i)=>b.classList.toggle('on',i===Math.round(v)))};tm.oninput=()=>setT(+tm.value);tb.forEach((b,i)=>b.onclick=()=>setT(i));setT(1.4)
$('#now').onclick=()=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:C[cur].tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).split(':'),h=+p[0]+p[1]/60,k=[[0,4],[4.3,4],[5.3,0],[8.5,1],[12.3,2],[15.5,2.5],[17.6,3],[19,4],[24,4]];if(h<5.3&&h>4.3)return setT(0);for(let i=1;i<k.length;i++)if(h<=k[i][0]){const f=(h-k[i-1][0])/(k[i][0]-k[i-1][0]);return setT(i===2?0:mix(k[i-1][1],k[i][1],f))}}
const rg=$('#s'),out=$('.lever output');let held=false,notch=0
$('#start').onclick=()=>{ready(C[cur]);setM('travel');s=goal=0;auto=false;rg.value=0};rg.oninput=()=>{goal=rg.value/1000;auto=false;held=true};rg.onchange=()=>{held=false;if(goal>.5){goal=1;auto=true}};$('#auto').onclick=()=>{goal=1;auto=true};$('#stop').onclick=()=>{auto=false;goal=0;setTimeout(()=>{if(goal===0&&mode==='travel')setM('table')},900)}
$('#peek').onclick=()=>qg=1;$('#back').onclick=async()=>{if(dar.ghost){document.body.classList.remove('arrive');menu(false);if(document.pointerLockElement)document.exitPointerLock();await openHall()}if(document.pointerLockElement)document.exitPointerLock();menu(false);document.body.classList.remove('clean');pos.copy(cam.position);const l=aim.clone();s=goal=0;orb=orbV=0;rg.value=0;setM('back');trip={p:pos.clone(),l,t:0,ms:SET.calm?600:6500,to:'back',then:()=>{setM('table')}}}
addEventListener('keydown',e=>{if(e.target===fi)return;keys[e.code]=1;if(mode==='free')freeKey(e);if(mode==='lean'&&/^Arrow(Left|Right)$/.test(e.code))qg=cl(qg+.2)});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{keys={};walk=0;Go.stick=[0,0];Go.up=0})
const seen=localStorage.seen;function endIntro(){if(mode!=='intro')return;localStorage.seen=1;setM('home');home.copy(H0());hl=[0,0];if(intro<1)fly('home',900)}$('#skip').onclick=endIntro
const ray=new T.Raycaster(),ptr=new Map();let dg=null,pinch=0,zoom=1
cv.onpointerdown=e=>{if(mode==='free'&&joy.down(e,cv))return;Go.spin=[0,0];ptr.set(e.pointerId,e);cv.setPointerCapture(e.pointerId);dg={x:e.clientX,y:e.clientY,m:0,o:0};if(ptr.size===2)pinch=0;if(document.activeElement===fi)fi.blur()}
cv.onpointermove=e=>{if(joy.move(e))return;if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,e);if(ptr.size===2){const [a,b]=[...ptr.values()],d=hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch){if(mode==='free')Go.zoomT=cl(Go.zoomT*pinch/d,.38,1.15);else zoom=cl(zoom*pinch/d,.45,1.35)}pinch=d;dg.m=99;return}
 const dx=e.clientX-dg.x,dy=e.clientY-dg.y;dg.x=e.clientX;dg.y=e.clientY;dg.m+=abs(dx)+abs(dy)
 if(mode==='home'){hv[0]=dx*.0026;hv[1]=dy*.002}else if(mode==='table'||mode==='travel')orbV=-dx*.0042;else if(mode==='lean'){dg.o+=dx;qg=cl(leanB+abs(dg.o)/(innerWidth*(phone?.6:.35)))}else if(mode==='free'&&!document.pointerLockElement){const a=dx*.0046*SET.sens*min(1.4,900/max(500,innerWidth))**.5,b=dy*.004*SET.sens,s=max(.004,(e.timeStamp-(dg.t||0))/1000);Go.look(a,b);dg.v=[mix(dg.v?.[0]||0,a/s,.5),mix(dg.v?.[1]||0,b/s,.5)];dg.t=e.timeStamp}}
cv.onpointerup=cv.onpointercancel=e=>{const j=joy.up(e);if(j){if(j==='tap'&&e.type==='pointerup')touch(e);return}ptr.delete(e.pointerId);if(!dg)return;if(mode==='free'&&e.pointerType!=='mouse'&&dg.v&&dg.m>12&&e.timeStamp-dg.t<60&&!SET.calm)Go.spin=dg.v.map(x=>cl(x,-3.5,3.5));if(mode==='lean'&&dg.m>8)qg=leanB=qg>.3?1:0;if(e.type==='pointerup'&&dg.m<8)touch(e);if(!ptr.size)dg=null}
cv.onwheel=e=>{if(mode==='free')Go.zoomT=cl(Go.zoomT*exp(e.deltaY*.0009),.38,1.15);if(mode==='table'||mode==='home')zoom=cl(zoom*exp(e.deltaY*.0009),.45,1.35)}
function touch(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);const o=ray.ray.origin,d=ray.ray.direction,hit=y=>{const t=(y-o.y)/d.y;return t>0?o.clone().addScaledVector(d,t):null}
 if(mode==='intro')return endIntro();if(mode==='home'){for(const y of [18,2,-20]){const p=hit(y);if(!p)continue;const i=C.findIndex(c=>hypot(p.x-c.x,p.z-c.z)<c.R+4);if(i>=0)return pick(i)}const p=hit(dar.F);if(p&&hypot(p.x,p.z)<535)wlk=p}
 if(mode==='free'){if(document.body.classList.contains('clean'))return clean(false);if(menuOpen())return menu(false);if(e.pointerType==='mouse'){cv.requestPointerLock?.()?.catch?.(()=>{});return}if(!Go.fly&&!Go.tour){const c=C[cur],p=hit(Go.feet);if(p&&p.distanceTo(cam.position)<40){p.applyMatrix4(c.inv);Go.walkTo=p;Go.stuck=0}}}}
let W=0,HH=0,por=false;function size(){W=innerWidth;HH=innerHeight;por=W/HH<.9;R.setSize(W,HH,false);cam.aspect=W/HH}addEventListener('resize',size);size();const H0=()=>new T.Vector3(0,por?112:92,por?540:520)

/* ---- frame ---- */
const v=new T.Vector3(),w=new T.Vector3(),aim=new T.Vector3(0,40,-560),P=new T.Vector3(),Q=new T.Vector3(),es=k=>k<.5?4*k**3:1-(-2*k+2)**3/2
function orbit(k){ // around the display, then down to where the flight begins
 const c=C[cur],sg=Math.sign(c.x),pi=c.pitch,e=(exp(-4.2*k)-exp(-4.2))/(1-exp(-4.2)),a=orb+(por?-.62:-.22)*sg,col=por&&sg?1-st(.13,.36,abs(Math.atan2(sin(a+.174*sg),cos(a+.174*sg)))):0,D=(por?mix(400,262,col):270)*zoom;/* on tall screens stay clear of the hall's column */Q.set(c.x,por?-14:-6,c.z);P.set(Q.x+sin(a)*cos(pi)*D,Q.y+sin(pi)*D,Q.z+cos(a)*cos(pi)*D);if(!por&&mode!=='free')w.set(cos(a),0,-sin(a)).multiplyScalar(42*(1-k)**3),P.add(w),Q.add(w)
 P.sub(c.W[0]).multiplyScalar(e).add(c.W[0]);v.set(c.x,5,c.z);Q.lerp(v,st(.05,.4,k));Q.lerp(c.P,st(.42,1,k))}
// the flight from the display to the ground: smooth keys for the eye and for what it looks at, no corner between them
function track(K,c){if(!K)return null;if(K[0][0]==='start'){const a=(c.x?-.22*Math.sign(c.x):0)-c.rot;K=[[0,235*sin(a),150,235*cos(a),...K[0].slice(1)],...K.slice(1)]}const n=K.length,m=K[0].length,D=[];for(let c=1;c<m;c++){const y=K.map(k=>c===2?Math.log(k[2]):k[c]),h=[],d=[],a=[];for(let i=0;i<n-1;i++){h.push(K[i+1][0]-K[i][0]);d.push((y[i+1]-y[i])/h[i])}for(let i=0;i<n;i++)a.push(i===0?d[0]*.4:i===n-1?0:d[i-1]*d[i]<=0&&c===2?0:(h[i]*d[i-1]+h[i-1]*d[i])/(h[i]+h[i-1]));D.push([y,h,a])}return {K,D,first:null}}
function journey(c,s){const {K,D}=c.track,n=K.length;let i=0;while(i<n-2&&s>K[i+1][0])i++;const o=[];for(let q=0;q<6;q++){const [y,h,a]=D[q],k=cl((s-K[i][0])/h[i]),k2=k*k,k3=k2*k,r=y[i]*(2*k3-3*k2+1)+h[i]*a[i]*(k3-2*k2+k)+y[i+1]*(3*k2-2*k3)+h[i]*a[i+1]*(k3-k2);o.push(q===1?exp(r):r)}
 const e=st(0,K[1][0]*1.25,s);v.set(o[0],o[1],o[2]).applyMatrix4(c.root.matrixWorld);P.lerp(v,e);v.set(o[3],o[4],o[5]).applyMatrix4(c.root.matrixWorld);Q.lerp(v,st(0,K[1][0],s))}
function homePose(){P.copy(home);v.set(sin(PI+hl[0])*cos(hl[1]),sin(hl[1])+(por?-.02:.05),cos(PI+hl[0])*cos(hl[1]));Q.copy(P).addScaledVector(v,400)}
const inHall=p=>hypot(p.x,p.z)<535&&SLOTS.every(c=>hypot(p.x-c[0],p.z-c[1])>120)&&[-250,250].every(x=>hypot(p.x-x,p.z-285)>48)
let last=0,stepT=0,slow=.0167,frames=0,first=0,even=.0167,noAdapt=false
const sharp=p=>{PR=p;R.setDrawingBufferSize(innerWidth,innerHeight,p);frames=0;slow=.0167}
// fewer pixels as soon as frames come late, in small steps. If that changes nothing the pixels were not the cause: give them back.
function adapt(raw){if(noAdapt||!window.__all||raw>.12||++frames<25)return;slow+=(raw-slow)*.06;if(frames<80||slow<.0198)return;const lo=phone?.95:.85;if(PR>lo+.01){first=first||slow;sharp(max(lo,PR*.87))}else{if(phone&&first&&slow>first*.92)sharp(min(devicePixelRatio||1,1.25));noAdapt=true}}
function frame(t){
 const raw=(t-last)/1000||.016;even+=(min(.05,raw)-even)*.35;const dt=even;last=t;const c=C[cur]||NONE;let world=0,fov=mode==='home'||mode==='intro'?(por?74:63):por?64:47
 adapt(raw)
 if(abs(tauG-tau)>.003){tau+=(tauG-tau)*(1-exp(-4*dt));light()}
 const f=walk||keys.KeyW||keys.ArrowUp?1:keys.KeyS||keys.ArrowDown?-1:0,turn=(keys.ArrowLeft||keys.KeyA?1:0)-(keys.ArrowRight||keys.KeyD?1:0)
 if(mode==='intro'){intro=min(1,intro+dt/(seen?2.6:11.5));const k=seen?mix(.72,1,st(0,1,intro)):st(0,1,intro)*.55+.45*es(intro),h=H0();P.set(sin(k*PI)*-26,mix(205,h.y,st(.25,1,k)),mix(-440,h.z,k));home.copy(h);hl=[0,0];v.copy(P);homePose();w.copy(Q);P.copy(v);Q.set(0,mix(150,w.y,st(.3,1,k)),mix(-600,w.z,st(.3,1,k)));$('#hello').classList.toggle('on',intro>.62&&!seen);if(intro>=1)endIntro()}
 else if(mode==='home'){hl[0]+=hv[0];hl[1]=cl(hl[1]+hv[1],-.5,.95);if(!dg){hv[0]*=exp(-5*dt);hv[1]*=exp(-5*dt)}else hv=[0,0];hl[0]+=turn*dt*.9;const sp=f*150*dt;v.set(sin(PI+hl[0]),0,cos(PI+hl[0]));if(f)wlk=null;if(wlk){w.copy(wlk).sub(home).setY(0);const d=w.length();if(d<6)wlk=null;else{const n=home.clone().addScaledVector(w.divideScalar(d),min(d,150*dt*st(0,60,d)+.3));if(inHall(n))home.copy(n);else wlk=null}}else if(f){const n=home.clone().addScaledVector(v,sp);if(inHall(n))home.copy(n)}if((f||wlk)&&(stepT+=dt)>.55){stepT=0;tap(240,.25,.22)}homePose()}
 else if(mode==='table'){orb+=orbV;if(!dg)orbV*=exp(-4*dt);else orbV=0;if(!dg&&!SET.calm)orb+=dt*.02;orbit(0)}
 else if(mode==='travel'){
  if(auto)s=min(1,s+dt/(SET.calm?2.5:10.5)*(s>.45?.86:1.1));else s+=(goal-s)*(1-exp(-4*dt));if(!held)rg.value=s*1000;orb+=orbV*(1-s);orbV*=exp(-4*dt);const n=Math.floor(s*40);if(n!==notch){notch=n;if(s<.5)tap(1900,.05,.05)}
  const r=max(1,Math.round(30**(1-s/.5)));out.textContent=s>.49?'بالحجم الحقيقي':'المقياس ١ : '+r.toLocaleString('ar-EG')
  orbit(0);journey(c,s);if(por)P.addScaledVector(c.hide,.42*st(.9,1,s))
  world=st(.17,.4,s);fov=mix(fov,por?68:60,st(.12,.6,s));if(s>=.999){setM('lean');q=leanB=0;qg=linked?1:0;linked=false;hold=0}}
 else if(mode==='back'){world=1}
 else{world=1;fov=por?66:58
  if(mode==='lean'){hold+=dt;q+=(qg-q)*(1-exp(-3.2*dt));const k=st(0,1,q);P.lerpVectors(c.F,c.T,k);if(por)P.addScaledVector(c.hide,.42*(1-k));look=[c.face+c.rot,mix(0,c.up,k)];if(q>.985){setM('free');freeT=0;Go.enter(c,P.clone().applyMatrix4(c.inv),c.face,look[1]);uiFree();$('#here h1').textContent=c.n;$('#here p').textContent=c.p;$('#here').classList.add('off');$('#tip').classList.add('off')}}
  else{freeT+=dt;$('#here').classList.toggle('off',freeT<1.6||freeT>7.5);$('#tip').classList.toggle('off',freeT<8.5||freeT>17);Go.keys=keys;Go.update(dt,t,SET.calm);fov*=Go.zoom*(1+.05*st(8,30,Go.vel.length())*(SET.calm?0:1))
   const S=sin(Go.yaw),N=cos(Go.yaw),pc=cos(Go.pitch);w.set(S*pc,sin(Go.pitch),N*pc);P.copy(Go.pos);P.x-=N*Go.sway;P.z+=S*Go.sway;P.applyMatrix4(c.root.matrixWorld);w.transformDirection(c.root.matrixWorld);Q.copy(P).addScaledVector(w,6)}
  if(mode==='lean')Q.set(sin(look[0])*cos(look[1]),sin(look[1]),cos(look[0])*cos(look[1])).multiplyScalar(6).add(P)}
 if(trip){trip.t=min(1,trip.t+dt*1000/trip.ms);const k=trip.t;if(trip.to==='back'){orbit(0);const up=trip.p.clone().add(v.set(0,64*st(0,.55,k)**1.5,0)),e=st(.22,1,k)**1.25;P.lerpVectors(up,P.clone(),e);w.copy(trip.l).lerp(v.set(c.x,2,c.z),st(0,.35,k));Q.lerpVectors(w,Q.clone(),e);world=1-st(.4,.72,k);fov=mix(por?66:58,fov,k)}else{const e=es(k);P.lerpVectors(trip.p,P.clone(),e);Q.lerpVectors(trip.l,Q.clone(),e)}if(k>=1){const n=trip.then;trip=null;n&&n()}}
 cam.position.copy(P);aim.copy(Q);cam.fov+=(fov-cam.fov)*(1-exp(-5*dt));const gd=world>.5?.08:mode==='travel'?mix(4,.1,st(.1,.4,s)):4;cam.near=mode==='back'?(world>.3?.15:2):gd;cam.updateProjectionMatrix();cam.lookAt(Q);cam.updateMatrixWorld()
 // tags float over the displays
 if(mode==='home')tags.forEach((b,i)=>{const [ox,oz]=SLOTS[i];v.set(ox,i===0?46:58,oz);if(i===0)v.z+=70;v.project(cam);const beh=v.z>1,x=cl((v.x+1)/2*W,b.offsetWidth/2+12,W-b.offsetWidth/2-12),y=cl((1-v.y)/2*HH,96,HH-230);b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;b.style.display=beh||!b.textContent?'none':'';b.classList.toggle('wait',!C[i]?.g)})
 sky.position.copy(cam.position);U.t.value=t/1000;S.fog.density=mix(.00001,.0032*(1+L.n*.3),world)
 C.forEach((o,i)=>{if(!o?.g)return;const on=i===cur;o.g.visible=on||world<.75;const z=on?mix(o.R,700,st(.25,1,world)**3)/700:o.R/700,g=o.root.userData.ground;g.scale.setScalar(z);g.position.z=o.off;const u=o.root.userData.far;if(u)u.scale.y=mix(o.low,1,on?world:0);const y=o.root.userData.wide;if(y){y.visible=on&&world>.25;y.scale.y=max(.01,st(.25,1,world))}})
 alive(dt,t/1000,world);Guide.tick(dt)
 dar.fade(world);dar.tick(t);shelter=mix(shelter,world>.9&&c.root.userData.inside?c.root.userData.inside(v.copy(cam.position).applyMatrix4(c.inv).x,v.z,v.y):0,1-exp(-1.8*dt));Sound.tick(dt,mode==="free"?Go.pos:v.copy(cam.position).applyMatrix4(c.inv),mode==="free"?Go.yaw:c.face||0,world,L.n)
 R.clear();const day=U.n.value;R.toneMappingExposure=1
 if(world<1&&mode!=='x'){const keep=[U.a.value,U.b.value,U.c.value,U.n.value,U.s.value];if(world<.02){const e=dar.eve;if(e>.5){U.a.value=K[4].a;U.b.value=K[4].b;U.c.value=K[4].c;U.n.value=1;U.s.value=K[4].sun}else{U.a.value=K[1].a;U.b.value=K[1].b;U.c.value=K[1].c;U.n.value=0;U.s.value=K[1].sun}}R.render(X,cam);[U.a.value,U.b.value,U.c.value,U.n.value,U.s.value]=keep;R.toneMappingExposure=1;R.render(dar.scene,cam)}else R.render(X,cam)
 R.toneMappingExposure=L.x*c.d.light.exposure*mix(1.22,1,world);hemi.intensity=L.h*mix(1.5,1,world)*(1+.22*shelter);hemi.color.copy(L.up).lerp(cA.set('#ffe9c6'),.6*shelter);sun.color.copy(L.sun).lerp(cA.set('#ffcf94'),.45*(1-world));{const e=1-.55*dar.eve*(1-world);sun.intensity=L.i*e;hemi.intensity*=e}R.render(S,cam);photo();requestAnimationFrame(frame)
}
// the number on the opening screen: real steps, with a slow creep between them
let barT=6,barP=0;const bar=p=>{barT=max(barT,p)};const barI=setInterval(()=>{const L=$('#load');if(L.classList.contains('off'))return;barP+=(barT-barP)*.14;barT=min(max(barT,barP),96);if(barT<96)barT+=.12;const n=Math.round(barP);L.querySelector('i').style.setProperty('--p',n+'%');L.querySelector('span').textContent=n.toLocaleString('ar-EG')+'٪'},90)
const curtain=o=>{if(!o){barT=6;barP=0}else{const L=$('#load');L.querySelector('i').style.setProperty('--p','100%');L.querySelector('span').textContent='١٠٠٪'}$('#load').classList.toggle('off',o)}
const rest=()=>new Promise(r=>setTimeout(r,12))
async function warm(o){const z=new Set();o.traverse(a=>{const m=a.material;for(const x of [].concat(m||[]))if(x.transparent&&x.side===T.DoubleSide)x.forceSinglePass=true;if(m)for(const k of ['map','bumpMap','emissiveMap','normalMap','aoMap'])if(m[k])z.add(m[k])});for(const t of z){R.initTexture(t);await rest()}}
// one material on both single and instanced meshes makes three.js rebuild its program key on every switch, many times a frame: draw those singles as an instance of one
const ONE=new T.Matrix4();function oneKind(o){const inst=new Set(),each=(a,f)=>[].concat(a.material||[]).forEach(f);o.traverse(a=>{if(a.isInstancedMesh&&!a.instanceColor)each(a,m=>inst.add(m))});o.traverse(a=>{if(!a.isMesh||a.isInstancedMesh||a.isSkinnedMesh||Array.isArray(a.material)||!inst.has(a.material))return;a.isInstancedMesh=true;a.count=1;a.getMatrixAt=T.InstancedMesh.prototype.getMatrixAt;a.instanceColor=null;a.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(ONE.elements),16)})}
;const after=ms=>new Promise(r=>setTimeout(r,ms));let linked=false
// the house by itself; the places come to their tables afterwards, one by one
async function hall(){const d=await loadDar(T,R,{phone:phone||SET.q==='low',slots:SLOTS,mirror:SET.q!=='low',step:p=>bar(p*1.4)});bar(70);await rest();dar=d;C.forEach((c,i)=>c?.g&&dar.plate(i,c.n));const k=R.compileAsync(dar.scene,cam);await warm(dar.scene);await k;bar(92);dar.fade(.001);if(SET.eve){dar.hour(1);dar.reflect()}}
async function others(){for(const i of [0,1,2])await get(i).catch(e=>console.warn(e));window.__all=true}
async function openHall(){curtain(false);try{await hall()}catch(e){curtain(true);say('تعذّر التحميل. حاول مرة أخرى');throw e}curtain(true);others()}
const ghost=()=>({ghost:true,scene:new T.Scene(),F:-46,eve:0,plate(){},reflect(){},hour(){},fade(){},tick(){}})
;(async()=>{const T0=performance.now(),q=new URLSearchParams(location.search).get('p');INDEX=await fetch('places/index.json').then(r=>r.json());INDEX.featured.forEach((id,i)=>tags[i].textContent=INDEX.places.find(p=>p.id===id).city)
 const open=()=>{curtain(true);requestAnimationFrame(frame);window.__first=performance.now()-T0;sessionStorage.removeItem('again')},to=q&&INDEX.places.find(p=>p.link===q||p.id===q)
 if(to){ // a link to one place: no house, the visitor comes down from the sky to its ground
  dar=ghost();let i=INDEX.featured.indexOf(to.id);if(i<0)i=2;tags[i].textContent=to.city;await get(i,to.id,bar);cur=i;light();bar(94);linked=true;s=goal=.42;auto=true;setM('travel');document.body.classList.add('arrive');prepare(C[i]);window.__all=true;open();return}
 const fonts=Promise.all([document.fonts.load('20px Khatt','ج'),document.fonts.load('600 20px Plex','SAF')]);await fonts;light();await hall()
 others();await Promise.race([got[0].catch(()=>{}),after(1800)]);light();home.copy(H0());setM('intro');open()
})().catch(e=>{console.error(e);if(!sessionStorage.again){sessionStorage.again=1;location.reload();return}$('#load b').textContent='تعذّر التحميل'})
/* ---- settings ---- */
const sp=$('#set');$('#gear').onclick=()=>{const o=sp.hidden;sp.hidden=!o;$('#gear').setAttribute('aria-expanded',o)};const qs=[...sp.querySelectorAll('[data-q]')],mark=()=>{qs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===SET.q));$('#calm').setAttribute('aria-pressed',SET.calm);sp.querySelectorAll('[data-e]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.e==='1')===SET.eve))};mark()
qs.forEach(b=>b.onclick=()=>{SET.q=b.dataset.q;keep();mark();const [p,z]=tier();PR=min(devicePixelRatio||1,p);R.setPixelRatio(PR);size();sun.shadow.mapSize.set(z,z);sun.shadow.map?.dispose();sun.shadow.map=null;light()});$('#calm').onclick=()=>{SET.calm=!SET.calm;keep();mark()}
let eveT=0;sp.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{SET.eve=b.dataset.e==='1';keep();mark();const a=dar.eve,z=+SET.eve,t0=performance.now(),id=++eveT;(function go(){if(id!==eveT)return;const k=st(0,1,(performance.now()-t0)/1800);dar.hour(mix(a,z,k));k<1?requestAnimationFrame(go):dar.reflect()})()})
window.__m={get Go(){return Go},at:(c,s)=>{orbit(0);journey(c,s);return P.clone().applyMatrix4(c.inv)},C,cam,go:o=>{noAdapt=true;trip=null;if(o.free){const c=C[o.cur??cur];cur=C.indexOf(c);light();ready(c);setM('free');freeT=9;Go.enter(c,new T.Vector3(...o.free),o.yaw||0,o.pitch||0);Go.fly=!!o.fly;uiFree()}if(o.tour!=null){Go.film();Go.tour.u=o.tour;Go.tour.in=1;Go.tour.play=false;Go.tour.v=0}if('cur'in o){cur=o.cur;light()}if('t'in o){setT(o.t);tau=o.t;light()}if('s'in o){s=goal=o.s;auto=false}if('q'in o)q=qg=o.q;if('hl'in o){hl=o.hl}if('intro'in o)intro=o.intro;if('eve'in o){dar.hour(o.eve);dar.reflect()}if('mode'in o){setM(o.mode);if(o.mode==='table')orb=0}},info:()=>({mode,s:+s.toFixed(3),tri:R.info.render.triangles,pr:+PR.toFixed(2),pos:cam.position.toArray().map(x=>+x.toFixed(1))})}
