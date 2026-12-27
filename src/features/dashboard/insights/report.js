import { Award, FolderGit2, MessageSquare } from "lucide-react"
import { supabase } from "../../../shared/supabase"
const zone = "Asia/Jakarta"
const dayKey = new Intl.DateTimeFormat("sv-SE", { timeZone: zone })
const stamp = new Intl.DateTimeFormat("en-US", {
  timeZone: zone,
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})
const label = (day) =>
  new Date(day + "T12:00:00+07:00").toLocaleDateString("en-US", {
    timeZone: zone,
    month: "short",
    day: "numeric",
  })
const count = (n) => n.toLocaleString("en-US")

const DAY = 86400000
const dateAt = (start, offset) => new Date(Date.parse(start) + offset * DAY).toISOString().slice(0, 10)
function preset(size) {
  const end = dayKey.format(Date.now())
  return { start: dateAt(end, 1 - size), end, size }
}

async function report(signal, { start, end }) {
  const [projects, certs, notes] = await Promise.all([
    supabase
      .from("projects")
      .select("id,Title,created_at")
      .order("created_at", { ascending: false })
      .abortSignal(signal),
    supabase
      .from("certificates")
      .select("id,created_at")
      .order("created_at", { ascending: false })
      .limit(6)
      .abortSignal(signal),
    supabase
      .from("portfolio_comments")
      .select("id,user_name,created_at")
      .order("created_at", { ascending: false })
      .limit(6)
      .abortSignal(signal),
  ])
  if (projects.error || certs.error || notes.error) throw new Error()
  const views = []
  while (!signal.aborted) {
    const { data, error, count } = await supabase
      .from("portfolio_daily_views")
      .select("day,page,views", { count: "exact" })
      .gte("day", start)
      .lte("day", end)
      .order("day")
      .order("page")
      .range(views.length, views.length + 499)
      .abortSignal(signal)
    if (error) throw error
    views.push(...data)
    if (!data.length || views.length >= count) break
  }
  const activity = [
    ...projects.data
      .slice(0, 6)
      .map((p) => ({ ...p, title: "Published " + p.Title, icon: FolderGit2, to: "projects" })),
    ...certs.data.map((c) => ({ ...c, title: "Certificate added", icon: Award, to: "certificates" })),
    ...notes.data.map((c) => ({
      ...c,
      title: (c.user_name || "Anonymous") + " left a comment",
      icon: MessageSquare,
      to: "comments",
    })),
  ]
    .filter((r) => r.created_at)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 6)
  return { start, end, views, activity, projects: projects.data }
}

export { dayKey, stamp, label, count, DAY, dateAt, preset, report }
