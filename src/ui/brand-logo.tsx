import Svg, { Circle, G, Path } from 'react-native-svg'

import {
  DOT,
  LOGO,
  type Letter,
  NAME,
  NAME_STROKE,
  SYMBOL,
  TV,
  TV_STROKE
} from './brand-shapes.ts'
import { Paw } from './paw.tsx'
import { theme } from './theme.ts'

const SYMBOL_SCALE = LOGO.height / SYMBOL.height

interface Props {
  readonly height: number
}

function BrandLogo({ height }: Props) {
  return (
    <Svg
      width={(height * LOGO.width) / LOGO.height}
      height={height}
      viewBox={`${LOGO.left} ${LOGO.top} ${LOGO.width} ${LOGO.height}`}
    >
      <LeaningPaw />
      <Lettering />
    </Svg>
  )
}

function LeaningPaw() {
  return (
    <G
      transform={`translate(${LOGO.left} ${LOGO.top}) scale(${SYMBOL_SCALE}) translate(${-SYMBOL.left} ${-SYMBOL.top}) ${SYMBOL.lean}`}
    >
      <Paw color={theme.accent} />
    </G>
  )
}

function Lettering() {
  return (
    <>
      <Letters letters={NAME} width={NAME_STROKE} color={theme.text} />
      <Circle cx={DOT.x} cy={DOT.y} r={DOT.radius} fill={theme.text} />
      <Letters letters={TV} width={TV_STROKE} color={theme.dim} />
    </>
  )
}

interface LettersProps {
  readonly letters: readonly Letter[]
  readonly width: number
  readonly color: string
}

function Letters({ letters, width, color }: LettersProps) {
  return letters.map(({ x, path }) => (
    <Path
      key={x}
      d={path}
      transform={`translate(${x} 0)`}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ))
}

export { BrandLogo }
