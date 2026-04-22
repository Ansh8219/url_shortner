/**
 * Parse a coarse browser name from a User-Agent string.
 */
export function parseBrowserFromUserAgent(ua) {
  if (!ua || typeof ua !== 'string') return '—'
  const s = ua.toLowerCase()
  if (s.includes('edg/')) return 'Edge'
  if (s.includes('opr/') || s.includes('opera')) return 'Opera'
  if (s.includes('chrome') && !s.includes('edg')) return 'Chrome'
  if (s.includes('safari') && !s.includes('chrome')) return 'Safari'
  if (s.includes('firefox')) return 'Firefox'
  if (s.includes('msie') || s.includes('trident')) return 'IE'
  return 'Other'
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return '—'
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d)
  } catch {
    return '—'
  }
}

/** Short friendly label: "Just now", "12m ago", "3h ago", "Tue" for older same week, else medium date. */
export function formatRelativeTime(iso) {
  if (!iso) return '—'
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return '—'
  const diff = Date.now() - t
  if (diff < 45_000) return 'Just now'
  if (diff < 3600_000) return `${Math.max(1, Math.round(diff / 60_000))}m ago`
  if (diff < 86400_000) return `${Math.round(diff / 3600_000)}h ago`
  if (diff < 7 * 86400_000) return `${Math.round(diff / 86400_000)}d ago`
  try {
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(iso))
  } catch {
    return '—'
  }
}

function shortenReferrer(ref) {
  if (!ref || typeof ref !== 'string') return '—'
  const t = ref.trim()
  if (!t) return '—'
  try {
    const u = new URL(t)
    const path = u.pathname && u.pathname !== '/' ? `${u.pathname.slice(0, 12)}…` : ''
    return `${u.hostname}${path ? ` ${path}` : ''}`.trim()
  } catch {
    return t.length > 36 ? `${t.slice(0, 33)}…` : t
  }
}

export function normalizeLink(raw) {
  if (!raw || typeof raw !== 'object') return null
  const id = raw.id ?? raw._id
  const shortCode = raw.short_code ?? raw.shortCode ?? raw.code
  const shortUrl = raw.short_url ?? raw.shortUrl
  const originalUrl = raw.original_url ?? raw.originalUrl ?? raw.url ?? raw.target_url
  const clickCount =
    raw.click_count ?? raw.clickCount ?? raw.clicks ?? raw.total_clicks ?? 0
  return {
    id: String(id ?? ''),
    shortCode: shortCode ? String(shortCode) : '',
    shortUrl: shortUrl ? String(shortUrl) : '',
    originalUrl: originalUrl ? String(originalUrl) : '',
    clickCount: Number(clickCount) || 0,
  }
}

/** Origin for short links shown to users (public redirect domain). Falls back to API base when unset. */
export function getShortLinkDisplayBase() {
  const pub = import.meta.env.VITE_PUBLIC_SHORT_URL_BASE?.replace(/\/$/, '')
  if (pub) return pub
  return import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || ''
}

export function resolveShortDisplayUrl(link) {
  if (!link) return '—'
  const publicBase = import.meta.env.VITE_PUBLIC_SHORT_URL_BASE?.replace(/\/$/, '')
  const code = link.shortCode ? String(link.shortCode) : ''
  if (publicBase && code) {
    return `${publicBase}/${code}`
  }
  if (link.shortUrl) return String(link.shortUrl)
  const fallbackBase = getShortLinkDisplayBase()
  if (code && fallbackBase) return `${fallbackBase}/${code}`
  return '—'
}

export function normalizeClick(raw) {
  if (!raw || typeof raw !== 'object') return null
  const ip = raw.ip ?? raw.ip_address ?? raw.client_ip ?? '—'
  const ua = raw.user_agent ?? raw.userAgent ?? ''
  const at = raw.created_at ?? raw.createdAt ?? raw.timestamp ?? raw.time
  const ref = raw.referer ?? raw.referrer ?? raw.referer_url
  const id = raw.id != null ? String(raw.id) : null
  const sortKey = at ? new Date(at).getTime() : 0
  return {
    id,
    ip: ip ? String(ip) : '—',
    browser: parseBrowserFromUserAgent(ua),
    time: formatDateTime(at),
    relative: formatRelativeTime(at),
    referrer: shortenReferrer(ref),
    rawAt: at,
    sortKey: Number.isFinite(sortKey) ? sortKey : 0,
  }
}

function localDateKey(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Last 7 calendar days (local), with click counts from normalized rows (uses rawAt). */
export function buildLast7DaysClicks(rows) {
  const now = new Date()
  const buckets = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const key = localDateKey(d)
    const label = new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(d)
    buckets.push({ key, label, clicks: 0 })
  }
  const keySet = new Set(buckets.map((b) => b.key))
  for (const row of rows) {
    if (!row?.rawAt) continue
    const cd = new Date(row.rawAt)
    if (Number.isNaN(cd.getTime())) continue
    const k = localDateKey(cd)
    if (!keySet.has(k)) continue
    const b = buckets.find((x) => x.key === k)
    if (b) b.clicks += 1
  }
  return buckets.map(({ label, clicks }) => ({ day: label, clicks }))
}

/**
 * Build last 7 local calendar days for Recharts using server `clicks_per_day`
 * (preferred — reflects all clicks, not only the recent sample).
 * @param {Array<{ day?: string, date?: string, count?: number, clicks?: number }>} daily
 * @returns {Array<{ day: string, clicks: number }> | null}
 */
export function buildChartFromClicksPerDay(daily) {
  if (!Array.isArray(daily) || daily.length === 0) return null
  const map = new Map()
  for (const row of daily) {
    const raw = row.day ?? row.date
    let key
    if (typeof raw === 'string') {
      key = raw.slice(0, 10)
    } else if (raw != null && typeof raw === 'object' && typeof raw.toISOString === 'function') {
      key = raw.toISOString().slice(0, 10)
    } else continue
    const c = Number(row.count ?? row.clicks ?? 0) || 0
    map.set(key, (map.get(key) || 0) + c)
  }
  const now = new Date()
  const out = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const k = localDateKey(d)
    const label = new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      day: 'numeric',
    }).format(d)
    out.push({ day: label, clicks: map.get(k) ?? 0 })
  }
  return out
}
