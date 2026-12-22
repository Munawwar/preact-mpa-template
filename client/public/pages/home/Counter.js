import { html } from 'htm/preact'
import { useState } from 'preact/hooks'

/**
 * @param {{ initialState?: number }} props
 */
function Counter({ initialState = 0 }) {
  const [count, setCount] = useState(initialState)
  return html`
    <button type="button" class="counter" onClick=${() => setCount((count) => count + 1)}>
      Counter ${count}
    </button>
  `
}

export { Counter }
