'use strict'
// The Prophet's Mosque, close up: the prayer hall and the mist fans. Everything here is drawn by code; the light of the lamps is
// worked out once for every corner of the stone, so the hall glows without a single extra light to pay for on a phone.
globalThis.nabawi3d=(()=>{
 const {PI,sin,cos,abs,min,max,hypot,sqrt}=Math
 // a small mesh builder: faces are gathered by material, each face is turned towards `h`
 function maker(){const G={},g=m=>G[m]??={p:[],n:[],c:[],u:[],i:[]}
  const quad=(m,a,b,c,d,h,col=[1,1,1],uv)=>{const o=g(m),e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];let l=hypot(...n);if(l<1e-9){const q=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];n=[e[1]*q[2]-e[2]*q[1],e[2]*q[0]-e[0]*q[2],e[0]*q[1]-e[1]*q[0]];l=hypot(...n)||1}n=n.map(x=>x/l);const s=n[0]*h[0]+n[1]*h[1]+n[2]*h[2]<0?-1:1,k=o.p.length/3
   ;[a,b,c,d].forEach((v,j)=>{o.p.push(...v);o.n.push(n[0]*s,n[1]*s,n[2]*s);o.c.push(...(col[0].length?col[j]:col));o.u.push(...(uv?uv[j]:[.02,.02]))});s>0?o.i.push(k,k+1,k+2,k,k+2,k+3):o.i.push(k,k+2,k+1,k,k+3,k+2)}
  const box=(m,x0,y0,z0,x1,y1,z1,col,faces='xXyYzZ',uvs)=>{const U=[[0,0],[1,0],[1,1],[0,1]],q=(a,b,c,d,h)=>quad(m,a,b,c,d,h,col,uvs?U:null);for(const f of faces)f==='x'?q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]):f==='X'?q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[1,0,0]):f==='y'?q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]):f==='Y'?q([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,1,0]):f==='z'?q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-1]):q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1])}
  // rings of points joined smoothly: ring(j) gives [x,y,z] for a share of the turn
  const loft=(m,rings,seg,col,U=1,V=1)=>{const o=g(m),k=o.p.length/3,N=rings.length,P=rings.map(r=>Array.from({length:seg+1},(_,i)=>r(i/seg*2*PI)));for(let j=0;j<N;j++)for(let i=0;i<=seg;i++){const a=P[j][(i+seg-1)%seg],b=P[j][(i+1)%seg],c=P[max(0,j-1)][i],d=P[min(N-1,j+1)][i],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],n=[f[1]*e[2]-f[2]*e[1],f[2]*e[0]-f[0]*e[2],f[0]*e[1]-f[1]*e[0]],l=hypot(...n)||1;o.p.push(...P[j][i]);o.n.push(n[0]/l,n[1]/l,n[2]/l);o.c.push(...(typeof col==='function'?col(i/seg*2*PI,j):col[0].length?col[j]:col));o.u.push(i/seg*U,j/(N-1)*V)}
   for(let j=0;j<N-1;j++)for(let i=0;i<seg;i++){const a=k+j*(seg+1)+i,d=a+seg+1;o.i.push(a,d,a+1,a+1,d,d+1)}}
  const tube=(m,cx,cz,prof,seg,col,U,V)=>loft(m,prof.map(([r,y])=>t=>[cx+r*sin(t),y,cz+r*cos(t)]),seg,col,U,V)
  const bake=(m,f)=>{const o=G[m];if(o)for(let i=0;i<o.c.length;i+=3){const L=f(o.p[i],o.p[i+1],o.p[i+2],o.n[i],o.n[i+1],o.n[i+2]);o.c[i]*=L[0];o.c[i+1]*=L[1];o.c[i+2]*=L[2]}}
  const out=T=>Object.fromEntries(Object.entries(G).map(([m,o])=>{const b=new T.BufferGeometry(),F=(k,a,n)=>b.setAttribute(k,new T.Float32BufferAttribute(a,n));F('position',o.p,3);F('normal',o.n,3);F('color',o.c,3);F('uv',o.u,2);F('ao',new Float32Array(o.p.length/3).fill(1),1);b.setIndex(o.i);b.computeBoundingSphere();return [m,b]}))
  return {G,quad,box,loft,tube,bake,out}
 }
 const paint=(T,w,h,f,wrap=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
 const star=(g,x,y,R,r,n)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=i*PI/n,q=i%2?r:R;g.lineTo(x+q*sin(a),y-q*cos(a))}g.closePath()}
 let mats
 function materials(T,kit,tool){if(mats)return mats
  // cream stone with carved leaves: a flat corner of the picture serves every plain face
  const stone=paint(T,512,512,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);const leaf=(x,y,a,s)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(s*.5,-s*.3,s*.42,-s*.9,0,-s*1.2);g.bezierCurveTo(-s*.42,-s*.9,-s*.5,-s*.3,0,0);g.fillStyle='#efe7d8';g.fill();g.strokeStyle='#a89a82';g.lineWidth=3;g.stroke();g.beginPath();g.moveTo(0,-4);g.lineTo(0,-s);g.stroke();g.restore()}
   for(let y=0;y<2;y++)for(let x=0;x<2;x++){const X=128+x*256,Y=128+y*256;g.strokeStyle='#b5a78f';g.lineWidth=5;g.beginPath();g.arc(X,Y,96,0,2*PI);g.stroke();for(let i=0;i<8;i++)leaf(X,Y,i*PI/4,66);star(g,X,Y,26,13,8);g.fillStyle='#fff';g.fill();g.stroke();for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]])for(let k=-1;k<2;k++)leaf(X+a*118,Y+b*118,(a>0?-1:1)*(b>0?PI/4:PI*.75)+k*.7,46)}g.fillStyle='#fff';g.fillRect(0,w-26,26,26)})
  // grey stone panel: white lattice with a star in every lozenge
  const band=paint(T,512,256,(g,w,h)=>{g.fillStyle='#e9e2d5';g.fillRect(0,0,w,h);g.fillStyle='#8f98a3';g.fillRect(16,34,w-32,h-68);for(let i=0;i<2600;i++){g.fillStyle=i%2?'#7e8792':'#a5adb6';g.fillRect(16+(i*97)%(w-34),34+(i*61)%(h-70),2,2)}g.save();g.beginPath();g.rect(16,34,w-32,h-68);g.clip();g.strokeStyle='#f4efe5';g.lineWidth=9;for(let i=-1;i<6;i++){const x=16+i*96;g.beginPath();g.moveTo(x,34);g.lineTo(x+96,h-34);g.moveTo(x+96,34);g.lineTo(x,h-34);g.stroke()}g.restore();g.fillStyle='#fbf7ee';for(let i=0;i<5;i++){star(g,64+i*96,h/2,25,14,8);g.fill()}g.strokeStyle='#bdb29d';g.lineWidth=4;g.strokeRect(16,34,w-32,h-68);g.fillStyle='#c9bea9';g.fillRect(0,12,w,4);g.fillRect(0,h-16,w,4)})
  // pierced gilding of the capitals
  const gild=paint(T,512,256,(g,w,h)=>{g.fillStyle='#6f5a24';g.fillRect(0,0,w,h);g.strokeStyle='#ffe08a';g.lineCap='round';const curl=(x,y,s,d)=>{g.beginPath();for(let k=0;k<26;k++){const a=k*.36,r=s*(1-k/27);g.lineTo(x+d*r*cos(a),y+r*sin(a))}g.stroke()};for(let i=0;i<4;i++){const X=64+i*128;g.lineWidth=9;g.strokeRect(X-58,8,116,h-16);g.lineWidth=7;for(const d of [-1,1]){curl(X+d*26,70,24,d);curl(X+d*30,136,26,-d);curl(X+d*20,200,20,d)}g.beginPath();g.moveTo(X,h-14);g.bezierCurveTo(X-30,170,X+30,110,X,24);g.stroke();g.beginPath();g.moveTo(X,h-14);g.bezierCurveTo(X+30,170,X-30,110,X,24);g.stroke()}})
  const lamp=paint(T,64,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffd99a');q.addColorStop(.5,'#ffffff');q.addColorStop(1,'#ffe3b0');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#8a6424';g.lineWidth=7;g.strokeRect(2,2,w-4,h-4);g.lineWidth=3;g.strokeRect(17,16,w-34,h-32);g.beginPath();g.moveTo(2,h*.5);g.lineTo(17,h*.5);g.moveTo(w-2,h*.5);g.lineTo(w-17,h*.5);g.stroke()})
  const halo=paint(T,128,128,(g,w)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,244,220,1)');q.addColorStop(.1,'rgba(255,226,170,.55)');q.addColorStop(.35,'rgba(255,196,120,.16)');q.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=q;g.fillRect(0,0,w,w)},false)
  const basic=(o)=>new T.MeshBasicMaterial({vertexColors:true,...o}),marble=kit.tex('marble',1)
  mats={stone:basic({map:stone}),band:basic({map:band}),coffer:basic({map:kitTex(T,'coffer',kit)}),marble:basic({map:marble}),rug:basic({map:tool.tex('rugm')}),
   gold:kit.mat({map:gild,bumpMap:gild,bumpScale:1.5,color:'#ffd98a',metalness:.72,roughness:.34,envMapIntensity:1.25,emissive:new T.Color('#c08a35'),emissiveMap:gild,emissiveIntensity:.3}),
   brass:kit.mat({color:'#e0aa4a',metalness:.85,roughness:.28,envMapIntensity:1.25,emissive:new T.Color('#8a5a18'),emissiveIntensity:.35}),
   dark:kit.mat({color:'#a87426',metalness:.88,roughness:.32,envMapIntensity:1.1,emissive:new T.Color('#5c3608'),emissiveIntensity:.3}),
   lamp:new T.MeshBasicMaterial({map:lamp,color:new T.Color(2.1,1.9,1.55)}),bulb:new T.MeshBasicMaterial({color:new T.Color(2.4,2.2,1.8)}),
   solid:basic({}),halo:new T.PointsMaterial({map:halo,size:2.1,transparent:true,opacity:.62,blending:T.AdditiveBlending,depthWrite:false,fog:false})}
  return mats}
 const kitTex=(T,n)=>places3d.extra.coffer.map
 /* ---- the prayer hall ---- */
 const PX=6.08,PZ=7.28,SPRING=5.42,TOP=8.85,CEIL=9.15
 const cream=[.98,.9,.75],pale=[.98,.92,.8],ink=[.085,.095,.115],grey=[.55,.58,.62],white=[1.22,1.24,1.3]
 // lamplight at a point of the hall: the lanterns of the nearest columns and a soft glow from each bay
 const lamps=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){for(const [x,z,k] of [[.95,0,1.7],[-.95,0,1.7],[0,1.45,.9],[0,-1.45,.9]])lamps.push([i*PX+x,5.5,j*PZ+z,k]);lamps.push([(i+.5)*PX,6.6,(j+.5)*PZ,3.4])}
 const glow=(ox,oz,amb=.2)=>(x,y,z,a,b,c)=>{x=((x+ox)%PX+PX*1.5)%PX-PX/2;z=((z+oz)%PZ+PZ*1.5)%PZ-PZ/2;let s=0;for(const l of lamps){const X=l[0]-x,Y=l[1]-y,Z=l[2]-z,d=X*X+Y*Y+Z*Z,q=sqrt(d);s+=l[3]*max(0,.25+.75*(X*a+Y*b+Z*c)/q)/(d+1.1)}s=min(1.5,(amb*.4+s*.56)**1.6);return [s*1.18,s*.92,s*.62]}
 function pieces(T){
  const o={}
  { // two marble columns under one block, three lanterns on each long side
   const m=maker(),d=.49;for(const s of [-1,1]){const z=s*d
     m.tube('marble',0,z,[[.41,.5],[.4,1.6],[.39,2.7],[.38,3.72]],16,white,1.4,1.6);m.tube('brass',0,z,[[.5,.5],[.5,.58],[.43,.66],[.42,.7]],14,[1,1,1])
     m.tube('brass',0,z,[[.39,3.7],[.45,3.73],[.45,3.8],[.4,3.83],[.46,3.86],[.46,3.92],[.41,3.95]],14,[1,1,1])
     const sq=(r,y,k)=>t=>{const a=sin(t),b=cos(t),q=max(abs(a),abs(b)),e=1/(q*k+1-k);return [r*a*e,y,z+r*b*e]};m.loft('gold',[sq(.39,3.93,0),sq(.4,4.1,.35),sq(.43,4.36,.8),sq(.47,4.6,1)],16,[1,1,1],2,1)}
   m.box('stone',-.62,0,-1.12,.62,.42,1.12,pale,'xXzZ');m.box('stone',-.56,.42,-1.06,.56,.5,1.06,pale);m.box('brass',-.63,.12,-.9,.63,.3,.9,[1,1,1],'xX')
   m.box('stone',-.56,4.58,-1.02,.56,4.64,1.02,cream);for(const s of [-1,1]){m.quad('band',[s*.55,4.64,-1.01],[s*.55,4.64,1.01],[s*.55,5.12,1.01],[s*.55,5.12,-1.01],[s,0,0],pale,[[0,0],[1,0],[1,1],[0,1]]);m.quad('band',[-.55,4.64,s*1.01],[.55,4.64,s*1.01],[.55,5.12,s*1.01],[-.55,5.12,s*1.01],[0,0,s],pale,[[0,0],[.5,0],[.5,1],[0,1]])}
   m.box('stone',-.76,5.12,-1.2,.76,5.2,1.2,pale);for(let k=0;k<2;k++)m.box('stone',-.42,5.2+k*.31,-.8,.42,5.51+k*.31,.8,k?cream:ink,'xXzZ')
   const L=(x,z)=>{m.box('lamp',x-.1,5.27,z-.1,x+.1,5.71,z+.1,[1,1,1],'xXzZ',1);m.box('brass',x-.13,5.2,z-.13,x+.13,5.27,z+.13,[1,1,1],'xXyzZ');m.box('brass',x-.13,5.71,z-.13,x+.13,5.77,z+.13,[1,1,1],'xXyYzZ')};for(const s of [-1,1]){for(const z of [-.44,0,.44])L(s*.6,z);L(0,s*1)}
   o.pier=m}
  {const m=maker();m.box('stone',-.7,4.5,-.7,.42,4.64,.7,cream);m.box('stone',-.7,4.2,-.5,.2,4.5,.5,cream);m.box('band',-.7,4.64,-.8,.55,5.12,.8,pale,'XzZ',1);m.box('stone',-.7,5.12,-.95,.7,5.42,.95,pale);o.corbel=m}
  const arch=(span,R,ring,t,ax)=>{const m=maker(),at=(u,y,w)=>ax?[w,y,u]:[u,y,w],H=span/2,n=21,r1=R+ring,ed=[]
   const hint=(u,y,w)=>ax?[w,y,u]:[u,y,w];for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n,p=(r,q)=>[r*cos(q),SPRING+r*sin(q)*(1+.02*sin(q))],c=i%2?cream:ink,[x0,y0]=p(R,a),[x1,y1]=p(R,b),[X0,Y0]=p(r1,a),[X1,Y1]=p(r1,b)
     m.quad('stone',at(x0,y0,-t),at(x1,y1,-t),at(x1,y1,t),at(x0,y0,t),hint(-(x0+x1),-(y0+y1-2*SPRING),0),c)
     for(const s of [-1,1]){const w=s*(t+.035);m.quad('stone',at(x0,y0,w),at(X0,Y0,w),at(X1,Y1,w),at(x1,y1,w),hint(0,0,s),c)
      const uv=(x,y)=>[x/2.4+.5,(y-SPRING)/2.4];m.quad('stone',at(X0,Y0,s*t),at(X0,TOP,s*t),at(X1,TOP,s*t),at(X1,Y1,s*t),hint(0,0,s),cream,[uv(X0,Y0),uv(X0,TOP),uv(X1,TOP),uv(X1,Y1)])}}
   for(const s of [-1,1])for(const e of [-1,1])if(H-r1>.02){const uv=(x,y)=>[x/2.4+.5,(y-SPRING)/2.4];m.quad('stone',at(e*r1,SPRING,s*t),at(e*H,SPRING,s*t),at(e*H,TOP,s*t),at(e*r1,TOP,s*t),hint(0,0,s),cream,[uv(e*r1,SPRING),uv(e*H,SPRING),uv(e*H,TOP),uv(e*r1,TOP)])}
   // round lamps on the shoulders of the arch, and the moulding below the ceiling
   for(const s of [-1,1])for(const e of [-1,1]){const c=[e*(H-1.08),TOP-.42];m.loft('bulb',[[.14,.03],[.12,.09],[.02,.13]].map(([r,d])=>q=>at(c[0]+r*cos(q)*(ax?s:-s),c[1]+r*sin(q),s*(t+d))),10,[1,1,1])}
   for(const s of [-1,1]){const st=[[t,TOP],[t+.1,TOP+.02],[t+.12,TOP+.12],[t+.24,TOP+.16],[t+.26,CEIL]];for(let k=0;k<4;k++)m.quad('stone',at(-H,st[k][1],s*st[k][0]),at(H,st[k][1],s*st[k][0]),at(H,st[k+1][1],s*st[k+1][0]),at(-H,st[k+1][1],s*st[k+1][0]),hint(0,-.6,s),k===2?grey:pale)}
   return m}
  o.archX=arch(PX,2.6,.42,.42,false);o.archZ=arch(PZ,2.82,.44,.42,true)
  { // sunk squares, three by three, between carved beams
   const m=maker(),X=PX/2-.6,Z=PZ/2-.6,nx=3,nz=3,w=2*X/nx,l=2*Z/nz;for(const s of [-1,1]){m.box('stone',-PX/2,CEIL,min(s*Z,s*PZ/2),PX/2,CEIL+.01,max(s*Z,s*PZ/2),pale,'y');m.box('stone',min(s*X,s*PX/2),CEIL,-Z,max(s*X,s*PX/2),CEIL+.01,Z,pale,'y')}
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=-X+i*w,b=a+w,c=-Z+j*l,d=c+l,R=[[0,CEIL,1],[.12,CEIL,1],[.15,CEIL+.17,.62],[.3,CEIL+.17,.8],[.34,CEIL+.36,.45],[.46,CEIL+.36,.62],[.49,CEIL+.52,.36]]
     for(let k=0;k<R.length-1;k++){const [p,y,e]=R[k],[q,Y,f]=R[k+1],A=pale.map(v=>v*e),B=pale.map(v=>v*f),F=(x0,z0,x1,z1,X0,Z0,X1,Z1,h)=>m.quad('stone',[x0,y,z0],[x1,y,z1],[X1,Y,Z1],[X0,Y,Z0],h,[A,A,B,B]);F(a+p,c+p,b-p,c+p,a+q,c+q,b-q,c+q,[0,-1,.6]);F(a+p,d-p,b-p,d-p,a+q,d-q,b-q,d-q,[0,-1,-.6]);F(a+p,c+p,a+p,d-p,a+q,c+q,a+q,d-q,[.6,-1,0]);F(b-p,c+p,b-p,d-p,b-q,c+q,b-q,d-q,[-.6,-1,0])}
     const p=.49,y=CEIL+.52;m.quad('coffer',[a+p,y,c+p],[b-p,y,c+p],[b-p,y,d-p],[a+p,y,d-p],[0,-1,0],[.95,.88,.76],[[0,0],[1,0],[1,1],[0,1]])}
   o.ceil=m}
  { // the great ring
   const m=maker(),Y=6.45,g=[1,1,1],R=1.72;const hoop=(r,y,h,w)=>m.loft('dark',[[r,y],[r+w,y+h*.25],[r+w,y+h*.75],[r,y+h],[r-w,y+h*.75],[r-w,y+h*.25],[r,y]].map(([q,z])=>t=>[q*sin(t),z,q*cos(t)]),40,g)
   hoop(R,Y,.2,.05);hoop(R-.17,Y+.05,.08,.025);hoop(.58,Y+.05,.14,.035);const bar=(a,b,w)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d),u=abs(d[1])>.9*l?[1,0,0]:[0,1,0],s=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],n=hypot(...s),e=s.map(x=>x/n*w),f=[(d[1]*e[2]-d[2]*e[1])/l,(d[2]*e[0]-d[0]*e[2])/l,(d[0]*e[1]-d[1]*e[0])/l],c=[e,f,e.map(x=>-x),f.map(x=>-x)];for(let k=0;k<4;k++){const p=c[k],q=c[(k+1)%4],v=(o,z)=>[o[0]+z[0],o[1]+z[1],o[2]+z[2]];m.quad('dark',v(a,p),v(a,q),v(b,q),v(b,p),[p[0]+q[0],p[1]+q[1],p[2]+q[2]])}}
   for(let i=0;i<8;i++){const t=(i+.5)*PI/4;bar([.58*sin(t),Y+.12,.58*cos(t)],[R*sin(t),Y+.1,R*cos(t)],.022);if(i%2===0)bar([R*sin(t),Y+.18,R*cos(t)],[.06*sin(t),8.1,.06*cos(t)],.012)}
   m.tube('dark',0,0,[[.02,Y-.2],[.16,Y-.05],[.2,Y+.12],[.08,Y+.24],[.05,Y+.5]],12,g);m.tube('bulb',0,0,[[.1,Y+.5],[.17,Y+.66],[.17,Y+1],[.09,Y+1.12]],10,g);m.tube('dark',0,0,[[.2,Y+1.1],[.12,Y+1.24],[.05,Y+1.3],[.035,Y+1.7],[.11,8.1],[.03,8.2],[.03,CEIL+.5]],8,g)
   const ball=(x,y,z,r,h=r)=>m.loft('bulb',[-1,0,1].map(k=>t=>{const q=r*sqrt(max(.02,1-k*k));return [x+q*sin(t),y+h*k,z+q*cos(t)]}),5,g);for(let i=0;i<48;i++){const t=i*PI/24;ball(R*sin(t),Y+.26,R*cos(t),.055)}for(let i=0;i<24;i++){const t=(i+.5)*PI/12;ball((R-.17)*sin(t),Y-.01,(R-.17)*cos(t),.045)}for(let i=0;i<16;i++){const t=i*PI/8;ball(.58*sin(t),Y+.25,.58*cos(t),.045)}
   for(let i=0;i<12;i++){const t=(i+.5)*PI/6,x=(R+.22)*sin(t),z=(R+.22)*cos(t);bar([R*sin(t),Y+.06,R*cos(t)],[x,Y+.02,z],.018);m.tube('dark',x,z,[[.02,Y-.04],[.085,Y+.02],[.085,Y+.08]],8,g);m.tube('bulb',x,z,[[.075,Y+.08],[.085,Y+.2],[.075,Y+.36],[.03,Y+.4]],8,g)}
   o.ring=m}
  { // a marble shelf with closed mushafs: green and brown, nothing written on them
   const m=maker(),rb=(x,y,z,w,h,d,a,c,f='xXYzZ')=>{const C=cos(a),D=sin(a),p=(i,j,k)=>[x+i*w/2*C+k*d/2*D,y+j*h,z-i*w/2*D+k*d/2*C],n=(i,k)=>[i*C+k*D,0,-i*D+k*C];for(const e of f)e==='Y'?m.quad('solid',p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1),[0,1,0],c):e==='y'?m.quad('solid',p(-1,0,-1),p(1,0,-1),p(1,0,1),p(-1,0,1),[0,-1,0],c):'xX'.includes(e)?(s=>m.quad('solid',p(s,0,-1),p(s,0,1),p(s,1,1),p(s,1,-1),n(s,0),c))(e==='x'?-1:1):(s=>m.quad('solid',p(-1,0,s),p(1,0,s),p(1,1,s),p(-1,1,s),n(0,s),c))(e==='z'?-1:1)}
   const slab=(x0,y0,z0,x1,y1,z1,c=white)=>m.box('marble',x0,y0,z0,x1,y1,z1,c,undefined,1);slab(-.24,0,-.95,-.2,1.75,.95);for(const z of [-.95,.9])slab(-.2,0,z,.2,1.12,z+.05);slab(-.22,0,-.93,.18,.12,.93);for(const y of [.62,1.08]){slab(-.22,y,-.98,.24,y+.05,.98);m.box('brass',.24,y+.015,-.98,.248,y+.035,.98,[1,1,1],'X')}
   const green=[.05,.14,.05],olive=[.13,.15,.035],brown=[.125,.042,.022],page=[.95,.84,.62],au=[.85,.6,.22];let q=3;const rn=()=>(q=q*16807%2147483647)/2147483647
   for(const [y0,set] of [[1.13,[olive,brown,green]],[.67,[green,olive,brown]]])set.forEach((c,i)=>{const z=(i-1)*.58,lean=(i-1)*-.12;for(let k=0;k<7;k++){const y=y0+k*.041,a=lean+(rn()-.5)*.07,x=.03+(rn()-.5)*.012,t=c.map(v=>v*(.88+rn()*.24)),C=cos(a),D=sin(a);rb(x,y,z,.3,.004,.42,a,t,'xXyYzZ');rb(x,y+.036,z,.3,.004,.42,a,t,'xXyYzZ');rb(x-.004,y+.004,z,.285,.032,.405,a,page,'xzZ');for(const e of [.011,.02,.028])rb(x-.004,y+e,z,.287,.0012,.407,a,page.map(v=>v*.72),'zZ');rb(x+.146*C,y,z-.146*D,.012,.04,.42,a,t,'XzZ');for(const e of [-.17,-.15,.15,.17])rb(x+.147*C+e*D,y+.002,z-.147*D+e*C,.0125,.036,.004,a,au,'X')}
     })
   o.shelf=m}
  { // Zamzam: ribbed coolers on a steel stand, and clean cups in their tubes
   const m=maker(),be=[.74,.64,.48],steel=[.36,.38,.4],cup=[1.2,1.2,1.2];m.box('solid',-.3,.5,-1.12,.36,.55,1.12,steel);for(const x of [-.27,.31])for(const z of [-1.08,-.02,1.05])m.box('solid',x,0,z,x+.04,.5,z+.04,steel);for(const y of [.18,.72]){m.box('solid',.44,y,-1.12,.465,y+.025,1.12,steel);for(const z of [-1.1,-.01,1.08])m.box('solid',.34,y,z,.45,y+.025,z+.025,steel)}m.box('solid',.36,.52,-1.1,.52,.54,1.1,[.5,.52,.54])
   for(let i=0;i<4;i++){const z=-.81+i*.54,P=[[.2,.55]];for(let k=0;k<13;k++)P.push([.232,.58+k*.045],[.219,.602+k*.045]);P.push([.235,1.17],[.24,1.21],[.21,1.25],[.12,1.27],[.01,1.275]);m.tube('solid',0,z,P,24,P.map((v,k)=>be.map(c=>c*(k>0&&k<27&&k%2===0?.62:1)))) ;m.box('solid',.2,.66,z-.035,.28,.74,z+.035,[.5,.44,.34]);m.box('solid',.28,.665,z-.018,.32,.69,z+.018,[.36,.32,.26]);m.box('solid',.3,.62,z-.012,.32,.67,z+.012,[.36,.32,.26])
    const Z=z+.27;if(i<3){m.tube('solid',.41,Z,[[.052,.56],[.052,.86],[.046,.86],[.046,.8]],12,[.6,.52,.4]);const h=[.3,.12,.22][i],n=Math.round(h/.02),Q=[];for(let k=0;k<n;k++)Q.push([.039,.84+k*.02],[.043,.856+k*.02]);Q.push([.034,.84+n*.02+.05],[.001,.84+n*.02+.05]);m.tube('solid',.41,Z,Q,12,Q.map((v,k)=>cup.map(c=>c*(k%2?1:.72))))}}
   o.cool=m}
  // the light of the lamps, each piece where it stands between the columns
  const L={pier:glow(0,0,.36),corbel:glow(0,0,.3),archX:glow(PX/2,0),archZ:glow(0,PZ/2),ceil:((f=glow(PX/2,PZ/2,.26))=>(...a)=>f(...a).map(v=>v*.62))()};for(const k in L)for(const m of ['stone','band','marble','coffer'])o[k].bake(m,L[k])
  const near=(x,y,z,a,b,c)=>{const s=.5+.24*max(0,a)+.3*max(0,b)+.1*abs(c)-.12*max(0,-a);return [s*.94,s*.8,s*.6]};for(const k of ['shelf','cool'])for(const m of ['marble','solid'])o[k].bake(m,near)
  return Object.fromEntries(Object.entries(o).map(([k,m])=>[k,m.out(T)]))}
 let cut
 const X4=[-1.5,-.5,.5,1.5].map(k=>k*PX),Z4=[-1.5,-.5,.5,1.5].map(k=>k*PZ),X5=[-2,-1,0,1,2].map(k=>k*PX),Z5=[-2,-1,0,1,2].map(k=>k*PZ)
 // M puts the hall in its place: 30.4 by 36.4 metres, its west side is the wall of the courtyard with the doors
 function hall(T,root,kit,tool,M,gate){const mt=materials(T,kit,tool),g=cut??=pieces(T),at=(...a)=>M.clone().multiply(Shape.at(T,...a)),group=new T.Group();root.add(group)
  const add=(geo,m,L)=>{const a=new T.InstancedMesh(geo,m,L.length);L.forEach((p,i)=>a.setMatrixAt(i,p));a.computeBoundingSphere();group.add(a);return a},put=(k,L)=>{for(const m in g[k])add(g[k][m],mt[m],L)}
  put('pier',[...X4.flatMap(x=>Z4.map(z=>at(x,0,z))),...Z4.map(z=>at(15.2,0,z)),...X4.flatMap(x=>[-1,1].map(s=>at(x,0,s*18.2))),...[Z4[0],Z4[3]].map(z=>at(-14.75,0,z))]);put('corbel',[Z4[1],Z4[2]].map(z=>at(-14.75,0,z)))
  put('archX',X5.flatMap(x=>Z4.map(z=>at(x,0,z))));put('archZ',X4.flatMap(x=>Z5.map(z=>at(x,0,z))));put('ceil',X5.flatMap(x=>Z5.map(z=>at(x,0,z))));put('shelf',[-1,1].flatMap(s=>[X4[1],X4[2]].map(x=>at(x+.9,0,s*Z4[2]))));put('cool',[...gate?[]:[at(13.6,0,0,PI)],at(-14.1,0,-7.3),at(-14.1,0,7.3)])
  const rings=[...X5.map(x=>[x,0]),...[-1,1].flatMap(s=>[X5[1],X5[3]].map(x=>[x,s*PZ]))];put('ring',rings.map(([x,z])=>at(x,0,z)))
  // carpets on either side of a marble way; the lamps lie on them as pools of light
  const f=maker(),L=glow(PX/2,PZ/2,.2),lay=(m,z0,z1,size,col)=>{const nx=30,nz=max(2,Math.round((z1-z0)/1.04));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=[-15.2+i*30.4/nx,-15.2+(i+1)*30.4/nx],z=[z0+(z1-z0)*j/nz,z0+(z1-z0)*(j+1)/nz];f.quad(m,[x[0],.015,z[0]],[x[1],.015,z[0]],[x[1],.015,z[1]],[x[0],.015,z[1]],[0,1,0],col,[[x[0]/size,z[0]/size],[x[1]/size,z[0]/size],[x[1]/size,z[1]/size],[x[0]/size,z[1]/size]])}}
  lay('rug',-18.2,-2.2,3,[1.15,1.1,1.05]);lay('rug',2.2,18.2,3,[1.15,1.1,1.05]);lay('marble',-2.2,2.2,2.2,[1.1,1.08,1.02]);f.bake('rug',L);f.bake('marble',L);const F=f.out(T);for(const m in F){const a=new T.Mesh(F[m],mt[m]);a.applyMatrix4(M);a.userData.air=true;group.add(a)}
  // walls beyond the last arches
  const w=(...a)=>at(...a),W=[...Z5.filter(z=>!gate||z).map(z=>w(15.2,0,z,-PI/2,PZ/6,9.2/8.75,1)),...X5.flatMap(x=>[w(x,0,-18.2,0,PX/6,9.2/8.75,1),w(x,0,18.2,PI,PX/6,9.2/8.75,1)])];const dim=g=>{const a=g.attributes.ao;for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)*.74);return g};tool.put('nwall',W,group,dim,'pillars');if(gate){tool.put('nwall',[w(15.2,0,0,-PI/2,PZ/6,9.2/8.75,1)],group,g=>Shape.hole(T,dim(g),[-1.45*6/PZ,-.1,-2,1.45*6/PZ,3.75*8.75/9.2,2]),'pillars');passage(T,group,mt,M);court(T,group,kit,M)}
  const h=[];for(const x of [...X4,15.2])for(const z of [...Z4])for(const [a,b] of x>15?[[-.72,0]]:[[.72,0],[-.72,0],[0,1.12],[0,-1.12]])h.push(new T.Vector3(x+a,5.5,z+b).applyMatrix4(M));for(const [x,z] of rings)for(let i=0;i<12;i++){const t=(i+.5)*PI/6;h.push(new T.Vector3(x+1.94*sin(t),6.7,z+1.94*cos(t)).applyMatrix4(M))}
  group.add(new T.Points(new T.BufferGeometry().setFromPoints(h),mt.halo));group.userData.inner=true;return group}
 // the way out to the court, in the middle of the far wall: a gilt frame, two open leaves of pierced bronze, and the depth of the wall (2.3 m)
 let leaf
 function passage(T,group,mt,M){const m=maker()
  leaf??=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:paint(T,256,706,(g,w,h)=>{const R=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};R('#4a3018',0,0,w,h);R('#a87a34',10,10,w-20,h-20);R('#d3a24c',28,28,w-56,72);R('#3a2413',28,122,w-56,h-190);g.save();g.beginPath();g.rect(28,122,w-56,h-190);g.clip();g.strokeStyle='#8a6030';g.lineWidth=5;for(let i=-24;i<12;i++){g.beginPath();g.moveTo(i*32,122);g.lineTo(i*32+h,122+h);g.moveTo(w-i*32,122);g.lineTo(w-i*32-h,122+h);g.stroke()}g.fillStyle='#d8ac58';for(let i=0;i<9;i++)for(let j=0;j<34;j++){g.beginPath();g.arc(16+i*32+(j%2)*16,122+j*16,3,0,7);g.fill()}for(const [q,z,n,c] of [[104,90,18,'#d9a94f'],[84,76,24,'#8c5f28'],[72,62,16,'#e2b660'],[52,44,12,'#a06f2e'],[40,20,8,'#e6bd6a']]){star(g,w,h*.52,q,z,n);g.fillStyle=c;g.fill()}g.restore()},false)})
  // floor, sides and top of the opening
  m.quad('marble',[15.1,.012,-1.45],[17.6,.012,-1.45],[17.6,.012,1.45],[15.1,.012,1.45],[0,1,0],[.8,.77,.7],[[0,0],[1.1,0],[1.1,1.3],[0,1.3]]);m.quad('stone',[15.1,3.75,-1.45],[17.6,3.75,-1.45],[17.6,3.75,1.45],[15.1,3.75,1.45],[0,-1,0],[.62,.56,.46]);
  for(const s of [-1,1]){const a=[.66,.6,.5],b=[1,.97,.9];m.quad('stone',[15.1,0,s*1.45],[17.6,0,s*1.45],[17.6,3.75,s*1.45],[15.1,3.75,s*1.45],[0,0,-s],[a,b,b,a]);
   // a leaf standing open against the side, and the frame
   m.quad('leaf',[15.5,.03,s*1.36],[16.86,.03,s*1.3],[16.86,3.66,s*1.3],[15.5,3.66,s*1.36],[0,0,-s],[[.8,.8,.8],[1.05,1.05,1.05],[1.05,1.05,1.05],[.8,.8,.8]],[[0,0],[1,0],[1,1],[0,1]]);m.quad('stone',[16.86,.03,s*1.3],[16.86,.03,s*1.36],[16.86,3.66,s*1.36],[16.86,3.66,s*1.3],[1,0,0],[.3,.2,.1]);
   m.box('stone',14.98,0,min(s*1.42,s*1.66),15.24,3.75,max(s*1.42,s*1.66),[.42,.2,.045],'xzZ');m.box('stone',17.2,0,min(s*1.42,s*1.66),17.62,3.75,max(s*1.42,s*1.66),[.4,.19,.045],'XzZ')}
  m.box('stone',14.98,3.75,-1.66,15.24,4.02,1.66,[.5,.26,.06],'xyYzZ');m.box('stone',14.9,4.02,-1.8,15.24,4.14,1.8,[.8,.7,.52],'xyYzZ');m.box('stone',17.2,3.75,-1.66,17.62,4.02,1.66,[.5,.26,.06],'XyYzZ')
  // nobody walks round the mosque from here: past the sill is the street, which is another place
  const stop=new T.Mesh(new T.BoxGeometry(.3,4,3.2),mt.stone);stop.applyMatrix4(M.clone().multiply(Shape.at(T,17.8,2,0)));stop.visible=false;group.add(stop)
  const F=m.out(T);for(const k in F){const a=new T.Mesh(F[k],k==='leaf'?leaf:mt[k]);a.applyMatrix4(M);if(k==='marble')a.userData.air=true;group.add(a)}}
 // what is seen through that door: the court under its umbrellas, as it stands on the street side (the same columns at the same distances).
 // It is drawn squeezed along the line of sight into the few metres behind the wall, so that it covers the houses of this place and looks as deep as it is
 function court(T,group,kit,M){const m=maker(),X=17.7,E=[.62,.56,.46],rows=[36,62,87,113],cols=[-59.5,-34,-8.4,17.1,42.6]
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){const a=i*10.8,z=-66+j*11;m.quad('m',[X+a,0,z],[X+a+10.8,0,z],[X+a+10.8,0,z+11],[X+a,0,z+11],[0,1,0],[.8,.79,.77])}
  for(const d of [5,8,23.5,49,74.5,100])m.quad('m',[X+d,.01,-60],[X+d+.5,.01,-60],[X+d+.5,.01,60],[X+d,.01,60],[0,1,0],[.27,.27,.28]);for(const z of [-21,-4.6,4.6,29.8])m.quad('m',[X+8,.01,z],[X+120,.01,z],[X+120,.01,z+.45],[X+8,.01,z+.45],[0,1,0],[.3,.3,.31])
  // canopy, columns, lanterns and the ribs opening into the cloth
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){const a=2+i*25,z=-64+j*25.5;m.quad('m',[X+a,13.6,z],[X+a+25,13.6,z],[X+a+25,13.6,z+25.5],[X+a,13.6,z+25.5],[0,1,0],E)}
  for(const d of rows)for(const z of cols){const x=X+d;m.tube('m',x,z,[[1.05,0],[1.05,.9],[.62,1.1],[.6,6.2]],10,[.55,.34,.27]);m.tube('m',x,z,[[.72,6.2],[.62,7.6]],8,[.75,.42,.1]);m.tube('m',x,z,[[.62,7.6],[1.1,9.4],[3.4,12],[8.5,13.55]],16,(a,k)=>k<2?[.3,.22,.14]:Math.round(a/PI*8)%2?[.46,.38,.28]:[.68,.62,.52])}
  // the hotels across the court
  for(let j=0;j<11;j++){const z=-66+j*12,c=[[.62,.5,.36],[.7,.6,.45],[.55,.47,.38]][j%3];m.quad('m',[X+126,0,z],[X+126,0,z+12],[X+126,15,z+12],[X+126,15,z],[-1,0,0],c);for(let k=0;k<4;k++)for(let e=0;e<4;e++)m.quad('m',[X+125.7,1+k*3.4,z+1+e*2.8],[X+125.7,1+k*3.4,z+2.6+e*2.8],[X+125.7,3.2+k*3.4,z+2.6+e*2.8],[X+125.7,3.2+k*3.4,z+1+e*2.8],[-1,0,0],[.16,.17,.18])}
  const mat=kit.mat({color:'#ffffff',vertexColors:true,roughness:.95,envMapIntensity:.5,side:T.DoubleSide}),old=mat.onBeforeCompile
  mat.onBeforeCompile=o=>{old(o);o.vertexShader=o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;transformed=eye+(transformed-eye)*(17.7+(transformed.x-17.7)*.05-eye.x)/(transformed.x-eye.x);}')};mat.customProgramCacheKey=()=>'nabawi-court'
  const a=new T.Mesh(m.out(T).m,mat);a.applyMatrix4(M);a.frustumCulled=false;a.visible=false;a.userData.air=true;group.add(a);group.userData.court=a}
 /* ---- mist fans: two white drums on every umbrella column, turning quietly ---- */
 const turn={value:0}
 function fans(T,root,kit,spots,posts){
  const b=maker(),s=maker(),w=[1,1,1],d=[.82,.82,.8],R=.52
  // body: an arm from the column, then a drum open at both ends, a ring, a hub
  b.box('white',.5,-.09,-.07,1.45,.09,.07,w);b.box('white',1.36,-.62,-.05,1.5,.09,.05,w);const at=(r,z)=>t=>[1.43+r*sin(t),-.62+r*cos(t),z];b.loft('white',[at(R-.05,-.27),at(R+.05,-.27),at(R+.07,-.24),at(R+.07,.24),at(R+.05,.27),at(R-.05,.27),at(R-.05,-.27)],28,w);b.loft('white',[at(R-.04,0),at(.01,0)],24,[.5,.5,.5])
  for(const z of [-.24,.24]){for(let i=1;i<4;i++){const r=i*.125;b.loft('white',[at(r-.006,z),at(r+.006,z)],20,d)}for(let i=0;i<8;i++){const a=i*PI/4,c=cos(a),e=sin(a);b.quad('white',[1.43+.08*e-.006*c,-.62+.08*c+.006*e,z],[1.43+.5*e-.006*c,-.62+.5*c+.006*e,z],[1.43+.5*e+.006*c,-.62+.5*c-.006*e,z],[1.43+.08*e+.006*c,-.62+.08*c-.006*e,z],[0,0,z],d)}}
  // blades, drawn about their own axis
  for(const e of [-.11,.11])for(let i=0;i<6;i++){const a=i*PI/3,p=(r,q,z)=>[r*sin(a+q),r*cos(a+q),z+e];s.quad('blade',p(.07,-.25,-.05),p(.45,-.24,-.07),p(.45,.26,.06),p(.07,.3,.05),[0,0,1],[.1,.11,.13]);s.quad('blade',p(.07,-.25,-.05),p(.45,-.24,-.07),p(.45,.26,.06),p(.07,.3,.05),[0,0,-1],[.07,.08,.1])}for(const z of [-.18,.18])for(let k=0;k<4;k++){const f=q=>[.09*sin(q),.09*cos(q),z];s.quad('blade',f(k*PI/2),f(k*PI/2+PI/4),f(k*PI/2+PI/2),[0,0,z],[0,0,z],[.8,.8,.8])}
  const drum=kit.mat({color:'#e2ddd2',vertexColors:true,roughness:.5,envMapIntensity:.7,side:T.DoubleSide}),blade=kit.mat({color:'#ffffff',vertexColors:true,roughness:.85,envMapIntensity:.25,side:T.DoubleSide}),old=blade.onBeforeCompile
  blade.onBeforeCompile=q=>{old(q);q.uniforms.turn=turn;q.vertexShader='uniform float turn;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat sp=turn+instanceMatrix[3][0]*3.+instanceMatrix[3][2];transformed.xy=mat2(cos(sp),sin(sp),-sin(sp),cos(sp))*transformed.xy;')};blade.customProgramCacheKey=()=>'nabawi-blade'
  const L=[];for(const [x,y,z,r] of spots)for(const e of [0,PI])L.push(Shape.at(T,x,y,z,r+e,1.15));const B=b.out(T).white,S=s.out(T).blade,off=new T.Matrix4().makeTranslation(1.43,-.62,0),mk=(g,m,L)=>{const a=new T.InstancedMesh(g,m,L.length);L.forEach((p,i)=>a.setMatrixAt(i,p));a.computeBoundingSphere();root.add(a);return a}
  mk(B,drum,L);const sp=mk(S,blade,L.map(m=>m.clone().multiply(off)));sp.userData.air=true;sp.onBeforeRender=()=>{turn.value=performance.now()/1000*2.6%6283.18}
  // granite masts that carry a pair of their own
  if(posts?.length){const p=maker();p.box('m',-.5,0,-.5,.5,.5,.5,w,'xXYzZ');for(let k=0;k<5;k++)p.box('m',-.34,.5+k*1.7,-.34,.34,.5+k*1.7+1.66,.34,k%2?[.96,.95,.95]:w,'xXzZ');p.box('m',-.31,.5,-.31,.31,9,.31,[.6,.58,.56],'xXzZ');p.box('m',-.44,9,-.44,.44,9.22,.44,w);const g=p.out(T).m,u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(q.getX(i)+q.getZ(i))/4,q.getY(i)/4);const m=kit.mat({map:tool0.tex('brick'),color:'#dcc3b0',vertexColors:true,roughness:.6,envMapIntensity:.6});mk(g,m,posts.map(([x,z])=>Shape.at(T,x,0,z)))}
 }
 // the cloth of the umbrellas lit from above: sand-coloured, with the shadow of its own ribs lying on it
 function cloth(T,root,kit){const map=paint(T,1024,1024,(g,w)=>{const C=512;g.fillStyle='#ecdfc9';g.fillRect(0,0,w,w);const q=g.createRadialGradient(C,C,40,C,C,700);q.addColorStop(0,'rgba(150,100,50,.55)');q.addColorStop(.28,'rgba(200,150,90,.22)');q.addColorStop(.6,'rgba(255,240,205,.25)');q.addColorStop(1,'rgba(205,172,130,.3)');g.fillStyle=q;g.fillRect(0,0,w,w);const P=(a,r)=>[C+r*sin(a),C-r*cos(a)]
   // soft wide shadows of the arms, thrown a little aside by the sun
   g.filter='blur(3px)';g.lineCap='butt';for(let k=0;k<8;k++){const a=k*PI/4+.2;g.strokeStyle='rgba(104,76,50,.5)';g.lineWidth=k%2?17:26;g.beginPath();g.moveTo(...P(a-.5,70));g.quadraticCurveTo(...P(a-.12,300),...P(a+.06,740));g.stroke();g.lineWidth=11;g.beginPath();g.moveTo(...P(a+.33,150));g.lineTo(...P(a+.02,430));g.stroke()}g.strokeStyle='rgba(112,76,42,.2)';g.lineWidth=20;g.beginPath();g.arc(C+26,C+20,250,0,2*PI);g.stroke();g.filter='none'
   const line=(c,l)=>{g.strokeStyle=c;g.lineWidth=l};line('rgba(96,72,50,.62)',2);for(let k=0;k<32;k++){g.beginPath();g.moveTo(...P(k*PI/16,40));g.lineTo(...P(k*PI/16,740));g.stroke()}
   const leaf=(a,r0,r1,h,f)=>{g.beginPath();g.moveTo(...P(a,r0));g.quadraticCurveTo(...P(a-h,(r0+r1)*.52),...P(a,r1));g.quadraticCurveTo(...P(a+h,(r0+r1)*.52),...P(a,r0));if(f){g.fillStyle=f;g.fill()}g.stroke()}
   line('rgba(64,44,34,.8)',2.4);for(let k=0;k<32;k++)leaf(k*PI/16,40,196,.13,k%2?'rgba(96,58,36,.5)':'rgba(132,88,52,.36)');for(let k=0;k<32;k++)leaf((k+.5)*PI/16,60,262,.12);for(let k=0;k<32;k++)leaf(k*PI/16,120,k%2?300:352,.1)
   const gem=(a,r,l,h,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...P(a,r-l));g.lineTo(...P(a-h/r,r));g.lineTo(...P(a,r+l));g.lineTo(...P(a+h/r,r));g.closePath();g.fill();g.stroke()};for(let k=0;k<32;k++){const a=k*PI/16;gem(a+PI/32,168,24,11,'#5a4a4c');gem(a,218,20,10,'#6b4a34');gem(a+PI/32,262,15,9,'#4d4650');gem(a,k%2?302:352,13,8,'#54443e')}
   line('#6a5038',5);for(const e of [16,30]){g.lineWidth=e>20?2:5;g.strokeRect(e,e,w-2*e,w-2*e)}},false)
  const m=kit.mat({map,color:'#fff5e6',roughness:.95,side:T.DoubleSide,envMapIntensity:.45});m.emissive=new T.Color('#f8e5cb');m.emissiveMap=map;m.emissiveIntensity=.36
  const G=holy3d.cloths,by=new Map();G.forEach((g,j)=>g.children.forEach((a,i)=>{(by.get(i)??by.set(i,[]).get(i)).push([a,g])}));for(const L of by.values()){const a=L[0][0],rib=!!a.geometry.attributes.color,geo=a.geometry;if(rib){const c=geo.attributes.color;for(let i=0;i<c.count;i++)c.setXYZ(i,.34,.27,.2)}const I=new T.InstancedMesh(geo,rib?a.material:m,L.length);L.forEach(([,g],i)=>I.setMatrixAt(i,new T.Matrix4().makeTranslation(g.position.x,0,g.position.z)));I.computeBoundingSphere();root.add(I)}for(const g of G)root.remove(g)}
 let tool0
 return {hall,cloth,fans:(T,root,kit,tool,a,b)=>{tool0=tool;fans(T,root,kit,a,b)},maker,paint,star}
})()
