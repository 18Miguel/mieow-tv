import { File, Paths } from 'expo-file-system'

const fileNamed = (name: string) => new File(Paths.document, `${name}.json`)

function readStored(name: string): unknown {
  try {
    const file = fileNamed(name)
    return file.exists ? JSON.parse(file.textSync()) : null
  } catch (error) {
    console.warn(`[${name}] unreadable, starting again`, error)
    return null
  }
}

function writeStored(name: string, value: unknown): void {
  try {
    fileNamed(name).write(JSON.stringify(value))
  } catch (error) {
    console.warn(`[${name}] could not be saved`, error)
  }
}

export { readStored, writeStored }
