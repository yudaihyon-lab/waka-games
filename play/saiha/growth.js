// One party XP total. Only node IDs are stored, never a second set of totals.
const Growth=(()=>{
 const heroes={saiha:'サイハ',roji:'ロジ'}
 const first=16,step=4,pointsPerLevel=2
 const base={hp:100,atk:28,def:0,tech:0}
 function progress(book){
  const xp=Number.isSafeInteger(book?.xp)&&book.xp>0?book.xp:0
  const b=first-step/2
  const n=Math.floor((Math.sqrt(b*b+2*step*xp)-b)/step)
  return {level:1+n,current:xp-n*(first+step*(n-1)/2),need:first+n*step}
 }
 const routes=[
  ['atk','剛力','#ff8965',-1,-1,1],
  ['tech','技巧','#d39bff',1,-1,5],
  ['hp','生命','#65f4c1',-1,1,6],
  ['def','堅守','#71caff',1,1,1]
 ]
 const nodes=[{id:0,x:0,y:0,name:'起点',cost:0,color:'#ffd87d'}]
 // Two paths after the first star. The outer jewel can be reached from either side.
 for(const [idx,route] of routes.entries()){
  const [,,,sx,sy]=route
  const start=nodes.length
  const side=routes[(idx+1)%routes.length]
  for(const [x,y,parents,cost,branch=route] of [
   [108,68,[],1],[222,94,[0],1],[115,183,[0],1,side],
   [343,63,[1],2],[231,219,[2],2,side],[426,174,[3],2],[363,279,[4,5],3]
  ]){
   const [kind,title,tint,,,value]=branch
   nodes.push({id:nodes.length,x:x*sx,y:y*sy,key:kind,name:title,color:tint,cost,
    parents:parents.length?parents.map(i=>start+i):[0],amount:value*cost})
  }
 }
 // Existing IDs keep their original cost, links and stat bonus.
 function star(id,trait,title,detail,type='特性'){
  Object.assign(nodes[id],{trait,title,detail,type})
 }
 star(2,'wave','震刃','三段目の衝撃波で周囲にも一撃')
 star(4,'crit','鋭眼','通常攻撃の20%が会心で威力1.6倍')
 star(5,'echo','残響','二段目に威力30%の追撃')
 star(7,'nova','破星','三段目に爆ぜる範囲斬撃を追加','自動技')
 star(9,'charge','高揚','三段目でフィーバーをもう1蓄積')
 star(14,'bolt','紫電','フィーバー中の初段に雷撃','自動技')
 star(16,'drain','芽吹き','通常攻撃の三段目でHPを2回復')
 star(21,'bloom','花吹雪','三段目で生存中の仲間もHPを3回復','連携技')
 star(23,'resolve','底力','残りHPが3割以下で被ダメージ半減')
 star(28,'veil','月衣','回避時の無敵時間が0.12秒延長','回避技')
 // A new constellation appears after sealing the old well.
 for(const [x,y,parents] of [[0,-155,[1,8]],[-76,-289,[29]],[76,-289,[29]]]){
  nodes.push({id:nodes.length,x,y,parents,cost:2,color:'#ffdc81',story:true})
 }
 star(29,'link','双星','仲間が健在なら初段の威力＋15%','連携')
 star(30,'flare','暁光','仲間と共に戦うと二段目に光の刃','連携技')
 star(31,'guard','宵守','仲間が健在なら被ダメージを2軽減','連携')
 function visible(n,book){return !n.story||!!book.wellStars}
 function complete(traits){return ['link','flare','guard'].every(key=>traits.has(key))}
 function effects(book,hero){return build(book,hero).traits}
 function combat(book,hero,traits=effects(book,hero)){
  return {chance:traits.has('crit') ? .20 : .05,multiplier:1.6,invincible:.27+evade(book,hero,traits)}
 }
 function strike(book,hero,step,partner,fever,roll=Math.random()){
  const effectsHere=effects(book,hero),has=key=>effectsHere.has(key)
  const {chance,multiplier}=combat(book,hero,effectsHere)
  const crit=roll<chance
  const scale=(crit?multiplier:1)*(step===1&&partner&&has('link')?(complete(effectsHere)?1.3:1.15):1)
  const wave=step===3&&has('wave'),nova=step===3&&has('nova')
  const bolt=step===1&&fever&&has('bolt'),flare=step===2&&partner&&has('flare')
  return {crit,scale,wave,nova,bolt,flare,echo:step===2&&has('echo'),
   charge:step===3&&has('charge'),heal:step===3&&has('drain')?2:0,
   bloom:step===3&&partner&&has('bloom')?3:0}
 }
 function evade(book,hero,traits=effects(book,hero)){return traits.has('veil') ? .12 : 0}
 function build(book,hero){
  const traits=new Set(),owned=new Set([0]),bonus={hp:0,atk:0,def:0,tech:0}
  let points=progress(book).level*pointsPerLevel,last=0
  const saved=book?.stars?.[hero]
  if(Array.isArray(saved))for(const id of saved){
   const node=nodes[id]
   if(!Number.isInteger(id)||!node||!visible(node,book)||owned.has(id)||points<node.cost||!node.parents.some(i=>owned.has(i)))continue
   owned.add(id);last=id;points-=node.cost;if(node.key)bonus[node.key]+=node.amount
   if(node.trait)traits.add(node.trait)
  }
  return {traits,owned,bonus,points,last}
 }
 function unlock(book,hero,id){
  const state=build(book,hero),n=nodes[id]
  if(!Object.hasOwn(heroes,hero)||!Number.isInteger(id)||!n||!visible(n,book)||state.owned.has(id)||n.cost>state.points||!n.parents.some(i=>state.owned.has(i)))return false
  book.stars={...book.stars,[hero]:[...state.owned].slice(1).concat(id)}
  return true
 }
 function auto(book,ahead=0){
  const n=progress(book).level-1+ahead
  return {hp:4*n,atk:n,def:Math.floor(n/4),tech:0}
 }
 // Only the original character has equipment and bonuses from old saves.
 // Keep those outside the shared growth and skill calculations.
 function legacy(book,hero){return hero==='saiha'?book?.moonBoard?.bonus||{}:{}}
 function equipment(book,hero){
  if(hero!=='saiha')return {}
  const charm=TravelGear.charm(book)
  return {
   atk:TravelGear.weapons[book.rank].atk-TravelGear.weapons[1].atk+charm.atk+gemAttack(book),
   def:TravelGear.armors[book.armor].def+charm.def
  }
 }
 function breakdown(book,hero,{withGear=true}={}){
  const initial={...base},old=legacy(book,hero)
  for(const key in initial)initial[key]+=old[key]||0
  if(hero==='saiha'){
   initial.atk+=book?.stats?.power||0
   initial.def+=Math.floor((book?.stats?.guard||0)/3)
  }
  const growth=auto(book),stars=build(book,hero).bonus
  const gear=withGear?equipment(book,hero):{}
  const total={...initial}
  for(const key in total)total[key]+=growth[key]+stars[key]+(gear[key]||0)
  return {initial,growth,stars,gear,total}
 }
 function status(book,hero,options){return breakdown(book,hero,options).total}
 function description(node,state){
  return node.trait==='link'&&complete(state.traits)?'仲間が健在なら初段の威力＋30%':node.detail
 }
 // Also used by bookmark validation before equipment has been initialized.
 function max(book,hero='saiha'){return status(book,hero,{withGear:false}).hp}
 function skillPower(book,hero){
  const {atk,tech}=status(book,hero)
  return atk*(1+tech/100)
 }
 function incoming(book,hero,power,unit,partner=false){
  const traits=effects(book,hero)
  const low=unit&&unit.hp<=unit.maxHp*.3&&traits.has('resolve')
  // Keep a reason to dodge even against weaker packs. Resolve applies after the cap.
  const defense=status(book,hero).def+(partner&&traits.has('guard')?2:0)
  const net=power-Math.min(defense,Math.floor(power*.6))
  return Math.max(1,low?Math.ceil(net/2):net)
 }
 return {combat,breakdown,description,complete,visible,strike,evade,heroes,progress,nodes,build,unlock,auto,max,status,skillPower,incoming,pointsPerLevel}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Growth
