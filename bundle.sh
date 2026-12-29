#!/bin/sh
# Builds build/Bloody Opinions.app. The same program inside it is the command agents use.
set -e
cd "$(dirname "$0")"
app="build/Bloody Opinions.app/Contents"
mkdir -p "$app/MacOS" "$app/Resources"
cp icon.icns link.sh "$app/Resources/"
cp -R skills/recording-decisions "$app/Resources/"
version=$(sed -n 's/^    version: "\(.*\)"/\1/p' package.blood)
blood="${BLOOD:-$HOME/.blood/bin/blood}"
"$blood" pkg fetch
"$blood" build --release -o "$app/MacOS/opinions"
cat > "$app/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>opinions</string>
<key>CFBundleIdentifier</key><string>com.simpetru.opinions</string>
<key>CFBundleName</key><string>Bloody Opinions</string>
<key>CFBundleIconFile</key><string>icon</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$version</string>
<key>LSMinimumSystemVersion</key><string>15.0</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
P
codesign --force --sign - "build/Bloody Opinions.app"
