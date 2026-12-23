import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { hashElement } from 'folder-hash'
import fs, { promises as fsPromises } from 'node:fs'

const isProduction = process.env.NODE_ENV === 'production'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '../')
const clientDirectory = path.join(root, 'client')
const publicDirectoryRelative = 'client/public/'
const publicDirectory = path.join(clientDirectory, 'public')
const clientModulesDirectory = path.join(clientDirectory, 'client_modules')
const clientModulesURLPath = '/client_modules'
const importMapFile = path.join(clientDirectory, 'importmap.json')

const serverDefaultPort = 5132
const livereloadServerPort = 35729

async function computePublicDirHash(): Promise<string> {
  const { hash } = await hashElement(publicDirectory, {
    algo: 'sha256',
    folders: { exclude: ['.*'] },
    files: { exclude: ['.*', 'Thumbs.db'] },
  })
  return hash.slice(0, 8).replace(/\+/g, '-')
}

const hashFile = path.join(__dirname, 'hash.txt')
let publicURLPath: string

if (isProduction && fs.existsSync(hashFile)) {
  publicURLPath = `/public/${(await fsPromises.readFile(hashFile, { encoding: 'utf-8' })).trim()}`
} else {
  publicURLPath = `/public/${await computePublicDirHash()}`
}

export {
  __dirname,
  root,
  clientDirectory,
  publicDirectory,
  publicDirectoryRelative,
  publicURLPath,
  clientModulesDirectory,
  clientModulesURLPath,
  importMapFile,
  serverDefaultPort,
  livereloadServerPort,
  computePublicDirHash,
}
