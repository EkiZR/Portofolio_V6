import useReveal from "../../shared/useReveal"
import usePointerMotion from "../../shared/usePointerMotion"
import { name } from "../../shared/seo/site"
import PropTypes from "prop-types"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, ArrowUpRight, FileText, Github, Layers3, Lock } from "lucide-react"
import StackTags from "./StackTags"
import ProjectFeatures from "./ProjectFeatures"
import ProjectImage from "./ProjectImage"
import "./Portfolio.css"
import "./ProjectArticle.css"
function ProjectLinks({ project }) {
  const { Link: url, Github: source, privateCode } = project
  if (!url && !source && !privateCode) return null
  return (
    <div className="folio-links">
      {url && (
        <a href={url} className="folio-primary" target="_blank" rel="noreferrer">
          {url.includes("tiktok.com/") ? "Watch demo" : "Live demo"} <ArrowUpRight size={16} />
        </a>
      )}
      {source && (
        <a href={source} className={url ? undefined : "folio-primary"} target="_blank" rel="noreferrer">
          <Github size={17} /> Source code
        </a>
      )}
      {!source && privateCode && (
        <span>
          <Lock size={14} /> Private source
        </span>
      )}
    </div>
  )
}

ProjectLinks.propTypes = { project: PropTypes.object.isRequired }

export default function ProjectArticle({ projects, index, iconFor, covers }) {
  const pointer = usePointerMotion()
  const stack = useReveal()
  const nextLink = useReveal()
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]
  return (
    <main className="folio folio-detail">
      <nav aria-label="Portfolio navigation">
        <Link className="folio-back" to="/#Portofolio">
          <ArrowLeft size={17} /> All projects
        </Link>
        <Link className="project-author" to="/about">
          <img src="/eki-96.png" width="34" height="34" alt="" /> {name}
        </Link>
        <Link className="folio-back project-cv" to="/cv" target="_blank" rel="noreferrer">
          <FileText size={16} aria-hidden="true" /> View CV
        </Link>
        <Link className="folio-back project-contact" to="/#Contact" aria-label="Contact me">
          <span>Contact<span className="contact-suffix"> me</span></span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </nav>
      <article key={project.slug}>
        <div className="project-hero">
          <header>
            <div className="folio-label">
              Project {String(index + 1).padStart(2, "0")}
              <span>/ {String(projects.length).padStart(2, "0")}</span>
            </div>
            <h1 className={project.Title.length > 25 ? "long-title" : undefined}>{project.Title}</h1>
            {project.Description && <p>{project.Description}</p>}
            <ProjectLinks project={project} />
          </header>
          <div className="preview-stage" {...pointer}>
            <div className="detail-shot">
              <ProjectImage src={project.Img} title={project.Title} covers={covers} zoom />
            </div>
          </div>
        </div>
        {project.TechStack.length > 0 && (
          <section {...stack} className="project-stack">
            <h2><Layers3 size={19} aria-hidden="true" /> Tech stack</h2>
            <StackTags iconFor={iconFor} items={project.TechStack} />
          </section>
        )}
        <ProjectFeatures items={project.Features} />
      </article>
      {projects.length > 1 && (
        <Link to={`/project/${next.slug}`} {...nextLink} className="folio-next">
          <div className="next-cover" aria-hidden="true">
            <ProjectImage src={next.Img} title={next.Title} covers={covers} sizes="180px" />
          </div>
          <div>
            <span className="folio-label">Next project</span>
            <strong>{next.Title}</strong>
          </div>
          <ArrowRight aria-hidden="true" />
        </Link>
      )}
    </main>
  )
}

ProjectArticle.propTypes = {
  projects: PropTypes.array.isRequired,
  index: PropTypes.number.isRequired,
  iconFor: PropTypes.func,
  covers: PropTypes.object,
}
