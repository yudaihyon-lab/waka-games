export const prizes = [
 ['サル','バナナマガジン','装弾数が30発から40発に増える','#ffda61'],
 ['ブタ','重装甲ベスト','受けるダメージを25％軽減','#ffa2be'],
 ['カエル','毒弾','銃弾に毒を追加。命中後さらに最大2ダメージ','#a9fb6d'],
 ['ウサギ','加速ブーツ','移動速度が15％アップ','#71eaff'],
 ['ニワトリ','自動復活の羽','1出撃につき一度だけHP50で復活','#ff9058']
]
export const modes=[3,10,0,5]
export function config(raw){
 const equipment=prizes.map((_,i)=>raw?.equipment?.[i]===true)
 const equipped=Number.isInteger(raw?.equipped)&&equipment[raw.equipped]?raw.equipped:-1
 return {equipment,equipped,limit:modes.includes(raw?.limit)?raw.limit:10,records:raw?.records&&typeof raw.records==='object'&&!Array.isArray(raw.records)?raw.records:{}}
}
export function bestKey(d){return [d.map,d.limit,+d.hard].join('-')}
export function record(d,wave,kills){
 const key=bestKey(d),prev=d.records[key]
 if(prev&&(prev.wave>wave||prev.wave===wave&&prev.kills>=kills))return false
 d.records[key]={wave,kills}
 return true
}
export function findGear(d,type,random=Math.random){
 if(!prizes[type]||d.equipment[type]||random()>=.05)return false
 d.equipment[type]=true
 return true
}
export function lineup(wave,hard,limit=10){
 if(limit===5)return wave===5?['giant']:Array.from({length:wave+1},()=> 'chick')
 const king=wave%5===0
 const list=Array.from({length:Math.min(10,(hard?5:3)+wave)},(_,i)=>i===1||i===4?'gun':'chick')
 if(hard||king)list[0]=king?'king':'duck'
 const types=wave===1?[3]:wave===2?[0,1]:wave===3?[2,4]:[(wave+1)%5,(wave+3)%5,wave%5]
 for(const [i,type] of types.entries())list[[2,3,5][i]]=type
 return list
}
export function maxAmmo(equipment){return equipment===0?40:30}
export function hurt(hp,amount,equipment,used){
 const left=Math.max(0,hp-Math.round(amount*(equipment===1?.75:1)))
 const revived=!left&&equipment===4&&!used
 return {hp:revived?50:left,revived}
}

// One batched body per species, with independent feet and a warning light.
export function creature({T,node,egg,cube,batch,glow},id){
 const root=new T.Group(), b=node(root)
 const coat=[0x96603f,0xff96aa,0x83c441,0xc8b2ef,0xeee1bc][id]
 const skin=[0xfbd094,0xe56587,0xcfff98,0xffefff,0xff9621][id]
 const dark=0x271d36,red=0xc62342
 const lit=new T.MeshBasicMaterial({color:id===2?0xffec00:0xff313a})
 const ball=(m,x,y,z,w,h=w,d=w)=>egg(b,m,x,y,z,w,h,d)
 ball(coat,0,-.47,0,id===1?1.32:.95,1,.93)
 ball(skin,0,-.49,.29,.72,.73,.4)
 ball(coat,0,.15,0,id===2?1.4:1.16,1.04,1.02)
 for(const s of [-1,1]){
  if(id===0){
   ball(coat,s*.59,.23,0,.55,.53,.27)
   ball(skin,s*.595,.23,.085,.38,.36,.21)
   ball(skin,s*.19,.15,.37,.54,.61,.31)
  }
  if(id===1){
   ball(coat,s*.4,.55,0,.35,.49,.2).rotation.z=-s*.56
   ball(0xfff2c4,s*.4,-.02,.48,.13,.36,.12).rotation.z=-s*.24
   cube(b,0x41465e,s*.52,-.38,.04,.42,.56,.76).rotation.z=s*.28
  }
  if(id===3){
   ball(coat,s*.24,.79,0,.33,1.04,.32).rotation.z=-s*.27
   ball(0xff8eb7,s*.24,.79,.09,.18,.82,.22).rotation.z=-s*.27
  }
  if(id===4){
   ball(red,s*.104,-.16,.49,.21,.42,.19)
   ball(0xe6c58e,s*.55,-.45,-.06,.43,.77,.6).rotation.z=s*.32
  }
  const x=s*(id===2?.37:.236),y=id===2?.486:.236
  if(id===2)ball(coat,x,y,.25,.48)
  ball(dark,x,y,.464,.29,.308,.187)
  ball(lit,x,y,.535,.14,.16,.085)
  cube(b,dark,x,y+.141,.537,.34,.065,.06).rotation.z=s*.42
  if(id!==4)ball(coat,s*.48,-.43,.36,.264,.31,.8).rotation.x=-.32
 }
 if(id===0){ball(skin,0,-.046,.491,.55,.34,.23);ball(dark,0,.015,.6,.136,.076,.052)}
 if(id===1){ball(skin,0,.015,.48,.576,.352,.317);for(const x of [-.117,.117])ball(dark,x,0,.624,.09,.144,.05)}
 if(id===2){ball(dark,0,.07,.468,.84,.216,.166);ball(0xd44a75,0,.022,.54,.38,.1,.121)}
 if(id===3){ball(0xf64c83,0,.07,.496,.16,.12,.12);cube(b,0xffffff,0,-.05,.505,.143,.159,.08)}
 if(id===4){for(let i=0;i<3;i++)ball(red,0,.686-i*.032,.2-i*.232,.23,.398,.326);ball(skin,0,.063,.524,.548,.24,.42)}
 batch(b)
 for(const s of [-1,1])egg(root,skin,s*.232,-1.04,.09,.36,.22,.55)
 glow(root,0,.12,.77,id===2?0x88ff23:0xff413d,1.8,1.8)
 root.children[3].visible=false
 return root
}
