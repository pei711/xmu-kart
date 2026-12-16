import {T,mesh,wrap,clamp,mix,cos,PI} from './engine'
export function paving(c,root,stone){
 const cols=c.index?16:14,rows=Math.round(c.length/(c.index?.68:.605)),w=(c.width+.9)*2/cols,h=c.length/rows
 function noise(i,j){let x=Math.imul(i+42863,745943)^Math.imul(wrap(j,rows)+1723,14357161);x=Math.imul(x^(x>>>16),15790321);return ((x^(x>>>15))&65535)/65535}
 function height(i,j,u,v){
 let bevel=clamp(Math.min(u,1-u,v,1-v)*18,0,1)
 return mix(.004,.027+noise(i,j)*.047+(u-.5)*.018*(noise(i+120,j)-.5)+(v-.5)*.024*(noise(i,j+2)-.5),bevel)+.009*Math.sin((j+v)*2*PI/rows*Math.round(rows/6))
 }
 c.surface=(s,d)=>{let X=d/w+cols*.5,Y=wrap(s,c.length)/h,i=Math.floor(X),j=Math.floor(Y);return height(i,j,X-i,Y-j)}
 const part=[0,.056,.944,1];stone.map.repeat.set(1,1);stone.normalMap.repeat.set(1,1);stone.side=T.FrontSide
 for(let start=0;start<rows;start+=42){
 let pos=[],uv=[],idx=[]
 for(let j=start;j<Math.min(rows,start+42);j++)for(let v of part){
 let a=c.at((j+v)*h)
 for(let i=0;i<cols;i++)for(let u of part){
 let d=(i+u-cols*.5)*w
 pos.push(a.x-d*a.dz,height(i,j,u,v),a.z+d*a.dx);uv.push(.098+(i+u)/5,(j+v)/5)
 if(u&&v){let k=pos.length/3-1,n=4*cols;idx.push(k-n-1,k-n,k-1,k-1,k-n,k)}
 }}
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 let m=mesh(root,g,stone);m.receiveShadow=true
 }
}
