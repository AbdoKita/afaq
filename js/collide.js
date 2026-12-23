'use strict'
// Solid world: every mesh of a place is a wall, a step or a floor. Each different mesh is kept once with a small grid of its triangles;
// its copies are only matrices, so a whole mosque costs a few megabytes and builds in a moment.
globalThis.makeSolid=(T,root,skip,sliced)=>{
 const CELL=1.5,BIG=8,shapes=new Map(),inst=[],cells=new Map(),{floor,min,max,hypot,sqrt,abs}=Math
 function shape(g){
  if(shapes.has(g))return shapes.get(g);const p=g.attributes.position,ix=g.index?.array,n=ix?ix.length:p.count,A=new Float32Array(n*3),grid=new Map()
  for(let i=0;i<n;i++){const k=ix?ix[i]:i;A[i*3]=p.getX(k);A[i*3+1]=p.getY(k);A[i*3+2]=p.getZ(k)}
  for(let t=0;t<n/3;t++){const o=t*9,x0=floor(min(A[o],A[o+3],A[o+6])/CELL),x1=floor(max(A[o],A[o+3],A[o+6])/CELL),z0=floor(min(A[o+2],A[o+5],A[o+8])/CELL),z1=floor(max(A[o+2],A[o+5],A[o+8])/CELL);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x*4096+z;(grid.get(k)??grid.set(k,[]).get(k)).push(o)}}
  g.computeBoundingBox();const s={A,grid,box:g.boundingBox};shapes.set(g,s);return s}
 const rootInv=root.matrixWorld.clone().invert(),m=new T.Matrix4(),b=new T.Box3()
 const todo=[];root.traverse(a=>todo.push(a));const one=a=>{if(!a.isMesh||a.material.transparent||a.userData.air||a.geometry.userData.air||skip?.(a))return;const s=shape(a.geometry),n=a.isInstancedMesh?a.count:1
  for(let i=0;i<n;i++){const M=rootInv.clone().multiply(a.matrixWorld);if(a.isInstancedMesh){a.getMatrixAt(i,m);M.multiply(m)}b.copy(s.box).applyMatrix4(M);const id=inst.push({s,M:M.elements.slice(),I:M.clone().invert().elements.slice(),k:hypot(M.elements[0],M.elements[2]),y0:b.min.y,y1:b.max.y})-1
   for(let x=floor(b.min.x/BIG);x<=floor(b.max.x/BIG);x++)for(let z=floor(b.min.z/BIG);z<=floor(b.max.z/BIG);z++){const k=x*4096+z;(cells.get(k)??cells.set(k,[]).get(k)).push(id)}}}
 const work=(ms=1e9)=>{const t=performance.now();while(todo.length&&performance.now()-t<ms)one(todo.shift());return !todo.length};if(!sliced)work()
 const near=(x,z,r)=>{const o=new Set();for(let i=floor((x-r)/BIG);i<=floor((x+r)/BIG);i++)for(let j=floor((z-r)/BIG);j<=floor((z+r)/BIG);j++)for(const k of cells.get(i*4096+j)||[])o.add(k);return o}
 const C=[0,0,0]
 function close(px,py,pz,A,o){ // nearest point of a triangle
  const ax=A[o],ay=A[o+1],az=A[o+2],bx=A[o+3]-ax,by=A[o+4]-ay,bz=A[o+5]-az,cx=A[o+6]-ax,cy=A[o+7]-ay,cz=A[o+8]-az;let x=px-ax,y=py-ay,z=pz-az;const d1=bx*x+by*y+bz*z,d2=cx*x+cy*y+cz*z,set=(u,v)=>{C[0]=ax+bx*u+cx*v;C[1]=ay+by*u+cy*v;C[2]=az+bz*u+cz*v}
  if(d1<=0&&d2<=0)return set(0,0);x-=bx;y-=by;z-=bz;const d3=bx*x+by*y+bz*z,d4=cx*x+cy*y+cz*z;if(d3>=0&&d4<=d3)return set(1,0);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return set(d1/(d1-d3),0)
  x+=bx-cx;y+=by-cy;z+=bz-cz;const d5=bx*x+by*y+bz*z,d6=cx*x+cy*y+cz*z;if(d6>=0&&d5<=d6)return set(0,1);const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return set(0,d2/(d2-d6));const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/(d4-d3+d5-d6);return set(1-w,w)}const q=1/(va+vb+vc);set(vb*q,vc*q)}
 // nearest solid point within r of (x,y,z): {d,x,y,z} where xyz points from the solid to us
 function touch(x,y,z,r){let best=r,hit=null
  for(const id of near(x,z,r)){const n=inst[id];if(y+r<n.y0||y-r>n.y1)continue;const I=n.I,M=n.M,lx=I[0]*x+I[4]*y+I[8]*z+I[12],ly=I[1]*x+I[5]*y+I[9]*z+I[13],lz=I[2]*x+I[6]*y+I[10]*z+I[14],R=best/n.k,{A,grid}=n.s
   for(let i=floor((lx-R)/CELL);i<=floor((lx+R)/CELL);i++)for(let j=floor((lz-R)/CELL);j<=floor((lz+R)/CELL);j++){const L=grid.get(i*4096+j);if(L)for(const o of L){const q0=A[o+1],q1=A[o+4],q2=A[o+7];if((q0>ly+R&&q1>ly+R&&q2>ly+R)||(q0<ly-R&&q1<ly-R&&q2<ly-R))continue;close(lx,ly,lz,A,o);const wx=M[0]*C[0]+M[4]*C[1]+M[8]*C[2]+M[12],wy=M[1]*C[0]+M[5]*C[1]+M[9]*C[2]+M[13],wz=M[2]*C[0]+M[6]*C[1]+M[10]*C[2]+M[14],d=hypot(x-wx,y-wy,z-wz);if(d<best){best=d;hit={d,x:x-wx,y:y-wy,z:z-wz}}}}}
  return hit}
 // heights where a vertical line meets the solid, between y0 and y1; steep faces do not count as floor
 function heights(x,z,y0,y1,flat=.55){const out=[]
  for(const id of cells.get(floor(x/BIG)*4096+floor(z/BIG))||[]){const n=inst[id];if(n.y1<y0||n.y0>y1)continue;const I=n.I,M=n.M,lx=I[0]*x+I[8]*z+I[12],lz=I[2]*x+I[10]*z+I[14],{A,grid}=n.s,L=grid.get(floor(lx/CELL)*4096+floor(lz/CELL));if(L)for(const o of L){
    const ax=A[o]-lx,az=A[o+2]-lz,bx=A[o+3]-lx,bz=A[o+5]-lz,cx=A[o+6]-lx,cz=A[o+8]-lz,u=bx*cz-bz*cx,v=cx*az-cz*ax,w=ax*bz-az*bx;if((u<0||v<0||w<0)&&(u>0||v>0||w>0))continue;const s=u+v+w;if(abs(s)<1e-7)continue
    const e1x=bx-ax,e1y=A[o+4]-A[o+1],e1z=bz-az,e2x=cx-ax,e2y=A[o+7]-A[o+1],e2z=cz-az,nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;if(abs(ny)<flat*hypot(nx,ny,nz))continue
    const y=M[5]*(u*A[o+1]+v*A[o+4]+w*A[o+7])/s+M[13];if(y>=y0&&y<=y1)out.push(y)}}
  return out}
 return {work,touch,floor:(x,z,top,bot)=>{let b=bot<=0?0:-1e9;for(const y of heights(x,z,bot,top))if(y>b)b=y;return b},ceil:(x,z,y,h=200)=>{let b=y+h;for(const q of heights(x,z,y,y+h,.05))if(q<b)b=q;return b},stats:()=>({shapes:shapes.size,copies:inst.length,triangles:[...shapes.values()].reduce((a,s)=>a+s.A.length/9,0)})}
}
