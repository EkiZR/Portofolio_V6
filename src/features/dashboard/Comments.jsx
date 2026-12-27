import "./Comments.css"
import { Skeleton, CountSkeleton } from "../../shared/ui/LoadingScreen"
import NoteAvatar from "../guestbook/NoteAvatar"
import { useEffect, useState } from "react"
import { Pin, PinOff, Trash2, Search, MessagesSquare, ArrowDownUp } from "lucide-react"
import { supabase } from "../../shared/supabase"

const date = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
})
function highlight(text, query) {
  const index = text.toLowerCase().indexOf(query)
  if (!query || index < 0) return text
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  )
}
export default function Comments() {
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState("")
  const [pinned, setPinned] = useState(false)
  const [oldest, setOldest] = useState(false)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState("")
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true)
      setMessage("")
      const all = []
      while (!controller.signal.aborted) {
        const { data, error, count } = await supabase
          .from("portfolio_comments")
          .select("id,user_name,profile_image,content,created_at,is_pinned", { count: "exact" })
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(all.length, all.length + 499)
          .abortSignal(controller.signal)
        if (controller.signal.aborted) return
        if (error) {
          setMessage("Unable to load comments. " + error.message)
          break
        }
        all.push(...data)
        if (!data.length || all.length >= count) break
      }
      setRows(all)
      setLoading(false)
    }
    load()
    return () => controller.abort()
  }, [attempt])
  async function moderate(row, remove = false) {
    if (busy || (remove && !confirm("Delete this comment permanently?"))) return
    setBusy(true)
    setMessage("")
    const table = supabase.from("portfolio_comments")
    const action = remove ? table.delete() : table.update({ is_pinned: !row.is_pinned })
    const { error } = await action.eq("id", row.id).select("id").single()
    if (error) setMessage(error.message)
    else
      setRows((items) =>
        remove
          ? items.filter((c) => c.id !== row.id)
          : items.map((c) => (c.id === row.id ? { ...c, is_pinned: !c.is_pinned } : c)),
      )
    setBusy(false)
  }
  const q = search.trim().toLowerCase()
  const filtered = rows
    .filter(
      (c) =>
        (!pinned || c.is_pinned) &&
        [c.user_name || "Anonymous", c.content || ""].some((s) => s.toLowerCase().includes(q)),
    )
    .sort(
      (a, b) =>
        Number(!!b.is_pinned) - Number(!!a.is_pinned) ||
        (oldest ? 1 : -1) * (Date.parse(a.created_at) - Date.parse(b.created_at)),
    )
  const pinnedCount = rows.filter((row) => row.is_pinned).length
  return (
    <div className="studio-page moderation">
      <header>
        <div>
          <small>COMMUNITY / GUESTBOOK</small>
          <h1>Comments</h1>
        </div>
        <label className="studio-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search names or messages"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </header>
      <div className="moderation-tools">
        <button aria-pressed={!pinned} onClick={() => setPinned(false)}>
          <MessagesSquare size={17} /> All <b>{loading ? <CountSkeleton /> : rows.length}</b>
        </button>
        <button aria-pressed={pinned} onClick={() => setPinned(true)}>
          <Pin size={15} /> Pinned <b>{loading ? <CountSkeleton /> : pinnedCount}</b>
        </button>
        <button className="ml-auto" onClick={() => setOldest(!oldest)}>
          <ArrowDownUp size={15} />
          {oldest ? "Oldest" : "Newest"}
          <span> first</span>
        </button>
        {message && (
          <p role="alert">
            {message} <button onClick={() => setAttempt((n) => n + 1)}>Retry</button>
          </p>
        )}
      </div>
      {loading ? (
        <Skeleton admin kind="comments" />
      ) : !filtered.length ? (
        <p>No comments found.</p>
      ) : (
        <div className="moderation-feed">
          {filtered.map((row) => (
            <article key={row.id} data-pinned={!!row.is_pinned}>
              <NoteAvatar name={row.user_name || "Anonymous"} src={row.profile_image} />
              <div className="moderation-author">
                <strong>{highlight(row.user_name || "Anonymous", q)}</strong>
                {row.is_pinned && (
                  <span>
                    <Pin size={12} />
                    Pinned
                  </span>
                )}
                <time dateTime={row.created_at}>{row.created_at && date.format(new Date(row.created_at))}</time>
              </div>
              <div className="note-controls">
                <button
                  disabled={busy}
                  className="pin-note"
                  onClick={() => moderate(row)}
                  title={row.is_pinned ? "Unpin" : "Pin"}
                  aria-label={row.is_pinned ? "Unpin" : "Pin"}
                >
                  {row.is_pinned ? <PinOff size={16} /> : <Pin size={16} />}
                </button>
                <button
                  disabled={busy}
                  className="delete-note"
                  onClick={() => moderate(row, true)}
                  aria-label="Delete comment"
                  title="Delete comment"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <p>{highlight(row.content || "", q)}</p>
            </article>
          ))}
          <p className="studio-help text-center py-4">End of list · {filtered.length} shown</p>
        </div>
      )}
    </div>
  )
}
