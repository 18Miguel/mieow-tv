import { getDefaultConfig } from 'expo/metro-config';
import { withTV } from '@kromatv/react-native-tizen/metro';

export default withTV(getDefaultConfig(import.meta.dirname));
