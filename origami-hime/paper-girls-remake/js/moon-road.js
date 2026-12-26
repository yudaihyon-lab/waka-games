// Story beats are committed only after the last line. Reloading can replay an unfinished scene.
function moonRoad(profile,save,resetInput,readTime){
 const paperTalk=[
  ['セイル','47回も折るとありゃ、大分デカくねえとなあ。',undefined,'think'],
  ['アッシュ','でも私、そんな紙持ってないよ。',undefined,'unsure'],
  ['セイル','紙って何から作るか知ってるか？　お嬢。',undefined,'kind'],
  ['アッシュ','木でしょ。'],
  ['セイル','だな。じゃあよ、でけえ木がありゃあ、でけえ紙も作れるんじゃねえか？',undefined,'grin'],
  ['アッシュ','え？　そういうもん？',undefined,'unsure'],
  ['セイル','そういうもんだろ？',undefined,'grin'],
  ['セイル','村を出るとデケェ木が見える。城から見えてたろ？'],
  ['セイル','そこに行きゃあ何かわかるんじゃねえか？',undefined,'kind'],
  ['アッシュ','そうだね、行ってみよう',undefined,'joy']
 ];
 const trailArt=new Image();
 function prepareTrail(){
  const {hour,warm}=readTime(),night=hour>=18||hour<6;
  const src=night?'art/trail-night.webp':'art/trail-day.webp';
  if(trailArt.getAttribute('src')!==src)trailArt.src=src;
  dialog.style.setProperty('--trail-art','url("'+src+'")');
  dialog.style.setProperty('--trail-warm',String(warm*.3))
 }
 const dialog=document.createElement('dialog');
 dialog.id='moonRoad';
 dialog.innerHTML='<button class="page"><span class="paper"><b></b><span></span><small></small></span></button>';
 document.body.append(dialog);
 const page=dialog.firstChild;
 // Keep the native dialogue button for touch, keyboard and screen readers.
 // The speaker's renderer supplies the same stage anchor as its character.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let expression=null,sailFace='normal';
 let beat='',speaker='',motion='',started=0,anchor='';
 function actor(g,role,x,y,height){
  if(!dialog.open||speaker!==role||dialog.dataset.cut)return;
  const key=x+':'+y;
  if(anchor!==key){
   anchor=key;
   page.style.setProperty('--tip',(x/12.8-Math.min(42,Math.max(2,x/12.8-28))-2.5)+'cqw');
   page.style.setProperty('--ax',x/12.8+'%');
   page.style.setProperty('--ay',(y-height)/7.2+'%');
  }
  if(role==='fox')return;
  if(role==='ash'){
   const sec=(performance.now()-started)/1000;
   const pose=reduced.matches?{}:AshAct.sample(motion,Math.min(sec,2.9));
   const lift=pose.lift||0;
   g.translate(0,(pose.sink||0)-(dialog.dataset.place==='guild'?0:lift*.41));
   return {...pose,facePaint:expression||pose.facePaint}
  }
  const u=(performance.now()-started)/620;
  if(reduced.matches||u>=1)return;
  const pulse=Math.sin(Math.PI*u),jump=motion==='jump'?19*pulse:motion==='laugh'?9*Math.abs(Math.sin(3*Math.PI*u)):0;
  const tilt=motion==='think'?.065*pulse:motion==='nod'?.035*Math.sin(2*Math.PI*u):0;
  g.translate(x,y-jump);g.rotate(tilt);g.scale(1,1-(motion==='nod'?.04:motion==='think'?.018:0)*pulse);g.translate(-x,-y)
 }
 let advance;
 dialog.oncancel=e=>e.preventDefault();
 dialog.onkeydown=e=>{
  e.stopPropagation();
  if(['Space','Enter','KeyE','ArrowRight'].includes(e.code)){
   e.preventDefault();if(!e.repeat)advance()
  }
 };
 page.onclick=()=>advance();
 function scene(place,lines,done,before){
  if(lines.some(line=>line[0]==='アッシュ'))AshAct.prepareFaces();
  resetInput();
  if(place==='guild'||place==='live')SailFaces.prepare();
  let i=0,closing=false,waiting=!!before;
  function show(){
   const [name,text,art=place]=lines[i];
   beat=lines[i][5]||'';
   dialog.dataset.cut=['memory','seal','letter'].includes(beat)?beat:['wheel','retort'].includes(beat)?'wheel':'';
   dialog.dataset.beat=beat;
   if(dialog.dataset.cut){
    dialog.dataset.plate=dialog.dataset.cut;
    if(beat==='seal'||beat==='letter'){
     const light=readTime();
     page.style.setProperty('--letter-night',1-light.day);
     page.style.setProperty('--letter-dusk',light.warm)
    }
    const left=name==='セイル';
    page.style.setProperty('--ax',left?'9%':'70%');
    page.style.setProperty('--tip',left?'5cqw':'9cqw');
    page.style.setProperty('--ay',left||beat==='memory'?'94%':'46%')
   }
   dialog.dataset.place=place;dialog.dataset.pose=art;
   dialog.className=place==='guild'||place==='hill'?'live':art;
   speaker=name==='アッシュ'?'ash':/^(隣の男|セイル)$/.test(name)?'sail':
    name==='キツネ団長'?'fox':name==='魔術師ミナモ'?'minamo':
    /(?:トワ|リネ|チコ|ニコ)$/.test(name)?'npc':'';
   dialog.classList.toggle('speech',!!speaker&&place!=='trail');
   dialog.dataset.who=speaker;
   started=performance.now();anchor='';
   motion=art==='laugh'||/ふふっ|ガハハ/.test(text)?'laugh':
    /えっ|！？|うわっ|動いた！|おかえり！/.test(text)?'jump':
    /…|？/.test(text)?'think':'nod';
   // The optional fifth cue lets Sail react while another character speaks.
   sailFace=lines[i][4]||(speaker==='sail'?(lines[i][3]||({laugh:'laugh',kind:'kind'})[art]||'normal'):'normal');
   if(speaker==='sail'&&sailFace==='shock')motion='jump';
   if(speaker==='ash'){
    motion=lines[i][3]||({jump:'shock',laugh:'joy',think:'tilt'})[motion]||motion;
    expression=AshAct.expression(motion)
   }
   page.firstChild.children[0].textContent=name;
   page.firstChild.children[1].textContent=text;
   page.firstChild.children[2].textContent=beat==='seal'?'封を開く　◆':i+1===lines.length?place==='guild'?'席を立つ　◆':'進む　◆':'次へ　›'
  }
  advance=async()=>{
   if(waiting||closing||!dialog.open)return;
   const delay={seal:450,letter:900,hammer:2100,retort:1150,sink:550}[beat]||0;
   if(performance.now()-started<Math.max(delay,before&&i===0?800:0))return;
   if(++i<lines.length)return show();
   closing=true;
   await dialog.animate([{opacity:1},{opacity:0}],{duration:place==='trail'?800:350,easing:'ease-in-out'}).finished;
   dialog.close();delete dialog.dataset.plate;resetInput();done()
  };
  if(before){
   // Keep the modal input lock and live actors, but no speaker or bubble.
   beat=speaker='';sailFace='normal';dialog.dataset.cut='';
   dialog.className=place;page.style.visibility='hidden';dialog.showModal();
   Promise.resolve().then(before).finally(()=>{
    show();page.style.visibility='';waiting=false
   });
   return
  }
  show();dialog.showModal();dialog.animate([{opacity:0},{opacity:1}],{duration:1000,easing:"ease-out"})
 }
 return {
  actor,paperTalk,
  get beat(){return dialog.open?beat:''},
  get seconds(){return (performance.now()-started)/1000},
  get npcTalking(){return dialog.open&&speaker==='npc'},
  get sailFace(){return dialog.open?sailFace:'normal'},
  minamo(done){scene('minamo',[['魔術師ミナモ','ひひっ。どの川の扉をくぐっても、行き着く水槽はひとつ。おぬしが釣った魚どもが待っておるぞ']],done)},
  rootScene(lines,done,before){scene('live',lines,done,before)},
  prepareTrail,
  intro(done){
   prepareTrail();
   scene('trail',[
    ['アッシュ','……とは言ったものの。月って、どうやって行けばいいんだろう？'],
    ['森の道しるべ','木漏れ日の広場を抜け、月見の丘へ。ここは、王国でいちばん月に近い場所。'],
    ['アッシュ','いちばん、近い……。よし。まず、そこまで行ってみよう。']
   ],()=>{profile.moonTrail=true;save();done()})
  },
  hill(done){
   if(!profile.fieldClears[0][0])return;
   scene('hill',[
    ['月見の丘　夜','雲の下で、月見城の灯りが針の先ほどに揺れている。'],
    ['アッシュ','はぁ、はぁ……。着いたよ。ほら、お月さま……'],
    ['アッシュ','……あれ？',undefined,'shock'],
    ['アッシュ','お城の窓から見たのと、おんなじ大きさだ。'],
    ['アッシュ','月って……こんなに遠いんだ。',undefined,'sad'],
    ['アッシュ','……どうしよう。届けるって、約束しちゃったのに。',undefined,'unsure']
   ],done)
  },
  rest(done){
   scene('guild',[['隣の男','月見の丘かい？　森の広場を抜けた先だ。ここでひと息ついていきな。',undefined,'kind']],done)
  },
  guild(done){
   if(!profile.sawMoon)return;
   scene('guild',[
    ['リーフ村　冒険者ギルド','カウンターに腰掛けて、冷めたスープをもう何周もかき回していた。'],
    ['隣の男','どーした、ねえちゃん！　さっきから芋が目ぇ回してるぞ。',undefined,'grin'],
    ['アッシュ','……月に行きたくて。',undefined,'shy','shock'],
    ['隣の男','月！？　ガハハハ！','laugh'],
    ['隣の男','あんな遠くまで行くのか！？　どうやって！',undefined,'shock'],
    ['アッシュ','紙をね、47回折ると届くんだって。',undefined,'offer'],
    ['隣の男','はあ！　そりゃあ、相当でかい紙が要るわなあ！',undefined,'grin'],
    ['アッシュ','……そうだね。'],
    ['リーフ村　冒険者ギルド','男がジョッキを置いた。しばらく、薪のはぜる音だけがした。'],
    ['隣の男','……ねえちゃん、月見城の姫さんだろ？',undefined,'think'],
    ['アッシュ','えっ！？　知ってたの！？',undefined,'shock','grin'],
    ['隣の男','紙しか折れねえボンクラ姫って、有名さ。'],
    ['アッシュ','…………。',undefined,'sad','worry'],
    ['隣の男','でもよ、こうして話してみると、分かるもんだな。',undefined,'think'],
    ['アッシュ','……なにが？'],
    ['隣の男','まっすぐな目してやがる。','kind'],
    ['アッシュ','え？'],
    ['隣の男','おっちゃんが協力してやるよ。',undefined,'grin'],
    ['アッシュ','……月まで？'],
    ['セイル','おう。セイルだ。地図なら任せな。……まず、このカウンター、端まで何枚分だ？',undefined,'grin'],
    ['アッシュ','ふふっ。……紙、広げていい？'],
    ['仲間になった！','旅の案内人　セイル　◆　ひとりで遊ぶときはセイルが同行し、近くの魔物と斧で戦う。毎戦、回復薬も１個追加。','sail'],
    ...paperTalk
   ],()=>{profile.sail=true;profile.rootStory.paperTalk=true;save();done()})
  },
  companion(done){
   scene('sail',[['旅の案内人　セイル','「でかい紙だって？　つなぎゃいいだろ。地図だってそうするぜ」　◆　ひとりで遊ぶときに同行・自動戦闘・回復薬＋１']],done)
  }
 }
}
