import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function readTokenFromUrl() {
  const search = new URLSearchParams(window.location.search)
  const fromQuery = search.get('token') || search.get('access_token')
  if (fromQuery) return fromQuery
  const hash = window.location.hash?.replace(/^#/, '') || ''
  if (!hash) return null
  const fromHash = new URLSearchParams(hash)
  return fromHash.get('access_token') || fromHash.get('token')
}

export default function AuthCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { setSessionToken } = useAuth()

  const oauthErr = searchParams.get('error') || searchParams.get('error_description')

  useEffect(() => {
    if (oauthErr) {
      navigate('/login', { replace: true, state: { oauthError: oauthErr } })
      return undefined
    }
    const token = readTokenFromUrl()
    if (token) {
      setSessionToken(token)
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
      navigate('/dashboard', { replace: true })
      return undefined
    }
    const t = window.setTimeout(() => {
      navigate('/login', { replace: true, state: { oauthError: 'missing_token' } })
    }, 1200)
    return () => window.clearTimeout(t)
  }, [navigate, oauthErr, setSessionToken])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gradient-to-b from-neutral-50 via-white to-neutral-100/80 px-6 dark:from-black dark:via-neutral-950 dark:to-black">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#111111] border-t-transparent dark:border-neutral-100" />
      <p className="text-sm text-neutral-600 dark:text-neutral-400">Signing you in…</p>
    </div>
  )
}
