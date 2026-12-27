import { hasBackend } from "./config"
import { useEffect, useState } from "react"
import { readPublished } from "./publicCatalog"

function readCache(table) {
  try {
    const rows = JSON.parse(localStorage.getItem(table))
    if (Array.isArray(rows) && rows.every((row) => row && (!table.endsWith(":projects") || row.Title))) return rows
  } catch {
    // Storage may be disabled. The network request still works.
  }
  return null
}

async function readAsAdmin(table, signal) {
  const { supabase } = await import("./supabase")
  if (signal.aborted) return
  const { data, error } = await supabase.from(table).select("*").order("id", { ascending: false }).abortSignal(signal)
  if (error) throw error
  return data
}

export function usePublished(table) {
  return useCollection(table, readPublished)
}

export function useCollection(table, loadRows = readAsAdmin) {
  const key = (loadRows === readAsAdmin ? "admin:" : "public:") + table
  const [rows, setRows] = useState(() => {
    if (key === "public:projects" && typeof document !== "undefined") {
      const snapshot = document.getElementById("published-projects")
      if (snapshot) return JSON.parse(snapshot.textContent)
    }
    return loadRows === readPublished && !hasBackend ? [] : readCache(key)
  })
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (loadRows === readPublished && !hasBackend) return
    const controller = new AbortController()
    async function load() {
      try {
        const data = await loadRows(table, controller.signal)
        if (controller.signal.aborted) return
        setRows(data)
        try {
          localStorage.setItem(key, JSON.stringify(data))
        } catch {
          /* Optional cache */
        }
      } catch {
        if (!controller.signal.aborted) setError(true)
      }
    }
    load()
    return () => controller.abort()
  }, [table, key, loadRows, attempt])

  return {
    rows,
    error,
    retry() {
      setError(false)
      setAttempt((n) => n + 1)
    },
  }
}
