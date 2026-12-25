'use strict'
// Keeping آفاق on the phone as an app. Quiet by rule: a button at home after the first visit to a place, one in the settings, nothing pops up by itself.
;(()=>{
 const T=new URLSearchParams(location.search).get('install'),UA=navigator.userAgent,L=localStorage // ?install=ios|chrome-ios|android|insta-ios|insta-android shows a sheet for checking
 const ios=T?/ios/.test(T):/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,droid=T?/android/.test(T):/Android/.test(UA)
 const inside=T?/insta/.test(T):/Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|musical_ly|BytedanceWebview|TikTok|Snapchat|Twitter|; wv\)/i.test(UA),crios=T?T==='chrome-ios':/CriOS|FxiOS|EdgiOS/.test(UA)
 const app=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
 const add=/[?&]add\b/.test(location.search),url=location.origin+location.pathname.replace(/index\.html$/,'')+'?add' // ?add: they came out of Instagram to install, so the guide opens for them
 const I=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,share=I('<path d="M12 15V3.500M8 7l4-3.700L16 7M8 10.500H5.500v10h13v-10H16"/>'),plus=I('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'),dots=I('<g fill="currentColor" stroke="none"><circle cx="6" cy="12" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="18" cy="12" r="1.900"/></g>'),phone=I('<rect x="6.500" y="3" width="11" height="18" rx="2.500"/><path d="M12 7.500v6M9.500 11l2.500 2.600 2.500-2.600"/>'),globe=I('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>')
 const step=(i,t,s='')=>`<li>${i}<span>${t}${s&&`<small>${s}</small>`}</span></li>`
 const home=$('#minst'),set=$('#sinst'),e=$('#inst');let back=null
 function sheet(){
  let h='',b=''
  if(inside){h=step(dots,'المس النقط فوق الشاشة')+step(globe,'اختار «فتح في المتصفح»','وفي المتصفح هتلاقي زرار «ثبّت آفاق»');b=(droid?`<a class="go" href="intent://${url.replace(/^https?:\/\//,'')}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end">افتح في المتصفح</a>`:'')+'<button class="cp">انسخ اللينك</button>'}
  else if(window.__inst)b='<button class="go do">ثبّت</button>'
  else if(ios)h=step(share,'المس زر المشاركة',crios?'فوق، جنب العنوان':'تحت الشاشة. لو مش باين، المس النقط ⋯ الأول')+step(plus,'اختار «إضافة إلى الشاشة الرئيسية»','انزل شوية في القايمة لحد ما تلاقيها')+step(phone,'المس «إضافة»','وآفاق هيبقى جنب تطبيقاتك')
  else h=step(dots,'افتح قايمة المتصفح','النقط اللي فوق أو تحت الشاشة')+step(phone,'اختار «تثبيت التطبيق»','أو «إضافة إلى الشاشة الرئيسية»')
  e.innerHTML=`<div class="bx" role="dialog" aria-modal="true" aria-labelledby="instT"><button class="cl" aria-label="إغلاق">${I('<path d="m6 6 12 12M18 6 6 18"/>')}</button><img src="${document.querySelector('link[rel=icon]').href}" alt=""><h2 id="instT">${inside?'افتح آفاق في المتصفح':'ثبّت آفاق على موبايلك'}</h2><p>${inside?'التثبيت مش بيشتغل من جوه التطبيق ده':'يفتح بلمسة من شاشتك، من غير متجر'}</p>${h&&`<ol>${h}</ol>`}<div class="bt">${b}</div></div>`
  e.querySelector('.cl').onclick=shut
  const go=e.querySelector('.do'),cp=e.querySelector('.cp')
  if(go)go.onclick=async()=>{const w=window.__inst;window.__inst=null;shut();try{await w.prompt();await w.userChoice}catch{}paint()}
  if(cp)cp.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(url);ok=true}catch{const t=document.createElement('textarea');t.value=url;t.style.cssText='position:fixed;opacity:0';e.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}cp.textContent=ok?'اتنسخ. الصقه في المتصفح':url}
 }
 function open(){if(inside&&!T)history.replaceState(null,'',url);sheet();back=document.activeElement;e.hidden=false;e.querySelector('.go,.cp,.cl').focus({preventScroll:true})}
 function shut(){e.hidden=true;back?.focus?.({preventScroll:true})}
 function paint(){const can=!app()&&!L.installed&&(ios||droid||!!window.__inst||!!T);set.hidden=!can;home.hidden=!can||!(L.been||L.stamps||T||add)}
 home.onclick=open;set.querySelector('button').onclick=open;e.onclick=v=>{if(v.target===e)shut()};addEventListener('keydown',v=>{if(v.key==='Escape'&&!e.hidden)shut()})
 addEventListener('beforeinstallprompt',()=>{delete L.installed;setTimeout(()=>{paint();if(!e.hidden)sheet()})});addEventListener('appinstalled',()=>{L.installed=1;window.__inst=null;shut();paint();say('آفاق بقى على موبايلك')})
 if(app())L.installed=1
 // the phone's own bar follows the picture: night sky at home, ivory in the places
 const bar=document.querySelector('meta[name=theme-color]');let was=''
 setInterval(()=>{if(mode==='free'&&!L.been){L.been=1;paint()}const c=mode==='map'||mode==='load'&&START==='map'?'#071615':'#f3efe5';if(c!==was)bar.content=was=c},700)
 // an installed app can stay open for days: coming back to the home screen after a while brings the new version
 const v=document.documentElement.dataset.v;let left=0
 if(v)document.addEventListener('visibilitychange',async()=>{if(document.hidden){left=Date.now();return}if(!left||Date.now()-left<18e5||mode!=='map')return;try{const n=await fetch('version.json',{cache:'no-store'}).then(r=>r.json());if(String(n.v)!==v&&mode==='map')location.reload()}catch{}})
 paint();if(T||add&&!inside&&!app()){const t=setInterval(()=>{if(mode==='load')return;clearInterval(t);if(!set.hidden)setTimeout(open,1200)},300)}
})()
