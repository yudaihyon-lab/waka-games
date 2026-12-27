const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const source=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
function rig(){
 const noop=()=>{}
 let depth=0,blade=null,handle=null,pose
 const g=new Proxy({
  save(){depth++},restore(){depth--},
  drawImage(_, ...coords){assert.ok(coords.every(Number.isFinite))},
  translate(x,y){assert.ok(Number.isFinite(x+y))},
  rotate(a){assert.ok(Number.isFinite(a))}
 },{get:(obj,key)=>obj[key]??noop})
 const prefix=source('motion.js').split('const canvas=g.canvas')[0]
 const sandbox={document:{createElement:()=>({})},screen1:{getContext:()=>g},Image:class{},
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
  draw(d,id,u,drawn)
  assert.equal(depth,0)
  assert.equal(pose.length,5)
  for(const {x,y} of pose.flat())assert.ok(Number.isFinite(x+y))
  return {pose,blade,handle}
 }
}
test('8方向 × 16動作で全関節と描画座標が有限、描画状態を復帰する',()=>{
 const frame=rig()
 for(let d=0;d<8;d++)for(let id=0;id<16;id++)for(let i=0;i<48;i++){
  const {blade}=frame(d,id,i/48,false)
  if(id<3)assert.equal(blade,null)
  if(id>=4&&id<=13||id===15)assert.ok(blade)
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
