#!/bin/bash
# Uygulamayı derler: IMZA=anahtar.jks IMZA_SIFRE=... ANDROID_HOME=... ./derle.sh [site adresi]
set -e
cd "$(dirname "$0")"; SURUM=1; AD=1.0; SITE=${1:-https://arifyahyaa.github.io/muzcukodak/}; B=$ANDROID_HOME/build-tools/35.0.0; J=$ANDROID_HOME/platforms/android-35/android.jar; D=${CIKIS:-/tmp/muzcuk-derle}; X=${XMLAG:-res}
rm -rf $D; mkdir -p $D/{src/tr/muzcuk/odak,sinif,dex}
echo "package tr.muzcuk.odak; final class Yapi { static final String SITE = \"$SITE\"; static final int SURUM = $SURUM; }" > $D/src/tr/muzcuk/odak/Yapi.java
$B/aapt2 compile --dir $X -o $D/res.zip
$B/aapt2 link -o $D/bos.apk -I $J --manifest AndroidManifest.xml --java $D/src -A assets --min-sdk-version 26 --target-sdk-version 34 --version-code $SURUM --version-name $AD $D/res.zip
javac -nowarn -encoding UTF-8 --release 11 -cp $J -d $D/sinif src/tr/muzcuk/odak/*.java $(find $D/src -name '*.java') 2>&1 | grep -v "^Picked\|^Note" || true
$B/d8 --release --min-api 26 --lib $J --output $D/dex $(find $D/sinif -name '*.class')
(cd $D/dex && zip -q ../bos.apk classes.dex)
$B/zipalign -f 4 $D/bos.apk $D/hiza.apk
$B/apksigner sign --ks "$IMZA" --ks-pass env:IMZA_SIFRE --out $D/muzcuk-odak.apk $D/hiza.apk
ls -l $D/muzcuk-odak.apk
