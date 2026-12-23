/* Private two-player prototype. MQTT over TLS transports only end-to-end encrypted
   game messages. The invite is a random AES key, never sent to the relay. */
(()=>{'use strict';
const urls={E:'wss://broker.emqx.io:8084/mqtt',H:'wss://broker.hivemq.com:8884/mqtt'};
const enc=new TextEncoder(),dec=new TextDecoder(),bytes=(...a)=>new Uint8Array(a);
const concat=(...xs)=>{let b=new Uint8Array(xs.reduce((n,x)=>n+x.length,0)),o=0;for(const x of xs){b.set(x,o);o+=x.length}return b};
const word=n=>bytes(n>>8,n&255),str=s=>{let b=enc.encode(s);return concat(word(b.length),b)};
const b64=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const un64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
function packet(type,body=bytes()){let n=body.length,a=[];do{let b=n%128;n=Math.floor(n/128);a.push(b|(n?128:0))}while(n);return concat(bytes(type,...a),body)}
class PartyRelay{
 constructor(onMessage,onStatus){this.onMessage=onMessage;this.onStatus=onStatus;this.closed=true;this.id=b64(crypto.getRandomValues(new Uint8Array(12)));this.seq=0}
 async start(role,code,provider='E'){
  this.close();this.role=role;this.closed=false;this.seq=0;this.id=b64(crypto.getRandomValues(new Uint8Array(12)));
  if(role==='host'){this.provider=provider;this.raw=crypto.getRandomValues(new Uint8Array(16));this.code=provider+'-'+b64(this.raw)}
  else{code=code.trim();if(!/^[EH]-[A-Za-z0-9_-]{22}$/.test(code))throw Error('招待コードの形式が違います');this.provider=code[0];this.raw=un64(code.slice(2));this.code=code}
  this.key=await crypto.subtle.importKey('raw',this.raw,'AES-GCM',false,['encrypt','decrypt']);
  const h=new Uint8Array(await crypto.subtle.digest('SHA-256',this.raw));
  this.topic='waka-paper-private-v1/'+b64(h.slice(0,18));this.inTopic=this.topic+'/'+(role==='host'?'guest':'host');this.outTopic=this.topic+'/'+role;
  await this.connect();return this.code
 }
 connect(){
  return new Promise((resolve,reject)=>{
   let ws;try{ws=new WebSocket(urls[this.provider],'mqtt')}catch(e){reject(e);return}
   this.ws=ws;this.ready=false;ws.binaryType='arraybuffer';let settled=false,buffer=bytes();
   const fail=msg=>{if(settled)return;settled=true;clearTimeout(timeout);reject(Error(msg))};
   const timeout=setTimeout(()=>{fail('中継サーバーに接続できません。別の中継を試してください');ws.close()},12000);
   ws.onopen=()=>{ws.send(packet(0x10,concat(str('MQTT'),bytes(4,2,0,30),str('waka-'+this.id))))};
   ws.onmessage=e=>{
    if(this.ws!==ws)return;
    buffer=concat(buffer,new Uint8Array(e.data));
    while(buffer.length>1){let pos=1,len=0,m=1,b;do{if(pos>=buffer.length)return;b=buffer[pos++];len+=(b&127)*m;m*=128;if(m>268435456){ws.close();return}}while(b&128);
     if(buffer.length<pos+len)return;let type=buffer[0]>>4,body=buffer.slice(pos,pos+len);buffer=buffer.slice(pos+len);
     if(type===2){if(body[1]!==0){fail('中継サーバーが接続を拒否しました');ws.close();return}ws.send(packet(0x82,concat(word(1),str(this.inTopic),bytes(0))))}
     else if(type===9){if(body[2]===128){fail('ルームの参加に失敗しました');ws.close();return}this.ready=true;settled=true;clearTimeout(timeout);this.onStatus('ready');resolve();clearInterval(this.ping);this.ping=setInterval(()=>{if(ws.readyState===1)ws.send(packet(0xc0))},15000)}
     else if(type===3){let n=(body[0]<<8)|body[1],topic=dec.decode(body.slice(2,2+n));if(topic===this.inTopic)this.receive(body.slice(2+n))}
    }
   };
   ws.onerror=()=>fail('中継サーバーに接続できません');
   ws.onclose=()=>{if(this.ws!==ws)return;clearInterval(this.ping);this.ready=false;fail('中継サーバーとの接続が切れました');if(!this.closed)this.onStatus('lost')}
  })
 }
 async receive(body){
  try{if(body.length<29||body.length>70000)return;const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:body.slice(0,12),additionalData:enc.encode(this.inTopic)},this.key,body.slice(12));
   const msg=JSON.parse(dec.decode(plain));if(typeof msg.id!=='string'||!Number.isSafeInteger(msg.seq)||msg.id===this.id)return;this.onMessage(msg)
  }catch(_){}
 }
 async send(data){
  const ws=this.ws;if(!this.ready||ws?.readyState!==1||ws.bufferedAmount>262144)return;
  try{const seq=++this.seq,nonce=crypto.getRandomValues(new Uint8Array(12)),plain=enc.encode(JSON.stringify({...data,id:this.id,seq}));if(plain.length>64000)return;
   const crypt=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce,additionalData:enc.encode(this.outTopic)},this.key,plain));
   if(this.ws===ws&&ws.readyState===1)ws.send(packet(0x30,concat(str(this.outTopic),nonce,crypt)))
  }catch(_){}
 }
 close(){this.closed=true;this.ready=false;clearInterval(this.ping);const ws=this.ws;this.ws=null;if(ws){try{if(ws.readyState===1)ws.send(packet(0xe0));ws.close()}catch(_){}}}
}
window.PartyRelay=PartyRelay;
})();
