interface Part {
  name: string
  licence: string
}

const OPENING = 'MiEOW TV contains the parts below, each under its own licence.'
const PACKAGE = /^.*\/node_modules\/((?:@[^/]+\/)?[^/]+)/

function licencesText(parts: Part[]): string {
  const sections = parts.map(
    ({ name, licence }) => `=== ${name} ===\n\n${licence.trim()}`
  )
  return `${[OPENING, ...sections].join('\n\n')}\n`
}

function namesWithoutLicence(
  parts: { name: string; licence: string | null }[]
): string[] {
  return parts.filter(({ licence }) => !licence?.trim()).map(({ name }) => name)
}

function packageFolders(files: string[]): string[] {
  const folders = files.flatMap(
    (file) => PACKAGE.exec(file.replaceAll('\\', '/'))?.[0] ?? []
  )
  return [...new Set(folders)]
}

function packageName(folder: string): string {
  return PACKAGE.exec(folder)?.[1] ?? folder
}

export { licencesText, namesWithoutLicence, packageFolders, packageName }
