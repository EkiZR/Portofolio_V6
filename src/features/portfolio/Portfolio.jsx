import useReveal from "../../shared/useReveal"
import { Skeleton } from "../../shared/ui/LoadingScreen"
import { lazy, Suspense, useState, useSyncExternalStore } from "react"
import PropTypes from "prop-types"
import { LayoutGrid, List, Search, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import PortfolioTabs from "./PortfolioTabs"
import SwipePanels from "./SwipePanels"
import CardProject from "./CardProject"
import { presentProject } from "./projects"
import { usePublished } from "../../shared/useCollection"
import { stackIcons } from "./stack"
import "./Portfolio.css"
import "./PortfolioTabs.css"

const Certificates = lazy(() => import("./Certificate"))
const TechStackIcon = lazy(() => import("./TechStackIcon"))

const skeletonKinds = ["projects", "certificates", "tech-stack"]
const tabs = ["Projects", "Certificates", "Tech stack"]
const mobileQuery = "(max-width: 800px)"
function subscribe(callback) {
  const media = window.matchMedia(mobileQuery)
  media.addEventListener("change", callback)
  return () => media.removeEventListener("change", callback)
}
const isMobile = () => window.matchMedia(mobileQuery).matches

function Collection({ rows, tab, query, compact, clear, iconFor }) {
  const mobile = useSyncExternalStore(subscribe, isMobile, () => false)
  const [page, setPage] = useState(1)
  const [expanded, setExpanded] = useState(false)
  const search = query.trim().toLowerCase()
  const results = tab === 0 ? rows
    .map((row, i) => ({ ...presentProject(row), number: i + 1 }))
    .filter((p) => [p.Title, ...p.TechStack].join(" ").toLowerCase().includes(search)) : rows
  if (!results.length)
    return (
      <p className="folio-state" role="status">
        No matching projects. <button onClick={clear}>Clear search</button>
      </p>
    )

  const size = tab === 2 ? 10 : tab === 0 && compact ? 7 : 4
  const pages = Math.ceil(results.length / size)
  const current = Math.min(page, pages)
  const start = mobile ? (current - 1) * size : 0
  const showMore = !mobile && tab === 0 && !compact && !search && results.length > 6
  const end = mobile ? start + size : showMore && !expanded ? 6 : results.length
  const visible = results.slice(start, end)

  function navigate(next) {
    setPage(next)
    const active = document.getElementById("work-tab-" + tab)
    active.focus({ preventScroll: true })
    active.closest(".work-toolbar").scrollIntoView({
      block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  return (
    <>
      {tab === 0 && (
        <div className={compact ? "work-list" : "work-gallery"}>
          {visible.map((project, index) => (
            <CardProject position={index} iconFor={iconFor} key={project.id} project={project} number={project.number} compact={compact} />
          ))}
        </div>
      )}
      {tab === 1 && <Certificates rows={rows} start={start} end={end} />}
      {tab === 2 && (
        <ul className="folio-tools">
          {visible.map((tool) => <TechStackIcon key={tool.id} {...tool} />)}
        </ul>
      )}
      {showMore && (
        <button className="work-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Show fewer" : `Show ${results.length - visible.length} more projects`} <ChevronDown size={16} />
        </button>
      )}
      {mobile && pages > 1 && (
        <nav className="work-pages" aria-label={tabs[tab] + " pagination"}>
          <button type="button" disabled={current === 1} aria-label="Previous page" onClick={() => navigate(current - 1)}>
            <ChevronLeft size={18} />
          </button>
          <span aria-live="polite">Page <b>{current}</b> of {pages}</span>
          <button type="button" disabled={current === pages} aria-label="Next page" onClick={() => navigate(current + 1)}>
            <ChevronRight size={18} />
          </button>
        </nav>
      )}
    </>
  )
}
Collection.propTypes = {
  tab: PropTypes.number.isRequired,
  iconFor: PropTypes.func,
  compact: PropTypes.bool.isRequired,
  query: PropTypes.string.isRequired,
  clear: PropTypes.func.isRequired,
  rows: PropTypes.array.isRequired,
}

export default function Portfolio({ projects, certificates, value, setValue }) {
  const reveal = useReveal({ portfolio: true })
  const [compact, setCompact] = useState(false)
  const [query, setQuery] = useState("")
  const stack = usePublished("tech_stacks")
  const collections = [projects, certificates, stack]

  return (
    <section id="Portofolio" lang="en" className="folio px-[5%] lg:px-[7%]" tabIndex={-1}>
      <div className="mx-auto max-w-[1440px]">
        <header {...reveal} className="folio-header">
          <h2 aria-label="Portfolio" className="folio-title">
            {Array.from("Portfolio.", (letter, index) => (
              <span aria-hidden="true" key={index} style={{ "--letter": index }}>{letter}</span>
            ))}
          </h2>
          <div className="work-toolbar">
            <PortfolioTabs value={value} setValue={setValue} collections={collections} tabs={tabs} />
            {value === 0 && (
              <div className="work-controls">
                <label>
                  <Search size={17} />
                  <input
                    type="search"
                    aria-label="Search by project or technology"
                    placeholder="Search work"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <div role="group" aria-label="Project layout">
                  <button
                    type="button"
                    aria-label="Gallery view"
                    aria-pressed={!compact}
                    onClick={() => setCompact(false)}
                  >
                    <LayoutGrid size={18} />
                  </button>
                  <button type="button" aria-label="List view" aria-pressed={compact} onClick={() => setCompact(true)}>
                    <List size={21} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>
        <SwipePanels value={value} setValue={setValue}>
          {collections.map(({ rows, error, retry }, i) => (
            <div key={i} id={`work-panel-${i}`} role="tabpanel" aria-labelledby={`work-tab-${i}`} hidden={value !== i}>
              {value === i && (
                <>
                  {error && !rows?.length && (
                    <p className="folio-state" role="status">
                      Couldn’t refresh {tabs[i].toLowerCase()}. <button onClick={retry}>Retry</button>
                    </p>
                  )}
                  {!rows && !error && <Skeleton kind={i === 0 && compact ? "list" : skeletonKinds[i]} />}
                  {rows?.length === 0 && <p className="folio-state">Nothing published yet.</p>}
                  {rows?.length > 0 && (
                    <Suspense fallback={<Skeleton kind={skeletonKinds[i]} />}>
                      <Collection
                        key={i === 0 ? JSON.stringify([query, compact]) : i}
                        tab={i}
                        rows={rows}
                        compact={compact}
                        query={query}
                        clear={() => setQuery("")}
                        iconFor={stackIcons(stack.rows)}
                      />
                    </Suspense>
                  )}
                </>
              )}
            </div>
          ))}
        </SwipePanels>
      </div>
    </section>
  )
}
Portfolio.propTypes = {
  projects: PropTypes.object.isRequired,
  certificates: PropTypes.object.isRequired,
  value: PropTypes.number.isRequired,
  setValue: PropTypes.func.isRequired,
}
