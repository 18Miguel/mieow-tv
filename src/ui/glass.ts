import { theme } from './theme.ts'

const glassEdge = { borderWidth: 1, borderColor: theme.glassEdge } as const

const glass = { ...glassEdge, backgroundColor: theme.glass } as const

const glassAlone = { ...glassEdge, backgroundColor: theme.glassAlone } as const

export { glass, glassAlone, glassEdge }
