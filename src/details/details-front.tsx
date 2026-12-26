import type { ReactNode } from 'react'

import type { JellyfinClient } from '@/jellyfin/client.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useFormats } from '@/language/language-context.ts'
import { DetailsFrame } from '@/titles/details-frame.tsx'
import { factsAbout } from '@/titles/facts.ts'
import { LOGO } from '@/titles/title-logo.tsx'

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
