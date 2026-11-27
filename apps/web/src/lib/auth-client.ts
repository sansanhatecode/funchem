import { anonymousClient, emailOTPClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { API_URL } from './config'

export const authClient = createAuthClient({
  // URL đầy đủ tới Better Auth. Khi baseURL đã có đường dẫn, Better Auth dùng nguyên như vậy
  // và bỏ qua basePath, nên phải ghép sẵn để chạy được cả khi API nằm dưới /backend.
  baseURL: `${API_URL}/api/auth`,
  plugins: [anonymousClient(), emailOTPClient()],
})

export const { useSession, signOut } = authClient
