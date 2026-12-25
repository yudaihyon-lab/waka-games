// Story beats are committed only after the last line. Reloading can replay an unfinished scene.
function moonRoad(profile,save,resetInput,readTime){
 const paperTalk=[
  ['セイル','47回も折るとありゃ、大分デカくねえとなあ。'],
  ['アッシュ','でも私、そんな紙持ってないよ。'],
  ['セイル','紙って何から作るか知ってるか？　お嬢。'],
  ['アッシュ','木でしょ。'],
  ['セイル','だな。じゃあよ、でけえ木がありゃあ、でけえ紙も作れるんじゃねえか？'],
  ['アッシュ','え？　そういうもん？'],
  ['セイル','そういうもんだろ？'],
  ['リーフ村　夜更けのギルド','二人の紙はカウンターの端まで来た。セイルは裏に地図を描き、ビールの染みをぐるっと囲んだ。'],
  ['セイル','こいつが森の大樹だ。まずは、ふもとの紙すきの町へ行こうや。'],
  ['アッシュ','……ちょっと待って。染み、大きくなってるよ！'],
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
 dialog.innerHTML='<button class="page"><b></b><span></span><small></small></button>';
 document.body.append(dialog);
 const page=dialog.firstChild;
 let advance;
 dialog.oncancel=e=>e.preventDefault();
 dialog.onkeydown=e=>{
  e.stopPropagation();
  if(['Space','Enter','KeyE','ArrowRight'].includes(e.code)){
   e.preventDefault();if(!e.repeat)advance()
  }
 };
 page.onclick=()=>advance();
 function scene(place,lines,done){
  resetInput();
  let i=0,closing=false;
  function show(){
   const [name,text,art=place]=lines[i];
   dialog.dataset.pose=art;
   dialog.className=place==='guild'||place==='hill'?'live':art;
   page.children[0].textContent=name;
   page.children[1].textContent=text;
   page.children[2].textContent=i+1===lines.length?place==='guild'?'席を立つ　◆':'進む　◆':'次へ　›'
  }
  advance=async()=>{
   if(closing||!dialog.open)return;
   if(++i<lines.length)return show();
   closing=true;
   await dialog.animate([{opacity:1},{opacity:0}],{duration:place==='trail'?800:350,easing:'ease-in-out'}).finished;
   dialog.close();resetInput();done()
  };
  show();dialog.showModal();dialog.animate([{opacity:0},{opacity:1}],{duration:1000,easing:"ease-out"})
 }
 return {
  paperTalk,
  rootScene(lines,done){scene('live',lines,done)},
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
    ['アッシュ','……あれ？'],
    ['アッシュ','お城の窓から見たのと、おんなじ大きさだ。'],
    ['アッシュ','月って……こんなに遠いんだ。'],
    ['アッシュ','……どうしよう。届けるって、約束しちゃったのに。']
   ],done)
  },
  rest(done){
   scene('guild',[['隣の男','月見の丘かい？　森の広場を抜けた先だ。ここでひと息ついていきな。']],done)
  },
  guild(done){
   if(!profile.sawMoon)return;
   scene('guild',[
    ['リーフ村　冒険者ギルド','カウンターに腰掛けて、冷めたスープをもう何周もかき回していた。'],
    ['隣の男','どーした、ねえちゃん！　さっきから芋が目ぇ回してるぞ。'],
    ['アッシュ','……月に行きたくて。'],
    ['隣の男','月！？　ガハハハ！','laugh'],
    ['隣の男','あんな遠くまで行くのか！？　どうやって！'],
    ['アッシュ','紙をね、47回折ると届くんだって。'],
    ['隣の男','はあ！　そりゃあ、相当でかい紙が要るわなあ！'],
    ['アッシュ','……そうだね。'],
    ['リーフ村　冒険者ギルド','男がジョッキを置いた。しばらく、薪のはぜる音だけがした。'],
    ['隣の男','……ねえちゃん、月見城の姫さんだろ？'],
    ['アッシュ','えっ！？　知ってたの！？'],
    ['隣の男','紙しか折れねえボンクラ姫って、有名さ。'],
    ['アッシュ','…………。'],
    ['隣の男','でもよ、こうして話してみると、分かるもんだな。'],
    ['アッシュ','……なにが？'],
    ['隣の男','まっすぐな目してやがる。','kind'],
    ['アッシュ','え？'],
    ['隣の男','おっちゃんが協力してやるよ。'],
    ['アッシュ','……月まで？'],
    ['セイル','おう。セイルだ。地図なら任せな。……まず、このカウンター、端まで何枚分だ？'],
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
