const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const PaperGirlsRig=require('../../paper-girls/rig.js');
const read=file=>fs.readFileSync(require.resolve(file),'utf8');
const Rine=vm.runInNewContext(read('../../paper-girls/bones.js')+'\n'+read('../js/rine.js')+'\nRine',{PaperGirlsRig});

test('Wand shares Ash’s idle delay, then the empty hand returns from the clasp',()=>{
 const wand=Rine.carry(),sword=PaperGirlsRig.swordCarry();
 assert.equal(wand.amount(),1);
 wand.ready();
 for(let i=0;i<36;i++)wand.tick(.01);
 sword.ready();
 for(let i=0;i<248;i++){wand.tick(.01);sword.tick(.01)}
 assert.equal(wand.amount(),0);
 assert.equal(sword.amount(),0);
 wand.tick(.06);sword.tick(.06);
 assert.ok(wand.amount()>0&&sword.amount()>0);
 wand.tick(.64);
 assert.equal(wand.amount(),1);
 const pose={};
 Rine.equip(pose,{},wand.amount());
 assert.deepEqual(pose,{});
});
test('Grip follows the hand and releases before the arm lowers',()=>{
 const pose={},rig={weapon:{img:{}}};
 Rine.equip(pose,rig,0);
 assert.equal(typeof pose.weapon.paintGrip,'function');
 const empty={};
 Rine.equip(empty,rig,.62);
 assert.equal(empty.weapon,undefined);
 assert.ok(empty.nearArm[2]>.95);
});
