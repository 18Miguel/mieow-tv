import { useState } from 'react'

type ChosenVersions = Readonly<Record<string, string>>

function useVersions() {
  const [chosen, setChosen] = useState<ChosenVersions>({})
  return {
    versionOf: (filmId: string): string | undefined => chosen[filmId],
    chooseVersion: (filmId: string, versionId: string) =>
      setChosen((current) => ({ ...current, [filmId]: versionId }))
  }
}

export { useVersions }
