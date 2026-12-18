let ctx,gain,engine,volume,tyres,on=true
const strikes=[]
// Each wheel crossing plays a fixed-pitch transient. Speed determines
// spacing, and the step and joint depth determine the volume.
export function makeStrike(mode,front,rate){
 const duration=[.047,.068,.119][mode]
 const samples=new Float32Array(Math.ceil(duration*rate))
 const tone=(f,t)=>Math.sin(2*Math.PI*f*t)
 let seed=712,low=0
 for(let i=0;i<samples.length;i++){
  const t=i/rate
  seed=(1664525*seed+1013904223)>>>0
  const noise=seed/2147483648-1
  low+=.085*(noise-low)
  let value
  if(mode===0){
   // Hard chassis chatter and a short steel rattle.
   value=.59*tone(front?226:159,t)*Math.exp(-105*t)
    +(.26*noise+.22*tone(648,t))*Math.exp(-165*t)
  }else if(mode===1){
   // Narrow tyre tick; a short chain jingle follows the back wheel.
   value=(.54*noise+.43*tone(front?942:523,t))*Math.exp(-245*t)
   if(!front&&t>.011)value+=.19*(tone(1680,t)+tone(2197,t))*Math.exp(-89*(t-.011))
  }else{
   // Rubber and damped low-frequency rebound.
   value=(.61*tone(front?93:71,t)+.43*low)*Math.exp(-48*t)
  }
  samples[i]=value*Math.min(1,t*3000)*Math.min(1,(duration-t)*450)
 }
 return samples
}
export function activate(){
 if(!ctx){
  ctx=new AudioContext()
  gain=ctx.createGain();gain.gain.value=.28;gain.connect(ctx.destination)
  engine=ctx.createOscillator();engine.type="triangle";volume=ctx.createGain();volume.gain.value=0;engine.connect(volume).connect(gain);engine.start()
  tyres=ctx.createGain();tyres.gain.value=0;tyres.connect(gain)
  for(let mode=0;mode<3;mode++)for(const front of [false,true]){
   const data=makeStrike(mode,front,ctx.sampleRate),b=ctx.createBuffer(1,data.length,ctx.sampleRate)
   b.copyToChannel(data,0);strikes.push(b)
  }
 }
 if(ctx.state==='suspended')ctx.resume()
}
export function mute(){activate();on=!on;gain.gain.value=on?.28:0;return on}
export function motor(speed,boost,road,mode=0){
 if(!ctx)return
 const now=ctx.currentTime,load=road?.load||0
 const events=road?.events
 tyres.gain.setTargetAtTime(speed>0&&road?1:0,now,.006)
 if(events?.length){
  const start=events[0].time
  if(on)for(const {time,front,strength} of events){
   const source=ctx.createBufferSource(),amp=ctx.createGain()
   source.buffer=strikes[2*mode+Number(front)]
   amp.gain.value=strength*[.46,.61,.32][mode]
   source.connect(amp).connect(tyres)
   source.start(now+Math.min(.1,time-start))
  }
  events.length=0
 }
 const pitch=mode===2?95+speed*3.2-load*17:49+speed*3.2+Math.sin(now*47)*3
 engine.frequency.setTargetAtTime(pitch+(boost?29:0),now,.04)
 volume.gain.setTargetAtTime(speed&&mode!==1?(mode===2?.46:1)*(.08+speed*.003+load*.046):0,now,.055)
}
export function sound(key){
 if(!ctx||!on)return
 const notes={go:[880,1174],tick:[533],boost:[165,330,494,660],hit:[92,47],finish:[392,494,587,784,987,1174,1568],item:[784,1047],click:[659,880]}[key]
 notes.forEach((f,i)=>{let t=ctx.currentTime+i*(key=='finish'?.115:.064),osc=ctx.createOscillator(),v=ctx.createGain()
 osc.type=key=='hit'?'sawtooth':'triangle';osc.frequency.value=f
 if(key=='boost'||key=='hit')osc.frequency.exponentialRampToValueAtTime(f*(key=='boost'?2:.42),t+.16)
 osc.connect(v).connect(gain);v.gain.setValueAtTime(.35,t);v.gain.exponentialRampToValueAtTime(.001,t+.31);osc.start(t);osc.stop(t+.34)})
}
