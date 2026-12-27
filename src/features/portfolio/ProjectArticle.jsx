import useReveal from "../../shared/useReveal"
import PropTypes from "prop-types"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowUpRight, Github, Lock } from "lucide-react"
import StackTags from "./StackTags"
import ProjectImage from "./ProjectImage"
import "./Portfolio.css"
import "./ProjectArticle.css"
function ProjectLinks({ project }) {
  const { Link: url, Github: source, privateCode } = project
  return (
    <div className="folio-links">
      {url && (
        <a href={url} className="folio-primary" target="_blank" rel="noreferrer">
          {url.includes("tiktok.com/") ? "Watch demo" : "Live demo"} <ArrowUpRight size={16} />
        </a>
      )}
      {source && (
        <a href={source} target="_blank" rel="noreferrer">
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
  const notes = useReveal()
  const features = useReveal()
  const nextLink = useReveal()
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]
  const back = (
    <Link className="folio-back" to="/#Portofolio">
      <ArrowLeft size={17} /> All projects
    </Link>
  )
  return (
    <main className="folio folio-detail">
      <nav>
        {back}
        <Link className="folio-back" to="/#Contact">
          Contact me <ArrowUpRight size={16} />
        </Link>
      </nav>
      <article key={project.slug}>
        <header>
          <div>
            <span className="folio-label">
              Project {String(index + 1).padStart(2, "0")} / {projects.length}
            </span>
            <h1>{project.Title}</h1>
          </div>
          <ProjectLinks project={project} />
        </header>
        <div className="detail-shot">
          <ProjectImage src={project.Img} title={project.Title} covers={covers} zoom />
        </div>
        <div className="folio-notes">
          <div {...notes}>
            {project.Description && (
              <section>
                <h2>Project overview</h2>
                <p>{project.Description}</p>
              </section>
            )}
            {project.TechStack.length > 0 && (
              <section>
                <h2>Tech stack</h2>
                <StackTags iconFor={iconFor} items={project.TechStack} />
              </section>
            )}
          </div>
          {project.Features.length > 0 && (
            <section {...features} className="feature-panel">
              <h2>Key features</h2>
              <ol>
                {project.Features.map((feature, i) => (
                  <li key={i}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {feature}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </article>
      {projects.length > 1 && (
        <Link to={`/project/${next.slug}`} {...nextLink} className="folio-next">
          <span className="folio-label">Next project</span>
          <strong>{next.Title}</strong>
          <ArrowUpRight />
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
