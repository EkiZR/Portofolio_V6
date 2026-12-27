import { useEffect, useState } from "react"
import { hasBackend } from "../../shared/config"
import { cvBucket, cvPath } from "./cv"

export function useCv() {
  const [cv, setCv] = useState(null)
  useEffect(() => {
    let active = true
    async function load() {
      if (!hasBackend) return setCv({ empty: true })
      const { supabase } = await import("../../shared/supabase")
      if (!active) return
      const bucket = supabase.storage.from(cvBucket)
      const { data, error } = await bucket.list("", { search: cvPath })
      if (!active) return
      if (error) throw error
      const current = data.find((item) => item.name === cvPath)
      if (!current) return setCv({ empty: true })
      const url = new URL(bucket.getPublicUrl(cvPath).data.publicUrl)
      // A replacement keeps the same storage key. Version the request for browser and CDN caches.
      url.searchParams.set("v", current.updated_at)
      setCv({ url: url.href, updated: current.updated_at })
    }
    load().catch(() => {
      if (active) setCv({ error: true })
    })
    return () => {
      active = false
    }
  }, [])
  return cv
}
