import { useEffect, useRef, useState } from "react"
import PropTypes from "prop-types"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, GitBranch, Github, MousePointer2, Play, Star } from "lucide-react"
import Welcome from "./welcome/Welcome"
import { useMotion } from "./useMotion"
import { useGitHubStats } from "./useGitHubStats"
import { name } from "../../shared/seo/site"
import { presentProject } from "../portfolio/projects"
import ProjectImage from "../portfolio/ProjectImage"
import "./CodeTerminal.css"

const number = n => String(n).padStart(2, "0")

const CODE_LINES = [
  { indent: 0, text: "const developer = {", color: "#e2e8f0" },
  { indent: 1, text: `name: "${name}",`, color: "#a1e3cf", identity: true },
  { indent: 1, text: 'role: "Web Developer",', color: "#a1e3cf" },
  { indent: 1, text: 'stack: ["React", "Node.js", "JavaScript"],', color: "#63dcb2" },
  { indent: 1, text: 'principle: "Leveraging AI as a professional tool, not a replacement.",', color: "#94c0b5" },
  { indent: 1, text: 'focus: "building engaging websites",', color: "#f0c060" },
  { indent: 1, text: "build: () => {", color: "#e2e8f0" },
  { indent: 2, text: 'return "interactive digital experiences";', color: "#36d6a1" },
  { indent: 1, text: "}", color: "#e2e8f0" },
  { indent: 0, text: "}", color: "#e2e8f0" },
]
const source = CODE_LINES.map(({ indent, text }) => "  ".repeat(indent) + text).join("\n")
const replayLines = [6, 8, 3]

function Developer({ visible, playing }) {
  const [edit, setEdit] = useState(null)
  const [hovered, setHovered] = useState(null)
  const scanning = playing && visible === CODE_LINES.length
  const active = scanning && hovered === null ? edit : null
  const current = scanning ? hovered ?? active?.line ?? visible : visible
  const entry = CODE_LINES[current - 1]
  const column = entry ? entry.indent * 2 + (active?.length ?? entry.text.length) + 1 : 1

  // Replay just the quoted value. Keep the hidden suffix in flow for wrapping and copying.
  useEffect(() => {
    if (!scanning || hovered !== null) return
    let timer
    let next = 0
    function replay() {
      const line = replayLines[next]
      next = (next + 1) % replayLines.length
      const { text } = CODE_LINES[line - 1]
      const start = text.indexOf('"') + 1
      let length = text.length
      function type() {
        setEdit({ line, length: ++length })
        timer = length === text.length ? setTimeout(replay, 4200) : setTimeout(type, 48)
      }
      function erase() {
        setEdit({ line, length: --length })
        timer = length === start ? setTimeout(type, 170) : setTimeout(erase, 20)
      }
      setEdit({ line, length })
      timer = setTimeout(erase, 320)
    }
    timer = setTimeout(replay, 3200)
    return () => {
      clearTimeout(timer)
      setEdit(null)
    }
  }, [scanning, hovered])

  return (
    <>
      <code className="ide-code" aria-label="developer.js" onPointerLeave={() => setHovered(null)}>
        {CODE_LINES.map(({ indent, text, color, identity }, index) => (
          <span
            key={index}
            className="ide-line"
            data-current={index === current - 1 && (hovered !== null || active !== null)}
            data-written={index < visible}
            onPointerEnter={event => {
              if (scanning && event.pointerType === "mouse") setHovered(index + 1)
            }}
          >
            <span className="ide-number" aria-hidden="true">{index + 1}</span>
            <span className="ide-source" style={{ color, paddingLeft: indent * 1.5 + "em" }}>
              {identity ? <>name: &quot;<span className="ide-name">{name}</span>&quot;,</> :
                active?.line === index + 1 ? (
                  <>
                    {text.slice(0, active.length)}
                    <span className="ide-tail">{text.slice(active.length)}</span>
                  </>
                ) : text}
            </span>
          </span>
        ))}
      </code>
      <div className="ide-footer">
        <span><GitBranch size={12} /> main</span>
        <span>Ln {current}, Col {column}</span>
        <span><i /> Live</span>
        <span>JavaScript</span>
      </div>
    </>
  )
}

Developer.propTypes = { visible: PropTypes.number.isRequired, playing: PropTypes.bool.isRequired }

function CopyCode() {
  const [feedback, setFeedback] = useState("")
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(""), 2000)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copy(event) {
    const frame = event.currentTarget.closest(".ide-panel")
    try {
      await navigator.clipboard.writeText(source)
      setFeedback("Copied")
    } catch {
      const selection = window.getSelection()
      selection?.selectAllChildren(frame.querySelector(".ide-code"))
      setFeedback("Copy manually")
    }
  }

  return (
    <button type="button" className="ide-copy" aria-label="Copy code" title="Copy code" onClick={copy}>
      {feedback === "Copied" ? <Check size={16} /> : <Copy size={16} />}
      <span role="status">{feedback}</span>
    </button>
  )
}

function LatestWork({ projects }) {
  const [selected, setSelected] = useState(null)
  const touch = useRef(null)
  // The public catalog is ordered by descending project ID, independent of search and tabs.
  const items = projects.rows?.slice(0, 3).map(presentProject)
  if (!items?.length) {
    return (
      <div className="showcase-state" role="status">
        {projects.error ? <button onClick={projects.retry}>Retry loading projects</button>
          : items ? "No projects published yet." : "Loading projects…"}
      </div>
    )
  }
  const index = Math.max(0, items.findIndex(item => item.id === selected))
  const current = items[index]
  const step = direction => setSelected(items[(index + direction + items.length) % items.length].id)

  function swipeEnd(event) {
    const start = touch.current
    touch.current = null
    if (!start || event.touches.length) return
    const end = event.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5) {
      step(dx < 0 ? 1 : -1)
    }
  }

  return (
    <section
      className="showcase-work"
      aria-label="Latest projects"
      aria-roledescription="carousel"
      onKeyDown={event => {
        if (event.key === "ArrowRight") step(1)
        if (event.key === "ArrowLeft") step(-1)
      }}
    >
      <div
        className="showcase-track"
        onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null }}
        onTouchEnd={swipeEnd}
        onTouchCancel={() => { touch.current = null }}
      >
        {items.map((item, i) => {
          const active = i === index
          const next = (index + 1) % items.length === i
          return (
            <div key={item.id} className="showcase-shot" data-side={active ? "center" : next ? "right" : "left"}>
              <ProjectImage src={item.Img} title={item.Title} />
              {active ? (
                <Link to={`/project/${item.slug}`} aria-label={`Open ${item.Title}`} />
              ) : (
                <button type="button" aria-label={`Preview ${item.Title}`} onClick={() => setSelected(item.id)} />
              )}
            </div>
          )
        })}
      </div>
      <div className="showcase-info" aria-live="polite" aria-atomic="true">
        <Link key={current.id} to={`/project/${current.slug}`}>
          <span>{current.Title}</span><ArrowUpRight aria-hidden="true" />
        </Link>
        <p>{current.TechStack.slice(0, 3).join("  /  ")}</p>
      </div>
      <div className="showcase-controls">
        <span>{number(index + 1)}</span>
        <div className="showcase-meter" aria-hidden="true">
          <i style={{ width: 100 / items.length + "%", transform: `translateX(${index * 100}%)` }} />
        </div>
        <span>{number(items.length)}</span>
        {items.length > 1 && (
          <>
            <button type="button" aria-label="Previous project" onClick={() => step(-1)}><ArrowLeft /></button>
            <button type="button" aria-label="Next project" onClick={() => step(1)}><ArrowRight /></button>
          </>
        )}
      </div>
    </section>
  )
}

function trackPointer(event) {
  if (event.pointerType !== "mouse") return
  const stage = event.currentTarget
  const box = stage.getBoundingClientRect()
  const x = (event.clientX - box.left) / box.width
  const y = (event.clientY - box.top) / box.height
  stage.style.setProperty("--light-x", x * 100 + "%")
  stage.style.setProperty("--light-y", y * 100 + "%")
  const pitch = (0.5 - y) * 5
  const yaw = (x - 0.5) * 7
  stage.style.setProperty("--tilt", [pitch, yaw, 0, Math.hypot(pitch, yaw) + "deg"].join(" "))
}

export default function CodeTerminal({ projects, ready, onReady }) {
  const [work, setWork] = useState(false)
  const [visited, setVisited] = useState(false)
  const [written, setWritten] = useState(0)
  const stats = useGitHubStats(work)
  const { ref, playing, reduced } = useMotion()
  const visible = reduced ? CODE_LINES.length : written

  // Start when the opening reveals the editor or it scrolls into view.
  useEffect(() => {
    if (!ready || !playing || written >= CODE_LINES.length) return
    const timer = setTimeout(() => setWritten(n => n + 1), written ? 260 : 50)
    return () => clearTimeout(timer)
  }, [ready, playing, written])

  return (
    <div ref={ref} className="ide-stage" lang="en" translate="no" data-playing={ready && playing}
      onPointerMove={ready && playing && !work ? trackPointer : undefined} data-work={work}>
      <Welcome onReady={onReady} onWrite={setWritten} lines={CODE_LINES.length} />
      <div className="ide-panel">
        <header className="ide-header">
          <span className="ide-controls" aria-hidden="true"><i /><i /><i /></span>
          <span className="ide-title">{work ? "Latest Project" : "developer.js"}</span>
          <span className="ide-status"><i /> status</span>
        </header>
        <div className="showcase-nav" role="group" aria-label="Developer and latest projects">
          <button type="button" aria-pressed={!work} onClick={() => setWork(false)}>
            <i aria-hidden="true" />developer.js
          </button>
          <button type="button" aria-pressed={work} onClick={() => {
            setWritten(CODE_LINES.length)
            setVisited(true)
            setWork(true)
          }}>
            <i aria-hidden="true" />Latest Project
          </button>
          {!work && <CopyCode />}
          <span className="intro-run" aria-hidden="true">
            <Play size={11} fill="currentColor" /> Run
            <MousePointer2 className="intro-pointer" size={20} fill="#f5fff9" />
            <i className="intro-ripple" />
          </span>
        </div>
        <div hidden={work}>
          <Developer visible={visible} playing={ready && playing && !work} />
        </div>
        <div hidden={!work}>
          {visited && <LatestWork projects={projects} />}
          <a className="ide-github" href="https://github.com/EkiZR?tab=repositories" target="_blank" rel="noopener noreferrer">
            <Github size={15} /> @EkiZR
            <span className="ide-stars"><Star size={12} fill="currentColor" /> {stats?.stars?.toLocaleString("en-US") ?? "—"} stars</span>
            {stats && <span className="ide-repos">{stats.repos} public repos</span>}
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </div>
  )
}

LatestWork.propTypes = {
  projects: PropTypes.shape({ rows: PropTypes.array, error: PropTypes.bool, retry: PropTypes.func }).isRequired,
}

CodeTerminal.propTypes = {
  ...LatestWork.propTypes,
  ready: PropTypes.bool.isRequired,
  onReady: PropTypes.func.isRequired,
}
