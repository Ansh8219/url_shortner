import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

/** Clear back control — Lucide arrow + label (Unicode ← on ghost buttons was hard to see). */
export function BackLink({ to = '/', label = 'Home' }) {
  return (
    <Link
      to={to}
      className="group mb-8 inline-flex max-w-full items-center gap-2.5 rounded-xl border border-[#e5e7eb] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#111111] shadow-sm transition hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-black dark:text-neutral-100 dark:hover:border-neutral-600 dark:hover:bg-white/10"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e5e7eb] bg-neutral-50 text-[#111111] transition group-hover:border-neutral-300 group-hover:bg-white dark:border-neutral-700 dark:bg-black dark:text-neutral-100 dark:group-hover:border-neutral-600 dark:group-hover:bg-white/10">
        <ArrowLeft className="h-4 w-4" strokeWidth={2.25} aria-hidden />
      </span>
      <span>{label}</span>
    </Link>
  )
}
