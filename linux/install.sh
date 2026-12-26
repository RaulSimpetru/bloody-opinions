#!/bin/sh
# Copies the app to ~/.local/opt, and gives you the opinions command, a menu entry, and the skill for Claude and Codex.
set -e
from="$(cd "$(dirname "$0")" && pwd)"; to="$HOME/.local/opt/bloody-opinions"; data="${XDG_DATA_HOME:-$HOME/.local/share}"
if [ "$from" != "$to" ]; then mkdir -p "$to"; cp -R "$from/." "$to/"; fi
missing=$(ldd "$to/opinions" | grep 'not found' || true)
if [ -n "$missing" ]; then echo "Install these libraries first, then run this again:"; echo "$missing"; exit 1; fi >&2
link() {
  if [ -e "$2" ] && [ ! -L "$2" ]; then echo "$2 is already there and is not a link. It was not changed." >&2; return; fi
  mkdir -p "$(dirname "$2")"; ln -sfn "$1" "$2"; echo "linked: $2"
}
link "$to/opinions" "$HOME/.local/bin/opinions"
for agent in .claude .codex; do
  if [ -d "$HOME/$agent" ]; then link "$to/recording-decisions" "$HOME/$agent/skills/recording-decisions"; fi
done
mkdir -p "$data/applications"
cat > "$data/applications/bloody-opinions.desktop" <<D
[Desktop Entry]
Type=Application
Name=Bloody Opinions
Exec="$to/opinions"
Icon=$to/icon.svg
Categories=Development;
D
case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) echo "Add ~/.local/bin to your PATH, so that agents find the opinions command." ;; esac
