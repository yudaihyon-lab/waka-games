const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const source=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
function rig(){
 const layers=[]
 const noop=()=>{}
 let depth=0,blade=null,handle=null,pose
 const g=new Proxy({
  save(){depth++},restore(){depth--},
  drawImage(_, ...coords){
   if(_.width===28&&_.height===31)layers.push('fist')
   if(coords[1]===579||coords[1]===578)layers.push('torso')
   if(coords[0]===202&&coords[1]===777)layers.push('forearm')
   assert.ok(coords.every(Number.isFinite))},
  translate(x,y){assert.ok(Number.isFinite(x+y))},
  rotate(a){assert.ok(Number.isFinite(a))}
 },{get:(obj,key)=>obj[key]??noop})
 const prefix=source('motion.js').split('const canvas=g.canvas')[0]
 const sandbox={document:{createElement:()=>({getContext:()=>g})},screen1:{getContext:()=>g},Image:class{},
  record:chains=>{pose=chains},weapon:(a,b)=>{blade=[a,b]},grip:p=>{handle=p}}
 const draw=vm.runInNewContext(source('../../../origami-hime/paper-girls/bones.js')+'\n'+prefix+`
  dbg=true;PaperBones.debug=(_,chains)=>record(chains)
  const rawSteel=steel,rawHilt=hilt
  steel=(a,b,scabbard)=>{if(!scabbard)weapon(a,b);rawSteel(a,b,scabbard)}
  hilt=(p,theta)=>{grip(p);rawHilt(p,theta)}
  ;(d,id,u,drawn)=>{armed=drawn;actor(d,u,id,u,id===1||running(id)?1:0)}
 `,sandbox)
 return (d,id,u,drawn)=>{
  blade=handle=pose=null
  layers.length=0
  draw(d,id,u,drawn)
  assert.equal(depth,0)
  assert.equal(pose.length,5)
  for(const {x,y} of pose.flat())assert.ok(Number.isFinite(x+y))
  return {pose,blade,handle,layers:layers.slice()}
 }
}
test('8方向 × 16動作で全関節と描画座標が有限、描画状態を復帰する',()=>{
 const frame=rig()
 for(let d=0;d<8;d++)for(let id=0;id<16;id++)for(let i=0;i<48;i++){
  const {blade}=frame(d,id,i/48,false)
  if(id<3||id===10)assert.equal(blade,null)
  if(id>=4&&id<=13&&id!==10||id===15)assert.ok(blade)
 }
})
test('刀の柄が抜刀後に手首と一致し、抜刀と納刀の軌道が逆順になる',()=>{
 const frame=rig()
 for(let d=0;d<8;d++)for(let i=0;i<32;i++){
  const u=i/32
  for(let id=0;id<=13;id++){
   const {pose,handle}=frame(d,id,u,true)
   if(id===3&&u<.24)continue
   assert.ok(pose.slice(2,4).some(chain=>chain[2]===handle))
  }
  const out=frame(d,3,u,false),back=frame(d,14,1-u,false)
  assert.deepEqual(out.handle,back.handle)
  assert.deepEqual(out.blade,back.blade)
 }
})
test('斬り上げの溜めとダウン時も切っ先を地面より上に保つ',()=>{
 const frame=rig()
 for(let d=0;d<8;d++)for(const id of [6,12,13])for(let i=0;i<60;i++){
  const {blade}=frame(d,id,i/60,false)
  assert.ok(blade[1].y<0,JSON.stringify({d,id,i,tip:blade[1]}))
 }
})
test('刀は80ms以内で振り抜き、地上の三技は振り切った姿勢を止める',()=>{
 const frame=rig()
 const timing=vm.runInNewContext(source('motion.js').split('const canvas=g.canvas')[0]+'\n;({strikes,periods})',{PaperBones:{},Image:class{},document:{createElement:()=>({})},screen1:{getContext:()=>({})}})
 for(const id of [5,6,7,11]){
  const [a,b,h]=timing.strikes[id]
  assert.ok((b-a)*timing.periods[id]<=.08)
  for(let d=0;d<8;d++){
   const hit=frame(d,id,b,false)
   assert.notDeepEqual(frame(d,id,a,false).blade,hit.blade)
   if(id!==11)assert.deepEqual(frame(d,id,h-.01,false).blade,hit.blade)
  }
 }
})
test('構え・斬撃・突き・連撃・受け・跳躍の全方向で両手が同じ柄に乗る',()=>{
 const frame=rig()
 for(let d=0;d<8;d++)for(const id of [0,1,2,4,5,6,7,8,9,11,15])for(let i=0;i<60;i++){
  const {pose,blade,handle}=frame(d,id,i/60,true)
  const left=pose.slice(2,4).map(chain=>chain[2]).find(p=>p!==handle)
  const base=blade[0]
  assert.ok(Math.hypot(left.x-handle.x+(base.x-handle.x)*54/39,
   left.y-handle.y+(base.y-handle.y)*54/39)<1e-6)
 }
})

test('走り斬りでも走行中の両脚の軌道は変わらず、刀を離さない',()=>{
 const frame=rig()
 for(let d=0;d<8;d++)for(let i=0;i<96;i++){
  const u=i/96,cut=frame(d,15,u,false),run=frame(d,2,u,false)
  assert.deepEqual(cut.pose.slice(0,2),run.pose.slice(0,2))
  assert.ok(cut.blade&&cut.blade[1].y<0)
 }
})

test('走り込みの初撃は減速前に一度だけ入り、間合いを保って通常三撃へつなぐ',()=>{
 const entry=vm.runInNewContext(source('motion.js').split('const names=')[1].split('const canvas=g.canvas')[0].replace(/^/,'const names=')+'\nentry')
 const hits=[]
 for(let i=1;i<2350;i++){
  const a=entry(i/1000),prev=entry((i-1)/1000)
  if(a.count!==prev.count){
   hits.push(a.id)
   if(a.id===15)assert.ok(a.travel>prev.travel&&a.q===0&&a.target-a.travel>580)
   else assert.equal(Math.round(a.target-a.travel),440)
  }
 }
 assert.deepEqual(hits,[15,6,5,7])
 assert.equal(entry(.56).slide,1)
 assert.ok(entry(.58).travel>entry(.56).travel)
 assert.equal(entry(.8).slide,0)
 assert.ok(!entry(.56,.18).slide)
 for(const duration of [.18,.399,.4,.56]){
  const first=Array.from({length:180},(_,i)=>entry(i/100,duration)).find(a=>a.count)
  assert.equal(first.id,duration<.4?5:15)
 }
})

function skills(){
 return vm.runInNewContext(source('../../../origami-hime/paper-girls-remake/js/sen.js')+'\n'+source('skill.js')+'\n;({Sen,SkillMotion})')
}
test('一閃は現在地から発動し、終了後も着地点を維持。戻り動作は経路を逆にたどる',()=>{
 const {Sen,SkillMotion:M}=skills()
 for(let d=0;d<8;d++){
  const body={x:421,z:35},route=M.begin(body,d)
  M.advance(body,route,M.dash(Sen.start))
  assert.deepEqual(body,{x:421,z:35})
  M.advance(body,route,M.dash(Sen.stop))
  const end={...body}
  assert.ok(end.x>=129.99&&end.x<=830.01&&Math.abs(end.z)<=300.01)
  assert.notDeepEqual(end,{x:421,z:35})
  M.advance(body,route,M.dash(Sen.duration+5))
  assert.deepEqual(body,end)
  const next=M.begin(body,(d+4)%8)
  assert.equal(next.x,end.x);assert.equal(next.z,end.z)
  M.advance(body,route,.5)
  assert.notDeepEqual(body,end)
  M.advance(body,route,0)
  assert.deepEqual(body,{x:421,z:35})
 }
})
test('光の先端は進行方向に沿って命中し、範囲外には届かない',()=>{
 const {Sen,SkillMotion:M}=skills()
 const path=M.begin({x:780,z:0},2)
 assert.equal(M.hit(path,{x:480,z:0}),Sen.impact+Sen.sweep*.5)
 assert.ok(M.hit(path,{x:680,z:0})<M.hit(path,{x:220,z:0}))
 for(const target of [{x:900,z:0},{x:100,z:0},{x:480,z:100}])assert.equal(M.hit(path,target),Infinity)
})

test('一閃は踏み込み直前まで静止し、約0.1秒で移動を終えて光の到達を待つ',()=>{
 const {Sen,SkillMotion:M}=skills()
 assert.equal(M.dash(M.launch),0)
 assert.ok(M.burst<=.1)
 assert.ok(Math.abs(M.dash(M.launch+M.burst/2)-.5)<1e-6)
 assert.equal(M.dash(Sen.stop),1)
 assert.equal(M.dash(Sen.impact),1)
})

test('背面と左右の斜め後ろの走行中は両前腕を胴より先に描く',()=>{
 const frame=rig()
 for(const d of [3,4,5])for(let i=0;i<60;i++){
  const {layers}=frame(d,2,i/60,false)
  assert.deepEqual(layers,['forearm','forearm','torso'])
 }
})

test('手前3方向の待機・歩行・走行のみ素手の握りを左右に描く',()=>{
 const frame=rig()
 for(let d=0;d<8;d++)for(const id of [0,1,2])for(let i=0;i<24;i++){
  const hands=drawn=>frame(d,id,i/24,drawn).layers.filter(l=>l==='fist').length
  assert.equal(hands(false),[0,1,7].includes(d)?2:0)
  assert.equal(hands(true),0)
 }
})

test('回避は納刀状態を維持し、抜刀中は刃の向きと長さを固定する',()=>{
 const frame=rig()
 for(let d=0;d<8;d++){
  const [a,b]=frame(d,10,0,true).blade
  for(let i=0;i<=32;i++){
   assert.equal(frame(d,10,i/32,false).blade,null)
   const [c,e]=frame(d,10,i/32,true).blade
   assert.ok(Math.hypot(e.x-c.x-b.x+a.x,e.y-c.y-b.y+a.y)<1e-6)
  }
 }
})
