const {chromium}=require('playwright-core'),{pathToFileURL}=require('url')
;(async()=>{
 let br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox','--allow-file-access-from-files']})
 try{
 let p=await br.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>console.log('ERROR',e.message,e.stack?.slice(0,300)));p.on('console',m=>console.log(m.text().slice(0,310)))
 await p.goto(pathToFileURL('厦园飞车.html')+'#qa',{waitUntil:'load',timeout:60000})
 let shot=async id=>{await p.waitForTimeout(420);console.log(id,await p.evaluate(()=>[qa.info,qa.state,qa.r?.me.s]));await p.screenshot({path:id+'.png',timeout:45000})}
 await shot('home')
 if(process.env.ONLY)return
 await p.evaluate(()=>document.querySelector('#dragon').click());await shot('long')
 await p.keyboard.press('Enter');await p.keyboard.down('w');await p.evaluate(()=>qa.sim(3.3,{KeyW:true}));await shot('go')
 for(let s of [126,330,571]){await p.evaluate(s=>qa.tele(s),s);await shot('road'+s)}
 await p.evaluate(()=>{qa.home();qa.load(1)});await shot('home2')
 await p.evaluate(()=>{qa.start();qa.sim(4,{KeyW:true});qa.tele(636)});await shot('library')
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
