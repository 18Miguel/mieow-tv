const TAG = /^v(\d+\.\d+\.\d+)$/

function versionProblem(
  tag: string,
  versions: Record<string, string>
): string | null {
  const tagged = TAG.exec(tag)?.[1]
  if (tagged === undefined)
    return `The tag "${tag}" is not v and three numbers, such as v0.1.0.`
  const behind = Object.entries(versions)
    .filter(([, version]) => version !== tagged)
    .map(([file, version]) => `${file} says ${version}`)
  return behind.length === 0
    ? null
    : `The tag says ${tagged}, but ${behind.join(' and ')}.`
}

export { versionProblem }
