import PropTypes from "prop-types"
import { useLocation } from "react-router-dom"
import "./Skeleton.css"

const repeat = (length, render) => Array.from({ length }, (_, i) => render(i))

function Tile({ kind, index }) {
  const short = kind === "tech-stack" || kind === "list"
  const comment = kind === "comments" || kind === "notes"
  const certificate = kind === "certificates"
  return (
    <div className="sk-tile sk-shine" aria-hidden="true">
      {short || comment ? <i className="sk-face" /> : <div className="sk-picture" />}
      <div className="sk-copy">
        <i className="sk-name" style={{ width: ["62%", "47%", "71%"][index % 3] }} />
        {!short && !certificate && (
          <>
            <i />
            <i style={{ width: ["78%", "63%", "86%"][index % 3] }} />
          </>
        )}
        {kind === "projects" && (
          <div className="sk-tags">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
      {kind !== "notes" && (
        <div className="sk-controls">
          <i />
          <i />
        </div>
      )}
    </div>
  )
}
Tile.propTypes = { kind: PropTypes.string, index: PropTypes.number }

export function Skeleton({ kind = "projects", count, admin = false }) {
  const amount = count ?? ({ "tech-stack": 12, notes: 4, comments: 7, list: 6 }[kind] || 6)
  return (
    <div className={`sk-grid sk-${kind} ${admin ? "sk-admin" : ""}`} role="status">
      <span className="sr-only">Loading {kind.replace("-", " ")}</span>
      {repeat(amount, (i) => (
        <Tile kind={kind} index={i} key={i} />
      ))}
    </div>
  )
}
Skeleton.propTypes = { kind: PropTypes.string, count: PropTypes.number, admin: PropTypes.bool }

export function IconSkeleton() {
  return (
    <div className="sk-icons sk-shine" role="status">
      <span className="sr-only">Loading icons</span>
      {repeat(12, (i) => (
        <i key={i} />
      ))}
    </div>
  )
}

export function CountSkeleton() {
  return <span aria-label="Loading count" role="status" className="sk-count sk-shine" />
}

export default function LoadingScreen({ page = "portfolio" }) {
  const { pathname } = useLocation()
  const admin = page === "dashboard"
  const tab = pathname.split("/")[2]
  const kind = ["tech-stack", "comments", "certificates"].includes(tab) ? tab : "projects"
  return (
    <div className={`sk-screen sk-screen-${page}`} role="status">
      <span className="sr-only">Loading {page}</span>
      {admin && (
        <div className="sk-side sk-shine">
          {repeat(6, (i) => (
            <i key={i} />
          ))}
        </div>
      )}
      <div className="sk-main" aria-hidden="true">
        <div className="sk-header sk-shine">
          <i />
          {page !== "project" && <i />}
          <i />
        </div>
        {page === "project" ? (
          <>
            <div className="sk-project-hero">
              <div className="sk-copy sk-shine">
                {repeat(8, (i) => <i key={i} />)}
              </div>
              <div className="sk-picture sk-shine" />
            </div>
            <i className="sk-tools sk-shine" />
          </>
        ) : page === "about" ? (
          <div className="sk-profile sk-shine">
            <div className="sk-picture" />
            <div>
              {repeat(6, (i) => (
                <i key={i} />
              ))}
            </div>
          </div>
        ) : page === "missing" ? null : admin && tab === "insights" ? (
          <div className="sk-report sk-shine">
            {repeat(12, (i) => (
              <i key={i} style={{ height: 30 + ((i * 17) % 61) + "%" }} />
            ))}
          </div>
        ) : (
          <Skeleton kind={kind} admin={admin} />
        )}
      </div>
    </div>
  )
}
LoadingScreen.propTypes = { page: PropTypes.string }
