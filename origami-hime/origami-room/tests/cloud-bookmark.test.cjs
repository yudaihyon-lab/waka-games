const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),crypto=require('node:crypto').webcrypto;
const source=fs.readFileSync(require.resolve('../cloud-bookmark.js'),'utf8');
const storeSource=fs.readFileSync(require.resolve('../../scene-store.js'),'utf8');
const mark='origami-town-1',arena='origami-hime-arena-v1';
function browser(disk,fetch){
 const localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
 return vm.runInNewContext(storeSource+'\n'+source.replace('return {show,sync','return {local,derive,request,show,sync')+';({gameStore,...CloudBookmark})',
  {window:{localStorage},location:{search:''},URLSearchParams,TextEncoder,TextDecoder,crypto,btoa,atob,fetch,AbortController,setTimeout,clearTimeout});
}
test('既存のしおりを暗号化し、別のブラウザで復元する。古い端末では上書きしない',async()=>{
 const records=new Map();
 const api=async(url,opts)=>{
  const {action,account,proof,revision,payload}=JSON.parse(opts.body),old=records.get(account);
  const reply=(status,result)=>({status,ok:status===200,json:async()=>result});
  if(action==='create'&&old)return reply(409);
  if(action!=='create'&&proof!==old?.proof)return reply(401);
  if(action==='read')return reply(200,old);
  if(action==='write'&&revision!==old.revision)return reply(409);
  const value={proof,payload,revision:(revision||0)+1};records.set(account,value);return reply(200,value)
 };
 const disk=new Map([[mark,'{"x":950,"hour":21}'],[arena,'{"lint":18,"riverRecords":{"2":61}}']]);
 const a=browser(disk,api),b=browser(new Map(),api),password='local-test-only-012345';
 const first=await a.derive('アッシュ',password),second=await b.derive('アッシュ',password);
 await a.request(first,'create',JSON.stringify(a.local()));
 assert.ok(!records.get(first.account).payload.includes('riverRecords'));
 await assert.rejects(b.request(await b.derive('アッシュ',password+'x'),'read'),/違います/);
 const imported=await b.request(second,'read');
 b.gameStore.loadBookmark(imported);
 assert.equal(b.gameStore.getItem(arena),disk.get(arena));
 b.gameStore.setItem(arena,'{"lint":99}');
 assert.equal(JSON.parse(b.local().arena).lint,18);
 b.gameStore.setItem(mark,JSON.stringify({x:2110,hour:23,place:{kind:'wood',area:5,x:840,z:510}}));
 await b.request(second,'write',JSON.stringify(b.local()));
 await assert.rejects(a.request(first,'write',JSON.stringify(a.local())),/上書き/);
 const newest=await a.request(first,'read');
 assert.equal(newest.place.area,5);assert.equal(JSON.parse(newest.arena).lint,99);
 assert.equal(JSON.parse(disk.get(mark)).x,950);
});
