import { useEffect, useState } from "react"
import { readGitHubStats } from "../../shared/githubStats"

const key = "ekizr:github-stats"
const lifetime = 6 * 60 * 60 * 1000

function latestStats() {
  if (typeof document === "undefined") return null
  const snapshot = JSON.parse(document.getElementById("github-stats")?.textContent || "null")
  try {
    const cached = JSON.parse(localStorage.getItem(key))
    if (Number.isInteger(cached?.stars) && Number.isInteger(cached?.repos) && cached.updated > (snapshot?.updated ?? 0)) {
      return cached
    }
  } catch {
    // Storage can be disabled.
  }
  return snapshot
}

export function useGitHubStats(active) {
  const [stats, setStats] = useState(latestStats)
  useEffect(() => {
    if (!active) return
    const controller = new AbortController()
    let timer
    async function refresh() {
      try {
        const data = await readGitHubStats(controller.signal)
        if (controller.signal.aborted) return
        setStats(data)
        try {
          localStorage.setItem(key, JSON.stringify(data))
        } catch {
          // Still show the fresh result if storage is unavailable.
        }
        return
      } catch {
        // Keep the last complete response when offline or rate limited.
      }
      if (!controller.signal.aborted) timer = setTimeout(refresh, lifetime)
    }
    timer = setTimeout(refresh, Math.max(0, (stats?.updated ?? 0) + lifetime - Date.now()))
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [active, stats?.updated])
  return stats
}
