import path from 'node:path'
import fs from 'node:fs'
import { stringify } from 'html-safe-json'
import { publicDirectory, publicURLPath, importMapFile, livereloadServerPort } from './paths.ts'

interface ImportMap {
  imports?: Record<string, string>
  scopes?: Record<string, Record<string, string>>
}

const isProduction = process.env.NODE_ENV === 'production'
const preloadSpecifiers = ['preact', 'preact/hooks', 'htm', 'htm/preact']

function readImportMap(): ImportMap {
  return JSON.parse(fs.readFileSync(importMapFile, 'utf-8')) as ImportMap
}

const cachedImportMap = isProduction ? readImportMap() : null

async function getPage(pageName: string, hostname: string) {
  const pageEntryFile = path.resolve(publicDirectory, `pages/${pageName}/${pageName}.page.js`)
  const cssFile = `${publicURLPath}/pages/${pageName}/${pageName}.page.css`

  const importMap = cachedImportMap ?? readImportMap()
  const importMaps = /* html */ `<script type="importmap">${stringify(importMap)}</script>`
  const preloadJs = preloadSpecifiers
    .map((specifier) => importMap.imports?.[specifier])
    .filter((url): url is string => Boolean(url))
  const exports = await import(pageEntryFile)
  const liveReloadScript = isProduction
    ? undefined
    : `http://${hostname.split(':')[0]}:${livereloadServerPort}/livereload.js?snipver=1`

  return {
    js: `${publicURLPath}/${path.relative(publicDirectory, pageEntryFile)}`,
    preloadJs,
    css: cssFile,
    exports,
    liveReloadScript,
    importMaps,
  }
}

export default getPage
