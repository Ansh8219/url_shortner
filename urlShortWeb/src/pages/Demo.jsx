import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Link2,
  BarChart3,
  ClipboardPaste,
  ArrowRight,
  TrendingUp,
  MousePointerClick,
} from 'lucide-react'
import { PAGE_CONTAINER, PAGE_TOP } from '../constants/layout'
import { Navbar } from '../components/Navbar'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import { SiteFooter } from '../components/SiteFooter'

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
}

const steps = [
  {
    step: 1,
    Icon: ClipboardPaste,
    title: 'Paste a long URL',
    desc: 'On the dashboard, drop in any https link you want to share — campaigns, docs, or storefronts.',
  },
  {
    step: 2,
    Icon: Link2,
    title: 'Get a short link',
    desc: 'Linklytics creates a compact URL tied to your account. Copy it in one click and share it anywhere.',
  },
  {
    step: 3,
    Icon: BarChart3,
    title: 'See clicks roll in',
    desc: 'Open performance for each link: totals, a 7-day chart, and recent visits with time, IP, and browser when your API provides them.',
  },
]

export default function Demo() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-neutral-50 via-white to-neutral-100/70 dark:from-black dark:via-neutral-950 dark:to-black">
      <Navbar />

      <main className="flex-1">
        <section className={`${PAGE_CONTAINER} py-14 text-center sm:py-20 ${PAGE_TOP}`}>
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.35 }}
            className="mx-auto max-w-2xl"
          >
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
              Product walkthrough
            </p>
            <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100 sm:text-4xl md:text-5xl">
              See how Linklytics works
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-base">
              This page is a static preview. Sign in for your real dashboard, live short links, and up-to-date
              performance from your backend.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/register">
                <Button className="px-6">Create account</Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" className="px-6">
                  Sign in
                </Button>
              </Link>
              <Link to="/how-it-works">
                <Button variant="ghost" className="px-6">
                  How it works
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        <section className={`${PAGE_CONTAINER} pb-8`}>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map(({ step, Icon, title, desc }, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: i * 0.06 }}
              >
                <Card className="flex h-full flex-col border border-neutral-200/80 p-6 text-left shadow-sm dark:border-neutral-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e5e7eb] bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900">
                    <Icon className="h-5 w-5 text-[#111111] dark:text-neutral-100" strokeWidth={1.5} aria-hidden />
                  </div>
                  <p className="mt-4 text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    Step {step}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-[#111111] dark:text-neutral-100">{title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="grid gap-8 lg:grid-cols-2 lg:items-start"
          >
            <Card className="overflow-hidden p-0">
              <div className="border-b border-[#e5e7eb] bg-neutral-50/80 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/50 sm:px-5">
                <p className="text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                  Dashboard preview
                </p>
                <p className="mt-1 text-sm font-semibold text-[#111111] dark:text-neutral-100">Your links</p>
              </div>
              <div className="space-y-4 p-4 sm:p-5">
                <div className="rounded-lg border border-dashed border-[#e5e7eb] bg-white px-3 py-3 dark:border-neutral-700 dark:bg-black">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-400">Long URL</p>
                  <p className="mt-1 truncate font-mono text-xs text-neutral-600 dark:text-neutral-300">
                    https://example.com/blog/launch-post
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-[#e5e7eb] bg-neutral-50 px-3 py-2.5 dark:border-neutral-700 dark:bg-neutral-900/40">
                  <Link2 className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-xs text-[#111111] dark:text-neutral-100">lnk.example/a8f3k</p>
                    <p className="text-[10px] text-neutral-500">12 clicks</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
                </div>
                <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
                  <MousePointerClick className="mx-auto mb-1 h-4 w-4 opacity-70" aria-hidden />
                  Copy your short link or open performance for each row
                </p>
              </div>
            </Card>

            <Card className="overflow-hidden p-0">
              <div className="border-b border-[#e5e7eb] bg-neutral-50/80 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/50 sm:px-5">
                <p className="text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                  Analytics preview
                </p>
                <p className="mt-1 text-sm font-semibold text-[#111111] dark:text-neutral-100">Per-link performance</p>
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-end justify-between gap-2 rounded-lg border border-[#e5e7eb] bg-white px-4 py-5 dark:border-neutral-700 dark:bg-black">
                  {[40, 65, 35, 80, 55, 90, 45].map((h, idx) => (
                    <div
                      key={idx}
                      className="flex flex-1 flex-col items-center gap-2"
                      title={`Day ${idx + 1}`}
                    >
                      <div
                        className="w-full max-w-[28px] rounded-t bg-[#111111] dark:bg-neutral-200"
                        style={{ height: `${h}px` }}
                      />
                      <span className="text-[9px] text-neutral-400">{idx + 1}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                  <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
                  <span>Total clicks and recent visit table when your API returns click data.</span>
                </div>
              </div>
            </Card>
          </motion.div>
        </section>

        <section className={`${PAGE_CONTAINER} pb-16 pt-4`}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35 }}
            className="mx-auto max-w-3xl text-center"
          >
            <Card className="border border-neutral-200/80 p-8 shadow-md dark:border-neutral-800 dark:bg-neutral-950/30 sm:p-10">
              <h2 className="text-xl font-semibold text-[#111111] dark:text-neutral-100">Ready to try the real thing?</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600 dark:text-neutral-400">
                Create a free account, connect your backend, and your short links will show up here with live
                numbers.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link to="/register">
                  <Button>Get started</Button>
                </Link>
                <Link to="/">
                  <Button variant="secondary">Back to home</Button>
                </Link>
              </div>
            </Card>
          </motion.div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
