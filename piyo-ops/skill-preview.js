import {support,machines,period} from './machines.js?v=survival1'
import {zombieModel} from './zombies.js?v=hard1'

export const details=[
 '近くの1体を自動で狙い、ビームで1ダメージずつ連射。',
 '手榴弾を投げ、着弾点から半径4以内の敵に2ダメージ。',
 '電撃が近くの敵へ連鎖。最大4体に1ダメージずつ。',
 '周囲の敵に1ダメージ。2.6秒間、移動と攻撃の速度を30%にする。',
 'HPが減ると自動で18回復。最大HPは100。',
 '1.35秒間、敵を中心に引き寄せ、最後に2ダメージ。',
 'ツインレイで近くの2体に同時に2ダメージずつ。',
 '追尾弾を3発発射。1発2ダメージ。敵が1体なら集中攻撃！',
 '最大3体に2ダメージずつ与え、1体につきHPを6回復。',
 '半径6以内に落雷。3ダメージと3秒間の減速効果。',
 '隕石の着弾点から半径5.5以内の敵に5ダメージ。'
]

export function skillPreview(kit,data){
 const {T,cube,egg,node,chick}=kit
 const panel=document.createElement('dialog')
 panel.id='skills'
 panel.setAttribute('aria-label','マシーンの技を見る')
 panel.innerHTML=`<div class="skillTop"><b>マシーン図鑑</b><button aria-label="準備に戻る">×</button></div>
 <div class="skillTabs"></div>
 <div class="skillStage"><canvas></canvas><div class="skillName"></div><span class="skillHit" role="status"></span></div>
 <p class="skillDetail"></p>
 <div class="skillBottom"><span></span><button>↻ もう一度</button></div>`
 document.body.append(panel)
 const el=s=>panel.querySelector(s)
 const buttons=machines.map(([name,,color,path],i)=>{
  const b=document.createElement('button')
  b.style.setProperty('--t',color)
  b.innerHTML=`<svg viewBox="0 0 44 26"><path fill="currentColor" d="${path}"/></svg>${name}`
  b.onclick=()=>replay(i)
  el('.skillTabs').append(b)
  return b
 })
 let slot=0,clock=0,hp=42,sim
 const enemies=[]
 const starts=[[.2,0],[1.9,-2],[2.3,1.65],[3.85,-.35]]
 function init(){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,3.375,-3.375,.1,60)
  const renderer=new T.WebGLRenderer({canvas:el('canvas'),antialias:true,alpha:false})
  renderer.setSize(800,450,false)
  scene.background=new T.Color(0x112438)
  cam.position.set(0,10,17);cam.lookAt(0,1,0)
  const sun=new T.DirectionalLight(0xffe8cf,2.5)
  sun.position.set(5,9,6)
  scene.add(sun,new T.HemisphereLight(0xfffafa,0xc4dcff,1.7))
  const grid=new T.GridHelper(28,28,0x538698,0x2a485d)
  scene.add(grid)
  const hero=chick.clone()
  hero.visible=true;hero.rotation.set(0,1.05,0);hero.scale.setScalar(1);hero.position.set(-4.35,0,0)
  scene.add(hero)
  const model=zombieModel(kit,false)
  function bar(parent,y,color){
   const frame=node(parent,0,y,0)
   frame.quaternion.copy(parent.quaternion).invert().multiply(cam.quaternion)
   cube(frame,0x111826,0,0,0,1.35,.16,.04)
   const fill=cube(frame,new T.MeshBasicMaterial({color}),0,0,.04,1.3,.09,.02)
   return ratio=>{fill.scale.x=1.3*ratio;fill.position.x=(ratio-1)*.65}
  }
  const life=bar(hero,2.88,0x74efaf)
  const ice=new T.MeshBasicMaterial({color:0x6fbfff,transparent:true,opacity:.35,wireframe:true})
  const targets=starts.map(()=>{
   const enemy=model.clone()
   enemy.rotation.y=-1.1
   enemy.frost=egg(enemy,ice,0,-.15,0,1.45,1.82,1.45)
   enemy.bar=bar(enemy,1.12,0xff805e)
   scene.add(enemy)
   return enemy
  })
  const floor=new T.MeshBasicMaterial({color:0x091523})
  const shadows=[hero,...targets].map(()=>egg(scene,floor,0,.01,0,1.4,.035,.84))
  function show(text){el('.skillHit').textContent=text}
  const machine=support({...kit,scene,enemies,barrier:(_a,_b,n)=>n,blocked:()=>false,sound:()=>{},
   damageEnemy(e,dmg){
    e.hp=Math.max(0,e.hp-dmg);e.flash=.22
    show(slot===3?'SLOW  ×'+targets.filter(x=>x.chill>0).length:
      targets.filter(x=>x.hp<x.maxHp).length+'体に命中　−'+dmg+' HP')
   },
   heal(n){hp=Math.min(100,hp+n);show('HP ＋'+n+'　→ '+hp)}
  })
  const center=new T.Vector3(-3.45,1.32,0)
  function paint(dt){
   for(const e of enemies){
    const pace=e.chill>0?.3:1
    e.chill-=dt;e.flash-=dt
    e.position.x-=dt*.42*pace
    e.children[0].rotation.z=e.flash>0?-.2:.08*Math.sin(clock*8)
    e.children[0].position.y=.05*Math.abs(Math.sin(clock*7))
    e.children[1].position.z=.09+.14*Math.sin(clock*8)
    e.children[2].position.z=.09-.14*Math.sin(clock*8)
   }
   machine.tick(dt,center,-Math.PI/2,clock,hp)
   life(hp/100)
   for(const e of enemies){
    e.bar(Math.max(0,e.hp/e.maxHp))
    e.visible=e.hp>0
    e.frost.visible=e.chill>0
    if(e.chill>0)e.children[0].rotation.z=0
   }
   ;[hero,...targets].forEach((actor,i)=>{
    shadows[i].visible=actor.visible
    shadows[i].position.set(actor.position.x,.01,actor.position.z)
   })
   renderer.render(scene,cam)
  }
  return {paint,reset(){
   hp=42;clock=0;show(slot===4?'HP 42 / 100':'')
   enemies.length=0
   targets.forEach((e,i)=>{
    e.visible=slot!==4
    e.position.set(starts[i][0],1.15,starts[i][1])
    e.hp=e.maxHp=slot>=6?6:3;e.flash=e.chill=0
    if(e.visible)enemies.push(e)
   })
   machine.reset({slot,levels:machines.map(()=>1)})
   paint(0)
  }}
 }
 function replay(i){
  slot=i
  const [name,,color]=machines[i]
  panel.style.setProperty('--accent',color)
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  el('.skillName').textContent=(i>=6?'♛ ':'')+name+'　/　Lv.1'
  el('.skillDetail').textContent=details[i]
  el('.skillBottom span').textContent=(data.levels[i]?'所持 Lv.'+data.levels[i]:i>=6?'ハード限定':'未入手')+'　発動間隔 '+period(i,1)+'秒'
  sim.reset()
 }
 el('.skillTop button').onclick=()=>panel.close()
 el('.skillBottom button').onclick=()=>replay(slot)
 return {
  open(){panel.showModal();sim??=init();replay(data.slot)},
  tick(dt){
   if(!panel.open)return false
   clock+=dt
   if(clock>=3.95)sim.reset()
   else sim.paint(dt)
   return true
  }
 }
}
