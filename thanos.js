import {T,PI,tau,cos,sin,abs,min,max,mix,group,mesh,orb,box,texture} from './engine'
import {profile,surface,sweep,paint,complexion,bell} from './character'
import samples from './thanos.rgb'

const skull=[
 [-.531,.008,.011,.163],[-.514,.155,.162,.147],[-.451,.257,.283,.11],
 [-.333,.303,.382,.056],[-.19,.317,.4,.022],[-.105,.343,.403,.004],
 [.036,.329,.428,-.012],[.19,.341,.446,-.023],[.273,.33,.43,-.025],
 [.401,.271,.347,-.018],[.498,.151,.212,-.016],[.528,.089,.121,-.014],[.537,0,0,-.014]
]
const skin=new T.MeshPhongMaterial({color:0x736598,emissive:0x20162e,specular:0x302639,shininess:24})
const bronze=new T.MeshPhongMaterial({color:0x906032,specular:0xa57f41,shininess:19})
const gold=new T.MeshPhongMaterial({color:0xd29946,emissive:0x221204,specular:0xffe4a0,shininess:37})
const edge=new T.MeshPhongMaterial({color:0xffd276,specular:0xfff6bf,shininess:16})
const lining=0x171427
const chain=texture(128,128,g=>{
 g.fillStyle='#31466a';g.fillRect(0,0,128,128)
 for(let y=0;y<128;y+=8)for(let x=0;x<128;x+=8){
  g.fillStyle='#20304c';g.fillRect(x+(y%16?2:0),y,6,6)
 }
})
chain.wrapS=chain.wrapT=T.RepeatWrapping;chain.repeat.set(6,3)
const armour=new T.MeshPhongMaterial({map:chain,specular:0x394f68,shininess:17})
const purple=new T.Color(0x75699b)
const pigment=paint(samples,70,100,(i,j)=>{
 const [w]=profile(skull,(49-j)/90)
 return min((w*87-abs(i-35))/10,(j-3)/10,(94-j)/8)
})
const gaze=new T.MeshBasicMaterial({side:T.DoubleSide,map:texture(160,80,g=>{
 const shade=g.createLinearGradient(0,0,0,80)
 shade.addColorStop(0,'#201630');shade.addColorStop(.55,'#786e87');shade.addColorStop(1,'#523d57')
 g.fillStyle=shade;g.fillRect(0,0,160,80)
 function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 disk(80,30,34,'#140f1b');disk(80,30,28,'#644433');disk(80,30,18,'#120f1a');disk(70,23,7,'#ffffed')
})})
function sculpt(head,detail){
 const face=complexion(pigment,{value:new T.Vector2(-1,-1)},.32)
 face.emissive.setHex(0x241833)
 face.specular.setHex(0x443545)
 const signedPow=(x,p)=>Math.sign(x)*abs(x)**p
 surface(head,face,detail?164:64,detail?108:48,(u,v)=>{
  const a=(u-.5)*tau,y=mix(-.531,.537,v),[w,d,cz]=profile(skull,y)
  let p=1-.37*bell((y+.344)/.216)
  const x=w*signedPow(sin(a),p),s=abs(x),f=max(0,cos(a))
  const eye=bell((s-.147)/.088),brow=bell((s-.157)/.131)*bell((y-.137-.23*s)/.054)
  const nose=.06*bell(x/.044)*bell((y-.026)/.143)+.071*bell(x/.068)*bell((y+.048)/.049)
    +.033*bell((s-.076)/.032)*bell((y+.061)/.027)
  const lip=y+.154+.044*(x/.175)**2
  const mouth=bell((x/.179)**2)*(.03*bell((lip-.017)/.023)+.029*bell((lip+.023)/.019)-.017*bell(lip/.01))
  const chin=bell((y+.369)/.139)*bell((x/.26)**2)
  const groove=bell(cos(51*x*(1+.5*(y+.35)))*3.7)*chin
  const cheeks=.036*bell((s-.227)/.079)*bell((y+.038)/.074)-.019*bell((s-.19)/.078)*bell((y+.119)/.058)
  const furrow=.007*bell((y-.251)/.075)*cos(141*y+2*cos(14*x))
  const height=.058*brow-.041*eye*bell((y-.073)/.048)+nose+mouth+.037*chin-.021*groove+cheeks+furrow
  const z=cz+d*signedPow(cos(a),p)+min(1,2*f)*height
  const col=purple.clone().multiplyScalar(.81+.041*sin(5*a+5*y)-.34*groove*f-.38*bell((y+.52)/.083))
  return [x,y,z,col,f?(35+87*x)/70:(a<0?0:1),(49-90*y)/100]
 })
 for(let s of [-1,1]){
  surface(head,gaze,20,8,(u,v)=>{
   let t=u*2-1,arch=1-t*t
   let x=.143+.058*t,y=.082+.007*t+arch*(.043*v-.022)
   let z=.378-.49*(x-.143)-.015*t*t+.007*arch*sin(PI*v)
   return [s*x,y,z,null,s>0?u:1-u,.15+.72*v]
  },s>0)
  const ear=group(head,.331*s,-.004,-.019,s*.86)
  orb(ear,skin,0,0,0,.061,.113,.055)
  orb(ear,0x544064,0,0,.017,.041,.074,.047)
  sweep(ear,skin,[[-s*.027,.04,.049],[s*.016,.066,.051],[s*.038,.029,.047],[s*.012,-.038,.054]],.015,1,12,6)
 }
}
// Raised, bevelled plates follow the slant of the shoulders and the breastplate.
function plate(parent,color,outline,z,depth=.026){
 const shape=new T.Shape()
 outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y))
 shape.closePath()
 return mesh(parent,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:2,bevelThickness:.008,bevelSize:.009}),color,0,0,z)
}
function gauntlet(p){
 const cuff=group(p,.427,.47,.424)
 cuff.rotation.y=-.34;cuff.rotation.x=-.14
 const sections=[[0,.121],[.08,.162],[.11,.158],[.15,.132],[.26,.115],[.3,.117]]
 surface(cuff,bronze,28,23,(u,v)=>{
  const z=v*.3,r=profile(sections,z)[0]*(1+.049*cos(10*tau*u))
  return [r*cos(tau*u),r*sin(tau*u),z-.116]
 })
 for(let [z,r] of [[-.04,.163],[.002,.145],[.152,.12]]){
  mesh(cuff,new T.TorusGeometry(r,.015,8,24),gold,0,0,z)
 }
 const hand=group(p,.307,.447,.661,.36)
 box(hand,bronze,0,0,0,.207,.235,.198,.065)
 box(hand,gold,.027,.016,.057,.198,.171,.117,.04)
 for(let i=0;i<4;i++){
  const y=.066-.048*i
  box(hand,gold,-.048,y,.096,.14,.045,.076,.012)
  box(hand,bronze,-.084,y,.112,.017,.044,.062,.006)
 }
 orb(hand,gold,-.074,.097,.032,.088,.043,.048)
 // Five knuckle stones and the central stone sit in separate metal sockets.
 const jewels=[[.064,.018,.126,.048,0xffe815],[-.033,.076,.136,.022,0x9845fb],
  [-.033,.025,.136,.022,0x129bff],[-.033,-.026,.136,.022,0xff2326],
  [-.033,-.076,.136,.022,0xff8809],[-.079,.127,.045,.024,0x04ec76]]
 for(let [x,y,z,r,c] of jewels){
  orb(hand,lining,x,y,z,r*1.14,r*1.14,r*.52)
  orb(hand,edge,x,y,z+.004,r,r,r*.54)
  const gem=new T.MeshPhongMaterial({color:c,emissive:c,emissiveIntensity:.61,shininess:45})
  mesh(hand,new T.IcosahedronGeometry(r*.82,1),gem,x,y,z+.012)
  orb(hand,0xfff9cf,x-.21*r,y+.26*r,z+.012+.74*r,.15*r)
 }
}
export function thanos(parent,detail,riding){
 const body=group(parent,0,.63,-.155),head=group(body,0,1.493,.04)
 sculpt(head,detail)
 orb(body,armour,0,.428,0,.472,.582,.296)
 orb(body,skin,0,.94,-.021,.287,.292,.298)
 orb(body,bronze,0,.881,0,.329,.065,.33)
 for(let s of [-1,1]){
  if(!riding)sweep(body,lining,[[s*.164,.027,.019],[s*.249,.175,.44],[s*.232,.05,.697]],t=>.179-.062*t)
  const shoulder=group(body,s*.401,.806,.009)
  orb(shoulder,skin,s*.08,-.014,.034,.199,.224,.205)
  orb(shoulder,armour,-s*.029,.046,-.01,.178,.187,.301)
  for(let k of [-1,1]){
   const trim=mesh(shoulder,new T.TorusGeometry(.216,.026,10,28),k>0?gold:bronze,s*.072*k,.038,-.015)
   trim.rotation.y=PI/2;trim.rotation.x=.22;trim.scale.x=1.31;trim.scale.y=.84
  }
  sweep(body,skin,[[s*.47,.774,.063],[s*.552,.575,.158],[s*.503,.441,.281],[s*.408,.456,.478],[s*.31,.417,.619]],
    t=>.113+.068*bell((t-.24)/.24)+.031*bell((t-.65)/.163)-.034*t,1,29)
  orb(body,skin,s*.497,.65,.18,.156,.183,.143)
  if(s<0){
   orb(body,skin,s*.298,.422,.641,.102,.109,.1)
   orb(body,skin,s*.229,.489,.675,.054,.046,.065)
   for(let i=0;i<4;i++)orb(body,skin,s*.289,.356+.043*i,.712,.066,.028,.043)
  }
  const chest=group(body,0,0,.31,s*.244)
  const outline=pts=>pts.map(([x,y])=>[s*x,y])
  plate(chest,armour,outline([[.013,.5],[.386,.587],[.437,.822],[.286,.931],[.016,.805]]),-.039)
  plate(chest,bronze,outline([[.017,.71],[.305,.853],[.397,.968],[.246,1.042],[.192,.92],[.015,.838]]),.002)
  plate(chest,gold,outline([[.032,.772],[.286,.885],[.354,.975],[.252,1.012],[.201,.903],[.032,.829]]),.029)
  sweep(chest,edge,[[s*.019,.74,.038],[s*.272,.861,.04],[s*.385,.97,.04]],.011,1,14,6)
  sweep(body,gold,[[0,.837,-.282],[s*.251,.911,-.259],[s*.354,1,-.14],[s*.316,1.024,.184],[s*.27,.953,.275]],.049,1,24)
  sweep(body,bronze,[[0,.703,-.279],[s*.298,.766,-.244],[s*.421,.884,-.215]],.029)
 }
 gauntlet(body)
 plate(body,gold,[[-.07,.852],[.07,.852],[.048,.583],[-.048,.583]],.355)
 plate(body,lining,[[-.038,.822],[.038,.822],[.027,.61],[-.027,.61]],.383)
 function animate(t,lean,boost,pose,greet){
  head.rotation.set(.017*sin(2*t)+.092*boost+.13*pose,.217*lean+.46*greet+.21*pose,-.083*lean-.037*greet,'YXZ')
  head.position.y=1.493+.008*sin(2.5*t)-.029*pose
 }
 return {body,head,animate}
}
