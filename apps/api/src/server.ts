import { createDb } from '@funchem/db'
import { createApp } from './app.js'
import { createAuth } from './auth.js'
import { loadEnv } from './env.js'
import { createMailer } from './lib/email.js'
import { initMonitoring } from './lib/monitoring.js'

/**
 * Dựng toàn bộ API từ biến môi trường: database, đăng nhập, gửi mail, các route.
 * Dùng ở hai nơi: máy chủ Node riêng (index.ts) và route /backend của web khi API chạy chung với web.
 */
export async function createServer(source: NodeJS.ProcessEnv = process.env) {
  const env = loadEnv(source)
  await initMonitoring(env)
  const db = createDb(env.DATABASE_URL)
  const auth = createAuth(env, db, createMailer(env))
  return { env, app: createApp({ env, db, auth }) }
}
