import axios from 'axios'
import { AUTH_CLEARED_EVENT } from '../constants/auth'

const baseURL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8000'

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

function sessionExpiredLoginUrl() {
  const base = import.meta.env.BASE_URL || '/'
  const path = `${base}login?session=expired`.replace(/\/+/g, '/')
  return new URL(path, window.location.origin).href
}

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status
    if (status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token')
      window.dispatchEvent(new CustomEvent(AUTH_CLEARED_EVENT))
      const { pathname } = window.location
      if (!pathname.endsWith('/login')) {
        window.location.replace(sessionExpiredLoginUrl())
      }
    }
    return Promise.reject(error)
  },
)

/**
 * Backend wraps payloads as { success, data, message }.
 */
export function unwrap(response) {
  const body = response?.data
  if (!body || typeof body !== 'object') {
    throw new Error('Invalid response')
  }
  if (body.success !== true) {
    const msg = body.message || 'Request failed'
    const err = new Error(msg)
    err.code = body.code
    throw err
  }
  return body.data
}

export function getErrorMessage(error) {
  const d = error?.response?.data
  if (d && typeof d === 'object') {
    if (typeof d.message === 'string' && d.message) return d.message
    if (d.errors && typeof d.errors === 'object') {
      const first = Object.values(d.errors).flat()[0]
      if (typeof first === 'string') return first
    }
  }
  if (error?.message) return error.message
  return 'Something went wrong'
}

/** @param {{ email: string, password: string, name?: string }} body */
export async function registerUser(body) {
  const res = await api.post('/auth/register', body)
  return unwrap(res)
}

/** @param {{ email: string, password: string }} body */
export async function loginUser(body) {
  const res = await api.post('/auth/login', body)
  return unwrap(res)
}

/** @param {{ email: string, otp: string }} body */
export async function verifyOtp(body) {
  const res = await api.post('/auth/verify-otp', body)
  return unwrap(res)
}

/**
 * Resend signup OTP. Adjust path/body if your backend differs.
 * @param {{ email: string }} body
 * @returns {Promise<{ id?: string, email?: string, otp_valid_for_seconds?: number } & Record<string, unknown>>}
 */
export async function resendSignupOtp(body) {
  const res = await api.post('/auth/resend-otp', body)
  return unwrap(res)
}

export async function fetchLinks() {
  const res = await api.get('/links')
  const data = unwrap(res)
  return Array.isArray(data) ? data : data?.links ?? data?.items ?? []
}

/** @param {{ url: string } | { original_url: string }} body */
export async function createLink(body) {
  const res = await api.post('/links', body)
  return unwrap(res)
}

/** @param {string} linkId */
export async function deleteLink(linkId) {
  const res = await api.delete(`/links/${linkId}`)
  if (res.status === 204) return
  unwrap(res)
}

export async function fetchLinkAnalytics(linkId) {
  const res = await api.get(`/links/${linkId}/analytics`)
  const data = unwrap(res)
  return data
}

/**
 * Public catalog tiers for marketing / landing (no auth required).
 * @returns {Promise<Array<{ id: string, name: string, plan_type: string, price: string | number | null, features: Record<string, unknown>, created_at: string }>>}
 */
export async function fetchSubscriptionTiers() {
  const res = await api.get('/subscriptions')
  const data = unwrap(res)
  return Array.isArray(data) ? data : []
}
