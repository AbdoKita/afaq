'use strict'
// Ibrahim al-Khalil street south of the square. Drawn after photographs taken in the street in March 2026
// (asturksever, CC BY-SA 4.0, looked at only). The first building follows them; the two after it repeat its design and are approximate.
globalThis.makkahRoad=(()=>{
 const {PI,sin,cos,atan2,hypot,round,max,min,acos,sqrt}=Math
 // outlines of the three buildings on the west side and the corners that face the street (map metres)
 const BLOCKS=[{id:521052649,from:[-455.6,122],to:[-397.1,251]},{id:521052650,from:[-396.2,266.1],to:[-385.2,345.5]},{id:521063484,from:[-386.6,354.1],to:[-365.8,493.5]}],LOW=660438518
 // the middle of the street, between its two directions
 const round2=L=>[L[0],...L.slice(0,-1).flatMap((a,i)=>{const b=L[i+1],q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];return [q(.25),q(.75)]}),L[L.length-1]]
 const MID=round2(round2(round2([[-429,111],[-424.7,134],[-401.6,190],[-379.5,248],[-371,338],[-360.5,426]])))
 const along=(L,step,start=0)=>{const o=[];let left=start;for(let i=0;i+1<L.length;i++){const [a,b]=[L[i],L[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];let t=left;for(;t<l;t+=step)o.push([a[0]+u[0]*t,a[1]+u[1]*t,atan2(-u[1],u[0])]);left=t-l}return o}
 const side=(L,d)=>L.map((p,i)=>{const a=L[max(0,i-1)],b=L[min(L.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [p[0]-(b[1]-a[1])/l*d,p[1]+(b[0]-a[0])/l*d]})
 const mine=b=>b.id===LOW||BLOCKS.some(q=>q.id===b.id)
 // lines painted on the dark pavers: part of the ground, so they belong to the first build
 function lines(GR,loc,rgb){const y=rgb('#cfa648'),w=rgb('#c9c9c4');for(const d of [-1.9,1.9])GR.strip('line',side(MID,d).map(loc),.17,4,y);for(const d of [-6.4,6.2]){const P=along(side(MID,d),9);for(const [x,z,r] of P.slice(0,-1))GR.strip('line',[[x,z],[x+cos(r)*2.6,z-sin(r)*2.6]].map(loc),.13,4,w)}}
 // plain stand-ins with the right outline, height and colours, until the carved fronts are ready
 function first(T,S3,k,land,map){const {K,rgb,prep,wall,cap,ledge,show,pic}=k
  K.jfar=pic(14.4,40,{ppm:26,seed:91},P=>{P.stone(0,0,14.4,40,1.2,.8,'#cbbba2','rgba(90,70,50,.2)',.05);for(let i=0;i<2;i++){const x=i*7.2;P.arch(x+1.1,0,5,5.6,2.5,'#3a2c24',.4);P.rect(x,8.9,7.2,1.9,'#d6c8b0',.8);P.rect(x+.5,11.2,6.2,4.2,'#39465a',.4);for(let j=0;j<4;j++)if(i)P.glass(x+.9+j*1.55,16.4,1.05,20.4,{tint:['#23508c','#86b2e2'],mull:[1,9],bar:.06,frame:'#8b8172'});else for(let q=0;q<5;q++)P.glass(x+.9+j*1.55,16.6+q*4.1,.95,2.7,{tint:['#2b3f55','#8fb0cd'],mull:[2,2],bar:.06,frame:'#5b4334'})}P.rect(0,38.4,14.4,1.6,'#d6c8b0',.8)},{cells:[8,10],lit:.3},.1,.08,'#ffd9a0')
  const front={blocks:[],plain:new T.Group()};land.add(front.plain);const back=S3.maker(),face=S3.maker()
  for(const B of BLOCKS){const b=map.buildings.find(b=>b.id===B.id);if(!b)continue;const R=prep(b.p),E=k.edges(R),near=(p,q)=>hypot(p[0]-q[0],p[1]-q[1])<1.5,street=[],at=R.findIndex(p=>near(p,B.from)),to=R.findIndex(p=>near(p,B.to)),n=R.length;if(at<0||to<0)continue
   // walk the outline from one corner to the other the short way round
   const go=(i,j)=>{const o=[];for(;i!==j;i=(i+1)%n)o.push(E[i]);return o},a=go(at,to),c=go(to,at);street.push(...(a.length<c.length?a:c));const is=e=>street.some(q=>near(q.a,e.a)&&near(q.c,e.c))
   wall(back,'jfar',R,0,40,{size:[14.4,40],only:e=>!is(e)});wall(face,'jfar',R,0,40,{size:[14.4,40],only:is});cap(back,'plain',R,39,rgb('#a99a84'));ledge(back,'plain',R,38.6,40.2,.5,rgb('#d6c8b0'));front.blocks.push(street)
   for(const e of E){const l=e.l+.6,x=(e.a[0]+e.c[0])/2-e.n[0]*.6,z=(e.a[1]+e.c[1])/2-e.n[1]*.6;S3.solid(T,land,x,z,l,40,1.4,atan2(-(e.c[1]-e.a[1]),e.c[0]-e.a[0]))}}
  show(back,land,{shadow:true});show(face,front.plain,{shadow:true})
  // the low building at the start of the street: pale panels, brown edges, small windows
  const low=map.buildings.find(b=>b.id===LOW);if(low){K.jlow=pic(11,9,{ppm:small()?48:80,seed:92},P=>{P.stone(0,0,11,9,1.5,.95,'#c8bdb0','rgba(110,90,75,.35)',.04);P.rect(0,0,11,.5,'#6d5c52',.6);P.rect(0,4.3,11,.4,'#8f7064',.75);P.rect(0,8.3,11,.7,'#8f7064',.75);for(let i=0;i<4;i++){const x=.8+i*2.75;P.rect(x-.14,5.56,1.58,1.48,'#8f7064',.75);P.glass(x,5.7,1.3,1.2,{tint:['#28323a','#77898f'],mull:[2,1],bar:.05,frame:'#443a34'});if(i%2)P.rect(x-.1,.5,1.5,2.4,'#5b4c42',.5);else{P.rect(x-.14,1.36,1.58,1.48,'#8f7064',.75);P.glass(x,1.5,1.3,1.2,{tint:['#28323a','#77898f'],mull:[2,1],bar:.05,frame:'#443a34'})}}},{cells:[4,2],lit:.4},.08,.2,'#ffdfb4')
   const m=S3.maker(),R=prep(low.p);wall(m,'jlow',R,0,9,{whole:1});cap(m,'plain',R,8.6,rgb('#b3a898'));ledge(m,'plain',R,8.3,9.1,.35,rgb('#8f7064'));show(m,land,{shadow:true});for(const e of k.edges(R))S3.solid(T,land,(e.a[0]+e.c[0])/2-e.n[0]*.5,(e.a[1]+e.c[1])/2-e.n[1]*.5,e.l,9,1,atan2(-(e.c[1]-e.a[1]),e.c[0]-e.a[0]))}
  S3.solid(T,land,-359,402,46,3,1.2)
  for(const [x,z] of along(MID,2.7,1.2))if(z<420)S3.solid(T,land,x,z,.7,.8,.7)
  return front}
 const small=()=>min(innerWidth,innerHeight)<600
 // everything a visitor sees from close by, made in steps after the place has opened
 async function detail(T,S3,k,kit,land,front,rest){const {K,rgb,pic,at,bar}=k,G=new T.Group(),lite=small(),cr=rgb('#d3c4aa'),pale=rgb('#dfd2ba'),grey=rgb('#7d7468'),br=rgb('#6a4734'),dk=rgb('#2c211b'),H=40
  K.jst=pic(7.2,7.2,{ppm:lite?56:90,seed:93},P=>P.stone(0,0,7.2,7.2,1.2,.6,'#cbbba2','rgba(90,70,50,.28)',.05),{lit:0,bumpScale:1},.1,.1,'#ffd9a0');await rest()
  K.jgl=pic(1.3,5.2,{ppm:lite?60:100,seed:94},P=>P.glass(0,0,1.3,5.2,{tint:['#3a679f','#a3c6ea'],mull:[1,3],bar:.06,frame:'#726a60',shade:.12}),{cells:[1,2],lit:.4,glass:1},.1,.1,'#ffe0b0');await rest()
  K.jms=pic(2.6,3.4,{ppm:lite?80:130,seed:95},P=>{P.rect(0,0,2.6,3.4,'#6a4734',.7);P.screen(.16,.16,2.28,.95,'#8a5f45',{step:.2,bar:.05,back:'#2a1911'});P.screen(.16,1.3,2.28,1.5,'#8a5f45',{step:.3,bar:.05,back:'#33261f'});P.rect(0,2.95,2.6,.45,'#5a3a29',.8)},{cells:[1,1],lit:.45},.1,.12,'#ffca86');await rest()
  K.jst2=pic(1.8,1.8,{ppm:lite?80:130,seed:96},P=>P.screen(0,0,1.8,1.8,'#d8cab1',{step:.45,bar:.09,back:'#8a7a63'}),{lit:0,bumpScale:2},.1,.25,'#ffd9a0');await rest()
  const W=7.2,h=W/2
  // a pointed arch: points from one springing to the other, d metres outside the opening
  const curve=(r,y,c,d,n)=>{const q=r+c,A=acos(c/q),o=[];for(let i=0;i<=n;i++){const a=A*i/n;o.push([q*cos(a)-c+cos(a)*d,y+q*sin(a)+sin(a)*d])}const m=o.slice(0,-1).reverse();const top=[0,o[n][1]+d*.18];o[n]=top;return [...o,...m.map(([x,y])=>[-x,y])]}
  const ground=m=>{const r=2.35,y=3.3,c=.9,n=lite?6:9,P=curve(r,y,c,0,n),Q=curve(r,y,c,.62,n),top=7.3
   for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],A=Q[i],B=Q[i+1];m.quad('jst',[a[0],a[1],0],[b[0],b[1],0],[b[0],top,0],[a[0],top,0],[0,0,1],[1,1,1],[a,b,[b[0],top],[a[0],top]].map(([u,v])=>[u/7.2,v/7.2]))
    m.quad('plain',[a[0],a[1],.1],[A[0],A[1],.1],[B[0],B[1],.1],[b[0],b[1],.1],[0,0,1],i%2?grey:pale);const X=(A[0]+B[0])/2,Y=(A[1]+B[1])/2-y;m.quad('plain',[A[0],A[1],.1],[A[0],A[1],0],[B[0],B[1],0],[B[0],B[1],.1],[X,max(.2,Y),0],pale);m.quad('plain',[a[0],a[1],.1],[b[0],b[1],.1],[b[0],b[1],-1.1],[a[0],a[1],-1.1],[-X,-max(.2,Y),0],cr.map(v=>v*.62))}
   for(const s of [-1,1]){const x=s*r,X=s*h,a=min(x,X),b=max(x,X);m.quad('jst',[a,0,0],[b,0,0],[b,top,0],[a,top,0],[0,0,1],[1,1,1],[[a/7.2,0],[b/7.2,0],[b/7.2,top/7.2],[a/7.2,top/7.2]]);m.quad('plain',[x,0,.1],[x,0,-1.1],[x,y,-1.1],[x,y,.1],[-s,0,0],cr.map(v=>v*.7))
    m.box('plain',s*(r+.42)-.36,0,-.05,s*(r+.42)+.36,.42,.5,grey);m.prism('plain',s*(r+.42),.24,[[.27,.42],[.2,.55],[.185,2.75],[.28,2.86],[.24,2.95],[.33,3.24],[.33,3.34]],lite?7:10,rgb('#a89a86'))}
   // a shop front deep in the shade
   m.quad('shop',[-r-.1,0,-1.1],[r+.1,0,-1.1],[r+.1,6.7,-1.1],[-r-.1,6.7,-1.1],[0,0,1],[1,1,1],[[0,0],[1,0],[1,.86],[0,.86]])
   // carved panel, smooth band, moulding
   m.box('plain',-h,top,-.2,h,top+.22,.3,pale);m.quad('jst2',[-h,7.52,.02],[h,7.52,.02],[h,8.9,.02],[-h,8.9,.02],[0,0,1],[1,1,1],[[0,0],[4,0],[4,.77],[0,.77]]);m.box('plain',-h,8.9,-.2,h,9.15,.42,pale);m.box('plain',-h,9.15,-.2,h,10.7,.24,cr);m.box('plain',-h,10.7,-.2,h,10.95,.5,pale)}
  // the crossing arches over the band, in front of dark glass
  const lace=m=>{m.quad('jgl',[-h,10.95,-.5],[h,10.95,-.5],[h,15.6,-.5],[-h,15.6,-.5],[0,0,1],[.5,.55,.62],[[0,0],[5,0],[5,.9],[0,.9]]);const n=lite?6:9;for(const [x,R] of [[-h,2.4],[-h/2,2.4],[0,2.4],[h/2,2.4],[h,2.4],[-h/4*3,1.35],[-h/4,1.35],[h/4,1.35],[h/4*3,1.35]]){const y=R>2?11.75:11.05,A=curve(R,y,1,0,n),B=curve(R,y,1,.2,n);A.unshift([R,10.95]);B.unshift([R+.2,10.95]);A.push([-R,10.95]);B.push([-R-.2,10.95]);const z=R>2?.22:.1;for(let i=0;i+1<A.length;i++){const p=[A[i],B[i],B[i+1],A[i+1]].map(([u,v])=>[u+x,v]);if(p.some(q=>q[0]<-h-.02||q[0]>h+.02))continue;m.quad('plain',...p.map(q=>[...q,z]),[0,0,1],pale);m.quad('plain',[...p[1],z],[...p[1],-.3],[...p[2],-.3],[...p[2],z],[(p[1][0]+p[2][0])/2-x,1,0],cr);m.quad('plain',[...p[0],z],[...p[3],z],[...p[3],-.3],[...p[0],-.3],[x-(p[1][0]+p[2][0])/2,-1,0],cr.map(v=>v*.6))}}
   m.box('plain',-h,15.6,-.5,h,16.1,.42,pale)}
  const stone=(m,x0,y0,x1,y1,z=0)=>m.quad('jst',[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[0,0,1],[1,1,1],[[x0/7.2,y0/7.2],[x1/7.2,y0/7.2],[x1/7.2,y1/7.2],[x0/7.2,y1/7.2]]),crown=m=>{m.box('plain',-h,38.3,-.4,h,38.8,.35,pale);m.box('plain',-h,38.8,-.4,h,40.1,.65,cr);m.box('plain',-h,40.1,-.4,h,40.4,.85,pale)}
  // upper floors: tall blue glass between piers
  const glass=S3.maker();ground(glass);lace(glass);{const y0=16.1,y1=37.2,w=1.3,c=[-2.55,-.85,.85,2.55];for(const x of c){glass.quad('jgl',[x-w/2,y0,-.45],[x+w/2,y0,-.45],[x+w/2,y1,-.45],[x-w/2,y1,-.45],[0,0,1],[1,1,1],[[0,0],[1,0],[1,4],[0,4]]);for(const s of [-1,1])glass.quad('plain',[x+s*w/2,y0,0],[x+s*w/2,y0,-.45],[x+s*w/2,y1,-.45],[x+s*w/2,y1,0],[-s,0,0],cr.map(v=>v*.75))}
   for(const [a,b] of [[-h,-3.2],[-1.9,-1.5],[-.2,.2],[1.5,1.9],[3.2,h]])stone(glass,a,y0,b,y1);glass.box('plain',-h,16.1,0,-3.3,37.2,.22,pale);stone(glass,-h,y1,h,38.3);crown(glass)}
  await rest()
  // upper floors: stone with brown wooden bays that stand out from it
  const wood=S3.maker();ground(wood);for(const s of [-1,1]){const x=s*1.8;wood.quad('jgl',[x-.9,11.6,-.35],[x+.9,11.6,-.35],[x+.9,14.9,-.35],[x-.9,14.9,-.35],[0,0,1],[.8,.85,.9],[[0,0],[1,0],[1,.6],[0,.6]]);wood.quad('plain',[x-.9,11.6,0],[x+.9,11.6,0],[x+.9,11.6,-.35],[x-.9,11.6,-.35],[0,1,0],pale);for(const q of [-1,1])wood.quad('plain',[x+q*.9,11.6,0],[x+q*.9,11.6,-.35],[x+q*.9,14.9,-.35],[x+q*.9,14.9,0],[-q,0,0],cr.map(v=>v*.7))}
  for(const [a,b] of [[-h,-2.7],[-.9,.9],[2.7,h]])stone(wood,a,10.95,b,38.3);for(const s of [-1,1]){const a=min(s*.9,s*2.7),b=max(s*.9,s*2.7);stone(wood,a,10.95,b,11.6);stone(wood,a,14.9,b,38.3);for(let f=0;f<3;f++){const x=s*1.8,y=16.6+f*7.1,w=1.3,z=.95,H=6.2;for(let q=0;q<2;q++){const Y=y+q*H/2;wood.quad('jms',[x-w,Y,z],[x+w,Y,z],[x+w,Y+H/2,z],[x-w,Y+H/2,z],[0,0,1]);for(const e of [-1,1])wood.quad('jms',[x+e*w,Y,z],[x+e*w,Y,0],[x+e*w,Y+H/2,0],[x+e*w,Y+H/2,z],[e,0,0],[.8,.8,.8],[[0,0],[.4,0],[.4,1],[0,1]])}wood.box('plain',x-w-.12,y+H,0,x+w+.12,y+H+.22,z+.14,br);wood.box('plain',x-w-.08,y-.2,0,x+w+.08,y,z+.1,br);for(const e of [-.8,.8])wood.box('plain',x+e-.12,y-.75,0,x+e+.12,y-.2,z*.6,br)}}crown(wood)
  await rest()
  const A=[],B=[],C=[];let i=0;for(const S of front.blocks){for(const e of S){const n=max(1,round(e.l/W)),s=e.l/n/W,r=atan2(-(e.a[1]-e.c[1]),e.a[0]-e.c[0]);for(let q=0;q<n;q++,i++){const t=(q+.5)/n;(i%5<3?A:B).push(at(e.c[0]+(e.a[0]-e.c[0])*t+e.n[0]*.06,0,e.c[1]+(e.a[1]-e.c[1])*t+e.n[1]*.06,r,s,1,1))}}for(const p of [S[0].a,...S.map(e=>e.c)])C.push(at(p[0],0,p[1],.3))}
  const O={shadow:true};S3.put(T,G,glass,K,A,O);await rest();S3.put(T,G,wood,K,B,O);await rest()
  // the corners, where two fronts meet
  {const m=S3.maker();m.prism('jst',0,0,[[1.05,0],[1.05,.9],[.8,1],[.8,39.6],[1.1,39.8],[1.1,40.6]],8,[.96,.93,.86]);S3.put(T,G,m,K,C,O)}
  // drums of stone along the middle of the street
  {const m=S3.maker(),c=rgb('#d6c8aa');m.box('plain',-.41,0,-.41,.41,.12,.41,c.map(v=>v*.8));m.prism('plain',0,0,[[.37,.13],[.36,.55],[.33,.57],[.33,.61],[.37,.63],[.37,.76],[.33,.79],[.01,.8]],lite?10:16,c);S3.put(T,G,m,K,along(MID,2.7,1.2).filter(p=>p[1]<420).map(([x,z,r],i)=>at(x,0,z,r+sin(i*9)*.1)),O)}
  // dark lamp posts with a gilded pattern, and thin masts with two arms between them
  {K.jpole=pic(1,1.2,{ppm:lite?90:150,seed:97},P=>{P.rect(0,0,1,1.2,'#26252a',.45,.4,0);P.screen(0,.05,1,1.1,'#c2a362',{step:.55,bar:.05,back:'#2c2c33'})},{lit:0},.08,.1);const m=S3.maker(),d=rgb('#35343a');m.box('plain',-.42,0,-.42,.42,.22,.42,rgb('#57524c'));m.prism('jpole',0,0,[[.2,.22],[.2,2.3]],8,[1,1,1]);m.prism('plain',0,0,[[.22,2.3],[.13,2.45],[.11,9.3],[.2,9.4],[.2,10.3],[.05,10.5]],8,d);for(const y of [4.4,6.6])m.prism('jpole',0,0,[[.145,y],[.145,y+.8]],8,[1,1,1]);for(const s of [-1,1]){m.box('plain',min(0,s*1.7),9.75,-.05,max(0,s*1.7),9.87,.05,d);for(const q of [.95,1.75]){m.box('plain',s*q-.27,9.68,-.2,s*q+.27,9.82,.2,d);m.quad('lamp',[s*q-.23,9.67,-.16],[s*q+.23,9.67,-.16],[s*q+.23,9.67,.16],[s*q-.23,9.67,.16],[0,-1,0],[1,1,1])}}
   const P=along(MID,34,14).filter(p=>p[1]<425);S3.put(T,G,m,K,P.map(([x,z,r])=>at(x,0,z,r+PI/2)),O)
   // at night: a glow round each lamp head and a warm pool of light on the paving
   const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.42)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64);const map=new T.CanvasTexture(c),o={map,color:'#ffdca8',transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,opacity:0},v=[]
   for(const [a,b,r] of P)for(const s of [-1.35,1.35])v.push(a-sin(r)*s,9.6,b-cos(r)*s)
   const halo=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3)),new T.PointsMaterial({...o,size:2.6,sizeAttenuation:true})),pool=new T.InstancedMesh(new T.PlaneGeometry(26,26).rotateX(-PI/2),new T.MeshBasicMaterial({...o,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),P.length),M=new T.Matrix4()
   P.forEach(([a,b],i)=>pool.setMatrixAt(i,M.makeTranslation(a,.06,b)));pool.computeBoundingSphere();for(const a of [halo,pool]){a.userData.air=true;a.visible=false;G.add(a)}
   const day=K.jgl.color.clone();G.userData.night=n=>{K.jgl.color.copy(day).multiplyScalar(1-.62*n);halo.visible=pool.visible=n>.03;halo.material.opacity=.9*n;pool.material.opacity=.34*n}
   const n=S3.maker(),g=rgb('#8d9193');n.prism('plain',0,0,[[.2,0],[.2,.3],[.1,.4],[.05,13.6],[.02,15.4]],6,g);for(const s of [-1,1])for(let i=0;i<8;i++){const f=t=>[s*t*3,13+sin(t*2.2)*.75-t*.35],a=f(i/8),b=f((i+1)/8);n.quad('plain',[a[0],a[1],.03],[b[0],b[1],.03],[b[0],b[1]+.07,.03],[a[0],a[1]+.07,.03],[0,0,1],g);n.quad('plain',[a[0],a[1],-.03],[b[0],b[1],-.03],[b[0],b[1]+.07,-.03],[a[0],a[1]+.07,-.03],[0,0,-1],g)}S3.put(T,G,n,K,along(MID,34,31).filter(p=>p[1]<425).map(([x,z,r])=>at(x,0,z,r+PI/2)),O)}
  await rest()
  // green bins beside some of the drums
  {const m=S3.maker(),g=rgb('#93e04a'),v=(x,y,z)=>[x*(.24+y*.06)/.3,y,z*(.27+y*.09)/.33],t=1.02;for(const [a,b,n] of [[[-.3,.33],[.3,.33],[0,0,1]],[[.3,.33],[.3,-.33],[1,0,0]],[[.3,-.33],[-.3,-.33],[0,0,-1]],[[-.3,-.33],[-.3,.33],[-1,0,0]]])m.quad('plain',v(a[0],.09,a[1]),v(b[0],.09,b[1]),v(b[0],t,b[1]),v(a[0],t,a[1]),n,g);m.box('plain',-.34,t,-.42,.34,t+.07,.42,g.map(v=>v*.85));m.box('plain',-.3,t,-.5,.3,t+.05,-.4,g);for(const s of [-1,1])m.box('plain',s*.27-.04,0,-.4,s*.27+.04,.2,-.2,dk);const P=along(side(MID,.95),41,20).filter(p=>p[1]<410);S3.put(T,G,m,K,P.map(([x,z,r],i)=>at(x,0,z,r+PI/2+sin(i*5)*.3)),O);for(const [x,z] of P)S3.solid(T,land,x,z,.7,1.1,.8)}
  // palms on the west pavement, their trunks wrapped in white cords of lights
  {const P=[];let q=0;for(const S of front.blocks)for(const e of S)for(let t=9;t<e.l-5;t+=21){const u=t/e.l,x=e.a[0]+(e.c[0]-e.a[0])*u+e.n[0]*4.4,z=e.a[1]+(e.c[1]-e.a[1])*u+e.n[1]*4.4;if(z<425&&z>128&&hypot(x+425,z-165)>7)P.push(at(x,0,z,q++*1.7))}S3.put(T,G,S3.palm(7.2),S3.leaves(T,kit),P,{air:['frond']});const m=S3.maker();for(let i=0;i<(lite?14:26);i++)m.prism('white',0,0,[[.225,.9+i*3.9/(lite?14:26)],[.225,.98+i*3.9/(lite?14:26)]],7,[1,1,1]);S3.put(T,G,m,K,P,{air:true,shadow:false})}
  await rest()
  // the street ends for now at the two decks that cross it (their place is from the map, their look is approximate) and a row of plastic barriers
  {const m=S3.maker(),c=rgb('#b9b1a3'),d=rgb('#a29a8c'),Y=6.4;for(const L of [[[-388,434],[-372,435],[-346,437],[-316,443],[-289,455],[-254,487]],[[-388,417.5],[-373,419],[-346,422],[-309,428],[-277,442],[-252,462]]]){const ring=w=>k.prep([...side(L,w),...side(L,-w).reverse()]),A=ring(5.2),B=ring(4.9);k.wall(m,'plain',A,Y-.9,Y+1.1,{size:[4,4],col:c});k.cap(m,'plain',A,Y-.9,d,1);k.cap(m,'plain',B,Y+.1,rgb('#5b5c5e'));k.ledge(m,'plain',A,Y+1.02,Y+1.16,.12,c);for(const [x,z] of [...along(side(L,2.6),24,25),...along(side(L,-2.6),24,25)]){m.prism('plain',x,z,[[.62,0],[.62,Y-1.7],[1.15,Y-.95]],lite?8:12,d)}}
   const b=S3.maker(),w=.74;for(const [y0,y1,a,e] of [[0,.22,.27,.27],[.22,.42,.27,.13],[.42,.92,.13,.1]]){for(const s of [-1,1])b.quad('plain',[-w,y0,s*a],[w,y0,s*a],[w,y1,s*e],[-w,y1,s*e],[0,.25,s],[1,1,1]);for(const s of [-1,1])b.quad('plain',[s*w,y0,a],[s*w,y0,-a],[s*w,y1,-e],[s*w,y1,e],[s,0,0],[.85,.85,.85])}b.quad('plain',[-w,.92,.1],[w,.92,.1],[w,.92,-.1],[-w,.92,-.1],[0,1,0],[1,1,1])
   const red=S3.maker(),white=S3.maker(),tint=(to,q)=>{const o=b.out(T).plain,col=o.attributes.color;for(let i=0;i<col.count;i++)col.setXYZ(i,col.getX(i)*q[0],col.getY(i)*q[1],col.getZ(i)*q[2]);return o},P=[[],[]];for(let i=0,x=-381;x<-337;x+=1.62,i++)P[i%2].push(at(x,0,402+sin(i*7)*.06,sin(i*3)*.04));[rgb('#a3343c'),rgb('#e4e2dc')].forEach((q,i)=>{const a=new T.InstancedMesh(tint(null,q),K.plain,P[i].length);P[i].forEach((M,j)=>a.setMatrixAt(j,M));a.castShadow=a.receiveShadow=true;a.userData.air=true;a.computeBoundingSphere();G.add(a)});k.show(m,G,O)}
  await rest();land.add(G);return G}
 return {BLOCKS,MID,mine,lines,first,detail,along}
})()
