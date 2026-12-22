// Example context provider

import { html } from 'htm/preact'
import { createContext } from 'preact'
import { useContext } from 'preact/hooks'

const Context = createContext(/** @type {PageContext | undefined} */ (undefined))

/**
 * @param {{ pageContext: PageContext, children?: import('preact').ComponentChildren }} props
 */
function PageContextProvider({ pageContext, children }) {
  return html`<${Context.Provider} value=${pageContext}>${children}</${Context.Provider}>`
}

/**
 * @returns {PageContext}
 */
function usePageContext() {
  const pageContext = useContext(Context)
  if (!pageContext) {
    throw new Error('usePageContext must be used within a PageContextProvider')
  }
  return pageContext
}

export { PageContextProvider, usePageContext }
