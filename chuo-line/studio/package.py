from pathlib import Path
from base64 import b64encode
import sys
def url(name,mime='text/javascript'):
    return 'data:'+mime+';base64,'+b64encode(Path(name).read_bytes()).decode()
module=Path('three.module.min.js').read_text().replace('./three.core.min.js',url('three.core.min.js'))
code=Path('station.js').read_text().replace('./three.module.min.js','data:text/javascript;base64,'+b64encode(module.encode()).decode())
code=code.replace("await (await fetch('./models.json')).json()",Path('models.json').read_text())
images={s:url(s+'.webp','image/webp') for s in ['city','train','floor']}
code=code.replace("name+'.webp'",str(images)+'[name]')
audio={p.stem:url(p,"audio/mpeg") for p in Path("audio").glob("*.mp3")}
code=code.replace("'audio/'+name+'.mp3'","("+str(audio)+")[name]")
html=Path('index.html').read_text().replace(' src="station.js?v=audio2">','>'+code)
Path(sys.argv[1]).write_text(html+'<!--'+Path('THREE-LICENSE.txt').read_text()+'-->')
