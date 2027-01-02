const $ = id => document.getElementById(id)
const colors = ['#fa5149','#199dde','#e89a12']
const names = ['キック','スネア','ハイハット']
const keys = ['F','J','K']
const canvas = document.querySelector('canvas'), pen = canvas.getContext('2d')
const dialog = document.querySelector('dialog')
const read = key => { try { return Number(localStorage.getItem('piyo.drum.'+key))||0 } catch { return 0 } }
function save(key,n) { try { localStorage.setItem('piyo.drum.'+key,n) } catch {} }

export async function init(chart, lyrics, bytes) {
  const sound = new AudioContext()
  const song = await sound.decodeAudioData(bytes)
  const hits=await Promise.all([0,1,2,3].map(async i=>{
    const file=await fetch('hit'+i+'.wav')
    return sound.decodeAudioData(await file.arrayBuffer())
  }))
  let alternate=false
  function drum(lane,velocity){
    const src=sound.createBufferSource(),gain=sound.createGain()
    if(lane===1)alternate=!alternate
    src.buffer=hits[lane===1&&alternate?3:lane]
    gain.gain.value=[.69,.62,.45][lane]*velocity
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
            const lane=[[35,36],[37,38,40],[42,44,46,49,51,57]].findIndex(set=>set.includes(note))
            if(lane>=0&&lane<lanes)hit(lane,.3+.7*velocity/127)
          }
        }
        label.textContent=midi.inputs.size?'MIDI 接続中　'+midi.inputs.size+' 台':'USBドラムを接続してください'
      }
      midi.onstatechange=refresh
      refresh()
    }catch{label.textContent='MIDIの使用許可を確認してください'}
  }

  let level=1,full=0,offset=read('offset'),lanes,notes
  let state='menu',source,start,end,origin,position,raf
  let combo,maxCombo,counts,points,next,hitAt,flash
  const bestKey=()=>level+'-'+full
  function select(){
    for(const [id,value] of [['levels',level],['length',full]]){
      Array.from($(id).children).forEach((button,i)=>{
        button.setAttribute('aria-pressed',i===value)
        button.onclick=()=>{ if(id==='levels')level=i; else full=i; select() }
      })
    }
    lanes=level===2?3:2
    start=full?0:32
    end=full?song.duration:92
    notes=chart.filter(([t,l,d])=>t>=start+.25&&t<=end-.42&&(level===0 ? l===0 : d<=level&&l<lanes))
      .map(([t,l],i)=>({t,l:level?l:i%2}))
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
    panel('<h2>タイミング調整</h2><p>音に合わせて叩くと判定が遅い場合は＋へ</p><input aria-label="判定補正" type="range" min="-250" max="250" step="5" value="'+offset+'"><p id="ms"></p><p>光るラインに重なったら、同じ色のパッドをタップ。PCでは F・J・K、スペースで一時停止。</p>',[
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
  function begin(){
    combo=maxCombo=next=points=0
    counts=[0,0,0]
    flash=Array(lanes).fill(-10)
    hitAt=-10
    $('combo').textContent=$('judge').textContent=''
    $('score').textContent='0000000'
    $('pads').replaceChildren()
    for(let i=0;i<lanes;i++){
      const b=document.createElement('button')
      b.style.setProperty('--c',colors[i])
      b.innerHTML='<img alt="" draggable="false" src="pad'+i+'.webp"><span><b>'+keys[i]+'</b> '+names[i]+'</span>'
      b.onpointerdown=e=>{e.preventDefault();hit(i)}
      $('pads').append(b)
    }
    notes.forEach(n=>n.done=false)
    $('home').hidden=true
    $('stage').hidden=false
    run(start)
  }
  $('play').onclick=begin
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
    if(l>=0&&l<lanes)hit(l)
  })
  const tolerance=.145
  function hit(l,velocity=1){
    if(state!=='playing')return
    const t=now()-offset/1000
    drum(l,velocity)
    flash[l]=t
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
    $('cue').textContent=remain>1?'光るラインでタップ！':remain>0?Math.ceil(remain*3):''
    $('judge').style.opacity=Math.max(0,Math.min(1,(.42-t+hitAt)*6))
    const age=t-Math.max(...flash)
    $('stage').style.setProperty('--light',age<0?0:Math.max(0,1-age*4))
    draw(t)
    raf=requestAnimationFrame(tick)
  }
  function draw(t){
    const scale=Math.min(devicePixelRatio,2)
    const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    pen.clearRect(0,0,w,h)
    const width=w*.96/lanes,line=h*.91,speed=h/(level===2?1.28:1.55)
    const center=l=>w*.02+width*(l+.5)
    const thick=Math.min(width*.24,h*.065)
    for(let l=0;l<lanes;l++){
      const x=center(l),age=t-flash[l]
      const on=age>=0&&age<.12
      $('pads').children[l].classList.toggle('lit',on)
      pen.fillStyle=colors[l]+(on?'68':'21')
      pen.fillRect(x-width*.48,0,width*.96,h)
      pen.strokeStyle=colors[l]
      pen.lineWidth=3*scale
      pen.beginPath()
      pen.roundRect(x-width*.4,line-thick*.6,width*.8,thick*1.2,thick)
      pen.stroke()
      if(age>=0&&age<.3){
        pen.fillStyle='#ffef9c'
        pen.globalAlpha=1-age/.3
        for(let j=0;j<12;j++){
          const a=Math.PI*j/11,r=age*width*(1+j%3)
          pen.fillRect(x+Math.cos(a)*r,line-Math.sin(a)*r,4*scale,4*scale)
        }
        pen.globalAlpha=1
      }
    }
    pen.fillStyle='#fff'
    pen.shadowColor='#ffec65'
    pen.shadowBlur=10*scale
    pen.fillRect(0,line,w,2*scale)
    pen.shadowBlur=0
    for(let i=next;i<notes.length;i++){
      const n=notes[i],y=line-(n.t-t)*speed
      if(y< -thick)break
      if(n.done)continue
      const x=center(n.l)
      pen.fillStyle=colors[n.l]
      pen.strokeStyle='white'
      pen.lineWidth=2*scale
      pen.beginPath()
      pen.roundRect(x-width*.37,y-thick/2,width*.74,thick,thick)
      pen.fill()
      pen.stroke()
      pen.fillStyle='white'
      pen.font='bold '+thick*.8+'px system-ui'
      pen.textAlign='center'
      pen.textBaseline='middle'
      pen.fillText(keys[n.l],x,y)
    }
  }
}
