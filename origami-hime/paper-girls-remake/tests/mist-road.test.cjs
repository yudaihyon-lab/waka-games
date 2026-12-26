const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

const read=file=>readFileSync(join(__dirname,file),'utf8');
const arena=read('../js/arena02.js');
function section(start,end){
 const a=arena.indexOf(start),b=arena.indexOf(end,a);
 assert.ok(a>=0&&b>a,start);
 return arena.slice(a,b);
}

test('スミの同行・預かりを通常セーブから復元し、確認用シーンでは上書きしない',()=>{
 const data=new Map();
 const localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
 const noop=()=>{};
 function load(search=''){
  const buttons={};
  const profile=vm.runInNewContext([
   read('../../scene-store.js'),
   section('const saveKey=', 'migrateGrowth(profile)'),
   section('const save=()=>','const weapons='),
   section('function petShop()', 'function followCat('),
   'petShop(); ({profile,mark:()=>gameStore.setItem("origami-town-1",JSON.stringify({hour:9,x:2100}))})'
  ].join('\n'),{window:{localStorage},location:{search},URLSearchParams,
   modal:noop,drawTownCat:noop,close:noop,notice:noop,$:()=>({getContext:noop}),
   button:(id,fn)=>buttons[id]=fn});
  return {...profile,toggle:buttons.takeCat};
 }
 const first=load();
 first.profile.rootStory={room:1,x:270};
 first.toggle();
 assert.ok(!load().profile.townCat);
 first.mark();
 const second=load();
 assert.equal(second.profile.townCat,true);
 second.toggle();
 assert.equal(load().profile.townCat,true);
 second.mark();
 const preview=load('?scene=root0&fork=1');
 preview.toggle();preview.mark();
 assert.equal(load().profile.townCat,false);
 assert.equal(load().profile.rootStory.room,1);
});

test('三叉路でスミがアッシュの前後を通ると足元順に描画する',()=>{
 const order=[],noop=()=>{};
 const p={x:640,z:512};
 const draw=vm.runInNewContext(section('function drawFork(){','function mistStreet(')+'\ndrawFork',{
  p,buddy:null,c:{drawImage:noop},A:{},W:1280,H:720,mistLight:noop,
  followCat:()=>({x:620,z:480}),drawPet:()=>order.push('cat'),ellipse:noop,
  fieldLight:noop,SceneLight:{actor:()=>order.push('ash')}
 });
 draw();
 p.z=490;
 draw();
 assert.deepEqual(order,['cat','ash','ash','cat']);
});

test('木霊の木道は敵の配置も剣の操作もない',()=>{
 const lane=vm.runInNewContext(section(' const laneEnemies='," const sword=document.createElement")+
  '({laneEnemies,danger})',{room:1,live:()=>true});
 assert.equal(lane.laneEnemies[1],undefined);
 assert.equal(lane.danger(),false)
});
