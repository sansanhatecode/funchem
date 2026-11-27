import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  // test trình duyệt build ra thư mục riêng để không đụng bản dev đang chạy
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  async rewrites() {
    return [
      // Khi API chạy chung với web, Better Auth tạo link quay về sau đăng nhập Google/Apple
      // ở dạng /api/auth/callback/...; chuyển chúng vào route /backend.
      { source: '/api/auth/:path*', destination: '/backend/api/auth/:path*' },
    ]
  },
}

export default config
