import * as T from './three.module.min.js'
import { paintShell } from './design.js'
import { sets } from './collection.js?v=fest2'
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
  [0, 1, 2, 3, 4, 5, 5, 3, 2, 4, 3, 4, 1, 5, 2, 0, 1, 2][i]
export const gunName = (i) => shapes[kitName(i)]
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
  if (i) {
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
  if (kind === 1) {
    tube(dark, 0, -0.54, 0.09, 0.62)
    for (let j = 0; j < 3; j++)
      orb(j === 1 ? edge : body, 0, 0, -0.32 - j * 0.185, 0.154 - 0.014 * j)
    tube(edge, 0, -0.87, 0.139, 0.12)
    tube(dark, 0, -0.94, 0.095, 0.05)
    orb(edge, 0, -0.19, -0.14, 0.12)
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
  for (let n = 0; n < (i % 3) + 1; n++)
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
