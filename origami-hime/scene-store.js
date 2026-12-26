// A preview never touches the player's bookmark. The field and town share one
// working copy; only an explicit bookmark writes the whole adventure to disk.
const sceneParams=new URLSearchParams(location.search);
const debugScene=sceneParams.get('scene');
const gameStore=(()=>{
 if(sceneParams.get('via')==='town'&&window.parent&&window.parent!==window){
  try{if(window.parent.Journey?.store)return window.parent.Journey.store}catch{}
 }
 const arena='origami-hime-arena-v1',bookmark='origami-town-1',data=new Map();
 const disk=debugScene?{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}:{
  getItem:k=>window.localStorage.getItem(k),
  setItem:(k,v)=>window.localStorage.setItem(k,v),
  removeItem:k=>window.localStorage.removeItem(k)
 };
 let current,imported;
 function profile(){
  if(current===undefined){
   const mark=JSON.parse(disk.getItem(bookmark)||'null');
   current=mark&&'arena' in mark?mark.arena:disk.getItem(arena)
  }
  return current
 }
 return {
  loadBookmark(value){
   current=value.arena??null;
   imported=JSON.stringify(value)
  },
  getItem:k=>k===arena?profile():k===bookmark&&imported?imported:disk.getItem(k),
  setItem(k,v){
   if(k===arena){current=String(v);return}
   if(k===bookmark)v=JSON.stringify({...JSON.parse(v),arena:profile()});
   disk.setItem(k,v);if(k===bookmark)imported=null
  },
  removeItem(k){
   if(k!==arena)return disk.removeItem(k);
   current=null;imported=null;disk.removeItem(arena);disk.removeItem(bookmark)
  }
 }
})();
