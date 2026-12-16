let ctx,gain,engine,volume,on=true
export function activate(){
 if(!ctx){
 ctx=new AudioContext()
 gain=ctx.createGain();gain.gain.value=.28;gain.connect(ctx.destination)
 engine=ctx.createOscillator();engine.type="triangle";volume=ctx.createGain();volume.gain.value=0;engine.connect(volume).connect(gain);engine.start()
 }
 if(ctx.state==='suspended')ctx.resume()
}
export function mute(){activate();on=!on;gain.gain.value=on?.28:0;return on}
export function motor(speed,boost,roughness){
 if(!ctx)return
 engine.frequency.setTargetAtTime(49+speed*3.2+Math.sin(ctx.currentTime*47)*3+(boost?29:0),ctx.currentTime,.04)
 volume.gain.setTargetAtTime(speed?.08+speed*.003+Math.abs(roughness)*3:0,ctx.currentTime,.055)
}
export function sound(key){
 if(!ctx||!on)return
 const notes={go:[880,1174],tick:[533],boost:[165,330,494,660],hit:[92,47],finish:[392,494,587,784,987,1174,1568],item:[784,1047],click:[659,880]}[key]
 notes.forEach((f,i)=>{let t=ctx.currentTime+i*(key=='finish'?.115:.064),osc=ctx.createOscillator(),v=ctx.createGain()
 osc.type=key=='hit'?'sawtooth':'triangle';osc.frequency.value=f
 if(key=='boost'||key=='hit')osc.frequency.exponentialRampToValueAtTime(f*(key=='boost'?2:.42),t+.16)
 osc.connect(v).connect(gain);v.gain.setValueAtTime(.35,t);v.gain.exponentialRampToValueAtTime(.001,t+.31);osc.start(t);osc.stop(t+.34)})
}
