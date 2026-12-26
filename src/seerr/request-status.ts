import type { SeerrMedia } from './types.ts'

const PENDING = 2
const PROCESSING = 3
const PARTLY_AVAILABLE = 4
const AVAILABLE = 5

type RequestStatus =
  | 'requested'
  | 'approved'
  | 'downloading'
  | 'partly-available'
  | 'available'

function requestStatus({
  status,
  downloadStatus = []
}: SeerrMedia): RequestStatus | null {
  switch (status) {
    case PENDING:
      return 'requested'
    case PROCESSING:
      return downloadStatus.length > 0 ? 'downloading' : 'approved'
    case PARTLY_AVAILABLE:
      return 'partly-available'
    case AVAILABLE:
      return 'available'
    default:
      return null
  }
}

export { requestStatus, type RequestStatus }
