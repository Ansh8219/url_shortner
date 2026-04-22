import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Link2, ListTree, BarChart3, KeyRound, AlertTriangle } from 'lucide-react'
import { PAGE_CONTAINER, PAGE_TOP } from '../constants/layout'
import { Navbar } from '../components/Navbar'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import { LegalSectionCard } from '../components/LegalSectionCard'
import { InsightChartPreviews } from '../components/InsightChartPreviews'
import { SiteFooter } from '../components/SiteFooter'

const sections = [
  {
    Icon: BookOpen,
    title: 'What Linklytics does',
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          Linklytics shortens long URLs into compact links you can share anywhere — social posts, emails,
          QR codes, or internal docs.
        </li>
        <li>
          Every click on your short link is recorded (when your backend is configured to do so). You see
          totals over time and a recent activity list with useful context such as time of visit and
          browser family.
        </li>
      </ul>
    ),
  },
  {
    Icon: Link2,
    title: 'Creating and managing links',
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          After you sign in, paste a destination URL on the dashboard. The app validates the address and
          asks your API to create a short code tied to your account.
        </li>
        <li>
          Your list shows each short link, its destination, total clicks, and shortcuts to copy the short
          URL or open analytics for that link.
        </li>
      </ul>
    ),
  },
  {
    Icon: BarChart3,
    title: 'Analytics you get',
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          For each link you can open a dedicated analytics view: total clicks, a simple chart of daily
          clicks for the last seven days (in your local timezone), and a table of recent visits when the API
          returns that data.
        </li>
        <li>
          Exactly which fields appear depends on your backend implementation; the frontend is built to
          handle common response shapes.
        </li>
      </ul>
    ),
  },
  {
    Icon: KeyRound,
    title: 'Accounts and security',
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          You can register with email and password or, when your backend supports it, continue with Google.
          Sessions use a token stored in your browser for API requests.
        </li>
        <li>
          Do not share account credentials. If you use Google sign-in, follow the OAuth prompts from your
          identity provider.
        </li>
      </ul>
    ),
  },
  {
    Icon: AlertTriangle,
    title: 'What you are responsible for',
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          You are responsible for the destinations you shorten and for complying with laws that apply to you
          (including privacy rules for people who click your links).
        </li>
        <li>
          Do not use Linklytics for malware, phishing, spam, or illegal content. See our{' '}
          <Link
            to="/terms"
            className="font-medium text-[#111111] underline-offset-2 hover:underline dark:text-neutral-100"
          >
            Terms
          </Link>{' '}
          for acceptable use.
        </li>
      </ul>
    ),
  },
]

export default function HowItWorks() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-neutral-50 via-white to-neutral-100/70 dark:from-black dark:via-neutral-950 dark:to-black">
      <Navbar />
      <div className={`min-w-0 flex-1 pb-16 ${PAGE_CONTAINER} ${PAGE_TOP}`}>
        <div className="w-full">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <Card className="mb-8 overflow-hidden border border-neutral-200/80 p-0 shadow-md dark:border-neutral-800 sm:mb-10 md:mb-12">
              <div className="flex flex-col gap-5 bg-linear-to-br from-neutral-100/80 via-white to-white px-4 py-6 dark:from-neutral-900/90 dark:via-neutral-950 dark:to-neutral-950 sm:flex-row sm:items-start sm:gap-6 sm:px-8 sm:py-9 md:px-10 md:py-10">
                <div className="mx-auto flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#e5e7eb] bg-white shadow-sm dark:border-neutral-700 dark:bg-black sm:mx-0">
                  <ListTree className="h-7 w-7 text-[#111111] dark:text-neutral-100" strokeWidth={1.5} aria-hidden />
                </div>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <h1 className="text-balance text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100 md:text-4xl">
                    How Linklytics works
                  </h1>
                  <p className="mt-4 max-w-3xl text-pretty text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-base">
                    Short links, click tracking, and your dashboard — explained in plain language so you
                    know exactly what you get.
                  </p>
                </div>
              </div>
            </Card>

            <div className="mb-10 sm:mb-12">
              <InsightChartPreviews
                eyebrow="Inside the dashboard"
                heading="How we show your click data"
                subheading="After you create a short link, analytics use bar, line, and area styles so you can scan trends quickly — same ideas as on the live analytics page."
              />
            </div>

            <div className="flex flex-col gap-6 sm:gap-8">
              {sections.map((s) => (
                <LegalSectionCard key={s.title} Icon={s.Icon} title={s.title}>
                  {s.content}
                </LegalSectionCard>
              ))}
            </div>

            <Card className="mt-10 overflow-hidden p-0 shadow-sm sm:mt-12">
              <div className="flex flex-col gap-6 bg-linear-to-b from-white to-neutral-50/60 px-4 py-7 dark:from-neutral-950 dark:to-neutral-900/50 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-9 md:px-10 md:py-10">
                <div className="min-w-0 text-center sm:text-left">
                  <p className="text-lg font-semibold text-[#111111] dark:text-neutral-100">Ready to try it?</p>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    Create an account or walk through the visual demo first.
                  </p>
                </div>
                <div className="flex w-full min-w-0 flex-col gap-3 sm:w-auto sm:max-w-md sm:flex-row sm:flex-wrap sm:justify-end">
                  <Link to="/register" className="w-full sm:w-auto">
                    <Button className="min-h-11 w-full sm:min-h-0 sm:w-auto">Create account</Button>
                  </Link>
                  <Link to="/demo" className="w-full sm:w-auto">
                    <Button variant="secondary" className="min-h-11 w-full sm:min-h-0 sm:w-auto">
                      View demo
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
      <SiteFooter />
    </div>
  )
}
