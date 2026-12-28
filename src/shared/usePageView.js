import { useEffect } from "react"
import { analyticsOrigins } from "./seo/site.js"

const cooldown = 30 * 60 * 1000
const memory = new Map()

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || memory.get(key)
  } catch {
    return memory.get(key)
  }
}

function write(key, entry) {
  memory.set(key, entry)
  try {
    localStorage.setItem(key, JSON.stringify(entry))
  } catch {
    // Storage may be blocked. Keep the cooldown for this document.
  }
}

async function record(page, key) {
  const now = Date.now()
  const last = read(key)
  const recent = last?.token && last.until > now && last.until <= now + cooldown
  if (recent && last.sent) return
  // Retrying an interrupted request uses the same key even across tabs.
  const entry = recent ? last : { token: crypto.randomUUID(), until: now + cooldown, sent: false }
  write(key, entry)
  // The public RPC accepts anonymous views. Keep auth and realtime out of the landing bundle.
  const endpoint = new URL("/rest/v1/rpc/record_portfolio_view", import.meta.env.VITE_SUPABASE_URL)
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ page_key: page, view_token: entry.token }),
  })
  if (!response.ok) throw new Error("View could not be recorded")
  write(key, { ...entry, sent: true })
}

export function usePageView(page) {
  useEffect(() => {
    if (
      !page ||
      !import.meta.env.PROD ||
      !analyticsOrigins.includes(location.origin) ||
      navigator.webdriver
    )
      return
    const key = "portfolio:view:" + page
    let timer
    function schedule() {
      clearTimeout(timer)
      if (document.visibilityState !== "visible") return
      timer = setTimeout(async () => {
        document.removeEventListener("visibilitychange", schedule)
        try {
          if (navigator.locks) await navigator.locks.request(key, () => record(page, key))
          else await record(page, key)
        } catch {
          console.warn("Page view could not be recorded.")
        }
      }, 3000)
    }
    schedule()
    document.addEventListener("visibilitychange", schedule)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", schedule)
    }
  }, [page])
}
