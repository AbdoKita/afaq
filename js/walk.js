'use strict'
// Moving inside a place: walking, looking, free flight, landing, the filmed tour. Everything here is in the place's own metres.
const TURN=/[?&]turn\b/.test(location.search),EYE=1.65,BODY=.3,GEAR=[4,11,24]
const Go=(()=>{
 const {hypot,sin,cos,exp,min,max,abs,PI,floor}=Math,V=()=>new T.Vector3(),damp=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt)),cl=(x,a=0,b=1)=>min(b,max(a,x)),st=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}
 const g={pos:V(),vel:V(),yaw:0,pitch:0,ty:0,tp:0,fly:false,gear:1,gearV:1,zoom:1,zoomT:1,stick:[0,0],up:0,keys:{},solid:null,place:null,feet:0,land:null,tour:null,lift:0,walkTo:null,clear:20,stride:0,sway:0,spin:[0,0],pace:0,lock:null,soft:0}
 let c,n=0,vy=0,bob=0,wx=0,wz=0
 const D=()=>c.d,inside=(p,q)=>hypot(p.x-q.x,p.z-q.z)<q.r&&p.y<q.y
 g.enter=(place,at,yaw,pitch=0)=>{c=g.place=place;g.solid=place.solid;g.pos.copy(at);g.feet=at.y-EYE;g.vel.set(0,0,0);wx=wz=vy=0;g.yaw=g.ty=yaw;g.pitch=g.tp=pitch;g.fly=false;g.land=g.tour=g.walkTo=null;g.lift=0;g.zoom=g.zoomT=1;g.stick=[0,0];g.up=0;g.spin=[0,0];g.pace=0;g.lock=null}
 // the stick held for you: the body keeps one heading in the place while the head turns freely
 g.hold=(sx,sy)=>{const l=hypot(sx,sy)||1,S=sin(g.yaw),C=cos(g.yaw);g.walkTo=null;g.lock={x:(S*sy-C*sx)/l,z:(C*sy+S*sx)/l,t:0,slow:0,s:TURN&&[sx/l,sy/l]}}
 g.free=()=>{if(g.lock){g.lock=null;g.soft=1}}
 g.look=(dx,dy)=>{const k=g.zoom;g.ty-=dx*k;g.tp=cl(g.tp-dy*k,-1.25,1.3)}
 // a body made of four balls: slide along whatever it meets instead of stopping dead
 function slide(p,feet){for(let k=0;k<4;k++){let worst=null,pen=0;for(const h of [.62,.95,1.3,1.6]){const t=g.solid.touch(p.x,feet+h,p.z,BODY);if(t&&BODY-t.d>pen&&hypot(t.x,t.z)>.25*(t.d||1e-6)){pen=BODY-t.d;worst=t}}if(!worst)break;const l=hypot(worst.x,worst.z)||1e-6;p.x+=worst.x/l*(pen+.002);p.z+=worst.z/l*(pen+.002)
   const i=(g.vel.x*worst.x+g.vel.z*worst.z)/l;if(i<0){g.vel.x-=i*worst.x/l;g.vel.z-=i*worst.z/l}}
  for(const q of D().sacred||[])if(p.y<q.y){const d=hypot(p.x-q.x,p.z-q.z);if(d<(q.walk||0)){p.x=q.x+(p.x-q.x)/d*q.walk;p.z=q.z+(p.z-q.z)/d*q.walk}}
  edge(p)}
 // where the visitor may be: a circle, and rectangles that may lie turned with the building (walk.turn). m keeps that far from the rim
 const room=(x,z,m=0,r=D().walk.radius)=>{const w=D().walk,t=w.turn||0,S=sin(t),C=cos(t),e=x*C-z*S,f=x*S+z*C;return hypot(x,z)<=r-m*2||(w.reach||[]).some(q=>e>q[0]+m&&e<q[2]-m&&f>q[1]+m&&f<q[3]-m)}
 // outside it, the nearest point of the rim: never a jump to the other side
 function edge(p,r=D().walk.radius){if(room(p.x,p.z,0,r))return;const w=D().walk,t=w.turn||0,S=sin(t),C=cos(t),e=p.x*C-p.z*S,f=p.x*S+p.z*C,d=hypot(p.x,p.z);let x=p.x*r/d,z=p.z*r/d,b=d-r
  for(const q of w.reach||[]){const u=cl(e,q[0],q[2]),v=cl(f,q[1],q[3]),l=hypot(e-u,f-v);if(l<b){b=l;x=u*C+v*S;z=v*C-u*S}}p.x=x;p.z=z}
 const bodyFree=(x,z,feet)=>[.62,1.1,1.6].every(h=>!g.solid.touch(x,feet+h,z,BODY+.12))
 // a place where someone may stand: on the walking floor, room for the body, nothing above
 g.standable=(x,z,open=true)=>{if(!room(x,z,1)||(D().sacred||[]).some(q=>hypot(x-q.x,z-q.z)<q.r))return null;const k=(D().decks||[]).find(q=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]),b=k?k[4]:0,f=g.solid.floor(x,z,b+1.2,b-1);if(abs(f-b)>1||!bodyFree(x,z,f))return null;if(open&&g.solid.ceil(x,z,f+1.9,140)<f+139)return null;return f}
 g.landing=()=>{for(const sky of D().flight.inside?[true,false]:[true]/* a place that is all under a roof */)for(let i=0;i<620;i++){const r=.75*Math.sqrt(i),a=i*2.39996,x=g.pos.x+sin(a)*r,z=g.pos.z+cos(a)*r,f=g.standable(x,z,sky);if(f!=null)return V().set(x,f+EYE,z)}return null}
 g.toggle=()=>{if(g.tour||g.land)return;if(g.fly)return g.down();g.fly=true;g.walkTo=null;const roof=g.solid.ceil(g.pos.x,g.pos.z,g.pos.y+.2,60)-g.pos.y;g.lift=min(7.5,max(0,roof*.45-.4))}
 g.down=()=>{if(!g.fly||g.land)return true;const to=g.landing();if(!to)return false;const a=g.pos.clone(),d=hypot(to.x-a.x,to.z-a.z);g.land={a,to,t:0,T:max(1.8,min(7,(a.y-to.y)/7+d/7+1.2)),d};g.vel.set(0,0,0);return true}
 g.safe=()=>{const t=c.safeAt;g.fly=false;g.land=g.tour=g.walkTo=null;g.pos.copy(t);g.feet=t.y-EYE;g.vel.set(0,0,0);vy=0;g.ty=g.yaw=c.safeYaw;g.tp=g.pitch=.05}
 g.film=()=>{const t=D().tour;if(!t)return;const p=new T.CatmullRomCurve3(t.map(k=>V().fromArray(k.p)),false,'centripetal'),l=new T.CatmullRomCurve3(t.map(k=>V().fromArray(k.l)),false,'centripetal');p.arcLengthDivisions=600;g.land=null;g.tour={p,l,u:0,v:0,play:true,speed:1,len:p.getLength(),from:g.pos.clone(),fd:V().set(sin(g.yaw)*cos(g.pitch),sin(g.pitch),cos(g.yaw)*cos(g.pitch)),in:0};g.fly=true}
 g.take=()=>{if(!g.tour)return;g.tour=null;g.vel.multiplyScalar(.4);g.fly=true;g.lift=0;if(g.pos.y<2.3){g.fly=false;g.feet=g.pos.y-EYE}}
 const dirQ=V(),tmp=V(),was=V()
 const aim=(p,l)=>{tmp.copy(l).sub(p).normalize();const y=Math.atan2(tmp.x,tmp.z);g.ty=g.ty+Math.atan2(sin(y-g.ty),cos(y-g.ty));g.tp=Math.asin(cl(tmp.y,-1,1));g.yaw=g.ty;g.pitch=g.tp}
 g.update=(dt,t,calm)=>{
  n++;const k=g.keys,on=(...a)=>a.some(q=>k[q]);let sx=g.stick[0]+(on('KeyD')?1:0)-(on('KeyA')?1:0),sy=g.stick[1]+(on('KeyW','ArrowUp')?1:0)-(on('KeyS','ArrowDown')?1:0);const turn=(on('ArrowLeft')?1:0)-(on('ArrowRight')?1:0);g.ty+=turn*dt*1.5
  if(g.spin[0]||g.spin[1]){g.look(g.spin[0]*dt,g.spin[1]*dt);const e=exp(-6.5*dt);g.spin[0]*=e;g.spin[1]*=e;if(hypot(...g.spin)<.02)g.spin=[0,0]} // the view glides to rest after the finger lifts
  let m=min(1,hypot(sx,sy));if(m>.001){const l=hypot(sx,sy);sx=sx/l*m;sy=sy/l*m}
  if(g.lock&&(m>.01||g.fly||g.tour||g.land||g.walkTo))g.free()
  g.zoom=damp(g.zoom,g.zoomT,9,dt);g.yaw=damp(g.yaw,g.ty,22,dt);g.pitch=damp(g.pitch,g.tp,22,dt);was.copy(g.pos);const S=sin(g.yaw),C=cos(g.yaw)
  if(g.tour){const f=g.tour;if(m>.2)g.take();else{f.in=min(1,f.in+dt/2.6);f.v=damp(f.v,f.play?f.speed:0,2.2,dt);const ease=.22+.78*st(0,.07,f.u)*(1-st(.93,1,f.u));f.u=min(1,f.u+f.v*ease*dt*(D().tourSpeed||6.2)/f.len);f.p.getPointAt(f.u,g.pos);f.l.getPoint(f.p.getUtoTmapping(f.u),dirQ);const e=st(0,1,f.in);if(e<1){tmp.copy(f.from);g.pos.lerpVectors(tmp,g.pos,e);tmp.copy(f.from).addScaledVector(f.fd,12);dirQ.lerpVectors(tmp,dirQ,e)}aim(g.pos,dirQ.clone());g.vel.copy(g.pos).sub(was).divideScalar(max(dt,.001));if(f.u>=1){g.tour=null;g.fly=false;g.feet=g.solid.floor(g.pos.x,g.pos.z,g.pos.y-.4,-1);g.vel.set(0,0,0)}}}
  else if(g.land){const f=g.land;f.t=min(1,f.t+dt/f.T);const e=st(0,1,f.t),h=st(0,.62,f.t);g.pos.set(f.a.x+(f.to.x-f.a.x)*h,f.a.y+(f.to.y-f.a.y)*(f.d>3?st(.22,1,f.t):e),f.a.z+(f.to.z-f.a.z)*h);g.tp=damp(g.tp,0,1.1,dt);if(f.t>=1){g.fly=false;g.feet=f.to.y-EYE;g.vel.set(0,0,0);vy=0;g.land=null}}
  else if(g.fly){
   if(n%5===0){const h=g.solid.touch(g.pos.x,g.pos.y,g.pos.z,12);g.clear=min(h?h.d:12,g.pos.y)}
   g.gearV=damp(g.gearV,g.gear,2.5,dt);const i=min(1,floor(g.gearV)),fr=g.gearV-i,top=(GEAR[i]+(GEAR[i+1]-GEAR[i])*fr)*(on('ShiftLeft','ShiftRight')?1.6:1)*(.3+.7*st(.8,11,g.clear))*(1+cl(g.pos.y/90)*.6)
   const up=cl(g.up+(on('Space')?1:0)-(on('ControlLeft','ControlRight','KeyC')?1:0),-1,1);let vyT=up*top*.62;if(g.lift>0&&!up){const q=min(g.lift,2.6);vyT=.5+q*1.1;g.lift-=max(0,g.vel.y)*dt;if(g.lift<.05)g.lift=0}else if(up)g.lift=0
   tmp.set((S*sy-C*sx)*top,vyT,(C*sy+S*sx)*top);const q=m>.01||up?2.6:3.4;g.vel.x=damp(g.vel.x,tmp.x,q,dt);g.vel.y=damp(g.vel.y,tmp.y,q,dt);g.vel.z=damp(g.vel.z,tmp.z,q,dt)
   const N=max(1,Math.ceil(g.vel.length()*dt/.35));for(let j=0;j<N;j++){g.pos.addScaledVector(g.vel,dt/N);for(let a=0;a<3;a++){const h=g.solid.touch(g.pos.x,g.pos.y,g.pos.z,.7);if(!h)break;const l=h.d||1e-6,x=h.x/l,y=h.y/l,z=h.z/l,o=.702-h.d;g.pos.x+=x*o;g.pos.y+=y*o;g.pos.z+=z*o;const v=g.vel.x*x+g.vel.y*y+g.vel.z*z;if(v<0){g.vel.x-=v*x;g.vel.y-=v*y;g.vel.z-=v*z}}}
   for(const o of D().sacred||[])if(inside(g.pos,o)){const d=hypot(g.pos.x-o.x,g.pos.z-o.z)||1;if(o.y-g.pos.y<o.r-d)g.pos.y=o.y;else{g.pos.x=o.x+(g.pos.x-o.x)/d*o.r;g.pos.z=o.z+(g.pos.z-o.z)/d*o.r}}
   const F=D().flight;edge(g.pos,F.inside?D().walk.radius:F.radius);/* wherever one may walk one may also fly */g.pos.y=cl(g.pos.y,1.2,F.height)}
  else{
   if(m>.01)g.walkTo=null;let vx=0,vz=0;const fast=on('ShiftLeft','ShiftRight'),sp=hypot(...g.stick)>.01?2.6*m**1.25:m*(fast?3.4:1.7)
   if(m>.01){vx=(S*sy-C*sx)/m*sp;vz=(C*sy+S*sx)/m*sp}else if(g.lock){const k=g.lock.s;if(k){g.lock.x=S*k[1]-C*k[0];g.lock.z=C*k[1]+S*k[0]}vx=g.lock.x*2.6;vz=g.lock.z*2.6}else if(g.walkTo){const x=g.walkTo.x-g.pos.x,z=g.walkTo.z-g.pos.z,d=hypot(x,z);if(d<.3||g.stuck>1){g.walkTo=null;g.stuck=0}else{const s=(g.pace||2.5)*st(0,1.6,d)+.15;vx=x/d*s;vz=z/d*s}}
   g.soft=max(0,g.soft-dt);const q=vx||vz?8:g.soft?3.6:11;wx=damp(wx,vx,q+3,dt);wz=damp(wz,vz,q+3,dt);g.vel.x=damp(g.vel.x,wx,q,dt);g.vel.z=damp(g.vel.z,wz,q,dt);if(!vx&&!vz&&hypot(g.vel.x,g.vel.z)<.02)g.vel.x=g.vel.z=wx=wz=0
   const N=max(1,Math.ceil(hypot(g.vel.x,g.vel.z)*dt/.1));for(let j=0;j<N;j++){g.pos.x+=g.vel.x*dt/N;g.pos.z+=g.vel.z*dt/N;slide(g.pos,g.feet)}
   const f=g.solid.floor(g.pos.x,g.pos.z,g.feet+.5,g.feet-6);if(f<g.feet-.45){vy=max(-9,vy-9.8*dt);g.feet=max(f,g.feet+vy*dt)}else{vy=0;g.feet=damp(g.feet,f,f>g.feet?11:14,dt)}
   const moved=hypot(g.pos.x-was.x,g.pos.z-was.z),v=moved/max(dt,.001);if(g.walkTo)g.stuck=v<.2?(g.stuck||0)+dt:0;if(g.lock){const k=g.lock;k.t+=dt;k.slow=k.t>.9&&v<.9?k.slow+dt:0;if(k.slow>.35)g.free()}g.speed=damp(g.speed||0,v,8,dt);const pace=moved/max(.62,g.speed/(1.15+.24*g.speed));g.stride+=pace;if(floor(g.stride)!==floor(g.stride-pace)&&v>.3&&g.speed>.8)g.step?.(v,floor(g.stride))
   // your own steps, felt and heard but never drawn
   const b=calm||!SET.bob?0:phone?.6:1,a=st(.2,1.3,g.speed);bob=b*((sin(g.stride*2*PI-PI/2)+.22*sin(g.stride*4*PI-.5))*.017*a+sin(t*.0014)*.0035*(1-a));g.sway=damp(g.sway,b*a*.011*sin(g.stride*PI),14,dt);g.pos.y=g.feet+EYE+bob}
 }
 return g})()
