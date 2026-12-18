const assert=require('node:assert/strict')
const esbuild=require('esbuild')

// Use the production road mesh and fixed-step dynamics without a browser.
const built=esbuild.buildSync({
 stdin:{contents:"export {course,T} from './engine';export {paving} from './paving';export {suspension} from './suspension';export {makeStrike} from './audio'",resolveDir:__dirname},
 bundle:true,write:false,format:'esm'
})
;(async()=>{
 const {course,T,paving,suspension,makeStrike}=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'))
 const road=course(1),root=new T.Group()
 paving(road,root,new T.MeshPhongMaterial({map:new T.Texture(),normalMap:new T.Texture()}),[])
 const h=road.joint,rows=Math.round(road.length/h),d=1.41
 const profile=()=>Array.from({length:rows},(_,i)=>road.surface((i+.5)*h,d)-road.surface(i*h,d))
 road.repave(123);const one=profile()
 road.repave(978);assert.notDeepEqual(profile(),one)
 road.repave(123);assert.deepEqual(profile(),one)
 assert.ok(Math.min(...one)>.005)
 assert.ok(Math.abs(road.surface(0,d)-road.surface(road.length,d))<1e-7)
 for(const m of root.children){
  const {road:coords,position}=m.geometry.attributes
  for(let i=17;i<position.count;i+=139){
   const s=coords.getY(i),x=coords.getX(i)
   assert.ok(Math.abs(position.getY(i)-road.surface(s,x))<.0005)
  }
 }
 let zones=[]
 for(let i=0;i<rows-50;i+=12)zones.push({s:i*h,mean:one.slice(i,i+50).reduce((x,y)=>x+y,0)/50})
 zones.sort((a,b)=>a.mean-b.mean)
 const mild=zones[0],rough=zones.at(-1)
 assert.ok(rough.mean>mild.mean*1.6)
 function run(mode,start,speed=16){
  const wheels=[]
  for(let z of [-1,1])for(let x of mode?[0]:[-.805,.805])wheels.push({position:{x,z:z*(mode?.838:.748)},userData:{}})
  const r=suspension(road,wheels,mode,true),k={s:start,d,v:speed}
  const dt=1/120,metric={pitch:0,roll:0,rider:0,steer:0,shake:0}
  let count=0,strength=0,motion=0
  r.update(k,0)
  const n=Math.floor(48*h/speed/dt)
  for(let i=0;i<n;i++){
   const last=r.height
   k.s+=dt*speed;r.update(k,dt)
   motion+=Math.abs(r.height-last)
   for(const key in metric)metric[key]+=r[key]**2
   for(const evt of r.events){count++;strength+=evt.strength}
   r.events.length=0
  }
  assert.ok(count>=93&&count<=97,'Two axle impacts per joint, got '+count+' mode '+mode+' speed '+speed)
  k.jump=.4;r.update(k,dt)
  assert.ok(!r.events.length&&!r.shake&&!r.load&&!r.steer)
  k.jump=0;k.v=0;r.update(k,dt)
  assert.ok(!r.events.length&&!r.shake&&!r.rider)
  for(const key in metric)metric[key]=Math.sqrt(metric[key]/n)
  return {...metric,impact:strength/count,motion:motion/n}
 }
 const results=[]
 for(let mode of [0,1,2]){
  const light=run(mode,mild.s),heavy=run(mode,rough.s)
  assert.ok(light.impact>0&&light.impact<heavy.impact)
  assert.ok(light.shake>0&&light.shake<heavy.shake)
  assert.ok(run(mode,rough.s,5).impact<heavy.impact)
  run(mode,rough.s,41)
  results.push(heavy)
  console.log(['kart','bike','scooter'][mode],'mean impact',light.impact.toFixed(3),heavy.impact.toFixed(3))
 }
 const [kart,bike,scooter]=results
 console.table(results.map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,+v.toFixed(5)]))))
 assert.ok(kart.roll>0&&bike.steer>0&&scooter.steer===0)
 assert.ok(scooter.shake<kart.shake&&scooter.shake<bike.shake)
 assert.ok(scooter.pitch<bike.pitch&&scooter.motion<kart.motion)
 const sounds=results.map((_,i)=>makeStrike(i,true,48000))
 assert.equal(new Set(sounds.map(a=>a.length)).size,3)
 for(const data of sounds)assert.ok(data.every(v=>Number.isFinite(v)&&Math.abs(v)<=1)&&data.some(v=>Math.abs(v)>.15))
})().catch(e=>{console.error(e.message.slice(0,250),e.stack.split('\n').find(s=>s.includes('road-test.cjs')));process.exitCode=1})
