import { serve } from '@hono/node-server'
import { logger } from './lib/logger.js'
import { createServer } from './server.js'

const { env, app } = await createServer()

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info({ port: info.port, env: env.NODE_ENV }, 'FunChem API đang chạy')
})
