import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Animated, StyleSheet } from 'react-native'

import type { NavBarState } from '@/main/main-screens.ts'
import { NAV_BAR_MIDDLE, NavBar } from '@/main/nav-bar.tsx'
import { useGlide } from '@/ui/use-glide.ts'
import { useLasting } from '@/ui/use-lasting.ts'

import { searchButtonOffset } from './search-button-offset.ts'
import { FIELD_HEIGHT } from './search-field.tsx'
import { StretchingPill } from './stretching-pill.tsx'

const FIRST_DRAWN_MS = 40
const STRETCH_MS = 260

interface Props {
  readonly navBar: NavBarState
  readonly replacesNavBar: boolean
  readonly isLeaving: boolean
  readonly onArrived: () => void
  readonly onLeft: () => void
  readonly children: ReactNode
}

function SearchBar({
  navBar,
  replacesNavBar,
  isLeaving,
  onArrived,
  onLeft,
  children
}: Props) {
  const [isArriving, setIsArriving] = useState(replacesNavBar)
  const isStretching = useLasting(isArriving, FIRST_DRAWN_MS)
  const hasStretched = useLasting(isStretching && !isLeaving, STRETCH_MS)
  const hasShrunk = useLasting(isLeaving, STRETCH_MS)
  const isNavBar = isLeaving || (isArriving && !isStretching)
  const stretch = useGlide(isNavBar ? 0 : 1, STRETCH_MS)
  const opacity = (inputRange: number[], outputRange: number[]) =>
    stretch.interpolate({ inputRange, outputRange })

  useOnce(hasStretched, () => {
    setIsArriving(false)
    onArrived()
  })
  useOnce(hasShrunk, onLeft)

  return (
    <>
      {(isArriving || isLeaving) && (
        <>
          <Animated.View
            style={[
              styles.navBar,
              { opacity: opacity([0, 0.6, 1], [1, 0, 0]) }
            ]}
          >
            <NavBar
              {...navBar}
              isFocused={(_, screen) => screen === 'search'}
            />
          </Animated.View>
          <Animated.View
            style={[styles.pill, { opacity: opacity([0, 0.15, 1], [0, 1, 1]) }]}
          >
            <StretchingPill
              progress={stretch}
              rightOfMiddle={searchButtonOffset(navBar.screens)}
            />
          </Animated.View>
        </>
      )}
      <Animated.View
        style={[styles.field, { opacity: opacity([0, 0.8, 1], [0, 0, 1]) }]}
      >
        {children}
      </Animated.View>
    </>
  )
}

function useOnce(happened: boolean, act: () => void) {
  const latest = useRef(act)

  useEffect(() => {
    latest.current = act
  }, [act])

  useEffect(() => {
    if (happened) latest.current()
  }, [happened])
}

const FIELD_PLACE = {
  position: 'absolute',
  top: NAV_BAR_MIDDLE - FIELD_HEIGHT / 2,
  right: 0,
  left: 0,
  alignItems: 'center'
} as const

const styles = StyleSheet.create({
  navBar: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    height: 2 * NAV_BAR_MIDDLE
  },
  pill: {
    position: 'absolute',
    top: NAV_BAR_MIDDLE - FIELD_HEIGHT / 2,
    right: 0,
    left: 0,
    height: FIELD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center'
  },
  field: FIELD_PLACE
})

export { FIELD_PLACE, SearchBar }
