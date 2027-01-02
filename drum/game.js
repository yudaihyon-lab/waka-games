// Positions are percentages of the playfield below the score bar.
const layout=[[88,86],[12,86],[88,64.5],[12,64.5],[88,43],[12,43],[12,21.5],[88,21.5]]
const $ = id => document.getElementById(id)
const colors = ['#ff6256','#56bbff','#f493ec','#8ff05d','#2cebd9','#c095ff','#ffdb42','#ff9835']
const names = ['キック','スネア 左','スネア 右','ハイタム','ミドルタム','ロータム','スプラッシュ','クラッシュ']
const keys = ['J','F','K','D','L','S','A',';']
const canvas = document.querySelector('canvas'), pen = canvas.getContext('2d')
const dialog = document.querySelector('dialog')
const read = key => { try { return Number(localStorage.getItem('piyo.drum.'+key))||0 } catch { return 0 } }
function save(key,n) { try { localStorage.setItem('piyo.drum.'+key,n) } catch {} }

export async function init(chart, lyrics, bytes, acoustic) {
  const sound = new AudioContext()
  const song = await sound.decodeAudioData(bytes)
  const [kick,snare,tom2,drTom,splash,crash]=await Promise.all(
    acoustic.map(sample=>sound.decodeAudioData(sample))
  )
  // The two toms have nearly the same fundamental. Tune tom2 around drTom.
  const padsAudio=[
    [kick,1,.55], [snare,1,.6], [snare,1,.6],
    [tom2,2**(5/12),.5], [drTom,1,.38], [tom2,2**(-4/12),.5],
    [splash,1,.42], [crash,1,.32]
  ]
  function drum(lane,velocity){
    const src=sound.createBufferSource(),gain=sound.createGain()
    const [sample,rate,volume]=padsAudio[lane]
    src.buffer=sample
    src.playbackRate.value=rate
    gain.gain.value=volume*velocity
    src.connect(gain).connect(sound.destination)
    const now=sound.currentTime
    src.start(now)
    // Let the attack ring out, then fade to silence before releasing the voice.
    if(sample===splash||sample===crash){
      const duration=sample===splash?1:2.5
      gain.gain.setValueAtTime(volume*velocity,now+duration*.4)
      gain.gain.linearRampToValueAtTime(0,now+duration)
      src.stop(now+duration)
    }
  }

  // General MIDI percussion. Ask only when the player chooses to connect.
  let midi
  async function connect(){
    const label=dialog.querySelector('#midi')
    try{
      midi=await navigator.requestMIDIAccess({sysex:false})
      function refresh(){
        for(const port of midi.inputs.values()){
          port.onmidimessage=({data:[status,note,velocity]})=>{
            if((status&240)!==144||!velocity)return
            const lane=[[35,36],[38],[37,40],[48,50],[45,47],[41,43],[55,42,44,46],[49,52,57,51,53,59]].findIndex(set=>set.includes(note))
            if(lane>=0)hit(lane,.3+.7*velocity/127,note===38)
          }
        }
        label.textContent=midi.inputs.size?'MIDI 接続中　'+midi.inputs.size+' 台':'USBドラムを接続してください'
      }
      midi.onstatechange=refresh
      refresh()
    }catch{label.textContent='MIDIの使用許可を確認してください'}
  }

  let level=1,full=0,offset=read('offset'),notes,free=false
  let state='menu',source,start,end,origin,position,raf
  let combo,maxCombo,counts,points,next,hitAt,flash
  const bestKey=()=>'split-'+level+'-'+full
  function select(){
    for(const [id,value] of [['levels',level],['length',full]]){
      Array.from($(id).children).forEach((button,i)=>{
        button.setAttribute('aria-pressed',i===value)
        button.onclick=()=>{ if(id==='levels')level=i; else full=i; select() }
      })
    }
    start=full?0:32
    end=full?song.duration:92
    notes=arrange(chart,level,start,end)
    $('best').textContent='★ BEST  '+read(bestKey()).toLocaleString()+'　／　'+notes.length+' ノーツ'
  }
  select()

  function panel(content,buttons){
    $('panel').innerHTML=content
    for(const [i,[title,action]] of buttons.entries()){
      const b=document.createElement('button')
      b.textContent=title
      if(i===0)b.className='primary'
      b.onclick=()=>{dialog.close();action()}
      $('panel').append(b)
    }
    dialog.showModal()
  }
  dialog.oncancel=e=>{if(state!=='menu')e.preventDefault()}
  $('settings').onclick=()=>{
    panel('<h2>タイミング調整</h2><p>音に合わせて叩くと判定が遅い場合は＋へ</p><input aria-label="判定補正" type="range" min="-250" max="250" step="5" value="'+offset+'"><p id="ms"></p><p>中央から飛んでくる球が打面のキー表示に重なる瞬間に、その楽器を叩きます。むずかしいでは同時打ちも登場。PCでは左手 A S D F、右手 J K L ； で演奏、スペースで一時停止。</p>',[
      ['決定',()=>{offset=Number(slider.value);save('offset',offset)}],
      ['キーの保存を解除',()=>{try{localStorage.removeItem('drum.live.key1')}catch{}}]
    ])
    if(navigator.requestMIDIAccess){
      const button=document.createElement('button')
      button.id='midi'
      button.textContent=midi?.inputs.size?'MIDI 接続中':'電子ドラムを接続（MIDI）'
      button.onclick=connect
      $('panel').append(button)
    }
    const slider=dialog.querySelector('input')
    slider.oninput=()=>$('ms').textContent=slider.value+' ms'
    slider.oninput()
  }

  function home(){
    state='menu'
    $('stage').hidden=true
    $('home').hidden=false
    select()
  }
  let pads
  const brass=new Map()
  const sparks=Array(keys.length)
  function begin(practice=false){
    free=practice
    $('stage').classList.toggle('free',free)
    sparks.fill(-10)
    brass.clear()
    $('mode').textContent=free?'FREE SESSION':'SCORE'
    $('pause').textContent=free?'終了':'Ⅱ'
    $('pause').setAttribute('aria-label',free?'終了':'一時停止')
    $('meter').style.width='0'
    $('lyric').textContent=$('cue').textContent=''

    combo=maxCombo=next=points=0
    counts=[0,0,0]
    flash=Array(keys.length).fill(-10)
    hitAt=-10
    $('combo').textContent=$('judge').textContent=''
    $('score').textContent=free?'フリー演奏':'0000000'
    $('pads').replaceChildren()
    pads=[]
    layout.forEach(([x,y],i)=>{
      const b=document.createElement('button')
      b.style.left=x+'%'
      b.style.top=y+'%'
      b.style.setProperty('--c',colors[i])
      b.dataset.part=i
      b.innerHTML='<i></i><b>'+keys[i]+'</b><span>'+names[i]+'</span>'
      if(i>=6)brass.set(i,b.firstChild)
      b.onpointerdown=e=>{e.preventDefault();hit(i)}
      pads.push(b)
      $('pads').append(b)
    })
    notes.forEach(n=>n.done=false)
    $('home').hidden=true
    $('stage').hidden=false
    if(free){
      sound.resume()
      state='playing'
      origin=0
      tick()
    }else run(start)
  }
  $('play').onclick=()=>begin()
  $('free').onclick=()=>begin(true)
  const now=()=>sound.currentTime-origin
  async function run(from){
    state='loading'
    try { await sound.resume() } catch {home();return}
    const gain=sound.createGain()
    source=sound.createBufferSource()
    source.buffer=song
    source.connect(gain).connect(sound.destination)
    const when=sound.currentTime+1.85
    origin=when-from
    gain.gain.setValueAtTime(.74,when)
    if(!full && from===start){
      gain.gain.setValueAtTime(0,when)
      gain.gain.linearRampToValueAtTime(.74,when+.45)
    }
    gain.gain.setValueAtTime(.74,Math.max(when,origin+end-.65))
    gain.gain.linearRampToValueAtTime(0,origin+end)
    source.start(when,from,end-from)
    state='playing'
    position=from
    tick()
    if(document.hidden)pause()
  }
  function pause(){
    if(state!=='playing')return
    if(free){cancelAnimationFrame(raf);home();return}
    position=Math.min(end-.001,Math.max(position,now()))
    cancelAnimationFrame(raf)
    source.stop()
    state='paused'
    panel('<h2>一時停止</h2><p>僕のために生きていく</p>',[
      ['▶　つづける',()=>run(position)],['最初から',begin],['タイトルへ',home]
    ])
  }
  $('pause').onclick=pause
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('keydown',e=>{
    if(e.repeat||state!=='playing')return
    if(e.code==='Space'||e.key==='Escape'){e.preventDefault();pause();return}
    const l=keys.indexOf(e.key.toUpperCase())
    if(l>=0)hit(l)
  })
  const tolerance=.145
  function hit(l,velocity=1,sharedSnare=false){
    if(state!=='playing')return
    const t=now()-offset/1000
    // A single MIDI snare head can play either side. Touch and keys stay distinct.
    if(sharedSnare&&!free){
      let best=tolerance
      for(let i=next;i<notes.length&&notes[i].t<=t+tolerance;i++){
        const n=notes[i],delta=Math.abs(n.t-t)
        if(!n.done&&(n.l===1||n.l===2)&&delta<best){best=delta;l=n.l}
      }
    }
    drum(l,velocity)
    flash[l]=t
    if(free){
      sparks[l]=t
      $('score').textContent=names[l]
      return
    }
    let nearest,delta=tolerance
    for(let i=next;i<notes.length&&notes[i].t<=t+tolerance;i++){
      const n=notes[i],diff=Math.abs(n.t-t)
      if(!n.done&&l===n.l&&diff<delta){nearest=n;delta=diff}
    }
    if(nearest)judge(nearest,delta<=.063?0:1,t)
    else if(now()>=position && combo){
      combo=0
      $('combo').textContent=''
    }
  }
  function judge(note,result,t){
    note.done=true
    if(result!==2)sparks[note.l]=t
    counts[result]++
    combo=result===2?0:combo+1
    maxCombo=Math.max(maxCombo,combo)
    points=Math.round(1e6*(counts[0]+.6*counts[1])/notes.length)
    $('score').textContent=String(points).padStart(7,'0')
    $('combo').textContent=combo>1?combo+' COMBO':''
    hitAt=t
    $('judge').style.color=['#ffdf57','#69ffea','#ff948f'][result]
    $('judge').textContent=['PERFECT','GOOD','MISS'][result]
  }
  function finish(){
    state='result'
    const best=read(bestKey())
    if(points>best)save(bestKey(),points)
    const rank=points>=950000?'S':points>=850000?'A':points>=700000?'B':'C'
    panel('<h2>'+(maxCombo===notes.length?'★ FULL COMBO ★':'LIVE RESULT')+'</h2><strong>'+rank+'　'+points.toLocaleString()+'</strong><p>'+(points>best?'NEW BEST　':'')+'最大 '+maxCombo+' コンボ</p><p>PERFECT '+counts[0]+'　GOOD '+counts[1]+'　MISS '+counts[2]+'</p>',[
      ['もう一度',begin],['タイトルへ',home]
    ])
  }
  function tick(){
    const audioTime=now(),t=audioTime-offset/1000
    if(free){draw(t);raf=requestAnimationFrame(tick);return}
    while(next<notes.length&&(notes[next].done||notes[next].t<t-tolerance)){
      if(!notes[next].done)judge(notes[next],2,t)
      next++
    }
    if(audioTime>=end){finish();return}
    $('meter').style.width=Math.max(0,(audioTime-start)/(end-start)*100)+'%'
    const lyric=lyrics.find(([a,b])=>a<=audioTime&&audioTime<b)
    const line=audioTime>=position&&lyric?lyric[2]:''
    if($('lyric').textContent!==line)$('lyric').textContent=line
    const remain=position-audioTime
    $('cue').textContent=remain>1?'球が打面に重なったら叩こう！':remain>0?Math.ceil(remain*3):''
    $('judge').style.opacity=Math.max(0,Math.min(1,(.42-t+hitAt)*6))
    draw(t)
    raf=requestAnimationFrame(tick)
  }

  function draw(t){
    const scale=Math.min(devicePixelRatio,2)
    const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    pen.clearRect(0,0,w,h)
    const unit=Math.min(w/89,h/50.55)
    const xAt=i=>layout[i][0]*w/100
    const yAt=i=>layout[i][1]*h/100
    function stroke(x,y,x2,y2,color,width){
      pen.strokeStyle=color
      pen.lineWidth=width
      pen.beginPath()
      pen.moveTo(x,y)
      pen.lineTo(x2,y2)
      pen.stroke()
    }
    for(let i=0;i<keys.length;i++){
      const age=t-flash[i],x=xAt(i),y=yAt(i)
      pads[i].classList.toggle('lit',age>=0&&age<.12)
      const plate=brass.get(i)
      if(plate){
        const tilt=age>=0&&age<.7?Math.sin(age*39)*Math.exp(-age*6):0
        plate.style.transform=tilt?'perspective(360px) rotateX('+tilt*28+'deg) rotateZ('+tilt*4+'deg)':''
        plate.style.filter=tilt?'brightness('+(1+tilt*.42)+')':''
      }
      const elapsed=t-sparks[i]
      if(elapsed>=0&&elapsed<.32){
        const phase=elapsed/.32
        pen.globalAlpha=1-phase
        for(let j=0;j<15;j++){
          const angle=j*2.4,r=unit*(2.2+phase*(6+j%6))
          const dx=Math.cos(angle),dy=Math.sin(angle)
          const py=y+dy*r+phase*phase*unit*3
          stroke(x+dx*r,py,x+dx*(r+unit*1.35),py+dy*unit*1.35,j%3?'#fff7b9':colors[i],.31*unit)
        }
        pen.globalAlpha=1
      }
    }
    if(free)return
    const lead=[1.48,1.22,1.04][level]
    const ox=w*.5,oy=h*.42
    // Evaluate the same quadratic for the guides, note positions and tails.
    function path(i,a){
      const bend=h*(layout[i][1]-54)*.009
      return [ox+(xAt(i)-ox)*a,oy+(yAt(i)-oy)*a+2*a*(1-a)*bend]
    }
    for(let i=0;i<keys.length;i++){
      if(level===0&&i>1)continue
      pen.beginPath()
      pen.moveTo(ox,oy)
      for(let j=1;j<=24;j++)pen.lineTo(...path(i,j/24))
      pen.strokeStyle=colors[i]+'64'
      pen.lineWidth=unit*.19
      pen.stroke()
    }
    const glow=pen.createRadialGradient(ox,oy,0,ox,oy,unit*6)
    glow.addColorStop(0,'#fff')
    glow.addColorStop(.23,'#99edffb0')
    glow.addColorStop(1,'#40a5ff00')
    pen.fillStyle=glow
    pen.fillRect(ox-unit*6,oy-unit*6,unit*12,unit*12)
    pen.beginPath()
    pen.arc(ox,oy,unit*2.35,0,Math.PI*2)
    pen.lineWidth=unit*.14
    pen.strokeStyle='#c8faff'
    pen.stroke()
    for(let i=next;i<notes.length;i++){
      const n=notes[i],dt=n.t-t
      if(dt>lead)break
      if(n.done)continue
      const l=n.l,p=Math.min(1,1-dt/lead),a=p*(.73+.27*p)
      const y=yAt(l)
      const [cx,cy]=path(l,a)
      const r=unit*(1.22+.88*p)
      const c=colors[l]
      pen.globalAlpha=dt<0?Math.max(0,1+dt/tolerance):Math.min(1,p*18)
      if(dt>0&&dt<.42){
        pen.beginPath()
        pen.arc(xAt(l),y,2.35*unit,0,Math.PI*2)
        pen.strokeStyle=c
        pen.lineWidth=unit*.42
        pen.shadowColor=c
        pen.shadowBlur=unit*1.7
        pen.stroke()
        pen.shadowBlur=0
      }
      const tail=Math.max(0,a-.21)
      const [tx,ty]=path(l,tail)
      const trail=pen.createLinearGradient(tx,ty,cx,cy)
      trail.addColorStop(0,c+'00')
      trail.addColorStop(1,c+'cf')
      pen.beginPath()
      pen.moveTo(tx,ty)
      for(let j=1;j<=8;j++)pen.lineTo(...path(l,tail+(a-tail)*j/8))
      pen.strokeStyle=trail
      pen.lineWidth=r*1.12
      pen.stroke()
      const ball=pen.createRadialGradient(cx-r*.35,cy-r*.53,0,cx,cy,r)
      ball.addColorStop(0,'white')
      ball.addColorStop(.34,c)
      ball.addColorStop(.8,c)
      ball.addColorStop(1,'#18213e')
      pen.beginPath()
      pen.arc(cx,cy,r,0,Math.PI*2)
      pen.fillStyle=ball
      pen.shadowColor=c
      pen.shadowBlur=unit*1.35
      pen.fill()
      pen.shadowBlur=0
      pen.lineWidth=unit*(dt<.063?.32:.15)
      pen.strokeStyle='white'
      pen.stroke()
      pen.fillStyle='#06142a'
      pen.font='1000 '+r*1.17+'px system-ui'
      pen.textAlign='center'
      pen.textBaseline='middle'
      pen.fillText(keys[l],cx,cy+r*.05)
    }
    pen.globalAlpha=1
  }
}

// Keep the original onset times. Add tom fills at the end of phrases
// and a second hand on strong beats in the advanced arrangement.
function arrange(chart,level,start,end){
  const notes=[]
  let beat=-1
  for(const [t,l] of chart){
    if(l!==2)beat++
    if(t<start+.25||t>end-.42)continue
    const step=beat%32
    if(level===0){
      if(l===0)notes.push({t,l:beat%4===0?0:1})
      continue
    }
    if(l===2){
      if(level===2&&step<29)notes.push({t,l:step%2===0?2:3})
      continue
    }
    // Keep two-note chords on opposite hands. End each phrase with a tom fill.
    const fill=[3,4,5]
    const part=step>=29?fill[step-29]:l===0?0:step%8===5?2:1
    const accent=beat%64===0?6:7
    if(level===1&&step%8===0){
      notes.push({t,l:step===0?accent:step===16?6:0})
    }else if(level===2&&step<29&&step%2===0){
      const pair=step===0?(accent===6?[6,0]:[1,7]):[step%8===4?5:3,0]
      for(const lane of pair)notes.push({t,l:lane})
    }else notes.push({t,l:part})
  }
  return notes
}
