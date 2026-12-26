import { Ellipse, Path } from 'react-native-svg'

import { PAD, TOES } from './brand-shapes.ts'

interface Props {
  readonly color: string
}

function Paw({ color }: Props) {
  return (
    <>
      <Path d={PAD} fill={color} />
      {TOES.map(({ x, y, across, along, tilt }) => (
        <Ellipse
          key={x}
          cx={x}
          cy={y}
          rx={across}
          ry={along}
          fill={color}
          transform={`rotate(${tilt} ${x} ${y})`}
        />
      ))}
    </>
  )
}

export { Paw }
