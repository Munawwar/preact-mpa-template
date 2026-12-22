import path from 'node:path'
import fs from 'node:fs'
import { stringify } from 'html-safe-json'
import { publicDirectory, publicURLPath, importMapFile, livereloadServerPort } from './paths.js'

const isProduction = process.env.NODE_ENV === 'production'
const preloadSpecifiers = ['preact', 'preact/hooks', 'htm', 'htm/preact']

function readImportMap() {
  return JSON.parse(fs.readFileSync(importMapFile, 'utf-8'))
}

const cachedImportMap = isProduction ? readImportMap() : null

/**
 * @param {string} pageName
 * @param {string} hostname
 */
async function getPage(pageName, hostname) {
  const pageEntryFile = path.resolve(publicDirectory, `pages/${pageName}/${pageName}.page.js`)
  const cssFile = `${publicURLPath}/pages/${pageName}/${pageName}.page.css`

  const importMap = cachedImportMap ?? readImportMap()
  const importMaps = /* html */ `<script type="importmap">${stringify(importMap)}</script>`
  /** @type {string[]} */
  const preloadJs = preloadSpecifiers
    .map((specifier) => importMap.imports?.[specifier])
    .filter(Boolean)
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
