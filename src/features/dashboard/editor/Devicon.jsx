import { useEffect, useState } from "react"
import PropTypes from "prop-types"
import { Check } from "lucide-react"

// Only download the sheets containing visible search results. The editor still
// saves a standalone data URL so previously saved technologies keep working.
const sheets = import.meta.glob("../../../assets/icons/*.json", { query: "?url", import: "default", eager: true })
const requests = new Map()

function loadSheet(batch) {
  if (!requests.has(batch)) {
    const path = "../../../assets/icons/" + batch + ".json"
    const request = fetch(sheets[path])
      .then((response) => {
        if (!response.ok) throw new Error("Icon sheet unavailable")
        return response.json()
      })
      .catch((error) => {
        requests.delete(batch)
        throw error
      })
    requests.set(batch, request)
  }
  return requests.get(batch)
}

export default function Devicon({ item, onChoose, active }) {
  const [icon, setIcon] = useState(item.icon)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (item.icon) return
    let disposed = false
    loadSheet(item.batch)
      .then((sheet) => {
        if (!disposed) setIcon("data:image/svg+xml;charset=utf-8," + encodeURIComponent(sheet[item.id]))
      })
      .catch(() => {
        if (!disposed) setFailed(true)
      })
    return () => {
      disposed = true
    }
  }, [item.batch, item.id, item.icon, attempt])
  const entry = { ...item, icon: item.icon || icon }
  const selected = !!entry.icon && active(entry)
  function choose() {
    if (!failed) onChoose(entry)
    else {
      setFailed(false)
      setAttempt((n) => n + 1)
    }
  }
  return (
    <button type="button" aria-pressed={selected} disabled={!entry.icon && !failed} onClick={choose}>
      {selected && <Check size={13} />}
      {entry.icon ? (
        <img loading="lazy" src={entry.icon} alt="" />
      ) : (
        <span className={failed ? "" : "sk-shine size-6"}>{failed ? "Retry" : ""}</span>
      )}
      <span>{item.name}</span>
    </button>
  )
}
Devicon.propTypes = {
  item: PropTypes.object.isRequired,
  onChoose: PropTypes.func.isRequired,
  active: PropTypes.func.isRequired,
}
