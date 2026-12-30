import { Ray, Vector3, Box3, Sphere } from './three.module.min.js'
export const pads = [-10.5, -3.5, 3.5, 10.5],
  sizes = [2, 4, 6, 8]
export const containers = [
  [-7, -6, 0],
  [7, -9, 1],
  [-11, 6, 1],
  [9, 5, 0],
  [4, 15, 2],
  [-12, -16, 2],
  [14, -16, 0],
  [-6, 16, 1],
  [15, -1, 2],
]
export const dividers = [
  [-4, 2],
  [5, 10],
  [13, 12],
  [-13, -2],
  [1, -13],
  [-13, 13],
  [10, -3],
]
const bounds = (x, z, w, h, d) =>
  new Box3().setFromCenterAndSize(
    new Vector3(x, h / 2, z),
    new Vector3(w, h, d),
  )
const cover = [
  ...containers.map(([x, z]) =>
    bounds(x, z, 6, Math.abs(z) > 14 || x === -11 ? 6.2 : 3.1, 2.84),
  ),
  ...dividers.map(([x, z]) => bounds(x, z, 3, 1.34, 1)),
]
const starts = [
  [0, 9],
  [0, -9],
  [16, 8],
  [-16, -8],
  [9, -16],
  [-16, 16],
  [-8, 10],
  [17, -9],
]
export const padAt = ([x, , z]) =>
  pads.findIndex((a) => Math.abs(x - a) <= 2.85 && Math.abs(z + 4) <= 2.85)
const vector = (a) =>
  Array.isArray(a) && a.length === 3 && a.every(Number.isFinite)
export class Hub {
  clients = new Map()
  rooms = pads.map(() => ({ ids: [], limit: 0, end: 0 }))
  serial = 0
  add(id, send, now = Date.now()) {
    const p = { id, send, seen: now, life: 0 }
    this.clients.set(id, p)
    this.place(p, null, now)
  }
  place(p, match, now) {
    const slot = match ? match.ids.indexOf(p.id) : 0
    const locations =
      match && p.match === match
        ? starts.slice().sort((a, b) => this.safety(b, p) - this.safety(a, p))
        : null
    const [x, z] = match
      ? locations
        ? locations[0]
        : starts[slot]
      : [Math.random() * 3 - 1.5, 8]
    Object.assign(p, {
      match,
      deadUntil: 0,
      killer: 0,
      knockoutKit: 0,
      melee: 0,
      pitch: 0,
      load: 0,
      wear: p.wear || [0, 0],
      xyz: [x, 0, z],
      yaw: match ? Math.atan2(x, z) : 0,
      low: 1,
      hp: 100,
      life: p.life + 1,
      shield: now + 1200,
      fire: 0,
      ammo: 30,
      moved: now,
    })
    if (!match) p.kills = 0
  }
  safety([x, z], p) {
    return Math.min(
      ...p.match.ids
        .filter((id) => id !== p.id)
        .map((id) => this.clients.get(id))
        .filter((q) => q.hp)
        .map((q) => Math.hypot(x - q.xyz[0], z - q.xyz[2])),
    )
  }
  exit(p) {
    for (const r of this.rooms) {
      const i = r.ids.indexOf(p.id)
      if (i < 0) continue
      r.ids.splice(i, 1)
      r.end = 0
      if (!r.ids.length) r.limit = 0
      delete r.prep
      if (r.coop && i===0) { r.limit=0; delete r.coop }
    }
  }
  drop(id) {
    const p = this.clients.get(id)
    if (!p) return
    this.exit(p)
    this.clients.delete(id)
    if(p.team){
      const mate=this.clients.get(p.team.mate)
      if(mate)mate.send({type:'duoEnd'})
    }
    if (p.match) p.match.ids = p.match.ids.filter((i) => i !== id)
  }
  input(id, m, now = Date.now()) {
    const p = this.clients.get(id)
    if (!p || !m || m.life !== p.life) return
    p.seen = now
    if(p.team){
      if(m.type!=='duo'||!Array.isArray(m.packet)||!m.packet.every(Number.isFinite))return
      const [event,...a]=m.packet
      if(a.some(n=>Math.abs(n)>1e7))return
      const valid=event===0&&a.length===8&&a[0]>=-20&&a[0]<=20&&a[2]>=-20&&a[2]<=20
        ||event===1&&!p.team.host&&a.length===5&&Number.isInteger(a[0])&&a[4]>=0&&a[4]<=3&&a[1]>=1&&a[1]<=8
        ||p.team.host&&(
          event===2&&a.length>=3&&(a.length-3)%10===0&&a.length<=113&&a[0]>=0&&a[0]<=100
          ||event===3&&a.length===4
          ||event===4&&a.length===7
          ||event===5&&a.length===2&&a[0]>=0&&a[0]<=100&&a[1]>=0
          ||event===6&&a.length===2
          ||event===10&&a.length===0
          ||event===11&&a.length===3&&Math.abs(a[0])<=13&&Math.abs(a[1])<=13)
        ||!p.team.host&&event===12&&a.length===1&&Number.isInteger(a[0])
        ||!p.team.host&&event===8&&a.length===1&&[-1,0,1,2,3,4].includes(a[0])
        ||!p.team.host&&event===9&&a.length===3&&a.every(v=>Math.abs(v)<=22)
        ||!p.team.host&&event===7&&a.length===1&&a[0]>0&&a[0]<=18
      if(!valid)return
      if(!p.packetAt||now-p.packetAt>=1000){p.packetAt=now;p.packetCount=0}
      if(++p.packetCount>160)return
      this.clients.get(p.team.mate)?.send({type:'duo',packet:m.packet})
      return
    }
    if (p.deadUntil || (p.match && now >= p.match.until) || p.match?.result)
      return
    if (m.type === 'move' && vector(m.xyz) && Number.isFinite(m.yaw)) {
      const [x, y, z] = m.xyz
      if (
        y < 0 ||
        y > 1.65 ||
        Math.abs(x) > (p.match ? 19.3 : 15) ||
        Math.abs(z) > (p.match ? 19.3 : 12)
      )
        return
      if (
        Math.hypot(x - p.xyz[0], z - p.xyz[2]) >
        1 + 12 * Math.min(1, (now - p.moved) / 1000)
      )
        return
      if (
        p.match &&
        cover.some((b) => b.distanceToPoint(new Vector3(x, 0.25, z)) < 0.49)
      )
        return
      Object.assign(p, {
        xyz: m.xyz,
        yaw: m.yaw,
        pitch: Math.abs(m.pitch) <= 1 ? Number(m.pitch) : 0,
        wear:
          Array.isArray(m.wear) &&
          m.wear.length === 2 &&
          m.wear.every((x,slot) => Number.isInteger(x) && x >= 0 && x <= (slot ? 18 : 42))
            ? (Number.isInteger(m.hat)&&m.hat>0&&m.hat<=25?[...m.wear,m.hat]:m.wear)
            : p.wear,
        load: m.load >= 0 && m.load <= 1.5 ? Number(m.load) : 0,
        low: [0.5, 0.67, 1].includes(m.low) ? m.low : 1,
        moved: now,
      })
      if (!p.match) {
        const i = padAt(m.xyz),
          r = this.rooms[i]
        if (!r?.ids.includes(id)) {
          this.exit(p)
          if (r && (!r.coop||m.duoReady===2) && r.ids.length < (r.limit || 1)) r.ids.push(id)
        }
      }
    } else if (!p.match && (m.type==='coop'||m.type==='ready')){
      const r=this.rooms[padAt(p.xyz)]
      if(!r?.ids.includes(id))return
      if(m.type==='ready'){
        if(r.prep && m.rev===r.prep.rev && typeof m.ready==='boolean'){
          r.prep.ready[r.ids.indexOf(id)]=m.ready
        }
        return
      }
      if(m.version!==2||r.ids[0]!==id||!Number.isInteger(m.map)||m.map<0||m.map>4||![0,3,5,10].includes(m.limit))return
      if(!r.limit||r.prep&&m.rev===r.prep.rev){
        r.limit=2
        r.coop={map:m.map,limit:m.limit,hard:!!m.hard}
        if(r.prep)r.prep={rev:++this.serial,ready:[false,false]}
      }
    } else if (!p.match && m.type === 'size' && sizes.includes(m.size)) {
      const r = this.rooms[padAt(p.xyz)]
      if (r && r.ids[0] === id && !r.limit) r.limit = m.size
    } else if (
      p.match &&
      m.type === 'slash' &&
      now >= p.melee &&
      now >= p.fire
    ) {
      p.melee = now + 455
      p.fire = now + 400
      const start = new Vector3(...p.xyz)
      start.y += 1.1 * p.low
      const forward = new Vector3(-Math.sin(p.yaw), 0, -Math.cos(p.yaw))
      let nearest = 2.35,
        victim
      for (const key of p.match.ids) {
        const q = this.clients.get(key)
        if (q === p) continue
        q.send({ type: 'slash', by: id })
        if (!q.hp || now < q.shield) continue
        const delta = new Vector3(...q.xyz)
        delta.y += 1.06 * q.low
        delta.sub(start)
        const distance = delta.length()
        if (distance > nearest || delta.dot(forward) < 0.52 * distance) continue
        const ray = new Ray(start, delta.normalize()),
          hit = new Vector3()
        if (
          cover.some(
            (b) => ray.intersectBox(b, hit) && start.distanceTo(hit) < distance,
          )
        )
          continue
        nearest = distance
        victim = q
      }
      if (victim) this.damage(p, victim, 50, now)
    } else if (p.match && m.type === 'fire' && vector(m.dir) && now >= p.fire) {
      const d = new Vector3(...m.dir)
      if (Math.abs(d.length() - 1) > 0.01) return
      if (now - p.fire > 1250) p.ammo = 30
      p.fire = now + (--p.ammo ? 85 : 1400)
      if (!p.ammo) p.ammo = 30
      const start = new Vector3(...p.xyz)
      start.y += 1.4 * p.low
      const ray = new Ray(start, d.normalize()),
        point = new Vector3()
      let distance = 60,
        victim
      for (const b of cover)
        if (ray.intersectBox(b, point))
          distance = Math.min(distance, start.distanceTo(point))
      for (const key of p.match.ids) {
        const q = this.clients.get(key)
        if (q === p) continue
        q.send({ type: 'beam', by: id, from: start.toArray(), dir: m.dir })
        const c = new Vector3(...q.xyz)
        c.y += 1.06 * q.low
        if (
          q.hp > 0 &&
          now >= q.shield &&
          ray.intersectSphere(new Sphere(c, 0.71 * q.low ** 0.48), point) &&
          start.distanceTo(point) < distance
        ) {
          victim = q
          distance = start.distanceTo(point)
        }
      }
      if (victim) this.damage(p, victim, 25, now)
    }
  }
  damage(p, victim, damage, now) {
    p.send({ type: 'hit', ko: victim.hp <= damage })
    victim.hp = Math.max(0, victim.hp - damage)
    if (!victim.hp) {
      p.kills++
      victim.deadUntil = now + 5000
      victim.killer = p.id
      victim.knockoutKit = p.wear[1]
    }
  }
  finish(match, result, now) {
    match.result = result
    match.end = now + 7500
  }
  tick(now = Date.now()) {
    for (const p of this.clients.values())
      if (now - p.seen > 15000) this.drop(p.id)
    for (const r of this.rooms) {
      if (!r.limit || r.ids.length !== r.limit) continue
      if(r.coop){
        r.prep??={rev:++this.serial,ready:[false,false]}
        if(!r.prep.ready.every(Boolean))continue
        for(const [i,id] of r.ids.entries()){
          const p=this.clients.get(id),mate=this.clients.get(r.ids[1-i])
          p.team={mate:mate.id,host:i===0}
          p.send({type:'duoStart',...p.team,...r.coop,wear:mate.wear})
        }
        delete r.coop;delete r.prep
        Object.assign(r,{ids:[],limit:0,end:0})
        continue
      }
      if (!r.end) r.end = now + 10000
      if (now < r.end) continue
      const match = { id: ++this.serial, until: now + 180000, ids: r.ids }
      for (const id of r.ids) this.place(this.clients.get(id), match, now)
      Object.assign(r, { ids: [], limit: 0, end: 0 })
    }
    for (const p of this.clients.values()) {
      const m = p.match
      if (m && !m.result && m.ids.length < 2)
        this.finish(m, '対戦相手が退出しました', now)
      if (m && !m.result && now >= m.until) {
        const ranking = m.ids
          .map((id) => this.clients.get(id))
          .sort((a, b) => b.kills - a.kills)
        this.finish(
          m,
          ranking
            .map(
              (q) =>
                1 +
                ranking.findIndex((a) => a.kills === q.kills) +
                '位　PIYO ' +
                q.id +
                '　' +
                q.kills +
                ' KO',
            )
            .join('\n'),
          now,
        )
      }
      if (m && !m.result && p.deadUntil && now >= p.deadUntil)
        this.place(p, m, now)
      if (m?.result && now >= m.end) this.place(p, null, now)
    }
    const groups = new Map()
    for (const {
      id,
      xyz,
      yaw,
      low,
      hp,
      life,
      kills,
      match,team,
      deadUntil,
      killer,
      knockoutKit,
      wear,
      pitch,
      load,
    } of this.clients.values()) {
      if(team)continue
      if (!groups.has(match)) groups.set(match, [])
      groups.get(match).push({
        id,
        xyz,
        yaw,
        low,
        hp,
        life,
        kills,
        killer,
        knockoutKit,
        wear,
        pitch,
        load,
        wait: Math.max(0, Math.ceil((deadUntil - now) / 1000)),
      })
    }
    const rooms = this.rooms.map((r) => ({
      ...r,
      seconds: Math.max(0, Math.ceil((r.end - now) / 1000)),
    }))
    for (const p of this.clients.values())
      if(!p.team)p.send({
        type: 'world',
        me: p.id,
        left: p.match
          ? Math.max(0, Math.ceil((p.match.until - now) / 1000))
          : 0,
        match: p.match?.id || 0,
        result: p.match?.result,
        players: groups.get(p.match),
        coopVersion: 2,
        rooms: p.match ? undefined : rooms,
      })
  }
}
