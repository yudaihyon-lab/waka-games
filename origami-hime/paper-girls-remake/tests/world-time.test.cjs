const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../../origami-room/world-time.js'),'utf8');
const world=vm.runInNewContext(source+';WorldTime');
const geometry={width:1280,left:395,right:885,peak:136,horizon:296,radius:36,moon:{}};

function render(hour,sky){
 const bodies=[];
 const context={
  save(){},restore(){},beginPath(){},clip(){},fillRect(){},
  createLinearGradient:()=>({addColorStop(){}}),
  createRadialGradient:()=>({addColorStop(){}}),
  arc(x,y){bodies.push({x,y})},
  drawImage(){bodies.at(-1).body='moon'},
  fill(){bodies.at(-1).body='sun'}
 };
 sky(context,{hour},geometry,0);
 return bodies;
}
test('painted sky and castle street share a single celestial track over a full day',()=>{
 for(let minute=0;minute<1440;minute++){
  const hour=minute/60;
  const bodies=render(hour,world.celestial);
  assert.deepEqual(bodies,render(hour,world.sky));
  // The moon fades out together with the stars for two minutes at twilight.
  if((minute>=358&&minute<=360)||(minute>=1080&&minute<=1082))assert.equal(bodies.length,0);
  else{
   assert.equal(bodies.length,1);
   assert.equal(bodies[0].body,hour<6||hour>=18?'moon':'sun');
  }
 }
 for(const h of [12,0]){
  const [before,peak,after]=[h+21,h,h+3].map(t=>render(t%24,world.celestial)[0]);
  assert.equal(peak.y,geometry.peak);
  assert.ok(before.y>peak.y&&after.y>peak.y);
  assert.ok(before.x<peak.x&&peak.x<after.x);
 }
});
