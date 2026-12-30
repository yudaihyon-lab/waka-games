"""Build a portable copy without any external script or stylesheet requests."""
import re
from pathlib import Path

base = Path(__file__).parent
html = (base/'index.html').read_text()
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>'+(base/m[1]).read_text()+'</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>'+(base/m[1]).read_text()+'</script>', html)
html = html.replace('href="../"', 'href="https://yudaihyon-lab.github.io/waka-games/"')
Path('profile-stars.html').write_text(html)
