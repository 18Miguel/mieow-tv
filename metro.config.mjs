import { resolve } from 'node:path'

import { withTV } from '@kromatv/react-native-tizen/metro'
import { getDefaultConfig } from 'expo/metro-config'

const ALIAS = '@/'
const source = resolve(import.meta.dirname, 'src')

const config = getDefaultConfig(import.meta.dirname)
const resolveNext = config.resolver.resolveRequest

config.resolver.resolveRequest = (context, name, platform) =>
  (resolveNext ?? context.resolveRequest)(
    context,
    name.startsWith(ALIAS) ? resolve(source, name.slice(ALIAS.length)) : name,
    platform
  )

export default withTV(config)
