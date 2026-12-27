import { createClient, navigatorLock, NavigatorLockAcquireTimeoutError } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Supabase URL and Anon Key are required. Check your .env file and ensure they are prefixed with VITE_ and the dev server was restarted.",
  )
}

// Firefox reports a rejected Web Locks callback as a page error on contention.
// Return the busy result to Auth so its background refresh can skip this tick.
async function authLock(name, timeout, run) {
  if (timeout !== 0) return navigatorLock(name, timeout, run)
  const busy = Symbol("busy")
  const result = await navigator.locks.request(name, { ifAvailable: true }, (lock) => (lock ? run() : busy))
  if (result === busy) throw new NavigatorLockAcquireTimeoutError("Auth refresh lock is busy")
  return result
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { lock: navigator.locks ? authLock : undefined },
})
