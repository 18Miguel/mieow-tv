#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
from=${1:?folder with author.p12 and distributor.p12}
name=${2:?name for the certificate}
read -rsp 'Author certificate password: ' RN_TIZEN_AUTHOR_PASSWORD; echo
read -rsp 'Distributor certificate password (Enter if it is the same): ' RN_TIZEN_DISTRIBUTOR_PASSWORD; echo
: "${RN_TIZEN_DISTRIBUTOR_PASSWORD:=$RN_TIZEN_AUTHOR_PASSWORD}"
export RN_TIZEN_AUTHOR_PASSWORD RN_TIZEN_DISTRIBUTOR_PASSWORD
pnpm exec rn-tizen certificate import "$name" --author "$from/author.p12" --distributor "$from/distributor.p12"
pnpm exec rn-tizen certificate list
