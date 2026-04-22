import { Camera, Mail, MessageCircle } from 'lucide-react'

const CHANNELS = [
  { label: 'WhatsApp', hint: 'Chats & groups', Icon: MessageCircle },
  { label: 'Instagram bio', hint: 'Link in bio', Icon: Camera },
  { label: 'Email', hint: 'Newsletters & outreach', Icon: Mail },
]

function ChannelIconWrap({ children, className = '' }) {
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-200/80 bg-white/90 text-emerald-800 shadow-sm dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200 ${className}`}
    >
      {children}
    </span>
  )
}

/**
 * Concrete “where to share” hints — turns vague CTAs into a small growth loop.
 */
export function ShareWhereIdeas({ className = '', variant = 'full' }) {
  if (variant === 'inline') {
    return (
      <p
        className={`flex flex-wrap items-center gap-x-2 gap-y-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 ${className}`}
      >
        <span className="font-medium text-[#111111] dark:text-neutral-200">Try sharing on:</span>
        {CHANNELS.map(({ label, Icon }) => (
          <span
            key={label}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200/90 bg-white/80 px-2 py-0.5 text-xs font-medium text-neutral-800 dark:border-neutral-600 dark:bg-neutral-900/60 dark:text-neutral-200"
          >
            <Icon className="h-3.5 w-3.5 shrink-0 opacity-90" strokeWidth={2} aria-hidden />
            {label}
          </span>
        ))}
        <span className="text-neutral-500 dark:text-neutral-500">— anywhere your audience already looks.</span>
      </p>
    )
  }

  return (
    <div
      className={`rounded-lg border border-emerald-200/70 bg-emerald-50/60 px-3.5 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/30 ${className}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900/90 dark:text-emerald-400/90">
        Where to share
      </p>
      <p className="mt-1.5 text-sm text-neutral-800 dark:text-neutral-200">Try sharing your link on:</p>
      <ul className="mt-2.5 space-y-2">
        {CHANNELS.map(({ label, hint, Icon }) => (
          <li key={label} className="flex items-center gap-3">
            <ChannelIconWrap>
              <Icon className="h-4 w-4" strokeWidth={2} aria-hidden />
            </ChannelIconWrap>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-neutral-800 dark:text-neutral-100">{label}</span>
              <span className="text-xs text-neutral-600 dark:text-neutral-400">{hint}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
