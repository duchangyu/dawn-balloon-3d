export const themes=[
 ['First Light · 初光','#779adb','#ffb8a0','#ffddaa','#ffdfae'],
 ['Pink Clouds · 粉云','#958ccc','#ff9fb6','#ffd8ce','#ffcecb'],
 ['Golden Meadow · 金色草地','#68adc8','#ffc074','#ffe4a2','#ffda86'],
 ['Blue Morning · 蓝色清晨','#4c95db','#98d5ee','#ffe5cd','#e5faff'],
 ['Petal Breeze · 花瓣晨风','#948ecf','#ffa1b2','#ffe3cc','#ffddd9'],
 ['Sunrise Glow · 日出辉光','#746cba','#ff8a7a','#ffc585','#ffb971']
]
export const initial=()=>({mode:'home',level:0,total:0,perfects:0,x:0,y:12,vx:0,vy:0,wind:0,burn:false,distance:0,progress:0,kick:0,spark:0,wobble:0,rings:[]})
export function start(s){
 const d=Math.min(5,s.level),level=s.level+1
 const gap=26-d*.85
 const rings=Array.from({length:10},(_,i)=>({
   x:i?Math.sin(i*1.53+level*.38)*(2.2+d*.47):0,
   y:12+(i?Math.sin(i*1.91+level)* (2.1+d*.35):-1),
   z:-gap*(i+1),r:3.85-d*.29
 }))
 Object.assign(s,initial(),{level,total:s.total,perfects:s.perfects,mode:'fly',rings,d,gap,speed:8.6+d*.86,n:0,combo:0,best:0,score:0,perfect:0,through:0,missed:0})
}
export function pass(s,r){
 const offset=Math.hypot(s.x-r.x,s.y-r.y)
 let points=0,result
 if(offset<=r.r*.32){
   s.perfect++;s.perfects++;s.combo++;s.best=Math.max(s.best,s.combo)
   points=150+25*(s.combo-1);s.spark=1;s.kick=Math.min(1,.35*s.combo)
   result='Perfect · 完美'
 }else{
   s.combo=0
   if(offset<=r.r-1.08){points=80;s.through++;result='Through · 穿过'}
   else{
     s.missed++
     if(offset<=r.r+1.08){s.wobble=1;result='So close · 差一点'}
     else result='Keep floating · 继续飞翔'
   }
 }
 s.total+=points;s.score+=points;s.n++
 if(s.n===10){s.mode='land';s.elapsed=0;s.from=s.y;s.burn=false;s.wind=0}
 return [result,points]
}
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function tick(s,dt,burn,steer){
 if(s.mode==='home'||s.mode==='clear')return
 for(let k of ['spark','kick','wobble'])s[k]=Math.max(0,s[k]-dt*1.25)
 if(s.mode==='land'){
   s.elapsed+=dt
   let f=Math.min(1,s.elapsed/3.5)
   s.y=s.from+(1.86-s.from)*f*f*(3-2*f)
   s.vx*=Math.exp(-dt*3)
   s.distance+=dt*s.speed*(1-f)
   for(let r of s.rings)r.z+=dt*s.speed*(1-f)
   if(f===1)s.mode='clear'
   return
 }
 const move=dt*s.speed,r=s.rings[s.n]
 s.burn=burn;s.distance+=move;s.progress=Math.min(1,s.distance/(10*s.gap))
 const phase=1+r.z/s.gap
 s.wind=s.n>=Math.max(0,3-s.d)?(s.n%2?1:-1)*(2.2+s.d*.85)*Math.sin(Math.PI*phase):0
 s.vy+=dt*((burn?10:-6.7)+s.wind-1.72*s.vy)
 s.vx+=dt*(steer*21-3.1*s.vx)
 s.x=clamp(s.x+s.vx*dt,-7,7);s.y=clamp(s.y+s.vy*dt,5,20)
 if(s.y===5||s.y===20)s.vy=0
 for(let ring of s.rings)ring.z+=move
 if(r.z>=0)return pass(s,r)
}
