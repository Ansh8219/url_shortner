import {
  BarChart3,
  LayoutDashboard,
  Link2,
  MailCheck,
  Shield,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'

const loginPanel = {
  eyebrow: 'Welcome back',
  headline: 'Your links, one tap away',
  intro:
    'Jump into your dashboard to create short links, see how they perform, and review recent visits with time and browser.',
  highlights: [
    {
      Icon: LayoutDashboard,
      title: 'Dashboard overview',
      text: 'See your links, total clicks, and open performance for any link in one place.',
    },
    {
      Icon: BarChart3,
      title: 'Clear performance',
      text: 'Totals plus recent visits so you see what happened, not just a single number.',
    },
    {
      Icon: Link2,
      title: 'Easy to manage',
      text: 'Copy short links, try them in the browser, and tidy up when a campaign ends.',
    },
    {
      Icon: Shield,
      title: 'Protected by your account',
      text: 'Only you access link stats for the URLs you own.',
    },
  ],
}

const verifyPanel = {
  eyebrow: 'Almost there',
  headline: "Confirm it's you",
  intro:
    'Enter the one-time code we emailed you. It keeps your workspace private and confirms you control this inbox.',
  highlights: [
    {
      Icon: MailCheck,
      title: 'Inbox delivery',
      text: "Codes arrive quickly; check spam if you don't see it within a minute.",
    },
    {
      Icon: Shield,
      title: 'Short-lived codes',
      text: "Each code is valid for a limited window so unused invites don't linger.",
    },
    {
      Icon: Zap,
      title: 'One step to go',
      text: 'After verification you can sign in and start shortening links.',
    },
  ],
}

const signupPanel = {
  eyebrow: 'New here',
  headline: 'Start with Linklytics',
  intro:
    'Create a free account in seconds. Shorten your first URL, share it anywhere, and watch clicks show up as people visit.',
  highlights: [
    {
      Icon: Sparkles,
      title: 'Minutes to first link',
      text: 'Paste a long https URL, get a short link, and you are ready to share.',
    },
    {
      Icon: BarChart3,
      title: 'Analytics from day one',
      text: 'Every redirect is logged with device context so you learn what resonates.',
    },
    {
      Icon: Zap,
      title: 'Nothing to install',
      text: 'Browser-based dashboard — works on desktop and mobile.',
    },
    {
      Icon: Users,
      title: 'Built for creators and teams',
      text: 'Campaigns, docs, storefronts, or internal tools — one place for trackable URLs.',
    },
  ],
}

const byVariant = { login: loginPanel, signup: signupPanel, verify: verifyPanel }

export function AuthProductPanel({ variant }) {
  const content = byVariant[variant] ?? loginPanel

  return (
    <div className="mb-10 w-full max-w-md lg:mb-0 lg:max-w-sm xl:max-w-md">
      <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
        {content.eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] dark:text-neutral-100 sm:text-3xl">
        {content.headline}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{content.intro}</p>
      <ul className="mt-8 space-y-4">
        {content.highlights.map(({ Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e5e7eb] bg-neutral-50 dark:border-neutral-700 dark:bg-black">
              <Icon className="h-4 w-4 text-[#111111] dark:text-neutral-100" strokeWidth={1.5} aria-hidden />
            </span>
            <div>
              <p className="text-sm font-medium text-[#111111] dark:text-neutral-100">{title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
