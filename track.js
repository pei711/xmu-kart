import {paving} from './paving'
import colorMap from './diff.jpg'
import normal from './nor_gl.jpg'
import {T,PI,cos,sin,abs,min,max,atan2,random as R,group,box,cyl,mesh,mat,texture,face,floor,sign,instancer} from './engine'
const navy=0x102953,yellow=0xffca05
export function racetrack(scene,course){
 const {length:L,width:W,at,bend,index}=course,p=group(scene),{add,bake}=instancer(p)

 function tile(src,srgb=false){let t=new T.TextureLoader().load(src);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(index?3.5:2.9,1);t.anisotropy=8;return t}
 let stone=new T.MeshPhongMaterial({map:tile(colorMap,true),normalMap:tile(normal),normalScale:new T.Vector2(.82,.82),specular:0x222222,shininess:9,color:new T.Color(1.04,1.17,1.35)})
  function strip(l,r,y,c,repeat=1){
 let pos=[],uv=[],indices=[],N=Math.ceil(L/1.4)
 for(let j=0;j<=N;j++){
 for(let x of [l,r]){let v=at(j*L/N,x);pos.push(v.x,y,v.z);uv.push(x==l?0:1,j/N*repeat)}
 let i=j*2;if(j)indices.push(i-2,i-1,i,i,i-1,i+1)}
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
 let m=mesh(p,g,c);m.receiveShadow=true;m.material.side=T.DoubleSide;return m}
 paving(course,p,stone)
 let arrow=mat(texture(128,128,(g,w,h)=>{g.fillStyle='#12294b';g.fillRect(0,0,w,h);g.fillStyle='#ffdf11';g.beginPath();for(let [x,y] of [[12,14],[67,14],[115,64],[67,114],[12,114],[56,64]])g.lineTo(x,y);g.fill()}),true)
 let board=mat(sign('X M U    /    K A R T','#102953','#fffaff',512,96))
 for(let e of [-1,1]){
 strip(e*(W-.14),e*W,.089,0xfffbef)
 let n=Math.ceil(L/2)
 for(let i=0;i<n;i++){
 let s=(i+.5)*L/n,b=bend(s),v=at(s,e*(W+.37)),r=at(s,e*(W+.91)),len=L/n*(1-b*e*(W+.4))
 add('box',abs(b)>.008?(i%2?0xfffaf2:0xff422e):(i%2?0xb5b6ae:0xbebdb0),v.x,.072,v.z,.747,.1,max(.35,len+.061),v.angle)
 if(abs(b)>.011){
 add('box',i%4<2?0xfaf5db:(index?0xcf3941:0x147dc4),r.x,.32,r.z,.45,.66,max(.37,len+.12),r.angle)
 add('box',0x244168,r.x,.101,r.z,.47,.21,max(.37,len+.13),r.angle)}
 if(b*e<-.012&&i%3==0){
 let q=group(p,r.x,1.55,r.z,r.angle+PI-e*.57)
 box(q,navy,0,-.512,0,.103,1.62,.11)
 face(q,arrow,0,0,0,1.46,1.44).scale.x=-e
 }
 if(i%19==0){
 let l=at(s,e*(W+1.62));add('pole',0x224067,l.x,3.03,l.z,.085,6.061,.085)
 add('box',0xfdfadb,l.x,6,l.z,.29,.2,.75,l.angle)
 if(i%38==0){let flag=at(s,e*(W+1.04))
 add('box',i%48?yellow:0xfe4f32,flag.x,4.5,flag.z,1.03,2.41,.057,flag.angle)
 for(let j=0;j<3;j++)add('box',0xffffff,flag.x,4.81-.41*j,flag.z,1.04,.181,.071,flag.angle,0,.24)}
 }
 if(false){let t=at(s,e*W*.34);add('box',0xe9edec,t.x,.014,t.z,.128,.011,4,t.angle)}
 }
 }

 const lakeSide=index?[[0,75,-1],[0,75,1],[107,249,-1],[1540,1820,1],[1910,L,-1],[1910,L,1]]:[[0,69,-1],[97,258,-1],[289,395,-1],[787,L,-1]]
 for(let [a,b,e] of lakeSide)for(let i=a;i<b;i+=3.2){
 let v=at(i,e*(W+1.14)),k=at(i+1.6,e*(W+1.14))
 add('box',0xe4decd,v.x,.53,v.z,.3,1.1,.3,v.angle)
 add('box',0xf6f1dd,v.x,1.12,v.z,.37,.12,.37,v.angle)
 for(let h of [.31,.8])add('box',0xdddace,k.x,h,k.z,.18,.14,3.39,k.angle)}
 const signs=index?[[42,'博学路','BOXUE ROAD'],[214,'主楼群','MAIN COMPLEX'],[370,'群贤南路','QUNXIAN SOUTH RD'],[600,'德旺图书馆','DEWANG LIBRARY'],[942,'凌云路','LINGYUN ROAD'],[1150,'药学院','SCHOOL OF PHARMACY'],[1440,'芙蓉路','FURONG ROAD'],[1645,'航空航天学院','AEROSPACE'],[1810,'芙蓉湖','FURONG LAKE']]:[[27,'芙蓉湖','FURONG LAKE'],[174,'嘉庚楼群','JIAGENG COMPLEX'],[315,'颂恩楼','SONG EN BUILDING'],[408,'科学艺术中心','ARTS & SCIENCE'],[489,'建南大会堂','JIANNAN HALL'],[642,'芙蓉一','FURONG 1'],[780,'芙蓉湖','FURONG LAKE']]
 for(let [s,title,en] of signs){
 let v=at(s,W+2.35),q=group(p,v.x,0,v.z,v.angle+PI-.32)
 cyl(q,0x586767,0,1.68,0,.069,3.36)
 box(q,0xf9f5e9,0,3.17,0,3.69,1.41,.1)
 face(q,mat(sign(title,'#fff','#146353',512,120),true),0,3.41,.06,3.58,.83)
 face(q,mat(sign(en,'#fff9d8','#146353',512,76),true),0,2.78,.06,3.58,.46)
 }
  const checker=mat(texture(256,64,g=>{for(let j=0;j<16;j++)for(let k=0;k<4;k++){g.fillStyle=(j+k)%2?'#fff':'#152843';g.fillRect(j*16,k*16,16,16)}}))
 let v=at(0),gate=group(p,v.x,0,v.z,v.angle)
 floor(gate,checker,0,.089,0,W*2,2.35)
 for(let e of [-1,1]){
 box(gate,navy,e*(W+.48),3.4,0,.74,6.8,.8)
 box(gate,yellow,e*(W+.48),2,0,.812,2,.84)
 box(gate,0xff5537,e*(W+.48),5.15,0,.79,1.21,.84)
 }
 box(gate,navy,0,6.35,0,2*W+2,1.61,.8)
 box(gate,yellow,0,5.561,0,2*W+2,.14,.86)
 for(let e of [-1,1]){
 face(gate,mat(sign('厦 门 大 学   /   '+(index?'翔 安':'思 明')+'  K A R T','#fffdf3','#102953',1024,152),true),0,6.37,e*.414,9.42,1.34,e>0?0:PI)
 for(let j of [-1,1])face(gate,checker,j*(W-.32),6.35,e*.417,1.53,1.22,e>0?0:PI)
 }
 for(let i=0;i<6;i++){let k=at(-6-Math.floor(i/2)*5,i%2?2:-2);add('box',0xfff9cd,k.x,.089,k.z,2.5,.014,.12,k.angle)}
 let pads=[],drops=[]
 let arrowpad=mat(texture(256,384,(g,w,h)=>{let a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#ff3920');a.addColorStop(1,'#ffac08');g.fillStyle=a;g.fillRect(0,0,w,h)
 for(let j=0;j<3;j++){g.beginPath();g.fillStyle='#fffed9';for(let [x,y] of [[0,68],[128,5],[256,68],[256,124],[128,62],[0,124]])g.lineTo(x,y+128*j);g.fill()}}),true)
 let count=index?8:4
 for(let i=0;i<count;i++){
 let s=(i+.73)*L/count,off=[-2,1.8,0,2][i%4],u=at(s,off)
 let jump=i%3==1
 let g=group(p,u.x,0,u.z,u.angle)
 if(jump){box(g,navy,0,.22,0,3.5,.56,5).rotation.x=-.184}
 floor(g,arrowpad,0,jump?.52:.089,0,3.4,5,PI).rotation.x+=jump?.184:0
 pads.push({s,off,jump})
 }
 let glow=new T.MeshPhongMaterial({color:0x1cdfff,emissive:0x1271c3,shininess:52,transparent:true,opacity:.83})
 let icon=mat(sign('?','#fff816','#2641bd',128,128),true)
 for(let i=0;i<count;i++)for(let off of [-3.18,0,3.18]){
 let s=41+i*L/count,u=at(s,off),q=group(p,u.x,1.2,u.z)
 box(q,glow,0,0,0,1.33,1.33,1.33,.18)
 for(let j=0;j<4;j++){let f=group(q,0,0,0,j*PI/2);face(f,icon,0,0,.668,.948,.948)}
 drops.push({q,s,off,cool:0})
 }
 bake()
 return {p,pads,drops,update(t){for(let d of drops){d.q.visible=d.cool<=0;d.q.rotation.set(.13,t*1.8+d.off,.12);d.q.position.y=1.24+.16*sin(t*3+d.off)}}}
}

