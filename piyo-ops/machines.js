import {config,record,findGear,prizes,bestKey} from './survival.js?v=titan1'
import {worlds} from './worlds.js'
export const machines=[
 ['ビーム','連射で近くの敵をねらう','#54deff','M4 13h9l3-6h10v4h15v4H26v4H16l-3-3H4z'],
 ['手榴弾','敵の集団へ投げて範囲攻撃','#ffae58','M17 8h10l5 7-2 8H14l-2-8z M19 2h10v4H19z M30 3l8 9-3 2-5-7z'],
 ['電撃','近い敵へ次々と電撃が伝わる','#ffdf49','M23 1h10L23 11h9L13 25l6-11h-7z'],
 ['冷凍','周囲の敵の移動と攻撃を遅くする','#96baff','M20 1h4v8l7-4 2 4-7 4 7 4-2 4-7-4v8h-4v-8l-7 4-2-4 7-4-7-4 2-4 7 4z'],
 ['回復','傷つくと自動でHPを回復','#74efaf','M18 2h8v7h7v8h-7v7h-8v-7h-7V9h7z'],
 ['ブラックホール','敵を引き寄せてまとめて攻撃','#e399ff','M22 3a10 10 0 1 1-1 0 M6 22L38 4l1 2L7 24z'],
 ['ツインレイ','2体同時に高出力ビーム','#4ff3dc','M2 4h14v3h25v3H16v2H2zM2 15h14v2h25v3H16v3H2z'],
 ['追尾ミサイル','3発が敵を追尾。単体にも集中攻撃','#ff9064','M6 20l8-10 5-1-1 5-10 8zM15 20 29 3l5-1-1 6-16 14zM26 20l8-10 5-1-1 5-10 8z'],
 ['吸血バット','最大3体からHPを吸収','#ff668f','M1 3l16 6 2-6 3 5 3-5 2 6 16-6-7 15-7-2-7 9-7-9-7 2z'],
 ['氷雷ストーム','広範囲に落雷を放って凍らせる','#9ccaff','M7 14a5 5 0 0 1 5-8 10 8 0 0 1 19 1Q42 6 36 14H7M21 15h9L16 26l3-7h-5z'],
 ['メテオ','巨大隕石でまとめて大ダメージ','#ffd452','M4 22L24 4l-4 7L40 1 21 23z']

]
export const maxLevel=26
export const upgradeCost=lv=>10+2*(lv-1)+4*Math.max(0,lv-13)
export function inventory(raw={}){
 // Preserve the stored level number for both original and expanded saves.
 const levels=machines.map((_,i)=>Math.min(maxLevel,Math.max(i?0:1,raw?.levels?.[i]|0)))
 return {...config(raw),gearRebalance:raw?.gearRebalance===true,levelVersion:2,levels,hard:raw?.hard===true,gears:Number.isSafeInteger(raw?.gears)&&raw.gears>=0?raw.gears:10,
  slot:levels[raw?.slot]?Number(raw.slot):0,map:worlds[raw?.map]?Number(raw.map):1}
}
// Apply once per saved inventory, not once per upgraded machine.
export function rebalance(data){
 if(data.gearRebalance)return 0
 data.gearRebalance=true
 if(!data.levels.some(lv=>lv>1))return 0
 const credit=Array.from({length:maxLevel-1},(_,i)=>upgradeCost(i+1)).reduce((a,b)=>a+b,0)
 data.levels=data.levels.map(lv=>lv?1:0)
 data.gears+=credit
 return credit
}
export function drawMachine(data){
 const pool=data.levels.slice(0,6).flatMap((lv,i)=>lv?[]:[i])
 if(data.gears<10||!pool.length)return false
 data.gears-=10
 data.slot=pool[Math.floor(Math.random()*pool.length)]
 data.levels[data.slot]=1
 return true
}
const duckChance = 0.03
export function duckDrop(data,random=Math.random,hard=data.hard){
 const id=data.levels.findIndex((lv,i)=>i>=6&&!lv)
 if((id>=0||hard)&&random()>=duckChance)return null
 if(id>=0)data.levels[id]=1
 else data.gears+=5
 return id
}
export function upgrade(data){
 const lv=data.levels[data.slot]
 if(lv>=maxLevel||data.gears<upgradeCost(lv))return false
 data.gears-=upgradeCost(lv);data.levels[data.slot]++
 return true
}
const silhouettes=[
 'M3 3h11v5H3zM24 7h12v5H24zM9 15h11v5H9zM27 24h10v5H27zM2 26h12v5H2zM15 35h11v4H15z',
 'M11 1h2v38h-2zM27 1h2v38h-2zM7 3h10v4H7zM23 3h10v4H23zM7 13h10v4H7zM23 13h10v4H23zM7 23h10v4H7zM23 23h10v4H23zM7 33h10v4H7zM23 33h10v4H23z',
 'M1 3h22v5H1zM17 12h22v5H17zM1 22h22v5H1zM17 32h22v5H17z',
 'M5 4h10v12H5zM25 4h10v12H25zM5 24h10v12H5zM25 24h10v12H25zM16 18h8v4h-8z',
 'M3 3h13v13H3zM24 3h13v13H24zM3 24h13v13H3zM24 24h13v13H24zM19 1h2v38h-2zM1 19h38v2H1z'
]
export function garage($,launch,reveal){
 const key='piyo-machines-v1',dialog=$('garage')
 let raw,local=true
 try{raw=JSON.parse(localStorage.getItem(key))}catch{local=false}
 let data=inventory(raw)
 const credit=rebalance(data)
 if(local&&raw&&!raw.gearRebalance){
  try{localStorage.setItem(key,JSON.stringify(data))}
  catch{local=false;data=inventory(raw)}
 }
 if(credit&&local){
  const notice=$('gearNews')
  $('gearAmount').textContent='⚙ ＋'+credit.toLocaleString('ja-JP')
  $('gearBalance').textContent='現在の歯車　'+data.gears.toLocaleString('ja-JP')+' 個'
  if($('dropNews').open)$('dropNews').addEventListener('close',()=>notice.showModal(),{once:true})
  else notice.showModal()
 }
 let elite=data.slot>=6,party=null
 function sync(room,me,send,exit){
  if(!room){
   if(party){dialog.close();$('skills').close();party=null;dialog.classList.remove('duo')}
   return
  }
  const index=room.ids.indexOf(me),{rev,ready}=room.prep
  if(party?.rev===rev&&party.ready.every((v,i)=>v===ready[i]))return
  const changed=party&&party.rev!==rev
  party={index,rev,ready,send,exit,settings:room.coop}
  dialog.classList.add('duo')
  paint(changed?'条件が変わりました。もう一度準備完了を押してください。':'')
  if(!dialog.open){dialog.showModal();dialog.scrollTop=0}
 }
 dialog.oncancel=e=>{if(party){e.preventDefault();party.exit()}}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{local=false}
 }
 function paint(note=''){
  const rule=party?.settings??data
  const {map,limit,hard}=rule,{levels,slot,gears}=data
  const lv=levels[slot],all=levels.slice(0,6).every(Boolean)
  $('normalZ').setAttribute('aria-pressed',!hard)
  $('hardZ').setAttribute('aria-pressed',hard)
  $('baseZ').setAttribute('aria-pressed',!elite)
  $('eliteZ').setAttribute('aria-pressed',elite)
  $('eliteZ').textContent='限定　'+levels.slice(6).filter(Boolean).length+'/5'
  $('lastRun').classList.toggle('hard',hard)
  $('deploy').textContent=(hard?'ハード':'ノーマル')+' 出撃　❯'
  $('deploy').removeAttribute('aria-pressed')
  $('cancelZ').textContent=party?'退出':'メニュー'
  if(party){
   const {index,ready}=party
   $('lastRun').textContent='協力　'+(index?'部屋主が条件を設定':'あなたが部屋主')+'　／　相手は'+(ready[1-index]?'準備完了':'準備中')
   $('deploy').textContent=ready[index]?'準備を取り消す':'準備完了'
   $('deploy').setAttribute('aria-pressed',ready[index])
   const status=document.createElement('small')
   status.textContent=ready.filter(Boolean).length+' / 2'
   $('deploy').append(status)
  }
  $('gears').textContent='⚙ '+gears
  $('maps').innerHTML=worlds.map(([name,,color],i)=>`<button data-map="${i}" aria-pressed="${i===map}" style="--t:${color}"><svg aria-hidden="true" viewBox="0 0 40 40"><path d="${silhouettes[i]}"/></svg>${name}</button>`).join('')
  for(const b of $('durations').children)b.setAttribute('aria-pressed',+b.dataset.limit===limit)
  const best=data.records[bestKey(rule)]
  $('terrain').textContent=worlds[map][1]+'　/　'+(limit===5?'全5波・最終戦は？？？':limit===3?'短期戦':'5波ごとにキングダック')+'　/　最高 '+(best?'W'+best.wave+'・'+best.kills+' KO':'未挑戦')
  $('gearSlots').replaceChildren(...prizes.map(([enemy,name,,color],id)=>{
   const b=document.createElement('button')
   b.style.setProperty('--t',color)
   b.dataset.gear=id
   b.setAttribute('aria-pressed',data.equipped===id)
   b.textContent=(data.equipment[id]?(data.equipped===id?'✓ ':''):'◇ ')+name
   return b
  }))
  const g=data.equipped
  $('gearHint').textContent=g<0?'特殊装備は1つ。敵ごとに5％で入手。タップで詳細。':prizes[g][1]+'　'+prizes[g][2]+'　再タップで外す'
  $('rack').innerHTML=machines.map(([name,,color,path],i)=>(i>=6)!==elite?'':`<button style="--t:${color}" data-slot="${i}" aria-pressed="${slot===i}" ${levels[i]?'':'disabled'}><svg viewBox="0 0 44 26"><path fill="currentColor" d="${path}"/></svg><span>${name}</span><small>${levels[i]?(slot===i?'装備中 ':'')+'Lv.'+levels[i]:'未入手'}</small></button>`).join('')
  $('power').textContent='装備：'+machines[slot][0]+'　'+machines[slot][1]+'　Lv.'+lv+'/'+maxLevel+'　/　発動間隔 '+period(slot,lv)+'秒'+(lv<maxLevel?' → '+period(slot,lv+1)+'秒':'')
  $('spin').disabled=all||gears<10
  $('spin').textContent=all?'通常機コンプ':'通常ガチャ ⚙10'
  $('boost').disabled=lv>=maxLevel||gears<upgradeCost(lv)
  $('boost').textContent=lv>=maxLevel?'強化 MAX':'強化　⚙ '+upgradeCost(lv)
  const locked=!!party?.ready[party.index]
  for(const b of dialog.querySelectorAll('[data-map],[data-limit],#normalZ,#hardZ'))b.disabled=!!party?.index||locked
  for(const b of dialog.querySelectorAll('#spin,#boost,[data-slot],[data-gear]'))if(locked)b.disabled=true
  $('inspect').disabled=locked
  $('noticeZ').textContent=local?note||((elite||data.hard)?`デカアヒル1体につき限定機 ${duckChance*100}％。全機入手後は${data.hard?'同じ確率で':''}⚙＋5。`:'1体倒すと⚙1、各ウェーブ突破でさらに⚙3。ガチャは重複なし！'):'保存できません。この間だけ有効です'
 }
 dialog.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(party){
   const {index,rev,ready,settings,send,exit}=party
   if(b.id==='cancelZ'){exit();return}
   if(b.id==='deploy'){send({type:'ready',ready:!ready[index],rev});return}
   if(b.matches('[data-map],[data-limit],#normalZ,#hardZ')){
    const next={...settings}
    if(b.dataset.map!=null)next.map=+b.dataset.map
    else if(b.dataset.limit!=null)next.limit=+b.dataset.limit
    else next.hard=b.id==='hardZ'
    if(b.getAttribute('aria-pressed')!=='true')send({type:'coop',version:2,rev,...next})
    return
   }
  }
  let note=''
  if(b.id==='hardZ'||b.id==='normalZ')data.hard=b.id==='hardZ'
  else if(b.id==='eliteZ'||b.id==='baseZ')elite=b.id==='eliteZ'
  else if(b.dataset.limit!=null)data.limit=+b.dataset.limit
  else if(b.dataset.gear!=null){
   const id=+b.dataset.gear,[enemy,name,power]=prizes[id]
   if(!data.equipment[id]){
    $('gearHint').textContent=enemy+'から5％で入手　'+name+'　'+power
    return
   }
   data.equipped=data.equipped===id?-1:id
  }
  else if(b.dataset.map!=null)data.map=+b.dataset.map
  else if(b.dataset.slot!=null)data.slot=+b.dataset.slot
  else if(b.id==='spin'&&drawMachine(data)){elite=false;note='NEW！ '+machines[data.slot][0]+'を獲得・装備したよ！'}
  else if(b.id==='boost'&&upgrade(data))note=machines[data.slot][0]+'を強化！ 発動が速くなったよ'
  else if(b.id==='deploy'){dialog.close();launch();return}
  else if(b.id==='cancelZ'){dialog.close();return}
  save();paint(note)
  if(note && reveal&&!party){
   dialog.close()
   reveal(data.slot,b.id==='boost')
   return
  }
  if(note)$('rack').querySelector('[aria-pressed=true]')?.animate([{transform:'scale(.86)',filter:'brightness(3)'},{transform:'scale(1)'}],{duration:450})
 }
 return {data,sync,gear(id){
  if(!findGear(data,id))return false
  save();return true
 },wearGear(id){if(data.equipment[id]){data.equipped=id;save()}},
 best(wave,kills){const changed=record(data,wave,kills);if(changed)save();return changed},
 equip(id){
  if(!data.levels[id])return
  data.slot=id;elite=id>=6;save()
 },drop(hard=data.hard){
  const id=duckDrop(data,Math.random,hard)
  if(id===null)return null
  save()
  elite=true
  return id
 },add(n){data.gears+=n;save()},open(result=''){
  $('lastRun').textContent=result||'マシーンを1機選んで出撃'
  paint();dialog.showModal();dialog.scrollTop=0
 }}
}
export function period(slot,lv){return +([1.25,4,3.4,5,6,5,1.45,3.2,3.6,4.4,4.8][slot]*(1-.02*(lv-1))).toFixed(2)}

export function support({T,scene,node,cube,egg,tube,barrier,blocked,damageEnemy,enemies,sound,heal,pull}){
 const V=T.Vector3,root=node(scene),bot=node(root),effects=[]
 const colors=machines.map(m=>new T.MeshBasicMaterial({color:m[2]}))
 const ring=new T.TorusGeometry(1,.045,6,32)
 const models=colors.map((m,i)=>{
  const o=node(bot),dark=0x253144
  egg(o,dark,0,0,0,.51,.44,.53)
  const trim=i>=6?0xffb54c:0x91aac4
  egg(o,trim,0,0,.203,.383,.222,.116)
  egg(o,0x0c1524,0,0,.222,.363,.197,.108)
  egg(o,m,0,0,.259,.255,.084,.046)
  for(const side of [-1,1]){
   cube(o,trim,.29*side,.045,0,.202,.048,.346)
   tube(o,.29*side,-.063,0,.089,.07,dark)
   cube(o,dark,.29*side,0,.17,.125,.105,.03)
   cube(o,m,.29*side,.012,.188,.074,.022,.012)
  }
  for(const s of [-1,1]){
   cube(o,0xe7e5d5,s*.29,.02,0,.19,.19,.33)
   tube(o,s*.29,-.095,0,.07,.09,m)
   if(i===0)tube(o,s*.2,0,.23,.05,.38,m,'z')
   if(i===2)cube(o,m,s*.25,.19,.06,.06,.37,.09).rotation.z=-s*.55
  }
  if(i===1){tube(o,0,.16,.12,.145,.36,dark,'z').rotation.x=-.65;egg(o,m,0,.27,.28,.21,.2,.19)}
  if(i===3)for(let j=0;j<6;j++){
   const f=node(o);f.rotation.z=j*Math.PI/3
   cube(f,m,0,.32,0,.066,.29,.065)
  }
  if(i===4)for(const angle of [0,Math.PI/2])cube(o,m,0,.33,0,.08,.27,.085).rotation.z=angle
  if(i===5){const r=node(o,0,0,0,new T.Mesh(ring,m));r.scale.setScalar(.46);r.rotation.x=.5}
  if(i>=6){
   for(const s of [-1,1]){
    if(i===6){
     tube(o,s*.28,.17,.16,.099,.72,dark,'z')
     for(const z of [-.13,.18,.46])tube(o,s*.28,.17,z,.106,.048,trim,'z')
     tube(o,s*.28,.17,.52,.071,.012,m,'z')
     tube(o,s*.28,.17,.53,.041,.012,0xffffff,'z')
     cube(o,m,s*.28,.262,.09,.054,.018,.35)
    }
    if(i===7)for(let n=0;n<2;n++)tube(o,s*.28,.15+n*.13,.03,.075,.39,m,'z')
    if(i===8)cube(o,m,s*.39,.19,0,.53,.18,.11).rotation.z=s*.62
    if(i===9)cube(o,m,s*.17,.25,0,.11,.58,.11).rotation.z=-s*.47
    if(i===10){const orbit=node(o,0,0,0,new T.Mesh(ring,m));orbit.scale.setScalar(.44);orbit.rotation.x=.86;orbit.rotation.y=s*.8}
   }
  }
  return o
 })
 let slot,lv,timer
 function reset(data){
  slot=data.slot;lv=data.levels[slot];timer=.85
  models.forEach((o,i)=>o.visible=i===slot)
  for(const f of effects)root.remove(f.obj)
  effects.length=0
 }
 function visible(a,b){
  const d=b.clone().sub(a),l=d.length()
  return barrier(a,d.normalize(),l)>=l
 }
 function effect(obj,duration,tick){
  effects.push({obj,duration,tick,age:0})
 }
 function line(a,b){
  if(slot!==2&&slot!==9){segment(a,b);return}
  let last=a
  for(let i=1;i<=7;i++){
   const point=a.clone().lerp(b,i/7)
   if(i!==7)point.y+=i%2?.16:-.16
   segment(last,point);last=point
  }
 }
 function segment(a,b){
  const o=cube(root,colors[slot],0,0,0,.054,.054,a.distanceTo(b))
  o.position.lerpVectors(a,b,.5);o.lookAt(b)
  effect(o,.28,t=>{o.scale.x=o.scale.y=.06*(1-t)})
 }
 function pulse(p,r){
  const o=node(root,p.x,p.y,p.z,new T.Mesh(ring,colors[slot]))
  o.rotation.x=Math.PI/2;o.scale.setScalar(.01)
  effect(o,.45,t=>o.scale.setScalar(.05+t*r))
 }
 function near(p,r){
  return enemies.filter(e=>e.position.distanceTo(p)<=r&&visible(p,e.position)).sort((a,b)=>a.position.distanceToSquared(p)-b.position.distanceToSquared(p))
 }
 function tick(dt,center,yaw,time,hp){
  const p=bot.position
  p.set(-.87,.55+.085*Math.sin(time*4),.12).applyAxisAngle(new V(0,1,0),yaw).add(center)
  if(!visible(center,p)||blocked(p,.2))p.copy(center).y+=.4
  bot.rotation.y=yaw+Math.PI
  for(const f of [...effects]){
   const t=Math.min(1,(f.age+=dt)/f.duration)
   f.tick(t)
   if(t===1){f.obj.removeFromParent();effects.splice(effects.indexOf(f),1)}
  }
  if((timer-=dt)>0||hp<=0)return
  const target=near(p,slot===3?9:18)[0]
  if(slot===4){
   if(hp>=100)return
   heal(18);pulse(center,1.8);line(p,center)
   for(const x of [-1,.4,1]){
    const plus=node(root,center.x+x,center.y,center.z)
    cube(plus,colors[4],0,0,0,.42,.12,.12)
    cube(plus,colors[4],0,0,0,.12,.42,.12)
    effect(plus,.85,t=>{plus.position.y=center.y+t*1.8;plus.scale.setScalar(Math.sin(t*Math.PI))})
   }
  }else{
   if(!target)return
   const q=target.position.clone()
   bot.lookAt(q)
   if(slot===6){
    for(const e of near(p,18).slice(0,2)){
     for(const side of [-1,1])line(p.clone().add(new V(side*.21,.1,0)),e.position)
     damageEnemy(e,2)
    }
   }else if(slot===7){
    const targets=near(p,18).slice(0,3)
    for(let i=0;i<3;i++){
     const victim=targets[i%targets.length],start=p.clone()
     const rocket=egg(root,colors[slot],start.x,start.y,start.z,.21,.21,.45)
     effect(rocket,.55+i*.11,t=>{
      rocket.position.lerpVectors(start,victim.position,t)
      rocket.position.y+=Math.sin(t*Math.PI)*(1+i*.6)
      rocket.lookAt(victim.position)
      if(t===1&&enemies.includes(victim)&&visible(start,victim.position)){
       pulse(victim.position,1.1);damageEnemy(victim,2)
      }
     })
    }
   }else if(slot===8){
    const victims=near(p,18).slice(0,3)
    for(const e of victims){
     const origin=e.position.clone()
     line(origin,p);damageEnemy(e,2)
     const orb=egg(root,colors[slot],origin.x,origin.y,origin.z,.3,.3,.3)
     effect(orb,.52,t=>orb.position.lerpVectors(origin,center,t))
    }
    heal(victims.length*6)
   }else if(slot===9){
    pulse(q,6)
    for(const e of near(q,6)){
     line(e.position.clone().add(new V(0,6,0)),e.position)
     e.chill=3;damageEnemy(e,3)
    }
   }else if(slot===10){
    const meteor=egg(root,colors[slot],q.x,q.y+8,q.z,1.25,1.25,1.25)
    effect(meteor,.76,t=>{
     meteor.position.y=q.y+8*(1-t*t)
     if(t===1){
      pulse(q,5.5);pulse(q,3);sound(.34,200,.22)
      for(const e of near(q,5.5))damageEnemy(e,5)
     }
    })
   }else if(slot===0){
    line(p,q);damageEnemy(target,1)
   }else if(slot===1){
    const start=p.clone(),shell=egg(root,colors[1],p.x,p.y,p.z,.28,.28,.28)
    effect(shell,.74,t=>{
     shell.position.lerpVectors(start,q,t);shell.position.y+=8*t*(1-t)
     if(t===1){
      for(let i=0;i<12;i++){
       const spark=egg(root,colors[1],q.x,q.y,q.z,.2,.2,.2)
       effect(spark,.55,u=>{
        spark.position.set(q.x+Math.cos(i*2.4)*3*u,q.y+u*(4+i%4)-7*u*u,q.z+Math.sin(i*2.4)*3*u)
        spark.scale.setScalar(.26*(1-u))
       })
      }
      pulse(q,4);sound(.26,230,.22)
      for(const e of near(q,4)){line(q,e.position);damageEnemy(e,2)}
     }
    })
   }else if(slot===2){
    let a=p,next=target
    const hit=new Set()
    while(next&&hit.size<4){
     hit.add(next);line(a,next.position);a=next.position.clone()
     damageEnemy(next,1);next=near(a,5).find(e=>!hit.has(e))
    }
   }else if(slot===3){
    pulse(center,9)
    for(const e of near(center,9)){line(p,e.position);e.chill=2.6;damageEnemy(e,1)}
   }else{
    pull?.(q)
    const hole=egg(root,0x170f27,q.x,q.y,q.z,1,1,1)
    pulse(q,5)
    for(let i=0;i<3;i++){
     const orbit=node(root,q.x,q.y,q.z,new T.Mesh(ring,colors[slot]))
     effect(orbit,1.35,u=>{
      orbit.rotation.set(1+i*.5,Math.PI*u,i)
      orbit.scale.setScalar((1.3+i*.6)*(1-u))
     })
    }
    effect(hole,1.35,t=>{
     hole.scale.setScalar(.15+Math.sin(t*Math.PI))
     for(const e of near(q,5)){
      const step=e.position.clone().lerp(q,1-Math.exp(-dt*2.6))
      if(!e.giant&&!blocked(step,.45))e.position.copy(step)
      if(t===1){line(q,e.position);damageEnemy(e,2)}
     }
    })
   }
  }
  sound(.05,850+slot*210,.09)
  timer=period(slot,lv)
 }
 return {root,reset,tick,models}
}
