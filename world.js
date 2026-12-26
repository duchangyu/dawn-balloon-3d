export function world(T){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(52,1,.1,240)
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 document.body.prepend(renderer.domElement)
 const {sin,cos,PI}=Math, tau=2*PI
 let seed=217
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function group(parent=scene){
   const g=new T.Group(); parent.add(g);return g
 }
 const materials=new Map()
 function mesh(parent,geo,color,x=0,y=0,z=0){
   if(!materials.has(color)) materials.set(color,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.84}))
   const m=new T.Mesh(geo,materials.get(color));parent.add(m);m.position.set(x,y,z);return m
 }
 const lit=c=>new T.MeshBasicMaterial({color:c})
 const light=new T.DirectionalLight(0xffdfae,2.1)
 light.position.set(-6,8,3)
 const fill=new T.HemisphereLight(0xfff4ef,0xffb49e,1.8)
 scene.add(light,fill)
 scene.fog=new T.FogExp2(0xffcca2,.011)
 const orb=new T.IcosahedronGeometry(1,1)
 function oval(parent,c,x,y,z,w,h,d=w){
   const o=mesh(parent,orb,c,x,y,z);o.scale.set(w,h,d);return o
 }
 function rod(parent,a,b,r,c){
   const v=new T.Vector3(...a),u=new T.Vector3(...b)
   const m=mesh(parent,new T.CylinderGeometry(r,r,v.distanceTo(u),6),c)
   m.position.lerpVectors(v,u,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize())
 }
 const craft=group(), shell=group(craft)
 // Each fabric gore has a rounded cross-section and a stitched edge.
 const profile=[[.31,-.99],[.4,-.79],[.68,-.46],[.96,-.08],[1.13,.27],[1.18,.56],[1.14,.86],[1.01,1.14],[.79,1.36],[.48,1.51],[.2,1.57],[0,1.58]]
 const fabric=[0xe94133,0xffedbb,0xff9435,0xffedbb,0x218d94,0xffedbb,0xe94133,0xffb533]
 for(let i=0;i<16;i++){
   const pos=[],idx=[]
   for(let j=0;j<profile.length;j++)for(let k=0;k<=8;k++){
     let [r,y]=profile[j],a=(i+k/8)*tau/16
     r*=1+.044*sin(k*PI/8)
     pos.push(r*sin(a),y,r*cos(a))
     let n=j*9+k
     if(k*j)idx.push(n-10,n-9,n,n-10,n,n-1)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
   mesh(shell,geo,fabric[i%8])
 }
 const brass=0xfba52b,wood=0x613134
 function band(y,r,t,c){
   mesh(craft,new T.TorusGeometry(r,t,8,48),c,0,y).rotation.x=PI/2
 }
 band(-.975,.31,.033,brass);band(-.9,.35,.024,wood);band(1.56,.2,.03,brass)
 for(let i=0;i<8;i++){
   let a=i*tau/8
   rod(craft,[.56*sin(a),-.59,.56*cos(a)],[.21*sin(a),-1.54,.21*cos(a)],.014,wood)
   oval(craft,brass,.55*sin(a),-.6,.55*cos(a),.04,.054)
 }
 mesh(craft,new T.CylinderGeometry(.24,.194,.31,16),0xb46023,0,-1.69)
 for(let j=0;j<7;j++)band(-1.84+j*.05,.2+j*.007,j===6?.035:.013,j%2?brass:wood)
 for(let i=0;i<8;i++)rod(craft,[.2*sin(i*PI/4),-1.84,.2*cos(i*PI/4)],[.24*sin(i*PI/4),-1.54,.24*cos(i*PI/4)],.014,wood)
 mesh(craft,new T.CylinderGeometry(.115,.08,.105),wood,0,-1.415)
 const flame=mesh(craft,new T.ConeGeometry(.084,.4,10),lit(0xffdf62),0,-1.18)
 const fire=new T.PointLight(0xff7518,0,2);fire.position.y=-1.24;craft.add(fire)
 const fleet=[]
 for(const [x,y,z,s] of [[-10,19,-50,1.15],[29,14,-38,.8],[17,24,-75,1]]){
   const g=group();g.position.set(x,y,z);g.scale.setScalar(s)
   for(let i=0;i<8;i++)mesh(g,new T.SphereGeometry(1,5,12,i*PI/4,PI/4),i%2?0xffe399:0xcb5050).scale.y=1.2
   mesh(g,new T.CylinderGeometry(.14,.11,.24),wood,0,-1.55)
   fleet.push(g)
 }
 // Instance repeated meadow, forest and cloud details in a few draws.
 function batch(items,geo=orb){
   const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),items.length)
   const o=new T.Object3D()
   items.forEach(([c,x,y,z,w,h,d=w],i)=>{
     o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix()
     m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c))
   })
   scene.add(m);return m
 }
 const land=[],cloud=[],peaks=[]
 for(let i=0;i<60;i++){
   let x=rand()*280-140
   peaks.push([i%2?0x75577c:0x575578,x,-6,-85-rand()*45,12+rand()*29,19+rand()*13,17])
 }
 batch(peaks)
 for(let i=0;i<48;i++){
   let x=rand()*220-110,y=19+rand()*20,z=-25-rand()*75
   if(Math.abs(x)<29)x+=x<0?-32:32
   for(let j=-4;j<=4;j++)cloud.push([0xfff5e8,x+j*2,y+rand(),z,4,(6-Math.abs(j))*(.15+rand()*.36),3])
 }
 const birds=group()
 for(let i=0;i<7;i++){
   let x=-6+i*1.6,y=24+Math.abs(i-3)*.65+rand()
   for(let d of [-1,1]) {
     rod(birds,[x,y,-36],[x+d*.37,y+.22,-36],.045,wood)
     rod(birds,[x+d*.37,y+.22,-36],[x+d*.65,y+.24,-36],.025,wood)
   }
 }
 const clouds=batch(cloud,new T.IcosahedronGeometry(1,1))
 mesh(scene,new T.PlaneGeometry(300,300,30,60),0x94b958).rotation.x=-PI/2
 for(let i=0;i<190;i++){
   const x=(i%2?1:-1)*(22+rand()*55),z=18-rand()*72,h=3+rand()*8
   land.push([[0x92ad50,0x62965a,0xd1b958,0x549373][i%4],x,-2,z,7+rand()*8,h,12])
 }
 for(let i=0;i<330;i++){
   let x=(i%2?1:-1)*(9+rand()*26),z=18-rand()*72,h=2+rand()*6
   land.push([wood,x,h*.24,z,.19,h*.24],[i%3?0x347659:0x91a735,x,h*.68,z,h*.19,h*.51])
 }
 const flowers=[]
 for(let i=0;i<1450;i++)flowers.push([[0xffda49,0xff9770,0xffffff,0x71962e][i%4],rand()*40-20,.09,18-rand()*72,.14,.12+rand()*.2])
 const meadow=group()
 meadow.add(batch(land),batch(flowers,new T.IcosahedronGeometry(1,0)))
 const far=meadow.clone()
 scene.add(far)
 const shadow=group()
 for(let i=1;i<=12;i++){
   let m=mesh(shadow,new T.CircleGeometry(i*.18,36),new T.MeshBasicMaterial({color:0x342136,transparent:true,opacity:.048,depthWrite:false}),0,.01)
   m.rotation.x=-PI/2
 }
 const gold=lit(0xffbc22),shine=lit(0xfff6ab)
 const gates=Array.from({length:10},()=>{
   const g=group()
   for(const [r,t,c] of [[1,.066,0xe67a08],[1,.048,gold],[1,.019,shine],[1.105,.007,shine]])
     mesh(g,new T.TorusGeometry(r,t,8,80),c,0,0,c===gold?.045:c===shine?.09:0)
   for(let i=0;i<8;i++)oval(g,shine,1.1*sin(i*PI/4),1.1*cos(i*PI/4),0,.046,.09).rotation.z=-i*PI/4
   return g
 })
 const particles=Array.from({length:64},(_,i)=>mesh(scene,new T.OctahedronGeometry(),i%2?gold:shine))
 const petals=Array.from({length:34},()=>oval(scene,lit(0xff8598),0,0,0,.09,.18,.035))
 let H,W,base,lastMode
 function resize(){
   W=innerWidth;H=innerHeight;camera.aspect=W/H;base=W<H?65:52
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(W,H)
   camera.setViewOffset(W,H,0,-.055*H,W,H)
 }
 resize();addEventListener('resize',resize)
 function theme([name,top,mid,fog,sun]){
   scene.fog.color.set(fog);light.color.set(sun)
   for(let [key,c] of Object.entries({top,mid,fog}))document.body.style.setProperty('--'+key,c)
 }
 function draw(s,t,dt){
   const home=s.mode==='home',mobile=W/H<.86
   camera.fov=base+s.kick*3
   camera.setViewOffset(W,H,0,H*(home?-.055:.155),W,H)
   let dist=home?(mobile?Math.max(8.3,3.35*H/W):6.25):Math.max(10,5.1*H/W)
   let lag=s.mode==='fly'&&lastMode!=='fly'?1:1-Math.exp(-dt*5)
   lastMode=s.mode
   camera.position.x=home?0:T.MathUtils.lerp(camera.position.x,s.x,lag)
   camera.position.y=home?12:T.MathUtils.lerp(camera.position.y,s.y+(s.mode==='fly'?(mobile?4.7:3.48):2.8),lag)
   camera.position.z=dist
   const span=2*dist*Math.tan(camera.fov*PI/360)
   craft.position.set(home?(mobile?.16:.218)*span*W/H:s.x,home?12+span*(mobile?.31:.075)+.09*sin(t):s.y,0)
   craft.rotation.set(.035*sin(t),t*.075+.52,.05*sin(t*.9)-s.vx*.028+s.wobble*sin(t*16)*.23)
   flame.scale.y=s.burn?1+.12*sin(40*t):.2;flame.position.y=-1.37+.2*flame.scale.y;fire.intensity=s.burn?1.1:.04
   shadow.position.x=s.x;shadow.visible=!home
   birds.position.x=6*sin(t*.12);birds.position.y=1.5*sin(t*.3)
   clouds.position.x=sin(t*.08)*10
   meadow.position.z=s.distance%72;far.position.z=meadow.position.z-72
   fleet.forEach((g,i)=>g.position.y+=dt*.32*cos(t*.45+i))
   gates.forEach((g,i)=>{
     let r=s.rings[i]
     g.visible=!!r&&r.z<dist-1&&r.z>-105
     if(g.visible){g.position.set(r.x,r.y,r.z);g.scale.setScalar(r.r);g.rotation.z=t*.15}
   })
   petals.forEach((m,i)=>{
     m.visible=Math.abs(s.wind)>.2
     m.position.set(s.x+((i*3.1+t*1.6)%23)-11,s.y+((i*7.7+t*4)%18-9)*Math.sign(s.wind),-i%13)
     m.rotation.set(i+t,t*2,i+t*3)
   })
   particles.forEach((m,i)=>{
     m.visible=s.spark>0
     let a=i*2.4,r=(1-s.spark)*(3+i%6)
     m.position.set(s.x+r*cos(a),s.y+r*sin(a),-i%4);m.scale.set(.07*s.spark,.22*s.spark,.08*s.spark);m.rotation.z=a
   })
   document.body.style.setProperty('--rise',s.progress*12+'%')
   renderer.render(scene,camera)
 }
 return {draw,theme}
}
