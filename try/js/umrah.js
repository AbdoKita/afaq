'use strict'
// «خطوات العمرة»: the visitor goes through the five steps and walks two of them. The words and distances live in places/<id>/umrah.json, this file only counts and shows.
const Guide=(()=>{
 const TAU=2*PI,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(x,f,c)=>{const b=el('button',c,x);b.onclick=f;return b}
 const pill=btn('خطوات العمرة',()=>open());pill.id='umb';pill.hidden=true
 const box=el('section');box.id='guide';box.hidden=true;box.setAttribute('aria-label','خطوات العمرة');const bar=el('button','bar2'),num=el('b'),dots=el('span','dots'),nav=el('nav','steps'),body=el('div','txt'),row=el('div','row2');nav.setAttribute('aria-label','خطوات العمرة الخمس');bar.append(num,dots);bar.setAttribute('aria-label','إظهار الشرح أو إخفاؤه');box.append(bar,nav,body,row)
 const marks=el('div');marks.id='marks';marks.setAttribute('aria-hidden','true');$('#hud').append(marks,pill,box)
 let rect={left:0,right:0,bottom:0},told='';new ResizeObserver(()=>rect=box.getBoundingClientRect()).observe(box)
 // x: all the words. d: the words of this step. way: the path being walked, or null for a step that is only read
 const cache={};let c=null,x=null,d=null,way=null,step=0,page=0,on=false,stage='',prog=0,auto=false,openT=0,hold=0,more=null,shown='',ring=null,guard=null,wasYaw=0,lookT=0,near=0,last=-1,moving=false
 const p=new T.Vector3(),wrap=a=>Math.atan2(sin(a),cos(a)),lap=()=>min(d.laps-1,Math.floor(prog+1e-6))
 const load=id=>cache[id]??=fetch(`places/${id}/umrah.json`).then(r=>r.ok?r.json():null).catch(()=>null)

 // around the Kaaba: progress is the angle walked since the Black Stone, counted forward only
 function round(d){const start=Math.atan2(-d.corner[1],d.corner[0]),ang=()=>Math.atan2(-Go.pos.z,Go.pos.x),spot=(a,r=d.radius)=>[r*cos(a),-r*sin(a)],ahead=a=>Math.atan2(-sin(a),-cos(a))+(por?1.02:.72)/* the way forward, turned to keep the Kaaba in sight */;let th=0
  return {line:Array.from({length:193},(_,i)=>spot(i/192*TAU)),bars:[[...spot(start,20),start,22]],marks:d.marks,
   see:(m,i)=>{const o=d.marks[i].p;return abs(wrap(Math.atan2(-o[2],o[0])-ang()))<1.2},
   from:()=>spot(start),face:first=>{const [a,b]=spot(start);return first?Math.atan2(-a,-b):ahead(start)},rest(){th=ang()},
   far:()=>abs(wrap(ang()-start))>.3||abs(hypot(Go.pos.x,Go.pos.z)-d.radius)>2,
   count(){const a=ang(),s=wrap(a-th);th=a;if(abs(s)<.5)prog=max(0,prog+s/TAU);return s},
   next:()=>spot(ang()+.17),yaw:()=>ahead(ang()),pace:()=>1.7,name:''}}

 // between Safa and Marwa: a lap is one crossing, so progress is where the visitor stands in it
 function cross(d){const C=cos(d.turn),S=sin(d.turn),at=(e,f)=>[e*C+f*S,-e*S+f*C],where=()=>{const {x,z}=Go.pos;return [x*C-z*S,x*S+z*C]},E=d.end,[g0,g1]=d.lanes,mid=(g0+g1)/2,half=(g0-g1)/2,going=()=>lap()%2===0
  const line=[];for(let i=0;i<=40;i++)line.push(at(g0,E-2*E*i/40));for(let i=1;i<=16;i++){const a=i/16*PI;line.push(at(mid+half*cos(a),-E-half*.6*sin(a)))}for(let i=1;i<=40;i++)line.push(at(g1,-E+2*E*i/40));for(let i=1;i<=16;i++){const a=i/16*PI;line.push(at(mid-half*cos(a),E+half*.6*sin(a)))}
  const run=f=>f<d.green[0]&&f>d.green[1]
  return {line,bars:d.green.map(f=>[...at(mid,f),d.turn,9]),marks:d.marks.map(m=>{const [a,b]=at(m.at[0],m.at[1]);return {...m,p:[a,m.at[2],b]}}),see:()=>true,
   from:()=>at(going()?g0:g1,going()?E:-E),face:()=>{const [a,b]=at(0,going()?-1:1);return Math.atan2(a,b)},rest(){},
   far:()=>{const [e,f]=where();return abs(e-mid)>5||abs(f-E)>3},
   count(){const [e,f]=where(),n=lap();if(abs(e-mid)>7||abs(f)>E+4)return 0;const u=cl((going()?E-f:f+E)/(2*E));prog=u>.985?n+1:n+min(u,.984);return 0},
   next:()=>{const [,f]=where(),s=going()?-1:1;return at(going()?g0:g1,cl(f+s*3,-E,E))},yaw(){return this.face()},pace:()=>run(where()[1])?2.9:1.8,get name(){return going()?' إلى المروة':' إلى الصفا'}}}

 function offer(){stop();const o=C[cur];pill.hidden=true;if(o.d.guide)load(o.id).then(x=>{pill.hidden=!(x&&C[cur]===o&&mode==='free')})}
 function fold(o){box.classList.toggle('fold',!o);bar.setAttribute('aria-expanded',o)}
 bar.onclick=()=>{if(stage==='walk'){openT=0;fold(box.classList.contains('fold'))}}
 function text(q){body.replaceChildren();body.scrollTop=0;if(q.k)body.append(el('small','k',q.k));body.append(el('h2','',q.h));if(q.q)body.append(el('p','q','﴿'+q.q+'﴾'));body.append(el('p','',q.t));if(q.d)body.append(el('p','q d','«'+q.d+'»'));if(q.l){const u=el('ul');q.l.forEach(i=>u.append(el('li','',i)));body.append(u)}if(q.s)body.append(el('small','src','المصدر: '+q.s));if(q.n)body.append(el('small','src',q.n))}
 const noted=q=>({...q,n:[q.n,x.note+(x.reviewed?'':' '+x.draft)].filter(Boolean).join(' ')})
 function count(){const n=lap(),k=n+':'+Math.round(prog*100);if(k===told)return;told=k;num.textContent=`الشوط ${AR(n+1)} من ${AR(d.laps)}${way.name}`;[...dots.children].forEach((e,i)=>e.style.setProperty('--f',cl(prog-i)*100+'%'))}
 function buttons(){const next=()=>go(step+1),A=[]
  if(stage==='read'){const end=page===d.cards.length-1;A.push(!end?btn('التالي',()=>turn(1),'main'):step<x.steps.length-1?btn('الخطوة التالية',next,'main'):btn('إنهاء',stop,'main'));if(page)A.push(btn('السابق',()=>turn(-1)));if(end&&step===x.steps.length-1)A.push(btn('من البداية',()=>go(0)));else A.push(btn('إنهاء',stop))}
  else if(stage==='intro')A.push(btn(step===1?'ابدأ الطواف':'ابدأ السعي',begin,'main'),btn('إنهاء',stop))
  else if(stage==='walk')A.push(btn(auto?'أمشي بنفسي':'امشِ بي',()=>{auto=!auto;hold=0;Go.walkTo=null;buttons()},auto?'':'main'),btn('الشوط التالي',skip),btn('إنهاء',stop))
  else A.push(btn('الخطوة التالية',next,'main'),btn('أعد '+x.steps[step][1],begin),btn('إنهاء',stop))
  row.replaceChildren(...A)}
 function turn(k){page+=k;text(noted(d.cards[page]));buttons()}
 function paint(w){ // a quiet line on the marble with small arrows, and the green lines that matter
  const cn=document.createElement('canvas');cn.width=256;cn.height=128;const g=cn.getContext('2d');g.lineCap=g.lineJoin='round';g.strokeStyle='#ae8952';g.globalAlpha=.8;g.lineWidth=5;for(const y of [8,120]){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}g.globalAlpha=1;g.strokeStyle='#173d3c';g.lineWidth=11;g.beginPath();g.moveTo(112,38);g.lineTo(144,64);g.lineTo(112,90);g.stroke()
  const t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8
  const L=w.line,N=L.length-1,P0=[],U0=[],I=[];let len=0;const run=L.map((q,i)=>len+=i?hypot(q[0]-L[i-1][0],q[1]-L[i-1][1]):0),k=Math.round(len/3)/len
  for(let i=0;i<=N;i++){const a=L[i?i-1:N-1],b=L[i<N?i+1:1],tx=b[0]-a[0],tz=b[1]-a[1],l=hypot(tx,tz)||1;for(const s of [1,-1]){P0.push(L[i][0]-tz/l*s*.75,0,L[i][1]+tx/l*s*.75);U0.push(run[i]*k,s>0?0:1)}if(i<N){const q=i*2;I.push(q,q+2,q+1,q+1,q+2,q+3)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P0,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U0,2));geo.setIndex(I)
  const m=o=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o}),G=new T.Group();G.position.y=.045;const a=new T.Mesh(geo,m({map:t,opacity:.62}));a.frustumCulled=false;G.add(a)
  for(const [bx,bz,r,wide] of w.bars){const b=new T.Mesh(new T.PlaneGeometry(wide,.34).rotateX(-PI/2),m({color:'#1f7a5c',opacity:.75}));b.position.set(bx,.004,bz);b.rotation.y=r;G.add(b)}
  G.traverse(q=>{q.userData.air=true;q.renderOrder=4});return G}
 async function open(){const o=C[cur],q=await load(o.id);if(!q||mode!=='free')return;stop();c=o;x=q;on=true;pill.hidden=true;box.hidden=false;B.add('guide');nav.replaceChildren(...x.steps.map(([,n],i)=>btn(n,()=>go(i))));menu(false);go(0)}
 function clear(){if(ring){c.root.remove(ring);ring.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()});ring=null}if(guard){const i=c.d.sacred.indexOf(guard);if(i>=0)c.d.sacred.splice(i,1);guard=null}marks.replaceChildren();way=null;auto=false;hold=openT=0;more=null;Go.walkTo=null}
 function go(i){if(!on)return;clear();step=i;page=0;prog=0;told='';const id=x.steps[i][0];d=x[id];[...nav.children].forEach((b,k)=>{b.setAttribute('aria-current',k===i?'step':'false');b.classList.toggle('past',k<i)})
  if(d.cards){stage=box.dataset.s='read';fold(true);turn(0);if(d.at)veil(()=>{if(on&&step===i)stand(...d.at,Math.atan2(-d.at[0],-d.at[1]))});return}
  way=d.corner?round(d):cross(d);dots.replaceChildren(...Array.from({length:d.laps},()=>el('i')));marks.replaceChildren(...way.marks.map(m=>el('span','',m.n)));ring=paint(way);c.root.add(ring);if(d.hijr){guard={...d.hijr,r:0,y:4};(c.d.sacred??=[]).push(guard)}
  stage=box.dataset.s='intro';text(noted(d.intro));buttons();fold(true);veil(()=>{if(on&&step===i)put(true)})}
 function stand(a,b,yaw){Go.enter(c,new T.Vector3(a,Go.pos.y,b),yaw,.1);Go.feet=c.solid.floor(a,b,1.5,-1);Go.pos.y=Go.feet+EYE;wasYaw=Go.ty;lookT=9;sync()}
 function put(first){stand(...way.from(),way.face(first));way.rest()}
 function begin(){stage=box.dataset.s='walk';prog=0;shown=told='';last=-1;auto=true;buttons();count();if(Go.fly||way.far()){moving=true;veil(()=>{moving=false;if(way)put()})}way.rest()}
 function skip(){const n=lap()+1;auto=auto&&n<d.laps;hold=0;more=null;veil(()=>{if(stage!=='walk')return;if(n>=d.laps)return finish();prog=n;last=n;put()})}
 function finish(){stage=box.dataset.s='end';prog=d.laps;count();auto=false;Go.walkTo=null;text(d.done);buttons();openT=0;fold(true)}
 function stop(){if(!on)return;clear();on=false;stage='';box.hidden=true;B.remove('guide');if(mode==='free')pill.hidden=false}
 function labels(){const b=rect;way.marks.forEach((m,i)=>{const e=marks.children[i],away=hypot(m.p[0]-Go.pos.x,m.p[2]-Go.pos.z);p.set(...m.p).applyMatrix4(c.root.matrixWorld).project(cam);const X=(p.x+1)/2*W,y=(1-p.y)/2*HH,see=p.z<1&&away<(m.near||30)&&away>2.5&&way.see(m,i)&&!Go.fly&&X>50&&X<W-50&&y>70&&y<HH-180&&!(X>b.left-60&&X<b.right+60&&y<b.bottom+44);e.classList.toggle('on',see);if(see)e.style.transform=`translate(${X}px,${y}px) translate(-50%,-100%)`})}
 function tip(t){text(t);fold(true);openT=t.q||t.d?14:11;hold=auto?t.hold||0:0;more=t.more||null}
 function tick(dt){
  Go.pace=0;if(!on){if(!pill.hidden&&mode!=='free')pill.hidden=true;return}
  if(mode!=='free'||C[cur]!==c)return stop()
  if(!way)return;labels();if(stage!=='walk'||moving)return
  if(Go.fly||Go.tour||Go.land){if(auto){auto=false;buttons()}way.rest();return}
  if(hypot(...Go.stick)>.05||Go.lock||['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].some(k=>keys[k])){if(auto){auto=false;hold=0;buttons()}}
  const bend=way.count();if(prog>=d.laps)return finish()
  const n=lap(),f=prog-n;count()
  // each explanation comes when its place comes
  let t=null;for(const q of d.tips)if(q.laps.includes(n)&&f>=q.at&&(!t||q.at>t.at))t=q
  if(t){const id=n+':'+t.at;if(id!==shown){shown=id;tip(t)}}
  if(n>last){if(last>=0)say(`أتممت ${AR(n)} من ${AR(d.laps)}`,2600);last=n}
  if(hold>0)hold-=dt;if(more&&(auto?hold<=0:openT<4))tip(more)
  if(openT>0&&(openT-=dt)<=0)fold(false)
  if(guard){if(hypot(Go.pos.x-guard.x,Go.pos.z-guard.z)<guard.walk+.25){if(!near){near=1;say('الحِجر من الكعبة. طُف من ورائه',3600)}}else near=0}
  if(abs(wrap(Go.ty-wasYaw))>.0005)lookT=0;lookT+=dt
  if(auto){Go.stuck=0;Go.pace=way.pace();if(hold>0)Go.walkTo=null;else{const [a,b]=way.next();(Go.walkTo??=new T.Vector3()).set(a,Go.feet,b)}
   // the view is the visitor's: it comes back to the way only some seconds after the last look, and gently. While standing on Safa or Marwa it turns to the qibla
   if(!dg&&lookT>4.5){const k=cl((lookT-4.5)/2.5),y=hold>0?Math.atan2(-Go.pos.x,-Go.pos.z):way.yaw();Go.ty+=wrap(y-Go.ty)*(1-exp(-1.3*k*dt));Go.tp+=(.1-Go.tp)*(1-exp(-.9*k*dt))}else if(!dg)Go.ty+=bend}
  wasYaw=Go.ty}
 return {offer,open,go,begin,skip,stop,tick,get state(){return {on,step,stage,auto,hold:+hold.toFixed(1),lap:way?lap():0,prog,shown}}}
})()
