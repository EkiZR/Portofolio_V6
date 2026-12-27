import { IconSkeleton, CountSkeleton } from "../../../shared/ui/LoadingScreen"
import { useEffect, useState } from "react"
import PropTypes from "prop-types"
import Devicon from "./Devicon"
import { Search, X } from "lucide-react"
import catalogUrl from "../../../assets/tech-icons.json?url"

const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/[.\s-]/g, "")
    .replace(/^reactjs$/, "react")
let pending
function loadIcons() {
  if (!pending)
    pending = fetch(catalogUrl)
      .then(async (response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .catch(() => {
        pending = null
        return []
      })
  return pending
}
export default function IconPicker({ rows, selected, icons, onPick, multiple }) {
  const [catalog, setCatalog] = useState(null)
  const [query, setQuery] = useState("")
  const [group, setGroup] = useState("All")
  const [limit, setLimit] = useState(36)
  useEffect(() => {
    loadIcons().then(setCatalog)
  }, [])
  const project = Boolean(selected)
  const saved = (rows || []).map(({ language, icon }) => ({ name: language, icon, category: "My stack" }))
  const options = [...saved, ...(catalog || [])]
  const groups = [...new Set(options.map((item) => item.category))]
  const term = normalize(query)
  const matches = new Map()
  for (const item of options) {
    if (group !== "All" && group !== item.category) continue
    if (term && ![item.name, item.id || "", item.category].some((s) => normalize(s).includes(term))) continue
    const key = normalize(item.name)
    if (!matches.has(key)) matches.set(key, item)
  }
  function choose(item) {
    onPick(item)
    if (project) setQuery("")
  }
  function add() {
    const entered = query.trim()
    if (entered) choose(matches.get(term) || { name: entered })
  }
  const active = (entry) =>
    project ? selected.some((tag) => normalize(tag) === normalize(entry.name)) : icons?.has(entry.icon)
  return (
    <div className="picker">
      <div className="flex justify-between items-center">
        <strong>{project ? "Tech stack" : "Icon library"}</strong>
        <small>{catalog?.length ?? <CountSkeleton />} Devicon icons</small>
      </div>
      <p className="studio-help">
        {project
          ? "Select tools below or type a custom name and press Enter."
          : multiple ? "Select multiple icons. Click again to remove one, or upload a PNG." : "Choose an icon to fill in its name, or upload your own PNG."}
      </p>
      {project && selected.length > 0 && (
        <div className="studio-tags chosen">
          {selected.map((tag) => (
            <button type="button" key={tag} onClick={() => onPick({ name: tag })}>
              {tag}
              <X size={13} />
            </button>
          ))}
        </div>
      )}
      <div className="pick-search">
        <Search size={16} />
        <input
          type="search"
          aria-label="Search icons"
          placeholder="Search React, Docker, Python…"
          maxLength={60}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setGroup("All")
            setLimit(36)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              if (project) add()
            }
          }}
        />
        {project && query.trim() && !matches.has(term) && (
          <button type="button" className="studio-btn" onClick={add}>
            Add
          </button>
        )}
        <select
          aria-label="Icon category"
          value={group}
          onChange={(e) => {
            setGroup(e.target.value)
            setQuery("")
            setLimit(36)
          }}
        >
          <option value="All">All categories</option>
          {groups.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      <div
        className="logo-grid"
        key={query + group}
        onScroll={(e) => {
          const el = e.currentTarget
          if (el.scrollTop + el.clientHeight >= el.scrollHeight - 110 && limit < matches.size) setLimit((n) => n + 36)
        }}
      >
        {Array.from(matches.values())
          .slice(0, limit)
          .map((entry) => (
            <Devicon key={entry.category + "-" + entry.name} item={entry} active={active} onChoose={choose} />
          ))}
        {!catalog ? (
          <IconSkeleton />
        ) : !catalog.length ? (
          <p>Could not load the library. Reopen this editor to retry.</p>
        ) : (
          !matches.size && (
            <p>
              {project
                ? "No match. Add your own technology name."
                : "No matching icons. Try another name or upload a PNG."}
            </p>
          )
        )}
      </div>
    </div>
  )
}
IconPicker.propTypes = {
  rows: PropTypes.array,
  selected: PropTypes.array,
  icons: PropTypes.instanceOf(Set),
  multiple: PropTypes.bool,
  onPick: PropTypes.func,
}
