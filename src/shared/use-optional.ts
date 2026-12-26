import { useEffect, useState } from 'react'

import { loadOptional } from './load-optional.ts'

type Load<Value> = () => Promise<Value>

function useOptional<Value>(
  load: Load<Value> | null,
  untilLoaded: Value,
  warning: string
): Value {
  const [answer, setAnswer] = useState<{
    readonly load: Load<Value>
    readonly value: Value
  } | null>(null)

  useEffect(() => {
    if (!load) return
    return loadOptional(load, (value) => setAnswer({ load, value }), warning)
  }, [load, warning])

  return answer !== null && answer.load === load ? answer.value : untilLoaded
}

export { useOptional }
