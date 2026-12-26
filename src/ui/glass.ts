import { theme } from './theme.ts'

const glassEdge = { borderWidth: 1, borderColor: theme.glassEdge } as const

const glass = { ...glassEdge, backgroundColor: theme.glass } as const

const glassAlone = { ...glassEdge, backgroundColor: theme.glassAlone } as const

const glassBlur = {
  tint: 'systemThickMaterialDark',
  intensity: 72,
  blurReductionFactor: 5.76
} as const

export { glass, glassBlur, glassAlone, glassEdge }
