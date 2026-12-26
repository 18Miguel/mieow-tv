import type { JellyfinClient } from '@/shared/jellyfin/client.ts'

async function saveFavourite(
  client: Pick<JellyfinClient, 'setFavourite'>,
  itemId: string,
  isFavourite: boolean,
  show: (isFavourite: boolean) => void
): Promise<void> {
  show(isFavourite)
  try {
    await client.setFavourite(itemId, isFavourite)
  } catch (error) {
    show(!isFavourite)
    throw error
  }
}

export { saveFavourite }
