import { createServer } from '@funchem/api/server'
import { SITE_URL } from '@/lib/site'

/**
 * API chạy chung với web: mọi request tới /backend/... được chuyển cho ứng dụng Hono của apps/api.
 * Nhờ vậy chỉ cần deploy một nơi, web và API cùng origin nên không cần tên miền riêng để dùng chung cookie.
 * Chỉ bật khi web có DATABASE_URL; nếu API là máy chủ riêng thì route này trả 404.
 */
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const PREFIX = '/backend'

type Server = Awaited<ReturnType<typeof createServer>>
let server: Promise<Server> | undefined

function getServer(): Promise<Server> {
  server ??= createServer({
    ...process.env,
    // Better Auth và CORS cần biết địa chỉ công khai; khi chạy chung thì đó chính là địa chỉ web.
    API_URL: process.env.API_URL ?? SITE_URL,
    WEB_URL: process.env.WEB_URL ?? SITE_URL,
  }).catch((err: unknown) => {
    server = undefined // lần gọi sau thử dựng lại, ví dụ khi database vừa khởi động xong
    throw err
  })
  return server
}

async function handle(request: Request): Promise<Response> {
  if (!process.env.DATABASE_URL) return Response.json({ error: 'not_found' }, { status: 404 })
  const { app } = await getServer()

  // Ứng dụng Hono và Better Auth khai báo route từ gốc ("/me", "/api/auth/..."), nên bỏ tiền tố đi.
  // Request đi qua rewrite /api/auth/... vẫn mang đường dẫn gốc, không có tiền tố, nên giữ nguyên.
  const url = new URL(request.url)
  if (url.pathname === PREFIX || url.pathname.startsWith(`${PREFIX}/`)) {
    url.pathname = url.pathname.slice(PREFIX.length) || '/'
  }
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'
  return app.fetch(
    new Request(url, {
      method: request.method,
      headers: request.headers,
      body: hasBody ? await request.arrayBuffer() : null,
      redirect: 'manual',
    }),
  )
}

export {
  handle as GET,
  handle as POST,
  handle as PATCH,
  handle as DELETE,
  handle as OPTIONS,
  handle as HEAD,
}
