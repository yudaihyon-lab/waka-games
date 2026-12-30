import * as T from './three.module.min.js'
import { sets, tier, ranks, fresh, draw, odds } from './collection.js'
const $ = (id) => document.getElementById(id)
const key = 'piyo-wardrobe-1'
export function atelier({
  chick,
  rifle,
  carried,
  sand,
  steel,
  black,
  scene,
  stop,
}) {
  let data = fresh(),
    local = true
  try {
    const d = JSON.parse(localStorage.getItem(key))
    if (d?.owned?.length === 2) data = d
  } catch {
    local = false
  }
  const originals = new Map(),
    cache = new Map()
  function mark(root) {
    root.traverse((o) => {
      if (!o.isMesh) return
      const role =
        o.name === 'shell' || o.name === 'rim'
          ? o.name
          : o.material === sand
            ? 'stock'
            : o.material === steel
              ? 'edge'
              : o.material === black
                ? 'grip'
                : ''
      if (role) {
        originals.set(role, o.material)
        o.userData.role = role
      }
    })
  }
  mark(chick)
  mark(rifle)
  const patterns = new Map()
  function pattern(i) {
    if (patterns.has(i)) return patterns.get(i)
    const [, base, accent, symbol] = sets[i]
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 256
    const g = c.getContext('2d')
    const grad = g.createLinearGradient(0, 0, 0, 256)
    grad.addColorStop(0, '#' + base)
    grad.addColorStop(0.5, '#' + (i === 14 ? '6646c7' : base))
    grad.addColorStop(1, '#' + (i === 14 ? 'ff77bb' : base))
    g.fillStyle = grad
    g.fillRect(0, 0, 512, 256)
    g.fillStyle = '#' + accent
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (let j = 0; j < 3; j++)
      for (let n = 0; n < 8; n++) {
        const x = 22 + n * 64 + 18 * (j % 2),
          y = 40 + j * 80
        g.font =
          'bold ' +
          (i === 7 ? 52 + ((j + n) % 3) * 14 : i === 8 ? 68 : 40) +
          'px sans-serif'
        g.fillText(symbol, x, y)
      }
    g.fillRect(0, 228, 512, 6)
    g.fillRect(0, 240, 512, 3)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    tex.wrapS = T.RepeatWrapping
    patterns.set(i, tex)
    return tex
  }
  function finish(role, i) {
    const orig = originals.get(role)
    if (!i || !sets[i]) return orig
    const id = role + i
    if (cache.has(id)) return cache.get(id)
    const m = orig.clone()
    m.color.set('#' + sets[i][role === 'grip' ? 1 : 2])
    if (role === 'shell' || role === 'stock') {
      m.map = pattern(i)
      m.color.set(0xffffff)
    }
    m.roughness = i >= 14 ? 0.26 : 0.5
    m.metalness = i === 15 ? 0.65 : 0.13
    if (i >= 9) {
      m.emissive.set('#' + sets[i][2])
      m.emissiveIntensity = 0.09
    }
    cache.set(id, m)
    return m
  }
  function apply(root, wear) {
    root.traverse((o) => {
      const role = o.userData.role
      if (role)
        o.material = finish(
          role,
          wear[role === 'rim' || role === 'shell' ? 0 : 1],
        )
    })
  }
  function equip() {
    apply(chick, data.wear)
    apply(rifle, data.wear)
  }
  equip()
  let k = 0,
    chosen = 0,
    won = [],
    renderer,
    preview,
    model,
    camera,
    weapon,
    toast
  const hue = ['#c4d6e1', '#89ebc0', '#6dc5ff', '#d7a0ff', '#ffc952']
  function renderModel() {
    if (!renderer) {
      renderer = new T.WebGLRenderer({
        canvas: $('displayModel'),
        antialias: true,
        alpha: true,
      })
      renderer.setSize(520, 360, false)
      preview = new T.Scene()
      preview.environment = scene.environment
      camera = new T.OrthographicCamera(-1.63, 1.63, 1.13, -1.13, 0.01, 20)
      camera.position.set(0, 0, 5)
      const sun = new T.DirectionalLight(0xffeed4, 2.1)
      sun.position.set(3, 4, 5)
      preview.add(sun, new T.HemisphereLight(0xffffff, 0xffddc0, 1.4))
      model = chick.clone()
      model.visible = true
      model.position.set(0, -0.98, 0)
      model.rotation.set(0.08, -0.32, 0)
      model.scale.setScalar(1)
      model.children[chick.children.indexOf(carried)].visible = false
      weapon = carried.clone()
      weapon.rotation.set(-0.16, 1.32, -0.21, 'YXZ')
      weapon.scale.setScalar(1.89)
      weapon.position.set(0.59, 0.13, 0)
      preview.add(model, weapon)
    }
    model.visible = !k
    weapon.visible = !!k
    apply(k ? weapon : model, [chosen, chosen])
    renderer.render(preview, camera)
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(data))
    } catch {
      local = false
    }
    $('bank').textContent = '◈ ' + data.coins
    $('wallet').textContent = '◈ ' + data.coins
    $('storageNote').hidden = local
  }
  function reward(amount, label) {
    data.coins += amount
    save()
    $('reward').textContent = label + '　+' + amount + ' ◈'
    clearTimeout(toast)
    $('reward').hidden = false
    toast = setTimeout(() => ($('reward').hidden = true), 2200)
  }
  function today() {
    return new Date().toDateString()
  }
  function paint() {
    const owned = data.owned[k],
      has = owned.includes(chosen),
      left = sets.length - owned.length
    $('catalog').replaceChildren()
    $('eggTab').classList.toggle('active', !k)
    $('gunTab').classList.toggle('active', !!k)
    $('count').textContent = owned.length - 1 + ' / 15'
    $('daily').disabled = data.day === today()
    $('daily').textContent = $('daily').disabled
      ? '本日受取済み'
      : '本日 +100 ◈'
    $('tasks').textContent =
      '累計 ' +
      data.kills +
      ' KO　•　次の +100 ◈ まで ' +
      (5 - (data.kills % 5)) +
      ' KO'
    $('titleItem').textContent = !chosen && k ? 'デザート' : sets[chosen][0]
    $('grade').textContent = ranks[tier(chosen)]
    $('showcase').style.setProperty('--tone', hue[tier(chosen)])
    $('wear').disabled = !has || data.wear[k] === chosen
    $('wear').textContent = !has
      ? '未入手　' + odds(data, k, chosen).toFixed(2) + '%'
      : data.wear[k] === chosen
        ? '✓ 装備中'
        : '装備する'
    $('one').disabled = !left || data.coins < 100
    $('five').disabled = left < 5 || data.coins < 500
    $('report').textContent = won.length
      ? 'GET!  ' + won.map((i) => sets[i][0]).join(' ・ ')
      : !left
        ? '全種類コンプリート！'
        : data.coins < 100
          ? 'KOや対戦完走でコイン獲得'
          : '重複なし • 未入手品を選ぶと次の排出率を表示'
    for (const [i, [name, main, accent, symbol]] of sets.entries()) {
      const b = document.createElement('button')
      b.style.setProperty('--tone', hue[tier(i)])
      b.className =
        (i === chosen ? 'chosen ' : '') + (owned.includes(i) ? 'got' : 'locked')
      const bg = i ? '#' + main : k ? '#bc9573' : '#fff4ef'
      b.innerHTML =
        '<i style="background:' +
        bg +
        ';color:#' +
        accent +
        '">' +
        symbol +
        '</i><span>' +
        (!i && k ? 'デザート' : name) +
        '</span><small>' +
        (data.wear[k] === i
          ? '装備'
          : won.includes(i)
            ? 'NEW'
            : owned.includes(i)
              ? '✓'
              : odds(data, k, i).toFixed(1) + '%') +
        '</small>'
      b.onclick = () => {
        chosen = i
        paint()
      }
      $('catalog').append(b)
    }
    renderModel()
  }
  function select(type) {
    k = type
    chosen = data.wear[k]
    won = []
    paint()
  }
  function roll(n) {
    const result = draw(data, k, n)
    if (!result.length) return
    won = result
    chosen = won.reduce((a, b) => (tier(a) > tier(b) ? a : b))
    save()
    paint()
    $('displayModel').animate(
      [
        { transform: 'scale(.15) rotate(-24deg)', opacity: 0.2 },
        { transform: 'scale(1.14) rotate(5deg)', offset: 0.7 },
        { transform: 'none' },
      ],
      { duration: 520 },
    )
    $('grade').animate([{ filter: 'brightness(3)' }, { filter: 'none' }], {
      duration: 800,
    })
  }
  $('one').onclick = () => roll(1)
  $('five').onclick = () => roll(5)
  $('eggTab').onclick = () => select(0)
  $('gunTab').onclick = () => select(1)
  $('wear').onclick = () => {
    if (data.owned[k].includes(chosen)) {
      data.wear[k] = chosen
      equip()
      save()
      paint()
    }
  }
  $('daily').onclick = () => {
    if (data.day !== today()) {
      data.day = today()
      reward(100, 'デイリー')
      paint()
    }
  }
  $('openShop').onclick = () => {
    stop()
    $('store').showModal()
    select(k)
  }
  $('closeShop').onclick = () => $('store').close()
  $('store').onclose = stop
  save()
  return {
    get wear() {
      return data.wear
    },
    apply,
    ko(pvp) {
      data.kills++
      reward(
        (pvp ? 35 : 15) + (data.kills % 5 === 0 ? 100 : 0),
        data.kills % 5 === 0 ? '5 KO ボーナス' : 'KO',
      )
    },
    complete() {
      reward(100, '試合完走')
    },
    get open() {
      return $('store').open
    },
    close() {
      if ($('store').open) $('store').close()
    },
  }
}
