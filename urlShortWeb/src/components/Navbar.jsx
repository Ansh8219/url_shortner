import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, LogOut, Menu, Moon, Sun, X } from 'lucide-react'
import { Button } from './Button'
import { PAGE_CONTAINER } from '../constants/layout'
import { FREE_PLAN_LINK_LIMIT } from '../constants/subscription'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../context/ThemeContext'
import { fetchLinks } from '../services/api'
import { initialFromDisplay } from '../utils/userDisplay'

export function Navbar() {
  const { token, logout, userDisplay } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const authed = Boolean(token)
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false)
  const [linkUsageCount, setLinkUsageCount] = useState(null)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const accountRef = useRef(null)
  const logoutDialogPanelRef = useRef(null)

  const avatarLetter = initialFromDisplay(userDisplay)
  const accountLabel = userDisplay?.trim() || 'Account'

  function closeMenu() {
    setMenuOpen(false)
    setMobileAccountOpen(false)
  }

  function openLogoutDialog() {
    setAccountOpen(false)
    setMobileAccountOpen(false)
    setLogoutDialogOpen(true)
  }

  function closeLogoutDialog() {
    setLogoutDialogOpen(false)
  }

  function confirmLogout() {
    setLogoutDialogOpen(false)
    closeMenu()
    logout()
  }

  useEffect(() => {
    if (!authed) {
      setLinkUsageCount(null)
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const raw = await fetchLinks()
        const n = Array.isArray(raw) ? raw.length : 0
        if (!cancelled) setLinkUsageCount(n)
      } catch {
        if (!cancelled) setLinkUsageCount(null)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [authed])

  useEffect(() => {
    if (!accountOpen) return
    function onPointerDown(ev) {
      if (accountRef.current && !accountRef.current.contains(ev.target)) {
        setAccountOpen(false)
      }
    }
    function onKey(ev) {
      if (ev.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [accountOpen])

  useEffect(() => {
    if (!logoutDialogOpen) return
    function onKeyDown(ev) {
      if (ev.key === 'Escape') closeLogoutDialog()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [logoutDialogOpen])

  useEffect(() => {
    if (!logoutDialogOpen) return undefined
    const id = window.requestAnimationFrame(() => {
      logoutDialogPanelRef.current?.focus()
    })
    return () => window.cancelAnimationFrame(id)
  }, [logoutDialogOpen])

  const logoutPortal =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {logoutDialogOpen ? (
              <motion.div
                key="logout-dialog"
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
                  onClick={closeLogoutDialog}
                />
                <motion.div
                  ref={logoutDialogPanelRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="logout-dialog-title"
                  tabIndex={-1}
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-2xl ring-1 ring-black/5 dark:border-neutral-700 dark:bg-neutral-950 dark:ring-white/10 sm:p-7"
                  onClick={(ev) => ev.stopPropagation()}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-200/90 bg-violet-50 text-violet-700 dark:border-violet-900/50 dark:bg-violet-950/40 dark:text-violet-300">
                      <LogOut className="h-5 w-5" strokeWidth={2} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2
                        id="logout-dialog-title"
                        className="text-lg font-semibold tracking-tight text-[#111111] dark:text-neutral-100"
                      >
                        Log out?
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                        You&apos;ll need to sign in again to open your dashboard and manage links.
                      </p>
                      <p className="mt-3 truncate rounded-lg border border-neutral-200/80 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200">
                        {accountLabel}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                    <Button type="button" variant="secondary" onClick={closeLogoutDialog}>
                      Stay signed in
                    </Button>
                    <Button type="button" variant="primary" onClick={confirmLogout}>
                      Log out
                    </Button>
                  </div>
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>,
          document.body,
        )
      : null

  return (
    <>
      <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      className="sticky top-0 z-50 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md dark:border-neutral-800 dark:bg-black/90"
    >
      <div className={`relative flex h-14 items-center justify-between gap-2 sm:gap-4 ${PAGE_CONTAINER}`}>
        <RouterLink to="/" className="flex min-w-0 shrink items-center gap-2" onClick={closeMenu}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e5e7eb] bg-neutral-50 dark:border-neutral-700 dark:bg-black">
            <svg
              className="h-4 w-4 text-[#111111] dark:text-neutral-100"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
              />
            </svg>
          </span>
          <span className="truncate text-sm font-semibold tracking-tight text-[#111111] dark:text-neutral-100">
            Linklytics
          </span>
        </RouterLink>

        <div className="flex flex-1 items-center justify-end gap-0.5 sm:gap-2">
          <nav className="hidden min-w-0 flex-1 items-center justify-end gap-2 md:flex md:gap-3">
            {authed ? (
              <>
                {linkUsageCount !== null ? (
                  <RouterLink
                    to="/dashboard"
                    className="hidden shrink-0 rounded-lg border border-neutral-200/90 bg-neutral-50/90 px-2.5 py-1.5 text-left text-xs font-medium text-neutral-700 shadow-sm transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-200 dark:hover:bg-neutral-800/80 lg:inline-block"
                    title={`Free plan · ${linkUsageCount} of ${FREE_PLAN_LINK_LIMIT} links used`}
                  >
                    <span className="font-semibold text-[#111111] dark:text-neutral-100">Free</span>
                    <span className="text-neutral-400 dark:text-neutral-500"> · </span>
                    <span className="tabular-nums">
                      {linkUsageCount}/{FREE_PLAN_LINK_LIMIT}
                    </span>
                    <span className="hidden text-neutral-500 xl:inline"> links</span>
                  </RouterLink>
                ) : null}
                <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>
                  Dashboard
                </Button>
                <RouterLink
                  to="/donate"
                  className="rounded-lg px-2 py-2 text-sm font-medium text-violet-600 transition-colors hover:bg-violet-50 hover:text-violet-700 dark:text-violet-400 dark:hover:bg-violet-950/40 dark:hover:text-violet-300 sm:px-2.5"
                >
                  Upgrade
                </RouterLink>
                <div className="relative" ref={accountRef}>
                  <button
                    type="button"
                    onClick={() => setAccountOpen((o) => !o)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e5e7eb] bg-neutral-100 text-sm font-semibold text-[#111111] transition-colors hover:bg-neutral-200 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                    aria-label="Account menu"
                  >
                    {avatarLetter}
                  </button>
                  <AnimatePresence>
                    {accountOpen ? (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full z-50 mt-1.5 min-w-48 rounded-xl border border-[#e5e7eb] bg-white py-1 shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
                      >
                        <p className="max-w-[16rem] truncate px-3 py-2 text-xs text-neutral-600 dark:text-neutral-400">
                          {accountLabel}
                        </p>
                        <button
                          type="button"
                          role="menuitem"
                          className="flex w-full px-3 py-2 text-left text-sm font-medium text-[#111111] transition-colors hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-white/10"
                          onClick={openLogoutDialog}
                        >
                          Log out
                        </button>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <RouterLink
                  to="/how-it-works"
                  className="rounded-lg px-2 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#111111] dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100 sm:px-2.5"
                >
                  How it works
                </RouterLink>
                <RouterLink
                  to="/donate"
                  className="rounded-lg px-2 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#111111] dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100 sm:px-2.5"
                >
                  Contribute
                </RouterLink>
                <Button type="button" variant="secondary" onClick={() => navigate('/login')}>
                  Login
                </Button>
                <Button type="button" variant="primary" onClick={() => navigate('/demo')}>
                  Demo
                </Button>
              </>
            )}
          </nav>

          <button
            type="button"
            className="shrink-0 rounded-lg p-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#111111] dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100 md:hidden"
            onClick={() =>
              setMenuOpen((o) => {
                const next = !o
                if (next) setMobileAccountOpen(false)
                return next
              })
            }
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="shrink-0 rounded-lg p-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#111111] dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            )}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              key="mobile-nav"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 right-0 top-full z-40 overflow-hidden bg-white shadow-lg dark:bg-black md:hidden"
            >
              <nav className="flex max-h-[min(70vh,calc(100dvh-3.5rem))] flex-col gap-1 overflow-y-auto p-3 pb-4">
                {authed ? (
                  <>
                    {linkUsageCount !== null ? (
                      <p className="px-4 pb-1 text-center text-xs text-neutral-600 dark:text-neutral-400">
                        <span className="font-semibold text-[#111111] dark:text-neutral-200">Free</span> ·{' '}
                        {linkUsageCount}/{FREE_PLAN_LINK_LIMIT} links used
                      </p>
                    ) : null}
                    <Button
                      type="button"
                      variant="secondary"
                      className="w-full justify-center"
                      onClick={() => {
                        navigate('/dashboard')
                        closeMenu()
                      }}
                    >
                      Dashboard
                    </Button>
                    <RouterLink
                      to="/donate"
                      className="rounded-lg px-4 py-3 text-center text-sm font-medium text-violet-600 transition-colors hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-950/30"
                      onClick={closeMenu}
                    >
                      Upgrade
                    </RouterLink>
                    <div className="mt-1 border-t border-[#e5e7eb] pt-2 dark:border-neutral-800">
                      <button
                        type="button"
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-neutral-100 dark:hover:bg-white/10"
                        onClick={() => setMobileAccountOpen((o) => !o)}
                        aria-expanded={mobileAccountOpen}
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e5e7eb] bg-neutral-100 text-base font-semibold text-[#111111] dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100">
                          {avatarLetter}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-neutral-800 dark:text-neutral-200">
                          {accountLabel}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform dark:text-neutral-400 ${mobileAccountOpen ? 'rotate-180' : ''}`}
                          strokeWidth={1.75}
                          aria-hidden
                        />
                      </button>
                      <AnimatePresence>
                        {mobileAccountOpen ? (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.18 }}
                            className="overflow-hidden"
                          >
                            <Button
                              type="button"
                              variant="ghost"
                              className="mt-1 w-full justify-center"
                              onClick={openLogoutDialog}
                            >
                              Log out
                            </Button>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  </>
                ) : (
                  <>
                    <RouterLink
                      to="/how-it-works"
                      className="rounded-lg px-4 py-3 text-center text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-white/10"
                      onClick={closeMenu}
                    >
                      How it works
                    </RouterLink>
                    <RouterLink
                      to="/donate"
                      className="rounded-lg px-4 py-3 text-center text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-white/10"
                      onClick={closeMenu}
                    >
                      Contribute
                    </RouterLink>
                    <Button
                      type="button"
                      variant="secondary"
                      className="w-full justify-center"
                      onClick={() => {
                        navigate('/login')
                        closeMenu()
                      }}
                    >
                      Login
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      className="w-full justify-center"
                      onClick={() => {
                        navigate('/demo')
                        closeMenu()
                      }}
                    >
                      Demo
                    </Button>
                  </>
                )}
              </nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.header>
      {logoutPortal}
    </>
  )
}
