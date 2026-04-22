import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Navbar } from '../components/Navbar'
import { Card } from '../components/Card'
import { Input } from '../components/Input'
import { PasswordInput } from '../components/PasswordInput'
import { Button } from '../components/Button'
import { GoogleAuthButton } from '../components/GoogleAuthButton'
import { AuthProductPanel } from '../components/AuthProductPanel'
import { useAuth } from '../hooks/useAuth'
import { AUTH_PAGE_WRAP } from '../constants/layout'
import { getErrorMessage } from '../services/api'

function validate(email, password) {
  const e = {}
  if (!email.trim()) e.email = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email'
  if (!password) e.password = 'Password is required'
  return e
}

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const from = location.state?.from?.pathname || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true })
  }, [isAuthenticated, from, navigate])

  useEffect(() => {
    if (searchParams.get('session') !== 'expired') return
    navigate('/login', {
      replace: true,
      state: { ...location.state, sessionExpired: true },
    })
  }, [searchParams, navigate, location.state])

  async function handleSubmit(ev) {
    ev.preventDefault()
    setSubmitError('')
    const v = validate(email, password)
    setErrors(v)
    if (Object.keys(v).length) return
    setLoading(true)
    try {
      await login(email.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setSubmitError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-100/80 dark:from-black dark:via-neutral-950 dark:to-black">
      <Navbar />
      <div className={AUTH_PAGE_WRAP}>
        <div className="hidden lg:block">
          <AuthProductPanel variant="login" />
        </div>
        <motion.div
          className="mx-auto w-full max-w-md lg:mx-0 lg:shrink-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <Card className="border border-neutral-200/80 p-6 shadow-md ring-1 ring-black/5 dark:border-neutral-800 dark:bg-neutral-950/40 dark:ring-white/5 sm:p-8">
            <h1 className="text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100">
              Welcome back
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Sign in with Google or email to get to your links and stats.
            </p>
            {location.state?.verified ? (
              <p className="mt-4 rounded-lg border border-[#e5e7eb] bg-neutral-50 px-3 py-2 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-black dark:text-neutral-200">
                Email verified. Sign in to continue.
              </p>
            ) : null}
            {location.state?.registered ? (
              <p className="mt-4 rounded-lg border border-[#e5e7eb] bg-neutral-50 px-3 py-2 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-black dark:text-neutral-200">
                Account created. Sign in to continue.
              </p>
            ) : null}
            {location.state?.oauthError ? (
              <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/50 dark:text-amber-200">
                Google sign-in didn&apos;t finish. Use email below or try again.
              </p>
            ) : null}
            {location.state?.sessionExpired || searchParams.get('session') === 'expired' ? (
              <p className="mt-4 rounded-lg border border-[#e5e7eb] bg-neutral-50 px-3 py-2 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-black dark:text-neutral-200">
                Session expired, please login again.
              </p>
            ) : null}

            <div className="mt-8 flex flex-col gap-4">
              <GoogleAuthButton />
              <div className="relative">
                <div className="absolute inset-0 flex items-center" aria-hidden>
                  <div className="w-full border-t border-[#e5e7eb] dark:border-neutral-700" />
                </div>
                <div className="relative flex justify-center text-xs font-medium uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
                  <span className="bg-white px-3 dark:bg-neutral-950">Or email</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setErrors((o) => ({ ...o, email: undefined }))
                }}
                error={errors.email}
                placeholder="you@company.com"
              />
              <PasswordInput
                label="Password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setErrors((o) => ({ ...o, password: undefined }))
                }}
                error={errors.password}
                placeholder="••••••••"
              />
              {submitError ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                  {submitError}
                </p>
              ) : null}
              <Button type="submit" className="mt-2 w-full" loading={loading}>
                Sign in
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
              No account?{' '}
              <Link
                to="/register"
                className="font-medium text-[#111111] underline-offset-2 hover:underline dark:text-neutral-100"
              >
                Create one
              </Link>
            </p>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
