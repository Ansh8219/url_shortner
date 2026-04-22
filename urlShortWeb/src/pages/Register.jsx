import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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

function validate(name, email, password, confirm) {
  const e = {}
  if (!email.trim()) e.email = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email'
  if (!password) e.password = 'Password is required'
  else if (password.length < 8) e.password = 'Use at least 8 characters'
  if (password !== confirm) e.confirm = 'Passwords do not match'
  return e
}

export default function Register() {
  const { register: signUp, token } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token) navigate('/dashboard', { replace: true })
  }, [token, navigate])

  async function handleSubmit(ev) {
    ev.preventDefault()
    setSubmitError('')
    const v = validate(name, email, password, confirm)
    setErrors(v)
    if (Object.keys(v).length) return
    setLoading(true)
    try {
      const data = await signUp({
        email: email.trim(),
        password,
        ...(name.trim() ? { name: name.trim() } : {}),
      })
      const otpValidForSeconds =
        typeof data?.otp_valid_for_seconds === 'number' ? data.otp_valid_for_seconds : 300
      navigate('/verify-otp', {
        replace: true,
        state: {
          email: (data?.email ?? email.trim()).trim(),
          userId: data?.id,
          otpValidForSeconds,
        },
      })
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
          <AuthProductPanel variant="signup" />
        </div>
        <motion.div
          className="mx-auto w-full max-w-md lg:mx-0 lg:shrink-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <Card className="border border-neutral-200/80 p-6 shadow-md ring-1 ring-black/5 dark:border-neutral-800 dark:bg-neutral-950/40 dark:ring-white/5 sm:p-8">
            <h1 className="text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100">
              Create your account
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Join with Google or email. After a quick email check, you&apos;ll land on your dashboard.
            </p>

            <div className="mt-8 flex flex-col gap-4">
              <GoogleAuthButton />
              <div className="relative">
                <div className="absolute inset-0 flex items-center" aria-hidden>
                  <div className="w-full border-t border-[#e5e7eb] dark:border-neutral-700" />
                </div>
                <div className="relative flex justify-center text-xs font-medium uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
                  <span className="bg-white px-3 dark:bg-neutral-950">Or use your email</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              <Input
                label="Name (optional)"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setErrors((o) => ({ ...o, name: undefined }))
                }}
                error={errors.name}
                placeholder="Alex"
              />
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
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setErrors((o) => ({ ...o, password: undefined }))
                }}
                error={errors.password}
                placeholder="At least 8 characters"
              />
              <PasswordInput
                label="Confirm password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value)
                  setErrors((o) => ({ ...o, confirm: undefined }))
                }}
                error={errors.confirm}
                placeholder="Repeat password"
              />
              {submitError ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                  {submitError}
                </p>
              ) : null}
              <Button type="submit" className="mt-2 w-full" loading={loading}>
                Create account
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-[#111111] underline-offset-2 hover:underline dark:text-neutral-100"
              >
                Sign in
              </Link>
            </p>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
