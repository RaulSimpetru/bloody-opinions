#!/bin/sh
# Builds the app, then links the command and the skill for the agents that are on this Mac. Run it again after an update.
set -e
cd "$(dirname "$0")"
sh bundle.sh
link() {
  if [ -e "$2" ] && [ ! -L "$2" ]; then echo "$2 is already there and is not a link. It was not changed." >&2; return; fi
  mkdir -p "$(dirname "$2")"; ln -sfn "$1" "$2"; echo "linked: $2"
}
link "$PWD/build/Bloody Opinions.app/Contents/MacOS/opinions" "$HOME/.local/bin/opinions"
for agent in .claude .codex; do
  if [ -d "$HOME/$agent" ]; then link "$PWD/skills/recording-decisions" "$HOME/$agent/skills/recording-decisions"; fi
done
case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) echo "Add ~/.local/bin to your PATH, so that agents find the opinions command." ;; esac
open "build/Bloody Opinions.app"
