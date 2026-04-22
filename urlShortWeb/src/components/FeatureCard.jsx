/**
 * Optional feature tile (e.g. marketing sections). Uses canonical Tailwind opacity utilities.
 */
export function FeatureCard({ icon: Icon, title, description, className = '' }) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/8 dark:bg-black ${className}`}
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#e5e7eb] bg-neutral-50 transition-colors group-hover:bg-violet-500/6 dark:border-neutral-700 dark:bg-white/4">
        {Icon ? <Icon className="h-5 w-5 text-[#111111] dark:text-neutral-100" strokeWidth={1.5} aria-hidden /> : null}
      </div>
      <h3 className="text-base font-medium text-[#111111] dark:text-neutral-100">{title}</h3>
      {description ? (
        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{description}</p>
      ) : null}
    </div>
  )
}
