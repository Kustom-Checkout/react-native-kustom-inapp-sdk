#!/usr/bin/env bash
# Downloads the released KustomMobileSDK.xcframework that ships inside the npm package.
# Version and checksum live under "kustomIosSdk" in package.json.
set -euo pipefail

cd "$(dirname "$0")/.."

read -r version checksum < <(node -p 'const s = require("./package.json").kustomIosSdk; `${s.version} ${s.sha256}`')

dest="ios/Frameworks"
stamp="$dest/.sha256"

if [[ -d "$dest/KustomMobileSDK.xcframework" && "$(cat "$stamp" 2>/dev/null)" == "$checksum" ]]; then
  echo "KustomMobileSDK $version already fetched"
  exit 0
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

zip="$tmp/KustomMobileSDK.xcframework.zip"
curl -sSfL --retry 3 -o "$zip" \
  "https://x.kustomcdn.co/mobile-sdk/ios/v$version/KustomMobileSDK.xcframework.zip"
echo "$checksum  $zip" | shasum -a 256 -c - >/dev/null

rm -rf "$dest"
mkdir -p "$dest"
unzip -q "$zip" -d "$dest"
echo "$checksum" > "$stamp"
echo "Fetched KustomMobileSDK $version into $dest"
