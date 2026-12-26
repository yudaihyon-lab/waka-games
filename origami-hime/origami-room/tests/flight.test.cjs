const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync(require.resolve('../op-flight/flight.js'),'utf8');

function createFilm(fail){
 const requests=[];
 class Image{
  decode(){
   requests.push(this.src);
   return this.src===fail?Promise.reject(new Error(this.src)):Promise.resolve()
  }
 }
 const flight=vm.runInNewContext(source+'\nMorningFlight',{Image});
 return {film:flight({getContext:()=>({})}),requests}
}

test('only decode the current cut and the next, including the two-layer spring transition',async()=>{
 const {film,requests}=createFilm();
 await film.prepare(0);
 assert.deepEqual(requests,['fold.webp','window.webp']);
 assert.equal(film.prepare(3),null);
 await film.prepare(4.15);
 assert.deepEqual(requests,['fold.webp','window.webp','market.webp']);
 requests.length=0;
 await film.prepare(37);
 assert.deepEqual(requests,['fire.webp','dry.webp','bloom.webp']);
 await film.prepare(43);
 assert.equal(requests.at(-1),'crown.webp')
});

test('a late start and the text interlude skip earlier pictures',async()=>{
 const {film,requests}=createFilm();
 await film.prepare(62);
 await film.prepare(68);
 assert.deepEqual(requests,['rabbit.webp','sisters.webp']);
 await film.prepare(94);
 assert.equal(requests.at(-1),'night.webp')
});

test('a failed prefetch is surfaced when its cut is reached',async()=>{
 const {film}=createFilm('window.webp');
 await film.prepare(0);
 await assert.rejects(film.prepare(4.15),/window.webp/)
});
