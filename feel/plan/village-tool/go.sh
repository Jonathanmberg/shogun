#!/bin/sh
set -e
node run.mjs "$@"
J="$PWD/out/jobs-$(echo "$@" | tr ' ' _).json"
[ -z "$*" ] && J="$PWD/out/jobs-all.json"
/Users/jonathanberg/projects/ascii-game/feel/node_modules/.bin/electron svg2png.cjs "$J" 2>&1 | grep -c wrote
