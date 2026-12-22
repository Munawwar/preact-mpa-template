// Upstream folder-hash@6.0.0 omits optional params on its generated index.d.mts
declare module 'folder-hash' {
  export interface HashOptions {
    algo?: string
    folders?: { exclude?: string[]; include?: string[] }
    files?: { exclude?: string[]; include?: string[] }
  }

  export function hashElement(
    path: string,
    options?: HashOptions,
  ): Promise<{ hash: string; name: string }>
}

declare module 'livereload' {
  export interface LiveReloadServerOptions {
    port?: number
    delay?: number
    usePolling?: boolean
    exclusions?: RegExp[]
  }

  export interface LiveReloadServer {
    watch(paths: string | string[]): void
  }

  export function createServer(options?: LiveReloadServerOptions): LiveReloadServer
}

type AppServer = import('node:http').Server | import('node:http2').Http2SecureServer
type AppRequest = import('fastify').FastifyRequest<
  import('fastify').RouteGenericInterface,
  AppServer
>
type AppReply = import('fastify').FastifyReply<import('fastify').RouteGenericInterface, AppServer>
