// Spring frequencies (rad/s), damping ratios and tyre contact widths for
// the rigid four-wheel chassis, narrow bicycle tyres and sprung scooter.
const profiles=[
 {heave:53,tilt:47,damping:.65,width:.119},
 {heave:35,tilt:38,damping:.42,width:.033},
 {heave:15,tilt:13,damping:.61,width:.072}
]
const {min,max,abs,exp,floor}=Math
const bound=(x,r)=>max(-r,min(r,x))
function spring(axis,target,frequency,damping,dt){
 axis.speed+=((target-axis.value)*frequency-2*damping*axis.speed)*frequency*dt
 axis.value+=dt*axis.speed
}
function axle(){return {value:0,speed:0}}
export function suspension(c,wheels,mode,player){
 const profile=profiles[mode],heave=axle(),pitch=axle(),roll=axle(),seat=axle(),bars=axle()
 const feedback={events:[],height:0,pitch:0,roll:0,rider:0,shake:0,steer:0,load:0,update}
 let prevS,prevD,airborne=false,clock=0
 function record(front,strength,offset){
  if(feedback.events.length>=16)feedback.events.shift()
  feedback.events.push({time:clock-offset,front,strength})
 }
 const halfLength=abs(wheels[0].position.z)
 // A tyre still rests on a stone when its centre follows a longitudinal joint.
 function road(s,d){
  const w=profile.width
  return max(c.surface(s,d),c.surface(s,d-w),c.surface(s,d+w))
 }
 function update(k,dt){
  clock+=dt
  const {s,d,v}=k,ds=s-prevS
  const reset=prevS===undefined||ds<0||ds>c.joint
  const speed=min(1,v/13)
  const events=feedback.events
  if(k.jump){
   airborne=true
   events.length=0
   feedback.shake=feedback.rider=feedback.steer=feedback.load=feedback.roll=feedback.pitch=0
   prevS=s;prevD=d
   return
  }
  let mean=0,fore=0,side=0,frontHit=0,rearHit=0,split=0,nudge=0,frontAge=0,rearAge=0
  for(const wheel of wheels){
   const {x,z}=wheel.position,along=s+z,across=d-x
   const y=road(along,across)
   wheel.userData.road=y
   mean+=y;fore+=y*Math.sign(z);side+=y*Math.sign(x)
   if(reset||airborne||!speed)continue
   // Test the swept interval, not just the end of the step. Even at boost
   // speed a wheel crossing the entire bevel in one step makes one impact.
   const edge=floor(along/c.joint)*c.joint
   if(edge<=prevS+z)continue
   const lane=d-(d-prevD)*(along-edge)/ds-x
   const before=road(edge-.082,lane),after=road(edge+.082,lane)
   const depth=(before+after)*.5-c.surface(edge,lane)
   const hit=speed*min(1.25,max(0,depth*11+abs(after-before)*9))
   const age=(along-edge)/ds*dt
   if(z>0){frontHit+=hit;frontAge=age}
   else{rearHit+=hit;rearAge=age}
   if(mode===0)split+=Math.sign(x)*hit
   if(mode===1&&z>0){
    // Cross-slope kicks the front wheel. The offset models the tyre edges.
    const slope=c.surface(edge+.09,lane-.044)-c.surface(edge+.09,lane+.044)
    nudge=bound(slope*38+(after-before)*13,1)*hit
   }
  }
  mean/=wheels.length;fore/=wheels.length;side/=wheels.length
  if(mode===0){frontHit*=.5;rearHit*=.5}
  if(reset||airborne||v<.05){
   for(const a of [heave,roll,pitch,bars,seat])a.value=a.speed=0
   heave.value=mean;roll.value=side/.805;pitch.value=-fore/halfLength
   feedback.shake=feedback.load=0;events.length=0
   if(airborne&&speed){heave.speed=-[.8,.94,.65][mode];rearHit=.95}
   airborne=false
  }
  const hit=frontHit+rearHit
  if(player&&hit){
   // At high speeds both axles can clear different joints in one physics step.
   if(frontHit&&frontAge>=rearAge)record(true,frontHit,frontAge)
   if(rearHit)record(false,rearHit,rearAge)
   if(frontHit&&frontAge<rearAge)record(true,frontHit,frontAge)
  }
  feedback.load=max(feedback.load*exp(-dt*14),min(1,hit))
  if(mode===0){
   // Low travel. Opposite corners twist the chassis and feed the steering.
   heave.speed+=hit*.59
   roll.speed+=split*.94
   bars.speed+=split*1.5
   seat.speed+=hit*.47
  }else if(mode===1){
   // Rigid fork then saddle. The rider rises off the seat on the rear strike.
   heave.speed+=hit*.35
   pitch.speed+=.91*(rearHit-frontHit)
   bars.speed+=nudge*3.25
   seat.speed+=rearHit*1.04-frontHit*.26
  }else{
   // Small wheels, long travel. Absorb the short hit before releasing
   // the compressed suspension, with the rear carrying more weight.
   heave.speed+=.069*frontHit+.11*rearHit
   pitch.speed+=.19*(rearHit-frontHit)
   seat.speed-=.069*rearHit
  }
  spring(heave,mean,profile.heave,profile.damping,dt)
  spring(pitch,-fore/halfLength,profile.tilt,profile.damping,dt)
  spring(roll,side/.805,profile.tilt,profile.damping,dt)
  spring(bars,0,mode===1?27:46,.47,dt)
  spring(seat,0,[39,23,13][mode],mode===1?.38:.58,dt)
  feedback.height=mean+bound(heave.value-mean,.074)
  feedback.pitch=bound(pitch.value,.095)
  feedback.steer=bound(bars.value,.074)
  feedback.roll=bound(roll.value+(mode===1?bars.value*.86:0),.079)
  feedback.rider=bound(seat.value+(mean-heave.value)*[.67,.82,.12][mode],.072)
  feedback.shake=bound([.8,.63,.34][mode]*(heave.value-.06)+feedback.rider*.39,.037)*speed
  prevS=s;prevD=d
 }
 return feedback
}
