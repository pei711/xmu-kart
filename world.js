import skyfile from './sky.hdr'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
const hdr=new RGBELoader().parse(skyfile.buffer)
const panorama=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,hdr.type)
panorama.flipY=true;panorama.magFilter=panorama.minFilter=T.LinearFilter;panorama.needsUpdate=true
import {T,V,PI,tau,cos,sin,atan2,hypot,min,max,abs,clamp,random as R,reset,group,box,orb,cyl,mesh,mat,texture,face,floor,sign,planePoly,instancer,maps} from './engine'
const cream=0xffefcd,stone=0xfff7e5,red=0xd54c27,green=0x20706b
function facade(kind){
 let t=texture(256,256,g=>{
 g.fillStyle=['#ffebc9','#f2f0e8','#bf6142','#f8ede1'][kind];g.fillRect(0,0,256,256)
 if(kind==2){g.fillStyle='#d99165';for(let i=0;i<32;i++)g.fillRect(0,i*8,256,1)}
 g.fillStyle='#b3987e';g.fillRect(0,0,256,12)
 g.fillStyle='#fffaec';g.fillRect(0,227,256,21);g.fillRect(26,34,204,169)
 g.fillStyle='#68594a';g.fillRect(36,43,184,150)
 let b=g.createLinearGradient(0,46,0,190);b.addColorStop(0,'#263a50');b.addColorStop(.35,'#456378');b.addColorStop(1,'#83b4bf')
 g.fillStyle=b;g.fillRect(42,55,172,137);g.fillStyle='#e4d5b7';for(let x of [95,157])g.fillRect(x,46,6,148);g.fillRect(42,92,174,6)
 g.fillStyle='#fff9e5';g.fillRect(19,195,218,10);g.fillStyle='#aa8b71';g.fillRect(25,205,205,6)})
 t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function roof(p,w,d,y,h,col){
 let q=group(p,0,y),pos=[],uv=[],idx=[]
 for(let j=0;j<4;j++){
 let a=j%2?d:w,b=j%2?w:d,r=max(0,(a-b)*.35)
 for(let l=0;l<=6;l++)for(let k=0;k<=20;k++){
 let t=k/10-1,u=l/6,v=(a*.5*(1-u)+r*u)*t,z=b*.5*(1-u),f=h*(.45*u+.55*u*u+.19*Math.pow(abs(t),6)*(1-u))
 let angle=j*PI/2;pos.push(v*cos(angle)+z*sin(angle),f,z*cos(angle)-v*sin(angle));uv.push((t+1)*a*.72,u)
 if(k&&l){let n=pos.length/3-1;idx.push(n-22,n-21,n,n-22,n,n-1)}
 }}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 let tex=texture(32,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,32,64);g.fillStyle='#c5bba9';g.fillRect(0,0,6,64);for(let j=0;j<64;j+=10)g.fillRect(0,j,32,1)})
 tex.wrapS=T.RepeatWrapping;let m=new T.MeshLambertMaterial({map:tex,color:col,side:T.DoubleSide})
 mesh(q,geo,m);box(q,0x663727,0,-.24,0,w-.8,.55,d-.8);box(q,col,0,h,0,max(1,(w-d)*.75),.54,1.2)
 for(let s of [-1,1])box(q,col,s*max(0,(w-d)*.37),h+.32,0,1.8,.56,.86).rotation.z=s*.45
}
function architecture(p,mp,index,add){
 const fac=[0,1,2,3].map(facade)
 function building(x,z,w,d,h,a,kind,rc,label='',rich=false){
 let q=group(p,x,0,z,a)
 let m=fac[kind].clone();m.repeat.set(max(2,Math.round(w/3.65)),Math.round(h/3.9));m.needsUpdate=true
 let s=box(q,m,0,h/2,0,w,h,d);s.castShadow=true;s.receiveShadow=true
 box(q,0xbba889,0,.5,0,w+.5,1,d+.5)
 if(rc)roof(q,w+3,d+3,h+.6,min(6,d*.25),rc)
 if(rich){
 for(let e of [-1,1]){
 for(let i=-w/2;i<w/2+.2;i+=w/Math.ceil(w/8))box(q,stone,i,h*.49,e*d*.5,.82,h,.78)
 box(q,cream,0,4,e*d*.5,w+.6,.6,1.3)
 box(q,cream,0,h-.25,e*d*.5,w+.8,.55,1.3)
 for(let i=-2;i<=2;i++)box(q,0x264661,i*2.6,2,e*(d*.5+.16),2.1,3.8,.45)
 }}
 if(label)for(let e of [-1,1])face(q,sign(label,'#ffedaa','#813621'),0,min(h-1,6),e*(d/2+.6),min(13,w*.65),2.25,e==1?0:PI)
 return q}
 if(!index){
 let a=1.154
 for(let j of [-2,-1,0,1,2]){
 let x=-467+j*22,z=-329-j*50,w=j==0?34:38,h=j==0?78:abs(j)==1?31:25
 let b=building(x,z,w,23,h,a,1,red,j===0?'颂 恩 楼':'',true)
 for(let s of [-1,1]){box(b,0xfff8e9,s*(w/2-2),h*.5,0,4.6,h+1,24);box(b,0xbd4930,s*(w/2-2),h-2,12.2,2.7,7,1.2)}
 if(!j){
 box(b,stone,0,79,0,24,6,19);roof(b,28,22,82,5,red)
 box(b,stone,0,86,0,16,4,13);roof(b,22,17,88,5,red)
 for(let i=-2;i<=2;i++)box(b,0x264a64,i*3,79,9.6,1.7,3,.4)
 for(let s of [-1,1])box(b,cream,10*s,37,11.9,1.4,74,1.5)
 b.scale.y=.924;let clock=texture(256,256,g=>{g.fillStyle='#fff6cd';g.fillRect(0,0,256,256);g.translate(128,128);g.fillStyle='#174142';for(let i=0;i<12;i++){g.rotate(PI/6);g.fillRect(-5,-117,10,24)}g.rotate(1);g.fillRect(-6,-90,12,93);g.rotate(-2);g.fillRect(-7,-70,14,74)})
 let disk=mesh(b,new T.CircleGeometry(4.3,40),clock,0,69,12.6);box(b,stone,0,69,11.85,10,10,1)
 for(let i=0;i<12;i++)box(b,i%2?0xdacfbf:0xffefda,0,i*.19,22-i*.8,110,.22,1)
 }
 }
 let art=building(-398,-151,88,36,15,-.416,1,green,'科学艺术中心',true)
 for(let i=0;i<15;i++)box(art,0xead7b0,i*5.9-41,12,0,1.4,15,38)
 let hall=building(-419,-7,44,49,21,-.19,0,green,'建南大会堂',true);roof(hall,41,32,26,6,green)
 for(let j=0;j<3;j++)cyl(p,[0xd2cbb1,0x859698,0x4ad5e5][j],-506, .32+j*.33,-106,8.45-j*.8,.58)
 for(let j=0;j<22;j++){let a=tau*j/22;add('pole',0xb5efff,-506+sin(a)*4,2,-106+cos(a)*4,.12,4,.12,a,-.35)}
 cyl(p,0xe1ffff,-506,3,-106,.5,6)
 }else{
 let lib=building(-438,193,65,118,37,.134,0,0,'德旺图书馆',true)
 for(let e of [-1,1]){
 let hall=building(-438+e*6,193+e*44,89,29,33,.134,0,red,'德旺图书馆',true)
 for(let j=-5;j<=5;j++)box(hall,stone,j*6.9,14,e*15,1.7,28,1.9)
 for(let j of [-1,1]){box(hall,0xce5d38,35*j,29,0,9,11,30);box(hall,cream,35*j,31,e*15,6,6,.4)}
 }
 roof(lib,74,71,37,10,red);box(lib,cream,0,45,0,38,7,34);roof(lib,47,43,49,7,red)
 for(let s of [-1,1]){let x=-438+s*134,z=193-s*15
 building(x,z,104,38,24,.14,2,red,'',true);building(x, z-28,48,33,29,.14,0,red)}
 for(let j of [-1,1])building(-475+j*31,-168,57,44,20,0,0,red,j>0?'航空航天学院':'')
 cyl(p,0xf4e9d7,-192,4,-80,21,8);orb(p,0xfff6da,-192,8,-80,21,11,21)
 }
 for(let [id,name,n,pts] of mp.buildings){
 if([156122776,154987231,560033573,935741263,156122773,156166983].includes(id)||name.includes('航空航天'))continue
 let edges=pts.slice(1).map(([x,z],i)=>[x-pts[i][0],z-pts[i][1]]).sort((a,b)=>hypot(...b)-hypot(...a))
 let a=atan2(-edges[0][1],edges[0][0]),X=pts.map(([x,z])=>x*cos(a)-z*sin(a)),Z=pts.map(([x,z])=>x*sin(a)+z*cos(a)),u=(min(...X)+max(...X))/2,v=(min(...Z)+max(...Z))/2
 let w=max(...X)-min(...X),d=max(...Z)-min(...Z),x=u*cos(a)+v*sin(a),z=v*cos(a)-u*sin(a)
 if(id===935730236){w-=16;d-=10;x-=6}
 if(id===155906957){d-=5;z+=4}
 if(w<8||d<6||w>140||d>95||index&&hypot(x+192,z+80)<28)continue
 let rich=!!name&&w>26;building(x,z,w-.9,d-.9,min(8,n)*3.55,a,R()<.36?2:0,rich?(name.includes('芙蓉')?0xd58428:red):0,name.length<9?name:'',rich)
 }
}
import {valley} from './valley'
export function scenery(scene,c){
 reset()
 const {at,width:W,length:L}=c,xa=c.index===1,mp=maps[c.index],p=group(scene),{add,bake}=instancer(p)
 let sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{pan:{value:panorama},eve:{value:xa},zen:{value:new T.Color(xa?0x4965d1:0x0879f7)},low:{value:new T.Color(xa?0xffc88f:0xfff5d9)},mid:{value:new T.Color(xa?0xfea495:0x75dfff)}},vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D pan;uniform float eve;uniform vec3 zen,low,mid;varying vec3 dir;void main(){vec3 d=normalize(dir);float t=max(0.,d.y);vec3 col=mix(mix(low,mid,smoothstep(0.,.2,t)),zen,smoothstep(.13,.67,t));float a=dot(d,normalize(vec3(-.6,.28,.7)));col+=vec3(1.,.76,.38)*pow(max(a,0.),48.)*.45;vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5,asin(d.y)*.31830989+.5);
 vec3 env=texture2D(pan,uv).rgb;env=env/(.31+env);
 env=mix(env,env*vec3(1.3,.72,.65),eve);
 col=mix(col,env,(.72-.2*eve)*smoothstep(.0,.17,t));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
 let dome=mesh(p,new T.SphereGeometry(1090,32,18),sky)
 scene.fog=new T.FogExp2(xa?0xffdead:0xb9e9f8,xa?.00235:.0021)
 scene.add(new T.HemisphereLight(xa?0xffefe9:0xfffaff,0xc8c3da,1.61))
 let sun=new T.DirectionalLight(xa?0xffc289:0xffeed0,2.23)
 scene.add(sun,sun.target)
 sun.position.set(-170,320,xa?270:-40);sun.target.position.set(-370,0,xa?60:-230)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);let r=xa?385:235
 Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:10,far:950});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.1;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true

 let grass=texture(512,512,g=>{g.fillStyle='#86b34c';g.fillRect(0,0,512,512)
 for(let j=0;j<60000;j++){g.fillStyle=['#43691888','#efde7677','#729f3877','#417c2666'][j%4];g.fillRect(R()*512,R()*512,1+R()*4,1+R()*4)}})
 grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(231,231);grass.anisotropy=4
 let ground=floor(p,grass,-360,-.18,-50,2400,2400);ground.receiveShadow=true
 const rs=Reflector.ReflectorShader
 let water=new Reflector(new T.ShapeGeometry(mp.lake.map(pts=>new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z))))),{
 textureWidth:768,textureHeight:384,multisample:0,clipBias:.0001,
 shader:{uniforms:{...rs.uniforms,time:{value:0},blue:{value:new T.Color(xa?0x219aaa:0x16abb1)}},
 vertexShader:'varying vec2 pos;'+rs.vertexShader.replace('vUv =','pos=position.xy;vUv ='),
 fragmentShader:`uniform float time;uniform vec3 blue;uniform sampler2D tDiffuse;varying vec2 pos;varying vec4 vUv;
 void main(){float w=sin(pos.x*4.+sin(pos.y*1.6+time)*2.+time)+sin(pos.y*6.-time+sin(pos.x*1.5))+sin(pos.y*4.+pos.x+time);
 vec2 uv=vUv.xy/vUv.w+vec2(.0011*w,.0029*w);
 vec3 col=mix(blue,texture2D(tDiffuse,uv).rgb,.51)+w*.017+smoothstep(2.59,2.99,w)*.51;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}})
 water.rotation.x=-PI/2;water.position.y=-.072;p.add(water)
  function inLake(x,z){return mp.lake.some(poly=>{let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [a,b]=poly[i],[u,v]=poly[j];if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside}return inside})}
 if(c.index===2){
  water.position.y=36.8
  sun.position.set(376,341,-53);sun.target.position.set(228,0,-190)
  valley(p,c,grass,inLake)
  return {p,dome,update(t,cam){water.material.uniforms.time.value=t;dome.position.copy(cam.position)}}
 }
 for(let [w,pts] of mp.roads)for(let i=1;i<pts.length;i++){
 let [x,z]=pts[i-1],[u,v]=pts[i];add('box',w==2?0xdec8aa:0xa59f96,(x+u)/2,-.12,(z+v)/2,w,.16,hypot(u-x,v-z)+.5,atan2(u-x,v-z))}
 architecture(p,mp,xa,add)
 for(let j=0;j<46;j++){
 let a=tau*j/46,r=560+R()*170,x=-390+sin(a)*r,z=(xa?40:-220)+cos(a)*r
 add('soft',j%2?0x478689:0x4c9382,x,-52,z,190,100+R()*119,150,a)
 }
 function palm(x,z,h){
 add('pole',0x926644,x,h*.5,z,.23,h,.23)
 for(let i=0;i<6;i++)add('pole',0xc19b69,x,h-.55*i,z,.28,.13,.28)
 for(let i=0;i<12;i++){let a=2.4*i+x,len=i<7?3.9:2.9,b=i<7?.07:.72
 for(let k=0;k<3;k++){let s=(k+.55)*len/3,dh=sin(b+.5)*s-.21*s*s;add('low',[0x218638,0x41a336,0x66bd37,0x218254][i%4],x+sin(a)*s,h+dh,z+cos(a)*s,.48-k*.075,.145,len*.33,a,-sin(b+.5)+s*.37)}}
 }
 function tree(x,z,h){
 add('pole',0x775236,x,h*.42,z,.37,h*.85,.37)
 for(let i=0;i<4;i++){let a=i*1.55;add('pole',0x71492d,x+h*.11*sin(a),h*.54,z+h*.11*cos(a),.189,h*.43,.181,a,.61)}
 for(let i=0;i<25;i++){let a=i*2.4,d=h*(.34+.21*R());add('low',[0x226e37,0x58a03d,0x428230,0x3a792d,0x1e622c][i%5],x+sin(a)*d,h*(.73+R()*.46),z+cos(a)*d,h*.2,h*.16,h*.22,a)}
 for(let i=0;i<7;i++){let a=i*2.4,d=i<6?h*.32:0;add('soft',[0x228348,0x4bab40,0x489e34,0x579631,0x27683b,0x3a9b57,0x579539][i],x+sin(a)*d,h*(i<6?.76+R()*.32:1.12),z+cos(a)*d,h*.36,h*.29,h*.36,a)}
 }
 for(let i=0;i<(xa?720:405);i++){
 let x=-380+(R()-.5)*(xa?1090:740),z=(xa?40:-230)+(R()-.5)*(xa?770:660)
 if(inLake(x,z)||c.pts.some((v,i)=>i%8==0&&hypot(v.x-x,v.z-z)<W+9))continue
 if(!xa&&x<-390&&x>-470&&z<-218&&z>-365)continue
 tree(x,z,6+R()*9)
 }
 for(let s=0;s<L;s+=4)for(let e of [-1,1]){
 let v=at(s,e*(W+4.7+R()*2)),{x,z}=v
 if(inLake(x,z)||c.pts.some((p,i)=>i%6==0&&hypot(p.x-x,p.z-z)<W+3.3))continue
 if(s%20==0&&(xa||!(s>192&&s<365))) {if(s%60==0)tree(x,z,8+R()*3);else palm(x,z,7+R()*4)}
 if(R()<.58){
 add('low',R()<.5?0x529f31:0x79b330,x,.5,z,1.9,.87,2.9,v.angle)
 for(let j=0;j<5;j++)add('low',j%2?0xff536b:0xffc445,x+R()*2-1,1.1+R()*.35,z+R()*2-1,.27,.23,.27)
 }}
 bake()
 return {p,dome,update(t,cam){water.material.uniforms.time.value=t;dome.position.copy(cam.position)}}
}
