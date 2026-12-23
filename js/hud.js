'use strict'
// Hands: joystick, buttons, menu, photo, tour. Uses the names defined in main.js and walk.js.
const AR=x=>x.toLocaleString('ar-EG'),B=document.body.classList;let sayT;const say=(x,ms=3200)=>{$('#say').textContent=x;$('#say').classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>$('#say').classList.remove('on'),ms)}
const menuOpen=()=>!$('#menu').hidden,menu=o=>{$('#menu').hidden=!o;$('#name').setAttribute('aria-expanded',o)};$('#name').onclick=()=>menu(!menuOpen())
const clean=o=>{B.toggle('clean',o);menu(false);if(o)say('المس الشاشة مرة لترجع الأزرار',2600)};$('#mClean').onclick=()=>clean(true)
function uiFree(){$('#name span').textContent=C[cur].n;$('#tip').textContent=matchMedia('(pointer:coarse)').matches?'ضع إبهامك يسار الشاشة وحرّكه لتمشي، واسحب يمينها لتنظر. وزر «طيران» يرفعك فوق المكان':'اضغط على المشهد لتنظر بالماوس، وامشِ بـ W A S D، وللطيران F';Go.step=Sound.step;sync();Guide.offer()}
function sync(){B.toggle('fly',Go.fly&&!Go.tour);B.toggle('film',!!Go.tour);$('#wing').setAttribute('aria-pressed',Go.fly);$('#wing span').textContent=Go.fly?'هبوط':'طيران';$('#gearb b').textContent=AR(Go.gear+1)}
let was='';setInterval(()=>{if(mode!=='free')return;const k=[Go.fly,!!Go.tour,Go.gear].join();if(k!==was){was=k;sync()}},120)
// stick: on a touch screen it comes to wherever the thumb lands on the lower left, and follows a thumb that slides away
const jo=$('#stick'),kn=$('#stick i')
const joy=(()=>{let id=null,x0=0,y0=0,t0=0,go=false,home=null
 const R0=()=>jo.clientWidth*.36,place=()=>{const b=home;jo.style.transform=`translate(${x0-b.x}px,${y0-b.y}px)`}
 const centre=()=>{jo.style.transform='';const b=jo.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}}
 function drag(e){const r=R0();let x=e.clientX-x0,y=e.clientY-y0,d=hypot(x,y);if(d>r){const k=1-r/d;if(e.pointerType!=='mouse'){x0+=x*k;y0+=y*k;place()}x*=r/d;y*=r/d;d=r}
  kn.style.transform=`translate(${x}px,${y}px)`;const m=max(0,(d/r-.1)/.9),n=d||1;Go.stick=[x/n*m,-y/n*m]}
 return {down(e,el){if(id!=null)return false;const mouse=e.pointerType==='mouse';if(el===cv&&(mouse||Go.tour||B.contains('clean')||menuOpen()||e.clientX>innerWidth*.46||e.clientY<innerHeight*.42))return false
   e.preventDefault();id=e.pointerId;el.setPointerCapture(id);home=centre();x0=mouse?home.x:e.clientX;y0=mouse?home.y:e.clientY;t0=e.timeStamp;go=mouse;if(mouse){jo.classList.add('on');drag(e)}return true},
  move(e){if(e.pointerId!==id)return false;if(!go){if(hypot(e.clientX-x0,e.clientY-y0)<7)return true;go=true;jo.classList.add('on');place()}drag(e);return true},
  up(e){if(e.pointerId!==id)return false;id=null;const tap=!go&&e.timeStamp-t0<350;go=false;jo.classList.remove('on');jo.style.transform=kn.style.transform='';Go.stick=[0,0];return tap?'tap':true}}})()
jo.onpointerdown=e=>joy.down(e,jo);jo.onpointermove=joy.move;jo.onpointerup=jo.onpointercancel=jo.onlostpointercapture=cv.onlostpointercapture=joy.up
for(const [b,v] of [['#up',1],['#dn',-1]]){const e=$(b);e.onpointerdown=q=>{e.setPointerCapture(q.pointerId);Go.up=v};e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>{if(Go.up===v)Go.up=0};e.oncontextmenu=q=>q.preventDefault()}
const land=()=>{if(!Go.down())say('لا يوجد مكان آمن للهبوط هنا. اقترب من الساحة')};$('#landb').onclick=land
$('#wing').onclick=()=>{if(Go.fly)land();else{Go.toggle();if(!SET.flown){SET.flown=1;keep();say('أنت الآن تطير. ارفع أو انزل بالسهمين، و«اهبط هنا» ترجعك للأرض',4200)}}sync()}
$('#gearb').onclick=()=>{Go.gear=(Go.gear+1)%3;say(['تحليق بطيء للتفاصيل','بين المباني والساحات','نظرة واسعة من فوق'][Go.gear],1800);sync()}
const veil=f=>{$('#veil').classList.add('on');setTimeout(()=>{f();$('#veil').classList.remove('on')},260)};$('#mSafe').onclick=()=>{menu(false);veil(()=>Go.safe())}
$('#mTour').onclick=()=>{menu(false);Go.film();$('#fPlay').textContent='إيقاف مؤقت';$('#fSpeed').textContent='السرعة ×١';sync()}
$('#fPlay').onclick=()=>{const t=Go.tour;if(!t)return;t.play=!t.play;$('#fPlay').textContent=t.play?'إيقاف مؤقت':'استكمال'};$('#fSpeed').onclick=()=>{const t=Go.tour;if(!t)return;t.speed=t.speed===1?1.6:t.speed===1.6?.6:1;$('#fSpeed').textContent='السرعة ×'+AR(t.speed)};$('#fTake').onclick=()=>{Go.take();sync();say('الكاميرا معك الآن')};$('#fEnd').onclick=()=>{const t=Go.tour;if(!t)return;veil(()=>{Go.tour=null;Go.safe();sync()})}
$('#mTime').append(...['الفجر','الصباح','الظهر','الغروب','الليل'].map((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>setT(i);return b}))
let snap=false;$('#shot').onclick=()=>snap=true;function photo(){if(!snap)return;snap=false;cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`afaq-${C[cur].id}-${Date.now()}.jpg`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)},'image/jpeg',.94);$('#veil').classList.add('snap');setTimeout(()=>$('#veil').classList.remove('snap'),160);say('حفظنا الصورة على جهازك',1900)}
function freeKey(e){if(e.repeat)return;const k=e.code;if(k==='KeyF')$('#wing').click();else if(k==='Escape'){if(B.contains('clean'))clean(false);menu(false)}else if(k==='Digit1'||k==='Digit2'||k==='Digit3')Go.gear=+k[5]-1;if(['Space','ArrowUp','ArrowDown'].includes(k))e.preventDefault();sync()}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===cv&&mode==='free')Go.look(cl(e.movementX,-160,160)*.0022*SET.sens,cl(e.movementY,-160,160)*.0022*SET.sens)})
addEventListener('beforeunload',e=>{if(mode==='free'&&keys.KeyW&&(keys.ControlLeft||keys.ControlRight))e.preventDefault()}) // Ctrl+W while flying down must not close the page
$('#bob').onclick=()=>{SET.bob=!SET.bob;keep();$('#bob').setAttribute('aria-pressed',SET.bob)};$('#bob').setAttribute('aria-pressed',SET.bob);$('#sens').value=SET.sens;$('#sens').oninput=e=>{SET.sens=+e.target.value;keep()}
