'use strict'
// Quran on request while walking: the reciters are imams of the two holy mosques, or the great reciters of Egypt. It never starts by itself, and nothing is mixed with the voice.
// The files stay at mp3quran.net and are played from there. The names of the surahs come from mp3quran.net and were compared with api.quran.com, in order.
globalThis.Quran=(()=>{
 const N='الفاتحة،البقرة،آل عمران،النساء،المائدة،الأنعام،الأعراف،الأنفال،التوبة،يونس،هود،يوسف،الرعد،إبراهيم،الحجر،النحل،الإسراء،الكهف،مريم،طه،الأنبياء،الحج،المؤمنون،النور،الفرقان،الشعراء،النمل،القصص،العنكبوت،الروم،لقمان،السجدة،الأحزاب،سبأ،فاطر،يس،الصافات،ص،الزمر،غافر،فصلت،الشورى،الزخرف،الدخان،الجاثية،الأحقاف،محمد،الفتح،الحجرات،ق،الذاريات،الطور،النجم،القمر،الرحمن،الواقعة،الحديد،المجادلة،الحشر،الممتحنة،الصف،الجمعة،المنافقون،التغابن،الطلاق،التحريم،الملك،القلم،الحاقة،المعارج،نوح،الجن،المزمل،المدثر،القيامة،الإنسان،المرسلات،النبأ،النازعات،عبس،التكوير،الانفطار،المطففين،الانشقاق،البروج،الطارق،الأعلى،الغاشية،الفجر،البلد،الشمس،الليل،الضحى،الشرح،التين،العلق،القدر،البينة،الزلزلة،العاديات،القارعة،التكاثر،العصر،الهمزة،الفيل،قريش،الماعون،الكوثر،الكافرون،النصر،المسد،الإخلاص،الفلق،الناس'.split('،'),HOST='https://cdn.mp3quran.net/audio/'
 const M={makkah:['المسجد الحرام',[['abdulrahman-sudais','عبدالرحمن السديس'],['maher-muaiqly','ماهر المعيقلي'],['abdullah-juhani','عبدالله الجهني'],['yasser-dosari','ياسر الدوسري']]],
  madinah:['المسجد النبوي',[['ali-hudhaifi','علي الحذيفي'],['abdulmohsen-qasim','عبدالمحسن القاسم'],['salah-budair','صلاح البدير'],['abdullah-buaijan','عبدالله البعيجان']]],
  egypt:['مصر',[['mahmoud-husary','محمود خليل الحصري'],['muhammad-minshawi','محمد صديق المنشاوي'],['abdulbasit-abdulsamad/r3','عبدالباسط عبدالصمد'],['mustafa-ismail','مصطفى إسماعيل'],['mahmoud-banna','محمود علي البنا'],['muhammad-tablawi','محمد الطبلاوي'],['muhammad-jibreel','محمد جبريل']]]}
 const all=[...M.makkah[1],...M.madinah[1],...M.egypt[1]],nile=r=>M.egypt[1].some(q=>q[0]===r),el=(t,p,o)=>{const e=Object.assign(document.createElement(t),o);p?.append(e);return e},hud=$('#hud')
 const btn=el('button',hud,{id:'qb',type:'button',innerHTML:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.500C9.500 4.800 6.500 4.300 3 4.500v13.500c3.500-.200 6.500.300 9 2 2.500-1.700 5.500-2.200 9-2V4.500c-3.500-.200-6.500.300-9 2zM12 6.500V20"/></svg><span>قرآن</span>'})
 const card=el('section',hud,{id:'qcard',hidden:true});btn.setAttribute('aria-expanded',false);btn.setAttribute('aria-controls','qcard');card.setAttribute('aria-label','تلاوة القرآن')
 const top=el('div',card,{className:'top'});el('h2',top,{textContent:'تلاوة القرآن'});const x=el('button',top,{type:'button',textContent:'إغلاق'})
 const tabs=el('div',card,{className:'tabs'}),tab=[['أئمة الحرمين',false],['قرّاء مصريين',true]].map(([textContent,e])=>el('button',tabs,{type:'button',textContent,onclick:()=>{const q=SET.quran||{};if(nile(rs.value)!==e){list(e);const w=q[e?'e':'h'];if(all.some(z=>z[0]===w)&&nile(w)===e)rs.value=w;change()}}}));tabs.setAttribute('role','group');tabs.setAttribute('aria-label','القارئ')
 const field=(id,t)=>{const l=el('label',card,{htmlFor:id});el('b',l,{textContent:t});return el('select',l,{id})},rs=field('qr','الشيخ'),ss=field('qs','السورة')
 N.forEach((n,i)=>el('option',ss,{value:i+1,textContent:`${i+1}. ${n}`}))
 const go=el('button',card,{type:'button',className:'main'}),note=el('p',card,{className:'note'}),src=el('small',card,{textContent:'التلاوات من mp3quran.net'});note.setAttribute('role','status')
 let a,on=false,held=0,late=0,want=''
 const LOST='التلاوة محتاجة نت',pick=()=>{const s=SET.quran||{},c=C[cur]?.id||'';return {r:all.some(q=>q[0]===s.r)?s.r:M[c.startsWith('madinah')?'madinah':'makkah'][1][0][0],s:s.s>=1&&s.s<=114?s.s:1}}
 const url=p=>HOST+p.r+(p.r.includes('/')?'/':'/r1/')+String(p.s).padStart(3,'0')+'.mp3'
 function show(t){btn.classList.toggle('on',on);go.textContent=on?'إيقاف':held>1&&want===url(pick())?'كمّل التلاوة':'تشغيل';if(t!=null)note.textContent=t}
 function fill(){const p=pick();list(nile(p.r));rs.value=p.r;ss.value=p.s;show()}
 function list(e){const c=C[cur]?.id||'';rs.textContent='';tab.forEach((b,i)=>b.setAttribute('aria-pressed',!!i===e));if(e){for(const [v,t] of M.egypt[1])el('option',rs,{value:v,textContent:t});return}for(const k of c.startsWith('madinah')?['madinah','makkah']:['makkah','madinah']){const g=el('optgroup',rs,{label:'أئمة '+M[k][0]});for(const [v,t] of M[k][1])el('option',g,{value:v,textContent:t})}}
 function stop(t=''){clearTimeout(late);if(a&&on&&a.currentTime)held=a.currentTime;on=false;a?.pause();show(t)}
 function lost(){stop(LOST);a.removeAttribute('src');a.load()}
 function player(){if(a)return;a=new Audio();a.preload='none'
  a.onplaying=()=>{if(!on){a.pause();return}clearTimeout(late);show('');globalThis.Count?.quran(nile(pick().r))};a.onwaiting=()=>{if(on){show('جارٍ التحميل…');watch()}}
  a.onended=()=>{on=false;held=0;show('')};a.onerror=()=>{if(on)lost()};a.onpause=()=>{if(on&&a.paused&&!a.ended)stop()}} // paused from the headset or by a call
 const watch=()=>{clearTimeout(late);late=setTimeout(()=>on&&lost(),25000)}
 function play(){const p=pick(),u=url(p);if(navigator.onLine===false){show(LOST);return}player();if(!Sound.on)Sound.toggle()
  if(want!==u){want=u;held=0}if(a.getAttribute('src')!==u){a.src=u;if(held>1){const t=held;a.addEventListener('loadedmetadata',()=>{a.currentTime=t},{once:true})}}
  on=true;show('جارٍ التحميل…');watch();a.play().catch(e=>{if(on&&e.name!=='AbortError'&&want===u)lost()})}
 function change(){SET.quran={...SET.quran,r:rs.value,s:+ss.value,[nile(rs.value)?'e':'h']:rs.value};keep();if(on){on=false;a.pause();held=0;play()}else show('')}
 const open=v=>{if(v){fill();menu(false)}card.hidden=!v;btn.setAttribute('aria-expanded',v)}
 btn.onclick=()=>open(card.hidden);x.onclick=()=>open(false);rs.onchange=ss.onchange=change;go.onclick=()=>on?stop():play()
 card.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){open(false);btn.focus()}})
 $('#name').addEventListener('click',()=>open(false));document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)stop()});addEventListener('pagehide',()=>on&&stop())
 show('')
 return {get on(){return on},stop(){if(on)stop();if(!card.hidden)open(false)},get state(){return {on,src:a?.getAttribute('src')||'',t:a?.currentTime||0,note:note.textContent,go:go.textContent}}}})()
