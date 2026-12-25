'use strict'
// The tall minaret of the Prophet's Mosque, one shape for the street outside and for the courtyard inside. Needs m3d/streets3d.js.
globalThis.minaret3d=(()=>{
 const {PI,sin,cos,abs,min,max,hypot,round}=Math,W=[1,1,1]
 function minaret(){const m=streets3d.maker(),c=[.85,.75,.66],L=[.93,.85,.75],d=[.52,.43,.35],k=[.13,.1,.08]
  // stepped cornice with rows of small niches; the balcony stands on it. r: half the width of the shaft, n: sides (0 is round)
  const N=n=>n||28,R=(q,n)=>n?q/cos(PI/n):q,at=(q,y,a)=>[q*sin(a),y,q*cos(a)]
  const shelf=(y,r,n,out,h,par)=>{const P=[[r,y]];for(let i=0;i<4;i++){const q=r+out*(i+1)/4,Y=y+h*(i+1)/4;P.push([q-out/8,Y-h/4+.02],[q,Y-h/9],[q,Y])}m.prism('p',0,0,P.map(([q,Y])=>[R(q,n),Y]),N(n),L);const S=n||1,W0=n?2*r*Math.tan(PI/n):2*PI*r;for(let i=0;i<3;i++){const q=r+out*(i+.55)/4,Y=y+h*i/4,cnt=n===4?9:n?4:26;for(let s=0;s<S;s++)for(let j=0;j<cnt;j++){if(n){const a=s*2*PI/n,w=W0*(1+out*i/r/4)/cnt,x=(j-(cnt-1)/2+(i%2?.25:0))*w;m.turned(0,0,0,a);m.quad('p',[x-w*.3,Y+.03,q+.05],[x+w*.3,Y+.03,q+.05],[x+w*.12,Y+h*.2,q+out/5],[x-w*.12,Y+h*.2,q+out/5],[0,-.4,1],d);m.turned()}else{const a=(j+(i%2)/2)*2*PI/cnt,e=.075;m.quad('p',at(q+.05,Y+.03,a-e),at(q+.05,Y+.03,a+e),at(q+out/5,Y+h*.2,a+e*.4),at(q+out/5,Y+h*.2,a-e*.4),[sin(a),-.4,cos(a)],d)}}}
   // parapet of the balcony: panels between posts
   const q=r+out,Y=y+h;m.prism('p',0,0,[[R(q,n),Y],[R(q,n),Y+par],[R(q-.22,n),Y+par],[R(q-.22,n),Y+.02],[.1,Y+.02]],N(n),L);const cnt=n===4?6:n?3:20;for(let s=0;s<S;s++)for(let j=0;j<cnt;j++){if(n){const w=2*q*Math.tan(PI/n)/cnt,x=(j-(cnt-1)/2)*w;m.turned(0,0,0,s*2*PI/n);m.quad('p',[x-w*.34,Y+.2,q+.02],[x+w*.34,Y+.2,q+.02],[x+w*.34,Y+par-.2,q+.02],[x-w*.34,Y+par-.2,q+.02],[0,0,1],d);m.quad('p',[x-w*.2,Y+par/2,q+.04],[x,Y+par*.24,q+.04],[x+w*.2,Y+par/2,q+.04],[x,Y+par*.76,q+.04],[0,0,1],L);m.turned()}else{const a=j*2*PI/cnt,e=.1;m.quad('p',at(q+.02,Y+.2,a-e),at(q+.02,Y+.2,a+e),at(q+.02,Y+par-.2,a+e),at(q+.02,Y+par-.2,a-e),[sin(a),0,cos(a)],d)}}}
  // a pointed opening on one face
  const slot=(x,y,w,h,z,col=k)=>{const r=w/2;m.quad('p',[x-r,y,z],[x+r,y,z],[x+r,y+h-w,z],[x-r,y+h-w,z],[0,0,1],col);m.quad('p',[x-r,y+h-w,z],[x+r,y+h-w,z],[x,y+h,z],[x,y+h,z],[0,0,1],col)}
  m.prism('ash',0,0,[[4.15,0],[4.05,23.2]],4,[.98,.88,.8],4);for(let i=0;i<4;i++){m.turned(0,0,0,i*PI/2);const z=2.98;m.box('p',-.62,2,2.7,.62,21.4,z+.06,L,'xXYZ');for(let y=2.6;y<20.6;y+=1.15){m.quad('p',[-.36,y+.55,z+.08],[0,y,z+.08],[.36,y+.55,z+.08],[0,y+1.1,z+.08],[0,0,1],d);m.quad('p',[-.17,y+.55,z+.1],[0,y+.28,z+.1],[.17,y+.55,z+.1],[0,y+.82,z+.1],[0,0,1],k)}for(const y of [21.9,22.5])m.box('p',-2.9,y,2.6,2.9,y+.16,z+.12,L,'yYZ');m.turned()}
  shelf(23.2,2.87,4,1.25,3,1.35);
  m.prism('p',0,0,[[2.95,26.2],[2.95,30.2],[2.75,30.4],[2.7,43.8]],8,c);for(let i=0;i<8;i++){const a=i*PI/4+PI/8,z=2.52;m.turned(0,0,0,i*PI/4);slot(0,30.9,1.05,5.6,z+.06);m.box('p',-.8,36.7,z-.1,.8,36.95,z+.1,L,'yZ');slot(0,37.5,.55,2,z+.04);for(let j=0;j<8;j++){const t=j*PI/4,P=(q,u)=>[q*sin(u),41.3+q*cos(u),z+.05];m.quad('p',P(.42,t),P(.42,t+PI/4),P(.2,t+PI/4),P(.2,t),[0,0,1],L);m.quad('p',P(.2,t),P(.2,t+PI/8),P(.2,t+PI/4),[0,41.3,z+.05],[0,0,1],k)}m.turned();for(const e of [-.16,0,.16])m.tube('p',2.86*sin(a+e*.62),2.86*cos(a+e*.62),[[.15,30.4],[.12,30.7],[.12,34.3],[.21,34.9]],6,[.95,.93,.88]);m.turned(2.82*sin(a),0,2.82*cos(a),a);m.box('p',-.62,34.9,-.3,.62,35.5,.24,L,'xXyYZ');m.turned()}
  shelf(43.8,2.5,8,1.05,2.6,1.2);
  m.tube('p',0,0,[[2.3,46.4],[2.3,49],[2.2,49.2],[2.16,62.4]],24,c);for(let r=0;r<11;r++)for(let i=0;i<24;i++){const a=i*PI/12,b=a+PI/12,y=50+r*1.1,u=i%2?.55:0,v=i%2?0:.55;m.quad('p',at(2.23,y+u,a),at(2.23,y+v,b),at(2.23,y+v+.42,b),at(2.23,y+u+.42,a),[sin(a),0,cos(a)],r%2?L:d)}
  shelf(62.4,2.16,0,.85,2.2,1.1);
  m.tube('p',0,0,[[1.5,64.6],[1.5,75]],16,c);for(let i=0;i<8;i++){const a=i*PI/4;m.tube('p',1.72*sin(a+PI/8),1.72*cos(a+PI/8),[[.16,64.6],[.13,65],[.13,69.6],[.24,70.2]],6,[.95,.93,.88]);m.turned(0,0,0,a);slot(0,65.4,.7,5.6,1.53);m.turned()}m.tube('p',0,0,[[1.62,71.4],[1.8,71.7],[1.75,75]],20,c);
  shelf(75,1.75,0,.65,1.8,1);
  m.tube('p',0,0,[[1.35,76.8],[1.3,80.6],[1.55,81.1],[1.55,81.7],[1.2,81.9],[1.1,83.6],[1.3,84],[1.28,84.5],[.8,84.8],[.5,88],[.62,88.6],[1.05,90.6],[1.1,91.8],[.8,93.6],[.35,95],[.2,96]],18,L);m.tube('g',0,0,[[.2,96],[.5,96.8],[.2,97.6],[.12,97.9],[.36,98.5],[.1,99.2],[.07,101]],10,W);for(let i=0;i<16;i++){const P=j=>{const a=-PI/2+(j/16-.5)*2*PI*.86;return [[1.05*cos(a),102.3+1.05*sin(a)],[.86*cos(a),102.5+.86*sin(a)]]},[A,B]=P(i),[C,D]=P(i+1);for(const q of [-.09,.09])m.quad('g',[...A,q],[...C,q],[...D,q],[...B,q],[0,0,q>0?1:-1],W)}
  // green light on the balconies at night
  for(const [y,r] of [[64.7,1.62],[77,1.42],[82,1.3]]){m.tube('green',0,0,[[r,y],[r,y+1.6]],16,W)}for(let i=0;i<8;i++){const a=i*PI/4;m.tube('green',1.75*sin(a),1.75*cos(a),[[.2,82],[.2,83.4]],5,W)}return m}
 // L: where they stand (matrices; the shape is about 104 m high). Returns {hour(k)}: k is 0 by day and 1 at night
 function build(T,root,kit,L){const Z=streets3d,pic=Z.paint(T,4,4,{ppm:110,max:512,seed:93},P=>{P.stone(0,0,4,4,.8,.4,'#e3d3bd','rgba(116,96,76,.5)',.06,1);P.grain(700,.05)})
  const M={p:Z.flood(T,kit,'#fff0cf'),ash:Z.surface(T,kit,pic,{bumpScale:1.2,envMapIntensity:.5}),g:kit.mat({color:'#c79a45',metalness:.7,roughness:.35}),green:new T.MeshBasicMaterial({color:'#2fd07a',vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide})}
  const parts=Z.put(T,root,minaret(),M,L,{air:true,shadow:false});return {parts,hour:k=>{M.green.opacity=.9*k;M.green.visible=k>.02;M.p.emissiveIntensity=.72*k}}}
 return {shape:minaret,build}
})()
