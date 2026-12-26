import type { Option } from '@/shared/ui/option.ts'

function choiceText(
  name: string,
  options: readonly Option[],
  chosen: string
): string {
  const label = options.find(({ key }) => key === chosen)?.label
  return label === undefined ? name : `${name}: ${label}`
}

export { choiceText }
