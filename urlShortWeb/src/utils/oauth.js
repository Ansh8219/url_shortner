/**
 * Google OAuth entry point. Backend should redirect back to the SPA with ?token=... or #access_token=...
 * Optional override: VITE_GOOGLE_AUTH_URL (full URL to start the OAuth flow).
 */
export function getGoogleAuthStartUrl() {
  const explicit = import.meta.env.VITE_GOOGLE_AUTH_URL?.trim()
  if (explicit) return explicit.replace(/\/$/, '')
  const base = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8000'
  return `${base}/auth/google`
}
