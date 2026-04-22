/** Public GitHub repo + optional donation URL (set in `.env`). */

const DEFAULT_REPO = 'https://github.com/your-username/urlShortWeb'

export const githubRepoUrl = (import.meta.env.VITE_GITHUB_REPO_URL || DEFAULT_REPO).replace(/\/$/, '')

/** Optional: GitHub Sponsors, Ko-fi, Open Collective, etc. */
export const donateUrl = import.meta.env.VITE_DONATE_URL?.trim() || ''

export function parseGithubRepo(url) {
  try {
    const u = new URL(url)
    if (u.hostname !== 'github.com' && u.hostname !== 'www.github.com') return null
    const parts = u.pathname.split('/').filter(Boolean)
    if (parts.length < 2) return null
    return {
      owner: parts[0],
      repo: parts[1].replace(/\.git$/, ''),
    }
  } catch {
    return null
  }
}

const parsed = parseGithubRepo(githubRepoUrl)

export const githubOwner = parsed?.owner ?? 'your-username'
export const githubRepo = parsed?.repo ?? 'urlShortWeb'

export const githubIssuesUrl = `${githubRepoUrl}/issues`
export const githubPullsUrl = `${githubRepoUrl}/pulls`
export const githubReadmeUrl = `${githubRepoUrl}#readme`
