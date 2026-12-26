function loadOptional<Value>(
  load: () => Promise<Value>,
  onLoaded: (value: Value) => void,
  warning: string
): () => void {
  let wanted = true
  load().then(
    (value) => {
      if (wanted) onLoaded(value)
    },
    (error: unknown) => console.warn(warning, error)
  )
  return () => {
    wanted = false
  }
}

export { loadOptional }
