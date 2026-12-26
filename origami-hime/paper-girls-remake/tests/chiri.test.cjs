const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const script=name=>fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8');
const arena=script('arena02');
const code=script('chiri')+arena.slice(arena.indexOf('function skillArea('),arena.indexOf('function createAme('));
function battle(dir){
 const monsters=[100,-100,550,215,130].map((x,i)=>({x,z:i===4?200:0,hp:i===3?1:500,r:20}));
 const blows=[],floaters=[],sounds=[];
 const {Chiri,createChiri}=vm.runInNewContext(code+';({Chiri,createChiri})',{
  sx:x=>x,p:{x:0,z:0,inv:0},monsters,sound:false,combatSound:k=>sounds.push(k),skillPower:()=>48,floaters,style:()=>({}),notice(){},
  damage(e,n,big,opts){blows.push([e.x,big,opts.dir]);e.hp-=n;e.vx=opts.dir*100}
 });
 return {monsters,blows,sounds,Chiri,move:createChiri({x:dir},1),floaters}
}
test('24 thrusts hold the target, one finisher pushes, no missed or duplicate hits',()=>{
 const {monsters,blows,sounds,Chiri,move,floaters}=battle(1);
 move.update(Chiri.final-.01);
 assert.equal(blows.length,25); // 24 on the first enemy, 1 on the defeated enemy
 assert.equal(monsters[0].vx,0);
 move.update(Chiri.duration);move.update(Chiri.duration);move.finish();
 assert.deepEqual(sounds,['critical']);
 assert.equal(blows.length,26);
 assert.deepEqual(blows.at(-1),[100,true,1]);
 assert.equal(monsters[0].vx,100);
 assert.equal(floaters[0].s,'73');
 assert.deepEqual(monsters.map(e=>e.hp),[427,500,500,-1,500])
});
test('left-facing attack and sound timing',()=>{
 const {blows,Chiri,move}=battle(-1);
 move.update(Chiri.duration);
 assert.equal(blows.length,25);
 assert.ok(blows.every(([x,,dir])=>x===-100&&dir===-1));
 const audio=Chiri.sound(24000);
 assert.ok(audio.every(x=>Math.abs(x)<=1));
 for(const t of Chiri.hits)assert.ok(audio.slice(t*24000,t*24000+240).some(x=>Math.abs(x)>.1))
});
