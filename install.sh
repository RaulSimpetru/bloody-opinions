#!/bin/sh
# Builds the app here, links its command and skill, and opens it. Run it again after an update.
set -e
cd "$(dirname "$0")"
sh bundle.sh
sh "build/Bloody Opinions.app/Contents/Resources/link.sh"
open "build/Bloody Opinions.app"
