const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=['sail-stats','otsu','travel-gear'].map(file=>fs.readFileSync(__dirname+'/../js/'+file+'.js','utf8')).join('\n');
const {gear,buy,prepare,charm,slotCount,setGem}=vm.runInNewContext(source+';({...TravelGear,slotCount,setGem})');
test('旧装備の番号と成長を一度だけ引き継ぐ',()=>{
 const p=prepare({rank:2,xp:50});
 prepare(p);
 assert.equal(p.xp,150);
 assert.equal(p.rank,3);
 assert.equal(gear(p,false,0,false).ids.join(), '1,2,3');
 assert.equal(gear(p,false,0,false).wear(4),false)
});
test('鍛冶屋の製作費、素材、付け替え、キャラごとの所持品',()=>{
 const p=prepare({lint:200,ore:1,forest:10});
 const shop=()=>gear(p,false,2,true);
 assert.equal(shop().wear(1),false);
 assert.equal(p.lint,200);
 p.ore=2;
 assert.ok(shop().wear(1));
 assert.equal(charm(p).atk,2);
 assert.equal(p.ore,0);
 assert.equal(p.lint,140);
 assert.ok(shop().wear(0));
 assert.equal(charm(p).atk,0);
 assert.ok(gear(p,false,2,false).wear(1));
 assert.equal(p.lint,140);
 assert.ok(shop().wear(2));
 assert.equal(charm(p).def,1);
 assert.equal(charm(p).atk,0);
 assert.equal(p.forest,8);
 assert.equal(gear(p,true,0,false).wear(1),false);
 assert.equal(gear(p,false,0,true).wear(4),false)
});
test('道具屋は所持上限と予算を超えて買えない',()=>{
 const p={lint:25,bread:94};
 assert.equal(buy(p,'herb',5),false);
 assert.equal(buy(p,'bread',10),false);
 assert.ok(buy(p,'bread',5));
 assert.equal(p.bread,99);assert.equal(p.lint,0);
 p.lint=100;assert.equal(buy(p,'bread',1),false)
});
test('木の剣は１枠、ほかは２枠。魔石を武器間で移せる',()=>{
 const p=prepare({rank:1,ownedWeapons:[1,2],coins:{山:0,雨:0}});
 assert.equal(slotCount(1),1);assert.equal(slotCount(2),2);
 assert.ok(setGem(p,'力',1));
 assert.equal(setGem(p,'技',1),false);
 assert.ok(setGem(p,'技',2));assert.ok(setGem(p,'力',2));
 assert.equal(p.gems.力,2);assert.equal(setGem(p,'塵',1),false)
});
test('墨のしずくをHP用の道具と別に購入し、所持上限を守る',()=>{
 const p={lint:80,herb:2,bread:1,inkDrop:94};
 assert.equal(buy(p,'inkDrop',5),true);
 assert.equal(buy(p,'inkDrop',1),false);
 assert.deepEqual(p,{lint:40,herb:2,bread:1,inkDrop:99})
});
