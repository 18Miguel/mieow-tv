import { type SeriesReader, videoToPlay } from '@/jellyfin/series.ts'
import type { MediaItem } from '@/jellyfin/types.ts'
import { useStrings } from '@/language/language-context.ts'
import { problemText } from '@/language/problem-text.ts'
import { useMessage } from '@/ui/use-message.ts'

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
