// Positions are percentages of the playfield below the score bar.
const layout=[[91,73],[9,73],[26.5,73],[73.5,73]]
const $ = id => document.getElementById(id)
const colors = ['#44f5c5','#59bcff','#ff795d','#ffda43']
const names = ['ハイハット','スネア','タム','クラッシュ']
const keys = ['K','D','F','J']
const canvas = document.querySelector('canvas'), pen = canvas.getContext('2d')
const dialog = document.querySelector('dialog')
const read = key => { try { return Number(localStorage.getItem('piyo.drum.'+key))||0 } catch { return 0 } }
function save(key,n) { try { localStorage.setItem('piyo.drum.'+key,n) } catch {} }

const tracks=[
  {id:'live',name:'僕のために生きていく',duration:'4:52',bpm:147},
  {id:'arare',name:'あられのわがままハート',duration:'2:42',bpm:150},
  {id:'ponzu',name:'ぽんずのわんわん',duration:'3:16',bpm:96},
  {id:'bestie',name:'BESTIE ALERT（リミックス）',duration:'2:51',bpm:92},
  {id:'happiness',name:'HAPPINESS',duration:'2:05',bpm:90},
  {id:'shabe',name:'喋',duration:'2:34',bpm:91}
]

export async function init(loadSong,acoustic) {
  const sound = new AudioContext()
  let track,chart,lyrics,song,beatTimes
  const [closed,open,snare,tom,crash]=await Promise.all(
    acoustic.map(sample=>sound.decodeAudioData(sample))
  )
  let hatVoice
  function drum(lane,velocity,isOpen){
    const src=sound.createBufferSource(),gain=sound.createGain()
    src.buffer=[isOpen?open:closed,snare,tom,crash][lane]
    const volume=[isOpen ? .39 : .48,.56,.39,.32][lane]*velocity
    const time=sound.currentTime
    gain.gain.value=volume
    src.connect(gain).connect(sound.destination)
    if(lane===0){
      // Closing the plates damps the previous open hit.
      if(hatVoice){
        hatVoice.gain.setTargetAtTime(0,time,.005)
        hatVoice=null
      }
      if(isOpen)hatVoice=gain
    }
    src.start(time)
    if(lane===3){
      gain.gain.setValueAtTime(volume,time+1)
      gain.gain.linearRampToValueAtTime(0,time+2.5)
      src.stop(time+2.5)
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
            const lane=[[42,44,46],[37,38,40],[41,43,45,47,48,50],[49,52,55,57,51,53,59]].findIndex(set=>set.includes(note))
            if(lane>=0)hit(lane,.3+.7*velocity/127,note===46)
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
  const beatLights=Array.from($('beats').children)
  let beatIndex=-1
  // Preserve scores earned before the first song had a picker.
  const bestKey=()=>(track.id==='live'?'row':track.id)+'-'+level+'-'+full
  let loading=false
  async function choose(index){
    if(loading)return
    const item=tracks[index]
    if(item===track&&song)return
    loading=true
    $('play').disabled=$('free').disabled=$('pick').disabled=true
    $('title').textContent=item.name
    $('best').textContent='楽曲を読み込み中…'
    // Release the previous decoded track before allocating a new AudioBuffer.
    if(source){source.disconnect();source=null}
    song=null
    try{
      const data=await loadSong(item.id)
      song=await sound.decodeAudioData(data.audio)
      chart=data.chart
      lyrics=data.lyrics
      track=item
      beatTimes=chart.beats??chart.filter(([,lane])=>lane!==2).map(([time])=>time)
      beatIndex=-1
      save('lastTrack',index)
      select()
      $('play').disabled=false
    }catch{
      song=null
      $('best').textContent='読み込み失敗。選曲から再試行してください。'
    }finally{
      loading=false
      $('free').disabled=$('pick').disabled=false
    }
  }
  function picker(){
    panel('<h2>曲を選ぶ</h2><div id="songs"></div>',[])
    tracks.forEach((item,i)=>{
      const b=document.createElement('button')
      b.dataset.song=item.id
      b.setAttribute('aria-pressed',item===track&&!!song)
      b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small><span>'+item.name+'</span><small>'+item.duration+'　'+item.bpm+' BPM</small>'
      b.onclick=()=>{dialog.close();choose(i)}
      $('songs').append(b)
    })
    const close=document.createElement('button')
    close.textContent='閉じる'
    close.onclick=()=>dialog.close()
    $('panel').append(close)
  }
  $('pick').onclick=picker
  function select(){
    for(const [id,value] of [['levels',level],['length',full]]){
      Array.from($(id).children).forEach((button,i)=>{
        button.setAttribute('aria-pressed',i===value)
        button.onclick=()=>{ if(id==='levels')level=i; else full=i; select() }
      })
    }
    if(!song)return
    $('length').children[1].textContent='フル '+track.duration
    start=full?0:(chart.short??32)
    end=full?song.duration:start+60
    notes=chart.levels?chart.levels[level]
      .filter(([t])=>t>=start+.25&&t<=end-.42)
      .map(([t,l,strength,open])=>({t,l,strength,open})):arrange(chart,level,start,end)
    $('best').textContent='★ BEST  '+read(bestKey()).toLocaleString()+'　／　'+notes.length+' ノーツ'
  }
  select()
  const previous=read('lastTrack')
  await choose(tracks[previous]?previous:0)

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
    panel('<h2>タイミング調整</h2><p>音に合わせて叩くと判定が遅い場合は＋へ</p><input aria-label="判定補正" type="range" min="-250" max="250" step="5" value="'+offset+'"><p id="ms"></p><p>中央から飛んでくる球が打面のキー表示に重なる瞬間に、その楽器を叩きます。ふつうは4分刻みが基本。2拍目と4拍目はスネア、サビでは時々8分刻みが入ります。ハイハットは白い二重丸で自動的にオープン。フリー演奏では打面の上側か Shift＋K でオープン。PCは D・F・J・K、スペースで一時停止。</p>',[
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
      if(i===0||i===3)brass.set(i,b.firstChild)
      b.onpointerdown=e=>{
        e.preventDefault()
        hit(i,1,free?i===0&&e.offsetY<b.clientHeight*.45:undefined)
      }
      pads.push(b)
      $('pads').append(b)
    })
    if(!free)notes.forEach(n=>n.done=false)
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
    panel('<h2>一時停止</h2><p>'+track.name+'</p>',[
      ['▶　つづける',()=>run(position)],['最初から',begin],['タイトルへ',home]
    ])
  }
  $('pause').onclick=pause
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('keydown',e=>{
    if(e.repeat||state!=='playing')return
    if(e.code==='Space'||e.key==='Escape'){e.preventDefault();pause();return}
    const l=keys.indexOf(e.key.toUpperCase())
    if(l>=0)hit(l,1,free?e.shiftKey:undefined)
  })
  const tolerance=.145
  function hit(l,velocity=1,openOverride){
    if(state!=='playing')return
    const t=now()-offset/1000
    flash[l]=t
    if(free){
      drum(l,velocity,openOverride)
      sparks[l]=t
      $('score').textContent=l===0?(openOverride?'オープン':'クローズ'):names[l]
      return
    }
    let nearest,delta=tolerance
    for(let i=next;i<notes.length&&notes[i].t<=t+tolerance;i++){
      const n=notes[i],diff=Math.abs(n.t-t)
      if(!n.done&&l===n.l&&diff<delta){nearest=n;delta=diff}
    }
    drum(l,velocity*(nearest?.strength??1),openOverride??nearest?.open)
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
    panel('<h2>'+(maxCombo===notes.length?'★ FULL COMBO ★':'LIVE RESULT')+'</h2><div>'+track.name+'</div><strong>'+rank+'　'+points.toLocaleString()+'</strong><p>'+(points>best?'NEW BEST　':'')+'最大 '+maxCombo+' コンボ</p><p>PERFECT '+counts[0]+'　GOOD '+counts[1]+'　MISS '+counts[2]+'</p>',[
      ['もう一度',begin],['選曲へ',()=>{home();picker()}],['タイトルへ',home]
    ])
  }
  function tick(){
    const audioTime=now(),t=audioTime-offset/1000
    if(!free){
      while(beatIndex>=0&&beatTimes[beatIndex]>t)beatIndex--
      while(beatTimes[beatIndex+1]<=t)beatIndex++
      const active=t-beatTimes[beatIndex]<.32?beatIndex%4:-1
      beatLights.forEach((light,i)=>light.classList.toggle('on',active===i))
    }
    if(free){draw(t);raf=requestAnimationFrame(tick);return}
    while(next<notes.length&&(notes[next].done||notes[next].t<t-tolerance)){
      if(!notes[next].done)judge(notes[next],2,t)
      next++
    }
    if(audioTime>=end){finish();return}
    $('meter').style.width=Math.max(0,(audioTime-start)/(end-start)*100)+'%'
    const lyric=lyrics.find(([a,b])=>a<=audioTime&&audioTime<b)
    const line=audioTime>=position?(lyric?.[2]??(lyrics.length?'':track.name)):''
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
    const lead=[1.32,1.08,.92][level]
    const ox=w*.5,oy=h*.19
    // Evaluate the same quadratic for the guides, note positions and tails.
    function path(i,a){
      const [mx,my]=[[84,21],[16,21],[34,37],[66,37]][i]
      const u=1-a
      return [u*u*ox+2*u*a*w*mx/100+a*a*xAt(i),u*u*oy+2*u*a*h*my/100+a*a*yAt(i)]
    }
    for(let i=0;i<keys.length;i++){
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
      const l=n.l,p=Math.min(1,1-dt/lead),a=p*(.91+.09*p)
      const y=yAt(l)
      const [cx,cy]=path(l,a)
      const r=unit*(1.08+.95*p)
      const c=colors[l]
      pen.globalAlpha=dt<0?Math.max(0,1+dt/tolerance):Math.min(1,p*18)
      if(dt>0&&dt<.18){
        pen.beginPath()
        pen.arc(xAt(l),y,2.35*unit,0,Math.PI*2)
        pen.strokeStyle=c
        pen.lineWidth=unit*.42
        pen.shadowColor=c
        pen.shadowBlur=unit*1.7
        pen.stroke()
        pen.shadowBlur=0
      }
      const tail=Math.max(0,a-.14)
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
      if(n.open){
        pen.beginPath()
        pen.arc(cx,cy,r+unit*.53,0,Math.PI*2)
        pen.lineWidth=unit*.22
        pen.stroke()
      }
      pen.fillStyle='#06142a'
      pen.font='1000 '+r*1.17+'px system-ui'
      pen.textAlign='center'
      pen.textBaseline='middle'
      pen.fillText(keys[l],cx,cy+r*.05)
    }
    pen.globalAlpha=1
  }
}

// Index the recording's quarter-note markers, retaining measured eighth-note
// attacks where available. Each section below refers to this song only.
function arrange(chart,level,start,end){
  const beats=[],offbeats=[]
  for(const [time,lane] of chart){
    if(lane===2)offbeats[beats.length-1]=time
    else beats.push(time)
  }
  const HAT=0,SNARE=1,TOM=2,CRASH=3
  const notes=[]
  const accents=new Set([32,64,96,136,168,200,224,272,296,336,368,400,432,508,544,576,608,632,664,676,707])
  // Fills lead into the vocal breaks and chorus downbeats. A pair is one
  // quarter note, with a dash denoting a rest on that eighth.
  const fills=[
    [60,'S- SS TT T-'],[92,'S- SS T- S-'],[116,'SS ST'],
    [124,'S- SS TT T-'],[131,'S- SS SS'],[166,'SS T-'],[198,'S- TT'],
    [221,'S- TT SS'],[262,'SS TT'],[292,'S- S- SS TT'],
    [323,'SS SS ST TT S-'],[332,'SS SS'],[366,'SS T-'],[398,'SS TT'],
    [418,'ST SS SS TT'],[428,'S- SS ST TT'],[469,'SS TT S-'],
    [506,'S- S-'],[540,'SS SS TT'],[574,'S- SS'],[605,'S- SS TT'],
    [628,'SS TT S- T-'],[662,'SS ST'],[698,'SS SS ST TT SS T-']
  ]
  const fillAt=new Map()
  for(const [first,pattern] of fills)
    pattern.split(' ').forEach((pair,i)=>fillAt.set(first+i,pair))
  for(let i=0;i<beats.length;i++){
    const t=beats[i],nextBeat=beats[i+1]
    // Stay on the local groove without letting a late transient bunch up
    // adjacent eighths. The final beat is the closing crash.
    const mid=(t+nextBeat)/2
    const off=mid+Math.max(-.012,Math.min(.012,(offbeats[i]??mid)-mid))
    const backbeat=i%4===1||i%4===3
    const chorus=(i>=136&&i<216)||(i>=336&&i<416)||(i>=544&&i<608)
    const quiet=i<32||(i>=472&&i<506)
    const lift=(i>=112&&i<134)||(i>=224&&i<296)||(i>=320&&i<334)||
      (i>=416&&i<432)||(i>=508&&i<543)||(i>=608&&i<664)||i>=676
    function add(l,when=t,strength=1,open=false){
      if(when>=start+.25&&when<=end-.42)notes.push({t:when,l,strength,open})
    }
    if([134,135,334,335,543].includes(i)||(i>664&&i<676))continue
    if(accents.has(i)){
      add(CRASH)
      if(level===2&&chorus&&nextBeat!==undefined)add(HAT,off,.64)
      continue
    }
    if(quiet){
      if(i%4===0||level>0&&i%2===0||level===2)add(HAT,t,.52)
      continue
    }
    const fill=fillAt.get(i)
    if(fill){
      const lane=fill[0]==='S'?SNARE:TOM
      if(level>0||backbeat)add(lane,t,.92)
      if(level>0&&fill[1]!=='-')add(fill[1]==='S'?SNARE:TOM,off,.77)
      continue
    }
    // Rest the hat hand on verse backbeats. Use short eighth-note
    // bursts instead of an uninterrupted stream, even on advanced.
    if(level===0){
      add(backbeat?SNARE:HAT,t,backbeat ? .93 : .8)
      continue
    }
    const energetic=chorus||lift
    const burst=level===1
      ? chorus&&i%8>=6
      : (chorus&&i%8>=4)||(lift&&i%4>=2)
    if(!backbeat||energetic||level===2)add(HAT,t,backbeat ? .77 : .95)
    if(backbeat)add(SNARE,t,chorus ? 1 : .88)
    const open=i%8===7&&energetic&&!fillAt.has(i+1)
    if(burst||open)add(HAT,off,open ? .88 : .63,open)
    if(level===2&&offbeats[i]!==undefined&&energetic&&!open){
      if(i%4===2)add(SNARE,off,.48)
      else if(i%8===3)add(TOM,off,.65)
    }
  }
  return notes
}
