#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
out=${1:?folder to put the package in}
XDG_STATE_HOME=$(mktemp -d)
export XDG_STATE_HOME
trap 'rm -rf "$XDG_STATE_HOME"' EXIT

pnpm exec rn-tizen certificate create-author throwaway
throwaway="$XDG_STATE_HOME/react-native-tizen/certificates/throwaway"
RN_TIZEN_AUTHOR_PASSWORD=$(cat "$throwaway/author.pwd")
RN_TIZEN_DISTRIBUTOR_PASSWORD=$RN_TIZEN_AUTHOR_PASSWORD
export RN_TIZEN_AUTHOR_PASSWORD RN_TIZEN_DISTRIBUTOR_PASSWORD
if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::add-mask::$RN_TIZEN_AUTHOR_PASSWORD"; fi

rm -rf tizen/bin/Release
pnpm exec rn-tizen package --arch armv7l --platform 6.0 \
  --author "$throwaway/author.p12" --distributor "$throwaway/author.p12"
version=$(node -p 'require("./app.json").expo.version')
mkdir -p "$out"
cp tizen/bin/Release/*/org.mieow.tv-"$version".tpk "$out/MiEOW-TV-$version.tpk"
