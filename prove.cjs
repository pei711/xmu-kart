const {chromium}=require('playwright-core'),{pathToFileURL}=require('url')
const assert=require('node:assert/strict')
;(async()=>{
let b=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1280,height:720},offline:true})
let errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))console.log('REMOTE',r.url())})
await p.addInitScript(()=>{
 window.roadSounds=0
 const start=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){
  window.roadSounds++
  return start.apply(this,args)
 }
})
await p.goto(pathToFileURL(process.argv[2]||'厦园飞车.html')+'#qa')
await p.locator('#help').click();await p.locator('.dialog button').click()
await p.locator('#start').click();await p.keyboard.down('w');await p.waitForTimeout(3560)
console.log('running',await p.evaluate(()=>[qa.r.me.v,qa.r.elapsed]))
await p.keyboard.press('Escape');let t=await p.evaluate(()=>qa.r.elapsed);await p.waitForTimeout(240)
console.log('paused',await p.evaluate(x=>qa.r.elapsed===x&&qa.state==='pause',t))
await p.keyboard.press('Escape');await p.keyboard.down('Space');await p.keyboard.down('a');await p.waitForTimeout(940)
console.log('drift',await p.evaluate(()=>qa.r.me.drift))
await p.keyboard.up('a');await p.keyboard.up('Space');await p.keyboard.up('w');await p.waitForTimeout(70)
console.log('boost',await p.evaluate(()=>qa.r.me.boost))
await p.keyboard.press('c');await p.keyboard.press('c');await p.waitForTimeout(360);await p.screenshot({path:'wheel.png'});await p.keyboard.press('c');for(let index of [0,1]){
 console.log(await p.evaluate(i=>{
 qa.home();qa.load(i);document.querySelector(i?'#dragon':'#frog').click();qa.start()
 let {c,r}=qa,low=100,high=-100,travel=0
 for(let j=0;j<10000;j++){let y=c.surface(j/10000*c.length,.69);low=Math.min(low,y);high=Math.max(high,y)}
 let results=[],keys={KeyW:true}
 for(let n=0;n<2;n++){
 qa.start();let r=qa.r,reached=new Set(),uses=0
 for(let j=0;j<4200&&!r.ended;j++){
 let k=r.me,dir=c.bend(k.s+7,12)*68-k.d*.5-k.lateral*.21
 if(n){keys.KeyA=dir<-.5;keys.KeyD=dir>.5;keys.Space=Math.abs(c.bend(k.s+8,12))>.009;if(k.item){r.use();uses++}}
 qa.sim(.05,keys)
 let pos=k.s
 if(!isFinite(pos))throw Error('Nonfinite s')
 reached.add(Math.floor(pos/c.length))
 }
 results.push({driver:r.me.id,elapsed:r.elapsed,finished:r.ended,rank:r.me.rank,laps:r.lapTimes,uses})
 }
 return {low,high,results}
 },index))
 await p.waitForTimeout(300);console.log('end',await p.locator('#dialog').innerText());await p.screenshot({path:'end'+index+'.png'})
 await p.locator('#dialog button').last().click();console.log('record',await p.locator('#record').innerText())
}
// Cycle in both directions and race all new drivers on all three courses.
await p.keyboard.press('ArrowDown')
assert.equal(await p.locator('#choose .sel').getAttribute('id'),'doujie')
await p.keyboard.press('ArrowDown')
assert.equal(await p.locator('#choose .sel').getAttribute('id'),'thanos')
await p.keyboard.press('ArrowDown')
assert.equal(await p.locator('#choose .sel').getAttribute('id'),'lebron')
await p.keyboard.press('ArrowDown')
assert.equal(await p.locator('#choose .sel').getAttribute('id'),'kun')
await p.keyboard.press('ArrowDown')
assert.equal(await p.locator('#choose .sel').getAttribute('id'),'frog')
await p.keyboard.press('ArrowUp')
assert.equal(await p.locator('#choose .sel').getAttribute('id'),'kun')
for(let [id,name,selector] of [[0,'奶娃','#frog'],[1,'奶龙','#dragon'],[2,'豆姐','#doujie'],[3,'灭建国','#thanos'],[4,'乐邦','#lebron'],[5,'坤坤','#kun']]){
 await p.locator(selector).click()
 for(let index of [0,1,2]){
 const data=await p.evaluate(([i,id])=>{
  qa.load(i)
  const mode=i===1?id%3:(id+i)%2
  document.querySelectorAll('#vehicles button')[mode].click();qa.start()
  const {r,c}=qa
  const wheels=mode?2:4
  if(r.cars.some(k=>k.model.wheels.length!==wheels))throw Error('Vehicle mismatch')
  if(c.index===2&&!(c.grade(250)>.1&&c.grade(950)<-.1&&c.elevation(580)===38))throw Error('Missing gradient')
  for(let k=0;k<Math.round(c.length/c.joint);k++){
   const s=k*c.joint
   for(const d of [-.8,.8]){
    if(!(c.surface(s+c.joint*.5,d)>c.surface(s,d)))throw Error('Missing slab at '+s)
   }
  }
  qa.sim(290,{KeyW:true})
  return {mode,driver:r.me.id,grid:r.cars.map(k=>k.id),ended:r.ended,laps:r.lapTimes.length,expected:c.laps}
 },[index,id])
 assert.equal(data.driver,id)
 assert.deepEqual(data.grid.slice().sort(),[0,1,2,3,4,5])
 assert.ok(data.ended)
 assert.equal(data.laps,data.expected)
 await p.locator('#dialog').getByText(new RegExp(name)).waitFor()
 console.log(name,index,data)
 await p.locator('#dialog button').last().click()
 }
}
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(400);await p.screenshot({path:'phone.png'})
await p.locator('#frog').click();await p.locator('#doujie').click()
assert.equal(await p.locator('#choose .sel').getAttribute('id'),'doujie')
assert.equal(await p.evaluate(()=>window.roadSounds),0,'Stone impacts must stay silent')
assert.deepEqual(errors,[])
}finally{await b.close()}})()
