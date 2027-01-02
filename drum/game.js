const layout=[[48.2,60.5,19,23],[29.4,66.5,19,32],[14,52.5,16,26],[38.2,24.5,17,30],[59,24.5,17,30],[66.8,67,20,34],[18,15.5,21,31],[85,50.5,23,36],[81.8,16.5,21,32]]
const $ = id => document.getElementById(id)
const colors = ['#fa5149','#199dde','#ffbc25','#6bd94e','#18d6b9','#b28cff','#fd70c2','#ff8c30','#fe66aa']
const names = ['キック','スネア','ハイハット','ハイタム','ロータム','フロア','クラッシュ L','ライド','クラッシュ R']
const keys = ['F','J','K','R','T','L','Q','O','P']
const canvas = document.querySelector('canvas'), pen = canvas.getContext('2d')
const dialog = document.querySelector('dialog')
const read = key => { try { return Number(localStorage.getItem('piyo.drum.'+key))||0 } catch { return 0 } }
function save(key,n) { try { localStorage.setItem('piyo.drum.'+key,n) } catch {} }

export async function init(chart, lyrics, bytes, acoustic) {
  const sound = new AudioContext()
  const song = await sound.decodeAudioData(bytes)
  const hits=await Promise.all([0,1,2,4,5,6,7,8,9].map(async i=>{
    if(i<2)return sound.decodeAudioData(acoustic[i])
    const file=await fetch('hit'+i+'.wav')
    return sound.decodeAudioData(await file.arrayBuffer())
  }))
  let alternate=false
  function drum(lane,velocity){
    const src=sound.createBufferSource(),gain=sound.createGain()
    if(lane===1)alternate=!alternate
    src.buffer=hits[lane]
    src.playbackRate.value=[1,alternate?1.012:1,1,1.75,1.48,.88,1,1,1][lane]
    gain.gain.value=[.55,.6,.45,.6,.6,.6,.4,.39,.4][lane]*velocity
    src.connect(gain).connect(sound.destination)
    src.start()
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
            const lane=[[35,36],[37,38,40],[42,44,46],[48,50],[45,47],[41,43],[49,55],[51,53,59],[52,57]].findIndex(set=>set.includes(note))
            if(lane>=0)hit(lane,.3+.7*velocity/127)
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
  const bestKey=()=>'kit-'+level+'-'+full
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
    panel('<h2>タイミング調整</h2><p>音に合わせて叩くと判定が遅い場合は＋へ</p><input aria-label="判定補正" type="range" min="-250" max="250" step="5" value="'+offset+'"><p id="ms"></p><p>上から落ちる球が打面の英字に重なる瞬間に、その楽器を叩きます。むずかしいでは同時打ちも登場。PCでは各楽器の英字キーで演奏、スペースで一時停止。</p>',[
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
    layout.forEach(([x,y,w,h],i)=>{
      const b=document.createElement('button')
      Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
      b.style.setProperty('--c',colors[i])
      b.innerHTML='<b>'+keys[i]+'</b><span>'+names[i]+'</span>'
      b.onpointerdown=e=>{e.preventDefault();hit(i)}
      pads.push(b)
      $('pads').append(b)
    })
    const pedal=document.createElement("button")
    pedal.id="pedal"
    pedal.setAttribute("aria-label","キックペダル")
    pedal.onpointerdown=e=>{e.preventDefault();hit(0)}
    $("pads").append(pedal)
    // Match the instrument texture to the four cymbals around their stands.
    for(const [i,x,y,w,h] of [[2,14,52.7,15,24],[6,17.95,15.8,20.3,30],[7,85.1,50.8,22,34.8],[8,81.7,16.7,20.3,31]]){
      const plate=document.createElement('div')
      plate.className='brass'
      const left=x-w/2,top=y-h/2
      Object.assign(plate.style,{left:left+'%',top:top+'%',width:w+'%',height:h+'%',
        backgroundSize:10000/w+'% '+10000/h+'%',backgroundPosition:100*left/(100-w)+'% '+100*top/(100-h)+'%'})
      $('pads').prepend(plate)
      brass.set(i,plate)
    }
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
  function hit(l,velocity=1){
    if(state!=='playing')return
    const t=now()-offset/1000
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
    const top=free?0:h*.5
    const xAt=i=>layout[i][0]*w/100
    const yAt=i=>top+layout[i][1]*(h-top)/100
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
    // Separate the near and far cymbals at the top. Travel time is identical
    // for all targets so simultaneous notes always arrive together.
    const entry=[48.2,30,4,39,58,67,18,96,82]
    // Bend the two outside paths around the shoulder of each crash.
    function laneX(i,a){
      const start=w*entry[i]/100
      const distance=i===2||i===7?a**4:a
      return start+(xAt(i)-start)*distance
    }
    const lead=[1.48,1.22,1.04][level]
    for(let i=0;i<keys.length;i++){
      if(level===0&&i>1)continue
      pen.beginPath()
      pen.moveTo(laneX(i,0),0)
      for(let j=1;j<=16;j++)pen.lineTo(laneX(i,j/16),yAt(i)*j/16)
      pen.strokeStyle=colors[i]+'44'
      pen.lineWidth=unit*.16
      pen.stroke()
    }
    for(let i=next;i<notes.length;i++){
      const n=notes[i],dt=n.t-t
      if(dt>lead)break
      if(n.done)continue
      const l=n.l,p=Math.min(1,1-dt/lead),a=p*(.73+.27*p)
      const y=yAt(l)
      const cx=laneX(l,a),cy=y*a
      const r=unit*(1.22+.88*p)
      const c=colors[l]
      pen.globalAlpha=dt<0?Math.max(0,1+dt/tolerance):1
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
      const trail=pen.createLinearGradient(cx,cy-5*r,cx,cy)
      trail.addColorStop(0,c+'00')
      trail.addColorStop(1,c+'bd')
      stroke(laneX(l,Math.max(0,a-5*r/y)),cy-5*r,cx,cy,trail,r*1.28)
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
      if(level===2&&step<29)notes.push({t,l:2})
      continue
    }
    const accent=beat%64===0?6:8
    const cymbal=step===0?accent:step<16?2:7
    const part=step>=29?step-26:l
    notes.push({t,l:level===1&&step%8===0?cymbal:part})
    if(level===2&&step<29&&step%2===0)notes.push({t,l:cymbal})
  }
  return notes
}
