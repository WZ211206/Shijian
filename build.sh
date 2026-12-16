#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
BT="${BUILD_TOOLS:-${ANDROID_HOME:-}/build-tools/35.0.0}"
API="${ANDROID_JAR:-${ANDROID_HOME:-}/platforms/android-35/android.jar}"
: "${KEYSTORE:?Set KEYSTORE to a private PKCS12 signing key outside the project}"
: "${PASS_FILE:?Set PASS_FILE to its password file}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP"/{assets,classes,dex} dist
cp index.html "$TMP/assets/"
"$BT/aapt2" compile --dir android/res -o "$TMP/res.zip"
"$BT/aapt2" link -o "$TMP/raw.apk" -I "$API" -A "$TMP/assets" --manifest android/AndroidManifest.xml "$TMP/res.zip"
if [ -n "${ECJ_JAR:-}" ]; then
 java -jar "$ECJ_JAR" -proc:none -1.8 -encoding UTF-8 -bootclasspath "$API:$BT/core-lambda-stubs.jar" -d "$TMP/classes" android/MainActivity.java
else
 javac -source 8 -target 8 -encoding UTF-8 -bootclasspath "$API:$BT/core-lambda-stubs.jar" -d "$TMP/classes" android/MainActivity.java
fi
"$BT/d8" --release --lib "$API" --min-api 28 --output "$TMP/dex" "$TMP"/classes/io/github/wz211206/shijian/*.class
python3 - "$TMP" <<'PY'
import zipfile,sys
with zipfile.ZipFile(sys.argv[1]+"/raw.apk","a") as z:
 z.write(sys.argv[1]+"/dex/classes.dex","classes.dex")
PY
"$BT/zipalign" -f 4 "$TMP/raw.apk" "$TMP/aligned.apk"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass "file:$PASS_FILE" --out dist/Shijian.apk "$TMP/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs dist/Shijian.apk
(cd dist && sha256sum Shijian.apk > SHA256SUMS.txt)
