#!/bin/sh
# Releases a version: sh release.sh 0.4.0 "What is new, in a sentence or two."
# Without the text, the notes list the commits since the last release.
# Builds the Mac app, signed and approved by Apple, lets GitHub build and try the Windows and Linux ones, and
# only when all three are good publishes them and updates Homebrew. If it stops, correct the cause and run it again.
# Needs a Developer ID certificate, the notarytool profile `notary`, gh, and the Homebrew tap.
set -e
cd "$(dirname "$0")"
stop() { echo "$1" >&2; exit 1; }
v=$1; tag="v$v"; dmg="$PWD/build/Bloody-Opinions-mac.dmg"
echo "$v" | grep -qE '^[0-9]+\.[0-9]+\.[0-9]+$' || stop 'Usage: sh release.sh 0.4.0 ["What is new"]'
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

if ! gh release view "$tag" >/dev/null 2>&1; then
  [ "$(git branch --show-current)" = main ] || stop "Releases are made from main."
  [ -z "$(git status --porcelain)" ] || stop "There are changes that are not committed."
  git fetch -q --tags origin
  git merge-base --is-ancestor origin/main HEAD || stop "GitHub has commits that are not here. Pull first."
  last=$(git describe --tags --abbrev=0 --match 'v*')
  new=${2:-$(git log --format='- %s' "$last"..HEAD | grep -E '^- (feat|fix)' || true)}
  id=$(security find-identity -v -p codesigning | sed -n 's/.*"\(Developer ID Application:.*\)"/\1/p' | head -1)
  [ -n "$id" ] || stop "There is no Developer ID certificate in the keychain."

  echo "== Mac"
  "${BLOOD:-$HOME/.blood/bin/blood}" test
  sed -i '' "s/^    version: \".*\"/    version: \"$v\"/" package.blood
  git diff --quiet || git commit -qam "release: $v"
  sh bundle.sh
  app="$tmp/dmg/Bloody Opinions.app"; mkdir "$tmp/dmg"
  cp -R "build/Bloody Opinions.app" "$app"; ln -s /Applications "$tmp/dmg/Applications"
  codesign --force --timestamp --options runtime --sign "$id" "$app"
  codesign --verify --strict --deep "$app"
  python3 many.py "$app/Contents/MacOS/opinions" "$tmp/many.db"
  hdiutil create -quiet -volname "Bloody Opinions" -srcfolder "$tmp/dmg" -ov -format ULMO "$dmg"
  codesign --force --timestamp --sign "$id" "$dmg"
  xcrun notarytool submit "$dmg" --keychain-profile notary --wait
  xcrun stapler staple "$dmg"
  spctl --assess --type open --context context:primary-signature --verbose "$dmg"

  echo "== Windows and Linux"
  git push -q origin main
  sha=$(git rev-parse HEAD)
  run_of() { gh run list --workflow "$1.yml" --commit "$sha" --json databaseId --jq '.[0].databaseId // empty'; }
  for os in windows linux; do
    # A push that changed only text starts no build.
    n=0; while [ -z "$(run_of $os)" ]; do
      n=$((n + 1)); [ $n != 7 ] || gh workflow run "$os.yml" --ref main
      [ $n -lt 30 ] || stop "GitHub did not start the $os build."
      sleep 10
    done
  done
  for os in windows linux; do
    run=$(run_of $os)
    gh run watch "$run" --exit-status --interval 30 >/dev/null || stop "The $os build failed. See: gh run view $run --log-failed. If the cause was GitHub itself: gh run rerun $run"
    gh run download "$run" -n $os -D "$tmp/$os"
    cp "$tmp/$os/window.png" "build/window-$os.png"
  done

  echo "== Publish"
  cat > "$tmp/notes.md" <<N
$new

**Mac** (Apple chip, macOS 15 or later): \`brew install raulsimpetru/tap/bloody-opinions\`, or download \`Bloody-Opinions-mac.dmg\`. It is signed and checked by Apple. To update, run \`brew update && brew upgrade bloody-opinions\`.

**Windows** (64-bit, 10 or 11): download \`Bloody-Opinions-windows.zip\`, extract it and open \`install.cmd\`. Windows can show a warning, because the app is not signed for Windows. This version ran only on a test computer.

**Linux** (64-bit Intel or AMD, glibc 2.38 or later, Vulkan): download \`Bloody-Opinions-linux.tar.gz\`, extract it and run \`install.sh\`. This version ran only on a test computer with X11.
N
  gh release create "$tag" --target "$sha" --title "Bloody Opinions $v" --notes-file "$tmp/notes.md" \
    "$dmg" "$tmp/windows/Bloody-Opinions-windows.zip" "$tmp/linux/Bloody-Opinions-linux.tar.gz"
  git fetch -q --tags origin
fi

echo "== Homebrew"
# From the published file, so that this also works in a second run.
gh release download "$tag" -p Bloody-Opinions-mac.dmg -D "$tmp/brew"
sum=$(shasum -a 256 "$tmp/brew/Bloody-Opinions-mac.dmg" | cut -d' ' -f1)
tap=$(brew --repository raulsimpetru/tap); cask="$tap/Casks/bloody-opinions.rb"
git -C "$tap" pull -q --ff-only
sed -i '' "s/^  version \".*\"/  version \"$v\"/; s/^  sha256 \".*\"/  sha256 \"$sum\"/" "$cask"
brew style "$cask"
git -C "$tap" diff --quiet || git -C "$tap" commit -qam "bloody-opinions $v"
git -C "$tap" push -q
echo "Released: https://github.com/RaulSimpetru/bloody-opinions/releases/tag/$tag"
