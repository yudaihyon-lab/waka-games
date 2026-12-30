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
]
export const vip = 2
export const eligible = sets.map((_, i) => i).filter((i) => i && i !== vip)
export const tier = (i) => (!i ? 0 : i <= 6 ? 1 : i <= 10 ? 2 : i <= 13 ? 3 : 4)
export const ranks = ['STANDARD', 'COMMON', 'RARE', 'EPIC', 'LEGEND']
const weights = [0, 12, 6, 3, 1]
export function fresh() {
  return {
    coins: 500,
    owned: [[0], [0]],
    wear: [0, 0],
    day: '',
    kills: 0,
    games: 0,
  }
}
export function draw(state, k, n, random = Math.random) {
  if (k !== 0) return []
  const pool = eligible.filter((i) => !state.owned[0].includes(i))
  if (![1, 5].includes(n) || state.coins < 100 * n || pool.length < n) return []
  const won = []
  for (let j = 0; j < n; j++) {
    let roll = random() * pool.reduce((a, i) => a + weights[tier(i)], 0)
    const idx = pool.findIndex((i) => (roll -= weights[tier(i)]) < 0)
    won.push(...pool.splice(idx, 1))
  }
  state.coins -= n * 100
  state.owned[k].push(...won)
  return won
}
export function odds(state, k, i) {
  if (k !== 0 || !eligible.includes(i) || state.owned[k].includes(i)) return 0
  const total = sets.reduce(
    (v, _, j) =>
      v +
      (!eligible.includes(j) || state.owned[k].includes(j)
        ? 0
        : weights[tier(j)]),
    0,
  )
  return (weights[tier(i)] * 100) / total
}
