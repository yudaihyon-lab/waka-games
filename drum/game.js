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
    panel('<h2>タイミング調整</h2><p>音に合わせて叩くと判定が遅い場合は＋へ</p><input aria-label="判定補正" type="range" min="-250" max="250" step="5" value="'+offset+'"><p id="ms"></p><p>輪が縮んで中央の印に重なる瞬間に、その楽器を叩きます。むずかしいでは同時打ちも登場。PCでは各楽器の英字キーで演奏、スペースで一時停止。</p>',[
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
  function begin(practice=false){
    free=practice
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
    layout.forEach(([x,y,w,h],i)=>{
      const b=document.createElement('button')
      Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
      b.style.setProperty('--c',colors[i])
      b.innerHTML='<b>'+keys[i]+'</b><span>'+names[i]+'</span>'
      b.onpointerdown=e=>{e.preventDefault();hit(i)}
      $('pads').append(b)
    })
    const pedal=document.createElement("button")
    pedal.id="pedal"
    pedal.setAttribute("aria-label","キックペダル")
    pedal.onpointerdown=e=>{e.preventDefault();hit(0)}
    $("pads").append(pedal)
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
    $('cue').textContent=remain>1?'輪が重なったら叩こう！':remain>0?Math.ceil(remain*3):''
    $('judge').style.opacity=Math.max(0,Math.min(1,(.42-t+hitAt)*6))
    draw(t)
    raf=requestAnimationFrame(tick)
  }

  function draw(t){
    const scale=Math.min(devicePixelRatio,2)
    const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    pen.clearRect(0,0,w,h)
    const unit=Math.min(w/100,h/54)
    function circle(i,r,color,width,fill=false){
      const [x,y]=layout[i]
      pen.beginPath()
      pen.arc(w*x/100,h*y/100,r*unit,0,Math.PI*2)
      pen.lineWidth=width*unit
      pen.strokeStyle=color
      if(fill){pen.fillStyle=fill;pen.fill()}
      pen.stroke()
    }
    for(let i=0;i<keys.length;i++){
      const age=t-flash[i]
      $('pads').children[i].classList.toggle('lit',age>=0&&age<.12)
      if(age>=0&&age<.28){
        pen.globalAlpha=1-age/.28
        circle(i,3+age*24,'white',.34,colors[i]+'66')
      }
    }
    pen.globalAlpha=1
    if(free)return
    const lead=level===0?1:.76
    for(let i=next;i<notes.length;i++){
      const n=notes[i],dt=n.t-t
      if(dt>lead)break
      if(n.done)continue
      const radius=2.45+Math.max(0,dt)*6/lead
      pen.globalAlpha=Math.min(1,(lead-dt)*10)
      circle(n.l,radius,'#071021bb',1.02,colors[n.l]+'44')
      circle(n.l,radius,dt<.065?'white':colors[n.l],.64)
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
