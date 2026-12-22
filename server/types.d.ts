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

type AppRequest = import('fastify').FastifyRequest<
  import('fastify').RouteGenericInterface,
  import('node:http2').Http2SecureServer
>

type AppReply = import('fastify').FastifyReply<
  import('fastify').RouteGenericInterface,
  import('node:http2').Http2SecureServer
>
