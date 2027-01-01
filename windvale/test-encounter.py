from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for width,height,reduced in [(844,390,'no-preference'),(1024,768,'reduce')]:
  p=b.new_page(viewport=dict(width=width,height=height),reduced_motion=reduced)
  p.on("pageerror",lambda e:print('error',e))
  def route(r):
   file=r.request.url.split('test.local/')[1]
   if file in ['windvale/encounter.js','piyo-ops/three.module.min.js']:return r.fulfill(path=root/file)
   r.fulfill(body='<style>body{background:#fc0191;margin:0}</style>',content_type='text/html')
  p.route('**/*',route)
  p.goto('https://test.local/')
  p.evaluate("""async()=>{
    window.api=await import('/windvale/encounter.js')
    const T=await import('/piyo-ops/three.module.min.js')
    const scene=new T.Scene(),g=api.rustle(scene,1,.2,3)
    g(true,.25);const a=scene.children[0]
    if(!a.visible||a.matrix.elements[13]!==.2)throw Error('grass')
    g(false);if(a.visible)throw Error('hide')
    const obs=api.observers(scene)
    obs.sync([['peer',2,3,4,0,0,null,true]])
    if(!obs.show('peer',.2,1))throw Error('cloud')
    document.body.append(scene.children[1].material.map.image)
    obs.sync([]);if(scene.children.length!==1||obs.show('peer',.2,1))throw Error('cleanup')
    obs.dispose()
    const stage=new T.Scene(),cam=new T.PerspectiveCamera(50,2,.1,20),r=new T.WebGLRenderer()
    cam.position.z=5
    const actors=[-1,1].map(x=>{const m=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());m.position.x=x;stage.add(m);return m})
    let done=false
    const gate=api.paintedPair(stage,cam,actors,new AbortController().signal).then(()=>done=true)
    actors[0].visible=false;r.render(stage,cam)
    actors[1].visible=false;actors[0].visible=true;r.render(stage,cam)
    await Promise.resolve()
    if(done)throw Error('mixed frames')
    actors[1].visible=true;r.render(stage,cam)
    await Promise.race([gate,new Promise((_,fail)=>setTimeout(()=>fail(Error('no pair')),500))])
    r.dispose()
    const field=api.grassField(scene,[{id:'01',path:[[4,5]]},{id:'34',path:[[24,25]]}],()=>0,()=>true,()=>.99)
    for(let i=0;i<40;i++)if(field.update(4,5,i/10,false))throw Error('menu')
    let hits=[]
    for(let i=40;i<100;i++){const hit=field.update(4,5,i/10,true);if(hit)hits.push(hit)}
    if(hits.length!==1||hits[0].id!=='34'||hits[0].path[0][0]!==4)throw Error('island pool or grace')
    for(let i=100;i<160;i++)if(field.update(9,9,i/10,true))throw Error('outside')
    const patch=api.grassField(scene,[{id:'01',path:[[0,0]]}],()=>0,(u,v)=>u>0,()=>0)
    const ring=scene.children.filter(c=>c.name==='grassPatch').pop(),m=new T.Matrix4()
    if(!ring||!ring.count||ring.count===24)throw Error('patch placement')
    for(let i=0;i<ring.count;i++){
      ring.getMatrixAt(i,m)
      if(m.elements[12]<=0||m.elements[5]!==1)throw Error('blocked ground or height')
    }
    let outer
    for(let i=0;i<12;i++)outer ||= patch.update(m.elements[12],m.elements[14],i/10,true)
    if(!outer||ring.visible)throw Error('outer leaves')
    const sent=[],link=api.battlePresence(p=>sent.push(p.encounter))
    link.set(true);link.set(true);link.set(false);if(sent.join()!=='true,false')throw Error('state')
  }""")
  p.locator('canvas').screenshot(path='cloud.png')
  p.evaluate("""()=>{
    const sleep=ms=>new Promise(r=>setTimeout(r,ms))
    window.trace=[]
    function covered(){
     const c=document.querySelector('#piyoRun canvas'),g=c.getContext('2d')
     if(!g.getImageData(0,0,c.width,c.height).data.every((v,i)=>i%4!==3||v===255))throw Error("exposed")
    }
    window.complete=api.encounter({load:()=>sleep(1000),enter(){covered();trace.push(1)},async drawBoth(){await sleep(200);covered();trace.push(2)},recover(e){trace.push(String(e))}})
    api.encounter({load(){trace.push('duplicate')}})
  }""")
  p.wait_for_timeout(740)
  p.screenshot(path='flock'+str(width)+'.png')
  assert p.evaluate('async()=>[await complete,trace,api.crossing,!!document.querySelector("#piyoRun")]')==[True,[1,2],False,False]
  assert p.evaluate("""async()=>{
    let late=0
    const ok=await api.encounter({load:()=>new Promise(r=>setTimeout(()=>r(9),100)),enter(){throw Error()},timeout:20,release(n){late+=n},recover(){late++}})
    await new Promise(r=>setTimeout(r,160))
    return [ok,late,api.crossing,!!document.querySelector('#piyoRun')]
  }""")==[False,10,False,False]
  p.close()
