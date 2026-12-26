import type { ReactNode } from 'react'

import type { JellyfinClient } from '@/shared/jellyfin/client.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useFormats } from '@/shared/language/language-context.ts'
import { DetailsFrame } from '@/widgets/titles/details-frame.tsx'
import { factsAbout } from '@/widgets/titles/facts.ts'
import { LOGO } from '@/widgets/titles/title-logo.tsx'

interface Props {
  readonly client: Pick<JellyfinClient, 'logoUrl'>
  readonly title: MediaItem
  readonly versionName?: string | null
  readonly isLoading: boolean
  readonly children: ReactNode
}

function DetailsFront({
  client,
  title,
  versionName = null,
  isLoading,
  children
}: Props) {
  const facts = factsAbout(title, useFormats())
  return (
    <DetailsFrame
      name={title.Name}
      logoUrl={client.logoUrl(title, LOGO.height)}
      facts={versionName === null ? facts : [...facts, versionName]}
      texts={title}
      isLoading={isLoading}
    >
      {children}
    </DetailsFrame>
  )
}

export { DetailsFront }
