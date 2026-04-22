import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield,
  Database,
  Target,
  Share2,
  Clock,
  UserCheck,
  Lock,
  SlidersHorizontal,
  Baby,
  Globe2,
  RefreshCw,
  Mail,
} from 'lucide-react'
import { PAGE_CONTAINER, PAGE_TOP } from '../constants/layout'
import { Navbar } from '../components/Navbar'
import { Card } from '../components/Card'
import { LegalSectionCard } from '../components/LegalSectionCard'
import { SiteFooter } from '../components/SiteFooter'

const sections = [
  {
    Icon: Database,
    title: '1. Information we collect',
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong className="font-medium text-[#111111] dark:text-neutral-100">Account data:</strong> email address, password
          (stored hashed by the backend), and optional profile fields such as name if you provide them.
        </li>
        <li>
          <strong className="font-medium text-[#111111] dark:text-neutral-100">Links you create:</strong> destination URLs and
          metadata needed to serve redirects and show them in your dashboard.
        </li>
        <li>
          <strong className="font-medium text-[#111111] dark:text-neutral-100">Click analytics:</strong> when someone visits your
          short link, our servers may log technical data such as timestamps, IP address or coarse
          location, user agent (browser/OS), and referrer — depending on how the backend is configured.
        </li>
        <li>
          <strong className="font-medium text-[#111111] dark:text-neutral-100">Authentication:</strong> if you use Google or
          another OAuth provider, we receive identifiers and basic profile information according to that
          provider&apos;s consent screen.
        </li>
      </ul>
    ),
  },
  {
    Icon: Target,
    title: '2. How we use information',
    content: (
      <p>
        We use this data to operate the service: authenticate you, create and resolve short links, show
        analytics, prevent abuse, improve reliability, and comply with law. We do not sell your personal
        information. We do not use your destination URLs to train third-party AI models.
      </p>
    ),
  },
  {
    Icon: Share2,
    title: '3. Sharing',
    content: (
      <p>
        We may use infrastructure providers (hosting, email, error monitoring) that process data on our
        behalf under appropriate agreements. We may disclose information if required by law or to
        protect rights, safety, and integrity of the service. Aggregated or de-identified statistics may be
        shared where they do not identify you.
      </p>
    ),
  },
  {
    Icon: Clock,
    title: '4. Retention',
    content: (
      <p>
        We keep account and link data while your account is active and for a reasonable period afterward
        for backups, disputes, and legal obligations. Click logs may be retained for analytics and
        security; exact periods depend on server configuration.
      </p>
    ),
  },
  {
    Icon: UserCheck,
    title: '5. Your responsibilities',
    content: (
      <p>
        If people click links you distribute, you may be a controller of their data under privacy laws.
        You should have a lawful basis for processing, provide any required notices, and honor access or
        deletion requests that relate to your use of the product.
      </p>
    ),
  },
  {
    Icon: Lock,
    title: '6. Security',
    content: (
      <p>
        We use industry-standard practices such as HTTPS in transit and access controls on infrastructure.
        No method of transmission or storage is 100% secure; use a strong, unique password and protect
        your devices.
      </p>
    ),
  },
  {
    Icon: SlidersHorizontal,
    title: '7. Your choices',
    content: (
      <p>
        You may access, correct, or delete certain data through the product where supported, or contact us
        to exercise rights available in your jurisdiction (subject to verification and exceptions under
        law).
      </p>
    ),
  },
  {
    Icon: Baby,
    title: '8. Children',
    content: (
      <p>
        The service is not directed at children under 13 (or the minimum age in your country). We do not
        knowingly collect personal information from children.
      </p>
    ),
  },
  {
    Icon: Globe2,
    title: '9. International transfers',
    content: (
      <p>
        If you access the service from outside the country where servers are located, your data may be
        processed in other countries with different data protection rules.
      </p>
    ),
  },
  {
    Icon: RefreshCw,
    title: '10. Changes',
    content: (
      <p>
        We may update this policy from time to time. We will post the new version on this page and, where
        appropriate, notify you by email or in-product notice.
      </p>
    ),
  },
  {
    Icon: Mail,
    title: '11. Contact',
    content: (
      <p>
        For privacy questions or requests, contact the operator of your Linklytics deployment using the
        support channel they publish. If no channel is listed, use the project maintainer&apos;s published
        contact (e.g. repository or website).
      </p>
    ),
  },
]

export default function Privacy() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-neutral-50 via-white to-neutral-100/70 dark:from-black dark:via-neutral-950 dark:to-black">
      <Navbar />
      <div className={`min-w-0 flex-1 pb-16 ${PAGE_CONTAINER} ${PAGE_TOP}`}>
        <div className="w-full">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <Card className="mb-8 overflow-hidden border border-neutral-200/80 p-0 shadow-md dark:border-neutral-800 sm:mb-10 md:mb-12">
              <div className="flex flex-col gap-5 bg-linear-to-br from-neutral-100/80 via-white to-white px-4 py-6 dark:from-neutral-900/90 dark:via-neutral-950 dark:to-neutral-950 sm:flex-row sm:items-start sm:gap-6 sm:px-8 sm:py-9 md:px-10 md:py-10">
                <div className="mx-auto flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#e5e7eb] bg-white shadow-sm dark:border-neutral-700 dark:bg-black sm:mx-0">
                  <Shield className="h-7 w-7 text-[#111111] dark:text-neutral-100" strokeWidth={1.5} aria-hidden />
                </div>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <h1 className="text-balance text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100">
                    Privacy policy
                  </h1>
                  <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                    Last updated: {new Date().getFullYear()}
                  </p>
                  <p className="mt-4 max-w-3xl text-pretty text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-base">
                    This policy describes how Linklytics (&quot;we&quot;, &quot;us&quot;) handles information
                    when you use our website and related services. If you run your own deployment, whoever
                    operates that instance is responsible for their own policy — this text assumes you use
                    our hosted product.
                  </p>
                </div>
              </div>
            </Card>

            <div className="flex flex-col gap-6 sm:gap-8">
              {sections.map((s) => (
                <LegalSectionCard key={s.title} Icon={s.Icon} title={s.title}>
                  {s.content}
                </LegalSectionCard>
              ))}
            </div>

            <p className="mt-10 text-center text-xs text-neutral-500 dark:text-neutral-400">
              For legal terms, see our{' '}
              <Link
                to="/terms"
                className="font-medium text-[#111111] underline-offset-2 hover:underline dark:text-neutral-100"
              >
                Terms of service
              </Link>
              .
            </p>
          </motion.div>
        </div>
      </div>
      <SiteFooter />
    </div>
  )
}
