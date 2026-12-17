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
 // Repeating long undulations, an individual slab height and two axes of tilt.
 const slabs=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>[
  .031+.052*noise(i,j),.038*(noise(i+120,j)-.5),.04*(noise(i,j+2)-.5)
 ]))
 const base=Array.from({length:rows},(_,j)=>{
  let a=2*PI*j/rows
  return .011+.014*sin(a*Math.round(rows/7))+.01*sin(a*Math.round(rows/15))
 })
 function height(i,j,u,v){
  const [lift,tilt,pitch]=slabs[j][i],bevel=clamp(Math.min(u,1-u,v,1-v)/.065,0,1)
  return mix(base[j],base[(j+1)%rows],v)+(lift+(u-.5)*tilt+(v-.5)*pitch)*bevel
 }
 c.joint=h
 c.surface=(s,d)=>{
  const X=clamp(d/w+cols*.5,0,cols-1e-6),Y=Math.min(rows-1e-7,wrap(s,c.length)/h),i=Math.floor(X),j=Math.floor(Y)
  return height(i,j,X-i,Y-j)
 }
 markings(stone,c,pads)
 const part=[0,.065,.935,1];stone.map.repeat.set(1,1);stone.normalMap.repeat.set(1,1);stone.side=T.DoubleSide
 for(let start=0;start<rows;start+=42){
 let pos=[],uv=[],idx=[],colors=[],road=[]
 for(let j=start;j<Math.min(rows,start+42);j++)for(let v of part){
 let a=c.at((j+v)*h)
 for(let i=0;i<cols;i++)for(let u of part){
 let d=(i+u-cols*.5)*w
 pos.push(a.x-d*a.dz,a.y+height(i,j,u,v),a.z+d*a.dx);uv.push(.098+(i+u)/5,(j+v)/5)
 const value=(u===0||v===0||u===1||v===1)?.29:.86+noise(i+44,j)*.26
 colors.push(value,value,value);road.push(d,(j+v)*h)
 if(u&&v){let k=pos.length/3-1,n=4*cols;idx.push(k-n-1,k-n,k-1,k-1,k-n,k)}
 }}
 let g=new T.BufferGeometry()
 for(const [name,arr,n] of [['position',pos,3],['color',colors,3],['uv',uv,2],['road',road,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
 g.setIndex(idx);g.computeVertexNormals()
 let m=mesh(root,g,stone);m.receiveShadow=true
 }
}
