"""Stage a standalone copy of the castle and the adjoining adventure."""
from pathlib import Path
import hashlib, json, shutil, subprocess
here = Path(__file__).resolve().parent
root = here.parent / "origami-hime"
web = here / "out/web"
if web.exists():
    shutil.rmtree(web)
web.mkdir(parents=True)
for group in ["scene-store.js", "origami-room", "paper-girls", "paper-girls-remake"]:
    folder = root / group
    for src in ([folder] if folder.is_file() else folder.rglob("*")):
        path = src.relative_to(root)
        if not src.is_file() or set(path.parts) & {"tests", "studio", "vendor"}:
            continue
        if group == "origami-room" and src.suffix == ".png":
            continue  # These originals have corresponding runtime webp assets.
        if group == "paper-girls-remake":
            if len(path.parts)==2 and src.name not in ("arena.html","arena.css"):
                continue
            if src.name in ("landmarks.png","sail-grip.png","enemy-golem-walk.png"):
                continue
        dest = web / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dest)

for size in [180,192,512]:
    subprocess.run(["convert", str(web/"paper-girls/assets/campaign/portrait_0.webp"),
                    "-resize", f"{size}x{size}^", "-gravity","center","-extent",f"{size}x{size}",
                    "-background","#faeacb","-alpha","remove", str(web/f"icon-{size}.png")],check=True)
shutil.copyfile(here/"pwa/app.webmanifest",web/"app.webmanifest")
entry = web/"origami-room/index.html"
entry.write_text(entry.read_text().replace("</title>",'''</title>
<link rel="manifest" href="../app.webmanifest">
<link rel="apple-touch-icon" href="../icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="おりがみ姫">
<meta name="theme-color" content="#100e1b">
<script defer src="../install.js"></script>'''))
shutil.copyfile(here/"pwa/install.js",web/"install.js")
(web/"index.html").write_text('<!doctype html><html lang="ja"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=origami-room/"><title>おりがみ姫</title><a href="origami-room/">おりがみ姫</a></html>')
files = sorted(p for p in web.rglob("*") if p.is_file())
paths = [p.relative_to(web).as_posix() for p in files]
worker = (here/"pwa/sw.js").read_text().replace("/*FILES*/",json.dumps(paths,ensure_ascii=False))
digest = hashlib.sha256(worker.encode())
for p in files:
    digest.update(hashlib.sha256(p.read_bytes()).digest())
(web/"sw.js").write_text(worker.replace("__BUILD__",digest.hexdigest()[:16]))
shutil.make_archive(str(here/"out/OrigamiHime-PWA"),"zip",web)
print(len(files),"files staged")
