import fs from 'node:fs'
import path from 'node:path'
import Fastify from 'fastify'
import staticMiddleware from '@fastify/static'
import compressMiddleware from '@fastify/compress'
import routes from './routes/routes.js'
import {
  publicURLPath,
  publicDirectory,
  clientModulesDirectory,
  clientModulesURLPath,
  serverDefaultPort,
} from './paths.js'

const port = Number(process.env.PORT) || serverDefaultPort
const isDevelopment = process.env.NODE_ENV !== 'production'
const certKeyPath = 'certs/localhost.key'
const certPath = 'certs/localhost.crt'
const hasCerts = fs.existsSync(certKeyPath) && fs.existsSync(certPath)

process.title = 'preact-mpa-template'

/** @type {import('fastify').FastifyInstance<AppServer>} */
const app = /** @type {any} */ (
  hasCerts
    ? Fastify({
        http2: true,
        https: {
          key: fs.readFileSync(certKeyPath),
          cert: fs.readFileSync(certPath),
        },
      })
    : Fastify()
)

// TODO: If you move your files to S3/CDN then you can remove this middleware.
await app.register(compressMiddleware)
await app.register(staticMiddleware, {
  root: publicDirectory,
  prefix: publicURLPath,
  index: false,
  setHeaders(reply) {
    reply.header(
      'Cache-Control',
      isDevelopment ? 'max-age=0' : 'public, max-age=604800, immutable', // 7 days cache
    )
  },
})

// Serve nudeps-managed dependencies from /client_modules/.
// Versioned, non-symlinked directories (e.g. preact@10.29.8/) are immutable even in dev;
// unversioned alias symlinks and locally-linked packages always revalidate.
await app.register(staticMiddleware, {
  root: clientModulesDirectory,
  prefix: `${clientModulesURLPath}/`,
  index: false,
  decorateReply: false,
  setHeaders(reply, filePath) {
    const relPath = path.relative(clientModulesDirectory, filePath)
    const pkgDirName = relPath.match(/^(@[^/]+\/[^/]+|[^/]+)/)?.[1] ?? ''
    const isVersioned = /^(@[^/]+\/)?[^/]+@/.test(pkgDirName)
    const isSymlink =
      Boolean(pkgDirName) &&
      fs.lstatSync(path.join(clientModulesDirectory, pkgDirName)).isSymbolicLink()
    reply.header(
      'Cache-Control',
      isVersioned && !isSymlink ? 'public, max-age=31536000, immutable' : 'max-age=0',
    )
  },
})

// Declare routes
await Promise.all(
  routes.map(async ({ method = 'GET', pattern, handler: fetchHandler }) => {
    app.route({
      method: /** @type {import('fastify').HTTPMethods} */ (method.toUpperCase()),
      url: pattern,
      async handler(req, reply) {
        if (isDevelopment) {
          // oxlint-disable-next-line no-console
          console.log('Request:', req.method, req.url)
        }
        try {
          const routeHandler = (await fetchHandler()).default
          return routeHandler(req, reply)
        } catch (err) {
          // oxlint-disable-next-line no-console
          console.error('Could not resolve handler file for route:', method.toUpperCase(), pattern)
          throw err
        }
      },
    })
  }),
)

app.setErrorHandler(function (error, request, reply) {
  if (error instanceof Fastify.errorCodes.FST_ERR_BAD_STATUS_CODE) {
    // Log error
    this.log.error(error)
    // Send error response
    reply.status(500).send('Unexpected error')
  } else {
    // fastify will use parent error handler to handle this
    reply.send(error)
  }
})

try {
  await app.listen({ port })
  // oxlint-disable-next-line no-console
  console.log(`Server running at ${hasCerts ? 'https' : 'http'}://localhost:${port}`)
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
