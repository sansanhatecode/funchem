import { SITE_URL } from './site'

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

/**
 * Địa chỉ API. Có hai cách chạy:
 * - API là máy chủ riêng: NEXT_PUBLIC_API_URL là URL đầy đủ, ví dụ http://localhost:4000.
 * - API chạy chung với web (route /backend): NEXT_PUBLIC_API_URL là đường dẫn "/backend",
 *   được ghép với địa chỉ trang đang mở để web và API luôn cùng origin, cookie đăng nhập dùng được ngay.
 */
export const API_URL = rawApiUrl.startsWith('/')
  ? `${typeof window === 'undefined' ? SITE_URL : window.location.origin}${rawApiUrl.replace(/\/+$/, '')}`
  : rawApiUrl

export const AUTH_GOOGLE = process.env.NEXT_PUBLIC_AUTH_GOOGLE === '1'
export const AUTH_APPLE = process.env.NEXT_PUBLIC_AUTH_APPLE === '1'
