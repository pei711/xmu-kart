import {T,PI,tau,cos,sin,abs,min,max,mix,clamp,group,orb,box,texture} from './engine'
import {profile,surface,sweep,paint,complexion,bell} from './character'
import front from './lebron.rgb'
import side from './profile.rgb'

// Sections run from the bottom of the beard to the crown.
// The last two coordinates set the depth at the nape and the face.
const skull=[
 [-.527,.002,.226,.23],[-.506,.124,.077,.345],[-.464,.213,-.014,.391],
 [-.366,.259,-.107,.415],[-.233,.288,-.219,.401],[-.112,.297,-.307,.382],
 [.029,.314,-.366,.358],[.123,.302,-.374,.347],[.25,.302,-.355,.316],
 [.366,.279,-.304,.287],[.458,.207,-.225,.209],[.512,.119,-.138,.127],[.532,.001,-.008,.001]
]
const albedo=paint(front,56,88,(i,j)=>{
 const y=(43-j)/80,w=profile(skull,y)[0]
 const k=(56*j+i)*3
 if(front[k+1]>front[k]+5)return 0
 return min((w*81-abs(i-28))/6,(j-6)/9,(84-j)/4)
})
const skin=new T.MeshPhongMaterial({color:0x844c36,emissive:0x241108,specular:0x442e21,shininess:20})
const gold=0xffc222,purple=0x532484,white=0xfff9ee
const curls=new T.Color(0x1b1416),brown=new T.Color(0x874e35)
function temple(z,y){
 const i=clamp(Math.round(33+90*z),0,77),j=clamp(Math.round(47-87*y),0,94)
 const k=(i+j*78)*3,r=side[k],g=side[k+1],b=side[k+2]
 if(g>r+12||g>b+65)return brown
 return new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace)
}
function sculpt(head,detail){
 const material=complexion(albedo,{value:new T.Vector2(-1,-1)},.36)
 material.specular.setHex(0x31231a)
 surface(head,material,detail?152:56,detail?104:44,(u,v)=>{
  const a=(u-.5)*tau,y=mix(-.527,.532,v),[w,back,nose]=profile(skull,y)
  const x=w*sin(a),s=abs(x),f=max(0,cos(a)),z=mix(back,nose,(1+cos(a))*.5)
  const cheek=.029*bell((s-.181)/.092)*bell((y+.007)/.066)
  const bridge=.051*bell(x/.048)*bell((y-.044)/.112)
  const tip=.067*bell(x/.068)*bell((y+.042)/.041)+.036*bell((s-.074)/.029)*bell((y+.059)/.024)
  const eyes=bell((s-.132)/.089)*(.032*bell((y-.154)/.037)-.034*bell((y-.093)/.051)+.017*bell((y-.091)/.024))
  const lip=y+.182+.013*(x/.114)**2
  const lips=bell((x/.129)**2)*(.016*bell((lip-.022)/.021)+.021*bell((lip+.027)/.022)-.011*bell(lip/.009))
  const beard=clamp((cos(a)+.21)*7,0,1)*clamp((-.15-.13*f-y+.12*bell((s-.27)/.06))*16,0,1)
  const fade=clamp((y-.182-.23*f+.205*max(0,-cos(a)))*18,0,1)
  const grain=sin(139*a+sin(271*y))*cos(194*y-45*a)
  let col=brown.clone().lerp(temple(z,y),.76*bell(cos(a)/.69))
  col.lerp(curls,max(beard,fade)).multiplyScalar(.88+.11*cos(4*a)+(.14+.18*fade)*grain)
  const relief=min(1,f*3)*(cheek+bridge+tip+eyes+lips)
  const fuzz=.0028*grain*max(beard,fade)
  return [x+sin(a)*fuzz,y,z+relief+cos(a)*fuzz,col,f?(28+81*x)/56:(a<0?0:1),(43-y*80)/88]
 })
 for(const s of [-1,1]){
  const ear=group(head,s*.307,.019,-.012,s*.99)
  orb(ear,skin,0,0,0,.081,.119,.054)
  orb(ear,0x48271f,0,0,.022,.049,.081,.043)
  sweep(ear,skin,[[-.041*s,.058,.024],[.008*s,.091,.034],[.056*s,.049,.031],[.021*s,-.055,.04],[-.007*s,-.049,.043]],.016,1,18,8)
  orb(ear,skin,-.023*s,-.027,.06,.021,.03,.018)
 }
}
const cloth=texture(1024,512,(g,w,h)=>{
 g.fillStyle='#ffcb18';g.fillRect(0,0,w,h)
 g.fillStyle='#ffeb758c'
 for(let y=0;y<h;y+=7)for(let x=0;x<w;x+=7)g.fillRect(x+y%2*3,y,3,3)
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 function label(x,y,text,font,stroke){
  g.font=font;g.strokeStyle='#fff9ef';g.lineWidth=stroke;g.strokeText(text,x,y)
  g.fillStyle='#512482';g.fillText(text,x,y)
 }
 label(256,152,'LAKERS','italic 1000 57px Georgia',6)
 label(768,112,'JAMES','bold 52px Arial',5)
 for(let [x,y] of [[256,262],[768,252]])label(x,y,'23','1000 174px Arial',11)
})
const jersey=new T.MeshPhongMaterial({map:cloth,specular:0x2c2212,shininess:16})
const chest=[[0,.31,.18],[.114,.35,.216],[.243,.394,.247],[.441,.358,.223],[.652,.399,.258],[.804,.437,.267],[.946,.392,.219],[1.022,.219,.168]]
function kit(p,detail,riding){
 surface(p,jersey,detail?84:42,detail?40:20,(u,v)=>{
  const a=tau*u-PI/2,y=v*1.022,[w,d]=profile(chest,y)
  const fold=(.008*sin(21*a+5*v)+.005*sin(42*a-3*v))*(1-v)
  return [(w+fold)*sin(a),y,(d+fold)*cos(a)]
 })
 orb(p,skin,0,.985,0,.232,.269,.201)
 for(let k of [0,1,2]){
  let pts=Array.from({length:33},(_,i)=>{
   let a=tau*i/32
   return [.254*sin(a),.984+.015*k-.13*max(0,cos(a))**3,.244*cos(a)]
  })
  sweep(p,[purple,white,gold][k],pts,.013,1,44,8)
 }
 for(let s of [-1,1]){
  if(!riding)sweep(p,gold,[[s*.174,.052,-.09],[s*.219,.168,.392],[s*.22,.104,.541]],.165)
  if(!riding)sweep(p,s===1?white:skin,[[s*.215,.116,.484],[s*.209,.049,.731]],.097)
  if(!riding)box(p,purple,s*.217,.053,.742,.195,.171,.312,.065)
  const arm=group(p)
  orb(arm,skin,s*.442,.813,.016,.166,.171,.204)
  sweep(arm,skin,[[s*.422,.853,.021],[s*.524,.657,.068],[s*.49,.447,.217],[s*.414,.418,.413],[s*.305,.427,.633]],
   t=>.128+.034*bell((t-.29)/.125)+.031*bell((t-.62)/.135)-.057*t,1,26)
  for(let i=0;i<2;i++){
   sweep(p,i?white:purple,[[s*(.358+.017*i),.943,-.106],[s*(.36+.017*i),.946,.113],[s*(.38+.017*i),.792,.183],[s*(.405+.017*i),.626,.058]],.014)
  }
  if(s===-1)sweep(arm,white,[[-.524,.615,.091],[-.49,.447,.217],[-.414,.418,.413],[-.321,.425,.588]],t=>.16-.078*t+.016*sin(t*PI),1,24)
  else sweep(arm,gold,[[.35,.421,.538],[.332,.425,.581]],.091,1,5)
  orb(arm,skin,s*.295,.429,.646,.091,.102,.085)
  orb(arm,skin,s*.225,.492,.664,.061,.039,.049)
  for(let j=0;j<4;j++)orb(arm,skin,s*.289,.371+.042*j,.708,.067,.026,.039)
 }
}
export function lebron(parent,detail,riding){
 const body=group(parent,0,.63,-.155),head=group(body,0,1.51,.037)
 sculpt(head,detail);kit(body,detail,riding)
 function animate(t,lean,boost,pose,greet){
  head.rotation.set(.018*sin(2*t)+.08*boost-.073*greet+.11*pose,.183*lean+.453*greet+.14*pose,-.08*lean+.059*greet,'YXZ')
  head.position.y=1.51+.008*sin(3*t)+.016*cos(13*t)*pose
 }
 return {body,head,animate}
}
