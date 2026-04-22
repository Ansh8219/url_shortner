import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { AUTH_CLEARED_EVENT, USER_DISPLAY_KEY } from '../constants/auth'
import { loginUser, registerUser } from '../services/api'
import { displayFromJwtPayload, parseJwtPayload } from '../utils/userDisplay'

const TOKEN_KEY = 'token'

function readStoredToken() {
  const t = localStorage.getItem(TOKEN_KEY)
  return t && t.length > 0 ? t : null
}

function readStoredUserDisplay() {
  const v = localStorage.getItem(USER_DISPLAY_KEY)
  return v && v.length > 0 ? v : null
}

function inferDisplayFromToken(token) {
  return displayFromJwtPayload(parseJwtPayload(token))
}

/* Context + provider live together per project structure; provider is the hot-reload boundary. */
/* eslint-disable react-refresh/only-export-components */
export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken)
  const [userDisplay, setUserDisplay] = useState(() => {
    const t = readStoredToken()
    if (!t) return null
    return readStoredUserDisplay() || inferDisplayFromToken(t)
  })

  useEffect(() => {
    const sync = () => {
      const t = readStoredToken()
      setToken(t)
      if (!t) {
        setUserDisplay(null)
      } else {
        setUserDisplay(readStoredUserDisplay() || inferDisplayFromToken(t))
      }
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') sync()
    }
    const onAuthCleared = () => {
      setToken(null)
      setUserDisplay(null)
      localStorage.removeItem(USER_DISPLAY_KEY)
    }
    window.addEventListener('storage', sync)
    window.addEventListener('focus', sync)
    window.addEventListener(AUTH_CLEARED_EVENT, onAuthCleared)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('focus', sync)
      window.removeEventListener(AUTH_CLEARED_EVENT, onAuthCleared)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await loginUser({ email, password })
    const t = data?.token ?? data?.access_token ?? data?.accessToken
    if (!t) throw new Error('No token in response')
    const label =
      (typeof data?.user?.name === 'string' && data.user.name.trim()) ||
      (typeof data?.user?.email === 'string' && data.user.email.trim()) ||
      (typeof data?.name === 'string' && data.name.trim()) ||
      email.trim()
    localStorage.setItem(TOKEN_KEY, t)
    localStorage.setItem(USER_DISPLAY_KEY, label)
    setToken(t)
    setUserDisplay(label)
    return data
  }, [])

  /** Registration does not persist a session; returns user id, email, and OTP window for /verify-otp. */
  const register = useCallback(async (payload) => {
    return registerUser(payload)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_DISPLAY_KEY)
    setToken(null)
    setUserDisplay(null)
  }, [])

  /** Persist JWT after OAuth redirect (?token= or #access_token=). */
  const setSessionToken = useCallback((t) => {
    if (!t || typeof t !== 'string') return
    const fromJwt = inferDisplayFromToken(t)
    if (fromJwt) {
      localStorage.setItem(USER_DISPLAY_KEY, fromJwt)
      setUserDisplay(fromJwt)
    }
    localStorage.setItem(TOKEN_KEY, t)
    setToken(t)
  }, [])

  const value = useMemo(
    () => ({
      token,
      userDisplay,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
      setSessionToken,
    }),
    [token, userDisplay, login, register, logout, setSessionToken],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
