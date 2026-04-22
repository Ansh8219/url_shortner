import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  BarChart2,
  Check,
  Clipboard,
  ExternalLink,
  Link2,
  MousePointerClick,
  Star,
  Trash2,
} from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Card } from '../components/Card'
import { Input } from '../components/Input'
import { Button } from '../components/Button'
import { DashboardSkeleton } from '../components/Skeleton'
import { ShareWhereIdeas } from '../components/ShareWhereIdeas'
import { PAGE_CONTAINER, PAGE_TOP } from '../constants/layout'
import { FREE_PLAN_LINK_LIMIT } from '../constants/subscription'
import { createLink, deleteLink, fetchLinks, getErrorMessage } from '../services/api'
import { normalizeLink, resolveShortDisplayUrl } from '../utils/helpers'

const FAVORITE_STORAGE_KEY = 'urlShort_favoriteLinkIds'

function loadFavoriteIds() {
  try {
    const raw = localStorage.getItem(FAVORITE_STORAGE_KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

const iconBtnBase =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e5e7eb] bg-white text-neutral-600 shadow-sm transition-colors hover:bg-neutral-50 hover:text-[#111111] disabled:pointer-events-none disabled:opacity-45 dark:border-neutral-700 dark:bg-black dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-neutral-100'

const actionTooltipClass =
  'pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-neutral-200/90 bg-white px-2 py-1 text-[11px] font-medium text-neutral-900 shadow-md opacity-0 ring-1 ring-black/5 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 dark:border-neutral-600 dark:bg-neutral-900 dark:text-neutral-50 dark:ring-white/10'

/** Wraps an icon control so a clear label appears on hover and keyboard focus. */
function ActionTooltip({ label, children }) {
  return (
    <span className="group relative inline-flex shrink-0">
      {children}
      <span className={actionTooltipClass} role="tooltip">
        {label}
      </span>
    </span>
  )
}

export default function Dashboard() {
  const [links, setLinks] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [url, setUrl] = useState('')
  const [urlError, setUrlError] = useState('')
  const [createError, setCreateError] = useState('')
  const [creating, setCreating] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [copyFailedId, setCopyFailedId] = useState(null)
  const [highlightedLinkId, setHighlightedLinkId] = useState(null)
  const [toast, setToast] = useState(null)
  const [favoriteIds, setFavoriteIds] = useState(loadFavoriteIds)
  const [deletingId, setDeletingId] = useState(null)
  /** When set, the delete confirmation dialog is open for this link. */
  const [deleteConfirmLink, setDeleteConfirmLink] = useState(null)
  const urlInputRef = useRef(null)
  const createSectionRef = useRef(null)
  const deleteDialogPanelRef = useRef(null)

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds])

  const linkOrder = useMemo(() => new Map(links.map((l, i) => [l.id, i])), [links])

  const sortedLinks = useMemo(() => {
    return [...links].sort((a, b) => {
      const aF = favoriteSet.has(a.id)
      const bF = favoriteSet.has(b.id)
      if (aF !== bF) return aF ? -1 : 1
      return (linkOrder.get(a.id) ?? 0) - (linkOrder.get(b.id) ?? 0)
    })
  }, [links, favoriteSet, linkOrder])

  const { totalLinks, totalClicks } = useMemo(() => {
    const totalLinks = links.length
    const totalClicks = links.reduce((sum, l) => sum + (Number(l.clickCount) || 0), 0)
    return { totalLinks, totalClicks }
  }, [links])

  function focusCreateLink() {
    createSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.setTimeout(() => urlInputRef.current?.focus(), 300)
  }

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const raw = await fetchLinks()
      const list = Array.isArray(raw) ? raw.map(normalizeLink).filter(Boolean) : []
      setLinks(list)
    } catch (err) {
      setLoadError(getErrorMessage(err))
      setLinks([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (loading || loadError) return
    const ids = new Set(links.map((l) => l.id))
    setFavoriteIds((prev) => {
      const next = prev.filter((id) => ids.has(id))
      if (next.length === prev.length) return prev
      localStorage.setItem(FAVORITE_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [links, loading, loadError])

  useEffect(() => {
    if (copiedId == null) return undefined
    const t = window.setTimeout(() => setCopiedId(null), 2000)
    return () => window.clearTimeout(t)
  }, [copiedId])

  useEffect(() => {
    if (copyFailedId == null) return undefined
    const t = window.setTimeout(() => setCopyFailedId(null), 4000)
    return () => window.clearTimeout(t)
  }, [copyFailedId])

  useEffect(() => {
    if (!toast) return undefined
    const t = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!highlightedLinkId) return undefined
    const t = window.setTimeout(() => setHighlightedLinkId(null), 8000)
    return () => window.clearTimeout(t)
  }, [highlightedLinkId])

  useEffect(() => {
    if (!highlightedLinkId || links.length === 0) return
    window.requestAnimationFrame(() => {
      document.getElementById(`link-row-${highlightedLinkId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    })
  }, [highlightedLinkId, links])

  useEffect(() => {
    if (!deleteConfirmLink) return
    function onKeyDown(ev) {
      if (ev.key !== 'Escape') return
      if (deletingId === deleteConfirmLink.id) return
      setDeleteConfirmLink(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [deleteConfirmLink, deletingId])

  useEffect(() => {
    if (!deleteConfirmLink) return undefined
    const id = window.requestAnimationFrame(() => {
      deleteDialogPanelRef.current?.focus()
    })
    return () => window.cancelAnimationFrame(id)
  }, [deleteConfirmLink])

  async function handleCreate(ev) {
    ev.preventDefault()
    setCreateError('')
    setUrlError('')
    const trimmed = url.trim()
    if (!trimmed) {
      setUrlError('Paste a long URL to shorten')
      return
    }
    const full = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`
    try {
      const u = new URL(full)
      if (!['http:', 'https:'].includes(u.protocol)) {
        setUrlError('Enter a valid URL')
        return
      }
    } catch {
      setUrlError('Enter a valid URL')
      return
    }
    setCreating(true)
    try {
      const raw = await createLink({ url: full, original_url: full })
      setUrl('')
      const created = normalizeLink(raw)
      await load()
      let copiedOk = false
      if (created?.id) {
        setHighlightedLinkId(created.id)
        const text = resolveShortDisplayUrl(created)
        if (text && text !== '—') {
          setCopyFailedId(null)
          try {
            await navigator.clipboard.writeText(text)
            setCopiedId(created.id)
            copiedOk = true
          } catch {
            setCopyFailedId(created.id)
          }
        }
      }
      setToast({
        message: copiedOk
          ? 'Short link ready — copied to your clipboard'
          : 'Short link ready — copy it from your list below',
      })
    } catch (err) {
      setCreateError(getErrorMessage(err))
    } finally {
      setCreating(false)
    }
  }

  async function copyShortUrl(link) {
    const text = resolveShortDisplayUrl(link)
    if (!text || text === '—') return
    setCopyFailedId(null)
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(link.id)
    } catch {
      setCopyFailedId(link.id)
    }
  }

  function openShortUrl(link) {
    const text = resolveShortDisplayUrl(link)
    if (!text || text === '—') return
    window.open(text, '_blank', 'noopener,noreferrer')
  }

  function toggleFavorite(linkId) {
    setFavoriteIds((prev) => {
      const next = prev.includes(linkId) ? prev.filter((id) => id !== linkId) : [...prev, linkId]
      localStorage.setItem(FAVORITE_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  function closeDeleteConfirm() {
    if (deleteConfirmLink && deletingId === deleteConfirmLink.id) return
    setDeleteConfirmLink(null)
  }

  async function confirmDeleteLink() {
    const link = deleteConfirmLink
    if (!link) return
    setDeletingId(link.id)
    try {
      await deleteLink(link.id)
      setFavoriteIds((prev) => {
        if (!prev.includes(link.id)) return prev
        const next = prev.filter((id) => id !== link.id)
        localStorage.setItem(FAVORITE_STORAGE_KEY, JSON.stringify(next))
        return next
      })
      setLinks((prev) => prev.filter((l) => l.id !== link.id))
      setDeleteConfirmLink(null)
      setToast({ message: 'Link deleted' })
    } catch (err) {
      setToast({ message: getErrorMessage(err), error: true })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-100/80 pb-16 dark:from-black dark:via-neutral-950 dark:to-black">
      <Navbar />

      <div className={`${PAGE_CONTAINER} ${PAGE_TOP}`}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <h1 className="text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100">
            Your links
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Shorten URLs, share them anywhere, and open performance for each link when you&apos;re ready.
          </p>
        </motion.div>

        {!loading && !loadError ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.02 }}
            className="mt-8"
          >
            <Card className="border border-neutral-200/90 bg-gradient-to-br from-white via-white to-neutral-50/90 px-6 py-6 shadow-md ring-1 ring-black/5 dark:border-neutral-800 dark:from-neutral-950 dark:via-neutral-950 dark:to-neutral-900/80 dark:ring-white/5 sm:px-8 sm:py-7">
              <div className="flex flex-wrap gap-12 sm:gap-16 lg:gap-20">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                    Total links
                  </p>
                  <p className="mt-2 text-4xl font-bold tabular-nums tracking-tight text-[#111111] dark:text-neutral-50 sm:text-5xl lg:text-6xl">
                    {totalLinks.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                    Total clicks
                  </p>
                  <p className="mt-2 text-4xl font-bold tabular-nums tracking-tight text-emerald-600 dark:text-emerald-400 sm:text-5xl lg:text-6xl">
                    {totalClicks.toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        ) : null}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, delay: 0.04 }}
          className="mt-10 grid scroll-mt-28 gap-8 lg:grid-cols-12 lg:items-start"
        >
          <div ref={createSectionRef} id="create-link" className="lg:col-span-7">
            <Card className="h-full border border-neutral-200/80 bg-white/95 p-6 shadow-md ring-1 ring-black/5 dark:border-neutral-800 dark:bg-neutral-950/70 dark:ring-white/5 sm:p-7">
              <div className="mb-5">
                <h2 className="text-lg font-semibold tracking-tight text-[#111111] dark:text-neutral-100">
                  Create your short link
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  Paste your long URL — we&apos;ll give you a compact link you can share and track.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-3.5 py-3 dark:border-emerald-900/45 dark:bg-emerald-950/25">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-900 dark:text-emerald-300/90">
                      Pros
                    </p>
                    <ul className="mt-2 space-y-2 text-sm leading-snug text-neutral-800 dark:text-neutral-200">
                      <li className="flex gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          strokeWidth={2.25}
                          aria-hidden
                        />
                        <span>Short, readable links that fit bios, DMs, and decks.</span>
                      </li>
                      <li className="flex gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          strokeWidth={2.25}
                          aria-hidden
                        />
                        <span>Per-link analytics so you can see clicks over time.</span>
                      </li>
                      <li className="flex gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          strokeWidth={2.25}
                          aria-hidden
                        />
                        <span>One-click copy after create — ready to paste anywhere.</span>
                      </li>
                    </ul>
                  </div>
                  <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 px-3.5 py-3 dark:border-amber-900/40 dark:bg-amber-950/20">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-950 dark:text-amber-200/90">
                      Keep in mind
                    </p>
                    <ul className="mt-2 space-y-2 text-sm leading-snug text-neutral-800 dark:text-neutral-200">
                      <li className="flex gap-2">
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
                          strokeWidth={2}
                          aria-hidden
                        />
                        <span>
                          Free plan caps you at{' '}
                          <span className="font-semibold tabular-nums">{FREE_PLAN_LINK_LIMIT}</span> links —
                          upgrade later if you need more.
                        </span>
                      </li>
                      <li className="flex gap-2">
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
                          strokeWidth={2}
                          aria-hidden
                        />
                        <span>Clicks go through our redirect — if the service is down, the link won&apos;t open.</span>
                      </li>
                      <li className="flex gap-2">
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
                          strokeWidth={2}
                          aria-hidden
                        />
                        <span>Deleting a short link breaks it for everyone, immediately.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              <form onSubmit={handleCreate} className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <Input
                    ref={urlInputRef}
                    label="Long URL"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value)
                      setUrlError('')
                    }}
                    error={urlError}
                    placeholder="https://example.com/your-page"
                  />
                </div>
                <Button type="submit" loading={creating} className="shrink-0 sm:min-w-[132px]">
                  Create link
                </Button>
              </form>
              {createError ? (
                <p className="mt-4 text-sm text-red-600 dark:text-red-400" role="alert">
                  {createError}
                </p>
              ) : null}
            </Card>
          </div>
          <aside className="lg:col-span-5">
            <Card className="border border-neutral-200/80 bg-neutral-50/90 p-6 shadow-md ring-1 ring-black/5 dark:border-neutral-800 dark:bg-neutral-900/50 dark:ring-white/5 sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                Your plan
              </p>
              <p className="mt-2 text-lg font-bold tracking-tight text-[#111111] dark:text-neutral-100">
                Free
              </p>
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
                <span className="font-semibold tabular-nums text-[#111111] dark:text-neutral-100">
                  {totalLinks}
                </span>
                <span className="text-neutral-400 dark:text-neutral-500"> / </span>
                <span className="tabular-nums text-neutral-500">{FREE_PLAN_LINK_LIMIT}</span>
                <span className="text-neutral-600 dark:text-neutral-400"> links used</span>
              </p>
              <p className="mt-3 text-sm leading-snug text-neutral-600 dark:text-neutral-400">
                Upgrade to unlock unlimited links and more room to grow.
              </p>
              <Link
                to="/donate"
                className="mt-4 inline-block text-sm font-medium text-violet-600 underline-offset-4 transition-colors hover:text-violet-500 hover:underline dark:text-violet-400 dark:hover:text-violet-300"
              >
                Upgrade when you&apos;re ready →
              </Link>
              <div className="mt-6 border-t border-neutral-200/90 pt-5 dark:border-neutral-700">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                  Get more clicks
                </p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  Every open shows up on that link&apos;s performance page — so pick channels where your
                  audience already is.
                </p>
                <ShareWhereIdeas className="mt-3" />
              </div>
            </Card>
          </aside>
        </motion.div>

        <div className="mt-12 sm:mt-14">
          {loading ? (
            <DashboardSkeleton />
          ) : loadError ? (
            <Card className="p-8 text-center shadow-md">
              <p className="text-sm font-medium text-[#111111] dark:text-neutral-100">
                Couldn&apos;t load your links
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600 dark:text-neutral-400">
                {loadError}
              </p>
              <Button type="button" className="mt-6" onClick={() => load()}>
                Try again
              </Button>
            </Card>
          ) : links.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="rounded-xl border border-dashed border-[#e5e7eb] bg-linear-to-b from-neutral-50/80 to-white px-5 py-12 text-center dark:border-neutral-700 dark:from-neutral-900/60 dark:to-neutral-950 sm:px-6 sm:py-14"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#e5e7eb] bg-white text-[#111111] dark:border-neutral-700 dark:bg-black dark:text-neutral-100">
                <Link2 className="h-6 w-6" strokeWidth={1.75} aria-hidden />
              </div>
              <p className="mt-5 text-base font-semibold text-[#111111] dark:text-neutral-100">
                Nothing here yet — your first link goes live in seconds
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Paste a long URL in the form above. You&apos;ll get a short link to share anywhere, plus a
                performance page for clicks over time.
              </p>
              <p className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                <MousePointerClick className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden />
                Tip: scroll up, paste your URL, then tap Create link.
              </p>
              <Button type="button" onClick={focusCreateLink} className="mt-8">
                Create link
              </Button>
            </motion.div>
          ) : (
            <Card className="border border-neutral-200/80 bg-white p-0 shadow-md dark:border-neutral-800 dark:bg-neutral-950/40">
              <div className="border-b border-neutral-200/80 px-6 py-4 dark:border-neutral-800">
                <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                  All your links
                </span>
              </div>
              <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
                <AnimatePresence initial={false}>
                  {sortedLinks.map((link) => {
                    const isHi = highlightedLinkId === link.id
                    return (
                      <motion.li
                        id={`link-row-${link.id}`}
                        key={link.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{
                          opacity: 1,
                          ...(isHi
                            ? {
                                boxShadow: [
                                  '0 0 0 0px rgba(16, 185, 129, 0)',
                                  '0 0 0 4px rgba(16, 185, 129, 0.2)',
                                  '0 0 0 0px rgba(16, 185, 129, 0)',
                                ],
                              }
                            : { boxShadow: '0 0 0 0px rgba(0,0,0,0)' }),
                        }}
                        exit={{ opacity: 0 }}
                        transition={
                          isHi
                            ? { duration: 1.35, times: [0, 0.5, 1], ease: 'easeInOut' }
                            : { duration: 0.2 }
                        }
                        className={`flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6 ${
                          isHi
                            ? 'bg-emerald-50/90 ring-2 ring-emerald-500/40 ring-inset dark:bg-emerald-950/35 dark:ring-emerald-400/30'
                            : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="break-all font-mono text-sm font-bold text-[#111111] dark:text-neutral-100 sm:truncate">
                            {resolveShortDisplayUrl(link)}
                          </p>
                          <p className="mt-0.5 break-all text-xs text-neutral-400 dark:text-neutral-500 sm:truncate">
                            {link.originalUrl}
                          </p>
                        </div>
                        <div className="flex flex-col gap-2 sm:items-end">
                          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                            <span className="inline-flex w-fit shrink-0 items-center rounded-lg border border-[#e5e7eb] bg-neutral-50 px-3 py-1.5 text-sm font-semibold tabular-nums text-[#111111] dark:border-neutral-700 dark:bg-black dark:text-neutral-100">
                              {link.clickCount.toLocaleString()}{' '}
                              {link.clickCount === 1 ? 'click' : 'clicks'}
                            </span>
                            <div
                              className="flex flex-wrap items-center gap-1.5"
                              role="group"
                              aria-label="Link actions"
                            >
                              <ActionTooltip label="Open in new tab">
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.96 }}
                                  aria-label="Open short link in new tab"
                                  onClick={() => openShortUrl(link)}
                                  className={iconBtnBase}
                                >
                                  <ExternalLink className="h-4 w-4" strokeWidth={2} aria-hidden />
                                </motion.button>
                              </ActionTooltip>
                              <ActionTooltip
                                label={copiedId === link.id ? 'Copied' : 'Copy short link'}
                              >
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.96 }}
                                  aria-label={copiedId === link.id ? 'Copied to clipboard' : 'Copy short link'}
                                  onClick={() => copyShortUrl(link)}
                                  className={iconBtnBase}
                                >
                                  <AnimatePresence mode="wait" initial={false}>
                                    {copiedId === link.id ? (
                                      <motion.span
                                        key="check"
                                        initial={{ opacity: 0, scale: 0.85 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.85 }}
                                        transition={{ duration: 0.12 }}
                                      >
                                        <Check
                                          className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                                          strokeWidth={2.25}
                                          aria-hidden
                                        />
                                      </motion.span>
                                    ) : (
                                      <motion.span
                                        key="clip"
                                        initial={{ opacity: 0, scale: 0.85 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.85 }}
                                        transition={{ duration: 0.12 }}
                                      >
                                        <Clipboard className="h-4 w-4" strokeWidth={2} aria-hidden />
                                      </motion.span>
                                    )}
                                  </AnimatePresence>
                                </motion.button>
                              </ActionTooltip>
                              <ActionTooltip label="View performance">
                                <Link
                                  to={`/analytics/${link.id}`}
                                  aria-label="View performance"
                                  className={`${iconBtnBase} hover:no-underline`}
                                >
                                  <BarChart2 className="h-4 w-4" strokeWidth={2} aria-hidden />
                                </Link>
                              </ActionTooltip>
                              <ActionTooltip
                                label={
                                  favoriteSet.has(link.id) ? 'Remove from favorites' : 'Add to favorites'
                                }
                              >
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.96 }}
                                  aria-label={
                                    favoriteSet.has(link.id) ? 'Remove from favorites' : 'Mark as favorite'
                                  }
                                  onClick={() => toggleFavorite(link.id)}
                                  className={`${iconBtnBase} ${
                                    favoriteSet.has(link.id)
                                      ? 'border-amber-200/90 text-amber-600 hover:bg-amber-50 dark:border-amber-800/60 dark:text-amber-400 dark:hover:bg-amber-950/40'
                                      : ''
                                  }`}
                                >
                                  <Star
                                    className={`h-4 w-4 ${favoriteSet.has(link.id) ? 'fill-amber-400' : ''}`}
                                    strokeWidth={2}
                                    aria-hidden
                                  />
                                </motion.button>
                              </ActionTooltip>
                              <ActionTooltip label="Delete link">
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.96 }}
                                  aria-label="Delete short link"
                                  disabled={deletingId === link.id}
                                  onClick={() => setDeleteConfirmLink(link)}
                                  className={`${iconBtnBase} hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:border-red-900/60 dark:hover:bg-red-950/35 dark:hover:text-red-400`}
                                >
                                  <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden />
                                </motion.button>
                              </ActionTooltip>
                            </div>
                          </div>
                          {copyFailedId === link.id ? (
                            <p className="max-w-xs text-right text-xs text-red-600 dark:text-red-400 sm:ml-auto" role="alert">
                              Couldn&apos;t copy — try selecting the link or use HTTPS.
                            </p>
                          ) : null}
                        </div>
                      </motion.li>
                    )
                  })}
                </AnimatePresence>
              </ul>
            </Card>
          )}
        </div>
      </div>

      <AnimatePresence>
        {toast ? (
          <motion.div
            key="dashboard-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="pointer-events-none fixed bottom-6 left-1/2 z-100 w-[min(100%,22rem)] -translate-x-1/2 px-4 sm:bottom-8"
          >
            <div
              className={`pointer-events-auto rounded-xl border bg-white/95 px-4 py-3 text-center text-sm font-medium shadow-lg backdrop-blur-sm dark:bg-neutral-900/95 ${
                toast.error
                  ? 'border-red-200/90 text-red-900 dark:border-red-900/50 dark:text-red-100'
                  : 'border-emerald-200/90 text-emerald-900 dark:border-emerald-900/55 dark:text-emerald-100'
              }`}
            >
              {toast.message}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {deleteConfirmLink ? (
          <motion.div
            key="delete-link-dialog"
            role="presentation"
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              aria-label="Dismiss"
              className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
              onClick={closeDeleteConfirm}
            />
            <motion.div
              ref={deleteDialogPanelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-dialog-title"
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-2xl ring-1 ring-black/5 dark:border-neutral-700 dark:bg-neutral-950 dark:ring-white/10 sm:p-7"
              onClick={(ev) => ev.stopPropagation()}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-200/90 bg-red-50 text-red-600 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
                  <Trash2 className="h-5 w-5" strokeWidth={2} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <h2
                    id="delete-dialog-title"
                    className="text-lg font-semibold tracking-tight text-[#111111] dark:text-neutral-100"
                  >
                    Delete this link?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    This short URL will stop working for everyone. You can&apos;t undo this.
                  </p>
                  <p className="mt-3 break-all rounded-lg border border-neutral-200/80 bg-neutral-50 px-3 py-2 font-mono text-xs font-medium text-[#111111] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100">
                    {resolveShortDisplayUrl(deleteConfirmLink)}
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={deletingId === deleteConfirmLink.id}
                  onClick={closeDeleteConfirm}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  loading={deletingId === deleteConfirmLink.id}
                  onClick={() => void confirmDeleteLink()}
                >
                  Delete link
                </Button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
