const {chromium}=require('playwright-core'),{pathToFileURL}=require('url')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:900,height:540}})
p.on('pageerror',e=>console.log(e))
await p.goto(pathToFileURL('厦园飞车.html')+'#qa')
for(let index of [0,1,2]){
 const blocks=await p.evaluate(i=>{
 qa.home();qa.load(i);let {c,T,env}=qa,blocks=[],m=new T.Matrix4()
 env.p.updateMatrixWorld();env.p.traverse(o=>{
 if(!o.isMesh)return
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
 let bb=o.geometry.boundingBox.clone()
 if(bb.max.y-bb.min.y<.01)return
 function chk(mx){
 let bounds=bb.clone().applyMatrix4(mx)
 if(bounds.max.y<.32||bounds.min.y>(i===2?40.15:2.15)||bounds.max.x-bounds.min.x>200)return
 let a=mx.clone().invert(),min=1000,at=0,pt=new T.Vector3()
 for(let j=0;j<c.length;j++){
 let v=c.at(j)
 if(bounds.min.x>v.x+9||bounds.max.x<v.x-9||bounds.min.z>v.z+9||bounds.max.z<v.z-9)continue
 for(let k=-6;k<=6;k++){let q=c.at(j,k)
 if(bb.containsPoint(pt.set(q.x,1+q.y,q.z).applyMatrix4(a))&&Math.abs(k)<min){min=Math.abs(k);at=j}}
 }
 if(min<c.width-.15)blocks.push([at,min,bounds.getCenter(pt).toArray().map(Math.round),bounds.getSize(pt).toArray().map(Math.round)])
 }
 if(o.isInstancedMesh){for(let j=0;j<o.count;j++){o.getMatrixAt(j,m);chk(m.premultiply(o.matrixWorld))}}else chk(o.matrixWorld)
 })
 return blocks
 },index)
 console.log('Track',index,'obstructions',blocks.length)
 if(blocks.length)throw Error(JSON.stringify(blocks.slice(0,4)))
}
}finally{await b.close()}})()
