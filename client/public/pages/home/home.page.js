import { html } from 'htm/preact'
import { Counter } from './Counter.js'
import { HomeLayout } from '../../layouts/HomeLayout.js'
import initializePage from '../../page-common.js'

/**
 * @param {{ pageContext: PageContext }} props
 */
function Page({ pageContext }) {
  return html`
    <${HomeLayout} pageContext=${pageContext}>
      <h1>Welcome</h1>
      This page is:
      <ul>
        <li>Rendered to HTML.</li>
        <li>Interactive. <${Counter} initialState=${pageContext.counter} /></li>
      </ul>
    </${HomeLayout}>
  `
}

export const { pageToHtml } = initializePage(Page)
