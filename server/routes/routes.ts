import type { RouteDefinition } from '../types.ts'

// Lazy-load the routes so that node.js doesn't incur a heavy start-up
// cost both on production and dev (speeds up dev server reload).
const routes: RouteDefinition[] = [
  {
    method: 'GET',
    pattern: '/', // Fastify route pattern. check Fastify documentation
    handler: () => import('./home/get-home.ts'),
  },
  {
    method: 'GET',
    pattern: '/about',
    handler: () => import('./about/get-about.ts'),
  },
]

export default routes
