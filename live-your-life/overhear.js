// One visit per speaker. Advance with gameplay time, independently of input.
function createOverhear(people) {
  const nearby = new Set()
  let speaker = null, age = 0, alpha = 0, leaving = false
  const distance = (a,b) => Math.hypot(a.x-b.x,(a.z-b.z)*1.3)
  const inReach = (a,b) => distance(a,b)<221
  function update(player, dt) {
    let closest = null, best = Infinity
    for (const person of people) {
      const d = distance(player,person)
      if (d > 255) nearby.delete(person)
      if (inReach(player,person) && d < best && !nearby.has(person)) {
        closest = person
        best = d
      }
    }
    if (speaker) {
      age += dt
      if (!nearby.has(speaker) || (!speaker.interactive && age > (speaker.second?6.6:3.6))) leaving = true
      alpha = leaving ? Math.max(0, alpha-dt/.24) : Math.min(1, alpha+dt/.19)
      if (!alpha) speaker = null
    }
    if (!speaker && closest) {
      speaker = closest
      nearby.add(speaker)
      age = 0
      leaving = false
    }
    return speaker
  }
  function paint(g, width, current) {
    if (current) return bubble(g,width,current[0],current[1],1)
    if (!speaker)return
    if (!speaker.second)return bubble(g,width,speaker,speaker.line,alpha)
    const fade=Math.min(1,Math.abs(age-2)/.18)
    return bubble(g,width,speaker,age<2?speaker.line:speaker.second,alpha*fade)
  }
  function bubble(g,width,speaker,line,alpha) {
    if (!speaker || alpha<=0) return
    g.save()
    g.globalAlpha *= alpha*(2-alpha)
    g.font='400 27px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif'
    g.textAlign='center'
    g.textBaseline='middle'
    const w=Math.min(width-40,Math.ceil(g.measureText(line).width)+40)
    // Allow a reply to sit to one side so it clears the listener's face.
    const center=speaker.x+(speaker.bubbleSide||0)*(w/2-34)
    const x=Math.max(20,Math.min(width-20-w,center-w/2))
    const y=speaker.z-speaker.height-79+5*(1-alpha)
    const tip=Math.max(x+20,Math.min(x+w-20,speaker.x))
    g.beginPath()
    g.moveTo(x+6,y)
    g.lineTo(x+w-6,y)
    g.lineTo(x+w,y+6)
    g.lineTo(x+w,y+46)
    g.lineTo(x+w-6,y+52)
    g.lineTo(tip+9,y+52)
    g.lineTo(tip,y+63)
    g.lineTo(tip-9,y+52)
    g.lineTo(x+6,y+52)
    g.lineTo(x,y+46)
    g.lineTo(x,y+6)
    g.closePath()
    g.shadowColor='#12121a77'
    g.shadowBlur=7
    g.shadowOffsetY=3
    g.fillStyle='#121922ed'
    g.fill()
    g.shadowColor='transparent'
    g.lineWidth=1.5
    g.strokeStyle='#dcc795'
    g.stroke()
    g.fillStyle='#fff9ea'
    g.fillText(line,x+w/2,y+27,w-40)
    g.restore()
    return {x:x+w+2,y:y+52,opacity:alpha}
  }
  return {update,paint,bubble,inReach,close(){speaker=null;alpha=0}}
}
