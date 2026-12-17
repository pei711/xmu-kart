import {T,group,mesh,mat,orb,box,V,PI,tau,cos,sin,atan2,hypot,abs,min,max,mix,clamp,wrap} from './engine'
import {vehicle} from './bike'
export const items=['','闪电冲刺','泡泡护盾','追踪水球','落叶陷阱']
export const fmt=t=>[Math.floor(t/60),Math.floor(t%60),Math.floor(t*100)%100].map(x=>String(x).padStart(2,'0')).join(':').replace(/:(\d\d)$/,'.$1')
export function race(world,c,track,who,notify,sound,mode=0){
 let p=group(world),cars=[],traps=[],shots=[],elapsed=0,count=3,ended=false
 let {at,length:L,width:W,bend,laps}=c
 function delta(x){return wrap(x+L/2,L)-L/2}
 const grid=[who,...[0,1,2,3,4,5].filter(id=>id!==who)]
 const [topSpeed,slide,handling]=[[29.6,.66,1.04],[31,.77,.964],[30.3,.715,1],[30.7,.76,.973],[30.1,.706,.99],[29.9,.69,1.022]][who]
 for(let i=0;i<6;i++){
 let id=grid[i],n=[4,2,0,1,3,5][i],model=vehicle(p,id,!i,mode)
 cars.push({id,i,n,model,s:-6-Math.floor(n/2)*5,d:n%2?2:-2,v:0,lateral:0,turn:0,boost:0,drift:0,spin:0,jump:0,shield:0,item:0,stun:0,inv:0,draft:0,bump:0,vib:0,body:0,spring:0,delay:.25+i*.3,pass:0,rank:0,dist:0})
 }
 let me=cars[0],prevLap=0,lastLap=0,lapTimes=[]
 function boost(k,time){k.boost=max(k.boost,time);if(!k.i)sound('boost')}
 function hit(k){if(k.inv>0)return;if(k.shield>0){k.shield=0;k.inv=.55;return}
 k.spin=.66;k.inv=2;k.boost=0;k.v*=.48;k.drift=0;if(!k.i){notify('打滑啦！');sound('hit')}}
 function use(k){
 if(!k.item||k.spin||count>0||ended)return
 let item=k.item;k.item=0
 if(!k.i){notify(items[item]);sound('item')}
 if(item===1)boost(k,2.12)
 if(item===2)k.shield=6
 if(item===3){
 let target=cars.filter(a=>a!==k&&delta(a.s-k.s)>0).sort((a,b)=>delta(a.s-k.s)-delta(b.s-k.s))[0]
 if(!target){boost(k,1.5);return}
 let q=group(p);orb(q,mat(0x09dfff,true),0,0,0,.54);orb(q,mat(0xffffff,true),0,.23,-.255,.21)
 shots.push({s:k.s+1,d:k.d,q,target,life:6,owner:k})
 }
 if(item===4){
 let u=at(k.s-3,k.d),q=group(p,u.x,u.y+.16,u.z)
 for(let j=0;j<7;j++){let a=j*tau/7;orb(q,j%2?0xff6c08:0xffbe0c,cos(a)*.4,.04,sin(a)*.4,.63,.16,.27).rotation.y=-a}
 traps.push({s:k.s-3,d:k.d,q,life:21})}
 }
 function advance(dt,key){
 if(ended)return
 if(count>0){
 let a=Math.ceil(count);count-=dt
 if(Math.ceil(count)!=a)sound(count>0?'tick':'go')
 if(count<=0&&(key.KeyW||key.ArrowUp)){boost(me,.64);notify('起步加速！')}
 return}
 elapsed+=dt
 for(let b of track.drops)b.cool-=dt
 for(let k of cars){
 let {i,s,d,v}=k,bot=i>0,turn=0,off=abs(d)>W-.71
 for(let a of ['jump','boost','spin','inv','shield','bump'])k[a]=max(0,k[a]-dt)
 let curve=bend(s,8),next=bend(s+12,13),steer=Number(!!(key.ArrowRight||key.KeyD))-Number(!!(key.ArrowLeft||key.KeyA))
 let throttle=bot||key.ArrowUp||key.KeyW,brake=!bot&&(key.ArrowDown||key.KeyS),drift=!bot&&key.Space&&v>8&&!k.spin
 let vmax=bot?max(19,28.7-i*.52+sin(i+elapsed*.53)*1.05+clamp((me.s-s)*.023,-2,2.3)-min(abs(next)*148,9)):topSpeed
 if(bot){
 let target=sin(k.i*2.84+s*.016)*(W*.55)+sin(elapsed*1.8+i)*.72+clamp(next*75,-1.6,1.6)
 let pad=track.pads.find(a=>delta(a.s-s)>0&&delta(a.s-s)<41)
 if(pad&&i%3==1)target=pad.off
 for(let q of cars)if(q!==k&&q.s>s&&q.s-s<6&&abs(q.d-d)<1.7)target=d+(d<q.d?-2:2)
 k.lateral=mix(k.lateral,clamp((clamp(target,-W+1,W-1)-d)*2.7,-6,6),dt*5)
 turn=k.lateral/8
 if(k.item&&(k.delay-=dt)<0)use(k)
 }else{
 turn=steer
 let resistance=-curve*v*v*slide
 let input=steer*(drift?33:23.7)*handling*[1,1.13,1.045][mode]
 k.lateral+=(input+clamp(resistance,-33,33)-k.lateral*(drift?2.35:3.75))*dt
 k.lateral=clamp(k.lateral,-10,10)
 if(drift&&(steer||abs(curve)>.008)){
 k.drift=min(2.4,k.drift+dt*(who===5?1.18:1)*(abs(curve)>.005?1.56:.67))
 }else if(!drift&&k.drift){
 if(k.drift>=.54){boost(k,k.drift>1.44?1.51:.85);notify(k.drift>1.44?'超级漂移！':'漂移加速')}
 k.drift=0}
 if(cars.some(q=>q!==k&&q.s-s>2&&q.s-s<13&&abs(q.d-d)<1.67)){
 k.draft+=dt;if(k.draft>1.05){boost(k,.87);notify('尾流加速');k.draft=-1}
 }else k.draft=max(0,k.draft-dt*1.3)
 }
 k.turn=mix(k.turn,turn,min(1,dt*9))
 if(!k.spin)k.d+=k.lateral*dt*min(1,v/8)
 if(abs(k.d)>W-.4){
 k.d=Math.sign(k.d)*(W-.41);k.lateral*=-.42
 if(!k.bump){k.v*=!bot&&who===3?.9:.82;k.bump=.56;if(!bot)sound('hit')}}
 vmax=vmax*[1,.85,.94][mode]-c.grade(s)*[29,36,25][mode]
 if(off)vmax*=.67
 if(k.boost)vmax+=12
 if(brake||k.spin)k.v=max(0,k.v-dt*(brake?27:7))
 else if(throttle||k.boost)k.v+=clamp(vmax-k.v,-19*dt,(k.boost?32:(bot?12:who===4?17:14)*[1,.9,1.17][mode])*dt)
 else k.v=max(0,k.v-dt*9.5)
 if(bot&&elapsed<i*.06)k.v=0
 if(!bot){
 let rough=0
 const wheels=k.model.wheels
 for(let w of wheels)rough+=c.surface(k.s+w.position.z,k.d-w.position.x)/wheels.length
 if(k.jump){k.spring=0;k.vib=0}
 else{
  k.spring+=((rough-k.body)*(mode?680:490)-k.spring*21)*dt
  k.body+=k.spring*dt
  k.vib=mix(k.vib,clamp(rough-k.body,-.056,.056),dt*52)
 }
 }
 k.s+=k.v*dt/clamp(1-curve*k.d,.85,1.16)
 for(let a of track.pads)if(abs(delta(a.s-k.s))<2.18&&abs(a.off-k.d)<1.89&&k.boost<.45){
 boost(k,1.19);if(a.jump)k.jump=.84;if(!bot)notify(a.jump?'腾空加速！':'冲刺！')}
 if(!k.item)for(let b of track.drops)if(b.cool<=0&&abs(delta(b.s-k.s))<1.34&&abs(k.d-b.off)<1.48){
 b.cool=1.65;k.item=1+Math.floor(Math.random()*4);if(k.s<me.s-70&&bot)k.item=1
 if(k.rank==1&&k.item==3)k.item=4
 k.delay=.6+Math.random()*1.76;if(!bot){notify('获得'+items[k.item]);sound('item')}break}
 for(let a of traps)if(a.life>0&&abs(delta(a.s-k.s))<1.33&&abs(k.d-a.d)<1.35&&!k.jump){hit(k);a.life=0}
 if(k.s>=L*laps&&!k.finish)k.finish=elapsed
 }
 for(let a of shots){
 a.s+=dt*54;a.d=mix(a.d,a.target.d,dt*6);a.life-=dt
 let u=at(a.s,a.d);a.q.position.set(u.x,u.y+1+sin(elapsed*12)*.25,u.z)
 if(delta(a.target.s-a.s)<1.51){hit(a.target);a.life=0;if(!a.owner.i)notify('水球命中！')}}
 for(let a of traps)a.life-=dt
 for(let arr of [traps,shots])for(let j=arr.length-1;j>=0;j--)if(arr[j].life<=0)p.remove(arr.splice(j,1)[0].q)
 for(let k of cars)for(let q of cars)if(k.i<q.i&&abs(delta(k.s-q.s))<1.98&&abs(k.d-q.d)<1.69&&!k.jump&&!q.jump){
 let dir=k.d>q.d?1:-1
 k.d+=dir*dt*2.3;q.d-=dir*dt*2.3;k.lateral+=dir*dt*19;q.lateral-=dir*dt*19
 if(k.shield&&!q.shield)hit(q);else if(q.shield&&!k.shield)hit(k)}
 ;[...cars].sort((a,b)=>a.finish&&b.finish?a.finish-b.finish:b.s-a.s).forEach((k,i)=>k.rank=i+1)
 if(me.s>=L*(prevLap+1)){
 prevLap++;lapTimes.push(elapsed-lastLap);lastLap=elapsed
 if(prevLap<laps){notify(prevLap===laps-1?'最后一圈！':'第 '+(prevLap+1)+' 圈');sound('go')}
 else{ended=true;sound('finish')}}
 }
 function place(t,dt){
 for(let k of cars){
 let model=k.model,v=at(k.s,k.d),h=0,left=0,front=0
 model.root.visible=!k.i||abs(delta(k.s-me.s))<165
 if(!model.root.visible)continue
 for(let w of model.wheels){
 let x=w.position.x,z=w.position.z,y=c.surface(k.s+z,k.d-x)
 w.userData.road=y;h+=y/model.wheels.length;left+=y*Math.sign(x)/model.wheels.length;front+=y*Math.sign(z)/model.wheels.length}
 if(k.i||count>0){k.body=h;k.vib=0}
 let air=k.jump?sin(k.jump/.84*PI)*1.65:0
 model.root.position.set(v.x,v.y+.022+k.body,v.z)
 model.root.rotation.y=v.angle-k.turn*(k.drift?.51:.17)-tau*k.spin/.66
 model.animate(t+k.i,k.turn,!!k.boost,k.shield,air,ended,0,k.s)
 const contact=k.jump?0:1
 model.p.rotation.z+=left*1.33*contact;model.p.rotation.x=-Math.atan(c.grade(k.s))-front*1.43*contact-(k.jump?.16*cos((.84-k.jump)/.84*PI):0)
 model.guy.body.position.y=model.seat+k.vib*(mode?1.98:1.53)
 for(let w of model.wheels){w.position.y=.014+model.radius+contact*(w.userData.road-k.body-left*1.33*w.position.x-front*1.43*w.position.z);w.rotation.x=wrap(k.s/model.radius,tau)}
 }}
 return {p,me,cars,advance,place,use:()=>use(me),lapTimes,get elapsed(){return elapsed},get count(){return count},get ended(){return ended}}
}


