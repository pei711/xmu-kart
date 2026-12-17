import {T,V,PI,tau,cos,sin,abs,min,max,mix,group,mesh,orb,box,texture} from './engine'
import {bell,profile,surface,sweep,paint,complexion} from './character'
import samples from './kun.rgb'

const skull=[
 [-.49,.004,.002,.21],[-.468,.114,.143,.148],[-.396,.23,.278,.068],
 [-.293,.304,.353,.019],[-.158,.363,.399,-.002],[-.036,.375,.422,-.015],
 [.103,.374,.425,-.022],[.268,.361,.392,-.028],[.39,.299,.349,-.043],
 [.491,.192,.234,-.043],[.54,.004,.01,-.041]
]
const pigment=paint(samples,74,91,(i,j)=>{
 let [w]=profile(skull,(42-j)/96)
 return min((w*94-abs(i-37))/6,(j-7)/9,(89-j)/6)
})
const skin=new T.MeshPhongMaterial({color:0xefb081,emissive:0x482419,specular:0x271813})
const hair=new T.MeshPhongMaterial({color:0x25221f,specular:0x25262a,shininess:19,side:T.DoubleSide})
const shine=new T.MeshPhongMaterial({color:0x302b27,specular:0x353535,shininess:23,side:T.DoubleSide})
function sculpt(head,detail){
 const face=complexion(pigment,{value:new T.Vector2(-1,-1)},.45)
 surface(head,face,detail?142:56,detail?82:38,(u,v)=>{
  let a=(u-.5)*tau,y=mix(-.49,.54,v),[w,d,cz]=profile(skull,y)
  const x=w*sin(a),s=abs(x),f=max(0,cos(a))
  const nose=.035*bell(x/.046)*bell((y+.084)/.098)+.061*bell(x/.051)*bell((y+.157)/.041)
  const eye=bell((s-.174)/.094)*(.018*bell((y-.132)/.036)-.022*bell((y-.05)/.059)+.038*bell((y-.026)/.047))
  const mouth=bell((x/.125)**2)*(.023*bell((y+.277)/.082)+.01*bell((y+.259)/.012)+.016*bell((y+.3)/.02))
  const col=new T.Color(0xf4bb8f).multiplyScalar(.69+.32*f-.18*bell((y+.477)/.052))
  return [x,y,cz+d*cos(a)+min(1,3*f)*(eye+mouth+nose),col,f?(37+x*94)/74:(a<0?0:1),(42-y*96)/91]
 })
 for(let e of [-1,1]){
  const ear=group(head,e*.37,-.018,-.005,e*.69)
  orb(ear,skin,0,0,0,.076,.116,.046)
  orb(ear,0xb87352,0,0,.023,.051,.078,.029)
  orb(ear,skin,-e*.019,-.026,.039,.03,.049,.024)
 }
}
// The two halves lift from the centre part before falling over the temples.
function part(head,detail){
 const cap=group(head)
 orb(cap,hair,0,.21,-.127,.437,.453,.423)
 orb(cap,hair,0,.037,-.202,.38,.391,.317)
 for(const s of [-1,1]){
  const half=group(cap);half.scale.x=s
  orb(half,hair,.156,.434,-.014,.286,.262,.399).rotation.z=-.24
  for(let j=0;j<9;j++){
   const t=j/8
   const path=[
    [.009,.342+.185*t,.365-.384*t],
    [.102,.496+.15*t,.388-.305*t],
    [.243,.469+.159*t,.355-.311*t],
    [.341+.079*t,.272+.143*t,.292-.345*t],
    [.326+.147*t,.019+.116*t+.044*sin(j*5),.244-.472*t],
   ]
   sweep(half,j%3?hair:shine,path,u=>(.07+.024*t)*(.062+sin(PI*u)**.72),.77,detail?32:15,detail?12:7)
   if(detail&&j%2===0){
    const strand=path.map(([x,y,z],i)=>[x+.02,y+.027,z+(i===4?.047:.052)])
    strand[4][0]+=.044;strand[4][1]-=.048
    sweep(half,shine,strand,t=>.009*sin(t*PI),1,24,5)
   }
  }
  for(let i=0;i<4;i++)sweep(half,hair,[[.277,.43,.055-.073*i],[.381,.246,.08-.076*i],[.485+.028*sin(i),.048+.045*i,.041-.066*i]],t=>.057*(1-t)+.002,.73,13,8)
 }
 return cap
}
const sweater=new T.MeshPhongMaterial({color:0x1e1d21,specular:0x19191b,shininess:12})
const silver=new T.MeshPhongMaterial({color:0xc4cad1,specular:0x888888})
const plaid=texture(128,128,(g,w,h)=>{
 g.fillStyle='#999a96';g.fillRect(0,0,w,h)
 for(let i=0;i<w;i+=16){
  g.fillStyle=i%32?'#555456':'#d2d0c9'
  g.fillRect(i,0,2,h);g.fillRect(0,i,w,2)
 }
})
function kit(body,riding){
 orb(body,sweater,0,.491,0,.335,.461,.232)
 orb(body,sweater,0,.74,0,.419,.19,.22)
 orb(body,sweater,0,.94,0,.198,.176,.191)
 for(let i=0;i<8;i++)mesh(body,new T.TorusGeometry(.181,.013,7,26),sweater,0,.886+.018*i,0).rotation.x=PI/2
 for(const s of [-1,1]){
  if(!riding)sweep(body,plaid,[[s*.154,.051,-.131],[s*.195,.172,.421],[s*.191,.042,.718]],t=>.156-.066*t)
  sweep(body,sweater,[[s*.294,.785,.016],[s*.412,.674,.065],[s*.463,.421,.215],[s*.36,.412,.481],[s*.306,.424,.59]],
   t=>.115-.04*t+.008*sin(43*t))
  orb(body,skin,s*.294,.421,.642,.082,.088,.085)
  orb(body,skin,s*.237,.459,.661,.037,.047,.041)
  for(let i=0;i<4;i++)orb(body,skin,s*.293,.363+.037*i,.697,.059,.023,.036)
  const path=new T.CatmullRomCurve3([[.21,.145,.155],[.233,.51,.201],[.277,.78,.182],[.286,.891,.008],[.275,.781,-.178],[.208,.508,-.215],[.162,.14,-.196]].map(([x,y,z])=>new V(s*x,y,z)))
  surface(body,new T.MeshPhongMaterial({color:0xfff9e8,side:T.DoubleSide}),6,36,(u,v)=>{
   const p=path.getPoint(v)
   return [p.x+.069*(u-.5),p.y,p.z+.004*sin(PI*u)*cos(PI*v)]
  })
  box(body,silver,s*.233,.511,.212,.091,.067,.021,.008)
  box(body,0x121214,s*.233,.51,.225,.067,.029,.01)
 }
}
export function kun(parent,detail,riding){
 const body=group(parent,0,.63,-.155),head=group(body,0,1.484,.022)
 sculpt(head,detail);kit(body,riding)
 const hair=part(head,detail)
 function animate(t,lean,boost,pose,greet){
  const beat=sin(t*10)*pose
  head.rotation.set(.019*sin(2*t)+.08*boost+.086*beat,.197*lean+.39*greet+.186*pose,-.119*lean-.113*greet+.137*beat,'YXZ')
  head.position.y=1.484+.008*sin(3*t)+.022*beat
  hair.rotation.z=-.025*beat+.012*lean
 }
 return {body,head,animate}
}
