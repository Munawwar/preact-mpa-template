import { html } from 'htm/preact'
import { hydrate } from 'preact'

/** @type {Promise<typeof import('preact-render-to-string').renderToString> | null} */
let renderToStringPromise = null

/**
 * @param {import('preact').ComponentType<{ pageContext: PageContext }>} Page
 */
export default function initializePage(Page) {
  /** @type {((data: PageContext) => Promise<string>) | undefined} */
  let pageToHtml
  if (typeof window !== 'undefined') {
    const root = document.querySelector('#root')
    if (root) {
      hydrate(html`<${Page} pageContext=${window.pageContext} />`, root)
    }
  } else {
    // Dynamically import preact-render-to-string on the server only so browsers
    // never fetch it while Node shares client/node_modules/preact.
    pageToHtml = async function pageToHtml(data) {
      if (!renderToStringPromise) {
        renderToStringPromise = import('preact-render-to-string').then((m) => m.renderToString)
      }
      const renderToString = await renderToStringPromise
      return renderToString(html`<${Page} pageContext=${data} />`)
    }
  }

  return { pageToHtml }
}
