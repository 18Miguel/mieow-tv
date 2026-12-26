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
fetch extensions/Tizen_IoT_Headed/binary/iot-headed-6.0-rs-device.core_0.0.78_ubuntu-64.zip 8cd90f988c43a6a83be24aef8e8853a5cd7153685e2e783268b46c9522cb01d8 &
rootstrap=$!
fetch tizenstudio/official/binary/cross-arm-gcc-14.2_0.2.16_ubuntu-64.zip 12c3aab23ff45d03d1b8b36d05cd4970d2ff7210b1940194320ce5e33e924bbd &
gcc=$!
wait "$rootstrap"
wait "$gcc"
touch "$sdk/data/sdk.version"
