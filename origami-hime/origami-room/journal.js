const townGear={"weapons": [["木の剣", 20], ["鉄の剣", 27], ["森守の剣", 33], ["蒼晶の剣", 44], ["紅蓮の剣", 58], ["騎士の剣", 36], ["巨鉄の大剣", 48], ["銀翼の短剣", 25], ["花の剣", 32], ["星屑の剣", 52], ["黒曜の剣", 66], ["黄金の竜牙剣", 78]], "armors": [["旅人の服", 0], ["森の革鎧", 2], ["鉄の胸当て", 4], ["青晶の鎧", 7]], "mats": {"forest": "古木", "crystal": "青水晶", "ore": "鉄鉱石", "fang": "魔物の牙", "core": "ボスの核", "flame": "炎の結晶"}};
const Journal=(()=>{
 const checkpoint='origami-town-1',read=k=>{try{return JSON.parse(gameStore.getItem(k))}catch{return null}};
 const book=$('#journal'),resume=$('#resumeTown'),button=$('#bookBtn');
 function valid(p){return p&&Number.isFinite(p.x)&&p.x>=70&&p.x<2304&&Number.isFinite(p.hour)&&p.hour>=0&&p.hour<24}
 function ready(){rig=AshArmor.wear(rig,read('origami-hime-arena-v1')?.armor);resume.hidden=!valid(read(checkpoint))}
 function hideResume(){resume.hidden=true}
 function showTown(){
  hideResume();button.hidden=false;
  const p=read('origami-hime-arena-v1')||{};
  adventureTime.moonStory(()=>WorldTime.darkness(p));
  Descent.companion(!!p.sail,p);
  let rank=p.rank||1;if(!p.economy&&[2,3].includes(rank))rank++;
  if(rank>1&&townGear.weapons[rank-1])img('../paper-girls-remake/art/weapons/weapon-'+rank+'.webp').then(Descent.equip).catch(console.warn)
 }
 resume.onclick=()=>{const p=read(checkpoint);if(valid(p)){if(p.room){adventureTime.restore((p.dayIndex||0)*24+p.hour);Journey.bedroom()}else East.resumeTown(p)}};
 let trip=null;
 function field(label,done){
  const layer=document.createElement('div');
  layer.style.cssText='position:fixed;inset:0;z-index:10002;display:grid;place-items:center;background:#170f2299';
  const page=document.createElement('div');
  page.style.cssText='position:relative;container-type:inline-size;width:min(100vw,177.77dvh);aspect-ratio:16/9';
  trip={layer,done,parent:book.parentNode};
  document.body.append(layer);layer.append(page);page.append(book);
  open();
  $('#record').textContent=label+'　'+adventureTime.read().label;
  $('#fieldSave').hidden=false;
  $('#recordBtn').textContent='バッグ・その他';
  $('#closeBook').focus({preventScroll:true})
 }
 function close(more=false){
  book.hidden=true;key.clear();release();button.blur();
  if(trip){
   $('#fieldSave').hidden=true;
   const prev=trip;trip=null;prev.parent.append(book);prev.layer.remove();
   $('#recordBtn').textContent='ここにしおり';prev.done(more===true)
  }
 }
 function open(){
  if(button.hidden||!note.hidden||StreetLife.busy||Bakery.busy)return;
  if(!book.hidden){close();return}
  key.clear();release();hallSound.walking(false);
  const p=migrateGrowth(read('origami-hime-arena-v1')||{}),xp=p.xp||0,s=p.stats||{};
  let rank=p.rank||1;if(!p.economy&&[2,3].includes(rank))rank++;
  const [weapon,atk]=townGear.weapons[rank-1]||townGear.weapons[0];
  const toggle=$('#showSail'),face=$('#journal .cameo img'),sail=sailStats(p);
  toggle.hidden=!p.sail;
  let viewingSail=false,parts;
  const switchHero=()=>showHero(!viewingSail);
  function showHero(other){
   const exp=other?sail.exp:xp%150;
   face.alt=other?'セイル':'アッシュ';
   face.src=other?'../paper-girls-remake/art/sail-portrait.webp':'../paper-girls/assets/campaign/portrait_0.webp';
   toggle.textContent=other?'アッシュ':'セイル';
   $('#levelInfo').textContent='Lv. '+(other?sail.level:1+Math.floor(xp/150))+'　'+face.alt;
   $('#heroRole').textContent=other?'HP '+sail.maxHp+'　攻撃 '+sail.attack+'　防御 '+sail.defense:'月見城の姫';
   $('#expBar').value=exp;$('#expInfo').textContent='経験値　'+exp+' / 150';
   viewingSail=other;
   $('#journal .kit em').textContent=face.alt+'の装備';
   $('#swordName').textContent=other?sailAxes[p.sailAxe||0].name:weapon;
   for(const id of ['#prevArmor','#nextArmor','#wearArmor'])$(id).disabled=other;
   preview();
   toggle.onclick=switchHero
  }

  const view=$('#sideAsh').getContext('2d'),blade=new Image();
  view.clearRect(0,0,420,360);
  const equip=$('#wearArmor');
  let selected=p.armor||0,unlocked=Math.max(selected,p.armorUnlocked||0);
  function preview(){
   view.clearRect(0,0,420,360);
   if(viewingSail){
    $('#armorName').textContent=sailCoats[p.sailArmor||0].name;
    $('#fightInfo').textContent='攻撃 '+sail.attack+'　防御 '+sail.defense;
    equip.textContent='装備中';
    if(parts)drawSail(view,...parts,180,319,.72,1,1,0,true,false,0,0,false,SailSkin,false,p);
    return
   }
   const [armor,def]=townGear.armors[selected];
   $('#armorName').textContent=armor;
   $('#fightInfo').textContent='攻撃 '+(atk+(s.power||0))+'　 防御 '+(def+Math.floor((s.guard||0)/3));
   equip.disabled=selected=== (p.armor||0)||selected>unlocked;
   equip.textContent=selected>unlocked?'試着中・未製作':equip.disabled?'装備中':'装備する';
   if(!blade.naturalWidth)return;

   view.clearRect(0,0,420,360);
   glow(view,181,319,110,17,'95,51,25',.48);
   R.draw(view,AshArmor.wear(rig,selected),{x:181,y:319,dir:1,scale:.74,mode:'idle',idleTime:1,phase:0,speed:0,weapon:blade})
  };
  $('#prevArmor').onclick=()=>{selected=(selected+3)%4;preview()};
  $('#nextArmor').onclick=()=>{selected=(selected+1)%4;preview()};
  equip.onclick=()=>{
   if(selected>unlocked)return;
   const latest=read('origami-hime-arena-v1');
   if(!latest||selected>Math.max(latest.armor||0,latest.armorUnlocked||0))return;
   latest.armorUnlocked=Math.max(latest.armor||0,latest.armorUnlocked||0);
   latest.armor=selected;
   try{gameStore.setItem('origami-hime-arena-v1',JSON.stringify(latest))}
   catch{equip.textContent='保存できません';return}
   p.armor=selected;rig=AshArmor.wear(rig,selected);preview()
  };
  blade.onload=preview;showHero(false);
  if(p.sail)Promise.all(['sail-rig.webp','sail-limbs-fast.webp','sail-grip-fast.webp'].map(name=>img('../paper-girls-remake/art/'+name)))
   .then(images=>{parts=images;if(viewingSail&&toggle.onclick===switchHero)preview()}).catch(console.warn);

  blade.src=rank>1?'../paper-girls-remake/art/weapons/weapon-'+rank+'.webp':'../paper-girls/assets/campaign/sword.webp';
  $('#growth').textContent=['力','守り','精神','俊敏'].map((k,i)=>k+' '+(s[['power','guard','spirit','agility'][i]]||0)).join('　');
  $('#coins').textContent=(p.lint||0)+' リント';
  $('#rolls').textContent='くるみパン ×'+(p.bread||0);
  $('#supplies').replaceChildren(...Object.entries({...townGear.mats,herb:'薬草'}).map(([k,v],j)=>{
   const row=document.createElement('span'),icon=document.createElement('i'),n=j+2;
   icon.style.backgroundPosition=(n%4*100/3)+'% '+(n<4?0:100)+'%';
   if(k==='herb'){icon.style.background='none';icon.textContent='🌿'}
   row.append(icon,v+' × '+(p[k]||0));return row
  }));
  $('#record').textContent=(Descent.active?'パン屋通り　':'アッシュの部屋　')+adventureTime.read().label+(Bakery.inside?'　店先に記録します':'');
  book.hidden=false
 }
 $('#fishOpen').onclick=()=>{
  const key='origami-hime-arena-v1',p=read(key)||{};
  FishBook.open(p,()=>gameStore.setItem(key,JSON.stringify(p)))
 };
 $('#fieldSave').onclick=()=>{
  const {dayIndex,hour}=adventureTime.read();
  try{
   gameStore.setItem(checkpoint,JSON.stringify({dayIndex,hour,x:2110}));
   $('#record').textContent='しおりを挟んだ。パン屋通りの東口から再開'
  }catch{$('#record').textContent='記録できませんでした。'}
 };
 $('#recordBtn').onclick=()=>{
  if(trip)return close(true);
  const state=adventureTime.read();
  try{gameStore.setItem(checkpoint,JSON.stringify({room:!Descent.active,dayIndex:state.dayIndex,hour:state.hour,x:Bakery.inside?774:x}));$('#record').textContent='しおりを挟んだ。　'+(Descent.active?'パン屋通り　':'アッシュの部屋　')+state.label}
  catch{$('#record').textContent='記録できませんでした。'}
 };
 $('#closeBook').onclick=close;button.onclick=open;
 return {field,open,ready,hideResume,showTown,get busy(){return !book.hidden}}
})();
window.journalLoaded=true;prepareTitle();

