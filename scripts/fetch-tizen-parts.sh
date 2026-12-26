#!/usr/bin/env bash
set -euo pipefail
sdk=${1:?folder to put the Tizen parts in}
from=https://download.tizen.org/sdk
zips=$(mktemp -d)
trap 'rm -rf "$zips"' EXIT

fetch() {
  local zip="$zips/${1##*/}"
  curl --fail --silent --show-error --proto '=https' --retry 3 --output "$zip" "$from/$1"
  echo "$2  $zip" | sha256sum --check -
  unzip -q -o "$zip" 'data/*' -d "$sdk"
}

mkdir -p "$sdk"
fetch tizenstudio/official/binary/tizen-9.0-rs-device.core_0.0.216_ubuntu-64.zip 2c7e78fe8e56dda7cf03b8f2dda4de80934c441b2e73d1941f18a68acecfea5e &
rootstrap=$!
fetch tizenstudio/official/binary/cross-arm-gcc-14.2_0.2.16_ubuntu-64.zip 12c3aab23ff45d03d1b8b36d05cd4970d2ff7210b1940194320ce5e33e924bbd &
gcc=$!
wait "$rootstrap"
wait "$gcc"
touch "$sdk/data/sdk.version"
