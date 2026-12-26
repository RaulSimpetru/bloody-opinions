#!/bin/sh
# Makes build/Bloody-Opinions-mac.dmg, signed and approved by Apple. Needs a Developer ID certificate and
# the notarytool profile `notary`.
set -e
cd "$(dirname "$0")"
id=$(security find-identity -v -p codesigning | sed -n 's/.*"\(Developer ID Application:.*\)"/\1/p' | head -1)
[ -n "$id" ] || { echo "There is no Developer ID certificate in the keychain." >&2; exit 1; }
sh bundle.sh
out="$PWD/build/Bloody-Opinions-mac.dmg"; d=$(mktemp -d)
cp -R "build/Bloody Opinions.app" "$d/"; ln -s /Applications "$d/Applications"
codesign --force --timestamp --options runtime --sign "$id" "$d/Bloody Opinions.app"
codesign --verify --strict --deep "$d/Bloody Opinions.app"
hdiutil create -quiet -volname "Bloody Opinions" -srcfolder "$d" -ov -format ULMO "$out"
codesign --force --timestamp --sign "$id" "$out"
xcrun notarytool submit "$out" --keychain-profile notary --wait
xcrun stapler staple "$out"
spctl --assess --type open --context context:primary-signature --verbose "$out"
rm -r "$d"
