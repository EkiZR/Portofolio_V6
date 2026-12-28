import PropTypes from "prop-types"
import { ArrowUpRight } from "lucide-react"
import { Link } from "react-router-dom"
import "./StandalonePage.css"

export default function StandalonePage({ children, projects = false }) {
  return (
    <div className="standalone">
      <nav aria-label="Portfolio navigation">
        <Link className="standalone-logo" to="/#Home" aria-label="EkiZR home">
          <span>&lt;</span>EKIZR<span> /&gt;</span>
        </Link>
        <Link className="standalone-link" to={projects ? "/#Portofolio" : "/#Home"}>
          {projects ? "View projects" : "Back to site"} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </nav>
      <main>{children}</main>
    </div>
  )
}

StandalonePage.propTypes = { children: PropTypes.node.isRequired, projects: PropTypes.bool }
