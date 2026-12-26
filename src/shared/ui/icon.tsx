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
  pause: 'M7 5h3v14H7zM14 5h3v14h-3z',
  skip: 'M6 5l9 7-9 7zM19 5v14',
  down: 'M6 9l6 6 6-6',
  more: 'M9 6l6 6-6 6',
  heart: 'M12 20.5l-7.5-7.5a5 5 0 0 1 7.5-6.6a5 5 0 0 1 7.5 6.6z',
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
  library: 'M4 4h4v16H4zM8 4h4v16H8zM13 5.5l3.5-1 4 15-3.5 1z',
  discover:
    'M12 3a9 9 0 0 1 0 18a9 9 0 0 1 0-18zM15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z',
  search: 'M10.5 4a6.5 6.5 0 0 1 0 13a6.5 6.5 0 0 1 0-13zM15.5 15.5L20 20',
  settings:
    'M10.1 5.3L10.4 2.6L13.6 2.6L13.9 5.3L15.5 5.9L17.5 4.2L19.8 6.5L18.1 8.5L18.7 10.1L21.4 10.4L21.4 13.6L18.7 13.9L18.1 15.5L19.8 17.5L17.5 19.8L15.5 18.1L13.9 18.7L13.6 21.4L10.4 21.4L10.1 18.7L8.5 18.1L6.5 19.8L4.2 17.5L5.9 15.5L5.3 13.9L2.6 13.6L2.6 10.4L5.3 10.1L5.9 8.5L4.2 6.5L6.5 4.2L8.5 5.9zM12 9a3 3 0 0 1 0 6a3 3 0 0 1 0-6z',
  language:
    'M12 3a9 9 0 0 1 0 18a9 9 0 0 1 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
  sort: 'M7 5v14M3.5 15.5L7 19l3.5-3.5M13 6h8M13 12h6M13 18h4',
  filter: 'M4 6h16M7 12h10M10 18h4',
  add: 'M12 5v14M5 12h14',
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
