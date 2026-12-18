import {T,mesh,wrap,clamp,mix,sin,PI} from './engine'

// Apply the grid, start line and arrows in road coordinates. All use the
// granite's normal map, joint shadows and elevation, including at the seam.
function markings(stone,c,pads){
 stone.vertexColors=true
 stone.customProgramCacheKey=()=> 'granite'+c.index
 stone.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 road; varying vec2 vRoad;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRoad=road;')
  shader.fragmentShader='varying vec2 vRoad;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float d=vRoad.x, s=vRoad.y, W=${c.width.toFixed(2)}, L=${c.length.toFixed(4)};
   float fromStart=s>L*.5?s-L:s;
   vec3 paint=diffuseColor.rgb;
   if(abs(d)>W-.14) paint=vec3(1.);
   if(abs(fromStart)<1.18){
    float tile=mod(floor(d/.64)+floor(fromStart/.59),2.);
    paint=mix(vec3(.016,.022,.038),vec3(1.),tile);
   }
   if(abs(abs(d)-2.)<1.25 && fromStart < -5.8 && fromStart > -16.2 && abs(mod(fromStart+6.5,5.)-.5)<.08)paint=vec3(1.,.94,.65);
   ${pads.map(({s,off,jump})=>`{
    vec2 local=vec2(d-(${off.toFixed(2)}),s-${s.toFixed(4)});
    if(abs(local.x)<1.7&&abs(local.y)<2.5){
     float chevron=step(.55,fract((local.y+.49*abs(local.x)+.5)*.64));
     paint=mix(vec3(1.,${jump?'.09':'.31'},.008),vec3(1.,.95,.56),chevron);
    }
   }`).join('\n')}
   diffuseColor.rgb=mix(diffuseColor.rgb,paint,.83);
  `)
 }
}
export function paving(c,root,stone,pads){
 const cols=c.index?16:14,rows=Math.round(c.length/(c.index?.68:.605)),w=(c.width+.9)*2/cols,h=c.length/rows
 function noise(i,j){let x=Math.imul(i+42863,745943)^Math.imul(wrap(j,rows)+1723,14357161);x=Math.imul(x^(x>>>16),15790321);return ((x^(x>>>15))&65535)/65535}
 // Chunks keep the same topology. A race only needs new heights and joint shading.
 const part=[0,.065,.935,1],chunks=[]
 const slabs=new Float32Array(rows*cols*3),base=new Float32Array(rows),wear=new Float32Array(rows*cols)
 function height(i,j,u,v){
  const k=(j*cols+i)*3,bevel=clamp(Math.min(u,1-u,v,1-v)/.065,0,1)
  return mix(base[j],base[(j+1)%rows],v)+(slabs[k]+(u-.5)*slabs[k+1]+(v-.5)*slabs[k+2])*bevel
 }
 c.joint=h
 c.surface=(s,d)=>{
  const X=clamp(d/w+cols*.5,0,cols-1e-6),Y=Math.min(rows-1e-7,wrap(s,c.length)/h),i=Math.floor(X),j=Math.floor(Y)
  return height(i,j,X-i,Y-j)
 }
 markings(stone,c,pads)
 stone.map.repeat.set(1,1);stone.normalMap.repeat.set(1,1);stone.side=T.DoubleSide
 for(let start=0;start<rows;start+=42){
  const pos=[],uv=[],idx=[],road=[],end=Math.min(rows,start+42)
  for(let j=start;j<end;j++)for(let v of part){
   const a=c.at((j+v)*h)
   for(let i=0;i<cols;i++)for(let u of part){
    const d=(i+u-cols*.5)*w
    pos.push(a.x-d*a.dz,a.y,a.z+d*a.dx);uv.push(.098+(i+u)/5,(j+v)/5)
    road.push(d,(j+v)*h)
    if(u&&v){let k=pos.length/3-1,n=4*cols;idx.push(k-n-1,k-n,k-1,k-1,k-n,k)}
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,arr,n] of [['position',pos,3],['color',new Float32Array(pos.length),3],['uv',uv,2],['road',road,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
  g.setIndex(idx)
  mesh(root,g,stone).receiveShadow=true
  chunks.push({g,start,end})
 }
 function repave(seed=Math.floor(Math.random()*4294967296)){
  // Local RNG, independent of scenery, items and frame rate. Each shuffled
  // group includes both mildly and heavily worn sections, even on the short circuit.
  let state=seed>>>0
  function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  const zones=[],groups=Math.max(2,Math.round(c.length/210))
  let total=0
  for(let n=0;n<groups;n++){
   const bag=[.22+.11*random(),.41+.12*random(),.61+.16*random(),.9+.1*random()]
   while(bag.length){
    const size=32+random()*45
    zones.push({start:total,size,level:bag.splice(Math.floor(random()*bag.length),1)[0],side:random()<.5?-1:1})
    total+=size
   }
  }
  const offset=random()*total
  for(let j=0;j<rows;j++){
   const s=(j/rows*total+offset)%total
   let n=zones.findIndex(z=>s<z.start+z.size)
   const here=zones[n],prev=zones[(n+zones.length-1)%zones.length]
   const t=clamp((s-here.start)/11,0,1),blend=t*t*(3-2*t)
   const level=mix(prev.level,here.level,blend),side=mix(prev.side,here.side,blend)
   const a=2*PI*j/rows
   base[j]=.035-.023*level+(.002+.012*level)*(sin(a*Math.round(rows/9))+.54*sin(a*Math.round(rows/15)))
   for(let i=0;i<cols;i++){
    const k=j*cols+i,x=2*(i+.5)/cols-1
    // One side of a worn section can still offer a cleaner line.
    const r=clamp(level*(.9+.29*side*x+.12*sin(a*43+x*2)),.2,1)
    wear[k]=r
    slabs[3*k]=.018+.019*r+(.003+.06*r)*random()
    slabs[3*k+1]=(.003+.028*r)*(random()-.5)
    slabs[3*k+2]=(.003+.035*r)*(random()-.5)
   }
  }
  for(const {g,start,end} of chunks){
   const {position,color}=g.attributes
   let k=0
   for(let j=start;j<end;j++)for(const v of part){
    const y=c.elevation((j+v)*h)
    for(let i=0;i<cols;i++){
     const r=wear[j*cols+i],tone=.94+(.08+.23*r)*(noise(i+44,j)-.5)
     for(const u of part){
      const edge=u===0||v===0||u===1||v===1
      const value=edge?.57-.37*r:tone
      position.setY(k,y+height(i,j,u,v));color.setXYZ(k,value,value,value);k++
     }
    }
   }
   position.needsUpdate=color.needsUpdate=true
   g.computeVertexNormals();g.computeBoundingSphere()
  }
 }
 c.repave=repave
 repave()
}
