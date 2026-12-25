globalThis.makkahTawaf=(T,{small,night,crowd={value:1}})=>{
  const {PI,cos,sin,hypot,max,min}=Math, turn=2*PI, count=small?7000:14000;
  let seed=79137;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const hull=[[-8.3,-3],[.2,-8.4],[6.7,1.3],[-1.7,7],[-12,-8.9],[-11.8,-11.1],[-10.8,-13.1],[-9.1,-14.5],[-7.1,-15.2],[-5,-15.2],[-3,-14.4],[-1.4,-13],[-.6,-11.3]];
  const samples=256, lanes=72, table=new Float32Array(samples*lanes*4);
  const planes=Array.from({length:80},(_,index)=>{
    const angle=index*turn/80, east=cos(angle),south=sin(angle);
    return [east,south,1.5+max(...hull.map(([ax,az])=>ax*east+az*south))];
  });
  const rim=Array.from({length:samples+1},(_,index)=>{
    const angle=-index*turn/samples,east=cos(angle),south=sin(angle);
    let radius=30;
    for(const [nx,nz,limit] of planes)radius=min(radius,limit/max(.01,east*nx+south*nz));
    return [east,south,radius,Math.exp(32*(cos(angle+.6532)-1))];
  });
  const people=[],dyes=[],weights=[],lengths=[],ranks=[];
  let total=0;
  for(let row=0;row<lanes;row++){
    const radius=10+row*.49, fade=max(0,(25-radius)/15);
    let length=0,prev;
    const curve=rim.map(([east,south,edge,bend])=>{
      let range=radius+(edge-10)*fade;
      const delta=range-16.375;
      range+=(radius<17.7?-1:1)*bend*max(0,1.85-.4*Math.abs(delta));
      const point=new T.Vector2(east*range,south*range);
      if(prev)length+=prev.distanceTo(point);
      prev=point;
      return {point,length};
    });
    let next=1;
    for(let column=0;column<samples;column++){
      const dist=column*length/samples;
      while(curve[next].length<dist)next++;
      const start=curve[next-1],end=curve[next];
      start.point.clone().lerp(end.point,(dist-start.length)/(end.length-start.length))
        .toArray(table,4*(row*samples+column));
    }
    lengths.push(length);
    total+=length*(1-.47*max(0,(radius-21)/24));
    weights.push(total);
  }
  const moving=small?3900:7800;
  for(let row=0;row<lanes;row++){
    const size=Math.round(moving*weights[row]/total)-people.length/4;
    const offset=random(),speed=(.59+.42*row/lanes)*(.94+.12*random());
    for(let index=0;index<size;index++){
      people.push((offset+(index+.62*random())/size)%1,speed/lengths[row],row,.4*random()-.2);
      const outer=row/lanes;
      ranks.push(.92*(.52*outer*outer+(.6-.12*outer)*random()));
    }
  }
  const court=[[-8,-81],[-71,-40],[-79,4],[-39,68],[5,77],[69,36],[77,-8],[37,-72]];
  const sides=court.map(([ax,az],index)=>{
    const [bx,bz]=court[(index+1)%8],dx=bx-ax,dz=bz-az;
    return [dz,-dx,ax*dz-az*dx+1.25*hypot(dx,dz)];
  });
  const seats=[];
  for(let radius=45.9;radius<81;radius+=1.09+.39*random()){
    const start=random()*turn, shift=turn*random();
    let group=random();
    for(let angle=start;angle<start+turn-.009;angle+=(.55+.2*random())/radius){
      if(random()<.023){angle+=(1.3+random()*6)/radius;group=random();continue}
      const range=radius+.22*sin(5*angle+shift)+.24*random();
      const east=range*cos(angle),south=range*sin(angle);
      if(cos(5*angle+.32*sin(3*angle)+.02*radius)>.986+.011*sin(radius*.4+angle))continue;
      if(sides.some(([nx,nz,limit])=>east*nx+south*nz<limit))continue;
      seats.push([east,south,.27+.29*group+.36*random()]);
    }
  }
  let needed=count-moving;
  for(const [index,[east,south,rank]] of seats.entries()){
    if(random()*(seats.length-index)>=needed)continue;
    people.push(east,south,-1,0);
    ranks.push(rank);
    needed--;
  }
  for(let index=0;index<count;index++){
    const choice=random(), color=new T.Color(choice<.55?0xfffefa:choice<.8?0x2b2c33:
      choice<.87?0x334259:choice<.94?0x848589:0xc7b59d);
    color.multiplyScalar(.79+.26*random());
    dyes.push(color.r,color.g,color.b,.92+.15*random());
  }
  const paths=new T.DataTexture(table,samples,lanes,T.RGBAFormat,T.FloatType);
  paths.needsUpdate=true;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,0,1,0],3));
  geometry.setAttribute('rank',new T.InstancedBufferAttribute(new Float32Array(ranks),1));
  geometry.setAttribute('route',new T.InstancedBufferAttribute(new Float32Array(people),4));
  geometry.setAttribute('dye',new T.InstancedBufferAttribute(new Float32Array(dyes),4));
  const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),night,crowd,time:{value:0},paths:{value:paths},height:{value:800}};
  const material=new T.ShaderMaterial({uniforms,fog:true,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-1,
    vertexShader:`
      uniform sampler2D paths;
      uniform float time,height,crowd;
      attribute float rank;
      attribute vec4 route,dye;
      varying vec2 local;
      varying vec3 tint;
      varying float pixel,facing;
      #include <fog_pars_vertex>
      vec2 samplePath(float point){
        return texture2D(paths,(vec2(mod(point,${samples}.),route.z)+.5)/vec2(${samples}.,${lanes}.)).xy;
      }
      void main(){
        float presence=smoothstep(rank,rank+.08,crowd);
        if(presence==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec2 center=route.xy;
        if(route.z>=0.){
          float beat=dye.a*731.;
          float point=fract(route.x+time*route.y+.00038*sin(time*.54+beat))*${samples}.;
          center=mix(samplePath(floor(point)),samplePath(floor(point)+1.),fract(point));
          center+=normalize(center)*(route.w+.04*sin(time*2.+beat));
        }
        vec2 heading=route.z<0.?normalize(-center):normalize(vec2(center.y,-center.x));
        facing=abs(dot(heading,normalize(cameraPosition.xz-center)));
        vec4 mvPosition=modelViewMatrix*vec4(center.x,.5,center.y,1.);
        float size=dye.a*presence;
        pixel=clamp(-2.*mvPosition.z/(height*projectionMatrix[1][1]*size),.01,5.);
        local=position.xy*(vec2(1.3,position.y>0.?2.36:.55)+pixel*vec2(2.7,1.6));
        mvPosition.xy+=local*size;
        mvPosition.z+=(.085+max(-local.y*1.25,local.y*.9))*size;
        tint=dye.rgb;
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        #if defined(USE_FOG) && defined(FOG_EXP2)
          vFogDepth*=sqrt(.05);
        #endif
      }`,
    fragmentShader:`
      uniform float night;
      varying vec2 local;
      varying vec3 tint;
      varying float pixel,facing;
      #include <fog_pars_fragment>
      void main(){
        float blur=max(.02,pixel*.64);
        float body=length(local-vec2(0.,clamp(local.y,.22,.87)))-(.205+.046*facing);
        float top=length(local-vec2(0.,1.14))-.135;
        float cloth=1.-smoothstep(-blur,blur,min(body,top));
        float shade=length((local-vec2(.14,0.))*vec2(.76,1.25));
        float contact=mix(.38,.3,night)*(1.-smoothstep(.0,.48+blur,shade));
        float tiny=smoothstep(.27,1.2,pixel);
        vec2 width=vec2(.21,.45)+pixel*.45;
        vec2 offset=(local-vec2(0.,.59))/width;
        cloth=mix(cloth,exp(-dot(offset,offset)*.65)*.15/(width.x*width.y),tiny);
        contact*=min(1.,.24/(pixel*pixel));
        float alpha=cloth+contact*(1.-cloth);
        vec3 light=mix(vec3(.88,.86,.83),vec3(.93,.96,1.),night);
        vec3 color=tint*light*mix(.62+.4*clamp(local.y,0.,1.),.82,tiny);
        gl_FragColor=vec4(mix(vec3(.034),color,cloth/max(.0001,alpha)),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`});
  const mesh=new T.InstancedMesh(geometry,material,count), viewport=new T.Vector4();
  mesh.boundingSphere=new T.Sphere(new T.Vector3(),85);
  mesh.onBeforeRender=renderer=>{uniforms.height.value=renderer.getCurrentViewport(viewport).w};
  mesh.userData.step=seconds=>{uniforms.time.value=seconds};
  // Approximate crowd levels: dawn, morning, noon, sunset, night.
  const levels=mesh.userData.levels=[.7,.45,.25,.8,1];
  mesh.userData.level=hour=>{
    const base=Math.floor(hour),index=(base%5+5)%5;
    return levels[index]+(levels[(index+1)%5]-levels[index])*(hour-base);
  };
  material.addEventListener('dispose',()=>paths.dispose());
  return mesh;
};
