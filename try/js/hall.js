'use strict'
// A prayer hall made of repeating bays: columns, arches, ceilings, lamps and walls, trimmed exactly at its own walls.
// tool: from holy3d (put, at …) · o: {set, bay, ceil, lamp, wall, X, Z, box:[x0,z0,x1,z1], M, skip(side,t), open(side,t), rug}
globalThis.WORLD??={};WORLD.hall=(T,root,tool,o)=>{
 const {PI,abs}=Math,S=Shape,[x0,z0,x1,z1]=o.box,M=o.M,at=(...a)=>M.clone().multiply(S.at(T,...a))
 const trim=(key,list,half)=>{const by={};for(const [x,z] of list){const c=[x-half[0]<x0-.01?x0-x:'',x+half[1]>x1+.01?x1-x:'',z-half[0]<z0-.01?z0-z:'',z+half[1]>z1+.01?z1-z:''],k=c.join();(by[k]??={c,L:[]}).L.push(at(x,0,z))}
  for(const {c,L} of Object.values(by))tool.put(key,L,root,g=>{if(c[0]!=='')g=S.cut(T,g,0,c[0],1);if(c[1]!=='')g=S.cut(T,g,0,c[1],-1);if(c[2]!=='')g=S.cut(T,g,2,c[2],1);if(c[3]!=='')g=S.cut(T,g,2,c[3],-1);return g},o.set)}
 trim(o.bay,o.X.flatMap(x=>o.Z.map(z=>[x,z])),[.95,6.05])
 const mids=(N,a,b)=>{const L=N.slice(1).map((n,i)=>(n+N[i])/2);for(let q=N[0]-3;q+3>a+.3;q-=6)L.unshift(q);for(let q=N[N.length-1]+3;q-3<b-.3;q+=6)L.push(q);return L},mx=mids(o.X,x0,x1),mz=mids(o.Z,z0,z1)
 const skip=o.noCeil||(()=>false);trim(o.ceil,mx.flatMap(x=>mz.filter(z=>!skip(x,z)).map(z=>[x,z])),[3,3])
 tool.put(o.lamp,o.X.slice(1).map((x,i)=>(x+o.X[i])/2).flatMap(x=>o.Z.slice(1).map((z,i)=>(z+o.Z[i])/2).filter(z=>!skip(x,z)).map(z=>at(x,0,z))),root,null,o.set)
 const by={};for(const [side,list,lo,hi,pose] of [['n',mx,x0,x1,t=>[t,0,z0,0]],['s',mx,x0,x1,t=>[t,0,z1,PI]],['w',mz,z0,z1,t=>[x0,0,t,PI/2]],['e',mz,z0,z1,t=>[x1,0,t,-PI/2]]]){if(o.skip?.(side))continue
  const dir=side==='n'||side==='e'?1:-1;for(const t of list){const a=max(-3,lo-t),b=min(3,hi-t),l=dir>0?a:-b,r=dir>0?b:-a,d=!!o.open?.(side,t),k=[l,r,d].join();(by[k]??={l,r,d,L:[]}).L.push(at(...pose(t)))}}
 for(const {l,r,d,L} of Object.values(by))tool.put(o.wall,L,root,g=>{if(l>-2.99)g=S.cut(T,g,0,l,1);if(r<2.99)g=S.cut(T,g,0,r,-1);return d?S.hole(T,g,[-1.5,-.1,-2,1.5,3.5,2]):g},o.set)
 function max(a,b){return a>b?a:b}function min(a,b){return a<b?a:b}
 const r=new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-PI/2),u=r.attributes.uv,p=r.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/3,p.getZ(i)/3);r.setAttribute('ao',new T.Float32BufferAttribute([1,1,1,1],1))
 const rug=new T.Mesh(r,o.rug);rug.applyMatrix4(at((x0+x1)/2,.015,(z0+z1)/2));rug.receiveShadow=true;rug.userData.air=true;root.add(rug)
}
