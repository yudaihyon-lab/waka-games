#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
platform=${ANDROID_JAR:-$ANDROID_HOME/platforms/android-35/android.jar}
tools=${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
temp=$(mktemp -d)
key=${DEBUG_KEYSTORE:-$temp/debug.jks}
apk=out/OrigamiHime-test.apk
mkdir -p "$temp/classes" "$temp/res/drawable-nodpi"
cp out/web/icon-192.png "$temp/res/drawable-nodpi/icon.png"
if [[ -n "${ECJ_JAR:-}" ]]; then
 java -jar "$ECJ_JAR" -1.8 -proc:none -bootclasspath "$platform" -d "$temp/classes" android/MainActivity.java
else
 javac -source 8 -target 8 -bootclasspath "$platform" -d "$temp/classes" android/MainActivity.java
fi
"$tools/d8" --lib "$platform" --min-api 26 --output "$temp" "$temp"/classes/io/github/yudaihyonlab/origamihime/test/*.class
"$tools/aapt2" compile --dir "$temp/res" -o "$temp/res.zip"
"$tools/aapt2" link -I "$platform" --manifest android/AndroidManifest.xml -A out/web -0 mp3 -0 m4a -0 ogg -0 wav -o "$temp/game.apk" "$temp/res.zip"
zip -q -j "$temp/game.apk" "$temp/classes.dex"
"$tools/zipalign" -f 4 "$temp/game.apk" "$temp/aligned.apk"
if [[ ! -f "$key" ]]; then
 keytool -genkeypair -keystore "$key" -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Android Debug,O=Android,C=US' -storepass android -keypass android
fi
"$tools/apksigner" sign --ks "$key" --ks-pass pass:android --out "$apk" "$temp/aligned.apk"
"$tools/apksigner" verify --verbose "$apk"
