import {T,maps,group,mesh,box,face,sign,instancer,PI,min,max,abs,cos,sin,clamp,random as R} from './engine'

// Interpolate the road profile into the adjacent hillside, keeping a cut
// through the rock for the narrow switchbacks.
export function valley(p,c,grass,inLake){
 const {add,bake}=instancer(p),samples=[]
 for(let s=0;s<c.length;s+=3)samples.push(c.at(s))
 const shore=maps[2].lake[0]
 function land(x,z){
  let nearest=1e9,y=0
  for(let v of samples){
   let a=x-v.x,b=z-v.z,r=a*a+b*b
   if(r<nearest){nearest=r;y=v.y}
  }
  const distance=Math.sqrt(nearest),lake=z<-280&&x>135&&x<440&&inLake(x,z)
  const natural=clamp((-z-120)*.184,0,98)+sin(.043*x)*4+cos(.029*z)*6
  const h=y-1+clamp((distance-9)/82,0,1)*(natural-y)
  // Ease the far bank down to the water, without moving the mapped shoreline.
  let bank=h
  if(!lake&&distance>10&&z<-263&&x>78&&x<520){
   let r=1e6
   for(const [u,v] of shore)r=min(r,(x-u)**2+(z-v)**2)
   bank=min(h,36.55+Math.sqrt(r)*.51)
  }
  return {distance,y:lake?min(h,34):bank,lake}
 }
 const g=new T.PlaneGeometry(1040,1000,260,250)
 g.rotateX(-PI/2);g.translate(238,0,-275)
 const pos=g.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,land(pos.getX(i),pos.getZ(i)).y)
 g.computeVertexNormals()
 grass.repeat.set(100,96)
 mesh(p,g,grass).receiveShadow=true
 const rock=0x747567
 function tree(x,y,z,h){
  add('pole',0x664932,x,y+h*.41,z,.34,h*.9,.34)
  for(let i=0;i<4;i++){
   const a=i*2.12,r=h*(i?.24:.32)
   add('soft',[0x246440,0x51833b,0x328052,0x82a340][i],x+(i?r*sin(a):0),y+h*(i?.76:1.05),z+(i?r*cos(a):0),r,h*.33,r)
  }
 }
 for(let i=0;i<2450;i++){
  let x=R()*828-166,z=90-R()*810,v=land(x,z)
  if(v.distance<13||v.lake)continue
  tree(x,v.y-1,z,7+R()*10)
 }
 for(let i=0;i<30;i++){
  const x=R()*960-210,z=-710-R()*196
  add('soft',i%3?0x477563:0x598475,x,22,z,100+R()*117,103+R()*92,118)
 }
 for(let s=0;s<c.length;s+=4)for(let side of [-1,1]){
  const v=c.at(s,side*(c.width+1.6)),a=c.at(s,side*(c.width+6+R()*2))
  const open=side<0&&s>468&&s<811
  if(!open&&!(s>935&&s<1078)){
   if(s%12===0&&land(a.x,a.z).distance>10)tree(a.x,a.y-1.4,a.z,7+R()*6)
   if(side===1&&s>45&&s<460)add('soft',rock,a.x,a.y-.6,a.z,2+R(),2+R()*4,3.2,v.angle)
   if(s>730&&s<920){
    const bed=c.at(s,side*(c.width+3.35))
    for(let j=0;j<9;j++)add('low',j%2?0xff6586:0xffcc43,bed.x+R(),bed.y+.19+R()*.3,bed.z+R()*2,.4,.39,.39)
   }
  }
  // Revetments below both shoulders keep the road bed solid, even at the turns.
  add('box',0x777771,v.x,v.y-2.2,v.z,3,4.48,6.7,v.angle,-Math.atan(c.grade(s)))
 }
 for(let s=938;s<1056;s+=3){
  const v=c.at(s),slope=-Math.atan(c.grade(s))
  for(let e of [-1,1]){
   const a=c.at(s,e*6.82)
   add('box',0x6f7675,a.x,a.y+2.9,a.z,.66,6.7,3.9,v.angle,slope)
   add('box',0xf7c340,a.x-e*.35,a.y+1.36,a.z,.06,.12,3.87,v.angle,slope)
  }
  add('box',0x596161,v.x,v.y+6.31,v.z,14,.73,3.9,v.angle,slope)
  if(s%9===2)add('box',0xfff7c4,v.x,v.y+5.88,v.z,3.3,.1,.37,v.angle)
 }
 for(let s of [935,1057]){
  const v=c.at(s),q=group(p,v.x,v.y,v.z,v.angle+(s===935?PI:0))
  box(q,0xc9bea3,0,6.57,0,15.2,2.03,2.6)
  face(q,sign('凌 云 隧 道','#ffdf93','#303e38'),0,6.6,1.32,5.8,1.21)
  for(let e of [-1,1])box(q,0xc9bea3,e*7,2.68,0,1.15,6.6,2.72)
 }
 const v=c.at(556,-9),q=group(p,v.x,v.y,v.z,v.angle+PI-.56)
 box(q,0xb3a395,0,1.08,0,4.68,3.46,1.23,.54)
 face(q,sign('思 源 谷','#8b2415','#b3a395'),0,1.39,.625,3.67,1.12)
 bake()
}
