/** Best-effort JWT payload parse for UI-only display (not verified). */
export function parseJwtPayload(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length < 2) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const json = atob(padded)
    return JSON.parse(json)
  } catch {
    return null
  }
}

/** Pick a human-readable string from JWT claims for avatar / menu label. */
export function displayFromJwtPayload(payload) {
  if (!payload || typeof payload !== 'object') return null
  const candidates = [
    payload.name,
    payload.email,
    payload.preferred_username,
    typeof payload.sub === 'string' && payload.sub.includes('@') ? payload.sub : null,
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim()
  }
  return null
}

/** First visible character for letter avatar (email → local part, names → first char). */
export function initialFromDisplay(display) {
  if (!display || typeof display !== 'string') return '?'
  const trimmed = display.trim()
  if (!trimmed) return '?'
  const head = trimmed.includes('@') ? trimmed.split('@')[0] : trimmed
  const ch = head.trim().charAt(0)
  return ch ? ch.toUpperCase() : '?'
}
