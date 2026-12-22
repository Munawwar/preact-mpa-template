import { html } from 'htm/preact'
import { HomeLayout } from '../../layouts/HomeLayout.js'
import initializePage from '../../page-common.js'

/**
 * @param {{ pageContext: PageContext }} props
 */
function Page({ pageContext }) {
  return html`
    <${HomeLayout} pageContext=${pageContext}>
      <h1>About</h1>
      <p>
        <code class="code">SSR demo</code>
      </p>
    </${HomeLayout}>
  `
}

export const { pageToHtml } = initializePage(Page)
