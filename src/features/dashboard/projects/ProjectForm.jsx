import IconPicker from "../editor/IconPicker"
import { useState } from "react"
import PropTypes from "prop-types"
import { Layers, Link2, Github, LockKeyhole } from "lucide-react"
import { supabase } from "../../../shared/supabase"
import { useStack } from "../../portfolio/stack"
import CoverInput from "../editor/CoverInput"
import Editor from "../editor/Editor"
const split = (text, separator) =>
  text
    .split(separator)
    .map((s) => s.trim())
    .filter(Boolean)
export default function ProjectForm({ project, close, saved }) {
  const legacyRepo = /^https?:\/\/github\.com\//i.test(project.Link?.trim())
  const [privateRepo, setPrivateRepo] = useState(project.Github?.trim().toLowerCase() === "private")
  const [repo, setRepo] = useState(legacyRepo ? project.Link : privateRepo ? "" : project.Github || "")
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [selected, setSelected] = useState(project.TechStack || [])
  const { rows } = useStack()
  function toggle({ name }) {
    const key = (text) =>
      text
        .toLowerCase()
        .replace(/[.\s-]/g, "")
        .replace(/^reactjs$/, "react")
    const names = split(name, ",")
    setSelected((prev) =>
      names.reduce(
        (tags, item) =>
          tags.some((t) => key(t) === key(item)) ? tags.filter((t) => key(t) !== key(item)) : [...tags, item],
        prev,
      ),
    )
  }
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const form = Object.fromEntries(new FormData(e.currentTarget))
    form.Title = form.Title.trim()
    if (!form.Title) return setError("Enter a project title.")
    form.Github = privateRepo ? "Private" : repo.trim()
    if (!privateRepo && form.Github && !/^https?:\/\/github\.com\/[\w-]+\/[\w.-]+(?:[/?#]\S*)?$/i.test(form.Github))
      return setError("Enter a GitHub repository URL, such as https://github.com/username/repo.")
    if (/^https?:\/\/github\.com\//i.test(form.Link.trim()))
      return setError("Use the GitHub field for your repository link.")
    form.TechStack = [...new Set(selected)]
    form.Features = split(form.Features, "\n")
    form.Img = project.Img || ""
    setBusy(true)
    setError("")
    const bucket = supabase.storage.from("project-images")
    let uploaded
    try {
      if (file) {
        const name = crypto.randomUUID() + "." + file.type.split("/")[1]
        const { error } = await bucket.upload(name, file)
        if (error) throw error
        uploaded = name
        form.Img = bucket.getPublicUrl(name).data.publicUrl
      }
      const table = supabase.from("projects")
      const action = project.id ? table.update(form).eq("id", project.id) : table.insert(form)
      const { error } = await action.select("id").single()
      if (error) {
        if (uploaded && error.code) await bucket.remove([uploaded])
        throw error
      }
      saved()
    } catch (err) {
      setError("Could not save the project. " + err.message)
      setBusy(false)
    }
  }
  return (
    <Editor title={project.id ? "Edit project" : "New Project"} busy={busy} onClose={close}>
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="studio-fields">
          <div>
            <h3 className="studio-section">
              <Layers size={17} />
              Project details
            </h3>
            <label>
              Project title *
              <input required name="Title" defaultValue={project.Title} placeholder="e.g. Campus events portal" />
            </label>
            <label>
              Description
              <textarea
                rows={3}
                name="Description"
                defaultValue={project.Description}
                placeholder="What did you build, who uses it, and what was your role?"
              />
            </label>
            <label>
              Key features · one per line
              <textarea
                rows={2}
                name="Features"
                defaultValue={project.Features?.join("\n")}
                placeholder={"Sign in with Google\nExport reports to PDF or CSV"}
              />
            </label>
            <IconPicker rows={rows} selected={selected} onPick={toggle} />
          </div>
          <div>
            <CoverInput initial={project.Img} onChange={setFile} onBusy={setBusy} />
            <h3 className="studio-section">
              <Link2 size={17} />
              Links · optional
            </h3>
            <label>
              Live demo URL
              <input name="Link" defaultValue={legacyRepo ? "" : project.Link} placeholder="https://..." />
            </label>
            <div>
              <div className="repo-toggle" role="group" aria-label="Repository visibility">
                <button type="button" aria-pressed={!privateRepo} onClick={() => setPrivateRepo(false)}>
                  <Github size={16} />
                  GitHub URL
                </button>
                <button type="button" aria-pressed={privateRepo} onClick={() => setPrivateRepo(true)}>
                  <LockKeyhole size={15} />
                  Private
                </button>
              </div>
              {privateRepo ? (
                <p className="studio-help">Visitors will see “Private source”. No repository URL will be saved.</p>
              ) : (
                <input
                  type="url"
                  aria-label="GitHub URL"
                  name="Github"
                  value={repo}
                  onChange={(e) => setRepo(e.target.value)}
                  title="Enter a GitHub repository URL"
                  placeholder="https://github.com/username/repo"
                />
              )}
            </div>
          </div>
        </fieldset>
        <footer>
          {error && <p role="alert">{error}</p>}
          <button className="studio-btn" type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button
            aria-busy={busy}
            className={busy ? "studio-btn primary sk-busy" : "studio-btn primary"}
            disabled={busy}
          >
            {busy ? "Saving…" : "Save project"}
          </button>
        </footer>
      </form>
    </Editor>
  )
}
ProjectForm.propTypes = { project: PropTypes.object, close: PropTypes.func, saved: PropTypes.func }
