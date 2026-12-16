import {T,V,PI,tau,cos,sin,group,box,orb,cyl,mesh,mat,texture,face,floor,sign} from './engine'
const ink=0x142035,white=0xfffcf0
const sh=texture(128,128,g=>{let b=g.createRadialGradient(64,64,15,64,64,64);b.addColorStop(0,'#0c0f21dc');b.addColorStop(.65,'#12203883');b.addColorStop(1,'#16243d00');g.fillStyle=b;g.fillRect(0,0,128,128)})
function tube(p,m,pts,w){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),14,w,10,false),m)}
function glossy(c,spec=0x555555){return new T.MeshPhongMaterial({color:c,specular:spec,shininess:45})}
function driver(p,frog,detail){
 const gold=glossy(frog?0xffc431:0xffb622,0x252018),honey=0xffda8e,brown=0x663a22
 let body=group(p,0,.63,-.15)
 if(!frog)orb(body,gold,0,.5,0,.46,.52,.425)
 orb(body,honey,0,.47,frog?.222:.17,.369,.39,.326)
 let head=group(body,0,frog?1.04:1.13,frog?.19:.08)
 if(frog){
 let prof=[[0,-1.13],[.31,-1.01],[.433,-.863],[.505,-.672],[.517,-.49],[.489,-.32],[.433,-.14],[.353,.075],[.305,.232],[.28,.397],[.242,.518],[.178,.59],[.108,.62],[0,.63]].map(a=>new T.Vector2(...a))
 let shape=new T.LatheGeometry(prof,36);let a=shape.attributes.position
 for(let i=0;i<a.count;i++){let y=a.getY(i);a.setZ(i,a.getZ(i)+.33/(1+Math.exp(-(y-.09)*6))-.19)}
 shape.computeVertexNormals();mesh(head,shape,gold)
 orb(head,gold,0,.303,.247,.152,.052,.119)
 }else{
 let geo=new T.SphereGeometry(.55,36,24),a=geo.attributes.position
 for(let i=0;i<a.count;i++){let y=a.getY(i)/.55,f=(1-.11*y)*(1+.08*y*y);a.setXYZ(i,a.getX(i)*f,a.getY(i),a.getZ(i)*f*1.01+.04)}
 geo.computeVertexNormals();mesh(head,geo,gold)
 }
 const eyes=[]
 for(let e of [-1,1]){
 let eye=group(head,e*(frog?.177:.238),frog?.391:.064,frog?.272:.49,e*(frog?.53:.32)),r=frog?.079:.103
 eyes.push(eye);orb(eye,white,0,0,0,r,r,r*.65);orb(eye,0x498938,0,0,r*.31,r*.91,r*.92,r*.56)
 orb(eye,0x101726,0,0,r*.56,r*.7,r*.73,r*.39)
 orb(eye,mat(0xffffff,true),-r*.23,r*.32,r*.93,r*.17,r*.17,r*.076)
 if(detail)orb(eye,white,r*.26,-r*.26,r*.95,r*.07)
 tube(body,gold,[[e*.28,.71,.03],[e*.47,.56,.19],[e*.44,.44,.45],[e*.274,.44,.628]],.126)
 orb(body,frog?brown:gold,e*.26,.442,.634,.135,.14,.12)
 if(detail)for(let i=-1;i<2;i++)orb(body,brown,e*.22,.45+i*.071,.72,.043,.036,.05)
 orb(body,gold,e*.269,.093,.342,.177,.177,.29)
 }
 let mouth=group(head,0,frog?.259:-.104,frog?.355:.585)
 if(frog) tube(mouth,0x542619,[[-.119,.005,-.024],[0,0,0],[.125,.005,-.026]],.012)
 else {orb(mouth,0x491815,0,0,0,.092,.052,.024);orb(mouth,0xff7050,0,-.027,.014,.062,.022,.012);orb(mouth,gold,0,.05,-.018,.112,.034,.022)}
 let laugh=group(mouth,0,-.041,0)
 orb(laugh,0x431a18,0,-.019,0,.162,.14,.051);orb(laugh,0xef7677,0,-.092,.032,.116,.05,.026);orb(laugh,white,0,.061,.03,.126,.032,.027)
 laugh.visible=false
 return {head,body,eyes,laugh}
}
export function kart(parent,frog,paint,num=7,detail=true){
 let root=group(parent),p=group(root),dark=glossy(ink),red=glossy(paint),silver=glossy(0xccdeeb),rubber=0x192237,accent=0xffcf30
 floor(root,new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false}),0,.042,0,3.15,3.78)
 let wheels=[]
 for(let e of [-1,1])for(let a of [-1,1]){
 let w=group(p,e*.805,.36,.748*a);wheels.push(w)
 let wheel=cyl(w,rubber,0,0,0,.338,.362);wheel.rotation.z=PI/2
 for(let s of [-1,1]){
 let ring=mesh(w,new T.TorusGeometry(.276,.067,8,24),rubber,s*.157,0,0);ring.rotation.y=PI/2}
 for(let [x,r,m] of [[.205,.23,silver],[.219,.199,dark],[.226,.157,red],[.246,.077,accent]]){
 let d=cyl(w,m,e*x,0,0,r,.034);d.rotation.z=PI/2}
 if(detail)for(let i=0;i<6;i++){let a=i*PI/3;box(w,silver,e*.248,.117*sin(a),.117*cos(a),.018,.042,.12).rotation.x=-a}
 }
 box(p,dark,0,.259,0,1.54,.191,2.05,.085)
 box(p,red,0,.4,.03,1.28,.31,2.23,.145)
 box(p,red,0,.527,.837,1.01,.418,.84,.199).rotation.x=.14
 box(p,white,0,.716,.85,.378,.032,.65,.015).rotation.x=.14
 box(p,dark,0,.278,1.218,1.95,.174,.28,.076)
 box(p,red,0,.402,1.243,1.85,.191,.29,.081)
 box(p,white,0,.406,1.398,.351,.17,.014)
 box(p,dark,0,.642,-.427,.98,.68,.273,.115).rotation.x=-.13
 let steering=mesh(p,new T.TorusGeometry(.292,.043,10,32),dark,0,1.016,.515);steering.rotation.x=-.4
 tube(p,ink,[[0,.61,.812],[0,.862,.64],[0,1.013,.515]],.05)
 const tag=mat(sign(String(num),'#12243a','#ffde3a',128,128))
 face(p,tag,0,.577,1.265,.329,.23).rotation.x=.1
 for(let e of [-1,1]){
 box(p,red,e*.744,.493,-.012,.38,.354,.819,.119)
 box(p,white,e*.938,.523,-.012,.02,.076,.59).rotation.x=-.22
 box(p,dark,e*.931,.319,.011,.06,.07,.728,.03)
 box(p,mat(0xfff19f,true),e*.36,.566,1.231,.184,.081,.047,.022)
 box(p,dark,e*.38,.698,-.974,.072,.537,.12,.03).rotation.x=-.25
 box(p,red,e*.844,.999,-1.032,.088,.299,.413,.041)
 }
 box(p,dark,0,.368,-1.15,1.71,.166,.16,.055)
 box(p,red,0,.528,-1.062,1.39,.261,.199,.055)
 box(p,red,0,.996,-1.042,1.65,.104,.321,.047).rotation.x=-.14
 box(p,white,0,1.052,-1.042,.31,.021,.325).rotation.x=-.14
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
 let guy=driver(p,frog,detail)
 function animate(t,lean,boost,protectedNow,jump,mood=0){
 p.position.y=.008*sin(t*13)+jump;p.rotation.z=-lean*.063
 guy.body.rotation.z=-lean*.24+.026*sin(4*t);guy.head.rotation.y=-lean*.31+.12*sin(2.23*t)
 guy.head.rotation.x=(frog?.009:.035)*sin(5*t)+(mood?(frog?.046:.19)*sin(15*t):0)
 guy.laugh.visible=!!(boost||mood);for(let i of guy.eyes)i.scale.y=(t%3.6<.115||mood)?.12:1
 for(let f of flame){f.visible=!!boost;f.scale.z=.93+.24*sin(t*48)}
 shield.visible=!!protectedNow
 for(let w of wheels)w.rotation.x=t*12
 }
 animate(1,0,false,false,0)
 return {root,p,animate,wheels,guy}
}


