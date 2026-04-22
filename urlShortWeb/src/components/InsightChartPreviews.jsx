import { motion } from 'framer-motion'

/** Decorative bar chart — illustrative only. */
function PreviewBars({ className = 'h-14 w-full' }) {
  const heights = [38, 52, 44, 62, 48, 70, 55]
  const max = 72
  return (
    <svg viewBox="0 0 140 56" className={className} aria-hidden>
      {heights.map((h, i) => (
        <rect
          key={i}
          x={10 + i * 18}
          y={50 - (h / max) * 42}
          width="12"
          height={(h / max) * 42}
          rx="3"
          className="fill-[#111111] opacity-90 dark:fill-neutral-200 dark:opacity-85"
        />
      ))}
    </svg>
  )
}

/** Decorative line / trend — illustrative only. */
function PreviewLine({ className = 'h-14 w-full' }) {
  const points = [
    [8, 42],
    [28, 34],
    [48, 38],
    [68, 22],
    [88, 28],
    [108, 14],
    [128, 20],
  ]
  const d = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
  return (
    <svg viewBox="0 0 136 52" className={className} aria-hidden>
      <path
        d={d}
        fill="none"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-[#111111] dark:stroke-neutral-100"
      />
      {points.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="3.5"
          className="fill-white stroke-[#111111] stroke-[1.5] dark:fill-black dark:stroke-neutral-100"
        />
      ))}
    </svg>
  )
}

/** Decorative area chart — illustrative only. */
function PreviewArea({ className = 'h-14 w-full' }) {
  const pathLine =
    'M 8 38 L 32 32 L 56 36 L 80 18 L 104 24 L 128 12'
  const pathArea = `${pathLine} L 128 48 L 8 48 Z`
  return (
    <svg viewBox="0 0 136 52" className={className} aria-hidden>
      <path
        d={pathArea}
        className="fill-neutral-400/20 dark:fill-neutral-500/25"
      />
      <path
        d={pathLine}
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-[#111111] dark:stroke-neutral-100"
      />
    </svg>
  )
}

const previews = [
  {
    label: 'Bar chart',
    title: 'Clicks by day',
    definition: 'Compare traffic across each day of the week at a glance.',
    Chart: PreviewBars,
  },
  {
    label: 'Line chart',
    title: 'Trend over time',
    definition: 'See whether engagement is climbing, flat, or cooling off.',
    Chart: PreviewLine,
  },
  {
    label: 'Area chart',
    title: 'Volume shape',
    definition: 'Visualize overall activity and momentum in one smooth curve.',
    Chart: PreviewArea,
  },
]

/**
 * Small stat-style boxes with SVG chart illustrations + one-line definitions.
 * Used on marketing pages; data is decorative, not live analytics.
 */
export function InsightChartPreviews({
  eyebrow = 'Analytics preview',
  heading = 'Different views of the same story',
  subheading = 'Each link gets charts that match how you like to read numbers — pick the view that fits your workflow.',
  className = '',
}) {
  return (
    <div className={className}>
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] dark:text-neutral-100 sm:text-3xl">
          {heading}
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-600 dark:text-neutral-400">{subheading}</p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {previews.map(({ label, title, definition, Chart }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-32px' }}
            transition={{ duration: 0.35, delay: i * 0.07 }}
            className="rounded-xl border border-[#e5e7eb] bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 sm:p-5"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              {label}
            </p>
            <div className="mt-3 rounded-lg border border-[#e5e7eb] bg-neutral-50/80 px-3 py-3 dark:border-neutral-800 dark:bg-black/60">
              <Chart />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-[#111111] dark:text-neutral-100">{title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">{definition}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
