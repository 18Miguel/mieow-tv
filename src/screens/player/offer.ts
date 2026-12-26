interface Offer {
  readonly label: string
  readonly press: () => void
}

interface Offers {
  readonly skip: Offer | null
  readonly nextEpisode: Offer | null
  readonly showsSimilar: boolean
}

function offerToShow({
  skip,
  nextEpisode,
  showsSimilar
}: Offers): Offer | null {
  return showsSimilar ? null : (nextEpisode ?? skip)
}

export { offerToShow, type Offer }
