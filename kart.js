import {thanos} from './thanos'
import {kun} from './kun'
import {lebron} from './lebron'
import {doujie} from './doujie'
import {driver} from './drivers'
import {T,V,PI,tau,cos,sin,group,box,orb,cyl,mesh,mat,texture,face,floor,sign} from './engine'
// Bodywork, centre stripe, chassis, pinstripe, number and number plate.
export const liveries=[
 [0x1ac6a1,0xfff3ce,0x103c43,0xbce458,'07','#ffefac'],
 [0xff7914,0xffebac,0x512719,0xffc421,'09','#ffea9c'],
 [0xcb1124,0x21202a,0x181921,0xf6dfbc,'03','#fff2de'],
 [0x5b32a3,0xeab453,0x161930,0xffd880,'08','#f5c362'],
 [0xffbd09,0x53248e,0x30145a,0xffffff,'23','#fff9e5'],
 [0xc2c5ce,0x1a1921,0x191921,0xf77b26,'25','#fff6eb']
]
const sh=texture(128,128,g=>{let b=g.createRadialGradient(64,64,15,64,64,64);b.addColorStop(0,'#0c0f21dc');b.addColorStop(.65,'#12203883');b.addColorStop(1,'#16243d00');g.fillStyle=b;g.fillRect(0,0,128,128)})
function tube(p,m,pts,w){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),14,w,10,false),m)}
function glossy(c,spec=0x555555){return new T.MeshPhongMaterial({color:c,specular:spec,shininess:45})}
export function rider(p,id,detail,riding=false){
 return id<2?driver(p,id===0,detail,riding):[doujie,thanos,lebron,kun][id-2](p,detail,riding)
}
export function kart(parent,id,detail=true){
 const [paint,stripe,ink,accent,num,plate]=liveries[id]
 const trim=glossy(stripe)
 let root=group(parent),p=group(root),dark=glossy(ink),enamel=glossy(paint),silver=glossy(0xccdeeb),rubber=0x192237
 floor(root,new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false}),0,.124,0,3.15,3.78)
 let wheels=[]
 for(let e of [-1,1])for(let a of [-1,1]){
 let w=group(p,e*.805,.36,.748*a);wheels.push(w)
 let wheel=cyl(w,rubber,0,0,0,.338,.362);wheel.rotation.z=PI/2
 for(let s of [-1,1]){
 let ring=mesh(w,new T.TorusGeometry(.276,.067,8,24),rubber,s*.157,0,0);ring.rotation.y=PI/2}
 for(let [x,r,m] of [[.205,.23,silver],[.219,.199,dark],[.226,.157,enamel],[.246,.077,accent]]){
 let d=cyl(w,m,e*x,0,0,r,.034);d.rotation.z=PI/2}
 if(detail)for(let i=0;i<6;i++){let a=i*PI/3;box(w,silver,e*.248,.117*sin(a),.117*cos(a),.018,.042,.12).rotation.x=-a}
 }
 box(p,dark,0,.259,0,1.54,.191,2.05,.085)
 box(p,enamel,0,.4,.03,1.28,.31,2.23,.145)
 box(p,enamel,0,.527,.837,1.01,.418,.84,.199).rotation.x=.14
 if(id===5){
  for(const e of [-1,1])box(p,trim,e*.132,.716,.85,.092,.032,.65,.015).rotation.x=.14
 }else box(p,trim,0,.716,.85,.378,.032,.65,.015).rotation.x=.14
 box(p,dark,0,.278,1.218,1.95,.174,.28,.076)
 box(p,enamel,0,.402,1.243,1.85,.191,.29,.081)
 box(p,trim,0,.406,1.398,.351,.17,.014)
 box(p,dark,0,.642,-.427,.98,.68,.273,.115).rotation.x=-.13
 let controls=group(p)
 let steering=mesh(controls,new T.TorusGeometry(.292,.043,10,32),dark,0,1.016,.515);steering.rotation.x=-.4
 tube(controls,ink,[[0,.61,.812],[0,.862,.64],[0,1.013,.515]],.05)
 for(let e of [-1,1])tube(controls,dark,[[0,1.013,.515],[e*.139,1.032,.51],[e*.29,1.063,.496]],.031)
 orb(controls,dark,0,1.013,.517,.089,.084,.059)
 orb(controls,accent,0,1.013,.568,.048,.048,.016)
 const tag=mat(sign(String(num),'#181329',plate,128,128))
 face(p,tag,0,.577,1.265,.329,.23).rotation.x=.1
 for(let e of [-1,1]){
 box(p,enamel,e*.744,.493,-.012,.38,.354,.819,.119)
 box(p,accent,e*.219,.714,.85,.027,.031,.65,.01).rotation.x=.14
 box(p,accent,e*.186,1.052,-1.042,.024,.022,.325)
 box(p,accent,e*.938,.466,-.012,.018,.023,.57).rotation.x=-.22
 box(p,trim,e*.938,.523,-.012,.02,.076,.59).rotation.x=-.22
 box(p,dark,e*.931,.319,.011,.06,.07,.728,.03)
 box(p,mat(0xfff19f,true),e*.36,.566,1.231,.184,.081,.047,.022)
 box(p,dark,e*.38,.698,-.974,.072,.537,.12,.03).rotation.x=-.25
 box(p,enamel,e*.844,.999,-1.032,.088,.299,.413,.041)
 }
 box(p,dark,0,.368,-1.15,1.71,.166,.16,.055)
 box(p,enamel,0,.528,-1.062,1.39,.261,.199,.055)
 box(p,enamel,0,.996,-1.042,1.65,.104,.321,.047).rotation.x=-.14
 box(p,trim,0,1.052,-1.042,.31,.021,.325).rotation.x=-.14
 face(p,tag,0,.551,-1.167,.321,.24,PI)
 let flame=[]
 for(let e of [-1,1]){
 box(p,mat(0xff3131,true),e*.54,.55,-1.172,.201,.07,.019,.009)
 for(let [m,r,z] of [[silver,.121,-1.232],[ink,.088,-1.249]])cyl(p,m,e*.331,.391,z,r,.21).rotation.x=PI/2
 let f=group(p,e*.331,.391,-1.35);flame.push(f)
 orb(f,mat(0x11dcff,true),0,0,-.24,.092,.092,.361)
 orb(f,mat(0xffffce,true),0,0,-.099,.079,.079,.241)
 }
 let shield=orb(p,new T.MeshBasicMaterial({color:0x00e9ff,transparent:true,opacity:.25,depthWrite:false}),0,1,0,1.48,1.346,1.59)
 const frog=id===0,guy=rider(p,id,detail)
 function animate(t,lean,boost,protectedNow,jump,mood=0,wave=0,distance=0,road){
 p.position.y=road?jump:.008*sin(t*13)+jump;p.rotation.z=-lean*.063
 controls.rotation.z=(road?.steer||0)*1.9
 controls.position.z=frog?.075*mood:0
 guy.animate(t,lean,boost,mood,wave)
 for(let f of flame){f.visible=!!boost;f.scale.z=.93+.24*sin(t*48)}
 shield.visible=!!protectedNow
 for(let w of wheels)w.rotation.x=t*12
 }
 animate(1,0,false,false,0)
 return {root,p,animate,wheels,guy,radius:.338,seat:.63}
}
