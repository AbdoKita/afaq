'use strict'
// Makkah, station 1: from the end of Ibrahim al-Khalil street across the western square to King Fahd gate, at real size.
// Map metres are used as they are (x east, z south of the Kaaba); the whole map is moved so that the middle of the walk becomes 0,0.
globalThis.WORLD??={};(()=>{
 const O=[-340,95],dusk=()=>streets3d.evening({L,K,U,S,tau});let map
 WORLD['makkah-streets']={
 load:()=>Promise.all([haram3d.load,makkahSculpt.load(),map||fetch('places/makkah-streets/map.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(j=>map=j)]),
 build(T,R,g){
  const {PI,sin,cos,abs,min,max,hypot,round,atan2}=Math,S3=streets3d,root=new T.Group(),kit=haram3d.kit(T,R),small=min(innerWidth,innerHeight)<600,M=map.marks;g.add(root)
  let flatRoof=[];const land=new T.Group(),wide=root.userData.wide=new T.Group(),far=new T.Group();land.position.set(-O[0],0,-O[1]);far.position.copy(land.position);root.add(land,wide);wide.add(far)
  const k=makkah3d(T,kit,root,far),{K,rgb,prep,at,bar,grow,wall,cap,ledge,show}=k,loc=p=>[p[0]-O[0],p[1]-O[1]],WHITE=rgb('#e9e5da')

  /* seen in the photographs of March 2026: cars along the west side at the end of the street, and a palm on that pavement */
  S3.cars(T,root,kit,S3.parked(map,O,r=>r.p.some(p=>abs(p[0]+444)<2&&abs(p[1]-107)<2)&&{sides:[1],w:10},{keep:.75,within:(x,z)=>z>-8&&z<62}))
  S3.put(T,root,S3.palm(7.5),S3.leaves(T,kit),[at(-425-O[0],0,165-O[1])],{air:['frond']})

  /* landmarks */
  const time=k.clock(M.ajyad,far);k.safwa([[M.safwa[0],125],[M.safwa[1],112]],far);k.makkahTowers([[M.towers[0],25,90],[M.towers[1],25,85],[M.towers[2],25,85],[M.towers[3],25,90]],M.millennium,far)
  k.dar(M.dar,land)
  const G=[[-227.6,123.2],[-208.8,151.7]],gr=atan2(-.833,.553)
  // the gate a visitor walks up to, with its two minarets: sculpted. The far ones keep the light drawing
  const Z=makkahSculpt.kit(T,kit,k),near=[at(-222.6,0,140.2,gr)],pair=G.flatMap(([x,z])=>[0,1,2,3].map(q=>at(x,0,z,gr+q*PI/2))),tops=G.map(([x,z])=>at(x,0,z,gr))
  k.haramWall(prep(M.wall),land,e=>{const x=(e.a[0]+e.c[0])/2,z=(e.a[1]+e.c[1])/2;return x<-202&&z>111&&z<159&&hypot(x+218,z-137)<25||e.l>150/* the line that closes the outline runs over the roofs */},Z)
  k.bases([[-53.1,150.4,.1],[-17.5,157.7,.1]],land);Z.put(land,'gate',near);Z.put(land,'minaret',pair);Z.put(land,'fin',tops);Z.mirror(land,'gate_far',near);Z.mirror(land,'minaret_far',pair)
  {const f=(x,z)=>at(-222.6+x*cos(gr)+z*sin(gr),7.4,140.2-x*sin(gr)+z*cos(gr),gr);Z.lantern(land,[f(-4.85,-3),f(0,-3),f(4.85,-3),f(-4.85,-12),f(0,-12),f(4.85,-12)])}
  // Umrah gate: the same design half as large again (four photographs agree: tips near 135 m)
  const U=[[-157.5,-52.2],[-164.9,-17.6]],ur=atan2(-.978,-.209);Z.put(land,'gate',[at(-168.5,0,-36.5,ur,1.5,1.5,1.5)])
  // closed doors at the back of its porch: this gate is not walked through
  {k.K.udoor=k.pic(4.6,12,{ppm:60,seed:66},Q=>{Q.rect(0,0,4.6,12,'#4a4038',.5);Q.rect(.45,0,3.7,6.6,'#2e2016',.4,.4,0);for(const x of [.6,2.35]){Q.rect(x,.12,1.65,6.2,'#6b4c28',.6,.4,0);Q.screen(x+.12,.3,1.41,5.8,'#c09a55',{step:.47,bar:.06,back:'#4d3519'})}Q.arch(.45,7,3.7,3.6,1.8,'#6f6152',.8);Q.screen(.75,7.2,3.1,3,'#b08c4e',{step:.4,bar:.07,rise:1.5,back:'#20160e'})},{lit:0},.08,.6,'#ffdca0')
   const q=S3.maker();q.quad('udoor',[-7,0,-5],[7,0,-5],[7,12,-5],[-7,12,-5],[0,0,1],[1,1,1],[[0,0],[3,0],[3,1],[0,1]]);for(const e of [-1,1])q.quad('plain',[e*7,0,-.8],[e*7,0,-5],[e*7,12,-5],[e*7,12,-.8],[-e,0,0],rgb('#5b534b'));q.quad('plain',[-7,12,-.8],[7,12,-.8],[7,12,-5],[-7,12,-5],[0,-1,0],rgb('#4a423a'));S3.put(T,land,q,k.K,[at(-168.5,0,-36.5,ur,1.5,1.5,1.5)],{air:true,shadow:false})}
  const older=[[-53.1,150.4],[-17.5,157.7],[108.7,98.4],[12.9,-164.2],[47.2,-157]];
  // all of them from the same sculpted shaft, lighter for those that stand far away
  const spots=[...older.map(p=>[...p,gr,1,1,1]),...U.map(p=>[...p,ur,1.5,1.5,1.5]),[-355.7,-121.3,.2,1.5,1.53,1.5],[25.7,-374.1,.2,1.5,1.53,1.5],[-272,-141,.2,.9,.9,.9]];Z.put(land,'minaret_mid',spots.flatMap(([x,z,r,...q])=>[0,1,2,3].map(i=>at(x,0,z,r+i*PI/2,...q))));Z.put(land,'fin',spots.map(([x,z,r,...q])=>at(x,0,z,r,...q)))
  k.expansion(prep(M.expansion),land)
  // the older halls behind, only their roofs and backs are ever seen
  {const m=S3.maker(),Q=grow(prep(M.old),-9.5);// the hall behind King Fahd gate passes through this wall: over it only
   const mid=([x,z])=>[(x+222.6)*cos(gr)-(z-140.2)*sin(gr),(x+222.6)*sin(gr)+(z-140.2)*cos(gr)],front=e=>{const a=mid(e.a),c=mid(e.c);return abs(a[1])<16&&abs(c[1])<16&&min(a[0],c[0])<7&&max(a[0],c[0])>-7};wall(m,'mar',Q,0,20.5,{only:e=>!front(e)});wall(m,'mar',Q,9.9,20.5,{only:front});show(m,land,{shadow:true});const q=S3.maker();cap(q,'plain',Q,20.5,rgb('#c9c4b8'));flatRoof=show(q,land,{shadow:true})}

  /* ordinary buildings from the map, with the shared kit */
  S3.style('jabal',{wall:'#cdb893',trim:'#e0cfab',win:[1.7,2],glass:['#2f3f48','#7c949c'],kind:'pair',base:9,floor:3.6})
  const front=makkahRoad.first(T,S3,k,land,map)
  const CT=S3.city(T,kit,root,{map:{...map,buildings:map.buildings.filter(b=>!makkahRoad.mine(b))},origin:O,route:[[-424,100],[-370,65],[-335,126],[-267,101]],near:95,height:[26,44],look:b=>{const h=b.h||0;return {style:h>=80||b.from?'jabal':['beige','pale','sand'][abs(b.id)%3]}}});wide.add(CT.far);for(const n in CT.mats)k.fix(CT.mats[n],.1,.06,'#ffd9a8')

  /* ground: white marble of the square, dark pavers of the street */
  const stone=(cw,ch,seed)=>{const p=S3.paint(T,14.4,14.4,{ppm:small?71:100,max:small?1024:1440,seed},P=>{P.rect(0,0,14.4,14.4,'#bcc0c3',.6,.12,0);const {C,rnd}=P,nx=round(14.4/cw),ny=round(14.4/ch);for(let j=0;j<ny;j++)for(let i=0;i<=nx;i++){const x=(i-(j%2?.5:0))*cw,y=j*ch,v=rnd();P.rect(x,y,cw,ch,v<.5?`rgba(172,178,184,${rnd()*.4})`:v<.6?`rgba(196,190,182,${rnd()*.22})`:`rgba(202,205,207,${rnd()*.5})`,.6,.07+rnd()*.12,0);if(v<.4){C.strokeStyle=`rgba(150,155,163,${rnd()*.16})`;C.lineWidth=.02+rnd()*.06;C.beginPath();C.moveTo(x,y+rnd()*ch);C.lineTo(x+cw,y+rnd()*ch);C.stroke()}}
   const t=max(.009,P.px*.55);for(let j=0;j<ny;j++){P.rect(0,j*ch-t/2,14.4,t,'#6c7075',.3,.5,0);for(let i=0;i<=nx;i++)P.rect((i-(j%2?.5:0))*cw-t/2,j*ch,t,ch,'#6c7075',.3,.5,0)}P.rect(0,0,14.4,.03,'#45474c',.55,.3,0);P.rect(0,0,.03,14.4,'#45474c',.55,.3,0)})
   for(const x of [p.map,p.data]){x.center.set(0,0);x.rotation=-.27;x.anisotropy=16}return k.fix(S3.surface(T,kit,p,{lit:0,envMapIntensity:1.35,bumpScale:.2}),.1,.1,'#eef6ff')}
  const marb=stone(.6,.6,51),long=stone(1.44,.6,52)
  const pav=S3.paint(T,4,4,{ppm:128,seed:53},P=>P.stone(0,0,4,4,.4,.2,'#77756f','rgba(30,28,26,.4)',.09,1)),pave=k.fix(S3.surface(T,kit,pav,{lit:0}),.1,.3,'#ffdfb4'),asp=S3.paint(T,6,6,{ppm:80,seed:55},P=>{P.rect(0,0,6,6,'#55534f',.5,.95);P.grain(2600,.16)}),asph=k.fix(S3.surface(T,kit,asp,{lit:0}),.1,.22,'#ffdfb4'),con=S3.paint(T,8,8,{ppm:60,seed:57},P=>{P.stone(0,0,8,8,2,2,'#a79c8a','rgba(60,50,40,.25)',.05);P.grain(500)}),base=k.fix(S3.surface(T,kit,con,{lit:0}),.1,.2,'#ffdfb4')
  const line=k.flat({roughness:.7},.1,.2),GR=S3.ground(T,kit,root,700);GR.layer('asph',asph).layer('pave',pave).layer('marb',marb).layer('long',long).layer('dark',k.flat({roughness:.25},.1,.2)).layer('line',line)
  S3.roads(GR,map,O,r=>r.bridge?false:{mat:'asph',size:6,w:({motorway:14,trunk:12,primary:10,secondary:9,residential:7})[r.kind]})
  GR.area('pave',[[-470,75],[-424,50],[-405,60],[-400,125],[-364,232],[-361,262],[-351,345],[-343,432],[-368,432],[-374,404],[-384,356],[-384,345],[-391,308],[-396,262]].map(loc),[],4);GR.area('marb',prep(M.plaza).map(loc),[],14.4);GR.area('long',[[-309,90],[-309,128],[-262,170],[-222,142],[-236,60],[-262,64]].map(loc),[],14.4)
  // the seam between street and square
  const seam=[[-416.5,92],[-412.5,77],[-409,58]].map(loc);GR.strip('dark',seam,.55,4,rgb('#3b3a3d'));makkahRoad.lines(GR,loc,rgb)
  GR.done(base,8)
  /* things that stand in the square */
  const P=S3.maker(),put=(m,L,o)=>S3.put(T,land,m,K,L,{air:true,...o}),solid=(x,z,w,h,d,r=0,y=0)=>S3.solid(T,land,x,z,w,h,d,r,y)
  K.glassy=new T.MeshStandardMaterial({color:'#7f9691',transparent:true,opacity:.5,roughness:.1,metalness:.1,side:T.DoubleSide,depthWrite:false,envMap:kit.mat({}).envMap});K.white=k.flat({roughness:.35,envMapIntensity:.8},.1,.2,'#eef6ff')
  K.cool=k.pic(4,2,{ppm:120,seed:61},Q=>{Q.rect(0,0,4,2,'#e6e4df',.6,.3,0);for(let i=0;i<4;i++){Q.rect(i,0,1,2,`rgba(${i%2?'205,208,212':'250,248,244'},.5)`,.6,.28,0);for(let q=0;q<9;q++){const y=Q.rnd()*2,e=y+(Q.rnd()-.5)*.35;Q.C.strokeStyle=`rgba(150,155,162,${Q.rnd()*.14})`;Q.C.lineWidth=.02+Q.rnd()*.09;Q.C.beginPath();Q.C.moveTo(i,y);Q.C.quadraticCurveTo(i+.5,(y+e)/2+(Q.rnd()-.5)*.25,i+1,e);Q.C.stroke()}Q.rect(i-.01,0,.02,2,'#8f9296',.3,.5,0)}},{lit:0},.1,.2,'#eef6ff')
  // eight-sided stairwells: marble below, glass above
  for(const r of M.octagons){const Q=prep(r);wall(P,'cool',Q,0,1.65,{size:[4,2]});ledge(P,'white',Q,1.55,1.7,.08,WHITE);ledge(P,'plain',Q,0,.16,.03,rgb('#6c6f73'));const I=grow(Q,-.35);wall(P,'cool',I,-0.1,1.65,{size:[4,2]});cap(P,'white',I,1.2,rgb('#8f8c86'));I.forEach((a,i)=>{const b=I[(i+1)%I.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/1.7)),h=[b[1]-a[1],0,a[0]-b[0]];P.quad('glassy',[a[0],1.7,a[1]],[b[0],1.7,b[1]],[b[0],2.75,b[1]],[a[0],2.75,a[1]],h,[1,1,1]);P.quad('white',[a[0],2.72,a[1]],[b[0],2.72,b[1]],[b[0],2.84,b[1]],[a[0],2.84,a[1]],h,rgb('#5f6a68'));for(let q=0;q<n;q++){const x=a[0]+(b[0]-a[0])*q/n,z=a[1]+(b[1]-a[1])*q/n;bar(P,x,1.6,z,.07,1.22,.07,rgb('#5f6a68'),'white')}});const c=Q.reduce((s,p)=>[s[0]+p[0]/Q.length,s[1]+p[1]/Q.length],[0,0]);solid(c[0],c[1],hypot(Q[0][0]-c[0],Q[0][1]-c[1])*1.8,3,hypot(Q[0][0]-c[0],Q[0][1]-c[1])*1.8,atan2(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1]))}
  // small service blocks
  // the first-aid post is drawn after a photograph of March 2026: pale panels, a dark foot, a brown carved cornice and one carved window. The washrooms stand where the map has them and borrow its look
  K.post=k.pic(8,3.6,{ppm:small?70:110,seed:62},Q=>{Q.stone(0,0,8,3.6,4,.72,'#b5a798','rgba(70,58,48,.55)',.03);Q.rect(0,0,8,.95,'#3b3734',.45);Q.rect(0,.95,8,.07,'#8c7d70',.8);Q.rect(5,1.15,1.15,1.75,'#7c5238',.8);Q.screen(5.1,1.25,.95,1.55,'#a87449',{step:.24,bar:.06,back:'#2c1c12'});Q.rect(1.6,2.35,.32,.14,'#e9c88a',.8);Q.rect(0,3,8,.6,'#56453a',.85);Q.screen(0,3.08,8,.4,'#7d6250',{step:.4,bar:.07,back:'#4a3023'});Q.rect(0,3.5,8,.1,'#665044',.95)},{lit:0},.1,.4,'#ffe6c4')
  for(const r of [...M.toilets,M.redcrescent]){const Q=prep(r);wall(P,'post',Q,0,3.6,{whole:1});ledge(P,'plain',Q,3.5,3.68,.16,rgb('#56453a'));for(const e of k.edges(Q))if(e.l>9){const f=(t,o)=>[e.a[0]+(e.c[0]-e.a[0])*(.5+t/e.l)+e.n[0]*o,e.a[1]+(e.c[1]-e.a[1])*(.5+t/e.l)+e.n[1]*o],q=(u,v,y,Y,c,o)=>P.quad('plain',...[[u,y],[v,y],[v,Y],[u,Y]].map(([t,y])=>{const a=f(t,o);return [a[0],y,a[1]]}),[e.n[0],0,e.n[1]],rgb(c));q(-.75,.75,0,2.75,'#4a4340',.05);q(-.62,.62,0,2.62,'#201e1d',.07)}cap(P,'white',Q,3.6,rgb('#a89f94'))}
  // the two larger service blocks south of Dar al-Tawhid: grey marble, dark foot, carved panels (height read from the videos)
  K.serv=k.pic(9,7,{ppm:small?56:80,seed:63},Q=>{Q.stone(0,0,9,7,1.5,.7,'#c3c5c6','rgba(90,96,104,.3)',.05);Q.rect(0,0,9,.55,'#2b2c30',.5);for(const x of [1.1,6.1]){Q.rect(x-.12,3.4,2.04,2.3,'#d6d7d6',.7);Q.screen(x,3.52,1.8,2.06,'#dfe0de',{step:.3,bar:.08,back:'#8b9095'})}Q.rect(3.7,.55,1.7,2.3,'#3a3c40',.3);Q.rect(0,6.5,9,.5,'#e4e3dd',.9)},{lit:0},.1,.4,'#eef6ff')
  for(const r of M.service){const Q=prep(r);wall(P,'serv',Q,0,7,{whole:1,only:e=>e.l>6});wall(P,'cool',Q,0,7,{size:[4,2],only:e=>e.l<=6});ledge(P,'plain',Q,0,.55,.03,rgb('#2b2c30'));ledge(P,'white',Q,6.7,7.15,.18,WHITE);cap(P,'white',Q,6.9,rgb('#c9c9c5'))}
  show(P,land,{shadow:true})
  // tall floodlight masts, white lamp posts, fans that spray a fine mist, barriers
  const mast=S3.maker(),st=rgb('#7d8286');mast.prism('plain',0,0,[[.42,0],[.42,.35],[.2,.4],[.1,20.6]],8,st);mast.loft('plain',[[.95,20.3],[1.05,20.45],[.95,20.6]].map(([r,y])=>t=>[r*sin(t),y,r*cos(t)]),16,st);for(let i=0;i<8;i++){const a=i*PI/4;mast.box('plain',1.05*sin(a)-.24,20.2,1.05*cos(a)-.24,1.05*sin(a)+.24,20.62,1.05*cos(a)+.24,rgb('#c9c9c6'));mast.quad('lamp',[1.05*sin(a)-.2,20.18,1.05*cos(a)-.2],[1.05*sin(a)+.2,20.18,1.05*cos(a)-.2],[1.05*sin(a)+.2,20.18,1.05*cos(a)+.2],[1.05*sin(a)-.2,20.18,1.05*cos(a)+.2],[0,-1,0],[1,1,1])}bar(mast,0,2.4,.24,.5,.9,.12,rgb('#26282c'))
  const MA=[[-257.6,112.9],[-262,60],[-300,38],[-345,-30],[-290,-40],[-246,192],[-290,165],[-300,212]];put(mast,MA.map(p=>at(p[0],0,p[1],gr)))
  const post=S3.maker();post.prism('white',0,0,[[.55,0],[.55,.3],[.42,.4],[.4,3.1],[.5,3.2],[.5,3.4],[.17,3.6],[.12,9.6]],8,WHITE);for(let i=0;i<4;i++){const a=i*PI/2,x=.85*sin(a),z=.85*cos(a);bar(post,x/2,9.35,z/2,abs(x)+.08,.1,abs(z)+.08,WHITE,'white');bar(post,x,9.3,z,.62,.22,.62,WHITE,'white');post.quad('lamp',[x-.26,9.28,z-.26],[x+.26,9.28,z-.26],[x+.26,9.28,z+.26],[x-.26,9.28,z+.26],[0,-1,0],[1,1,1])}
  const PO=[[-366.8,44.4],[-366.5,58.4],[-367.6,20.5],[-350,37.6],[-351.5,55.5],[-334,34],[-335,52],[-318,30],[-319,49],[-303,27],[-303,46],[-349,17],[-333,13],[-317,10],[-385,46],[-384,24],[-390,-22],[-366,-28],[-340,-24],[-315,-18],[-290,-4]];put(post,PO.map(p=>at(p[0],0,p[1],.19)))
  const fan=S3.maker(),dk=rgb('#55585a'),bl=rgb('#8c9092');fan.prism('white',0,0,[[.42,0],[.42,.7],[.34,.8]],4,WHITE);fan.prism('plain',0,0,[[.14,.7],[.12,4.7]],6,dk);fan.box('plain',-.8,4.55,-.09,.8,4.75,.09,dk);for(const s of [-1,1]){const X=s*.72,Y=5.65;fan.prism('plain',X,0,[[.07,4.7],[.07,5.1]],5,dk);for(const z of [-.22,.22])for(let i=0;i<20;i++){const f=(r,a)=>[X+r*sin(a),Y+r*cos(a),z],a=i*PI/10,b=(i+1)*PI/10;fan.quad('plain',f(.57,a),f(.57,b),f(.64,b),f(.64,a),[0,0,z],dk)}for(let i=0;i<20;i++){const f=(z,a)=>[X+sin(a)*.62,Y+cos(a)*.62,z],a=i*PI/10,b=(i+1)*PI/10;fan.quad('plain',f(-.22,a),f(-.22,b),f(.22,b),f(.22,a),[sin((a+b)/2),cos((a+b)/2),0],bl);fan.quad('plain',f(-.21,a),f(-.21,b),f(.21,b),f(.21,a),[-sin((a+b)/2),-cos((a+b)/2),0],dk)}for(let i=0;i<3;i++){const a=i*PI*2/3+.4,f=(r,q,z)=>[X+r*sin(a+q),Y+r*cos(a+q),z];for(const n of [-1,1])fan.quad('plain',f(.07,0,0),f(.52,-.12,.07),f(.54,.32,-.07),f(.12,.7,0),[0,0,n],rgb('#33363a'))}bar(fan,X,Y-.09,0,.18,.18,.3,dk);bar(fan,X,Y-.63,0,.05,1.26,.04,dk)}
  const FA=[[-320.2,112.2,-1.25],[-314.5,120.2,-1.25],[-311.8,130.5,-1.25],[-285,62,-1.9],[-264,76,-1.8],[-338,70,-1.6]];put(fan,FA.map(([x,z,r])=>at(x,0,z,r)))
  const br=S3.maker(),w=rgb('#c9ced4');for(const [x0,y0,x1,y1] of [[-.98,.2,.98,.38],[-.98,.86,.98,1.02],[-.98,.38,-.78,.86],[.78,.38,.98,.86],[-.4,.38,-.28,.86],[-.04,.38,.08,.86],[.32,.38,.44,.86],[-.7,.38,-.6,.86],[.6,.38,.68,.86]])br.box('white',x0,y0,-.045,x1,y1,.045,w);for(const x of [-.7,.7]){br.box('white',x-.17,0,-.3,x+.17,.07,.3,w);br.box('white',x-.13,.07,-.1,x+.13,.24,.1,w)}
  const BR=[],row=(...L)=>{for(let i=0;i+1<L.length;i++){const [a,b]=[L[i],L[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=round(l/2.06),r=atan2(-(b[1]-a[1]),b[0]-a[0]);for(let q=0;q<n;q++)BR.push(at(a[0]+(b[0]-a[0])*(q+.5)/n,0,a[1]+(b[1]-a[1])*(q+.5)/n,r+sin(q*7.3+i)*.05));solid((a[0]+b[0])/2,(a[1]+b[1])/2,l,1.1,.2,r)}}
  row([-399.5,77],[-396,75.6],[-369.7,70.1]);row([-398,59],[-386.7,51.5],[-372,47]);row([-385,124],[-360,117.5]);row([-332.5,120.6],[-328,119.2],[-314.5,114.6],[-303,110.4]);row([-315,127.7],[-311.4,137.5]);row([-297.5,121],[-282.7,115.7],[-262,108]);row([-292,99],[-270,88]);put(br,BR)
  const bo=S3.maker();bo.prism('plain',0,0,[[.24,0],[.24,.15],[.17,.2],[.17,.75],[.22,.8],[.2,.92],[.02,1]],8,rgb('#a8a296'));const BO=[];for(let i=0;i<13;i++)BO.push([-408.4-i*.62,57+i*3]);put(bo,BO.map(p=>at(p[0]-.5,0,p[1])))

  /* ridges east and west of the valley: rough shapes, not surveyed */
  const rock=k.fix(kit.mat({color:'#8f7a66',roughness:1,envMapIntensity:.25}),.22,.03),hill=(x,z,RX,RZ,h,s)=>{const b=new T.PlaneGeometry(2,2,small?40:60,small?40:60).rotateX(-PI/2),p=b.attributes.position,ao=[];for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),q=hypot(X,Z),f=(a,t)=>1-abs(sin(X*a+t+s)*cos(Z*a*.9-t+s*.7)),n=f(3.6,1)*.5+f(8,2)*.27+f(17,3)*.15+f(37,4)*.08,y=max(0,1-q)**1.1*(.45+n*.8);p.setXYZ(i,X*RX,y*h-(q>.96?3:0),Z*RZ);ao.push(.5+.5*n)}b.setAttribute('ao',new T.Float32BufferAttribute(ao,1));b.computeVertexNormals();const a=new T.Mesh(b,rock);a.position.set(...[x-O[0],-.3,z-O[1]]);a.userData.air=true;wide.add(a)}
  hill(520,60,260,420,150,1);hill(760,420,420,480,240,2.3);hill(300,820,420,300,170,4);hill(-1050,520,420,380,190,5.1);hill(-1120,-420,430,360,170,6.7);hill(420,-760,420,340,170,8.2)
  // the terrace of the clock tower, shown when somebody goes up (tower.js)
  makkahTop.floorOf(T,S3,land);root.userData.above={T,kit,k,land,wide,marks:M,hide:[...flatRoof,CT.far,...wide.children.filter(a=>a.material===rock)]}

  /* plain hidden walls: what the visitor cannot pass */
  const hedge=(L,h,t=1)=>{for(let i=0;i+1<L.length;i++){const [a,b]=[L[i],L[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]);if(l>.3)solid((a[0]+b[0])/2,(a[1]+b[1])/2,l,h,t,atan2(-(b[1]-a[1]),b[0]-a[0]))}}
  const D=prep(M.dar);hedge([...D,D[0]],70);{ // the outer wall, open where the three arches of the gate are
   const q=([x,z])=>[(x+222.6)*cos(gr)-(z-140.2)*sin(gr),(x+222.6)*sin(gr)+(z-140.2)*cos(gr)],W=M.wall,cut=i=>{const [a,b]=[W[i],W[(i+1)%W.length]].map(q);return abs(a[1])<14&&abs(b[1])<14&&min(a[0],b[0])<0&&max(a[0],b[0])>0};let run=[];for(let i=0;i<W.length-1;i++){run.push(W[i]);if(cut(i)){hedge(run,22);run=[]}}run.push(W[W.length-1]);hedge(run,22)
   const f=(x,z)=>[-222.6+x*cos(gr)+z*sin(gr),140.2-x*sin(gr)+z*cos(gr)],box=(x,z,w,d)=>{const p=f(x,z);solid(p[0],p[1],w,13,d,gr)};for(const s of [-1,1]){box(s*15.2,-3,15,9,);box(s*7.6,-12,1,12)}box(0,-17.3,16,1);for(const x of [-7.05,-2.43,2.43,7.05])box(x,.1,1.1,1.7);for(const x of [-6.9,-2.43,2.43,6.9])box(x,-7.7,1.2,1)}
  hedge(M.expansion,24);for(const r of [...M.towers,M.millennium]){const Q=grow(prep(r),4.5);hedge([...Q,Q[0]],22)}for(const r of [...M.toilets,M.redcrescent,...M.service])hedge([...r,r[0]],3.4);for(const [x,z] of [...G,...older])solid(x,z,11.8,34,11.8,gr);for(const [x,z] of U)solid(x,z,17.7,34,17.7,ur);for(const [x,z] of [...MA,...PO,...FA])solid(x,z,.9,6,.9);const A=prep(M.ajyad.podium);hedge([...A,A[0]],80)
  // the paving lies in layers. The top one is drawn first and marks its pixels, so nothing is painted under it
  root.traverse(o=>{const m=o.material;if(!o.isMesh||o.renderOrder<-40||o.renderOrder>-36||m.transparent)return;o.renderOrder=-76-o.renderOrder;m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=T.NotEqualStencilFunc;m.stencilZPass=T.ReplaceStencilOp})
  Z.seal(root.userData.ground);Z.mask(root,[M.plaza.map(loc),[[-309,90],[-309,128],[-262,170],[-222,142],[-236,60],[-262,64]].map(loc)],[...M.octagons,...M.service,...M.toilets,M.redcrescent].map(r=>r.map(loc)))
  {const q=([x,z])=>[-222.6+x*cos(gr)+z*sin(gr),140.2-x*sin(gr)+z*cos(gr)];Z.foot(land,[[-23,-8],[-23,-4.05],[-19.4,-.45],[-13.3,-.45],[-13.3,.95],[-7.05,.95]].map(q),3,.75);Z.foot(land,[[7.05,.95],[13.3,.95],[13.3,-.45],[19.4,-.45],[23,-4.05],[23,-8]].map(q),3,.75)}
  // the way in through King Fahd gate is written in place.json (doors) and walked by js/passage.js
  // the shadow box of the app is 216 m wide around the middle of a place and the gate stands outside it: let it follow the visitor in steps of 40 m
  const here=new T.Vector3(),spot=new T.Vector3(),follow=()=>{if(C[cur]?.id!=='makkah-streets')return;cam.getWorldPosition(here);root.worldToLocal(here);if(makkahTop.isHigh())spot.set(-O[0],0,-O[1]);else spot.set(max(-60,min(80,round((here.x+25)/40)*40)),0,max(-40,min(280,round(here.z/40)*40)));root.localToWorld(spot);spot.y=0;if(sun.target.position.distanceToSquared(spot)<1)return;sun.position.sub(sun.target.position).add(spot);sun.target.position.copy(spot);sun.target.updateMatrixWorld();R.shadowMap.needsUpdate=true}
  // the carved fronts and everything that stands in the street are made after the place has opened, one step in each frame
  const road=async()=>{const rest=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));for(let i=0;i<20;i++)await rest();const G=await makkahRoad.detail(T,S3,k,kit,land,front,rest);G.visible=false;for(const a of [...G.children]){await Promise.race([R.compileAsync(a,cam,S),new Promise(r=>setTimeout(r,400))]);await rest()}G.visible=true;front.plain.visible=false;await warm(rest);G.userData.night(S3.night.value);R.shadowMap.needsUpdate=true;root.userData.road=G}
  // the first drawing of a thing sends it to the graphics chip: done here little by little, inside a single point of the picture, and not at the moment the visitor turns to it
  const warm=async rest=>{const list=[];land.traverseVisible(a=>{if(a.isMesh&&a.frustumCulled)list.push(a)});for(let i=0;i<list.length;i+=5){if(mode!=='free'||C[cur]?.id!=='makkah-streets')return;const q=list.slice(i,i+5);for(const a of q)a.frustumCulled=false;R.setScissorTest(true);R.setScissor(0,0,1,1);R.render(S,cam);R.setScissorTest(false);for(const a of q)a.frustumCulled=true;await rest()}}
  // the name on top follows the visitor from the square into the street
  let count=0;const title=()=>{if(++count%20||mode!=='free'||C[cur]?.id!=='makkah-streets'||makkahTop.isHigh()||Go.tour)return;const x=Go.pos.x-O[0]*-1,z=Go.pos.z+O[1],in_=z>(title.on?118:124)&&x<(z<217?-360:-343),e=document.querySelector('#name span'),t=in_?'شارع إبراهيم الخليل':C[cur].n;title.on=in_;if(e&&e.textContent!==t)e.textContent=t}
  let started=false
  root.userData.tick=()=>{if(!started&&C[cur]?.id==='makkah-streets'&&mode==='free'){started=true;road().catch(e=>console.warn('road',e))};S3.hour(dusk());root.userData.road?.userData.night(S3.night.value);title();time();makkahTop.step(root);follow();Z.tick(cam,L,sun,here.y<30)}
  return root}}
})()
