#!/usr/bin/env bash
# Bakes every part of the stadium light. Usage: SPP=512 scripts/stadium/bake_all.sh
set -e
cd "$(dirname "$0")/../.."
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"
OUT="${OUT:-scripts/stadium/out/bake}"
export PYTHONDONTWRITEBYTECODE=1 SPP="${SPP:-512}"
"$BLENDER" --background --factory-startup --python scripts/stadium/extras.py -- "$OUT" 2>&1 | grep --line-buffered -E "seat shadows|done|Error|error|line "
"$BLENDER" --background --factory-startup --python scripts/stadium/bake.py -- "$OUT" pitch seats verts atlas 2>&1 | grep --line-buffered -E "built|baked|done|seat light|Error|error|line "
