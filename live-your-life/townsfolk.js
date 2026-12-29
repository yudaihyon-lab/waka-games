// Coordinates in the original 1536 x 1024 sheet. Seams follow clothing,
// keeping the basket and pack on the torso, and the cane grip on the base.
const Townsfolk = (() => {
  const {point, at, mount, debug} = PaperBones
  const skins = {
    baker: {
      slot:0, waist:[197,505], neck:[213,391], tempo:3.8, tilt:-1,
      collar:[[118,395],[175,385],[200,403],[234,388],[261,388],[277,398]],
      belt:[[116,608],[135,597],[153,523],[180,513],[197,506],[217,510],[216,632]]
    },
    porter: {
      slot:1, waist:[539,523], neck:[547,359], tempo:4.5, tilt:1,
      collar:[[483,372],[521,371],[566,364],[601,340],[633,319],[648,282],[666,261]],
      belt:[[468,607],[480,532],[566,533],[597,527],[631,572],[631,592]]
    },
    mechanic: {
      slot:2, waist:[978,516], neck:[965,369], tempo:3.45, tilt:-1,
      collar:[[918,371],[945,370],[975,374],[1002,376]],
      belt:[[912,615],[918,541],[923,494],[968,498],[1000,499],[1029,501],[1034,617]]
    },
    elder: {
      slot:3, waist:[1324,504], neck:[1314,390], tempo:5.2, tilt:1,
      collar:[[1258,404],[1292,399],[1320,394],[1343,395],[1378,379],[1418,379]],
      belt:[[1242,501],[1273,510],[1303,518],[1352,491],[1388,516],[1436,547]]
    }
  }

  // Cut once. A narrow underlap inside each joint covers the breathing range.
  function cut(image, skin, top, bottom) {
    const x = skin.slot * 384
    const edge = line => [[x,line[0][1]],...line,[x+384,line.at(-1)[1]]]
    const outline = [...edge(top),...edge(bottom).reverse()]
    const y = Math.min(...outline.map(p=>p[1]))
    const part = document.createElement('canvas')
    part.width = 384
    part.height = Math.max(...outline.map(p=>p[1])) - y
    const g = part.getContext('2d')
    g.translate(-x,-y)
    for (const [a,b] of outline) g.lineTo(a,b)
    g.clip()
    g.drawImage(image,0,0)
    return {part,x,y}
  }

  function prepare(image,styles=skins,feet=812,top=155) {
    const overlap = line => line.map(([x,y])=>[x,y-7])
    const parts = {}
    for (const [name,s] of Object.entries(styles)) {
      parts[name] = [
        cut(image,s,overlap(s.belt),[[s.waist[0],feet+18]]),
        cut(image,s,overlap(s.collar),s.belt),
        cut(image,s,[[s.neck[0],top]],s.collar)
      ]
    }

    // Origin is the ground beneath the actor. Phase is in cycles.
    return function draw(g,name,seconds,scale=.344,phase=0,bones=false) {
      const s = styles[name]
      const [base,body,head] = parts[name]
      const waist = point(...s.waist), neck = point(...s.neck)
      const t = 2*Math.PI*(seconds/s.tempo+phase)
      const inhale = (1-Math.cos(t))*.5
      const lean = .009*Math.sin(t)*s.tilt
      const nod = lean + s.tilt*(.019*Math.sin(t-.6)+.026*Math.sin(.5*t))
      const spine = point(waist.x,waist.y-3.6*inhale)
      const pivot = at(spine,lean,neck.x-waist.x,neck.y-waist.y)
      g.save()
      g.scale(scale,scale)
      g.translate(-waist.x,-feet)
      g.drawImage(base.part,base.x,base.y)
      mount(g,spine,lean,()=>g.drawImage(body.part,body.x-waist.x,body.y-waist.y))
      mount(g,pivot,nod,()=>g.drawImage(head.part,head.x-neck.x,head.y-neck.y))
      if (bones) debug(g,[[point(waist.x,808),waist,pivot],[pivot,at(pivot,nod,0,-120)]])
      g.restore()
    }
  }
  return {prepare,names:Object.keys(skins)}
})()
