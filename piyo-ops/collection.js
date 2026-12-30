// Cosmetic unlocks are local to this browser. Only non-VIP eggs can be drawn.
export const sets = [
  ['ミルク', 'fff3f1', 'ffd5ba', ''],
  ['ラムネ', '51cfed', 'edffff', '●'],
  ['いちごミルク', 'ff8399', 'fff3e8', '♥'],
  ['はちみつ', 'ffb41c', '60391e', '⬢'],
  ['メロンソーダ', '57dcaa', 'fff7ba', '✦'],
  ['マリン', '1654a1', 'f8ece0', '⚓'],
  ['さくら餅', 'ffb2cb', '548745', '✿'],
  ['ホルスタイン', 'f6f2e8', '222437', '●'],
  ['わさび迷彩', '385942', 'cbd480', '◆'],
  ['ネオンパルス', '282251', '00ffd7', 'ϟ'],
  ['マグマ', '941d28', 'ffbc35', '▲'],
  ['氷の結晶', 'a0faff', '2677ba', '❄'],
  ['深海クラゲ', '4236a5', 'fc7aff', '◉'],
  ['星降る夜', '101d51', 'ffe680', '★'],
  ['極光', '0c908b', 'beffac', '✧'],
  ['黄金の王冠', 'ffb323', 'fff38c', '♛'],
  ['ももざる', 'ffaac7', '76394b', '🐵'],
  ['ピンクレオパード', 'ff86be', '452034', '🐆'],
  ["ゆでたまご","f1e8d5","c6bca8",""],
  ["段ボール","b3895a","63432a",""],
  ["くすみ豆","899582","566455",""],
  ["新聞紙","d2d1c4","444949",""],
  ["ガムテ補修","9b9390","f7d58c",""],
  ["赤い糸","fff1dc","b33328",""],
  ["青磁","55b4b3","d8ffe8",""],
  ["しましま蜂","251b2d","ffc024",""],
  ["すいか","196947","90cc54",""],
  ["波しぶき","164883","93e9ff",""],
  ["苺チョコ","692937","ff9bba",""],
  ["夕凪","dc3946","ffcf6a",""],
  ["蛍の森","053334","84ff82",""],
  ["星砂","283060","ffcd65",""],
  ["流氷","095591","78fafa",""],
  ["魔女の煙","351449","eb76ff",""],
  ["脈打つ溶岩","330c20","ff6218",""],
  ["夢くらげ","26128e","30ffe4",""],
  ["天の川","0c145b","ff95eb",""],
  ["雷帝","211550","efff52",""],
  ["紅蓮鳳凰","810520","ffb22c",""],
  ["幽霊の海","01192a","40ffbe",""],
  ["白金彗星","74511d","ffefae",""],
  ["虚空の瞳","13041f","db42ff",""],
  ['しろねこ','fffaf4','cf4866','🐱'],
]
export const catId = 42
export const weapons = [...sets.slice(0,18), ['ブラックドラゴン','161321','ff6522','✦']]
weapons[2]=['いちごミルク','ffbfd9','fff8ef','♥']
export const dragonId = weapons.length - 1
export const vip = 2
export const monkeyId = 16
export function lockedItem(data,slot,id){
  return (slot===0 && id===catId && !data.catVip) || (id===vip && !data.vip) || (slot===0 && id===monkeyId && !data.monkeyVip)
}
export const eligible = sets.map((_, i) => i).filter((i) => i && i !== vip && i !== monkeyId && i !== catId)
export const tier = (i) => i === catId ? 0 : i >= 18 ? 1 + Math.floor((i-18)/6) : (!i ? 0 : i <= 6 ? 1 : i <= 10 ? 2 : i <= 13 ? 3 : 4)
export const ranks = ['STANDARD', 'COMMON', 'RARE', 'EPIC', 'LEGEND']
const weights = [0, 12, 6, 3, 1]
export const coinRewards = {initial:50, daily:10, solo:1.5, pvp:3.5, streak:10, complete:10}
export function koCoins(pvp,kills){
  return (pvp ? coinRewards.pvp : coinRewards.solo) + (kills%5===0 ? coinRewards.streak : 0)
}
export function fresh() {
  return {
    coins: coinRewards.initial,
    owned: [[0], [0]],
    wear: [0, 0],
    day: '',
    kills: 0,
    games: 0,
  }
}

const weight = i => weights[tier(i)]
const total = eligible.reduce((sum,i)=>sum + weight(i),0)
export function draw(state,k,n,random=Math.random) {
  if(k!==0 || ![1,5].includes(n) || state.coins<n*100) return []
  const won=[]
  for(let j=0;j<n;j++){
    let roll=random()*total
    const id=eligible.find(i=>(roll-=weight(i))<0)
    won.push(id)
    if(!state.owned[0].includes(id)) state.owned[0].push(id)
  }
  state.coins-=n*100
  return won
}
export function odds(state,k,i){
  return k===0 && eligible.includes(i) ? weight(i)*100/total : 0
}
