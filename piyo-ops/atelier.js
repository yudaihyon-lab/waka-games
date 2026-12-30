import {monkeyId} from './monkey.js'
import { paintShell } from './design.js'
import { arm, gunName, effects } from './kits.js'
import * as T from './three.module.min.js'
import {
  sets,
  tier,
  ranks,
  fresh,
  draw,
  odds,
  eligible,
  vip,
} from './collection.js?v=fest2'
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
  pop,
}) {
  let data = fresh(),
    local = true
  try {
    const d = JSON.parse(localStorage.getItem(key))
    if (d?.owned?.length === 2) data = d
  } catch {
    local = false
  }
  // Keep old inventory and exclude locked VIP items from active loadouts.
  data.owned[1] = sets.map((_, i) => i)
  if (!data.vip)
    for (const [slot, i] of data.wear.entries())
      if (i === vip) data.wear[slot] = 0
  carried.name = 'weaponRoot'
  rifle.name = 'weaponRoot'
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
    paintShell(g, i, base, accent, symbol)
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
    const kit = root.getObjectByName('weaponRoot')
    if (kit && root !== model) arm(kit, wear[1], root === weapon)

    root.traverse((o) => {
      if (o.userData.monkey !== undefined) o.visible = o.userData.monkey === (wear[0] === monkeyId)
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
  equip()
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
      weapon.scale.setScalar(1.64)
      weapon.position.set(0.56, 0.38, 0)
      preview.add(model, weapon)
    }
    model.visible = !k
    weapon.visible = !!k
    apply(k ? weapon : model, [chosen, chosen])
    if (!k) {
      model.position.y = chosen === monkeyId ? -1.06 : -0.98
      for (const s of [0, 1]) model.getObjectByName("eye" + s).scale.y = 1
    }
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
    const locked = chosen === vip && !data.vip
    const owned = data.owned[k].filter((i) => i !== vip || data.vip),
      has = owned.includes(chosen),
      left = eligible.filter((i) => !owned.includes(i)).length
    $('vipForm').hidden = !locked
    $('wear').hidden = locked
    $('one').parentNode.hidden = !!k
    $('tasks').hidden = !!k
    $('catalog').replaceChildren()
    $('eggTab').classList.toggle('active', !k)
    $('gunTab').classList.toggle('active', !!k)
    $('count').textContent = k
      ? 'FREE'
      : eligible.length - left + ' / ' + eligible.length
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
    $('grade').textContent =
      chosen === vip
        ? 'VIP'
        : k
          ? gunName(chosen) + ' ＋ ナイフ'
          : ranks[tier(chosen)]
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
    if (k)
      $('report').textContent =
        gunName(chosen) + ' ＋ ナイフ　•　撃破演出 「' + effects[chosen] + '」'
    if (locked)
      $('report').textContent = 'VIP専用 • 合言葉で殻と武器をまとめて解放'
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
              : i === vip
                ? 'VIP'
                : odds(data, k, i).toFixed(1) + '%') +
        '</small>'
      if (i === monkeyId && !k) {
        b.querySelector('i').style.background = '#573423'
      } else if (i && !k) {
        const icon = b.querySelector('i')
        icon.textContent = ''
        const tex = pattern(i)
        if (!tex.userData.thumb) tex.userData.thumb = tex.image.toDataURL()
        icon.style.backgroundImage = 'url(' + tex.userData.thumb + ')'
        icon.style.backgroundSize = '230% 100%'
        icon.style.backgroundPosition = 'center'
      }
      if (k) {
        b.querySelector('i').textContent = ''
        b.querySelector('i').style.background =
          'linear-gradient(110deg,' +
          bg +
          ' 58%,#' +
          accent +
          ' 59% 75%,' +
          bg +
          ' 76%)'
        b.title = gunName(i) + ' ＋ ナイフ'
      }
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
  const unlock = $('vipForm')
  unlock.onsubmit = async (e) => {
    e.preventDefault()
    const code = $('pass').value
    $('pass').value = ''
    const bytes = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode('piyo-berry/v1/' + code),
    )
    const digest = Array.from(new Uint8Array(bytes), (v) =>
      v.toString(16).padStart(2, '0'),
    ).join('')
    if (
      digest !==
      '887c4a2b5cc67d9b53fd70c28ac9295038571117b668dbbe17f927096d969a16'
    ) {
      $('report').textContent = '合言葉が違います'
      return
    }
    data.vip = true
    data.owned.forEach((a) => {
      if (!a.includes(vip)) a.push(vip)
    })
    save()
    paint()
    $('report').textContent = 'VIP！ いちごミルクの殻と武器セットを解放'
  }
  let rolling = false
  function hatch() {
    const screen = $('hatch')
    screen.hidden = false
    screen.replaceChildren()
    const egg = document.createElement('div')
    egg.className = 'surprise'
    egg.innerHTML = '<i></i><i></i>'
    screen.append(egg)
    for (let j = 0; j < 46; j++) {
      const star = document.createElement('b')
      star.textContent = ['✦', '●', '♥', '✧', '★'][j % 5]
      star.style.color = ['#ffee7a', '#ff7997', '#9ffaff', '#cda4ff'][j % 4]
      screen.append(star)
      const angle = j * 2.4,
        r = 85 + Math.random() * 210
      star.animate(
        [
          { opacity: 1, transform: 'scale(.1)' },
          { opacity: 1, offset: 0.55 },
          {
            opacity: 0,
            transform:
              'translate(' +
              Math.cos(angle) * r +
              'px,' +
              Math.sin(angle) * r +
              'px) rotate(360deg) scale(1.5)',
          },
        ],
        { duration: 690 + Math.random() * 230, delay: 665 },
      )
    }
    setTimeout(() => {
      pop()
      paint()
      const title = document.createElement('strong')
      title.textContent = won.length > 1 ? '5 GET!!' : 'GET!!'
      screen.append(title)
      screen.style.background = 'transparent'
      $('displayModel').animate(
        [
          { transform: 'scale(.1) rotate(-20deg)' },
          { transform: 'scale(1.18)', offset: 0.65 },
          { transform: 'none' },
        ],
        { duration: 580 },
      )
      setTimeout(() => {
        screen.hidden = true
        screen.style.background = ''
        rolling = false
      }, 920)
    }, 695)
  }
  function roll(n) {
    if (rolling || k) return
    const result = draw(data, k, n)
    if (!result.length) return
    rolling = true
    won = result
    chosen = won.reduce((a, b) => (tier(a) > tier(b) ? a : b))
    save()
    hatch()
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
  $('store').onclose = () => {
    stop()
    $('pass').value = ''
  }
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
