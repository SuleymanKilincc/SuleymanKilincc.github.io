#!/usr/bin/env bash
# Refreshes the vendored pinpoint-ui package from a local clone of SuleymanKilincc/pinpoint-ui.
# Usage: scripts/update-pinpoint.sh ../pinpoint-ui
#
# The site installs pinpoint-ui from vendor/pinpoint-ui-<version>.tgz, the exact file `npm pack`
# makes (and npm would publish), so Netlify builds without access to the pinpoint-ui repo.
# Once pinpoint-ui is on npm, replace the "file:vendor/..." dependency with a version range,
# run `npm install`, and delete vendor/ and this script.
set -euo pipefail

src="${1:?path to a pinpoint-ui clone, e.g. ../pinpoint-ui}"
site="$(cd "$(dirname "$0")/.." && pwd)"

(cd "$src" && npm ci && npm test && npm run build)
version="$(node -p "require('$src/package.json').version")"
tarball="$(cd "$src" && npm pack --silent --pack-destination "$site/vendor")"

cd "$site"
for old in vendor/pinpoint-ui-*.tgz; do
  [ "$old" = "vendor/$tarball" ] || rm -f -- "$old"
done
npm install --save "pinpoint-ui@file:vendor/$tarball"
echo "pinpoint-ui $version vendored as vendor/$tarball"
