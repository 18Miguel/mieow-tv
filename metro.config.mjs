import { resolve } from 'node:path'

import { withTV } from '@kromatv/react-native-tizen/metro'
import { getDefaultConfig } from 'expo/metro-config'

const FOLDERS = { '@/': 'src', '@assets/': 'assets' }

const config = getDefaultConfig(import.meta.dirname)
const resolveNext = config.resolver.resolveRequest

config.resolver.resolveRequest = (context, name, platform) =>
  (resolveNext ?? context.resolveRequest)(context, withoutAlias(name), platform)

function withoutAlias(name) {
  const alias = Object.keys(FOLDERS).find((each) => name.startsWith(each))
  return alias
    ? resolve(import.meta.dirname, FOLDERS[alias], name.slice(alias.length))
    : name
}

export default withTV(config)
