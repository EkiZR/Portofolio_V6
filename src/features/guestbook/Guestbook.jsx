import useReveal from "../../shared/useReveal"
import { Skeleton } from "../../shared/ui/LoadingScreen"
import NoteAvatar from "./NoteAvatar"
import Composer from "./Composer"
import { useEffect, useRef, useState } from "react"
import { ArrowUpDown, Pin, MessagesSquare } from "lucide-react"
import { useInView } from "react-intersection-observer"
import { supabase } from "../../shared/supabase"
import "./Guestbook.css"

const batchSize = 30
const date = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric" })

export default function Guestbook() {
  const { ref, inView } = useInView({ rootMargin: "350px", triggerOnce: true })
  const intro = useReveal()
  const feed = useReveal()
  const list = useRef(null)
  const [notes, setNotes] = useState([])
  const [total, setTotal] = useState(null)
  const [oldest, setOldest] = useState(false)
  const [offset, setOffset] = useState(0)
  const loaded = useRef(0)
  const [revision, setRevision] = useState(0)
  const [state, setState] = useState("loading")
  const [posted, setPosted] = useState(false)
  useEffect(() => {
    if (!posted) return
    const timer = setTimeout(() => setPosted(false), 5000)
    return () => clearTimeout(timer)
  }, [posted])

  function refresh() {
    setOffset(0)
    setRevision((value) => value + 1)
  }

  useEffect(() => {
    if (!inView) return
    const channel = supabase
      .channel("guestbook")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "portfolio_comments",
        },
        refresh,
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [inView])

  useEffect(() => {
    if (!inView) return
    const controller = new AbortController()
    // Refresh the visible history on realtime changes without losing scroll position.
    const end = offset ? offset + batchSize : Math.max(batchSize, loaded.current)
    setState("loading")
    supabase
      .from("portfolio_comments")
      .select("id, user_name, profile_image, content, created_at, is_pinned", { count: "exact" })
      .order("is_pinned", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: oldest })
      .order("id", { ascending: oldest })
      .range(offset, end - 1)
      .abortSignal(controller.signal)
      .then(({ data, count, error }) => {
        if (controller.signal.aborted) return
        if (error) return setState("error")
        loaded.current = offset + data.length
        setNotes((previous) => (offset ? [...previous.slice(0, offset), ...data] : data))
        setTotal(count)
        setState("ready")
      })
    return () => controller.abort()
  }, [inView, offset, revision, oldest])

  function resetOrder(next) {
    list.current.scrollTop = 0
    if (oldest !== next) {
      loaded.current = 0
      setNotes([])
      setState("loading")
      setOldest(next)
    }
    refresh()
  }

  function handleScroll({ currentTarget }) {
    const { scrollHeight, scrollTop, clientHeight } = currentTarget
    if (state === "ready" && notes.length < total && scrollHeight - scrollTop - clientHeight < 350) {
      setOffset(notes.length)
    }
  }

  return (
    <section ref={ref} className="guestbook" aria-labelledby="guest-title">
      <div className="guest-glass">
        <div {...intro} className="guest-intro">
          <header className="guest-heading">
            <div className="contact-kicker">
              05 <span /> Community
            </div>
            <h3 id="guest-title">
              Guestbook<span>.</span>
              <svg aria-hidden="true" viewBox="0 0 170 24" fill="none">
                <path
                  pathLength="1"
                  d="M3 20Q67 2 157 7Q101 10 66 20"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </h3>
            <p>Leave a note for me and the next visitor.</p>
          </header>
          <div className="post-wrap">
            <Composer
              onPosted={() => {
                resetOrder(false)
                setPosted(true)
              }}
            />
            {posted && (
              <p className="guest-thanks" role="status">
                Thanks for signing the guestbook!
              </p>
            )}
          </div>
        </div>
        <div {...feed} className="guest-feed">
          <div className="guest-toolbar">
            <div className="guest-count" role="status">
              <MessagesSquare size={20} />
              Visitor notes {total !== null && <span>{total}</span>}
            </div>
            <button
              type="button"
              onClick={() => resetOrder(!oldest)}
              title={oldest ? "Show newest first" : "Show oldest first"}
            >
              <ArrowUpDown size={15} /> {oldest ? "Oldest first" : "Newest first"}
            </button>
          </div>
          <div
            className="guest-list"
            ref={list}
            onScroll={handleScroll}
            aria-busy={state === "loading"}
            tabIndex={0}
            aria-label="Guestbook comments"
          >
            {notes.map((note, index) => (
              <article
                key={note.id}
                className={note.is_pinned ? "guest-pinned" : ""}
                style={{ "--note-delay": Math.min(index, 4) * 80 + "ms" }}
              >
                <NoteAvatar src={note.profile_image} name={note.user_name || "Guest"} />
                <div className="guest-byline">
                  <h4>{note.user_name || "Guest"}</h4>
                  {note.is_pinned && (
                    <span className="guest-pin">
                      <Pin size={13} /> Pinned
                    </span>
                  )}
                  <time dateTime={note.created_at}>{date.format(new Date(note.created_at))}</time>
                </div>
                <p>{note.content}</p>
              </article>
            ))}
            {state === "error" && (
              <button onClick={() => setRevision((value) => value + 1)}>Could not load comments. Retry</button>
            )}
            {state === "loading" && <Skeleton kind="notes" count={notes.length ? 1 : 4} />}
            {!total && state === "ready" && <p>Be the first to comment.</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
