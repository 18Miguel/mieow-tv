import type { MediaSource } from '@/jellyfin/types.ts'
import type { Strings } from '@/language/strings.ts'
import type { Option } from '@/ui/option.ts'

type Version = Pick<MediaSource, 'Id' | 'Name'>

function versionOptions(
  versions: readonly Version[],
  strings: Pick<Strings, 'version'>
): readonly Option[] {
  return versions.map(({ Id, Name }, at) => ({
    key: Id,
    label: Name || strings.version(at + 1)
  }))
}

function versionName(
  versions: readonly Version[],
  chosenId: string | undefined,
  strings: Pick<Strings, 'version'>
): string | null {
  return (
    versionOptions(versions, strings).find(({ key }) => key === chosenId)
      ?.label ?? null
  )
}

export { versionName, versionOptions }
