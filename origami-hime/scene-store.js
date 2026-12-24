// Each scene runs with an empty, disposable save. Normal play keeps browser persistence.
const sceneParams=new URLSearchParams(location.search);
const debugScene=sceneParams.get('scene');
const gameStore=(()=>{
 if(!debugScene)return {
  getItem:k=>window.localStorage.getItem(k),
  setItem:(k,v)=>window.localStorage.setItem(k,v),
  removeItem:k=>window.localStorage.removeItem(k)
 };
 const data=new Map();
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}
})();
