import type { SeerrMedia, SeerrRequest } from './types.ts'

const MEDIA = {
  pending: 2,
  processing: 3,
  partlyAvailable: 4,
  available: 5
} as const

const REQUEST = { pending: 1, declined: 3, failed: 4, completed: 5 } as const

type RequestStatus =
  | 'requested'
  | 'approved'
  | 'downloading'
  | 'partly-available'
  | 'available'
  | 'declined'
  | 'failed'

function requestStatus(media: SeerrMedia): RequestStatus | null {
  switch (media.status) {
    case MEDIA.pending:
      return 'requested'
    case MEDIA.processing:
      return processingStage(media)
    case MEDIA.partlyAvailable:
      return 'partly-available'
    case MEDIA.available:
      return 'available'
    default:
      return null
  }
}

function processingStage({
  downloadStatus = [],
  requests = []
}: SeerrMedia): RequestStatus {
  if (downloadStatus.length > 0) return 'downloading'
  const open = requests.filter(isOpen)
  const hasFailed =
    open.length > 0 && open.every(({ status }) => status === REQUEST.failed)
  return hasFailed ? 'failed' : 'approved'
}

function seasonStatus(
  { seasons = [], requests = [] }: SeerrMedia,
  number: number
): RequestStatus | null {
  const asked = requests.filter((request) => isFor(request, number))
  const season = seasons.find(({ seasonNumber }) => seasonNumber === number)
  const [open] = asked.filter(isOpen)
  return (
    (season && requestStatus({ ...season, requests: asked })) ??
    (open ? stageOf(open) : null)
  )
}

function isOpen({ status, is4k = false }: SeerrRequest): boolean {
  return !is4k && status !== REQUEST.declined && status !== REQUEST.completed
}

function isFor({ seasons = [] }: SeerrRequest, number: number): boolean {
  return seasons.some(({ seasonNumber }) => seasonNumber === number)
}

function stageOf(request: SeerrRequest): RequestStatus {
  return request.status === REQUEST.pending
    ? 'requested'
    : processingStage({ requests: [request] })
}

function isDeclined({ status }: Pick<SeerrRequest, 'status'>): boolean {
  return status === REQUEST.declined
}

export { isDeclined, requestStatus, seasonStatus, type RequestStatus }
