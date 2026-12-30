import {dress} from './millinery.js'
import {festival,dressAura,animateEggs} from './festival.js'
import { paintShell } from './design.js'
import { arm, gunName, effects } from './kits.js?v=kitten2'
import * as T from './three.module.min.js'
import {
  sets, weapons, dragonId, hats,hatPool,wardrobe,
  tier,
  ranks,
  fresh,
  draw,
  odds,
  eligible, coinRewards, koCoins,
  vip, catId, monkeyId, lockedItem,
} from './collection.js?v=hats1'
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
    if (d?.owned?.length >= 2) data = d
  } catch {
    local = false
  }
  wardrobe(data)
  // Keep old inventory and exclude locked VIP items from active loadouts.
  if(!data.catVip)data.owned[0]=data.owned[0].filter(id=>id!==catId)
  data.owned[1] = weapons.map((_, i) => i)
  for (const [slot, i] of data.wear.entries())
    if (lockedItem(data,slot,i)) data.wear[slot] = 0
  const news = $('dropNews')
  if(!data.dragonNews) {
    news.onclose = () => { data.dragonNews = true; save() }
    news.showModal()
  }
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
    if(i>=18) festival(g,i)
    else paintShell(g, i, base, accent, symbol)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    tex.wrapS = T.RepeatWrapping
    patterns.set(i, tex)
    return tex
  }
  function finish(role, i) {
    const orig = originals.get(role)
    if (!i || !sets[i] || (i===dragonId && role!=="shell" && role!=="rim")) return orig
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
    if(role==="shell" && i>=30){m.emissiveMap=m.map;m.emissive.set(0xffffff)}
    cache.set(id, m)
    return m
  }
  function apply(root, wear) {
    const avatar=[monkeyId,catId].includes(wear[0])?wear[0]:0
    if(root.name!=="weaponRoot") dressAura(root,avatar?0:wear[0])
    if(root.name!=="weaponRoot")dress(root,avatar,wear[2])
    const kit = root.getObjectByName('weaponRoot')
    if (kit && root !== model) arm(kit, wear[1], root === weapon)

    root.traverse((o) => {
      if (o.userData.avatarId !== undefined) o.visible = o.userData.avatarId === avatar
      const role = o.userData.role
      if (role)
        o.material = finish(
          role,
          role === 'rim' || role === 'shell' ? (avatar ? 0 : wear[0]) : wear[1],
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
    results = [],
    renderer,
    preview,
    model,
    camera,
    weapon,
    toast
  const hue = ['#c4d6e1', '#89ebc0', '#6dc5ff', '#d7a0ff', '#ffc952']
  equip()
  const display=$('displayModel')
  let drag=null
  display.onpointerdown=e=>{
    if(!model||k===1||rolling)return
    drag={id:e.pointerId,x:e.clientX,angle:model.rotation.y}
    display.setPointerCapture(e.pointerId)
  }
  display.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    model.rotation.y=drag.angle+(e.clientX-drag.x)*Math.PI*2/display.clientWidth
    renderer.render(preview,camera)
  }
  display.onlostpointercapture=()=>{drag=null}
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
    model.visible = k!==1
    weapon.visible = k===1
    const outfit=data.wear.slice()
    outfit[k]=chosen
    apply(k===1 ? weapon : model,outfit)
    if (k!==1) {
      model.scale.setScalar(outfit[2]===25?.92:outfit[2]?.78:.96)
      model.position.y = outfit[2]?-.99:-1.01
      for (const s of [0, 1]) model.getObjectByName("eye" + s).scale.y = 1
    }
    renderer.render(preview, camera)
  }
  window.addEventListener('hatloaded',()=>{if(renderer&&$('store').open)renderer.render(preview,camera)})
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
    const catalog = [sets,weapons,hats][k], pool=k===2?hatPool:eligible
    const monkey = !k && chosen === monkeyId, cat = !k && chosen === catId
    const locked = lockedItem(data,k,chosen)
    $('pass').inputMode = monkey ? 'text' : 'numeric'
    $('pass').value = ''
    const owned = data.owned[k].filter((i) => !lockedItem(data,k,i)),
      has = owned.includes(chosen),
      left = pool.filter((i) => !owned.includes(i)).length
    $('vipForm').hidden = !locked
    $('wear').hidden = locked
    $('one').parentNode.hidden = k===1
    $('tasks').hidden = k===1
    const scroll=$('catalog').scrollTop
    $('catalog').replaceChildren()
    $('eggTab').classList.toggle('active', !k)
    $('gunTab').classList.toggle('active', k===1)
    $('hatTab').classList.toggle('active', k===2)
    $('count').textContent = k===1
      ? 'FREE'
      : pool.length - left + ' / ' + pool.length
    $('daily').disabled = data.day === today()
    $('daily').textContent = $('daily').disabled
      ? '本日受取済み'
      : '本日 +'+coinRewards.daily+' ◈'
    $('tasks').textContent =
      '累計 ' +
      data.kills +
      ' KO　•　次の +'+coinRewards.streak+' ◈ まで ' +
      (5 - (data.kills % 5)) +
      ' KO'
    $('titleItem').textContent = !chosen && k===1 ? 'デザート' : catalog[chosen][0]
    $('grade').textContent =
      k!==2 && (chosen === vip || monkey || cat)
        ? 'VIP'
        : k===1
          ? gunName(chosen) + ' ＋ ナイフ'
          : ranks[tier(chosen,k)]
    $('showcase').style.setProperty('--tone', hue[tier(chosen,k)])
    $('wear').disabled = !has || data.wear[k] === chosen
    $('wear').textContent = !has
      ? '未入手　' + odds(data, k, chosen).toFixed(2) + '%'
      : data.wear[k] === chosen
        ? '✓ 装備中'
        : '装備する'
    $('one').disabled = data.coins < 100
    $('five').disabled = data.coins < 500
    $('report').textContent = results.length
      ? results.join(' ・ ')
      : !left
        ? '全種類コンプリート！'
        : data.coins < 100
          ? 'KOや対戦完走でコイン獲得'
          : 'ダブりあり・還元なし　選択で排出率を確認'
    if(k!==1 && !results.length && pool.includes(chosen)) $('report').textContent = odds(data,k,chosen).toFixed(2)+"%　ダブりあり・還元なし"
    if (k===1)
      $('report').textContent =
        gunName(chosen) + ' ＋ ナイフ　•　撃破演出 「' + effects[chosen] + '」'
    if (locked)
      $('report').textContent = cat ? 'VIP専用 • 合言葉でしろねこを解放' : monkey ? 'VIP専用 • 合言葉でももざると柄パンツを解放' : 'VIP専用 • 合言葉で殻と武器をまとめて解放'
    for (const [i, [name, main, accent, symbol]] of catalog.entries()) {
      const b = document.createElement('button')
      b.style.setProperty('--tone', hue[tier(i,k)])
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
        (!i && k===1 ? 'デザート' : name) +
        '</span><small>' +
        (data.wear[k] === i
          ? '装備'
          : won.includes(i)
            ? 'NEW'
            : owned.includes(i)
              ? '✓'
              : lockedItem(data,k,i)
                ? 'VIP'
                : odds(data, k, i).toFixed(1) + '%') +
        '</small>'
      if (i === catId && !k) {
        b.querySelector('i').textContent='🐱'
      } else if (i === monkeyId && !k) {
        b.querySelector('i').style.background = '#573423'
      } else if (i && !k) {
        const icon = b.querySelector('i')
        icon.textContent = ''
        const tex = pattern(i)
        if (!tex.userData.thumb) {
          const small=document.createElement('canvas')
          small.width=96;small.height=48
          small.getContext('2d').drawImage(tex.image,0,0,96,48)
          tex.userData.thumb=small.toDataURL()
        }
        icon.style.backgroundImage = 'url(' + tex.userData.thumb + ')'
        icon.style.backgroundSize = '230% 100%'
        icon.style.backgroundPosition = 'center'
      }
      if(k===2){
        const icon=b.querySelector('i'),j=(i-1)%12
        icon.textContent=i?'':'−'
        icon.className='hatIcon'
        icon.style.cssText=i?'background-image:url('+(i===25?'sugar-three':'hats')+'.png);background-size:'+(i===25?'contain':'400% 300%')+';background-position:'+(i===25?'center':j%4*100/3+'% '+Math.floor(j/4)*50+'%')+(i>12&&i<25?';filter:hue-rotate(-120deg)':''):''
      }
      if (k===1) {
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
        results = []
        paint()
      }
      $('catalog').append(b)
    }
    renderModel()
    $('catalog').scrollTop=scroll
    if(rolling) $('catalog .chosen')?.scrollIntoView({block:'nearest'})
  }
  function select(type) {
    if(rolling)return
    $('catalog').scrollTop=0
    k = type
    chosen = data.wear[k]
    won = []
    results = []
    paint()
    $('catalog').scrollTop=0
    $('catalog .chosen')?.scrollIntoView({block:'nearest'})
  }
  const unlock = $('vipForm')
  unlock.onsubmit = async (e) => {
    e.preventDefault()
    if(!lockedItem(data,k,chosen))return
    const monkey = !k && chosen === monkeyId, cat = !k && chosen === catId
    const code = monkey || cat ? $('pass').value.normalize('NFKC').trim() : $('pass').value
    $('pass').value = ''
    const bytes = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode((cat ? 'piyo-cat/v1/' : monkey ? 'piyo-monkey/v1/' : 'piyo-berry/v1/') + code),
    )
    const digest = Array.from(new Uint8Array(bytes), (v) =>
      v.toString(16).padStart(2, '0'),
    ).join('')
    if (!lockedItem(data,k,chosen) || cat !== (!k && chosen === catId) || monkey !== (!k && chosen === monkeyId)) return
    const expected = cat ? 'e30add568838eb57f846f268456c971d36c2c9ff0a5d36059bee4bc066aacd7f' : monkey
      ? '47f20711d963988c7fddf534e482b8c058f612d5808d83ca05a2636679f80c75'
      : '887c4a2b5cc67d9b53fd70c28ac9295038571117b668dbbe17f927096d969a16'
    if (digest !== expected) {
      $('report').textContent = '合言葉が違います'
      return
    }
    if(cat){
      data.catVip=true
      if(!data.owned[0].includes(catId))data.owned[0].push(catId)
    }else if(monkey){
      data.monkeyVip=true
      if(!data.owned[0].includes(monkeyId))data.owned[0].push(monkeyId)
    }else{
      data.vip=true
      data.owned.slice(0,2).forEach(a=>{if(!a.includes(vip))a.push(vip)})
    }
    save()
    paint()
    $('report').textContent = cat ? 'しろねこを解放しました！' : monkey ? 'ももざると柄パンツを解放しました！' : 'VIP！ いちごミルクの殻と武器セットを解放'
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
      title.textContent = won.length ? 'NEW × '+won.length : 'ダブり'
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
    if (rolling || k===1) return
    const catalog=k===2?hats:sets
    const seen=new Set(data.owned[k])
    const result = draw(data, k, n)
    if (!result.length) return
    rolling = true
    won = []
    results = result.map(i=>{
      if(seen.has(i)) return catalog[i][0]+'（ダブり）'
      seen.add(i)
      won.push(i)
      return catalog[i][0]+'（初）'
    })
    chosen = (won.length?won:result).reduce((a, b) => (tier(a,k) > tier(b,k) ? a : b))
    save()
    hatch()
  }
  $('one').onclick = () => roll(1)
  $('five').onclick = () => roll(5)
  $('eggTab').onclick = () => select(0)
  $('hatTab').onclick=()=>select(2)
  $('gunTab').onclick = () => select(1)
  $('wear').onclick = () => {
    if (!lockedItem(data,k,chosen) && data.owned[k].includes(chosen)) {
      data.wear[k] = chosen
      equip()
      save()
      paint()
    }
  }
  $('daily').onclick = () => {
    if (data.day !== today()) {
      data.day = today()
      reward(coinRewards.daily, 'デイリー')
      paint()
    }
  }
  $('openShop').onclick = () => {
    stop()
    $('store').showModal()
    if(model)model.rotation.y=-.32
    select(k)
  }
  $('closeShop').onclick = () => $('store').close()
  $('store').onclose = () => {
    stop()
    $('pass').value = ''
  }
  save()
  return {
    tick(t) {
      animateEggs(t,cache)
      if(renderer && $('store').open && !k && chosen>=30) renderer.render(preview,camera)
    },
    get wear() {
      return data.wear
    },
    apply,
    ko(pvp) {
      data.kills++
      const coins = koCoins(pvp,data.kills)
      reward(
        coins,
        data.kills % 5 === 0 ? '5 KO ボーナス' : 'KO',
      )
      return coins
    },
    complete() {
      reward(coinRewards.complete, '試合完走')
    },
    get open() {
      return $('store').open || news.open
    },
    close() {
      if ($('store').open) $('store').close()
    },
  }
}
