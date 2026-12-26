import Svg, { Path } from 'react-native-svg'

const PATHS = {
  audio: 'M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4',
  subtitles:
    'M6 4h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-4 4v-4H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM8 10.5h.01M12 10.5h.01M16 10.5h.01',
  quality:
    'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 21h6',
  info: 'M12 3a9 9 0 0 1 0 18a9 9 0 0 1 0-18zM12 11.5v4.5M12 8h.01',
  back: 'M12 6l-6 6 6 6M19 6l-6 6 6 6',
  forward: 'M12 6l6 6-6 6M5 6l6 6-6 6',
  play: 'M7 5l12 7-12 7z',
  skip: 'M6 5l9 7-9 7zM19 5v14',
  down: 'M6 9l6 6 6-6',
  more: 'M9 6l6 6-6 6',
  heart: 'M12 20.5l-7.5-7.5a5 5 0 0 1 7.5-6.6a5 5 0 0 1 7.5 6.6z',
  tick: 'M5 12.5l4.5 4.5L19 7.5'
} as const

type IconName = keyof typeof PATHS

interface Props {
  readonly name: IconName
  readonly size: number
  readonly color: string
  readonly filled?: boolean
}

function Icon({ name, size, color, filled = false }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={PATHS[name]}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

export { Icon, type IconName }
