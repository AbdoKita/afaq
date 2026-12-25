'use strict'
// Pigeons of the Haram: a flock in the sky, and birds that peck on the marble and take off when the child comes near.
globalThis.birds3d=(()=>{
 const {PI,sin,cos,hypot,min,max,abs,atan2,sqrt}=Math,mix=(a,b,t)=>a+(b-a)*t,step=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
 function build(T,scene,phone,crowd){
  const hex=h=>new T.Color(h),grey=hex('#8d99a8'),pale=hex('#b3bcc6'),slate=hex('#56616f'),dark=hex('#23272e'),green=hex('#2f8a72'),plum=hex('#7d4f86'),beak=hex('#3a3438'),cere=hex('#efe9e2'),leg=hex('#c0453d'),eye=hex('#e0762a')
  function sheet(){return {p:[],c:[],w:[],i:[]}}
  function grid(g,nu,nv,fn){const b=g.p.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [x,y,z,c,w=0]=fn(i/nu,j/nv);g.p.push(x,y,z);g.c.push(c.r,c.g,c.b);g.w.push(w)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,d=a+nu+1;g.i.push(a,a+1,d,d,a+1,d+1)}}
  // Body lofted along a spine: [z,y,half width,half height]
  function loft(g,S,paint,w=0){
   const n=(S.length-1)*3,at=t=>{const k=min(S.length-1.001,t*(S.length-1)),i=k|0,f=k-i,a=S[max(0,i-1)],b=S[i],c=S[i+1],d=S[min(S.length-1,i+2)];return b.map((v,q)=>v+.5*f*(c[q]-a[q]+f*(2*a[q]-5*v+4*c[q]-d[q]+f*(3*(v-c[q])+d[q]-a[q]))))}
   grid(g,12,n,(u,v)=>{const s=at(v),e=at(min(1,v+.02)),f=at(max(0,v-.02)),l=hypot(e[0]-f[0],e[1]-f[1])||1,tz=(e[0]-f[0])/l,ty=(e[1]-f[1])/l,a=u*2*PI,x=sin(a)*max(.001,s[2]),h=cos(a)*max(.001,s[3]);return [x,s[1]+h*tz,s[0]-h*ty,paint(v,a),w]})
  }
  const coat=(v,a)=>{
   if(v>.93)return beak;if(v>.885)return cere
   if(v<.13)return hex('#2c3139').lerp(slate,step(.0,.10,v)*(v>.035?1:0))
   const c=grey.clone().lerp(pale,cos(a)<0?.35*-cos(a):.15);if(v<.36)c.lerp(pale,.6*(1-abs(v-.27)/.1>0?1-abs(v-.27)/.1:0))
   c.lerp(slate,step(.56,.8,v));const n=step(.52,.6,v)*(1-step(.70,.78,v));return c.lerp(green.clone().lerp(plum,step(.55,.66,v+.03*cos(a))),n*.75)
  }
  function finish(g){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(g.p,3));q.setAttribute('color',new T.Float32BufferAttribute(g.c,3));q.setAttribute('wing',new T.Float32BufferAttribute(g.w,1));q.setIndex(g.i);q.computeVertexNormals();return q}
  const eyes=(g,y,z,x,w=0)=>{for(const d of [-1,1]){grid(g,6,3,(u,v)=>[d*(x+.0035*cos(v*PI/2)),y+.0075*sin(v*PI/2)*cos(u*2*PI),z+.0075*sin(v*PI/2)*sin(u*2*PI),v<.5?dark:eye,w])}}
  const air=sheet()
  loft(air,[[-.315,.004,.085,.004],[-.25,.004,.062,.007],[-.18,.002,.044,.02],[-.11,0,.054,.046],[-.02,-.004,.069,.066],[.06,-.002,.067,.063],[.12,.012,.047,.046],[.16,.028,.034,.035],[.19,.036,.0315,.033],[.216,.036,.023,.022],[.232,.03,.009,.008],[.262,.02,.001,.001]],coat)
  eyes(air,.044,.203,.0275)
  for(const d of [-1,1])grid(air,18,8,(u,v)=>{
   const lead=.085+.055*sin(min(1,u*2.2)*PI/2)-.17*u*u,chord=.165*(1-.62*u**2.4),feather=.016*abs(sin(u*18*PI/2))*(v>.9?1:0),z=lead-chord*v+feather*(u>.1?1:0),y=.026+.018*sin(v*PI)*(1-u*.6)-.02*v*v
   const c=pale.clone().lerp(grey,.5+.3*v);if(u<.62&&((v>.55&&v<.68)||(v>.8&&v<.93)))c.copy(dark);c.lerp(dark,step(.72,1,u)*.75+(v>.95?.35:0));return [d*(.045+.36*u),y,z,c,.12+u]})
  const land=sheet()
  loft(land,[[-.255,.118,.034,.005],[-.20,.130,.032,.010],[-.145,.144,.036,.024],[-.08,.160,.056,.048],[0,.172,.069,.066],[.055,.192,.060,.062],[.082,.236,.041,.043],[.090,.276,.031,.032],[.104,.306,.030,.031],[.130,.312,.022,.021],[.146,.306,.009,.008],[.176,.295,.001,.001]],coat,1)
  eyes(land,.315,.115,.0265,1)
  for(const d of [-1,1]){
   grid(land,14,8,(u,v)=>{ // folded wing hugging the flank
    const z=.065-.275*u,cy=.182-.05*u,h=.052*sin(PI*min(1,.18+u*.82))**.7+.004,y=cy+h*(1-2*v)-.01*u,x=.018+.056*(1-u**1.7)*sin(PI*(.18+.62*v))**.8
    const c=pale.clone().lerp(grey,.35+.3*v),s=u+.16*v;if((s>.50&&s<.58)||(s>.70&&s<.78))c.copy(dark);if(u>.82)c.lerp(dark,.75);return [d*x,y,z,c,1]})
   const tube=(a,b,r)=>grid(land,5,1,(u,v)=>[mix(a[0],b[0],v)+r*sin(u*2*PI),mix(a[1],b[1],v)+r*.4*cos(u*2*PI),mix(a[2],b[2],v)+r*cos(u*2*PI),leg])
   tube([d*.026,.165,0],[d*.028,.006,.006],.0055);for(const [x,z] of [[0,.048],[.018,.04],[-.018,.04],[0,-.022]])tube([d*.028,.006,.006],[d*.028+x,.004,.006+z],.0035)
  }
  for(let i=0;i<land.w.length;i++)if(land.w[i]>.5)land.p[i*3+1]-=.048 // low, plump stance
  for(let i=0;i<land.w.length;i++)if(land.w[i]<.5)land.p[i*3+1]=min(land.p[i*3+1],.09)
  const mat=k=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide});m.onBeforeCompile=s=>{
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float wing;attribute float pose;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+(k?'if(wing>.5){float c=cos(pose),n=sin(pose);vec2 q=transformed.yz-vec2(.085,.01);transformed.yz=vec2(c*q.x-n*q.y,n*q.x+c*q.y)+vec2(.085,.01);}':'if(wing>0.){float a=pose*(.45+.75*wing),r=abs(transformed.x);transformed.x*=cos(a);transformed.y+=r*sin(a);transformed.z-=.05*wing*wing*abs(pose);}'))};m.customProgramCacheKey=()=>'bird'+k;return m}
  const sky=phone?9:16,floor=crowd||(phone?9:16),total=sky+floor,make=(g,k,n)=>{const a=new T.InstancedMesh(finish(g),mat(k),n),pose=new T.InstancedBufferAttribute(new Float32Array(n),1);pose.setUsage(T.DynamicDrawUsage);a.geometry.setAttribute('pose',pose);a.instanceMatrix.setUsage(T.DynamicDrawUsage);a.frustumCulled=false;a.castShadow=k===1;scene.add(a);return {a,pose}}
  const up=make(air,0,total),down=make(land,1,floor),o=new T.Object3D(),none=new T.Matrix4().makeScale(0,0,0)
  const birds=Array.from({length:floor},(_,i)=>({i,seed:i*2.399}));let place
  // Open marble where neither the child nor the crowd walks through.
  const spot=(area,k)=>{const r=n=>{const v=sin(k*127.1+n*311.7)*43758.5;return v-Math.floor(v)};if(area==='nabawi'){const n=k%3,c=n===0?[-32,37]:n===1?[-16,21]:[17,38],a=r(1)*2*PI,q=sqrt(r(2))*(n?6:7.5);return [c[0]+sin(a)*q,c[1]+cos(a)*q]}if(area==='haram'){const a=r(1)*2*PI,q=r(2)<.5?17.7+r(3)*.9:12.2+r(3)*1.1;return [sin(a)*q,cos(a)*q]}const s=r(1)<.5?-1:1;return [s*(2.1+r(2)*5.2),-4+r(3)*(area==='market'?44:19)]}
  const grounded=new Set(['haram','entrance','market','nabawi'])
  let count=0;const alarm=[]
  function update(dt,t,area,child,eye){
   const open=!['gallery','pillars','qibli'].includes(area),walk=grounded.has(area);up.a.visible=open;down.a.visible=walk;if(!open)return
   if(place!==area){place=area;for(const b of birds){const g=b.i/3|0,[x,z]=spot(area,g+1);b.x=x+sin(b.seed)*.55;b.z=z+cos(b.seed)*.55;b.turn=b.seed;b.fly=0}}
   const put=(m,i,x,y,z,ry,rx,rz,s,p)=>{if(m===up&&eye){const q=hypot(x-eye.x,y-eye.y,z-eye.z);if(q<9)s*=step(1.2,9,q)}o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.setScalar(s);o.updateMatrix();m.a.setMatrixAt(i,o.matrix);m.pose.setX(i,p)}
   for(let i=0;i<sky;i++){ // two loose groups that glide, then beat their wings
    const g=i%2,a=g*2.6+(i>>1)*.075+t*.15+.03*sin(t*.7+i),r=(g?25:19)+sin(i*7)*2.2+1.2*sin(t*.3+i),glide=step(-.2,.5,sin(t*.8+g*2+i*.25));put(up,i,sin(a)*r,(area==='haram'?17.5:14)+g*2.2+sin(a*3+i)*1.1+sin(i*5)*.7,cos(a)*r,PI/2+a,0,-.28,1.6,mix(sin(t*(13+i%3)+i*2)*.85,.16+.05*sin(t*2+i),glide))
   }
   birds.forEach((b,i)=>{
    const k=sky+i
    if(!walk){up.a.setMatrixAt(k,none);down.a.setMatrixAt(i,none);return}
    const wide=area==='nabawi',near=child&&hypot(child.x-b.x,child.z-b.z)<(wide?4.6:2.3)+.5*sin(b.seed);if(near)alarm[i/3|0]=t // the whole group leaves together
    if(!b.fly&&child&&(near||t-(alarm[i/3|0]??-9)<.6&&t>=alarm[i/3|0])&&hypot(child.x-b.x,child.z-b.z)<(wide?9:5)){
     const [x,z]=spot(area,++count%97+20);b.fly=1e-4;b.fx=b.x;b.fz=b.z;b.tx=x+sin(b.seed)*.6;b.tz=z+cos(b.seed)*.6;b.high=(wide?5:2.6)+(wide?4:1.3)*abs(sin(b.seed*3));b.time=(wide?4.4:2.6)+hypot(b.tx-b.fx,b.tz-b.fz)*.12;if(hypot(child.x-b.tx,child.z-b.tz)<4)b.fly=0
    }
    if(b.fly){
     b.fly=min(1,b.fly+min(dt,.05)/b.time);const f=b.fly,q=mix(f,f*f*(3-2*f),.6),dx=b.tx-b.fx,dz=b.tz-b.fz,l=hypot(dx,dz)||1,side=sin(PI*q)*min(2.4,l*.25)*(i%2?1:-1)
     const x=b.fx+dx*q-dz/l*side,z=b.fz+dz*q+dx/l*side,y=.1+b.high*sin(PI*q)**.75,h=atan2(x-b.x||dx,z-b.z||dz);b.x=x;b.z=z;b.turn=h
     put(up,k,x,y,z,h,-.55*cos(PI*q)*(q<.5?1:.2)-(q>.86?.7*step(.86,1,q):0),0,1.25,sin(t*24+i)*.95);down.a.setMatrixAt(i,none);if(f>=1)b.fly=0;return
    }
    up.a.setMatrixAt(k,none)
    const w=(t*.55+b.seed)%6,go=w<1.7?1:0;if(go){b.turn+=dt*.9*sin(b.seed+Math.floor((t*.55+b.seed)/6)*2.1);b.x+=sin(b.turn)*dt*.16;b.z+=cos(b.turn)*dt*.16}
    const peck=w>2.3&&w<4.7?(.62+.42*max(0,sin(t*9+b.seed))):0;b.nod=mix(b.nod||0,peck,min(1,dt*9)||0)
    put(down,i,b.x,.014+go*.006*abs(sin(t*9)),b.z,b.turn,0,0,1.25,b.nod+go*.06*sin(t*9))
   })
   for(const m of [up,down])m.a.instanceMatrix.needsUpdate=m.pose.needsUpdate=true
  }
  return {update}
 }
 return {build}
})()
