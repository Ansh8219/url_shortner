import { Card } from './Card'

export function LegalSectionCard({ Icon, title, children }) {
  return (
    <Card className="overflow-hidden p-0 shadow-sm">
      <div className="flex flex-col items-center gap-4 bg-linear-to-b from-neutral-50/90 to-neutral-50/40 px-5 py-5 text-center dark:from-neutral-900/80 dark:to-neutral-900/40 sm:flex-row sm:items-start sm:gap-4 sm:px-7 sm:py-6 sm:text-left">
        <div className="mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e5e7eb] bg-white shadow-sm dark:border-neutral-700 dark:bg-black sm:mx-0">
          <Icon className="h-6 w-6 text-[#111111] dark:text-neutral-100" strokeWidth={1.65} aria-hidden />
        </div>
        <h2 className="w-full min-w-0 flex-1 text-base font-semibold tracking-tight text-[#111111] dark:text-neutral-100 sm:text-lg">
          {title}
        </h2>
      </div>
      <div className="space-y-4 px-5 py-6 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:px-7 sm:py-8">
        {children}
      </div>
    </Card>
  )
}
