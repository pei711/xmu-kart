import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import maps from './map.json'
export {T,maps}
export const V=T.Vector3, PI=Math.PI, tau=2*PI, {sin,cos,atan2,abs,min,max,hypot}=Math,clamp=(x,a,b)=>max(a,min(b,x)), mix=(a,b,k)=>a+(b-a)*k,wrap=(s,l)=>((s%l)+l)%l
let seed=0
export function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export function reset(){seed=12345}
export function group(parent,x=0,y=0,z=0,angle=0){let o=new T.Group();o.position.set(x,y,z);o.rotation.y=angle;parent?.add(o);return o}
export function texture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
export function mat(c,s=false){return c.isMaterial?c:new (s?T.MeshBasicMaterial:T.MeshLambertMaterial)(c.isTexture?{map:c}:{color:c})}
export function mesh(parent,geo,c,x=0,y=0,z=0){let m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);parent.add(m);return m}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,14),can=new T.CylinderGeometry(1,1,1,24)
export function box(p,c,x,y,z,w,h,d,r=0){let o=mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):cube,c,x,y,z);if(!r)o.scale.set(w,h,d);return o}
export function orb(p,c,x,y,z,w,h=w,d=w){let o=mesh(p,ball,c,x,y,z);o.scale.set(w,h,d);return o}
export function cyl(p,c,x,y,z,r,h){let o=mesh(p,can,c,x,y,z);o.scale.set(r,h,r);return o}
export function face(p,c,x,y,z,w,h,a=0){let o=mesh(p,new T.PlaneGeometry(w,h),c,x,y,z);o.rotation.y=a;return o}
export function floor(p,c,x,y,z,w,h,a=0){let o=face(p,c,x,y,z,w,h);o.rotation.set(-PI/2,a,0,'YXZ');return o}
export function planePoly(p,pts,y,c){let s=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z))),g=new T.ShapeGeometry(s);g.rotateX(-PI/2);return mesh(p,g,c,0,y,0)}
export function sign(txt,color,bg,w=512,h=112){return texture(w,h,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.font='1000 '+min(h*.69,w/(txt.length+.5))+'px Microsoft YaHei, sans-serif';g.fillStyle=color;g.fillText(txt,w/2,h*.53)})}
export function instancer(parent){
 let bins=new Map(),tmp=new T.Object3D(),geos={box:cube,low:new T.DodecahedronGeometry(1,0),soft:new T.IcosahedronGeometry(1,1),pole:new T.CylinderGeometry(1,1,1,8),leaf:new T.ConeGeometry(1,1,5)},m=new T.MeshLambertMaterial(),white=new T.MeshBasicMaterial()
 function add(type,c,x,y,z,w,h,d,a=0,b=0,k=0,lit=true){
 let key=[Math.floor(x/100),Math.floor(z/100),type,lit].join('/')
 if(!bins.has(key))bins.set(key,{t:type,arr:[],lit})
 tmp.position.set(x,y,z);tmp.rotation.set(b,a,k,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();bins.get(key).arr.push([tmp.matrix.clone(),new T.Color(c)])}
 function bake(){for(let {t,arr,lit} of bins.values()){let o=new T.InstancedMesh(geos[t],lit?m:white,arr.length);arr.forEach(([mx,c],i)=>{o.setMatrixAt(i,mx);o.setColorAt(i,c)});o.castShadow=o.receiveShadow=lit;parent.add(o)}bins.clear()}
 return {add,bake}
}
export function course(index){
 let raw=maps[index].path, points=[]
 for(const [x,z] of raw)if(!points.length||points.at(-1).distanceTo(new V(x,0,z))>8)points.push(new V(x,0,z))
 let path=[]
 points.forEach((p,i)=>{let a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length],r=index===1?31:21
 let from=p.clone().lerp(a,min(.48,r/a.distanceTo(p))),to=p.clone().lerp(b,min(.48,r/b.distanceTo(p)))
 for(let j=0;j<=5;j++){let t=j/5;path.push(from.clone().lerp(p,t).lerp(p.clone().lerp(to,t),t))}})
 let curve=new T.CatmullRomCurve3(path,true);curve.arcLengthDivisions=4096
 const length=curve.getLength(), n=Math.ceil(length*2),pts=curve.getSpacedPoints(n),cache=[]
 let origin=pts.reduce((i,p,j)=>p.distanceTo(points[0])<pts[i].distanceTo(points[0])?j:i,0)
 for(let i=0;i<n;i++){
 let j=(i+origin)%n,p=pts[j],v=pts[(j+3)%n].clone().sub(pts[(j+n-3)%n]).normalize()
 cache.push({x:p.x,z:p.z,dx:v.x,dz:v.z})}
 // Rounded ascent, level lakefront and a separate descent. Heights are for gameplay.
 function elevation(s){
  if(index!==2)return 0
  const x=wrap(s,length)
  let t=clamp(min((x-39)/469,(1184-x)/461),0,1)
  return 38*t*t*(3-2*t)
 }
 function grade(s){return (elevation(s+1)-elevation(s-1))*.5}
 function at(s,off=0){let u=wrap(s,length)*n/length,i=Math.floor(u)%n,k=u-Math.floor(u),a=cache[i],b=cache[(i+1)%n],dx=mix(a.dx,b.dx,k),dz=mix(a.dz,b.dz,k)
 return {y:elevation(s),x:mix(a.x,b.x,k)-dz*off,z:mix(a.z,b.z,k)+dx*off,dx,dz,angle:atan2(dx,dz)}}
 function bend(s,d=9){let a=at(s-d),b=at(s+d);return atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz)/(2*d)}
 return {index,at,bend,length,elevation,grade,pts:cache,width:[5.6,6.6,5.25][index],laps:index?2:3,name:index===1?'翔安校区':'思明校区',title:['芙蓉湖环线','德旺长环','凌云路 · 思源谷'][index]}
}
