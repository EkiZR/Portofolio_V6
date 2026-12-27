const pageSize = 100

// Count stars received on public repositories owned by the profile, across all pages.
export async function readGitHubStats(signal, request = fetch) {
  const repos = new Map()
  for (let page = 1; ; page++) {
    const response = await request(
      `https://api.github.com/users/EkiZR/repos?type=owner&per_page=${pageSize}&page=${page}`,
      { signal },
    )
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`)
    const rows = await response.json()
    if (!Array.isArray(rows)) throw new Error("Unexpected GitHub response")
    for (const { id, stargazers_count: stars } of rows) {
      if (!Number.isInteger(id) || !Number.isInteger(stars) || stars < 0) throw new Error("Invalid repository")
      repos.set(id, stars)
    }
    if (rows.length < pageSize) break
  }
  return { stars: [...repos.values()].reduce((sum, n) => sum + n, 0), repos: repos.size, updated: Date.now() }
}
