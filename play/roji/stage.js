const g=document.querySelector('canvas').getContext('2d')
const s={speed:405,time:0,phase:0,distance:0,dir:2,run:true}
const modes=[...document.querySelectorAll('section button')],arrows=[]
let auto=true,elapsed=0,mode=2,last,front,rear,kit,bg
const pressed=(b,on)=>b.setAttribute('aria-pressed',on)
const enabled=b=>b.getAttribute('aria-pressed')==='true'
const [slowBtn,boneBtn,pauseBtn]=document.querySelectorAll('aside>button')
function show(){
 arrows.forEach((b,i)=>pressed(b,i===8?auto:i===s.dir))
 modes.forEach((b,i)=>pressed(b,i===mode))
 document.querySelector('output').textContent=Roji.directions[s.dir]+'　／　'+modes[mode].textContent
}
for(const i of [3,4,5,2,8,6,1,0,7]){
 const b=arrows[i]=document.createElement('button')
 b.textContent='↓↙←↖↑↗→↘⟳'[i]
 b.setAttribute('aria-label',Roji.directions[i]||'自動切替')
 b.onclick=()=>{auto=i===8;if(!auto)s.dir=i;elapsed=0;show()}
 document.querySelector('nav').append(b)
}
modes.forEach((b,i)=>b.onclick=()=>{mode=i;s.run=i===2;s.speed=[0,145,405][i];show()})
for(const b of [slowBtn,boneBtn,pauseBtn])b.onclick=()=>{pressed(b,!enabled(b));pauseBtn.textContent=enabled(pauseBtn)?'再生':'停止'}
function frame(dt){
 if(auto&&(elapsed+=dt)>1.5){elapsed=0;s.dir=(s.dir+1)%8;show()}
 Roji.advance(s,dt,mode>0)
 g.drawImage(bg,-1270,-233)
 g.fillStyle='#0f0e1f55';g.fillRect(0,0,960,600)
 const debug=enabled(boneBtn)
 if(s.dir===0)front(g,s,480,522,.245,false,debug)
 else if(s.dir===4)rear(g,s,480,522,.52,debug)
 else Roji.draw(g,kit,s,480,522,1.15,debug)
}
function tick(now){
 frame(enabled(pauseBtn)?0:Math.min(.05,(now-last)/1000)*(enabled(slowBtn)?.32:1))
 last=now;requestAnimationFrame(tick)
}
async function load(src){const img=new Image();img.src=src;await img.decode();return img}
const path='../../live-your-life/tests/roji/'
Promise.all([load(path+'kit.png'),load(path+'front-v7.png'),load('../saiha/gallery-lit.webp')]).then(images=>{
 kit=images[0];front=RojiV7.rig(images[1]);rear=RojiRear.rig(kit);bg=images[2]
 show();last=performance.now();tick(last)
}).catch(e=>{document.querySelector('output').textContent='読み込み失敗';console.error(e)})
