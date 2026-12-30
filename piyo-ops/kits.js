import * as T from './three.module.min.js'
import { paintShell } from './design.js'
import { weapons as sets, dragonId } from './collection.js?v=kitten2'
export const effects = [
  '閃光',
  '泡しぶき',
  'ハート',
  '蜂の巣',
  'ソーダの泡',
  '潮の輪',
  '桜吹雪',
  '墨しぶき',
  '葉の舞',
  '稲妻',
  '火の粉',
  '氷柱',
  '水の輪',
  '流れ星',
  '光の羽',
  '金貨',
  '花火',
  '爪の閃光',
  '黒龍・焔葬',
]
const shapes = [
  'ライフル',
  'バブル砲',
  'ツイン',
  'ドラム砲',
  'レールガン',
  'ロング',
]
export const kitName = (i) =>
  [0, 1, 2, 3, 4, 5, 5, 3, 2, 4, 3, 4, 1, 5, 2, 0, 1, 2, 5][i]
export const gunName = (i) => i===2 ? 'キャンディツイン' : shapes[kitName(i)]
const cache = new Map()
function build(i) {
  const [, base, accent] = sets[i],
    kind = kitName(i)
  const mat = (color, metalness = 0.35) =>
    new T.MeshStandardMaterial({ color, roughness: 0.34, metalness })
  const body = mat('#' + base),
    edge = mat('#' + accent),
    dark = mat(0x233045),
    bright = mat(0xf5ffff, 0.64)
  if (i && i!==dragonId) {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = '#' + base
    g.fillRect(0, 0, 512, 256)
    paintShell(g, i, base, accent, sets[i][3])
    body.map = new T.CanvasTexture(c)
    body.map.colorSpace = T.SRGBColorSpace
    body.color.set(0xffffff)
  }
  const gun = new T.Group(),
    blade = new T.Group()
  const add = (parent, g, m, x, y, z) => {
    const o = new T.Mesh(g, m)
    o.position.set(x, y, z)
    parent.add(o)
    return o
  }
  const box = (m, y, z, w, h, l, x = 0) =>
    add(gun, new T.BoxGeometry(w, h, l), m, x, y, z)
  const tube = (m, y, z, r, l, x = 0) => {
    const o = add(gun, new T.CylinderGeometry(r, r, l, 16), m, x, y, z)
    o.rotation.x = Math.PI / 2
    return o
  }
  const orb = (m, x, y, z, r) =>
    add(gun, new T.SphereGeometry(r, 16, 10), m, x, y, z)
  const grip = box(dark, -0.17, 0.13, 0.105, 0.32, 0.125)
  grip.rotation.x = -0.35
  box(body, 0, 0, 0.17, 0.18, 0.48)
  box(edge, 0.085, -0.04, 0.135, 0.035, 0.41)
  box(dark, 0, 0.29, 0.12, 0.1, 0.21)
  for (let s of [-1, 1]) {
    box(edge, 0.135, -0.04, 0.018, 0.09, 0.045, s * 0.06)
    box(edge, 0, 0.02, 0.018, 0.085, 0.24, s * 0.09)
  }
  box(edge, 0.18, -0.04, 0.136, 0.016, 0.045)
  if(i===dragonId){
    dark.color.set(0x15121c)
    body.metalness=.72
    edge.color.set(0xd69743)
    const ember=new T.MeshBasicMaterial({color:0xff4110,toneMapped:false})
    const gold=new T.MeshBasicMaterial({color:0xffca58,toneMapped:false})
    // A matching monkey crest on both sides of the receiver.
    const crest=document.createElement('canvas')
    crest.width=crest.height=128
    const pen=crest.getContext('2d')
    function disc(x,y,r,fill){
      pen.fillStyle=fill;pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fill()
    }
    disc(64,64,63,'#eaba68');disc(64,64,57,'#1c1420')
    for(const x of [26,102])disc(x,65,14,'#ffbb58')
    disc(64,62,39,'#cb6d24')
    for(const x of [49,79])disc(x,63,20,'#ffdd83')
    disc(64,79,25,'#ffdd83')
    for(const x of [46,82])disc(x,63,6,'#24111f')
    disc(64,81,6,'#391e20')
    const stamp=new T.CanvasTexture(crest)
    stamp.colorSpace=T.SRGBColorSpace
    const crestMat=new T.MeshBasicMaterial({map:stamp,alphaTest:.5})
    for(const s of [-1,1]){
      const badge=add(gun,new T.PlaneGeometry(.146,.146),crestMat,s*.101,0,.153)
      badge.rotation.y=s*Math.PI/2
    }
    // Forged scales, swept horns and open jaws around the bore.
    function plate(m,s,x,points,depth=.018){
      const outline=new T.Shape(points.map(([z,y])=>new T.Vector2(-z,y)))
      const geo=new T.ExtrudeGeometry(outline,{depth,bevelThickness:.004,bevelSize:.004,bevelSegments:1})
      geo.rotateY(Math.PI/2)
      add(gun,geo,m,x*s-(s<0?depth:0),0,0)
    }
    tube(dark,0,-.66,.061,.94)
    tube(ember,0,-.62,.085,.69)
    tube(body,0,-1.05,.079,.165)
    for(const z of [-1.11,-1.02,-.8,-.38])tube(edge,0,z,.093,.026)
    box(body,-.18,-.12,.125,.245,.17).rotation.x=.29
    box(dark,.12,.02,.11,.07,.25)
    tube(body,.195,.005,.077,.37)
    for(const z of [-.18,.18])tube(edge,.195,z,.088,.03)
    tube(dark,.195,.199,.069,.012)
    tube(ember,.195,.207,.041,.004)
    for(const s of [-1,1]){
      plate(body,s,.078,[[-.66,.06],[-.87,.128],[-1.1,.072],[-1.14,.018],[-.94,.031],[-.83,-.05],[-.68,-.08]])
      plate(edge,s,.1,[[-.76,.10],[-.51,.23],[-.69,.075]])
      plate(ember,s,.102,[[-.77,.082],[-.92,.072],[-.88,.046]])
      plate(gold,s,.124,[[-.83,.071],[-.91,.069],[-.87,.061]])
      plate(body,s,.08,[[-.73,-.04],[-1.1,-.08],[-1.05,-.125],[-.78,-.129]])
      for(let j=0;j<4;j++){
        const z=-1.1+j*.052
        plate(edge,s,.097,[[z,.031],[z+.035,.027],[z+.018,-.021]])
      }
      for(let j=0;j<7;j++){
        const z=-.72+j*.116
        plate(j%3?body:edge,s,.101,[[z,.061],[z+.2,.145],[z+.117,.01],[z+.19,-.067],[z+.045,-.044]])
        plate(ember,s,.122,[[z,.058],[z+.127,.105],[z+.059,.052]])
      }
      plate(body,s,.121,[[-.39,.064],[-.093,.299],[-.158,.131],[.01,.172],[-.155,.021]])
      plate(edge,s,.143,[[-.378,.062],[-.11,.273],[-.22,.126]])
    }
  } else if (kind === 1) {
    tube(dark, 0, -0.54, 0.09, 0.62)
    for (let j = 0; j < 3; j++)
      orb(j === 1 ? edge : body, 0, 0, -0.32 - j * 0.185, 0.154 - 0.014 * j)
    tube(edge, 0, -0.87, 0.139, 0.12)
    tube(dark, 0, -0.94, 0.095, 0.05)
    orb(edge, 0, -0.19, -0.14, 0.12)
  } else if(i===2){
    const icing=mat(0xfff8ef,.06), jam=mat(0xff6487,.12), mint=mat(0x60c988,.1)
    const biscuit=mat(0xe9913c,.12),chocolate=mat(0x702b36,.2)
    edge.color.set(0xffa9ca);dark.color.set(0xea8cae)
    const pastry=(m,x,y,z,w,h,l)=>{
      const p=orb(m,x,y,z,1);p.scale.set(w,h,l);return p
    }
    // Spiral candy sticks and a dipped wafer magazine.
    for(const s of [-1,1]){
      const x=s*.084
      tube(icing,0,-.571,.076,.694,x)
      const path=Array.from({length:81},(_,j)=>new T.Vector3(x+.075*Math.cos(j*.37),.075*Math.sin(j*.37),-.29-j*.0074))
      add(gun,new T.TubeGeometry(new T.CatmullRomCurve3(path),80,.019,6),edge,0,0,0)
      tube(jam,0,-.926,.102,.086,x)
      tube(icing,0,-.963,.091,.036,x)
      tube(chocolate,0,-.985,.059,.016,x)
    }
    box(body,-.015,-.242,.308,.208,.288)
    box(icing,.057,-.226,.321,.041,.31)
    box(jam,-.068,-.226,.315,.029,.314)
    box(biscuit,-.221,-.185,.134,.258,.157).rotation.x=.18
    for(let j=0;j<5;j++)box(chocolate,-.14-j*.043,-.167-j*.008,.138,.011,.157).rotation.x=.18
    tube(body,.175,.014,.088,.263)
    tube(icing,.175,.013,.094,.048)
    tube(jam,.175,-.111,.097,.042)
    tube(chocolate,.175,.151,.072,.016)
    for(const s of [-1,1]){
      // Mint leaves, a glossy strawberry and whipped cream scallops.
      for(let j=0;j<5;j++)pastry(icing,s*.147,.064,-.352+j*.062,.03,j%2?.048:.071,.04)
      const fruit=pastry(jam,s*.103,.148,-.27,.091,.136,.103)
      fruit.rotation.x=.38
      for(let j=-1;j<=1;j++)pastry(mint,s*.108,.264,-.234+.046*j,.052,.023,.062).rotation.x=j*.34
      for(let j=-1;j<=1;j++)pastry(icing,s*.192,.147+j*.028,-.27+j*.044,.007,.015,.009)
      // Peppermint medallion with a raised spiral on both faces.
      const disk=(m,r,x)=>add(gun,new T.CylinderGeometry(r,r,.03,32),m,s*x,0,.035).rotateZ(Math.PI/2)
      disk(biscuit,.151,.114);disk(icing,.136,.133)
      const swirl=Array.from({length:72},(_,j)=>new T.Vector3(s*.152,Math.cos(j*.21)*j*.00172,.035+Math.sin(j*.21)*j*.00172))
      add(gun,new T.TubeGeometry(new T.CatmullRomCurve3(swirl),72,.015,6),jam,0,0,0)
    }
    box(body,0,.305,.172,.15,.192)
    box(icing,0,.397,.184,.158,.036)
    box(edge,0,.438,.196,.197,.06)
  } else if (kind === 2) {
    for (let s of [-1, 1]) {
      tube(body, 0, -0.54, 0.081, 0.7, s * 0.086)
      tube(dark, 0, -0.9, 0.072, 0.11, s * 0.086)
      tube(edge, 0, -0.79, 0.09, 0.045, s * 0.086)
    }
    box(edge, -0.088, -0.39, 0.27, 0.06, 0.26)
    box(body, -0.19, -0.1, 0.11, 0.31, 0.14).rotation.x = 0.35
  } else if (kind === 3) {
    tube(dark, 0, -0.57, 0.148, 0.66)
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3
      tube(body, Math.sin(a) * 0.086, -0.63, 0.04, 0.75, Math.cos(a) * 0.086)
    }
    for (let z of [-0.39, -0.82]) tube(edge, 0, z, 0.164, 0.075)
    const drum = tube(body, -0.165, -0.17, 0.162, 0.22)
    drum.rotation.set(0, 0, Math.PI / 2)
  } else if (kind === 4) {
    for (let s of [-1, 1]) {
      box(body, 0.025, -0.55, 0.072, 0.17, 0.8, s * 0.1)
      box(edge, 0.11, -0.57, 0.044, 0.02, 0.67, s * 0.1)
      for (let j = 0; j < 4; j++)
        box(
          dark,
          0.07,
          -0.29 - j * 0.125,
          0.024,
          0.14,
          0.058,
          s * 0.14,
        ).rotation.x = 0.43
    }
    tube(bright, 0, -0.63, 0.038, 0.84)
    box(body, -0.175, -0.1, 0.12, 0.2, 0.21).rotation.x = 0.5
  } else {
    tube(dark, 0, -0.72, 0.04, 0.88)
    box(body, 0, -0.44, 0.15, 0.15, 0.47)
    tube(edge, 0, -1.04, 0.073, 0.18)
    tube(dark, 0.17, -0.12, 0.071, 0.44)
    tube(edge, 0.17, -0.33, 0.089, 0.1)
    box(body, -0.16, -0.08, 0.115, 0.22, 0.19).rotation.x = 0.23
  }
  if(i!==dragonId&&i!==2) for (let n = 0; n < (i % 3) + 1; n++)
    box(edge, -0.065, -0.37 - n * 0.09, 0.19, 0.028, 0.035)
  if (i === 6 || i === 14 || i === 17)
    for (let j = 0; j < 3; j++)
      for (let s of [-1, 1])
        box(
          edge,
          0.09,
          -0.43 - j * 0.09,
          0.026,
          0.19 - j * 0.02,
          0.055,
          s * 0.09,
        ).rotation.x = 0.72
  const coords = [
    [
      [0, 0.052],
      [0.41, 0.052],
      [0.61, -0.04],
      [0, -0.055],
    ],
    [
      [0, 0.05],
      [0.29, 0.12],
      [0.52, 0.06],
      [0.58, -0.02],
      [0.39, -0.12],
      [0, -0.05],
    ],
    [
      [0, 0.055],
      [0.43, 0.05],
      [0.58, 0.13],
      [0.46, -0.04],
      [0.23, -0.09],
      [0, -0.06],
    ],
    [
      [0, 0.095],
      [0.47, 0.095],
      [0.52, -0.125],
      [0.09, -0.125],
      [0, -0.06],
    ],
    [
      [0, 0.06],
      [0.19, 0.06],
      [0.16, 0.12],
      [0.61, 0],
      [0.16, -0.11],
      [0.19, -0.05],
      [0, -0.05],
    ],
    [
      [0, 0.05],
      [0.49, 0.075],
      [0.78, 0.16],
      [0.62, 0.03],
      [0.31, -0.03],
      [0, -0.05],
    ],
  ][kind]
  const shape = new T.Shape(coords.map(([x, y]) => new T.Vector2(x, y)))
  const knife = add(
    blade,
    new T.ExtrudeGeometry(shape, {
      depth: 0.025,
      bevelSize: 0.009,
      bevelThickness: 0.006,
      bevelSegments: 1,
    }),
    [body, bright],
    0,
    0,
    0,
  )
  knife.rotation.y = Math.PI / 2
  add(blade, new T.BoxGeometry(0.08, 0.28, 0.04), edge, 0, 0, 0)
  add(blade, new T.BoxGeometry(0.069, 0.08, 0.29), dark, 0, 0, 0.15)
  for (let j = 0; j < 4; j++)
    add(
      blade,
      new T.BoxGeometry(0.08, 0.088, 0.023),
      edge,
      0,
      0,
      0.065 + 0.062 * j,
    )
  return { gun, blade }
}
export function arm(root, i, preview = false) {
  if (root.userData.kit !== i || preview) {
    if (!cache.has(i)) cache.set(i, build(i))
    const models = cache.get(i)
    for (const child of [...root.children]) {
      if (child.name === 'custom' || child.name === 'blade')
        child.removeFromParent()
      else child.visible = i === 0
    }
    if (i) {
      const gun = models.gun.clone()
      gun.name = 'custom'
      root.add(gun)
    }
    const b = models.blade.clone()
    b.name = 'blade'
    root.add(b)
    if (preview) {
      b.position.set(0, -0.5, -0.15)
      b.rotation.z = 0.18
    } else b.visible = false
    root.userData.kit = i
  }
}
export function swing(root, t) {
  const b = root.getObjectByName('blade')
  if (!b) return
  for (const c of root.children)
    c.visible =
      c === b ? t > 0 : t <= 0 && (c.name === 'custom' || !root.userData.kit)
  if (t > 0) {
    const a = t / 0.4
    b.position.set(
      0.16 - 0.47 * Math.sin(a * Math.PI),
      0.13 * Math.sin(a * Math.PI),
      -0.19,
    )
    b.rotation.set(0.28, 1.8 * a - 0.85, 0.6)
  }
}
const particles = new Map()
export function particleKit(id) {
  if (particles.has(id)) return particles.get(id)
  const [, base, accent] = sets[id]
  let geo
  if ([1, 4, 7, 16].includes(id)) geo = new T.SphereGeometry(0.13, 10, 7)
  else if ([5, 12].includes(id)) geo = new T.TorusGeometry(0.18, 0.025, 6, 20)
  else if ([6, 8, 14].includes(id)) {
    geo = new T.SphereGeometry(0.13, 8, 5)
    geo.scale(0.65, 1.58, 0.19)
  } else if ([10, 11].includes(id)) {
    geo = new T.OctahedronGeometry(0.19)
    geo.scale(0.5, 2, 0.5)
  } else if ([3, 15].includes(id)) {
    geo = new T.CylinderGeometry(0.15, 0.15, 0.045, id === 3 ? 6 : 14)
    geo.rotateX(1.57)
  } else {
    const shape = new T.Shape()
    if (id === 17) {
      shape.moveTo(-0.04, -0.36)
      shape.quadraticCurveTo(0.12, 0.1, -0.1, 0.34)
      shape.quadraticCurveTo(0.03, 0.12, -0.04, -0.36)
    } else if (id === 2) {
      shape.moveTo(0, 0.08)
      shape.bezierCurveTo(-0.18, 0.36, -0.34, 0.05, 0, -0.19)
      shape.bezierCurveTo(0.34, 0.05, 0.18, 0.36, 0, 0.08)
    } else if (id === 9) {
      for (const [x, y] of [
        [0, 3],
        [-2, 0],
        [0, 0],
        [-1, -3],
        [2, 1],
        [0, 1],
      ])
        shape.lineTo(x * 0.085, y * 0.085)
    } else {
      const n = id === 13 ? 5 : 4
      for (let j = 0; j < n * 2; j++) {
        const a = (j * Math.PI) / n,
          r = j % 2 ? 0.065 : 0.25
        shape.lineTo(Math.sin(a) * r, Math.cos(a) * r)
      }
    }
    geo = new T.ShapeGeometry(shape)
  }
  const mats = [base, accent, 'fff8cd'].map(
    (c) =>
      new T.MeshBasicMaterial({
        color: '#' + c,
        side: T.DoubleSide,
        toneMapped: false,
        transparent: true,
        opacity: [1, 4].includes(id) ? 0.68 : 0.96,
        depthWrite: false,
      }),
  )
  const result = { geo, mats }
  particles.set(id, result)
  return result
}
