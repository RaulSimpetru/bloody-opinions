#!/bin/sh
# Links the opinions command and the skill in this app for Claude and Codex. Run it again if you move the app.
set -e
app="$(cd "$(dirname "$0")/.." && pwd)"
link() {
  if [ -e "$2" ] && [ ! -L "$2" ]; then echo "$2 is already there and is not a link. It was not changed." >&2; return; fi
  mkdir -p "$(dirname "$2")"; ln -sfn "$1" "$2"; echo "linked: $2"
}
link "$app/MacOS/opinions" "$HOME/.local/bin/opinions"
for agent in .claude .codex; do
  if [ -d "$HOME/$agent" ]; then link "$app/Resources/recording-decisions" "$HOME/$agent/skills/recording-decisions"; fi
done
case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) echo "Add ~/.local/bin to your PATH, so that agents find the opinions command." ;; esac
