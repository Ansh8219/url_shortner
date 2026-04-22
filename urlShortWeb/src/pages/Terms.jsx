import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Scale,
  Briefcase,
  UserRound,
  ShieldAlert,
  Link2,
  Copyright,
  Plug,
  AlertTriangle,
  Landmark,
  Handshake,
  UserX,
  Gavel,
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
    Icon: Briefcase,
    title: '1. The Service',
    content: (
      <p>
        Linklytics provides tools to shorten URLs, manage links in an account, and view analytics derived
        from link traffic. Features depend on the version you use and how the backend API is configured. We
        may change, suspend, or discontinue parts of the Service with reasonable notice where practicable.
      </p>
    ),
  },
  {
    Icon: UserRound,
    title: '2. Accounts',
    content: (
      <p>
        You must provide accurate registration information and keep your credentials secret. You are
        responsible for all activity under your account. Notify us or your operator promptly if you suspect
        unauthorized access.
      </p>
    ),
  },
  {
    Icon: ShieldAlert,
    title: '3. Acceptable use',
    content: (
      <>
        <p>You agree not to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Use the Service for illegal purposes or to violate others&apos; rights.</li>
          <li>Distribute malware, phishing, spam, or deceptive content through shortened links.</li>
          <li>Attempt to probe, scan, or breach systems, or interfere with other users.</li>
          <li>
            Reverse engineer or circumvent security or usage limits except where law forbids such a
            restriction.
          </li>
          <li>Use the Service to harass, abuse, or harm individuals or groups.</li>
        </ul>
      </>
    ),
  },
  {
    Icon: Link2,
    title: '4. Your content and links',
    content: (
      <p>
        You retain rights to URLs and materials you submit. You grant us a limited license to host,
        process, and display them solely to provide the Service. You represent that you have the rights
        needed for destinations you shorten and that those destinations comply with applicable law.
      </p>
    ),
  },
  {
    Icon: Copyright,
    title: '5. Intellectual property',
    content: (
      <p>
        The Linklytics name, branding, and software (excluding your content) are owned by their respective
        licensors. These terms do not grant you any license to our trademarks or to copy the Service beyond
        normal personal use of the product.
      </p>
    ),
  },
  {
    Icon: Plug,
    title: '6. Third-party services',
    content: (
      <p>
        The Service may integrate with third parties (e.g. Google sign-in). Your use of those services is
        governed by their terms and privacy policies.
      </p>
    ),
  },
  {
    Icon: AlertTriangle,
    title: '7. Disclaimers',
    content: (
      <p className="font-medium text-neutral-700">
        THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY
        KIND, WHETHER EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND
        NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED OR ERROR-FREE.
      </p>
    ),
  },
  {
    Icon: Landmark,
    title: '8. Limitation of liability',
    content: (
      <p className="font-medium text-neutral-700">
        TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE AND OUR SUPPLIERS WILL NOT BE LIABLE FOR ANY INDIRECT,
        INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR LOSS OF PROFITS, DATA, OR GOODWILL. OUR
        AGGREGATE LIABILITY FOR CLAIMS RELATING TO THE SERVICE SHALL NOT EXCEED THE GREATER OF (A) AMOUNTS
        YOU PAID US FOR THE SERVICE IN THE TWELVE MONTHS BEFORE THE CLAIM OR (B) FIFTY U.S. DOLLARS, IF YOU
        HAVE NOT PAID ANYTHING.
      </p>
    ),
  },
  {
    Icon: Handshake,
    title: '9. Indemnity',
    content: (
      <p>
        You will defend and indemnify us against claims, damages, and expenses (including reasonable
        attorneys&apos; fees) arising from your use of the Service, your links or destinations, or your
        violation of these terms.
      </p>
    ),
  },
  {
    Icon: UserX,
    title: '10. Suspension and termination',
    content: (
      <p>
        We may suspend or terminate access for breach of these terms, risk to the Service, or legal
        requirements. You may stop using the Service at any time. Provisions that by nature should survive
        will survive termination.
      </p>
    ),
  },
  {
    Icon: Gavel,
    title: '11. Governing law',
    content: (
      <p>
        Unless your operator specifies otherwise, these terms are governed by the laws applicable to the
        operator&apos;s jurisdiction, without regard to conflict-of-law rules. Courts in that jurisdiction
        have exclusive venue, unless mandatory consumer protections in your country say otherwise.
      </p>
    ),
  },
  {
    Icon: RefreshCw,
    title: '12. Changes to these terms',
    content: (
      <p>
        We may update these terms. If changes are material, we will provide notice as appropriate. Continued
        use after the effective date constitutes acceptance.
      </p>
    ),
  },
  {
    Icon: Mail,
    title: '13. Contact',
    content: (
      <p>
        Questions about these terms should go to your Service operator&apos;s published contact. See also
        our{' '}
        <Link
          to="/privacy"
          className="font-medium text-[#111111] underline-offset-2 hover:underline dark:text-neutral-100"
        >
          Privacy policy
        </Link>
        .
      </p>
    ),
  },
]

export default function Terms() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-neutral-50 via-white to-neutral-100/70 dark:from-black dark:via-neutral-950 dark:to-black">
      <Navbar />
      <div className={`min-w-0 flex-1 pb-16 ${PAGE_CONTAINER} ${PAGE_TOP}`}>
        <div className="w-full">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <Card className="mb-8 overflow-hidden border border-neutral-200/80 p-0 shadow-md dark:border-neutral-800 sm:mb-10 md:mb-12">
              <div className="flex flex-col gap-5 bg-linear-to-br from-neutral-100/80 via-white to-white px-4 py-6 dark:from-neutral-900/90 dark:via-neutral-950 dark:to-neutral-950 sm:flex-row sm:items-start sm:gap-6 sm:px-8 sm:py-9 md:px-10 md:py-10">
                <div className="mx-auto flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#e5e7eb] bg-white shadow-sm dark:border-neutral-700 dark:bg-black sm:mx-0">
                  <Scale className="h-7 w-7 text-[#111111] dark:text-neutral-100" strokeWidth={1.5} aria-hidden />
                </div>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <h1 className="text-balance text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100">
                    Terms of service
                  </h1>
                  <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                    Last updated: {new Date().getFullYear()}
                  </p>
                  <p className="mt-4 max-w-3xl text-pretty text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-base">
                    By accessing or using Linklytics (&quot;Service&quot;), you agree to these terms. If you
                    do not agree, do not use the Service. If you use a deployment operated by someone else,
                    that operator may publish additional terms.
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
          </motion.div>
        </div>
      </div>
      <SiteFooter />
    </div>
  )
}
