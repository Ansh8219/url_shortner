import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PAGE_CONTAINER } from '../constants/layout'

/** Shared footer: copyright + legal / product links (matches landing). */
export function SiteFooter() {
  const linkClass =
    'text-neutral-600 underline-offset-2 transition-colors hover:text-[#111111] hover:underline dark:text-neutral-400 dark:hover:text-neutral-100'

  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="mt-auto border-t border-neutral-200/90 py-8 sm:py-10 dark:border-neutral-800"
    >
      <div
        className={`flex min-w-0 flex-col items-center gap-6 text-sm text-neutral-600 dark:text-neutral-400 sm:flex-row sm:items-start sm:justify-between sm:gap-8 ${PAGE_CONTAINER}`}
      >
        <span className="shrink-0 text-center sm:pt-0.5 sm:text-left">© {new Date().getFullYear()} Linklytics</span>
        <nav
          className="flex w-full min-w-0 flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:w-auto sm:max-w-[min(100%,28rem)] sm:justify-end md:max-w-none"
          aria-label="Footer"
        >
          <Link
            to="/how-it-works"
            className={`${linkClass} inline-flex min-h-11 items-center justify-center px-2 py-1.5 sm:min-h-0 sm:px-0 sm:py-0`}
          >
            How it works
          </Link>
          <Link
            to="/demo"
            className={`${linkClass} inline-flex min-h-11 items-center justify-center px-2 py-1.5 sm:min-h-0 sm:px-0 sm:py-0`}
          >
            Demo
          </Link>
          <Link
            to="/donate"
            className={`${linkClass} inline-flex min-h-11 items-center justify-center px-2 py-1.5 sm:min-h-0 sm:px-0 sm:py-0`}
          >
            Contribute
          </Link>
          <Link
            to="/privacy"
            className={`${linkClass} inline-flex min-h-11 items-center justify-center px-2 py-1.5 sm:min-h-0 sm:px-0 sm:py-0`}
          >
            Privacy
          </Link>
          <Link
            to="/terms"
            className={`${linkClass} inline-flex min-h-11 w-full basis-full items-center justify-center px-2 py-1.5 sm:w-auto sm:basis-auto sm:min-h-0 sm:px-0 sm:py-0`}
          >
            Terms
          </Link>
        </nav>
      </div>
    </motion.footer>
  )
}
