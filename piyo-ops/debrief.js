import {prizes} from './survival.js?v=titan1'
import {details as abilities} from './skill-preview.js?v=titan1'
import * as T from './three.module.min.js'
import {machines,period,maxLevel,upgradeCost} from './machines.js?v=titan1'
import {worlds} from './worlds.js'

// Use the game's renderer and shared meshes, keeping the original pose untouched.
export function debrief({renderer,chick,hangar,buddy,audio,back,retry}){
 const $=id=>document.getElementById(id)
 const dialog=$('debrief'), data=hangar.data
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.01,100)
 camera.position.z=10
 const key=new T.DirectionalLight(0xffeed5,2.4)
 key.position.set(3,5,6)
 const rim=new T.DirectionalLight(0x94cbff,3)
 rim.position.set(-3,2,-3)
 scene.add(key,rim,new T.HemisphereLight(0xfffaff,0xbedaed,1.65))
 scene.background=new T.Color(0x14283e)
 const podium=new T.Group()
 scene.add(podium)
 const stars=new T.BufferGeometry()
 stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:84},(_,i)=>[Math.sin(i*23)*.74,Math.cos(i*7)*.66,-2]).flat(),3))
 const dust=new T.Points(stars,new T.PointsMaterial({size:2.5,sizeAttenuation:false,transparent:true,opacity:.72}))
 podium.add(dust)
 let model,kind,age,wing,head,round
 function tune(notes){
  const ctx=audio()
  if(!ctx)return
  notes.forEach((freq,j)=>{
   const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+j*.112
   o.type='triangle';o.frequency.value=freq
   v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(.15,t+.014)
   v.gain.exponentialRampToValueAtTime(.0001,t+.54)
   o.connect(v).connect(ctx.destination);o.start(t);o.stop(t+.55)
  })
 }
 function show(type,tone,source,tag,caption,route,title,copy,stats,detail,actions){
  $('dbFigure').replaceChildren()
  kind=type;age=0
  if(model)podium.remove(model)
  model=source.clone()
  model.visible=true;model.position.set(0,0,0);model.rotation.set(0,0,0)
  if(kind!=='item'){
   model.scale.setScalar(1)
   model.getObjectByName('weaponRoot').visible=false
   head=model.getObjectByName('head')
   wing=[0,1].map(i=>model.getObjectByName('wing'+i))
   for(const i of [0,1])model.getObjectByName('eye'+i).scale.y=1
   model.getObjectByName('body').rotation.set(0,0,0)
  }
  podium.add(model)
  dust.material.color.set(tone)
  dialog.dataset.kind=kind
  dialog.style.setProperty('--tone',tone)
  $('dbTag').textContent=tag;$('dbCaption').textContent=caption
  $('dbRoute').textContent=route;$('resultTitle').textContent=title
  $('dbCopy').textContent=copy
  $('dbRewards').replaceChildren(...stats.map(([label,value])=>{
   const row=document.createElement('div'),name=document.createElement('small'),amount=document.createElement('b')
   name.textContent=label;amount.textContent=value;row.append(name,amount);return row
  }))
  const lead=document.createElement('strong')
  lead.textContent=detail[0]
  $('dbDetail').replaceChildren(lead,detail[1])
  $('dbButtons').replaceChildren(...actions.map(([label,fn])=>{
   const b=document.createElement('button')
   b.textContent=label;b.onclick=()=>{if(age>.38)fn()};return b
  }))
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!reduced)for(const [i,el] of [...document.querySelectorAll('.dbBody>*')].entries()){
   el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:300,delay:i*65,fill:'backwards'})
  }
 }
 dialog.oncancel=e=>e.preventDefault()
 function close(fn){dialog.close();round=null;fn()}
 function item(id,boost=false,next){
  const [name,,color]=machines[id],lv=data.levels[id],elite=id>=6
  const done=next||(()=>close(()=>hangar.open(name+'　Lv.'+lv+'　装備中')))
  const actions=next&&id!==data.slot?
    [['あとで装備',done],['装備する',()=>{hangar.equip(id);done()}]]:
    [[next?'次へ':'出撃準備へ',done]]
  const cooldown=n=>Number(period(id,n).toFixed(2))+'s'
  const status=lv>=maxLevel?['最高レベルに到達','これ以上の強化は必要ありません。']:
   ['次の強化　⚙ '+upgradeCost(lv)+'　→　Lv.'+(lv+1),'発動間隔が '+cooldown(lv)+' から '+cooldown(lv+1)+' に短縮']
  show('item',color,buddy.models[id],boost?'LEVEL UP':elite?'★ LIMITED ★':'NEW MACHINE',
    elite?'デカアヒル限定　・　当選率 3%':'通常マシーン',
    boost?'強化成功':next?'限定マシーン獲得！':'マシーン獲得・装備しました',
    name,abilities[id],[['機体レベル',boost?'Lv.'+(lv-1)+' → '+lv:'Lv.'+lv],['発動間隔',boost?cooldown(lv-1)+' → '+cooldown(lv):cooldown(lv)]],status,actions)
  tune(elite?[523,659,784,1047,1319,1568]:[587,740,880,1175])
 }
 function relic(id,next){
  const [enemy,name,effect,color]=prizes[id]
  const paths=[
   'M32 11H65Q57 56 88 71L68 90Q26 73 32 11Z M31 23H64 M44 31Q44 61 66 75 M54 30Q54 57 75 70',
   'M23 12L39 8Q50 35 61 8L77 12L72 35L85 41L82 87H18L15 41L28 35Z M50 28V87 M22 49H42V68H22Z M58 49H78V68H58Z',
   'M26 45Q26 25 46 8Q66 25 66 45V83H26Z M26 45H66 M26 73H66 M45 29V22 M75 42Q96 68 80 72Q60 72 75 42Z',
   'M20 12H57L55 52L84 65Q94 73 88 84H13L17 59Z M16 74H86 M37 29L24 48H36L30 60L50 40H38L45 29Z',
   'M16 88L65 34 M29 72Q12 15 90 8L85 33L65 43L81 41L70 58L49 61L57 66Q45 78 29 72Z'
  ]
  show('item',color,buddy.models[0],'★ SPECIAL ★',enemy+'限定　・　入手率 5％','特殊装備を獲得！',name,effect,
    [['装備枠','1 SLOT'],['所持数',data.equipment.filter(Boolean).length+' / 5']],
    ['次の出撃から有効','出撃準備でいつでも付け替えられます。'],
    data.equipped===id?[['装備中　次へ',next]]:[['あとで装備',next],['装備する',()=>{hangar.wearGear(id);next()}]])
  model.visible=false
  $('dbFigure').innerHTML='<svg id="dbRelic" viewBox="0 0 100 100" fill="'+color+'" stroke="#162636" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[id]+'"/></svg>'
  tune([493,659,988,1318])
 }
 function result(info){
  info.slot??=data.slot
  round=info
  const {win,wave,score,hard,scrap,earned,elapsed,loot,found,limit,heads,topCombo}=info
  const names=loot.map(id=>machines[id][0]).concat(found.map(id=>prizes[id][1]))
  const clock=Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0')
  const details=!earned&&!scrap&&!names.length?['今回は報酬なし','敵を1体倒すと歯車1個とコインを獲得できます。']:names.length?['★ 新規獲得　'+names.join('・'),'装備　'+machines[data.slot][0]+' ・ '+(prizes[data.equipped]?.[1]||'特殊装備なし')]:
    [win?'獲得した報酬':'敗北しても報酬は持ち帰れます','歯車は機体の入手・強化に、コインはたまごガチャに使えます。']
  const actions=[['出撃準備へ',()=>close(back)]]
  actions.push([info.coop?'広場へ':win?'もう一度':'再挑戦',()=>close(retry)])
  if(names.length)actions.push(['獲得品を見る',()=>review(0)])
  function review(n){
   const next=()=>n+1<names.length?review(n+1):result(round)
   if(n<loot.length)item(loot[n],false,next)
   else relic(found[n-loot.length],next)
  }
  show(win?'victory':'defeat',win?'#ffd35e':'#ff8872',chick,win?'★   ★   ★':'RETRY',
    '最大 '+topCombo+' COMBO　・　頭部命中 '+heads,
    (hard?'HARD':'NORMAL')+'　/　'+(limit||'∞')+' WAVE　/　'+worlds[info.map??data.map][0],
    win?'ALL CLEAR!':'DEFEAT', (win?'全'+limit+'ウェーブ突破！':'ウェーブ '+wave+' で力尽きた')+'　'+score+' KO　'+clock,
    [['⚙ 歯車','+'+scrap],['◈ コイン','+'+earned]],details,actions)
 }
 function finish(info){
  tune(info.win?[392,523,659,784,1047]:[392,330,247])
  result(info)
 }
 function tick(dt){
  if(!dialog.open)return false
  age+=dt
  const rect=$('dbFigure').getBoundingClientRect(),size=Math.min(rect.width,rect.height)
  camera.left=-innerWidth/2;camera.right=innerWidth/2;camera.top=innerHeight/2;camera.bottom=-innerHeight/2
  camera.far=3000;camera.position.z=1000;camera.updateProjectionMatrix()
  podium.position.set(rect.left+rect.width/2-innerWidth/2,innerHeight/2-rect.top-rect.height/2,0)
  podium.scale.setScalar(size)
  dust.rotation.z=age*.065
  const bob=Math.sin(age*3.5)
  if(kind==='item'){
   model.scale.setScalar(.71*(1-.62*Math.exp(-age*8)))
   model.position.y=-.035+.032*bob
   model.rotation.set(.22,-.62+.34*Math.sin(age*1.35)-1.6*Math.exp(-age*6),-.07,'YXZ')
  }else{
   const won=kind==='victory'
   model.scale.setScalar(.395)
   model.position.y=-.408+(won?.06*Math.abs(bob):0)
   model.rotation.y=-.26+.16*Math.sin(age*2)
   head.rotation.x=won?-.12:.38
   wing.forEach((w,i)=>w.rotation.z=(i?1:-1)*(won?.56+.36*bob:-.7))
  }
  renderer.render(scene,camera)
  return true
 }
 return {finish,item,tick}
}
