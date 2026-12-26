import { messageTime } from './message-time.ts'
import { useBriefly } from './use-briefly.ts'

function useMessage() {
  return useBriefly<string>(messageTime)
}

export { useMessage }
