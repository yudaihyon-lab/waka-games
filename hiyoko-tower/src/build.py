"""Replace the tower script in the original unencrypted Godot 4.4 web pack."""
from pathlib import Path
import hashlib, struct, re

root = Path(__file__).resolve().parent.parent
data = bytearray((root / 'diorama-v4.pck').read_bytes())
base = struct.unpack_from('<Q', data, 24)[0]
cursor = 100
for _ in range(struct.unpack_from('<I', data, 96)[0]):
    length = struct.unpack_from('<I', data, cursor)[0]
    cursor += 4
    name = data[cursor:cursor+length].rstrip(b'\0')
    if name in (b'tower.gd.remap', b'pastry.gd.remap'):
        path = name[:-6].decode()
        # Leave the original bytecode unreferenced. Load plain GDScript directly.
        script = (root / 'src' / path).read_bytes()
        data[cursor:cursor+length] = path.encode().ljust(length, b'\0')
        struct.pack_into('<QQ16s', data, cursor+length, len(data)-base,
                         len(script), hashlib.md5(script).digest())
        data.extend(script)
    cursor += length + 36
pack = 'orbit-v5.pck'
(root / pack).write_bytes(data)
page = root / 'index.html'
html = page.read_text().replace('diorama-v4.pck', pack)
page.write_text(re.sub(r'"orbit-v5.pck":\d+', f'"{pack}":{len(data)}', html))
