import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Navbar } from '../components/Navbar'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import { OtpInput } from '../components/OtpInput'
import { AuthProductPanel } from '../components/AuthProductPanel'
import { AUTH_PAGE_WRAP } from '../constants/layout'
import { getErrorMessage, resendSignupOtp, verifyOtp } from '../services/api'
import { useAuth } from '../hooks/useAuth'

const DEFAULT_OTP_VALID_SEC = 300
const RESEND_COOLDOWN_MS = 60 * 1000

function formatMmSs(ms) {
  if (ms <= 0) return '0:00'
  const totalSec = Math.ceil(ms / 1000)
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function VerifyOtp() {
  const location = useLocation()
  const navigate = useNavigate()
  const { token, setSessionToken } = useAuth()

  const state = location.state ?? {}
  const email = state.email?.trim() ?? ''
  const initialOtpSeconds =
    typeof state.otpValidForSeconds === 'number' && state.otpValidForSeconds > 0
      ? state.otpValidForSeconds
      : DEFAULT_OTP_VALID_SEC

  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  const [codeExpiresAt, setCodeExpiresAt] = useState(
    () => Date.now() + initialOtpSeconds * 1000,
  )
  const [resendAvailableAt, setResendAvailableAt] = useState(() => Date.now() + RESEND_COOLDOWN_MS)

  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (token) navigate('/dashboard', { replace: true })
  }, [token, navigate])

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])

  const codeMsLeft = codeExpiresAt - now
  const resendMsLeft = resendAvailableAt - now
  const codeExpired = codeMsLeft <= 0
  const canResend = resendMsLeft <= 0 && !resending

  const codeLabel = useMemo(() => {
    if (codeExpired) return 'This code has expired. Resend a new code to continue.'
    return `Code expires in ${formatMmSs(codeMsLeft)}`
  }, [codeExpired, codeMsLeft])

  const restartTimers = useCallback((otpValidSeconds = DEFAULT_OTP_VALID_SEC) => {
    const sec =
      typeof otpValidSeconds === 'number' && otpValidSeconds > 0
        ? otpValidSeconds
        : DEFAULT_OTP_VALID_SEC
    setCodeExpiresAt(Date.now() + sec * 1000)
    setResendAvailableAt(Date.now() + RESEND_COOLDOWN_MS)
    setOtp('')
    setOtpError('')
    setSubmitError('')
  }, [])

  async function handleResend() {
    if (!canResend || !email) return
    setResending(true)
    setSubmitError('')
    try {
      const data = await resendSignupOtp({ email })
      const sec =
        typeof data?.otp_valid_for_seconds === 'number' && data.otp_valid_for_seconds > 0
          ? data.otp_valid_for_seconds
          : DEFAULT_OTP_VALID_SEC
      restartTimers(sec)
    } catch (err) {
      setSubmitError(getErrorMessage(err))
    } finally {
      setResending(false)
    }
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    setSubmitError('')
    setOtpError('')
    if (codeExpired) {
      setSubmitError('Request a new code — this one has expired.')
      return
    }
    if (otp.length !== 4) {
      setOtpError('Enter all 4 digits.')
      return
    }
    setLoading(true)
    try {
      const data = await verifyOtp({ email, otp })
      const t = data?.access_token ?? data?.token ?? data?.accessToken
      if (!t || typeof t !== 'string') {
        throw new Error('No access token in response')
      }
      setSessionToken(t)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setSubmitError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (!email) {
    return <Navigate to="/register" replace />
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-100/80 dark:from-black dark:via-neutral-950 dark:to-black">
      <Navbar />
      <div className={AUTH_PAGE_WRAP}>
        <div className="hidden lg:block">
          <AuthProductPanel variant="verify" />
        </div>
        <motion.div
          className="mx-auto w-full max-w-md lg:mx-0 lg:shrink-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <Card className="border border-neutral-200/80 p-6 shadow-md ring-1 ring-black/5 dark:border-neutral-800 dark:bg-neutral-950/40 dark:ring-white/5 sm:p-8">
            <h1 className="text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100">
              Check your email
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              We sent a 4-digit code to{' '}
              <span className="font-medium text-[#111111] dark:text-neutral-200">{email}</span>. Type it
              below to finish setting up your account.
            </p>

            <p
              className={`mt-4 rounded-lg border px-3 py-2 text-sm ${
                codeExpired
                  ? 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-100'
                  : 'border-[#e5e7eb] bg-neutral-50 text-neutral-800 dark:border-neutral-700 dark:bg-black dark:text-neutral-200'
              }`}
              role="status"
              aria-live="polite"
            >
              {codeLabel}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
              <OtpInput
                value={otp}
                onChange={(next) => {
                  setOtp(next)
                  setOtpError('')
                  setSubmitError('')
                }}
                disabled={loading || codeExpired}
                error={otpError}
              />

              {submitError ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                  {submitError}
                </p>
              ) : null}

              <Button type="submit" className="w-full" loading={loading} disabled={codeExpired}>
                Verify and continue
              </Button>
            </form>

            <div className="mt-6 text-center">
              {canResend ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full sm:w-auto"
                  loading={resending}
                  onClick={handleResend}
                >
                  Resend code
                </Button>
              ) : (
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  Resend available in{' '}
                  <span className="font-mono font-medium text-[#111111] dark:text-neutral-200">
                    {formatMmSs(resendMsLeft)}
                  </span>
                </p>
              )}
            </div>

            <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
              Wrong email?{' '}
              <Link
                to="/register"
                className="font-medium text-[#111111] underline-offset-2 hover:underline dark:text-neutral-100"
              >
                Go back
              </Link>
            </p>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
