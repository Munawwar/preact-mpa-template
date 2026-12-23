import type { Server } from 'node:http'
import type { Http2SecureServer } from 'node:http2'
import type { FastifyReply, FastifyRequest, HTTPMethods, RouteGenericInterface } from 'fastify'

export type AppServer = Server | Http2SecureServer
export type AppRequest = FastifyRequest<RouteGenericInterface, AppServer>
export type AppReply = FastifyReply<RouteGenericInterface, AppServer>

export type RouteHandler = (req: AppRequest, reply: AppReply) => unknown

export interface RouteDefinition {
  method?: HTTPMethods
  pattern: string
  handler: () => Promise<{ default: RouteHandler }>
}
