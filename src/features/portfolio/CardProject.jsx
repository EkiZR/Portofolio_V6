import useReveal from "../../shared/useReveal"
import PropTypes from "prop-types"
import { ArrowUpRight, Github } from "lucide-react"
import { Link } from "react-router-dom"
import ProjectImage from "./ProjectImage"
import StackTags from "./StackTags"

export default function CardProject({ project, number, compact, iconFor, position = 0 }) {
  const reveal = useReveal({ portfolio: true })
  const tech = project.TechStack.filter((item) => !/^(vite|aos|lucide.?react)$/i.test(item))
  const tools = (tech.length ? tech : project.TechStack).slice(0, compact ? 5 : 3).join(" · ")
  const path = `/project/${project.slug}`
  if (compact)
    return (
      <Link {...reveal} className="work-row" style={{ "--row-delay": (position % 7) * 32 + "ms" }} to={path}>
        <span className="work-number" aria-hidden="true">
          {String(number).padStart(2, "0")}
        </span>
        <span className="work-info">
          <strong>{project.Title}</strong>
          <span>{tools}</span>
        </span>
        <ArrowUpRight size={20} />
      </Link>
    )
  return (
    <article {...reveal} className="work-piece">
      <Link className="work-screen" to={path} aria-label={"View " + project.Title}>
        <ProjectImage src={project.Img} title={project.Title} />
      </Link>
      <div className="work-body">
        <div className="work-heading">
          <h3>
            <Link to={path}>{project.Title}</Link>
          </h3>
        </div>
        {project.Description && <p>{project.Description}</p>}
        <StackTags items={project.TechStack} limit={3} iconFor={iconFor} />
        <footer>
          <Link to={path}>
            Project details <ArrowUpRight size={16} />
          </Link>
          {project.Link ? (
            <a className="work-demo" href={project.Link} target="_blank" rel="noreferrer">
              {project.Link.includes("tiktok.com/") ? "Video demo" : "Live demo"} <ArrowUpRight size={15} />
            </a>
          ) : (
            project.Github && (
              <a className="work-demo" href={project.Github} target="_blank" rel="noreferrer">
                <Github size={15} /> GitHub
              </a>
            )
          )}
        </footer>
      </div>
    </article>
  )
}

const projectType = PropTypes.shape({
  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  Title: PropTypes.string.isRequired,
  Description: PropTypes.string,
  Img: PropTypes.string,
  Link: PropTypes.string,
  Github: PropTypes.string,
  privateCode: PropTypes.bool,
  slug: PropTypes.string.isRequired,
  TechStack: PropTypes.array.isRequired,
}).isRequired
CardProject.propTypes = {
  iconFor: PropTypes.func,
  position: PropTypes.number,
  project: projectType,
  number: PropTypes.number.isRequired,
  compact: PropTypes.bool,
}
