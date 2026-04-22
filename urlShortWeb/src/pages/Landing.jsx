import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Shield, BarChart3, Brain, ExternalLink } from 'lucide-react'
import { PAGE_CONTAINER } from '../constants/layout'
import { Navbar } from '../components/Navbar'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { BrandMarquee } from '../components/BrandMarquee'
import { InsightChartPreviews } from '../components/InsightChartPreviews'
import { SiteFooter } from '../components/SiteFooter'
import { useAuth } from '../hooks/useAuth'
import { githubRepoUrl } from '../config/github'
import { GithubIcon } from '../components/icons/GithubIcon'
import { fetchSubscriptionTiers, getErrorMessage } from '../services/api'

const fade = {
  hidden: { opacity: 0 },
  show: (i) => ({
    opacity: 1,
    transition: { delay: i * 0.05, duration: 0.3 },
  }),
}

const trustReasons = [
  {
    Icon: Zap,
    title: 'Fast & Reliable',
    desc: 'Your links redirect instantly with optimized backend performance.',
  },
  {
    Icon: Shield,
    title: 'Secure by Design',
    desc: 'Your data is protected with modern backend architecture.',
  },
  {
    Icon: BarChart3,
    title: 'Real Insights',
    desc: 'Track clicks, devices, and behavior in real-time.',
  },
  {
    Icon: Brain,
    title: 'Built for Developers',
    desc: 'The same short-link pattern teams use at work — now in a tool developers actually enjoy.',
  },
]

const defaultPlanFeatures = [
  'Short links with click tracking',
  'Simple performance charts',
  'Fast, secure redirects',
  'A dashboard that stays out of your way',
]

function humanizeKey(key) {
  if (typeof key !== 'string') return String(key)
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

/**
 * Supports API shapes like:
 * - features: string[]  (top-level array)
 * - features.features + features.limitations + features.cta
 * - features.bullets
 * @param {Record<string, unknown> | null | undefined} features
 */
function parseTierFeatures(features) {
  const out = {
    /** @type {string[]} */
    positives: [],
    /** @type {string[]} */
    limitations: [],
    /** @type {string[]} */
    extras: [],
    /** @type {string | null} */
    cta: null,
  }
  if (!features || typeof features !== 'object') return out

  if (Array.isArray(features)) {
    out.positives = features.map((x) => String(x)).filter(Boolean)
    return out
  }

  if (Array.isArray(features.features)) {
    out.positives.push(...features.features.map((x) => String(x)).filter(Boolean))
  }
  if (Array.isArray(features.bullets)) {
    out.positives.push(...features.bullets.map((x) => String(x)).filter(Boolean))
  }

  if (Array.isArray(features.limitations)) {
    out.limitations.push(...features.limitations.map((x) => String(x)).filter(Boolean))
  }

  const reserved = new Set(['features', 'bullets', 'limitations', 'cta'])
  const skipScalarExtras = out.positives.length > 0 ? new Set(['max_links']) : new Set()
  for (const [k, v] of Object.entries(features)) {
    if (reserved.has(k) || skipScalarExtras.has(k)) continue
    if (v === true) out.extras.push(humanizeKey(k))
    else if (v === false || v == null) continue
    else if (Array.isArray(v) || typeof v === 'object') continue
    else out.extras.push(`${humanizeKey(k)}: ${String(v)}`)
  }

  if (typeof features.cta === 'string' && features.cta.trim()) {
    out.cta = features.cta.trim()
  }

  return out
}

function formatTierPrice(price) {
  if (price == null || price === '') return 'Free'
  const n = typeof price === 'string' ? Number(price) : Number(price)
  if (Number.isNaN(n) || n === 0) return 'Free'
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n)
  } catch {
    return `$${n}`
  }
}

/** Ecosystems where short links are standard — names are illustrative, not endorsements. */
const ecosystemBrands = [
  { name: 'Google', detail: 'Workspace · Ads · UTM' },
  { name: 'Meta', detail: 'Social & creator campaigns' },
  { name: 'Stripe', detail: 'Checkout & billing links' },
  { name: 'Shopify', detail: 'Stores & drops' },
  { name: 'Notion', detail: 'Docs & wikis' },
  { name: 'Slack', detail: 'Internal shares' },
]

export default function Landing() {
  const { token } = useAuth()
  const [tiers, setTiers] = useState([])
  const [tiersLoading, setTiersLoading] = useState(true)
  const [tiersError, setTiersError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setTiersLoading(true)
    setTiersError(null)
    fetchSubscriptionTiers()
      .then((rows) => {
        if (!cancelled) setTiers(Array.isArray(rows) ? rows : [])
      })
      .catch((e) => {
        if (!cancelled) setTiersError(getErrorMessage(e))
      })
      .finally(() => {
        if (!cancelled) setTiersLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const sortedTiers = useMemo(() => {
    const copy = [...tiers]
    copy.sort((a, b) => {
      const order = (t) => (t === 'FREE' ? 0 : t === 'PRO' ? 1 : 2)
      const d = order(a.plan_type) - order(b.plan_type)
      if (d !== 0) return d
      return String(a.name || '').localeCompare(String(b.name || ''))
    })
    return copy
  }, [tiers])

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-neutral-50 via-white to-neutral-100/80 dark:from-black dark:via-neutral-950 dark:to-black [&_.card]:border-0">
      <Navbar />

      <main className="flex-1">
        <section className={`${PAGE_CONTAINER} pb-24 pt-16 sm:pt-24`}>
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.06 } } }}
            className="mx-auto max-w-3xl text-center"
          >
            <motion.p
              custom={0}
              variants={fade}
              className="mb-4 font-mono text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400"
            >
              Short links · Honest analytics
            </motion.p>
            <motion.h1
              custom={1}
              variants={fade}
              className="text-balance text-4xl font-bold tracking-tight text-[#111111] dark:text-neutral-100 sm:text-5xl md:text-6xl md:tracking-tighter"
            >
              See who clicks your short links — in one clear view
            </motion.h1>
            <motion.p
              custom={2}
              variants={fade}
              className="mx-auto mt-4 max-w-2xl text-pretty text-lg font-semibold leading-snug tracking-tight text-[#111111] dark:text-neutral-100 sm:text-xl"
            >
              Turn every link into a data signal — without complex dashboards.
            </motion.p>
            <motion.p
              custom={3}
              variants={fade}
              className="mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-lg"
            >
              Create trackable short URLs, watch clicks roll in, and spot what&apos;s working — without
              another heavy analytics suite.
            </motion.p>
            <motion.div
              custom={4}
              variants={fade}
              className="mt-10 flex w-full max-w-lg flex-col items-stretch gap-4 sm:mx-auto sm:max-w-none sm:items-center"
            >
              <div className="flex flex-wrap items-center justify-center gap-3">
                <RouterLink to={token ? '/dashboard' : '/register'}>
                  <Button className="px-6 py-3">Get Started</Button>
                </RouterLink>
                {!token ? (
                  <RouterLink to="/demo" className="md:hidden">
                    <Button variant="secondary" className="px-6 py-3">
                      Demo
                    </Button>
                  </RouterLink>
                ) : null}
              </div>
            </motion.div>
            <motion.div
              custom={5}
              variants={fade}
              className="mx-auto mt-10 max-w-lg rounded-xl border border-neutral-200/90 bg-neutral-50/90 px-5 py-4 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-900/60 sm:max-w-xl"
            >
              <p className="text-sm font-semibold text-[#111111] dark:text-neutral-100">
                Used by developers &amp; indie makers
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                Trusted for side projects, portfolios, and campaign links — simple enough to ship today,
                solid enough to grow with you.
              </p>
            </motion.div>
          </motion.div>
        </section>

        <section className="border-y border-neutral-200/90 bg-neutral-100/50 py-16 dark:border-neutral-800 dark:bg-neutral-950/80">
          <div className={`${PAGE_CONTAINER}`}>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35 }}
              className="text-center"
            >
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
                Same motion as the tools you already use
              </p>
              <h2 className="mt-3 text-xl font-bold tracking-tight text-[#111111] dark:text-neutral-100 sm:text-2xl">
                Short links power the big platforms
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-600 dark:text-neutral-400">
                Campaigns, docs, checkout, and team chat all rely on trackable URLs — Linklytics gives
                you that pattern for your own links.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.06 }}
              className="mt-10"
            >
              <BrandMarquee brands={ecosystemBrands} />
            </motion.div>
          </div>
        </section>

        <section className="border-b border-neutral-200/90 bg-white py-16 dark:border-neutral-800 dark:bg-neutral-950/40 sm:py-20">
          <div className={`${PAGE_CONTAINER}`}>
            <InsightChartPreviews />
          </div>
        </section>

        <section className={`${PAGE_CONTAINER} py-20`}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.3 }}
            className="mb-12 text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100">
              Why teams choose Linklytics
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              One calm place for short links and clicks — built to feel dependable, not busy.
            </p>
          </motion.div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trustReasons.map(({ Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                <Card className="flex h-full flex-col border border-neutral-200/80 p-5 shadow-sm dark:border-neutral-800 sm:p-6">
                  <div className="flex min-h-0 flex-1 flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:gap-4 sm:text-left lg:flex-col lg:items-center lg:gap-4 lg:text-center">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-neutral-100 dark:bg-white/5 sm:mx-0 lg:mx-auto">
                      <Icon className="h-5 w-5 text-[#111111] dark:text-neutral-100" strokeWidth={1.5} aria-hidden />
                    </div>
                    <div className="min-w-0 w-full flex-1">
                      <h3 className="text-base font-medium text-[#111111] dark:text-neutral-100">{title}</h3>
                      <p className="mt-2 text-pretty text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {desc}
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        <section className={`${PAGE_CONTAINER} py-20`}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.3 }}
            className="mb-10 text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100">
              Simple pricing
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Live tiers from our catalog — create or edit them via the admin subscription API.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3 }}
            className="mx-auto w-full max-w-5xl"
          >
            {tiersLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((k) => (
                  <Card
                    key={k}
                    className="animate-pulse border border-neutral-200/80 p-6 dark:border-neutral-800"
                  >
                    <div className="mx-auto h-6 w-24 rounded bg-neutral-200 dark:bg-neutral-800" />
                    <div className="mx-auto mt-3 h-4 w-32 rounded bg-neutral-100 dark:bg-neutral-900" />
                    <div className="mt-6 space-y-2">
                      <div className="h-3 rounded bg-neutral-100 dark:bg-neutral-900" />
                      <div className="h-3 rounded bg-neutral-100 dark:bg-neutral-900" />
                      <div className="h-3 w-[85%] rounded bg-neutral-100 dark:bg-neutral-900" />
                    </div>
                  </Card>
                ))}
              </div>
            ) : sortedTiers.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {sortedTiers.map((tier) => {
                  const parsed = parseTierFeatures(tier.features)
                  const positiveLines =
                    parsed.positives.length > 0 || parsed.extras.length > 0
                      ? [...parsed.positives, ...parsed.extras]
                      : defaultPlanFeatures
                  const isPro = String(tier.plan_type).toUpperCase() === 'PRO'
                  return (
                    <Card
                      key={tier.id}
                      className={`flex flex-col border p-6 text-center shadow-md dark:bg-neutral-950/30 ${
                        isPro
                          ? 'border-emerald-500/50 ring-1 ring-emerald-500/25 dark:border-emerald-500/40'
                          : 'border-neutral-200/80 dark:border-neutral-800'
                      }`}
                    >
                      <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                        {String(tier.plan_type || '')}
                      </p>
                      <h3 className="mt-1 text-xl font-bold text-[#111111] dark:text-neutral-100">
                        {tier.name || 'Plan'}
                      </h3>
                      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                        {formatTierPrice(tier.price)}
                        {isPro ? ' — billed as configured' : ' — stay as long as you like'}
                      </p>
                      <ul className="mx-auto mt-6 w-full max-w-sm flex-1 space-y-2.5 text-left text-sm text-neutral-700 dark:text-neutral-300">
                        {positiveLines.map((line, idx) => (
                          <li key={`${tier.id}-p-${idx}`} className="flex gap-2.5">
                            <span
                              className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-500"
                              aria-hidden
                            >
                              ✔
                            </span>
                            <span className="leading-snug">{line}</span>
                          </li>
                        ))}
                      </ul>
                      {parsed.limitations.length > 0 ? (
                        <div className="mx-auto mt-6 w-full max-w-sm border-t border-neutral-200/90 pt-5 text-left dark:border-neutral-800">
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                            Limitations
                          </p>
                          <ul className="space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
                            {parsed.limitations.map((line, idx) => (
                              <li key={`${tier.id}-l-${idx}`} className="flex gap-2.5">
                                <span className="mt-0.5 shrink-0 text-neutral-400 dark:text-neutral-500" aria-hidden>
                                  —
                                </span>
                                <span className="leading-snug">{line}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {parsed.cta ? (
                        <p className="mx-auto mt-5 max-w-sm text-pretty text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                          {parsed.cta}
                        </p>
                      ) : null}
                      <RouterLink to={token ? '/dashboard' : '/register'} className="mt-8 block">
                        <Button className="w-full">Get Started</Button>
                      </RouterLink>
                    </Card>
                  )
                })}
              </div>
            ) : (
              <div className="mx-auto max-w-md">
                {tiersError ? (
                  <p className="mb-4 text-center text-xs text-amber-700 dark:text-amber-400/90">
                    Could not load plans ({tiersError}). Showing defaults.
                  </p>
                ) : null}
                <Card className="border border-neutral-200/80 p-6 text-center shadow-md dark:border-neutral-800 dark:bg-neutral-950/30">
                  <h3 className="text-xl font-bold text-[#111111] dark:text-neutral-100">Free</h3>
                  <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                    $0 — stay as long as you like
                  </p>
                  <ul className="mx-auto mt-6 max-w-xs space-y-2 text-left text-sm text-neutral-700 dark:text-neutral-300">
                    {defaultPlanFeatures.map((line) => (
                      <li key={line} className="flex gap-2">
                        <span className="text-emerald-600" aria-hidden>
                          ✔
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                  <RouterLink to={token ? '/dashboard' : '/register'} className="mt-8 block">
                    <Button className="w-full">Get Started</Button>
                  </RouterLink>
                </Card>
              </div>
            )}
          </motion.div>
        </section>

        <section className={`${PAGE_CONTAINER} py-16`}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.35 }}
          >
            <Card className="border border-neutral-200/80 p-6 shadow-md dark:border-neutral-800 dark:bg-neutral-950/30 sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100 dark:bg-white/5">
                    <GithubIcon className="h-6 w-6 text-[#111111] dark:text-neutral-100" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold tracking-tight text-[#111111] dark:text-neutral-100 sm:text-xl">
                      Open source &amp; community
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                      The web app is on GitHub — star the repo, open issues, send pull requests, or chip in if
                      you want to support development.
                    </p>
                    <a
                      href={githubRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#111111] underline-offset-2 hover:underline dark:text-neutral-100"
                    >
                      View repository on GitHub
                      <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden />
                    </a>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-3 sm:items-end">
                  <RouterLink to="/donate" className="inline-flex sm:w-auto">
                    <Button variant="secondary" className="w-full justify-center sm:w-auto">
                      Contribute &amp; donate
                    </Button>
                  </RouterLink>
                </div>
              </div>
            </Card>
          </motion.div>
        </section>

        <section className="border-t border-neutral-200/90 bg-neutral-100/40 py-16 dark:border-neutral-800 dark:bg-neutral-950/50">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35 }}
            className={`${PAGE_CONTAINER} text-center`}
          >
            <div className="mx-auto max-w-3xl">
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
              Trusted by developers and growing teams
            </p>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              We&apos;re not here to fake enterprise scale. Linklytics is built to be clear, dependable,
              and pleasant to use — whether you&apos;re shipping solo or with a small crew.
            </p>
            </div>
          </motion.div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
