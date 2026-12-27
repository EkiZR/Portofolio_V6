import { useEffect, useRef, useState } from "react"
import PropTypes from "prop-types"
import { ArrowUpRight, Award, ChevronLeft, ChevronRight, Maximize2, Minimize2, Minus, Plus, X } from "lucide-react"
import useReveal from "../../shared/useReveal"
import { name } from "../../shared/seo/site"
import ProjectImage from "./ProjectImage"
import "./Certificate.css"

// The public collection only stores id and Img. Match the printed details by
// stable record id so adding or reordering certificates cannot shift the titles.
const dicoding = {
  9: ["AI Fundamentals", "13 Jan 2026", "13 Jan 2029", "53XEKR8RVXRN"],
  8: ["Introduction to Programming Logic (Programming Logic 101)", "09 Aug 2023", "09 Aug 2026", "07Z6V6V3MXQR"],
  7: ["Programming Fundamentals for Aspiring Software Developers", "01 Aug 2023", "01 Aug 2026", "53XENGQKYXRN"],
  6: ["Web Development Fundamentals", "11 Nov 2023", "11 Nov 2026", "EYX40RQOOPDL"],
  5: ["Front-End Web Development for Beginners", "12 Dec 2023", "12 Dec 2026", "JLX12D995Z72"],
  4: ["Building Web Applications with React", "23 Dec 2023", "23 Dec 2026", "1OP8N0771XQK"],
  3: ["Data Visualization Fundamentals", "20 Aug 2023", "20 Aug 2026", "NVP7ORO7RPR0"],
  2: ["JavaScript Fundamentals", "02 Dec 2023", "02 Dec 2026", "0LZ02DYJ0X65"],
}

const number = n => String(n).padStart(2, "0")
const rowType = PropTypes.shape({ id: PropTypes.number.isRequired, Img: PropTypes.string })

function CertificateCard({ row, title, onOpen }) {
  const reveal = useReveal({ portfolio: true })
  const issued = dicoding[row.id]?.[1]
  return (
    <button {...reveal} className="folio-certificate" type="button" onClick={onOpen}
      aria-haspopup="dialog" aria-label={`View details: ${title}`}>
      <span className="cert-preview">
        <ProjectImage src={row.Img} title={title} />
        <span className="cert-hint"><Maximize2 size={14} /> View details</span>
      </span>
      <span className="cert-caption">
        <span className="cert-issuer"><Award size={16} /> {issued ? "Dicoding" : "Certificate"}</span>
        <span className="cert-date">{issued}</span>
      </span>
      <span className="cert-name">
        <strong>{title}</strong>
        <ArrowUpRight size={19} aria-hidden="true" />
      </span>
    </button>
  )
}
CertificateCard.propTypes = { row: rowType.isRequired, title: PropTypes.string.isRequired, onOpen: PropTypes.func.isRequired }

function CertificateView({ row, title, expanded, setExpanded }) {
  const [zoom, setZoom] = useState(1)
  const viewer = useRef(null)
  const [, issued, expires, code] = dicoding[row.id] ?? []

  useEffect(() => {
    function syncFullscreen() {
      setExpanded(document.fullscreenElement === viewer.current)
    }
    document.addEventListener("fullscreenchange", syncFullscreen)
    return () => document.removeEventListener("fullscreenchange", syncFullscreen)
  }, [setExpanded])

  async function toggleFullscreen() {
    if (expanded) {
      if (document.fullscreenElement === viewer.current) await document.exitFullscreen()
      setExpanded(false)
      return
    }
    // Keep the viewport-filling layout on browsers without element fullscreen.
    setExpanded(true)
    if (document.fullscreenEnabled) {
      try {
        await viewer.current.requestFullscreen()
      } catch {
        // Embedded browsers may deny native fullscreen.
      }
    }
  }

  return (
    <div className="cert-content">
      <div className="cert-viewer" ref={viewer}>
        <div className="cert-scroll" tabIndex={0} role="region" aria-label="Certificate image">
          <div className="cert-paper" style={{ "--zoom": zoom }}>
            <ProjectImage src={row.Img} title={title} />
          </div>
        </div>
        <div className="cert-zoom">
          <button type="button" aria-label="Zoom out" disabled={zoom === 1} onClick={() => setZoom(zoom - .5)}>
            <Minus size={17} />
          </button>
          <button type="button" aria-label="Reset zoom" onClick={() => setZoom(1)}>{zoom * 100}%</button>
          <button type="button" aria-label="Zoom in" disabled={zoom === 3} onClick={() => setZoom(zoom + .5)}>
            <Plus size={17} />
          </button>
          <button type="button" className="cert-fullscreen" onClick={toggleFullscreen}>
            {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            {expanded ? "Exit full screen" : "Full screen"}
          </button>
        </div>
      </div>
      <div className="cert-details">
        {code && <span className="cert-issuer"><Award size={18} /> Dicoding Indonesia</span>}
        <h3 id="certificate-title">{title}</h3>
        {code && (
          <>
            <dl>
              <div><dt>Issued to</dt><dd>{name}</dd></div>
              <div><dt>Issued</dt><dd>{issued}</dd></div>
              <div><dt>Valid until</dt><dd>{expires}</dd></div>
              <div><dt>Credential ID</dt><dd>{code}</dd></div>
            </dl>
            <a href={`https://www.dicoding.com/certificates/${code}`} target="_blank" rel="noopener noreferrer">
              View on Dicoding <ArrowUpRight size={18} />
            </a>
          </>
        )}
      </div>
    </div>
  )
}
CertificateView.propTypes = {
  row: rowType.isRequired,
  title: PropTypes.string.isRequired,
  expanded: PropTypes.bool.isRequired,
  setExpanded: PropTypes.func.isRequired,
}

export default function Certificates({ rows, start = 0, end }) {
  const dialog = useRef(null)
  const [selected, setSelected] = useState(null)
  const [expanded, setExpanded] = useState(false)
  const index = Math.max(0, rows.findIndex(row => row.id === selected))
  const current = rows[index]
  const titleAt = i => dicoding[rows[i].id]?.[0] ?? `Certificate ${number(i + 1)}`
  const step = delta => setSelected(rows[(index + delta + rows.length) % rows.length].id)

  return (
    <>
      <div className="folio-certs">
        {rows.slice(start, end).map((row, i) => (
          <CertificateCard key={row.id} row={row} title={titleAt(start + i)} onOpen={() => {
            setSelected(row.id)
            dialog.current.showModal()
          }} />
        ))}
      </div>
      <dialog ref={dialog} className="cert-dialog" aria-labelledby="certificate-title" data-expanded={expanded}
        onCancel={event => {
          if (!expanded) return
          event.preventDefault()
          if (document.fullscreenElement) document.exitFullscreen()
          setExpanded(false)
        }}
        onClose={() => {
          setSelected(null)
          setExpanded(false)
        }}
        onTouchStart={event => event.stopPropagation()}
        onTouchEnd={event => event.stopPropagation()}
        onKeyDown={event => {
          if (expanded || event.target.closest(".cert-scroll")) return
          if (event.key === "ArrowRight") step(1)
          if (event.key === "ArrowLeft") step(-1)
        }}
        onClick={event => { if (event.target === event.currentTarget) dialog.current.close() }}>
        <header>
          <span aria-live="polite">Certificate <b>{number(index + 1)}</b> / {number(rows.length)}</span>
          {rows.length > 1 && (
            <>
              <button type="button" aria-label="Previous certificate" onClick={() => step(-1)}><ChevronLeft /></button>
              <button type="button" aria-label="Next certificate" onClick={() => step(1)}><ChevronRight /></button>
            </>
          )}
          <button type="button" aria-label="Close certificate" onClick={() => dialog.current.close()}><X /></button>
        </header>
        {selected !== null && (
          <CertificateView key={current.id} row={current} title={titleAt(index)}
            expanded={expanded} setExpanded={setExpanded} />
        )}
      </dialog>
    </>
  )
}
Certificates.propTypes = { start: PropTypes.number, end: PropTypes.number, rows: PropTypes.arrayOf(rowType).isRequired }
