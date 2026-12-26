import { withTV } from '@kromatv/react-native-tizen/metro'
import { getDefaultConfig } from 'expo/metro-config'

export default withTV(getDefaultConfig(import.meta.dirname))
