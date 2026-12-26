import { theme } from './theme.ts'

const edge = { borderWidth: 1, borderColor: theme.glassEdge } as const

const glass = { ...edge, backgroundColor: theme.glass } as const

const glassAlone = { ...edge, backgroundColor: theme.glassAlone } as const

export { glass, glassAlone }
