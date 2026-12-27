import { Skeleton, CountSkeleton } from "../../shared/ui/LoadingScreen"
import IconPicker from "./editor/IconPicker"
import { MAX_IMAGE_BYTES } from "../../shared/images"
import { useState } from "react"
import PropTypes from "prop-types"
import { Plus, Pencil, Trash2, Upload, X } from "lucide-react"
import Editor from "./editor/Editor"
import { useStack } from "../portfolio/stack"
import { supabase } from "../../shared/supabase"

function StackForm({ item, rows, close, saved }) {
  const editing = Boolean(item.id)
  const [entries, setEntries] = useState(editing ? [item] : [])
  const icons = new Set(entries.map(entry => entry.icon))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  function removeIcon(icon) {
    setEntries(current => current.filter(entry => entry.icon !== icon))
    setError("")
  }
  function pick({ name, icon }) {
    if (!editing && icons.has(icon)) return removeIcon(icon)
    if (!editing && rows.some(row => row.language.trim().toLowerCase() === name.toLowerCase())) {
      return setError(name + " is already in your stack.")
    }
    setError("")
    if (editing) {
      const previous = entries[0]
      const language = name && (!previous.language.trim() || previous.language === previous.suggested)
        ? name : previous.language
      setEntries([{ language, icon, suggested: name }])
    } else {
      setEntries(current => [...current, { language: name, icon }])
    }
  }
  async function upload(e) {
    const file = e.target.files[0]
    e.target.value = ""
    if (!file) return
    if (file.type !== "image/png" || file.size > MAX_IMAGE_BYTES) return setError("Choose a PNG up to 5 MB.")
    setBusy(true)
    try {
      const img = await createImageBitmap(file)
      const canvas = document.createElement("canvas")
      canvas.width = canvas.height = 160
      const w = (160 * img.width) / Math.max(img.width, img.height)
      const h = (160 * img.height) / Math.max(img.width, img.height)
      canvas.getContext("2d").drawImage(img, (160 - w) / 2, (160 - h) / 2, w, h)
      img.close()
      const icon = canvas.toDataURL()
      if (!editing && icons.has(icon)) return setError("This PNG is already selected.")
      pick({ icon, name: "" })
    } catch {
      setError("This PNG could not be opened.")
    } finally {
      setBusy(false)
    }
  }
  async function save(e) {
    e.preventDefault()
    if (busy || !entries.length) return
    const payload = entries.map(({ language, icon }) => ({ language: language.trim(), icon }))
    const names = new Set(rows.filter(row => row.id !== item.id).map(row => row.language.trim().toLowerCase()))
    for (const { language, icon } of payload) {
      if (!icon || !language || language.includes(",")) return setError("Enter a name without commas for each icon.")
      if (names.has(language.toLowerCase())) return setError(language + " is already in your stack or selection.")
      names.add(language.toLowerCase())
    }
    setBusy(true)
    setError("")
    try {
      const table = supabase.from("tech_stacks")
      const { error } = editing
        ? await table.update(payload[0]).eq("id", item.id).select("id").single()
        : await table.insert(payload).select("id")
      if (error) throw error
    } catch (err) {
      setError(err.code === "23505" ? "A technology already exists. Check the selected names." : err.message)
      setBusy(false)
      return
    }
    saved()
  }
  return (
    <Editor small title={editing ? "Edit technology" : "Add technologies"} busy={busy} onClose={close}>
      <form onSubmit={save}>
        <fieldset disabled={busy} className="p-5 grid gap-4 min-w-0">
          {entries.length > 0 && (
            <div className="grid gap-2 max-h-44 overflow-y-auto">
              {entries.map(({ icon, language }, index) => (
                <div key={icon} className="flex items-center gap-3">
                  <img className="w-10 h-10 object-contain" src={icon} alt="" />
                  <label className="grow min-w-0">
                    <span className="sr-only">Technology name {index + 1}</span>
                    <input required maxLength={60} placeholder="Technology name" value={language}
                      onChange={e => {
                        setError("")
                        setEntries(entries.map((entry, i) => i === index ? { ...entry, language: e.target.value } : entry))
                      }} />
                  </label>
                  {!editing && (
                    <button type="button" className="studio-btn" aria-label={"Remove " + (language || "icon")}
                      onClick={() => removeIcon(icon)}><X size={15} /></button>
                  )}
                </div>
              ))}
            </div>
          )}
          <label className="studio-btn">
            <Upload size={16} />
            Upload PNG · up to 5 MB
            <input type="file" accept="image/png" onChange={upload} className="sr-only" />
          </label>
          <IconPicker icons={icons} multiple={!editing} onPick={pick} />
        </fieldset>
        <footer>
          {error && <p role="alert">{error}</p>}
          <button className="studio-btn" type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button
            aria-busy={busy}
            className={busy ? "studio-btn primary sk-busy" : "studio-btn primary"}
            disabled={busy || !entries.length}
          >
            {busy ? "Saving..." : editing ? "Save technology" : "Save selected (" + entries.length + ")"}
          </button>
        </footer>
      </form>
    </Editor>
  )
}
StackForm.propTypes = { rows: PropTypes.array.isRequired, item: PropTypes.object, close: PropTypes.func, saved: PropTypes.func }

export default function TechStack() {
  const { rows, error, retry } = useStack()
  const [item, setItem] = useState(null)
  const [message, setMessage] = useState("")
  async function remove(row) {
    if (!confirm("Delete " + row.language + "? Existing project tags will stay unchanged.")) return
    const { error } = await supabase.from("tech_stacks").delete().eq("id", row.id).select("id").single()
    if (error) return setMessage(error.message)
    setMessage("")
    retry()
  }
  return (
    <div className="studio-page">
      <header>
        <div>
          <small>PORTFOLIO / {rows?.length ?? (error ? "—" : <CountSkeleton />)} TOOLS</small>
          <h1>Tech stack</h1>
          <p className="studio-help">Manage the tools visitors see in your portfolio.</p>
        </div>
        <button disabled={!rows || error} className="studio-btn primary" onClick={() => setItem({})}>
          <Plus size={18} /> Add technologies
        </button>
      </header>
      {!rows && !error && <Skeleton admin kind="tech-stack" />}
      {error && <button onClick={retry}>Could not load technologies. Retry</button>}
      {message && <p role="alert">{message}</p>}
      <div className="studio-grid">
        {rows?.map((row) => (
          <article key={row.language}>
            <div className="flex items-center p-4 gap-2">
              <img src={row.icon} alt="" className="w-10 h-10 object-contain mr-2" />
              <strong className="mr-auto">{row.language}</strong>
              {row.id && (
                <>
                  <button className="studio-btn" aria-label={"Edit " + row.language} onClick={() => setItem(row)}>
                    <Pencil size={15} />
                  </button>
                  <button
                    className="studio-btn danger"
                    aria-label={"Delete " + row.language}
                    onClick={() => remove(row)}
                  >
                    <Trash2 size={15} />
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
      {item && (
        <StackForm
          item={item}
          rows={rows || []}
          close={() => setItem(null)}
          saved={() => {
            setItem(null)
            retry()
          }}
        />
      )}
    </div>
  )
}
