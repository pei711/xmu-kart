let ctx,gain,engine,volume,road,rumble,on=true
export function activate(){
 if(!ctx){
 ctx=new AudioContext()
 gain=ctx.createGain();gain.gain.value=.28;gain.connect(ctx.destination)
 engine=ctx.createOscillator();engine.type="triangle";volume=ctx.createGain();volume.gain.value=0;engine.connect(volume).connect(gain);engine.start()
 }
 if(!road){
  const n=4096,samples=ctx.createBuffer(1,n,ctx.sampleRate),values=samples.getChannelData(0)
  for(let i=0;i<n;i++){
   const u=i/n
   values[i]=(.63*Math.sin(31*u)+.37*(Math.random()*2-1))*Math.exp(-u*14)
  }
  road=ctx.createBufferSource();road.buffer=samples;road.loop=true
  rumble=ctx.createGain();rumble.gain.value=0
  const filter=ctx.createBiquadFilter();filter.frequency.value=660
  road.connect(filter).connect(rumble).connect(gain);road.start()
 }
 if(ctx.state==='suspended')ctx.resume()
}
export function mute(){activate();on=!on;gain.gain.value=on?.28:0;return on}
export function motor(speed,boost,roughness=0,joint=0,mode=0){
 if(!ctx)return
 const rate=joint?speed/joint:0
 road.playbackRate.setTargetAtTime(Math.max(.1,road.buffer.duration*rate),ctx.currentTime,.03)
 rumble.gain.setTargetAtTime(rate?Math.min(.28,speed*.006+Math.abs(roughness)*2):0,ctx.currentTime,.025)
 engine.frequency.setTargetAtTime((mode===2?95:49)+speed*3.2+Math.sin(ctx.currentTime*47)*3+(boost?29:0),ctx.currentTime,.04)
 volume.gain.setTargetAtTime(speed&&mode!==1?(mode===2?.46:1)*(.08+speed*.003+Math.abs(roughness)*1.7):0,ctx.currentTime,.055)
}
export function sound(key){
 if(!ctx||!on)return
 const notes={go:[880,1174],tick:[533],boost:[165,330,494,660],hit:[92,47],finish:[392,494,587,784,987,1174,1568],item:[784,1047],click:[659,880]}[key]
 notes.forEach((f,i)=>{let t=ctx.currentTime+i*(key=='finish'?.115:.064),osc=ctx.createOscillator(),v=ctx.createGain()
 osc.type=key=='hit'?'sawtooth':'triangle';osc.frequency.value=f
 if(key=='boost'||key=='hit')osc.frequency.exponentialRampToValueAtTime(f*(key=='boost'?2:.42),t+.16)
 osc.connect(v).connect(gain);v.gain.setValueAtTime(.35,t);v.gain.exponentialRampToValueAtTime(.001,t+.31);osc.start(t);osc.stop(t+.34)})
}
