import { StyleSheet } from 'react-native'

import type { Size } from '@/shared/size.ts'

import { Bone, Skeleton } from './skeleton.tsx'

interface Props {
  readonly size: Size
  readonly gap: number
  readonly count: number
}

function SkeletonRow({ size, gap, count }: Props) {
  return (
    <Skeleton style={{ ...styles.row, gap }}>
      {Array.from({ length: count }, (_, at) => (
        <Bone key={at} {...size} />
      ))}
    </Skeleton>
  )
}

const styles = StyleSheet.create({ row: { flexDirection: 'row' } })

export { SkeletonRow }
