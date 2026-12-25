'use strict'
// How many visits: one line to goatcounter.com when the page opens, one for the first entry to each place, one for the first recitation. No cookies, no names, nothing kept here.
// CODE is the short name of Abdo's own account there; empty means nothing is ever sent. Only the published page counts, never a local or trial copy.
// To leave a device out of the count, open the page once with ?nocount on it.
globalThis.Count=(()=>{
 const CODE='afaq-app',sent=new Set();let off=false
 try{if(new URLSearchParams(location.search).has('nocount'))localStorage.setItem('skipgc','t');off=localStorage.getItem('skipgc')==='t'}catch{}
 const live=!!CODE&&!off&&location.hostname==='abdokita.github.io'&&!location.pathname.includes('/try/')
 function hit(p,t,event){if(!live||sent.has(p))return;sent.add(p)
  const d={p,t,s:screen.width,b:navigator.webdriver?153:0,rnd:Math.random().toString(36).slice(2,7)};if(event)d.e=true;else{d.r=document.referrer;if(/[?&](utm_|ref=)/.test(location.search))d.q=location.search}
  const u=`https://${CODE}.goatcounter.com/count?`+Object.entries(d).filter(([,v])=>v!=='').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&')
  try{if(!navigator.sendBeacon?.(u))new Image().src=u}catch{}}
 const open=()=>hit('/','آفاق');if(document.visibilityState==='visible')open();else document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&open())
 return {place:c=>c?.id&&hit('place-'+c.id,'دخل: '+(c.n||c.id),true),quran:e=>hit(e?'quran-egypt':'quran-haram',e?'شغّل القرآن: قرّاء مصريين':'شغّل القرآن: أئمة الحرمين',true)}})()
