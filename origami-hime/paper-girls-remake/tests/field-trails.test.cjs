const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('../js/arena02.js'), 'utf8');
const section = (from, to) => source.slice(source.indexOf(from), source.indexOf(to));
function trails(field, cleared=true) {
  return vm.runInNewContext(
    section('const fieldXY=', 'let changingScene=') +
    section('const fieldTrails=', 'const gateLocked=') +
    '({fieldStep,onFieldTrail,paths:fieldTrails[field],gates:fieldGates[field].concat(field===0?[hillGate]:[])})',
    {field, inTree:false, clearedGlade:()=>cleared, W:1280, H:720, missions:Array(3).fill([{},{}]), clamp:(x,a,b)=>Math.max(a,Math.min(b,x))}
  );
}

for (let field=0; field<3; field++) {
  test('field '+field+' keeps all branches and entrances walkable', () => {
    const {paths,gates,onFieldTrail,fieldStep} = trails(field);
    for (const gate of gates) assert.ok(onFieldTrail(gate.x,gate.z),gate.name);
    assert.equal(onFieldTrail(640,40),false);
    for (const path of paths) for (const route of [path,[...path].reverse()]) {
      let p=route[0];
      for (let target of route.slice(1)) {
        // The two ends of a town/mission are linked only by playing the scene.
        if(field===0){
          const gateAt=pt=>gates.slice(0,2).find(g=>Math.hypot(g.x-pt.x,g.z-pt.z)<.1);
          const from=gateAt(p);
          if(from)p={...p,z:from.z-(target.z<from.z?.01:0)};
          if(gateAt(target)&&p.z<target.z)target={...target,z:target.z-.01};
        }
        const x=target.x-p.x, z=target.z-p.z, n=Math.ceil(Math.hypot(x,z)/4.9);
        for (let i=0;i<n;i++) p=fieldStep(p.x,p.z,x/n,z/n);
        assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<0.001);
      }
    }
  });
}

test('diagonal movement slides along the lower forest edge without leaving the trail', () => {
  const {fieldStep,onFieldTrail}=trails(0);
  let p={x:294.4,z:532.8};
  for (let i=0;i<35;i++) {
    const q=fieldStep(p.x,p.z,-3,3);
    assert.ok(q && onFieldTrail(q.x,q.z));
    assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<=Math.sqrt(18)+0.01);
    p=q;
  }
  assert.ok(p.x<210);
});

test('forest gates block walking through from either side even after clearing',()=>{
 for(const cleared of [true,false]){
  const {fieldStep,onFieldTrail,gates}=trails(0,cleared);
  for(const [x,z] of [[.54,.46],[.5,.42],[.425,.435],[.45,.44],[.48,.43]])
   assert.equal(onFieldTrail(x*1280,z*720),false,String([x,z]));
  for(const gate of gates.slice(0,2)){
   for(let offset=-42;offset<=42;offset++){
    for(const side of [-1,1]){
     const x=gate.x+offset,z=gate.z+side*2;
     if(!onFieldTrail(x,z))continue;
     for(const dx of [-4,0,4]){
      const step=fieldStep(x,z,dx,-side*6);
      if(step)assert.equal(step.z<gate.z,side<0)
     }
    }
   }
  }
  assert.equal(onFieldTrail(.40*1280,.41*720),cleared);
  for(const [x,z] of [[.71,.55],[.63,.71],[.35,.57]])assert.ok(onFieldTrail(x*1280,z*720))
 }
});

test('tree entrances, return points and all branches stay on the walking trails',()=>{
 const tree=require('node:fs').readFileSync(require.resolve('../js/tree-kingdom.js'),'utf8');
 const {paths,gates,step}=vm.runInNewContext(tree+section('const fieldTrails=', 'const gateLocked=')+';({...TreeKingdom,step:fieldStep})',
  {inTree:true,field:0,W:1280,H:720,fieldXY:(x,z)=>({x,z}),clamp:(x,a,b)=>Math.max(a,Math.min(b,x))});
 for(const {x,z,name} of gates)assert.ok(step(x,z,0,0),name);
 for(const [x,z] of [[513,1390],[139,1090],[574,770],[724,1264]])assert.ok(step(x,z,0,0));
 for(const path of paths)for(const route of [path,[...path].reverse()]){
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/3);
   for(let j=0;j<=n;j++)assert.ok(step(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,0,0));
  }
 }
 // Open air immediately above and below each deck must stay out of bounds.
 for(const [x,z] of [[320,1103],[685,624],[320,416]]){
  for(const dz of [-18,18])assert.equal(step(x,z+dz,0,0),null)
 }
 assert.equal(step(0,0,0,0),null)
});

test('all three suspension bridges carry a horizontal stride in both directions',()=>{
 const tree=require('node:fs').readFileSync(require.resolve('../js/tree-kingdom.js'),'utf8');
 const {step}=vm.runInNewContext(tree+section('const fieldTrails=', 'const gateLocked=')+';({step:fieldStep})',
  {inTree:true,field:0,W:1280,H:720,fieldXY:(x,z)=>({x,z}),clamp:(x,a,b)=>Math.max(a,Math.min(b,x))});
 for(const [left,right,start,end] of [[173,470,1090,1086],[524,846,612,608],[178,462,399,400]]){
  for(const direction of [-1,1])for(const stride of [1,2.47,4.9]){
   let p={x:direction>0?left:right,z:direction>0?start:end};
   const target=direction>0?right:left;
   for(let i=0;i<350 && p.x!==target;i++){
    const next=step(p.x,p.z,stride*direction,0);
    assert.ok(next&&(next.x-p.x)*direction>0);
    assert.ok(Math.hypot(next.x-p.x,next.z-p.z)<=stride+.001);
    assert.ok(step(next.x,next.z,0,0));
    p=next;
   }
   assert.equal(p.x,target);
   assert.ok(Math.abs(p.z-(direction>0?end:start))<1);
  }
 }
});

test('三叉路は広場の斜め移動と四方向の徒歩移動をフィールドと共有する',()=>{
 const p={x:640,z:512};
 const walk=vm.runInNewContext(
  section('function fieldStep(', 'function onFieldTrail(')+
  section(' const forkPaths=', ' function petShop(')+
  '((x,z)=>walkField(1/60,{x,z,v:255},1,forkPaths))',
  {p,inTree:true,walkPlayer(){},clamp:(x,a,b)=>Math.max(a,Math.min(b,x))});
 walk(.6,-.8);
 assert.ok(Math.abs(p.x-642.55)<.001&&Math.abs(p.z-508.6)<.001);
 walk(0,1);
 assert.ok(Math.abs(p.x-642.55)<.001);
 for(const [dx,dz,x,z,r] of [[1,0,1042,391,78],[-1,0,238,391,78],[0,-1,640,196,57],[0,1,640,668,57]]){
  Object.assign(p,{x:640,z:512});
  for(let i=0;i<150&&Math.hypot(x-p.x,z-p.z)>=r;i++)walk(dx,dz);
  assert.ok(Math.hypot(x-p.x,z-p.z)<r,JSON.stringify({dx,dz,p}));
 }
});

test('木道の両端は徒歩。宝箱と抜け道の扉は近づいて調べる',()=>{
 const visited=[];
 const gate=vm.runInNewContext(
  section(' function edge(key){',' function use(k){')+'({cross,near,p})',
  {room:1,rooms:[null,[null,null,[[120,'西','三叉路'],[620,'宝','箱'],[1550,'枝','扉'],[2110,'東','都']]]],
   p:{x:120},live:()=>true,mistLabel:(key,name)=>name,use:key=>visited.push(key)});
 assert.ok(!gate.near());
 gate.cross(-1);
 gate.p.x=620;assert.equal(gate.near().key,'宝');
 gate.p.x=1550;assert.equal(gate.near().key,'枝');
 gate.p.x=2110;assert.ok(!gate.near());
 gate.cross(1);
 assert.deepEqual(visited,['西','東'])
});

test('本編と単独起動で移動、停止、消音、暗転時の足音が一致する',()=>{
 for(const embedded of [false,true]){
  const calls=[];
  const context={walking:false,sound:true,paused:false,changingScene:false,document:{hidden:false},interior:null,window:{},
   hallSound:{walking:(...args)=>calls.push(args)},
   journey:embedded?{walking:(_, ...args)=>calls.push(args)}:null};
  const tick=vm.runInNewContext(section('function footAudio(){','let buddy=null;')+'footAudio',context);
  tick();context.walking=true;tick();
  for(const [key,value] of [['paused',true],['sound',false],['changingScene',true]]){
   context[key]=value;tick();context[key]=!value
  }
  context.document.hidden=true;tick();
  assert.deepEqual(calls.map(a=>a[0]),[false,true,false,false,false,false])
 }
});

test('月見の丘は共通のフィールド判定で両方向に歩け、上下の坂は別の道になる',()=>{
 const source=require('node:fs').readFileSync(require.resolve('../js/moon-climb.js'),'utf8');
 const room=vm.runInNewContext(source+';moonClimb({})');
 const {fieldStep}=trails(0);
 const [path]=room.paths;
 const move=(p,x,z)=>fieldStep(p.x,p.z,x,z,room.paths);
 for(const route of [path,[...path].reverse()]){
  let p=route[0];
  for(const target of route.slice(1)){
   const dx=(target.x-p.x)/5,dz=(target.z-p.z)/5;
   for(let i=0;i<5;i++)p=move(p,dx,dz);
   assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<.01)
  }
 }
 const low=room.fromLane(1440);
 assert.ok(Math.abs(low.z-room.summit.z)>400);
 assert.equal(move({x:low.x,z:400},0,0),null);
 for(const s of [56,205,1440,2740,3970,4754])assert.ok(move(room.fromLane(s),0,0));
 for(const [x,z] of [[206,437],[1356,696],[880,445]])assert.equal(move({x,z},0,0),null);
 const start={x:room.start,z:room.startZ};
 assert.equal(move(start,0,4).z,start.z+4);
 assert.equal(move(start,0,-4).z,start.z-4)
});

test('ギルド内の掲示板・隣の席・村への扉を往復でき、暖炉と椅子には乗れない',()=>{
 const {fieldStep}=trails(0);
 const source=require('node:fs').readFileSync(require.resolve('../js/guild.js'),'utf8');
 const profile={sail:false};
 const room=vm.runInNewContext(source.slice(source.indexOf('function guildInterior('))+';guildInterior({profile,fieldStep})',{profile,fieldStep});
 const {paths,gates,start:x,startZ:z}=room;
 const move=(p,dx=0,dz=0)=>fieldStep(p.x,p.z,dx,dz,paths);
 const [door,board,seat]=gates;
 const route=[door,{x:105,z:431},{x,z},board,{x:450,z:540},seat];
 for(const points of [route,[...route].reverse()]){
  let p=points[0];
  for(const target of points.slice(1)){
   const dx=(target.x-p.x)/100,dz=(target.z-p.z)/100;
   for(let i=0;i<100;i++)p=move(p,dx,dz);
   assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<.1)
  }
 }
 for(const [x,z] of [[573,318],[795,436],[960,486],[1100,413],[120,652]])assert.equal(move({x,z}),null);
 assert.equal(seat.name,'隣に座る');
 profile.sail=true;
 assert.equal(seat.name,'出会いを回想');
 for(const p of [{x,z},seat])assert.notEqual(room.escortPoint(p).x,p.x)
});
