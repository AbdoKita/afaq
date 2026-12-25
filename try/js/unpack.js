// Published copy only: x.bin comes as x.bin.pk (tools/packbin.py) and is put back byte for byte.
if(window.DecompressionStream){const f=window.fetch.bind(window)
 const open=b=>{const n=new DataView(b).getUint32(0,true),[N,S]=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),r=new ArrayBuffer(N),P=new Uint8Array(b);let k=4+n
  for(const [o,n,c,w,d] of S){const m=n*c,z=m*w
   if(c===1&&w===1&&!d)new Uint8Array(r,o,z).set(P.subarray(k,k+z))
   else{const A=w===1?new Uint8Array(r,o,m):w===2?new Uint16Array(r,o,m):new Uint32Array(r,o,m)
    for(let j=0;j<c;j++){let v=0,q=k+j*n,e=j;if(w===1)for(let i=0;i<n;i++,q++,e+=c){v=d?v+P[q]:P[q];A[e]=v}
     else if(w===2)for(let i=0;i<n;i++,q++,e+=c){const x=P[q]|P[q+m]<<8;v=d?v+x&65535:x;A[e]=v}
     else for(let i=0;i<n;i++,q++,e+=c){const x=P[q]|P[q+m]<<8|P[q+2*m]<<16|P[q+3*m]<<24;v=d?v+x|0:x;A[e]=v}}}
   k+=z}return r}
 window.fetch=async(u,o)=>{if(typeof u!=='string'||!u.endsWith('.bin'))return f(u,o);const r=await f(u+'.pk',o).catch(()=>null);return r&&r.ok&&r.body?new Response(open(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())):f(u,o)}}
