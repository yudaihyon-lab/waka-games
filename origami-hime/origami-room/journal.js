const Journal=(()=>{
 const checkpoint='origami-town-1',read=k=>{try{return JSON.parse(gameStore.getItem(k))}catch{return null}};
 const resume=$('#resumeTown'),button=$('#bookBtn');
 function valid(p){return p&&Number.isFinite(p.x)&&p.x>=70&&p.x<2304&&Number.isFinite(p.hour)&&p.hour>=0&&p.hour<24}
 // Only the live copy changes here. A bookmark still requires the player's action.
 function setOtsu(learned){
  const id='origami-hime-arena-v1',p=read(id)||{};
  p.otsuLearned=learned;
  if(learned)p.skillSlots=['乙',...(p.skillSlots||[]).filter(id=>id!=='乙')].slice(0,3);
  TravelGear.prepare(p);
  gameStore.setItem(id,JSON.stringify(p))
 }
 function ready(){rig=AshArmor.wear(rig,read('origami-hime-arena-v1')?.armor);resume.hidden=!valid(read(checkpoint))}
 function hideResume(){resume.hidden=true}
 function showTown(){
  hideResume();button.hidden=false;TravelBook.warm();
  const p=read('origami-hime-arena-v1')||{};
  adventureTime.moonStory(()=>WorldTime.darkness(p));
  Descent.companion(!!p.sail,p);
  let rank=p.rank||1;if(!p.economy&&[2,3].includes(rank))rank++;
  if(rank>1&&TravelGear.weapons[rank])img('../paper-girls-remake/art/weapons/weapon-'+rank+'.webp').then(Descent.equip).catch(console.warn)
 }
 resume.onclick=()=>{const p=read(checkpoint);if(valid(p)){if(p.room){adventureTime.restore((p.dayIndex||0)*24+p.hour);Journey.bedroom(p)}else{East.resumeTown(p);if(p.place)Journey.go(p.place)}}};
 let active=null;
 function field(label,options){
  active=TravelBook.open({...options,label,cloud:debugScene?null:CloudBookmark,done:more=>{active=null;options.done(more)},bookmark:()=>{
   const {dayIndex,hour}=adventureTime.read();
   options.commit();
   gameStore.setItem(checkpoint,JSON.stringify({dayIndex,hour,x:2110,place:options.place()}));
   return 'しおりを挟んだ。'+label+'から再開'
  }})
 }
 // The town has no field audio context. Only create the stream on demand.
 let boardTrack;
 function syncBoard(){
  if(!boardTrack)return;
  if(audioOn&&!document.hidden)boardTrack.play().catch(()=>{});
  else boardTrack.pause()
 }
 function boardMusic(open){
  if(open&&audioOn){
   boardTrack=new Audio('../paper-girls-remake/audio/sacred-board.mp3');
   boardTrack.volume=.2;boardTrack.loop=true;
   document.addEventListener('visibilitychange',syncBoard);syncBoard()
  }else{
   document.removeEventListener('visibilitychange',syncBoard);
   boardTrack?.pause();boardTrack=null
  }
 }
 function open(){
  if(active){active.close();return}
  if(button.hidden||!note.hidden||StreetLife.busy||Bakery.busy)return;
  key.clear();release();hallSound.walking(false);
  const id='origami-hime-arena-v1',profile=TravelGear.prepare(read(id)||{});
  const commit=()=>gameStore.setItem(id,JSON.stringify(profile));
  active=TravelBook.open({profile,rig,commit,boardMusic,cloud:debugScene?null:CloudBookmark,label:Descent.active?'パン屋通り':'アッシュの部屋',
   bookmark:()=>{
    const {dayIndex,hour}=adventureTime.read();
    commit();gameStore.setItem(checkpoint,JSON.stringify({room:!Descent.active,y,face,dayIndex,hour,x:Bakery.inside?774:x}));
    return Bakery.inside?'店先にしおりを挟んだ':'しおりを挟んだ'
   },
   done:()=>{
    active=null;key.clear();release();button.blur();
    rig=AshArmor.wear(rig,profile.armor);
    Descent.companion(!!profile.sail,profile);
    img(TravelBook.weapon(profile.rank)).then(Descent.equip).catch(console.warn)
   }
  })
 }
 button.onclick=open;
 return {field,open,ready,setOtsu,hideResume,showTown,get busy(){return !!active}}
})();
window.journalLoaded=true;prepareTitle();
