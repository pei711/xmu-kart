import {T,V,group,course,PI,sin,cos,abs,clamp,max,min,mix,wrap,maps} from './engine'
import {scenery} from './world'
import {racetrack} from './track'
import {kart} from './kart'
import {vehicle} from './bike'
import {race,fmt,items} from './race'
import {activate,mute,sound,motor} from './audio'
const $=id=>document.getElementById(id),show=(id,on)=>$(id).classList.toggle('off',!on),cam=new T.PerspectiveCamera(53,1,.13,1300)
let renderer
try{renderer=new T.WebGLRenderer({canvas:$('game'),antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){$('loading').innerText='需要开启浏览器硬件加速，请用新版 Chrome 或 Edge 打开';throw e}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
let mode=0,who=0,index=0,state='menu',runs,world,c,courseArt,track,view=0,now=1,last=performance.now(),keys={},messageTime=0,best=0
let ratio=1,fx=$('fx').getContext('2d'),envs=[],titles=[],frozen='',text='',portrait=false
function resize(){
 let w=innerWidth,h=innerHeight;portrait=w<h;cam.aspect=w/h;cam.updateProjectionMatrix()
 ratio=Math.min(window.devicePixelRatio,1.65,Math.sqrt(2200000/w/h))
 renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);$('fx').width=w;$('fx').height=h
}
const drivers=['frog','dragon','doujie','thanos','lebron','kun']
function avatar(id){
 let a=new T.Scene(),b=kart(a,id)
 a.add(new T.HemisphereLight(0xfffbfe,0xeadbd7,2.4))
 let d=new T.DirectionalLight(0xfff8d9,2);d.position.set(3,5,4);a.add(d)
 let cc=new T.PerspectiveCamera([22,29,28,28,28,28][id],1,.1,10);cc.position.set(.64,2.01,2.66);cc.lookAt(0,[1.96,1.804,2.085,2.064,2.071,2.15][id],.1)
 a.background=new T.Color([0x78eacd,0xffad66,0xffc4bd,0xffc754,0xc5adff,0xffb66d][id])
 renderer.setSize(174,174,false);renderer.render(a,cc);$(drivers[id]).querySelector('img').src=renderer.domElement.toDataURL()
}
function load(i){
 index=i
 if(!envs[i]){
 let scene=new T.Scene(),courseData=course(i),art=scenery(scene,courseData),road=racetrack(scene,courseData)
 let showcase=[]
 envs[i]={scene,courseData,art,road,showcase}
 }
 let e=envs[i];world=e.scene;c=e.courseData;track=e.road;courseArt=e.art;titles=e.showcase
 track.p.visible=true
 if(i!==1&&mode===2)mode=0
 choose(who)
 let far=c.pts;let xs=far.map(p=>p.x),zs=far.map(p=>p.z)
 c.cx=(min(...xs)+max(...xs))/2;c.cz=(min(...zs)+max(...zs))/2;c.scale=max(max(...xs)-min(...xs),(max(...zs)-min(...zs))*1.18)
 $('courseName').textContent=c.name+(index===2?' · 山路':'')
 $('stats').textContent=c.title+' · '+(c.length/1000).toFixed(2)+' km'
 getRecord();mini('courseMap',false)
}
function getRecord(){
 try{best=Number(localStorage.getItem('xmu_kart_1_'+index))||0}catch{best=0}
 $('record').textContent=c.laps+' 圈　'+(best?'最佳 '+fmt(best):'六车竞速')
}
let selectedAt=0
const modes=[...$('vehicles').children]
function choose(i){
 selectedAt=now;who=i
 drivers.forEach((id,j)=>$(id).classList.toggle('sel',j===i))
 modes.forEach((button,j)=>{
  button.hidden=j===2&&index!==1
  button.classList.toggle('sel',mode===j)
 })
 titles.forEach(b=>b.root.visible=false)
 const key=mode*drivers.length+i
 if(!titles[key])titles[key]=vehicle(world,i,true,mode)
 titles[key].root.visible=true
}
modes.forEach((button,i)=>button.onclick=()=>{if(!button.hidden){mode=i;choose(who)}})
function mini(id,live){
 let canvas=$(id),g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,r=w*.81/c.scale,x=u=>w*.5+(u-c.cx)*r,y=v=>h*.5+(v-c.cz)*r
 g.clearRect(0,0,w,h);g.lineCap='round';g.lineJoin='round'
 for(let lake of maps[index].lake){g.beginPath();for(let pt of lake)g.lineTo(x(pt[0]),y(pt[1]));g.fillStyle='#20d9ffc2';g.fill()}
 g.beginPath();c.pts.forEach((p,i)=>{if(i%8==0)g.lineTo(x(p.x),y(p.z))});g.closePath()
 g.strokeStyle='#08284c';g.lineWidth=live?24:18;g.stroke();g.strokeStyle='#fffef0';g.lineWidth=live?13:10;g.stroke()
 function dot(v,b,color){g.beginPath();g.arc(x(v.x),y(v.z),b,0,PI*2);g.fillStyle=color;g.fill();g.strokeStyle='#08284c';g.lineWidth=3;g.stroke()}
 if(live)for(let k of [...runs.cars].reverse())dot(c.at(k.s),k.i?9:16,k.i?'#ff7353':'#ffe10f')
 else dot(c.at(0),12,'#ffe225')
}
function menuView(){
 let v=c.at(index===2?587:index?9:24,index===2?1:index?-1:1),a=index===2?3.04:index?-.983:-1.99
 let b=titles[mode*drivers.length+who],dist=(portrait?8.02:5.06)+(mode?.56:0)
 if(!portrait&&cam.aspect<1.45)dist+=.74
 b.root.position.set(v.x,v.y+.109,v.z)
 let phase=(now-selectedAt)%8
 const pose=clamp((1.21-abs(phase-5.62))/.46,0,1)
 const wave=who?clamp((.83-abs(phase-1.28))/.42,0,1):0
 b.root.rotation.y=a+PI-.86+.237*sin(phase*1.06)+.236*pose+.146*wave
 b.animate(now,.03,false,false,0,pose*pose*(3-2*pose),wave*wave*(3-2*wave))
 cam.fov=portrait?52:49;cam.updateProjectionMatrix()
 let f=new V(sin(a),0,cos(a)),right=new V(-f.z,0,f.x)
 let center=b.root.position.clone().addScaledVector(right,portrait?0:-dist*cam.aspect*.158)
 cam.position.copy(center).addScaledVector(f,-dist);cam.position.y=v.y+(portrait?2.17:1.78)+(mode?.27:0)
 center.y=v.y+(portrait?.42:1.34)+(mode?.28:0);cam.lookAt(center)
}
function chase(dt){
 let k=runs.me,v=c.at(k.s,k.d),behind=[5.6,8.7,3.08][view],height=[3.06,5.39,.68][view],a=c.at(k.s-behind,k.d*.88),target=c.at(k.s+5+k.v*.094,k.d*.77)
 for(let other of runs.cars)if(other.i){let gap=wrap(k.s-other.s,c.length);if(gap<behind+1.45&&gap>1.22&&abs(other.d-k.d)<(view===2?4.2:3.2))other.model.root.visible=false}
 if(view===2){let side=-1;a=c.at(k.s-behind,k.d+side*1.69);target=c.at(k.s+3.6,k.d+side*.87)}
 let f=portrait?76:([60,55,69][view]+k.v*.155+(k.boost?6:0))
 cam.fov=mix(cam.fov,f,min(1,dt*6));cam.updateProjectionMatrix()
 const rise=mode&&view!==2?.47:0
 cam.position.set(a.x,a.y+height+rise+k.road.shake*(view===2?1:.68)+Math.max(0,k.model.p.position.y)*.42,a.z)
 cam.lookAt(target.x,target.y+rise+(view===2?.84:.97)+Math.max(0,k.model.p.position.y)*.22,target.z)
 cam.rotateZ(-k.turn*.028+k.model.p.rotation.z*.059+k.road.roll*.14)
}
function notify(str){text=str;messageTime=1.25}
function hud(){
 let k=runs.me,t=runs.elapsed,lap=clamp(Math.floor(k.s/c.length)+1,1,c.laps)
 $('position').innerHTML=(k.rank||5)+'<span> / 6</span>'
 $('lap').textContent='LAP '+lap+' / '+c.laps;$('time').textContent=fmt(t)
 $('km').textContent=Math.round(k.v*3.6);$('charge').style.width=100*k.drift/2.4+'%';$('charge').style.background=k.drift>1.44?'#ffb500':k.drift>.54?'#37efff':'#fff'
 $('item').textContent=k.item?items[k.item]+'　[E]':k.shield?'护盾 '+Math.ceil(k.shield)+'s':'◇　道具';$('item').classList.toggle('ready',!!k.item)
 $('big').textContent=runs.count>0?Math.ceil(runs.count):t<.76?'GO!':''
 $('notice').textContent=messageTime>0&&t>.72?text:''
 let s=wrap(k.s,c.length)
 $('site').textContent=(index?['芙蓉湖','博学路','主楼群','群贤南路','德旺图书馆','凌云路','芙蓉路','航空航天学院','芙蓉湖']:['芙蓉湖','湖心岛','嘉庚广场','科学艺术中心','三家村广场','芙蓉湖'])[(index?[86,260,428,605,985,1500,1616,1852]:[157,268,404,656,775]).filter(a=>s>a).length]
 if(index===2){
  const site=['凌云路','凌云山弯','思源谷水库','厦大花圃','凌云隧道','山脚回程'][[165,470,731,933,1056].filter(d=>s>d).length]
  $('site').textContent=site+' · '+Math.round(c.elevation(s))+' m '+(c.grade(s)>.016?'↑':c.grade(s)<-.016?'↓':'')
 }
 mini('map',true);motor(k.v,k.boost,k.road,mode)
 let w=innerWidth,h=innerHeight;fx.clearRect(0,0,w,h)
 if(k.boost){
 fx.lineWidth=2;fx.strokeStyle='#fffacd99';fx.beginPath()
 for(let j=0;j<56;j++){
 let a=j*13.48,r=.37+wrap(j*23.28+now*2,.34),X=cos(a)*w,Y=sin(a)*h
 fx.moveTo(w*.5+X*r,h*.44+Y*r);fx.lineTo(w*.5+X*(r+.16),h*.44+Y*(r+.16))}
 fx.stroke()}
 if(view!==2&&(k.drift>.13||k.boost)){
 fx.lineWidth=3;fx.strokeStyle=k.boost?'#92f8ff':k.drift>1.44?'#ffba15':'#00e7ff'
 for(let e of [-1,1])for(let j=0;j<13;j++){let r=wrap(now*3+j*.16,1)
 let x=w/2+e*h*(.102+r*(.08+.038*sin(j*132))),y=h*((view==1?.735:.78)+r*.19+.04*sin(j*26))
 fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+e*9,y+8);fx.stroke()}}
}
function start(){
 activate();keys={};closeDialog()
 if(runs)world.remove(runs.p)
 titles.forEach(b=>b.root.visible=false)
 for(let d of track.drops)d.cool=0
 runs=race(world,c,track,who,notify,sound,mode)
 runs.place(now,.016);state='race';messageTime=0;cam.fov=60
 show('menu',false);show('hud',true);show('pause',true);show('help',false)
 sound('tick');last=performance.now()
}
function home(){
 if(runs){world.remove(runs.p);runs=null}
 closeDialog();keys={};state='menu';choose(who);getRecord()
 show('menu',true);show('hud',false);show('pause',false);show('help',true)
 fx.clearRect(0,0,innerWidth,innerHeight);motor(0)
}
function dialog(title,body,buttons){
 show('modal',true);$('dialog').innerHTML='<h2>'+title+'</h2>'+body
 for(let [txt,fn] of buttons){let b=document.createElement('button');b.className=$('dialog').querySelector('button')?'secondary':'primary';b.textContent=txt;b.onclick=fn;$('dialog').appendChild(b)}
 motor(0)
}
function closeDialog(){show('modal',false)}
function pause(){
 if(state==='pause'){closeDialog();state='race';last=performance.now()}
 else if(state==='race'){state='pause';keys={};dialog('比赛暂停','<p>'+c.name+'　'+c.title+'　'+fmt(runs.elapsed)+'</p>',[['继续比赛',pause],['重新开始',start],['返回选车',home]])}}
function result(){
 state='end'
 let record=!best||runs.elapsed<best
 if(record)try{localStorage.setItem('xmu_kart_1_'+index,runs.elapsed)}catch{}
 dialog(runs.me.rank===1?'冠军！':'第 '+runs.me.rank+' 名', '<p>'+c.name+' · '+c.title+'　'+$(drivers[who]).querySelector('b').textContent+' · '+modes[mode].textContent+'</p><p>完赛用时　<b>'+fmt(runs.elapsed)+'</b> '+(record?'　新纪录！':'')+'</p>'+runs.lapTimes.map((t,i)=>'<p>第 '+(i+1)+' 圈　'+fmt(t)+'</p>').join(''),[['再跑一场',start],['返回选车',home]])
}
function help(){
 state='help';dialog('操作说明','<p><b>W / ↑</b> 加速　<b>S / ↓</b> 刹车　<b>A D / ← →</b> 转向</p><p>入弯时按方向和<b>空格</b>漂移，蓄力条变蓝或橙后松开空格加速。跟紧前车可以获得尾流加速。</p><p>撞问号箱收道具，按 <b>E</b> 使用冲刺、护盾、水球或落叶陷阱。橙色箭头可以加速或飞跃。</p><p><b>C</b> 追车 / 高位 / 后轮　<b>M</b> 声音　<b>Esc</b> 暂停</p><p>有方向辅助，弯道会向外滑。触屏可按底部按键，点顶部道具使用。</p><small>游戏路线经过拓宽和弯道调整，建筑为艺术化重建。</small><p><a href="https://www.openstreetmap.org/copyright" target="_blank">OSM 地图数据 · ODbL</a><a href="https://polyhaven.com/a/granite_tile_04" target="_blank">Poly Haven 石材 · CC0</a></p>',[['知道了',home]])
}
function switchCourse(direction=1){if(state==='menu'){sound('click');load(wrap(index+direction,maps.length))}}
function audioIcon(on){$('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L13 4V20L7 15H3Z"/><path d="'+(on?'M16 8 Q20 12 16 16 M18 4 Q25 12 18 20':'M16 9L22 15 M22 9L16 15')+'" fill="none" stroke="currentColor" stroke-width="2"/></svg>'}
$('sound').onclick=()=>audioIcon(mute());audioIcon(true)
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
$('help').onclick=help;$('pause').onclick=pause;$('start').onclick=start
$('item').onclick=()=>runs?.use()
$('prev').onclick=()=>switchCourse(-1);$('next').onclick=$('courseInfo').onclick=()=>switchCourse()
drivers.forEach((id,i)=>$(id).onclick=()=>choose(i))
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 let a=e.code;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter'].includes(a))e.preventDefault()
 if(e.repeat)return;keys[a]=true
 if(a==='KeyM')$('sound').click()
 if(a==='Escape'||a==='KeyP')return state==='help'?home():pause()
 if(state==='menu'){if(a==='ArrowLeft'||a==='ArrowRight')switchCourse(a==='ArrowLeft'?-1:1);if(a==='ArrowDown'||a==='ArrowUp')choose(wrap(who+(a==='ArrowDown'?1:-1),drivers.length))}
 if(a==='Enter')return state==='menu'||state==='end'?start():state==='pause'?pause():state==='help'?home():null
 if(state==='race'){if(a==='KeyE'||a==='ShiftLeft')runs.use();if(a==='KeyC'){view=(view+1)%3;notify(['追车视角','高位视角','后轮视角'][view])}}
})
window.addEventListener('keyup',e=>keys[e.code]=false)
for(let btn of document.querySelectorAll('#touch button')){
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);btn.classList.add('hit');keys[btn.dataset.key]=true}
 btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>{keys[btn.dataset.key]=false;btn.classList.remove('hit')}}
window.addEventListener('blur',()=>{keys={};if(state==='race')pause()})
window.addEventListener('resize',resize)
function frame(ms){
 let dt=clamp((ms-last)/1000,.001,.1);last=ms
 if(state==='menu'||state==='race'){
 now+=dt
 if(state==='menu')menuView()
 else{
 messageTime-=dt
 for(let t=dt;t>0;t-=1/120)runs.advance(min(t,1/120),keys)
 runs.place(now,min(dt,.035));chase(dt);hud()
 if(runs.ended)result()}
 courseArt.update(now,cam);track.update(now);renderer.render(world,cam)
 }
 requestAnimationFrame(frame)
}
drivers.forEach((_,i)=>avatar(i));resize();load(0);show('loading',false);requestAnimationFrame(frame)
if(location.hash==='#qa')window.qa={T,get env(){return courseArt},get c(){return c},get r(){return runs},get state(){return state},sim(t,k){for(let i=0;i<t*120;i++)runs.advance(1/120,k)},get info(){return renderer.info.render},tele(s){runs.me.s=s},start,home,load}
