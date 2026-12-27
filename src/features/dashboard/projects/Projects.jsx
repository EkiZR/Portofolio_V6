import { Skeleton, CountSkeleton } from "../../../shared/ui/LoadingScreen"
import { useState } from "react"
import { Plus, Search, Pencil, Trash2, ArrowUpRight } from "lucide-react"
import { supabase } from "../../../shared/supabase"
import { presentProject } from "../../portfolio/projects"
import { useCollection } from "../../../shared/useCollection"
import StackTags from "../../portfolio/StackTags"
import ProjectImage from "../../portfolio/ProjectImage"
import { Link } from "react-router-dom"
import "../../portfolio/Portfolio.css"

import ProjectForm from "./ProjectForm"
export default function Projects() {
  const { rows, error, retry } = useCollection("projects")
  const [query, setQuery] = useState("")
  const [project, setProject] = useState(null)
  const [message, setMessage] = useState("")
  const results = rows?.filter((p) =>
    [p.Title, ...(p.TechStack || [])].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  )
  async function remove(row) {
    if (!confirm("Delete project " + row.Title + "?")) return
    const { error } = await supabase.from("projects").delete().eq("id", row.id).select("id").single()
    if (error) return setMessage(error.message)
    setMessage("")
    retry()
  }
  return (
    <div className="studio-page">
      <header>
        <div>
          <small>PORTFOLIO / {rows?.length ?? (error ? "—" : <CountSkeleton />)} PROJECTS</small>
          <h1>Projects</h1>
        </div>
        <button className="studio-btn primary" onClick={() => setProject({})}>
          <Plus size={18} /> New Project
        </button>
      </header>
      <label className="studio-search">
        <Search size={18} />
        <input
          type="search"
          placeholder="Search projects or technologies"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {error ? (
        <button onClick={retry}>Could not load projects. Retry</button>
      ) : !rows ? (
        <Skeleton admin kind="projects" />
      ) : !results.length ? (
        "No projects found."
      ) : null}
      {message && <p role="alert">{message}</p>}
      <div className="studio-grid folio">
        {results?.map((row) => {
          const p = presentProject(row)
          return (
            <article key={p.id}>
              <Link target="_blank" to={"/project/" + p.slug} className="work-screen">
                <ProjectImage src={p.Img} title={p.Title} />
              </Link>
              <div className="p-4 flex flex-col grow gap-3">
                <h3>{p.Title}</h3>
                <p className="line-clamp-2">{p.Description}</p>
                <StackTags items={p.TechStack} limit={3} />
                <div className="mt-auto pt-3 border-t border-white/10 flex gap-2">
                  <Link className="studio-btn mr-auto" to={"/project/" + p.slug} target="_blank" aria-label="Preview">
                    <ArrowUpRight size={17} />
                  </Link>
                  <button className="studio-btn" onClick={() => setProject(row)}>
                    <Pencil size={14} /> Edit
                  </button>
                  <button className="studio-btn danger" aria-label={"Delete " + p.Title} onClick={() => remove(row)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      {project && (
        <ProjectForm
          project={project}
          close={() => setProject(null)}
          saved={() => {
            setProject(null)
            setQuery("")
            retry()
          }}
        />
      )}
    </div>
  )
}
