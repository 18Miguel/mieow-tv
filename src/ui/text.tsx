import { StyleSheet, Text as NativeText, type TextProps } from 'react-native';
import { theme } from './theme.ts';

export function Text({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[styles.font, style]} />;
}

const styles = StyleSheet.create({ font: { fontFamily: theme.font } });
