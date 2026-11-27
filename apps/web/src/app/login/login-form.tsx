'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { authClient } from '@/lib/auth-client'
import { AUTH_APPLE, AUTH_EMAIL, AUTH_GOOGLE } from '@/lib/config'

type Step = { name: 'email' } | { name: 'otp'; email: string }

const inputClass =
  'w-full min-h-12 rounded-xl border-2 border-line bg-paper px-4 text-base outline-none ' +
  'focus-visible:border-brand aria-invalid:border-bad'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true" className="shrink-0">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  )
}

export function LoginForm() {
  const router = useRouter()
  const [step, setStep] = useState<Step>({ name: 'email' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function sendOtp(email: string) {
    setLoading(true)
    setError(null)
    const { error } = await authClient.emailOtp.sendVerificationOtp({ email, type: 'sign-in' })
    setLoading(false)
    if (error) {
      setError('Không gửi được mã. Kiểm tra lại email và thử lại.')
      return false
    }
    return true
  }

  async function onEmailSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim()
    if (await sendOtp(email)) setStep({ name: 'otp', email })
  }

  async function onOtpSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (step.name !== 'otp') return
    const otp = String(new FormData(e.currentTarget).get('otp') ?? '').trim()
    setLoading(true)
    setError(null)
    const { error } = await authClient.signIn.emailOtp({ email: step.email, otp })
    setLoading(false)
    if (error) {
      setError('Mã không đúng hoặc đã hết hạn.')
      return
    }
    router.push('/learn')
  }

  async function social(provider: 'google' | 'apple') {
    setError(null)
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL: `${window.location.origin}/learn`,
    })
    if (error) setError('Không đăng nhập được. Thử lại sau.')
  }

  return (
    <Card className="p-6">
      {step.name === 'email' ? (
        <>
          <h1 className="text-2xl font-extrabold">Đăng nhập hoặc tạo tài khoản</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {AUTH_EMAIL
              ? 'Nhập email, chúng tôi gửi cho bạn một mã 6 số. Không cần mật khẩu.'
              : 'Dùng tài khoản Google của bạn. Không cần mật khẩu.'}
          </p>
          {AUTH_EMAIL && (
            <form onSubmit={onEmailSubmit} className="mt-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-sm font-bold">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  autoFocus
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'form-error' : undefined}
                  className={inputClass}
                  placeholder="ban@example.com"
                />
              </div>
              <Button type="submit" size="lg" loading={loading}>
                Gửi mã cho tôi
              </Button>
            </form>
          )}

          {(AUTH_GOOGLE || AUTH_APPLE) && (
            <div
              className={
                AUTH_EMAIL
                  ? 'mt-5 flex flex-col gap-3 border-t border-line pt-5'
                  : 'mt-5 flex flex-col gap-3'
              }
            >
              {AUTH_GOOGLE && (
                <Button variant="secondary" size="lg" onClick={() => social('google')}>
                  <GoogleIcon />
                  Tiếp tục với Google
                </Button>
              )}
              {AUTH_APPLE && (
                <Button variant="secondary" size="lg" onClick={() => social('apple')}>
                  Tiếp tục với Apple
                </Button>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <h1 className="text-2xl font-extrabold">Nhập mã xác nhận</h1>
          <form onSubmit={onOtpSubmit} className="mt-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="otp" className="text-sm font-bold">
                Mã 6 số
              </label>
              {/* Gợi ý đặt phía trên ô nhập để bàn phím và khung autofill không che */}
              <p id="otp-hint" className="text-sm text-ink-soft">
                Đã gửi tới <strong className="text-ink">{step.email}</strong>. Mã có hiệu lực 5
                phút.
              </p>
              <input
                id="otp"
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                autoFocus
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'otp-hint form-error' : 'otp-hint'}
                className={`${inputClass} text-center font-mono text-2xl tracking-[0.35em]`}
              />
            </div>
            <Button type="submit" size="lg" loading={loading}>
              Xác nhận
            </Button>
          </form>
          <div className="mt-4 flex justify-between text-sm">
            <button
              type="button"
              className="font-bold text-brand-deep underline-offset-4 hover:underline"
              onClick={() => {
                setError(null)
                setStep({ name: 'email' })
              }}
            >
              Đổi email
            </button>
            <button
              type="button"
              className="font-bold text-brand-deep underline-offset-4 hover:underline disabled:opacity-50"
              disabled={loading}
              onClick={() => sendOtp(step.email)}
            >
              Gửi lại mã
            </button>
          </div>
        </>
      )}

      <p className="mt-4 text-center text-xs text-ink-soft">
        Khi tiếp tục, bạn đồng ý với{' '}
        <Link href="/terms" className="font-bold underline-offset-4 hover:underline">
          Điều khoản sử dụng
        </Link>{' '}
        và{' '}
        <Link href="/privacy" className="font-bold underline-offset-4 hover:underline">
          Chính sách riêng tư
        </Link>
        .
      </p>

      <p id="form-error" role="alert" className="mt-4 min-h-5 text-sm font-medium text-bad-ink">
        {error}
      </p>
    </Card>
  )
}
