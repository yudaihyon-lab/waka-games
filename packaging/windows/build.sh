#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
file=electron-v45.8.2-win32-x64.zip
archive=${ELECTRON_ZIP:-out/$file}
if ! test -f "$archive"; then
 curl --fail --location --retry 3 "https://github.com/electron/electron/releases/download/v45.8.2/$file" -o "$archive"
fi
echo "995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3  $archive" | sha256sum -c -
temp=$(mktemp -d)
game="$temp/OrigamiHime"
unzip -q "$archive" -x resources/default_app.asar -d "$game"
mv "$game/electron.exe" "$game/OrigamiHime.exe"
dest="$game/resources/app"
mkdir -p "$dest"
cp windows/{main.cjs,package.json} "$dest"
cp -R out/web "$dest"
out="$PWD/out/OrigamiHime-Windows-x64.zip"
(cd "$temp" && zip -q -1 -r -FS "$out" OrigamiHime)
unzip -tq "$out"
