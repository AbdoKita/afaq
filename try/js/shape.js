'use strict'
// Pictures are opened away from the main thread, already the right way up for the graphics card. Older Safari and Firefox get the plain way.
globalThis.picture=(()=>{const a=navigator.userAgent,ff=a.match(/Firefox\/(\d+)/),sf=!/Chrome|Chromium|CriOS|Edg/.test(a)&&/Safari/.test(a)?+(a.match(/Version\/(\d+)/)?.[1]||0):99,ios=/iPhone|iPad/.test(a)?+(a.match(/OS (\d+)_/)?.[1]||0):99
 const plain=u=>{const i=new Image();i.src=u;return i.decode().then(()=>i)},quick=!!globalThis.createImageBitmap&&!(ff&&ff[1]<98)&&sf>=17&&ios>=17
 return u=>quick?fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.blob()}).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})):plain(u)})()
// Small tools for opening real doorways in ready-made walls and for building plain blocks.
globalThis.Shape={
 // keep only the triangles for which keep(cx,cy,cz) holds
 pick(T,g,keep){const p=g.attributes.position,i=g.index.array,o=[];for(let k=0;k<i.length;k+=3){const [a,b,c]=[i[k],i[k+1],i[k+2]];if(keep((p.getX(a)+p.getX(b)+p.getX(c))/3,(p.getY(a)+p.getY(b)+p.getY(c))/3,(p.getZ(a)+p.getZ(b)+p.getZ(c))/3))o.push(a,b,c)}const q=g.clone();q.setIndex(o);return q},
 // cut by the plane axis=v, keeping the side where sign*(coordinate-v)>=0
 cut(T,g,axis,v,sign){const n=Object.keys(g.attributes),s=n.map(k=>g.attributes[k]),i=g.index.array,p=g.attributes.position,co=[p.getX,p.getY,p.getZ][axis],N=p.count,D=new Float32Array(N),keep=[],extra=[]
  for(let a=0;a<N;a++)D[a]=sign*(co.call(p,a)-v);const get=(q,a,c)=>c===0?q.getX(a):c===1?q.getY(a):c===2?q.getZ(a):q.getW(a);let m=N
  const mid=(a,b)=>{extra.push([a,b,D[a]/(D[a]-D[b])]);return m++}
  for(let k=0;k<i.length;k+=3){const a=i[k],b=i[k+1],c=i[k+2],z=(D[a]>=0)+(D[b]>=0)+(D[c]>=0);if(z===3){keep.push(a,b,c);continue}if(!z)continue;const P=[a,b,c],R=[];for(let j=0;j<3;j++){const x=P[j],y=P[(j+1)%3];if(D[x]>=0)R.push(x);if((D[x]>=0)!==(D[y]>=0))R.push(mid(x,y))}for(let j=2;j<R.length;j++)keep.push(R[0],R[j-1],R[j])}
  const q=new T.BufferGeometry(),map=new Int32Array(m).fill(-1);let u=0;const idx=keep.map(a=>map[a]<0?map[a]=u++:map[a]);n.forEach((k,j)=>{const S=s[j],w=S.itemSize,o=new Float32Array(u*w);for(let a=0;a<m;a++){const t=map[a];if(t<0)continue;if(a<N)for(let c=0;c<w;c++)o[t*w+c]=get(S,a,c);else{const [x,y,f]=extra[a-N];for(let c=0;c<w;c++){const h=get(S,x,c);o[t*w+c]=h+(get(S,y,c)-h)*f}}}q.setAttribute(k,new T.BufferAttribute(o,w))});q.setIndex(idx);return q},
 // take a box [x0,y0,z0,x1,y1,z1] out of a mesh: a doorway, or the room behind it
 hole(T,g,b){let rest=g;const out=[];for(let a=0;a<3;a++)for(const [v,s] of [[b[a],1],[b[a+3],-1]]){const o=this.cut(T,rest,a,v,-s);if(o.index.count)out.push(o);rest=this.cut(T,rest,a,v,s);if(!rest.index.count)return out.length>1?this.join(T,out):out[0]??rest}return out.length?this.join(T,out):rest.setIndex([])??rest},
 // a block whose picture keeps its real size; ao darkens it where it meets the ground
 box(T,w,h,d,size=4,foot=.6){const b=new T.BoxGeometry(w,h,d).translate(0,h/2,0),u=b.attributes.uv,n=b.attributes.normal,p=b.attributes.position;for(let i=0;i<u.count;i++){const X=Math.abs(n.getX(i))>.5,Y=Math.abs(n.getY(i))>.5;u.setXY(i,(X?p.getZ(i):p.getX(i))/size,(Y?p.getZ(i):p.getY(i))/size)}b.setAttribute('ao',new T.Float32BufferAttribute(Array.from({length:u.count},(_,i)=>p.getY(i)<.05?foot:1),1));return b},
 join(T,L){const o=new T.BufferGeometry(),I=[];let v=0;for(const g of L){for(const k of g.index.array)I.push(k+v);v+=g.attributes.position.count}for(const k of Object.keys(L[0].attributes)){const s=L[0].attributes[k].itemSize,a=new Float32Array(v*s);let w=0;for(const g of L){a.set(g.attributes[k].array,w);w+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,s))}o.setIndex(I);return o},
 at(T,x,y,z,r=0,s=1,sy=s,sz=s){return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(s,sy,sz))}
}
