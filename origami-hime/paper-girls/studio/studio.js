'use strict';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const {clips,groups,sample}=AshAct,rigs=new Map();
let clip=clips[0],actor='adventurer',t=0,last=0,playing=true,loop=true,dir=1,zoom=false;
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const mk=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
function pressed(el,b){el.setAttribute('aria-pressed',String(b))}
function run(b){playing=b;$('play').textContent=b?'一時停止':'▶ 再生'}
function start(){t=0;run(true)}
function choose(item){
 clip=item;start();$('group').textContent=item.group;$('label').textContent=item.name;
 $('end').textContent=item.duration.toFixed(2);$('seek').max=Math.round(item.duration*1000);
 document.querySelectorAll('nav button').forEach(b=>pressed(b,b.textContent===clip.group));
 $('list').replaceChildren(...clips.filter(k=>k.group===item.group).map(k=>{
  const b=document.createElement('button');b.textContent=k.name;pressed(b,k===item);b.onclick=()=>choose(k);return b
 }));
}
for(const name of groups){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(clips.find(c=>c.group===name));document.querySelector('nav').append(b)
}
for(const c of PAPER_GIRLS)$('actor').add(new Option(c.id==='adventurer'?'アッシュ':c.name,c.id));
async function change(){
 const id=actor=$('actor').value;
 $('faceMenu').hidden=id!=='adventurer';
 $('note').textContent='読み込み中…';
 try{
  if(!rigs.has(id)){
   const [r]=await PaperGirlsRig.load(PAPER_GIRLS.filter(c=>c.id===id),img,mk,'../assets');
   rigs.set(id,r)
  }
  if(id===actor){$('note').textContent=id==='adventurer'?'':'表情の変化はアッシュ専用です。体の動きを確認できます。';start()}
 }catch{$('note').textContent='読み込めませんでした。キャラを選び直してください。'}
}
$('actor').onchange=change;
$('restart').onclick=()=>{t=0;run(true)};
$('play').onclick=()=>{if(t>=clip.duration)t=0;run(!playing)};
$('seek').oninput=e=>{run(false);t=e.target.value/1000};
$('step').onclick=()=>{run(false);t=t>=clip.duration?0:Math.min(t+1/30,clip.duration)};
$('loop').onclick=()=>pressed($('loop'),loop=!loop);
$('flip').onclick=()=>{dir*=-1;pressed($('flip'),dir<0)};
$('zoom').onclick=()=>{zoom=!zoom;$('zoom').textContent=zoom?'全身に戻す':'顔に寄る';pressed($('zoom'),zoom)};
function ellipse(x,y,w,h,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
}
function render(ms){
 const dt=Math.min(.07,(ms-last)/1000);last=ms;
 const rig=rigs.get(actor);
 if(playing&&rig){
  t+=dt*Number($('rate').value);
  if(t>=clip.duration){if(loop){t%=clip.duration;if(clip.id==='turn'){dir*=-1;pressed($('flip'),dir<0)}}else{t=clip.duration;run(false)}}
 }
 const msValue=Math.round(t*1000);
 if(+$('seek').value!==msValue)$('seek').value=msValue;
 $('now').textContent=t.toFixed(2);
 ctx.clearRect(0,0,1200,760);
 for(let i=1;i<57;i++)ellipse(i*337%1200,i*253%582,1+i%3,1+i%3,'#ffdf9c55');
 ctx.strokeStyle='#ffdea147';ctx.lineWidth=2;
 for(const r of [279,288]){
  ctx.beginPath();ctx.arc(600,350,r,Math.PI,Math.PI*2);ctx.stroke()
 }
 if(rig){
  const o=sample(clip.id,t,actor),s=zoom?2.65:clip.id==='jump'?1.09:1.34;
  const y=zoom?1100+o.lift*s:655;
  if(!zoom){
   ellipse(600,655,398,68,'#201b354d');ctx.stroke();ellipse(600,655,345,56,'#efc48510');ctx.stroke();
   ellipse(600,655,126-o.lift*.3,19,'#140f2480')
  }
  if(actor==='adventurer'&&$('face').value!=='auto')o.facePaint=AshAct.expression($('face').value);
  PaperGirlsRig.draw(ctx,rig,{...o,x:600+dir*o.offset*s,y:y-o.lift*s,scale:s,dir:dir*o.facing})
 }
 requestAnimationFrame(render)
}
const params=new URLSearchParams(location.search);
if(PAPER_GIRLS.some(c=>c.id===params.get('actor')))$('actor').value=params.get('actor');
choose(clips.find(c=>c.id===params.get('act'))||clip);change();requestAnimationFrame(render)
