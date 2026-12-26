import {world} from './world.js'
import {themes,initial,start,tick} from './flight.js'
const $=id=>document.getElementById(id)
const T=await import('./three.module.min.js')
const scene=world(T),s=initial()
scene.theme(themes[0])
let audio,master,noise,muted=false
function unlock(){
 if(audio){audio.resume();return}
 if(!window.AudioContext)return
 audio=new AudioContext()
 master=audio.createGain();master.connect(audio.destination)
 const buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
 let a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 const breeze=audio.createBufferSource(),filter=audio.createBiquadFilter()
 breeze.buffer=buf;breeze.loop=true;filter.frequency.value=420
 noise=audio.createGain();noise.gain.value=.045
 breeze.connect(filter).connect(noise).connect(master);breeze.start()
}
function chime(notes){
 if(!audio)return
 notes.forEach((f,i)=>{
   let tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.105
   tone.frequency.value=f;gain.gain.setValueAtTime(.001,t)
   gain.gain.exponentialRampToValueAtTime(.1,t+.018);gain.gain.exponentialRampToValueAtTime(.001,t+.93)
   tone.connect(gain).connect(master);tone.start(t);tone.stop(t+1)
 })
}
$('sound').onclick=()=>{
 unlock();muted=!muted
 $('sound').blur()
 if(master)master.gain.value=muted?0:1
 $('sound').ariaLabel=muted?'Unmute':'Mute'
 $('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 9q3 3 0 6m3-9q6 6 0 12')
}
if(!document.fullscreenEnabled)$('expand').style.display='none'
$('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
let timer
function notice(msg,ms=1200){
 clearTimeout(timer);$('notice').textContent=msg;$('notice').style.opacity=1
 timer=setTimeout(()=>$('notice').style.opacity=0,ms)
}
const keys=new Set(),pointers=new Map()
function reset(){keys.clear();pointers.clear()}
function launch(){
 unlock();reset();start(s)
 const theme=themes[(s.level-1)%6]
 scene.theme(theme);document.body.className='fly'
 $('name').textContent='Level '+s.level+' · '+theme[0]
 notice($('name').textContent,2000);chime([392,523,659])
}
function settle(){
 reset();document.body.className='clear';chime([392,494,587,784])
 let stars=s.perfect>=7?3:s.perfect+s.through>=5?2:1
 $('stars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars)
 $('numbers').innerHTML=Object.entries({'Level score · 本关得分':s.score,'Perfect · 完美':s.perfect,'Through · 穿过':s.through,'Missed · 错过':s.missed,'Best combo · 最佳连击':s.best,'Total score · 总分':s.total}).map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
}
const ready=()=>s.mode==='home'||s.mode==='clear'
onkeydown=e=>{
 if(!$('wechat').hidden){if(e.key==='Escape')$('wechat').hidden=true;return}
 if(e.code==='Tab'||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.repeat){e.preventDefault();return}
 if(e.code==='Enter'&&document.activeElement.matches('header *,#share'))return
 e.preventDefault()
 if(ready())launch()
 else if(s.mode==='fly')keys.add(e.code)
}
onkeyup=e=>keys.delete(e.code)
onblur=reset
if(navigator.maxTouchPoints){
 $('keys').textContent='a swipe';$('zh').textContent='按住上升 · 松开下降 · 滑动转向'
}
const excluded=e=>e.target.closest('header,#share,#wechat')
onpointerdown=e=>{
 if(excluded(e)||e.button!==0)return
 if(ready()){launch();return}
 if(s.mode==='fly')pointers.set(e.pointerId,{start:e.clientX,dir:0})
}
onpointermove=e=>{
 const p=pointers.get(e.pointerId)
 if(p){
   p.dir=Math.max(-1,Math.min(1,(e.clientX-p.start)/55))
   if(Math.abs(p.dir)<.12)p.dir=0
 }
}
onpointerup=onpointercancel=e=>pointers.delete(e.pointerId)
for(let id of ['play','next'])$(id).onclick=()=>{if(ready())launch()}
$('share').onclick=()=>{
 const c=document.createElement('canvas');c.width=1080;c.height=1350
 const g=c.getContext('2d'),bg=g.createLinearGradient(0,0,0,1350)
 bg.addColorStop(0,'#939bd8');bg.addColorStop(.42,'#ffb998');bg.addColorStop(.65,'#fff0c8');bg.addColorStop(1,'#ffe4cd')
 g.fillStyle=bg;g.fillRect(0,0,1080,1350)
 g.fillStyle='#fff9ce';g.beginPath();g.arc(540,370,198,0,Math.PI*2);g.fill()
 for(let i=0;i<7;i++){
   g.fillStyle=['#cf4d33','#ffbb49','#fff1ca','#218b91'][i%4]
   g.beginPath();g.ellipse(540,345,165-i*24,190,0,0,Math.PI*2);g.fill()
 }
 g.fillStyle='#704134';g.fillRect(510,570,60,45)
 for(let d of [-1,1]){g.beginPath();g.moveTo(540+75*d,488);g.lineTo(540+28*d,580);g.lineWidth=5;g.stroke()}
 g.fillStyle='#402537';g.textAlign='center'
 function line(str,y,font){g.font=font;g.fillText(str,540,y)}
 line('Dawn Balloon 3D',745,'bold 104px Georgia, serif')
 line('清 晨 热 气 球',815,'42px sans-serif')
 line('Level '+s.level+'   ·   '+themes[Math.max(0,s.level-1)%6][0],930,'bold 45px sans-serif')
 line(s.total+' points · 总分',1045,'bold 68px serif')
 line(s.perfects+' perfects · 累计完美',1130,'42px sans-serif')
 line(document.querySelector('link[rel=canonical]').href,1270,'33px sans-serif')

 const QR=['111111100110110011011001001111111', '100000100011011111000110001000001', '101110101110010101110100001011101', '101110101001001110000010101011101', '101110101011110101100101001011101', '100000101001100110101000101000001', '111111101010101010101010101111111', '000000001100101100011110000000000', '101111100100111101010011101111100', '010011000011000010011011001101101', '011000110001000100100010110010110', '000110000101101100011110011011111', '001000101110100000110011110011000', '011101001101011110010101001001011', '011000110000110000000110011001010', '100000010101111010101100111101100', '000111101110101001000010110110001', '000110010110011011110001001101101', '100100100100000111001010111110110', '000011011011110001110110001111101', '111110110000010110000011100111011', '111111001111101100111001001001001', '100100101100101110001100100101110', '100001001010111100010111111000100', '101110110111001101001010111110010', '000000001101110010111000100010101', '111111100010111100100011101010100', '100000101111111010011101100011101', '101110101110101000111000111111011', '101110101011011111010001010011011', '101110101011000001001011001101000', '100000100111011010001110011011100', '111111101001111001010011110100010']
 const qn=QR.length,qs=150,qc=qs/(qn+8)
 g.fillStyle='#ffffff';g.beginPath();g.roundRect(880,1160,qs,qs,12);g.fill()
 g.fillStyle='#2b3a6e'
 QR.forEach((row,i)=>{for(let j=0;j<qn;j++)if(row[j]==='1')g.fillRect(880+(j+4)*qc,1160+(i+4)*qc,qc+.6,qc+.6)})
 let url=c.toDataURL('image/png')
 if(/MicroMessenger/i.test(navigator.userAgent)){
   $('wechat').querySelector('img').src=url;$('wechat').hidden=false
 }else{
   const a=document.createElement('a');a.href=url;a.download='Dawn-Balloon-'+s.level+'.png';a.click()
 }
}
$('wechat').querySelector('button').onclick=()=>$('wechat').hidden=true
let last=performance.now(),time=0,prevBurn=false
function frame(now){
 const dt=Math.max(0,Math.min(.25,(now-last)/1000));last=now;time+=dt
 const steer=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))||[...pointers.values()].at(-1)?.dir||0
 const mode=s.mode
 for(let remain=dt;remain>0;remain-=1/120){
   const event=tick(s,Math.min(remain,1/120),keys.has('Space')||!!pointers.size,steer)
   if(event){
     const [message,points]=event
     notice(message+(points?'  +'+points:''))
     chime(points>80?[523,659,784,1047]:points?[523,659]:[294])
   }
 }
 if(mode==='land'&&s.mode==='clear')settle()
 if(prevBurn!==s.burn&&audio){prevBurn=s.burn;noise.gain.setTargetAtTime(s.burn?.59:.045,audio.currentTime,.09)}
 if(s.mode==='fly'){
   $('stats').textContent='Lv '+s.level+'　◯ '+s.n+'/10　Score '+s.total+'　Combo ×'+s.combo
   $('wind').querySelector('em').style.width=Math.abs(s.wind)*15+'%'
   $('wind').querySelector('b').textContent=Math.abs(s.wind)<.2?'–':s.wind>0?'↑':'↓'
   const r=s.rings[s.n],x=r.x-s.x,y=r.y-s.y
   const aim=Math.hypot(x,y)<r.r*.32?'◎':(['→','↗','↑','↖','←','↙','↓','↘'][(8+Math.round(Math.atan2(y,x)*4/Math.PI))%8])
   $('guide').textContent=aim+'　'+Math.ceil(-r.z)+' m'
 }
 scene.draw(s,time,dt);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
