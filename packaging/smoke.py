"""Run against locally staged assets with Chromium and Python Playwright."""
import threading, http.server, os
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parent/'out/web')
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':844,'height':390},has_touch=True)
    p=context.new_page()
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.on('requestfailed',lambda req:errors.append(req.url) if 'ABORTED' not in req.failure else None)
    p.goto('http://localhost:%s/'%server.server_port)
    p.wait_for_selector('#startStory')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
    p.evaluate("localStorage.setItem('test','ok')")
    context.set_offline(True)
    p.reload()
    p.wait_for_selector('#startStory')
    assert p.evaluate("localStorage.test")=='ok'
    assert p.evaluate("""async()=>{const r=await fetch('../paper-girls-remake/audio/Church_Bell03-05.mp3',{headers:{Range:'bytes=2-9'}});return r.status===206&&(await r.arrayBuffer()).byteLength===8}""")
    p.click('#startStory')
    p.wait_for_timeout(800)
    p.evaluate('Journey.go()')
    p.wait_for_function("document.querySelector('iframe')?.style.opacity==='1'")
    p.wait_for_timeout(1200)
    p.screenshot(path='/tmp/offline-game.png')
    assert not errors,errors
    print('Offline start, storage, audio range and field load OK')
    browser.close()
