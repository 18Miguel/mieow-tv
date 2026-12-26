import { type SeriesReader, videoToPlay } from '@/shared/jellyfin/series.ts'
import type { MediaItem } from '@/shared/jellyfin/types.ts'
import { useStrings } from '@/shared/language/language-context.ts'
import { problemText } from '@/shared/language/problem-text.ts'
import { useMessage } from '@/shared/ui/use-message.ts'

function usePlayTitle(
  client: SeriesReader,
  onPlay: (video: MediaItem) => void
) {
  const strings = useStrings()
  const [problem, showProblem] = useMessage()

  const playTitle = async (title: MediaItem) => {
    try {
      const video = await videoToPlay(client, title)
      if (video) onPlay(video)
      else showProblem(strings.noEpisodes)
    } catch (error) {
      showProblem(problemText(error, strings))
    }
  }

  return { playTitle, problem }
}

export { usePlayTitle }
