import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { RefreshCw, ArrowUpRight, CalendarDays, Info } from "lucide-react"
import { toSlug } from "../../portfolio/slug"
import "./Insights.css"

import ReportSkeleton from "./ReportSkeleton"
import { dayKey, stamp, label, count, DAY, dateAt, preset, report } from "./report"
export default function Insights() {
  const [data, setData] = useState(null)
  const [range, setRange] = useState(() => preset(7))
  const [draft, setDraft] = useState(null)
  const today = dayKey.format(Date.now())
  const valid =
    draft?.start && draft?.end && draft.start <= draft.end && draft.end <= today && draft.start >= "0001-01-01"
  function apply(e) {
    e.preventDefault()
    if (valid) {
      setRange(draft)
      setDraft(null)
    }
  }
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState("loading")
  useEffect(() => {
    const controller = new AbortController()
    setState("loading")
    report(controller.signal, range)
      .then((next) => {
        if (!controller.signal.aborted) {
          setData(next)
          setState("ready")
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("error")
      })
    return () => controller.abort()
  }, [attempt, range])
  const start = data?.start || range.start
  const end = data?.end || range.end
  const length = 1 + Math.round((Date.parse(end) - Date.parse(start)) / DAY)
  const step = Math.ceil(length / 31)
  const days = Array.from({ length: Math.ceil(length / step) }, (_, i) => dateAt(start, i * step))
  const series = new Map(days.map((day) => [day, 0]))
  const periodLabel = start === end ? start : start + " – " + end
  const pages = new Map()
  let total = 0,
    projectViews = 0
  for (const row of data?.views || []) {
    if (row.day < start || row.day > end) continue
    const bucket = days[Math.floor((Date.parse(row.day) - Date.parse(start)) / (DAY * step))]
    series.set(bucket, series.get(bucket) + row.views)
    total += row.views
    if (row.page.startsWith("project:")) {
      const id = Number(row.page.slice(8))
      pages.set(id, (pages.get(id) || 0) + row.views)
      projectViews += row.views
    }
  }
  const top = Array.from(pages, ([id, views]) => ({ project: data.projects.find((p) => p.id === id), views }))
    .filter((r) => r.project)
    .sort((a, b) => b.views - a.views)
    .slice(0, 5)
  const peak = Math.max(1, ...series.values())
  return (
    <div className="studio-page insights">
      <header>
        <div>
          <small>OVERVIEW / JAKARTA TIME</small>
          <h1>Insights</h1>
        </div>
        <div className="insights-filters">
          {[7, 14, 30].map((n) => (
            <button
              className="studio-btn"
              key={n}
              aria-pressed={range.size === n && !draft}
              onClick={() => {
                setRange(preset(n))
                setDraft(null)
              }}
            >
              {n} days
            </button>
          ))}
          <button
            className="studio-btn"
            aria-expanded={!!draft}
            aria-pressed={!!draft || !range.size}
            onClick={() => setDraft(draft ? null : { start: range.start, end: range.end })}
          >
            <CalendarDays size={15} /> Custom
          </button>
          <button
            className="studio-btn"
            aria-label="Refresh report"
            disabled={state === "loading"}
            onClick={() => (range.size ? setRange(preset(range.size)) : setAttempt(attempt + 1))}
          >
            <RefreshCw size={16} className={state === "loading" ? "motion-safe:animate-spin" : ""} />
          </button>
        </div>
      </header>
      {draft && (
        <form className="custom-period" onSubmit={apply}>
          <label>
            From
            <input
              type="date"
              required
              max={today}
              value={draft.start}
              onChange={(e) => setDraft({ ...draft, start: e.target.value })}
            />
          </label>
          <label>
            To
            <input
              type="date"
              required
              min={draft.start}
              max={today}
              value={draft.end}
              onChange={(e) => setDraft({ ...draft, end: e.target.value })}
            />
          </label>
          <button className="studio-btn primary" disabled={!valid}>
            Apply dates
          </button>
          {!valid && <p role="alert">Choose a valid date range ending today or earlier.</p>}
        </form>
      )}
      {state === "error" && <p role="alert">Could not refresh the report. Try again.</p>}
      {state === "loading" &&
        (data && data.start === range.start && data.end === range.end ? (
          <span className="sr-only" role="status">
            Refreshing insights
          </span>
        ) : (
          <ReportSkeleton />
        ))}
      {data && data.start === range.start && data.end === range.end && (
        <>
          <section className="view-panel">
            <div className="period-caption">
              {periodLabel} · {step === 1 ? "Daily views" : step + "-day groups"}
            </div>
            <div className="totals">
              {[
                ["Page views", total],
                ["Project views", projectViews],
                [
                  end === today ? "Views today" : "Daily average",
                  end === today
                    ? data.views.reduce((sum, row) => sum + (row.day === today ? row.views : 0), 0)
                    : Number((total / length).toFixed(1)),
                ],
              ].map(([title, value]) => (
                <div key={title}>
                  {title}
                  <strong>{count(value)}</strong>
                </div>
              ))}
            </div>
            {total ? (
              <div className="view-chart">
                {days.map((day, i) => {
                  const tooltip =
                    step === 1
                      ? label(day)
                      : label(day) + " – " + label(i === days.length - 1 ? end : dateAt(day, step - 1))
                  return (
                    <div key={day} tabIndex={0} aria-label={tooltip + ", " + series.get(day) + " views"}>
                      <span>
                        {tooltip} · {count(series.get(day))}
                      </span>
                      <i
                        style={{
                          height: series.get(day) ? Math.max(2, (series.get(day) / peak) * 100) + "%" : "0",
                        }}
                      />
                      {(i === 0 || i === days.length - 1 || (days.length > 3 && i === Math.floor(days.length / 2))) && (
                        <time>{label(i === days.length - 1 ? end : day)}</time>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="no-views">No views recorded for this period. Only visits to ekizr.com count.</p>
            )}
            <div className="view-note">
              <Info size={16} />
              <p>
                Views count after 3 seconds in a visible tab. Refreshing or reopening the same page in the same browser
                within 30 minutes counts once. These are estimated page views. Bots, cleared storage and blocked
                requests can affect totals.
              </p>
            </div>
          </section>
          <div className="report-halves">
            <section>
              <h2>Top projects</h2>
              <p className="studio-help">Project page views · {periodLabel}</p>
              {!top.length && <p className="no-views">No project views in this period.</p>}
              {top.map(({ project, views }) => (
                <Link key={project.id} to={"/project/" + toSlug(project.Title)}>
                  <ArrowUpRight size={17} />
                  {project.Title}
                  <b>{count(views)}</b>
                </Link>
              ))}
            </section>
            <section>
              <h2>Recent activity</h2>
              <p className="studio-help">Latest publications and guestbook notes</p>
              {data.activity.map(({ id, title, icon: Icon, to, created_at }) => (
                <Link key={to + id} to={"/dashboard/" + to}>
                  <Icon size={17} />
                  {title}
                  <time>{stamp.format(new Date(created_at))}</time>
                </Link>
              ))}
              {!data.activity.length && <p className="no-views">No recent activity.</p>}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
