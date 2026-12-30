const cast=[
 ['ルルモ','月のまくらでお昼寝する雲のこいぬ'],
 ['ベリモ','いちごの耳で春の音をきくうさぎ'],
 ['ミントン','迷子の星をおうちに返すきょうりゅう'],
 ['プディル','カラメルの耳がじまんのくま'],
 ['レタピ','夜にラブレターを届けるこうもり'],
 ['ポトリ','雨音で作曲するレインコートのひよこ'],
 ['ヨルク','星の海を泳ぐ小さなくじら'],
 ['ネムネ','お花の夢を見せてくれるおばけ'],
 ['ポッケル','かばんに宝の地図をかくしたこねこ'],
 ['しずくる','泡に虹をとじこめる水の妖精'],
 ['ロゼミ','背中にバラを咲かせるはりねずみ'],
 ['フロッピ','アイスの研究が大好きなペンギン']
]
const hats='なし ハート王冠 ふわリボン シルクハット 星キャップ ひまわり 角帽 かぼちゃ サンタ 魔法つかい いちごベレー コックさん 氷のティアラ'.split(' ')
const finishes=['ふつう','虹プリズム','金ぱく','星くずラメ','ダイヤカット','オーロラ','レーザー']
const collections={
 '家具':'ソファ ベッド テーブル 本だな ランプ ドレッサー くまイス テレビ 冷蔵庫 机 観葉植物 雲のラグ'.split(' '),
 'おやつ':'ケーキ ドーナツ プリン アイス パンケーキ タピオカ ポット ジャム いちごミルク お菓子の家 トースト クッキー'.split(' '),
 'ゆめかわ':'リボン ステッキ お星さま お月さま ルビー 貝がら 雲 さくらんぼ ちょうちょ 虹 ひまわり 花束'.split(' '),
 'たからもの':'リュック ペンケース 日記帳 カメラ ヘッドホン ゲーム機 くまのぬいぐるみ ねむりねこ にくきゅう うさぎのぬいぐるみ 毛糸 小鳥'.split(' '),
 'おうち':Array.from('🛋🪑🛏🧸🪞🪟🪴🕰🪩🛁🧺🕯'),
 'ごはん':Array.from('🍔🍕🍟🍱🍣🍙🍤🍳🥞🥐🍜🌮'),
 'どうぶつ':Array.from('🐹🐼🐸🐣🐙🐳🐘🦕🦄🦊🦥🐿'),
 'おでかけ':Array.from('🚗🎠🎡🎢🏰🛸🎈⛺🚲🛼🎪🎨'),
 'お花':Array.from('🌸🌼🌹🌷🌻🪻🌺🪷🍁🍄🌵🌴'),
 'マーク':Array.from('⭐🌈🍓🦋🎵💗⚽🌙🚀🍀🍮💎')
}
const seals=['',...collections['マーク'],...Object.values(collections).slice(0,-1).flat()]
function tile(sheet,i){
 if(sheet==='hats'){
  const x=i%4,y=Math.floor(i/4)
  return `<span class="tile hats" style="background-size:416% 312%;background-position:${(x*104+2)/316*100}% ${(y*104+2)/212*100}%"></span>`
 }
 // Fit the artwork into its own square, even where it crosses a grid line.
 // Mask neighbours in the corners of tightly packed sheets.
 const [w,h,rects]=frames[sheet]
 const [x,y,size,points]=rects[i]
 const pct=n=>(n/size*100).toFixed(3)+'%'
 let mask=''
 if(points){
  const vertices=[]
  for(let j=0;j<points.length;j+=2)vertices.push(pct(points[j])+' '+pct(points[j+1]))
  mask='clip-path:polygon('+vertices.join(',')+')'
 }
 return `<span class="tile ${sheet}" style="background-size:${pct(w)} ${pct(h)};background-position:${100*x/(w-size)}% ${100*y/(h-size)}%;${mask}"></span>`
}
function stickerPosition(id,x,y){
 // Keep the rotated sticker inside the rounded card, including legacy placements.
 const large=id>=13&&id<=60
 const clamp=(n,min)=>Math.max(min,Math.min(100-min,Math.round(n)))
 return [clamp(x,large?15:10),clamp(y,large?11:8)]
}
function stickerMarkup([id,x,y]){
 const [left,top]=stickerPosition(id,x,y)
 return `<span class="seal ${id>=13&&id<=60?'diecut':''}" style="left:${left}%;top:${top}%">${stickerArt(id)}</span>`
}
function stickerArt(id){
 return id<13||id>60?seals[id]:id<25?tile('room',id-13):tile('stickers',id-25)
}
function headwear(c){
 if(!c.hat)return ''
 const [,size,offset]=[
  [],[1,46,7],[2,43,10],[3,52,9],[4,57,9],[5,36,18],[6,60,10],[7,58,10],[8,62,8],[9,65,6],[10,57,12],[11,54,6],[12,56,9]
 ][c.hat]
 const lift=[-2,6,1,1,2,-3,9,5,4,7,2,4][c.icon-48]??4
 const side=[2,5].includes(c.hat)
 return `<span class="millinery" style="width:${size}%;top:${lift+offset}%;left:${side?73:50}%;rotate:${side?18:-6}deg">${tile('hats',c.hat-1)}</span>`
}
const finishCache=new Map()
function finish(n){
 if(!finishCache.has(n))finishCache.set(n,buildFinish(n))
 return finishCache.get(n)
}
function buildFinish(n){
 if(!n)return ''
 return `<span class="foil f${n}"></span><span class="glints">${Array.from({length:n===3?34:13},(_,i)=>`<span style="left:${(i*47+5)%98}%;top:${(i*i*13+i*19+4)%100}%;animation-delay:-${i*.31}s;font-size:${2+(i*7)%6}cqw">✦</span>`).join('')}</span>`
}
// The top 100 × 75 units frame the portrait. The lower part shows through
// the card's border. No user input is interpolated in the scenery.
const sceneryCache=new Map()
function scenery(id){
 if(!sceneryCache.has(id))sceneryCache.set(id,buildScenery(id))
 return sceneryCache.get(id)
}
function buildScenery(id){
 const p=(d,fill='white',opacity=1)=>`<path d="${d}" fill="${fill}" opacity="${opacity}"/>`
 const line=(d,color='white',width=.7)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`
 const dot=(x,y,r,f='white',o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`
 const place=(shape,x,y,k=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${shape}</g>`
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const star=p('M0 -5Q.5 -.5 4 0Q.5 .5 0 5Q-.5 .5 -4 0Q-.5 -.5 0 -5','#fff9bd')
 const sparkle=many(19,i=>place(star,(i*37+6)%100,(i*i*13+6*i+4)%71,.25+i%4*.18))
 const heart=p('M0 8C-25 -9 0 -14 0 -4C0 -14 25 -9 0 8','#ff689f')+dot(-5,-5,1.5)
 const flower=(f='#fff')=>many(6,i=>place(dot(0,-5,3.7,f),0,0,1,60*i))+dot(0,0,3,'#ffce53')
 const moon=p('M1 -11 A11 11 0 1 0 12 2 Q-1 4 1 -11','#ffeb8b')
 const cloud=dot(0,0,9)+dot(-10,3,6)+dot(9,3,6)+p('M-10 3H9V9H-10Z')
 const billows=(f,base)=>p(`M-5 ${base}q9 -15 19 -6q11 -18 24 -1q11 -8 24 2q11 -16 22 -3q14 -8 24 6v100H-5Z`,f,.86)
 const wave=(y,f)=>p(`M-3 ${y}q15 -10 50 0t60 -5v96H-3Z`,f,.75)
 const bubbles=many(17,i=>place('<circle r="6" fill="#fff2" stroke="white" stroke-width=".45"/>'+line('M-4 -1Q-3 -4 0 -4','#fff',1.2)+line('M1 5L4 3','#ffcaf4',.8),(i*47+7)%100,(i*29+9)%77,.4+(i%4)*.36))
 const stars=place(moon,16,17,.92,-18)+line('M66 3L74 14L87 8L94 24L83 32')+sparkle
 const rainbow=['#fc808d','#ffba6b','#fff5af','#a8efba','#92daff','#c6aeff'].map((f,i)=>line(`M-10 ${63+i*4}q43 -115 124 0`,f,4.2)).join('')
 const flowers=many(11,i=>place(flower(['#fff8e1','#ffa3bb','#fff'][i%3]),i*10,62+10*Math.sin(i*.94),.5+(i%3)*.32,21*i))
 const sky=place(cloud,10,14,.82)+place(cloud,88,28)+billows('#fff7ec',69)
 const leaves=many(20,i=>place(p('M0 0Q-7 -4 -3 -12Q6 -8 0 0',['#79c49b','#ccdb74','#5fae96'][i%3]),i%2?4:96,6+i*4,.65+i%4*.18,i%2?65:-45))
 const fish=p('M-7 0Q0 -8 7 -1L11 -4V4L7 1Q0 8 -7 0','#ffbf58')+dot(-3,-1,.8,'#75425b')
 const snow=many(17,i=>place(many(6,j=>place(line('M0 0V-6M-2 -5L0 -3L2 -5','white',.75),0,0,1,j*60)),(i*39+5)%100,(i*47+6)%71,.35+i%3*.36,i*14))
 const rays=many(24,i=>place(p('M0 0L-6 -110H6Z','#fff',.34),50,40,1,i*15))
 const curtains=p('M0 0H40Q32 32 8 43Q17 55 18 73H0ZM100 0H60Q68 32 92 43Q83 55 82 73H100Z','#c43470',.72)+line('M3 41Q23 40 37 0 M97 41Q77 40 63 0','#ffe79e',2)
 const cut=many(7,i=>many(6,j=>place(p('M0 0L20 3L6 19Z',i%2?'#fff':'#82e2ff',.44)+p('M6 19L20 3L24 20Z',j%2?'#ffbcef':'#6445ba',.33),j*20-8,i*17-3)))
 const fire=(x,y,f,k)=>place(many(20,i=>place(line('M0 -5V-13',f,1)+dot(0,-16,1,'#fff4bd'),0,0,i%2?.74:1,18*i)),x,y,k)
 const badge=(i,x,y,w,angle=0)=>`<span class="prop" style="left:${x}%;top:${y}%;width:${w}%;rotate:${angle}deg">${stickerArt(i)}</span>`
 let props='',bg=''
 switch(id){
  case 0:return ''
  case 1:bg=many(10,i=>`<text transform="translate(${9+9*i} ${13+7*Math.sin(.6*i)}) rotate(${i*15-55})" fill="white" font-size="${6+i%3*2}">${'あいうえおかきくけこ'[i]}</text>`)+billows('#fff8df',70);break
  case 2:bg=billows('#fff9',24)+billows('#ffc5dc',59)+billows('#fff',68);break
  case 3:bg=stars+billows('#e9deff',69);break
  case 4:bg=flowers+place(flower(),10,14,1.3)+place(flower('#ffacc7'),92,26);break
  case 5:bg=many(36,i=>dot((i*47)%103,(i*37)%81,.8+i%6,'#fff',.27+i%3*.16));break
  case 6:bg=many(7,i=>line('M0 0V'+(10+i%3*7)).replace('d="M0','transform="translate('+(8+14*i)+' 0)" d="M0')+place(heart,8+14*i,10+i%3*7,.54+i%2*.25,i*8-20))+billows('#ffe4ea',68);break
  case 8:bg=place(flower('#ffeaf0'),6,17,1.8)+place(flower('#ffb3cd'),89,9,1.5)+many(25,i=>place(p('M0 0Q-5 -3 -2 -6L0 -5L2 -6Q5 -3 0 0','#fff0f7'),i*37%99,i*19%72,.4+i%4*.15,i*52));break
  case 9:bg=snow+wave(63,'#e0f8ff')+wave(68,'white');break
  case 10:bg=many(5,i=>place(line('M-4 43Q46 80 105 20'),0,3*i))+curtains+'<text fill="#ffe482" x="7" y="40" font-size="17">♫</text><text fill="white" x="83" y="17" font-size="16">♪</text>';break
  case 11:bg=sky+place(cloud,27,42,1.5);break
  case 12:bg=rainbow+sky;break
  case 14:bg=many(9,i=>place(dot(0,1,2.4)+dot(-3,-1,1)+dot(-1,-2.8,1)+dot(1.5,-2.8,1)+dot(3,-1,1),9+81*(i%2)+4*Math.sin(i),7+i*7,.8+i%3*.35,25-i*13));break
  case 15:bg=rays+sparkle;break
  case 18:bg=stars+place(dot(0,0,9,'#fe9998')+line('M-9 -2C-25 1 -16 6 0 4S21 -2 9 -2','#ffeb8d',2),88,42,1,-27);break
  case 19:bg=bubbles;break
  case 20:bg=cut+sparkle;props=badge(42,13,30,18,-18)+badge(41,85,12,17,22);break
  case 21:bg=leaves+wave(60,'#74cc8e')+wave(69,'#fff7a8')+dot(80,15,10,'#ffdb66');props='<span class="dino">🦕</span>';break
  case 22:bg=many(10,i=>p('M'+i*10+' '+(i%3*5+54)+'h10v35h-10Z','#634ba4'))+many(14,i=>p('M'+(i*35%96)+' '+(i*13%52)+'h4v4h-4Z','white',.65));props=badge(54,16,34,25,-12);break
  case 23:bg=rays+p('M20 0L4 39H15L2 71L31 28H19L38 0M88 4L71 35H82L76 54L99 27H88L102 4','#fff470');break
  case 24:bg=wave(16,'#87e9ee')+wave(30,'#2894d4')+bubbles+place(fish,85,36)+place(fish,11,23,.68)+wave(67,'#ffe5b2');props=badge(42,90,43,15);break
  case 25:bg=many(4,i=>`<circle cx="50" cy="37" r="${30+i*3}" stroke="#fff9cc" fill="none" stroke-width=".65"/>`)+many(3,i=>place(line('M0 -38L33 19H-33Z','white',.6),50,37,1,i*40))+sparkle;break
  case 26:bg=dot(76,13,10,'#ff7d68')+many(9,i=>many(4,j=>place(line('M-10 0A10 10 0 0 1 10 0M-7 0A7 7 0 0 1 7 0M-4 0A4 4 0 0 1 4 0'),i*15-12+j%2*8,49+8*j)));break
  case 27:bg=billows('#ffe7ec',62)+billows('#fff',69);props=badge(25,13,35,24,-12)+badge(26,84,10,23,18)+badge(32,8,9,17);break
  case 28:bg=fire(19,19,'#ffdd59',1.3)+fire(85,28,'#ff93cd',1.2)+fire(54,3,'#c2ffff',1)+sparkle;break
  case 29:bg=many(18,i=>place('<path d="M0 0Q-25 -41 0 -57Q25 -41 0 0" stroke="#483870" stroke-width="1" fill="'+['#ffc3ee','#a9f8f4','#ffdc96'][i%3]+'" fill-opacity=".48"/>',50,39,1,i*20));break
  case 30:bg=rainbow+flowers;props=badge(45,15,21,19,-20);break
  case 31:bg=dot(82,18,11,'#ffda6c')+wave(55,'#16bffe')+wave(64,'#bffafa');props=badge(28,12,35,22,-15);break
  case 32:bg=leaves+wave(64,'#ffbd66');props=badge(120,14,35,22);break
  case 33:bg=snow+wave(61,'#fffcfa');props='<span class="dino">⛄</span>';break
  default:return `<span class="paper pattern-${PATTERNS[id].id}"></span>`
 }
 return `<svg aria-hidden="true" class="scene s${id}" viewBox="0 0 100 144" preserveAspectRatio="none">${bg}</svg>${props}`
}
