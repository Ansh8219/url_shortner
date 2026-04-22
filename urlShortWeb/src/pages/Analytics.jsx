import { useEffect, useState, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PAGE_CONTAINER, PAGE_TOP } from '../constants/layout'
import { Navbar } from '../components/Navbar'
import { useTheme } from '../context/ThemeContext'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import { BackLink } from '../components/BackLink'
import { AnalyticsSkeleton } from '../components/Skeleton'
import { ShareWhereIdeas } from '../components/ShareWhereIdeas'
import { fetchLinkAnalytics, fetchLinks, getErrorMessage } from '../services/api'
import {
  normalizeClick,
  buildLast7DaysClicks,
  buildChartFromClicksPerDay,
  normalizeLink,
  resolveShortDisplayUrl,
} from '../utils/helpers'

export default function Analytics() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const chartGrid = isDark ? '#404040' : '#e5e7eb'
  const chartTick = isDark ? '#a3a3a3' : '#737373'
  const chartBar = isDark ? '#34d399' : '#059669'
  const chartBarMuted = isDark ? 'rgba(52,211,153,0.35)' : 'rgba(5,150,105,0.25)'
  const tooltipStyle = {
    borderRadius: '8px',
    border: `1px solid ${isDark ? '#525252' : '#e5e7eb'}`,
    fontSize: '12px',
    backgroundColor: isDark ? '#262626' : '#ffffff',
    color: isDark ? '#fafafa' : '#111111',
  }

  const { linkId } = useParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [payload, setPayload] = useState(null)
  const [linkMeta, setLinkMeta] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function run() {
      setLoading(true)
      setError('')
      setLinkMeta(null)
      try {
        const [data, linksRaw] = await Promise.all([
          fetchLinkAnalytics(linkId),
          fetchLinks().catch(() => []),
        ])
        if (cancelled) return
        setPayload(data)
        const list = Array.isArray(linksRaw) ? linksRaw.map(normalizeLink).filter(Boolean) : []
        const meta = list.find((l) => l.id === String(linkId))
        setLinkMeta(meta || null)
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [linkId])

  const { total, rows, clicksPerDayRaw } = useMemo(() => {
    if (!payload || typeof payload !== 'object') {
      return { total: 0, rows: [], clicksPerDayRaw: [] }
    }
    const totalRaw =
      payload.total_clicks ??
      payload.totalClicks ??
      payload.click_count ??
      payload.clicks_count ??
      (Array.isArray(payload.clicks) ? payload.clicks.length : 0) ??
      (Array.isArray(payload.recent_clicks) ? payload.recent_clicks.length : 0) ??
      0
    const list =
      payload.recent_clicks ??
      payload.recentClicks ??
      payload.clicks ??
      payload.items ??
      []
    const arr = Array.isArray(list) ? list : []
    const normalized = arr.map(normalizeClick).filter(Boolean)
    normalized.sort((a, b) => (b.sortKey || 0) - (a.sortKey || 0))
    const daily = payload.clicks_per_day ?? payload.clicksPerDay ?? []
    return {
      total: Number(totalRaw) || normalized.length,
      rows: normalized,
      clicksPerDayRaw: Array.isArray(daily) ? daily : [],
    }
  }, [payload])

  const chartData = useMemo(() => {
    const fromApi = buildChartFromClicksPerDay(clicksPerDayRaw)
    if (fromApi) return fromApi
    return buildLast7DaysClicks(rows)
  }, [clicksPerDayRaw, rows])

  const chartUsesServerDaily = useMemo(
    () => Array.isArray(clicksPerDayRaw) && clicksPerDayRaw.length > 0,
    [clicksPerDayRaw],
  )

  const clicksLast7 = useMemo(
    () => chartData.reduce((acc, d) => acc + (Number(d.clicks) || 0), 0),
    [chartData],
  )

  const humanSummary = useMemo(() => {
    if (total === 0) {
      return 'No clicks yet. Copy your short link above — when someone opens it, their visit shows up here.'
    }
    const totalPart =
      total === 1 ? '1 click so far.' : `${total.toLocaleString()} clicks so far.`
    if (clicksLast7 === 0) {
      return `${totalPart} No activity in the last 7 days on the chart below.`
    }
    if (chartUsesServerDaily) {
      return `${totalPart} The chart shows ${clicksLast7.toLocaleString()} in the last 7 days.`
    }
    return `${totalPart} The chart below groups your latest visits by day (${clicksLast7.toLocaleString()} in view — not full traffic history).`
  }, [total, clicksLast7, chartUsesServerDaily])

  const firstClickCelebration = useMemo(() => total === 1, [total])

  const chartInsight = useMemo(() => {
    const sum7 = chartData.reduce((acc, d) => acc + (Number(d.clicks) || 0), 0)
    if (sum7 === 0) {
      if (total === 0) {
        return 'Nothing on the chart yet — bars appear as soon as your link starts getting clicks.'
      }
      return 'No clicks in the last 7 days on this chart. Your all-time total above can still include older visits.'
    }
    const peak = chartData.reduce(
      (best, d) => ((Number(d.clicks) || 0) > (Number(best.clicks) || 0) ? d : best),
      chartData[0] || { day: '', clicks: 0 },
    )
    const peakClicks = Number(peak?.clicks) || 0
    if (peakClicks > 0 && peak?.day) {
      return `${sum7.toLocaleString()} click${sum7 === 1 ? '' : 's'} in the last 7 days. Best day: ${peak.day} (${peakClicks.toLocaleString()}).`
    }
    return `${sum7.toLocaleString()} click${sum7 === 1 ? '' : 's'} in the last 7 days.`
  }, [chartData, total])

  const linkSummary = useMemo(() => {
    if (linkMeta) return linkMeta
    if (!payload || typeof payload !== 'object') return null
    const nested = payload.link && typeof payload.link === 'object' ? payload.link : {}
    return normalizeLink({
      id: linkId,
      ...payload,
      ...nested,
    })
  }, [linkMeta, payload, linkId])

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 via-white to-neutral-100/80 pb-16 dark:from-black dark:via-neutral-950 dark:to-black">
      <Navbar />

      <div className={`${PAGE_CONTAINER} ${PAGE_TOP}`}>
        <BackLink to="/dashboard" label="Dashboard" />

        {loading ? (
          <AnalyticsSkeleton />
        ) : error ? (
          <Card className="p-6 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            <Link to="/dashboard" className="mt-4 inline-block">
              <Button variant="secondary">Back to your links</Button>
            </Link>
          </Card>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="text-3xl font-bold tracking-tight text-[#111111] dark:text-neutral-100">
                Performance
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Clicks and trends for this short link.
              </p>
              {linkSummary &&
              (resolveShortDisplayUrl(linkSummary) !== '—' || linkSummary.originalUrl) ? (
                <div className="mt-5 rounded-xl border border-neutral-200/90 bg-white px-4 py-3 text-left shadow-sm ring-1 ring-black/5 dark:border-neutral-700 dark:bg-neutral-950/80 dark:ring-white/5 sm:px-5">
                  {resolveShortDisplayUrl(linkSummary) !== '—' ? (
                    <p className="break-all font-mono text-sm font-medium text-[#111111] dark:text-neutral-100">
                      {resolveShortDisplayUrl(linkSummary)}
                    </p>
                  ) : null}
                  {linkSummary.originalUrl ? (
                    <p
                      className={`break-all text-xs text-neutral-600 dark:text-neutral-400 ${resolveShortDisplayUrl(linkSummary) !== '—' ? 'mt-1' : ''}`}
                    >
                      {linkSummary.originalUrl}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">Link ID: {linkId}</p>
              )}
              <Card className="mt-6 border border-neutral-200/80 bg-neutral-50/90 p-4 shadow-sm ring-1 ring-black/5 dark:border-neutral-800 dark:bg-neutral-900/50 dark:ring-white/5 sm:p-5">
                <p className="text-sm font-medium leading-relaxed text-[#111111] dark:text-neutral-100">
                  {humanSummary}
                </p>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: 0.04 }}
              className="mt-10"
            >
              <Card className="border border-neutral-200/80 bg-gradient-to-br from-white to-emerald-50/40 p-6 shadow-lg ring-1 ring-black/5 dark:border-neutral-800 dark:from-neutral-950 dark:to-emerald-950/25 dark:ring-white/5 sm:p-9">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800 dark:text-emerald-400/95">
                  All-time clicks
                </p>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Every visit we&apos;ve recorded for this link
                </p>
                <motion.p
                  className="mt-3 text-5xl font-bold tracking-tight text-[#111111] tabular-nums dark:text-neutral-100 sm:mt-4 sm:text-6xl"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  {total.toLocaleString()}
                </motion.p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                  Total
                </p>
                {firstClickCelebration ? (
                  <p
                    className="mt-4 rounded-lg border border-emerald-200/90 bg-emerald-50/95 px-4 py-3 text-center text-sm font-medium leading-snug text-emerald-950 shadow-sm dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-100"
                    role="status"
                  >
                    Nice! Your link got its first click 🎉
                  </p>
                ) : null}
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: 0.08 }}
              className="mt-8"
            >
              <Card className="border border-neutral-200/80 bg-white/95 p-6 shadow-md ring-1 ring-black/5 dark:border-neutral-800 dark:bg-neutral-950/60 dark:ring-white/5 sm:p-8">
                <h2 className="text-base font-semibold tracking-tight text-[#111111] dark:text-neutral-100">
                  Last 7 days at a glance
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  {chartUsesServerDaily
                    ? 'Daily counts from your workspace (last 7 days shown, aligned to your local calendar).'
                    : 'Daily totals from your latest visits, in your local timezone.'}
                </p>
                <div className="mt-4 space-y-3">
                  <p className="rounded-lg border border-neutral-200/90 bg-neutral-50/90 px-3 py-2.5 text-sm leading-snug text-neutral-700 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-neutral-200">
                    {chartInsight}
                  </p>
                  {total === 0 ? <ShareWhereIdeas variant="inline" /> : null}
                </div>
                <div className="mt-6 h-[260px] w-full min-w-0 rounded-xl border border-neutral-100 bg-neutral-50/50 px-2 pt-3 dark:border-neutral-800/80 dark:bg-neutral-900/40 sm:h-[300px] sm:px-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 12, right: 12, left: 4, bottom: 8 }}>
                      <CartesianGrid stroke={chartGrid} vertical={false} strokeDasharray="4 4" />
                      <XAxis
                        dataKey="day"
                        tick={{ fill: chartTick, fontSize: 11 }}
                        tickLine={false}
                        axisLine={{ stroke: chartGrid }}
                        interval={0}
                        angle={0}
                        textAnchor="middle"
                        height={36}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: chartTick, fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={32}
                        domain={[0, 'auto']}
                      />
                      <Tooltip
                        cursor={{ fill: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }}
                        contentStyle={tooltipStyle}
                        formatter={(value) => [`${value} click${value === 1 ? '' : 's'}`, 'Clicks']}
                        labelFormatter={(label) => label}
                      />
                      <Bar
                        dataKey="clicks"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={56}
                        fill={chartBar}
                      >
                        {chartData.map((entry, index) => (
                          <Cell
                            key={`cell-${entry.day}-${index}`}
                            fill={entry.clicks > 0 ? chartBar : chartBarMuted}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-5 rounded-lg border border-dashed border-neutral-300/90 bg-neutral-50/50 px-4 py-3 text-sm leading-relaxed text-neutral-600 dark:border-neutral-600 dark:bg-neutral-900/40 dark:text-neutral-400">
                  <span className="font-medium text-[#111111] dark:text-neutral-200">Tip:</span> Open your
                  short link in a private window to generate a test click — it should appear in the table
                  within a few seconds.
                </div>
                <p className="mt-4 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                  {chartUsesServerDaily
                    ? 'Chart uses server daily totals. The table shows your 10 most recent visits only.'
                    : 'Chart is built from recent visits below (by day). Your all-time total can include older clicks.'}
                </p>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: 0.1 }}
              className="mt-8"
            >
              <Card className="overflow-hidden border border-neutral-200/80 bg-neutral-50/30 p-0 shadow-md ring-1 ring-black/5 dark:border-neutral-800 dark:bg-neutral-950/50 dark:ring-white/5">
                <div className="flex flex-col gap-1 border-b border-neutral-200/80 px-6 py-4 dark:border-neutral-800 sm:flex-row sm:items-end sm:justify-between sm:px-8">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                      Recent visits
                    </span>
                    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                      Newest first · up to 10 shown
                    </p>
                  </div>
                </div>
                {rows.length === 0 ? (
                  <div className="px-6 py-14 text-center sm:px-8 sm:py-16">
                    <p className="text-sm font-medium text-[#111111] dark:text-neutral-100">No visits yet</p>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                      When people open your short link, you&apos;ll see time, browser, IP, and source here
                      (when your backend records them).
                    </p>
                    <div className="mx-auto mt-4 max-w-md text-left">
                      <ShareWhereIdeas variant="inline" />
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[min(100%,560px)] table-fixed text-left text-sm">
                      <colgroup>
                        <col className="w-9" />
                        <col className="w-[26%]" />
                        <col className="w-[16%]" />
                        <col className="w-[22%]" />
                        <col className="w-[27%]" />
                      </colgroup>
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-100/80 text-[11px] font-semibold uppercase tracking-wide text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
                          <th className="px-3 py-3.5 pl-5 sm:pl-6">#</th>
                          <th className="px-3 py-3.5">When</th>
                          <th className="px-3 py-3.5">Browser</th>
                          <th className="px-3 py-3.5">IP</th>
                          <th className="px-3 py-3.5 pr-5 sm:pr-6">Source</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {rows.map((row, i) => (
                          <tr
                            key={row.id ?? `${row.sortKey}-${i}`}
                            className="transition-colors hover:bg-white/80 dark:hover:bg-neutral-900/70"
                          >
                            <td className="px-3 py-3.5 pl-5 text-xs tabular-nums text-neutral-500 dark:text-neutral-400 sm:pl-6">
                              {i + 1}
                            </td>
                            <td className="px-3 py-3.5">
                              <span className="font-medium text-[#111111] dark:text-neutral-100">
                                {row.relative}
                              </span>
                              <span className="mt-0.5 block text-xs text-neutral-500 dark:text-neutral-400">
                                {row.time}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 text-neutral-700 dark:text-neutral-300">
                              <span className="inline-flex items-center rounded-md border border-neutral-200/90 bg-white px-2 py-0.5 text-xs font-medium dark:border-neutral-700 dark:bg-neutral-950">
                                {row.browser}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 font-mono text-xs text-neutral-700 dark:text-neutral-300">
                              <span className="block truncate" title={row.ip}>
                                {row.ip}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 pr-5 sm:pr-6">
                              <span
                                className="block truncate text-xs text-neutral-600 dark:text-neutral-400"
                                title={row.referrer !== '—' ? row.referrer : undefined}
                              >
                                {row.referrer}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </motion.div>
          </>
        )}
      </div>
    </div>
  )
}
