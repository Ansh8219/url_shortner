import { motion } from 'framer-motion'
import { Heart, GitBranch, Bug, BookOpen, ExternalLink } from 'lucide-react'
import { PAGE_CONTAINER, PAGE_TOP } from '../constants/layout'
import { Navbar } from '../components/Navbar'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import { SiteFooter } from '../components/SiteFooter'
import {
  githubRepoUrl,
  githubIssuesUrl,
  githubPullsUrl,
  githubReadmeUrl,
  donateUrl,
  githubOwner,
  githubRepo,
} from '../config/github'
import { GithubIcon } from '../components/icons/GithubIcon'

const shield = (metric) =>
  `https://img.shields.io/github/${metric}/${githubOwner}/${githubRepo}?style=flat-square&logo=github&labelColor=1f2328&color=24292f`

function openExternal(href) {
  window.open(href, '_blank', 'noopener,noreferrer')
}

export default function Donate() {
  const starsBadge = shield('stars')
  const forksBadge = shield('forks')

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-neutral-50 via-white to-neutral-100/70 dark:from-black dark:via-neutral-950 dark:to-black">
      <Navbar />
      <div className={`min-w-0 flex-1 pb-16 ${PAGE_CONTAINER} ${PAGE_TOP}`}>
        <div className="w-full">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <Card className="mb-8 overflow-hidden border border-neutral-200/80 p-0 shadow-md dark:border-neutral-800 sm:mb-10 md:mb-12">
              <div className="flex flex-col gap-5 bg-linear-to-br from-neutral-100/80 via-white to-white px-4 py-6 dark:from-neutral-900/90 dark:via-neutral-950 dark:to-neutral-950 sm:flex-row sm:items-start sm:gap-6 sm:px-8 sm:py-9 md:px-10 md:py-10">
                <div className="mx-auto flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#e5e7eb] bg-white shadow-sm dark:border-neutral-700 dark:bg-black sm:mx-0">
                  <GithubIcon className="h-7 w-7 text-[#111111] dark:text-neutral-100" />
                </div>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <h1 className="text-balance text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100 md:text-4xl">
                    Support the project
                  </h1>
                  <p className="mt-4 max-w-3xl text-pretty text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-base">
                    Linklytics is built in the open. You can collaborate on the codebase, report issues, suggest
                    features, or help keep the project sustainable with a donation — whatever fits how you want
                    to participate.
                  </p>
                  <div className="mt-6 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:flex-wrap">
                    <Button
                      type="button"
                      className="min-h-11 w-full gap-2 sm:w-auto sm:min-h-0"
                      onClick={() => openExternal(githubRepoUrl)}
                    >
                      <GithubIcon className="h-4 w-4" />
                      View on GitHub
                    </Button>
                    {donateUrl ? (
                      <Button
                        type="button"
                        variant="secondary"
                        className="min-h-11 w-full gap-2 sm:w-auto sm:min-h-0"
                        onClick={() => openExternal(donateUrl)}
                      >
                        <Heart className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                        Donate
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            </Card>

            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-3">
              <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <a href={githubRepoUrl} target="_blank" rel="noopener noreferrer" className="inline-block min-w-0">
                  <img
                    src={starsBadge}
                    alt="GitHub stars"
                    className="h-5 max-h-6 w-auto max-w-[min(100%,280px)] rounded"
                    loading="lazy"
                  />
                </a>
                <a href={githubRepoUrl} target="_blank" rel="noopener noreferrer" className="inline-block min-w-0">
                  <img
                    src={forksBadge}
                    alt="GitHub forks"
                    className="h-5 max-h-6 w-auto max-w-[min(100%,280px)] rounded"
                    loading="lazy"
                  />
                </a>
              </div>
              <p className="text-center text-xs leading-relaxed text-neutral-500 text-pretty dark:text-neutral-500 sm:min-w-0 sm:flex-1 sm:text-left">
                Live counts from GitHub (set your repo in{' '}
                <code className="break-all rounded bg-neutral-200/80 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
                  VITE_GITHUB_REPO_URL
                </code>
                ).
              </p>
            </div>

            <div className="flex flex-col gap-6 sm:gap-8">
              <Card className="p-5 sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-4">
                  <GitBranch
                    className="mx-auto h-5 w-5 shrink-0 text-neutral-500 dark:text-neutral-400 sm:mx-0 sm:mt-0.5"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <h2 className="text-lg font-semibold tracking-tight text-[#111111] dark:text-neutral-100">
                      Collaborate on the repo
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                      Fork the project, open a branch, and send a pull request. Small fixes, docs, UI polish, and
                      accessibility improvements are all welcome. Prefer discussing larger changes in an issue
                      first so we align on direction.
                    </p>
                    <ul className="mt-4 flex flex-col items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400 sm:items-start">
                      <li className="w-full max-w-full sm:max-w-none">
                        <a
                          href={githubReadmeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 w-full max-w-xs items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-medium text-[#111111] underline-offset-2 hover:bg-neutral-100 hover:underline dark:text-neutral-100 dark:hover:bg-white/10 sm:min-h-0 sm:w-auto sm:justify-start sm:px-0 sm:py-0 sm:hover:bg-transparent dark:sm:hover:bg-transparent"
                        >
                          <BookOpen className="h-4 w-4 shrink-0" aria-hidden />
                          README &amp; setup
                          <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden />
                        </a>
                      </li>
                      <li className="w-full max-w-full sm:max-w-none">
                        <a
                          href={githubPullsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 w-full max-w-xs items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-medium text-[#111111] underline-offset-2 hover:bg-neutral-100 hover:underline dark:text-neutral-100 dark:hover:bg-white/10 sm:min-h-0 sm:w-auto sm:justify-start sm:px-0 sm:py-0 sm:hover:bg-transparent dark:sm:hover:bg-transparent"
                        >
                          Pull requests
                          <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden />
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </Card>

              <Card className="p-5 sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-4">
                  <Bug
                    className="mx-auto h-5 w-5 shrink-0 text-neutral-500 dark:text-neutral-400 sm:mx-0 sm:mt-0.5"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <h2 className="text-lg font-semibold tracking-tight text-[#111111] dark:text-neutral-100">
                      Issues &amp; ideas
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                      Found a bug or have a feature request? Open an issue with steps to reproduce or a clear
                      description of what you need. That helps everyone track work and avoid duplicate effort.
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      className="mx-auto mt-4 min-h-11 w-full max-w-xs gap-2 sm:mx-0 sm:w-auto sm:max-w-none sm:min-h-0"
                      onClick={() => openExternal(githubIssuesUrl)}
                    >
                      Open GitHub Issues
                      <ExternalLink className="h-4 w-4" aria-hidden />
                    </Button>
                  </div>
                </div>
              </Card>

              <Card className="p-5 sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-4">
                  <Heart
                    className="mx-auto h-5 w-5 shrink-0 text-red-500/90 sm:mx-0 sm:mt-0.5"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <h2 className="text-lg font-semibold tracking-tight text-[#111111] dark:text-neutral-100">
                      Donations
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                      If this tool saves you time, optional donations help cover hosting, domains, and continued
                      maintenance. There is no paywall — giving is entirely voluntary.
                    </p>
                    {donateUrl ? (
                      <Button
                        type="button"
                        className="mx-auto mt-4 min-h-11 w-full max-w-xs gap-2 sm:mx-0 sm:w-auto sm:max-w-none sm:min-h-0"
                        onClick={() => openExternal(donateUrl)}
                      >
                        <Heart className="h-4 w-4" aria-hidden />
                        Support the project
                        <ExternalLink className="h-4 w-4" aria-hidden />
                      </Button>
                    ) : (
                      <p className="mt-4 rounded-lg border border-[#e5e7eb] bg-neutral-50 px-3 py-3 text-left text-sm leading-relaxed text-neutral-600 dark:border-neutral-700 dark:bg-black dark:text-neutral-400 sm:px-4">
                        Add a donation link in your environment as{' '}
                        <code className="rounded bg-white px-1 py-0.5 font-mono text-xs dark:bg-white/10">
                          VITE_DONATE_URL
                        </code>{' '}
                        (for example a GitHub Sponsors or Ko-fi URL). The “Donate” button in the header of this
                        page will appear automatically.
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        </div>
      </div>
      <SiteFooter />
    </div>
  )
}
