import { useState } from "react"
import useReveal from "../../shared/useReveal"
import PropTypes from "prop-types"
import { stackKey } from "./stack"

import catalog from "../../assets/tech-icons.json"

const categories = new Map(catalog.map(({ name, category }) => [stackKey(name), category]))
const tools = {
  python: ["Language", "#68baff"],
  googlecolab: ["Cloud notebook", "#ffb534"],
  git: ["Version control", "#f87552"],
  github: ["Code hosting", "#e2f5ee"],
  supabase: ["Backend services", "#42da9e"],
  html: ["Markup", "#ff794d"],
  css: ["Styling", "#60adff"],
  javascript: ["Language", "#f5de4b"],
  tailwindcss: ["CSS framework", "#28d4e7"],
  react: ["UI library", "#61dafb"],
  vite: ["Build tool", "#ae93ff"],
  nodejs: ["JS runtime", "#95d678"],
  bootstrap: ["CSS framework", "#b391ff"],
  firebase: ["Backend services", "#ffb443"],
  materialui: ["UI components", "#52baff"],
  vercel: ["Deployment", "#e2f5ee"],
  sweetalert2: ["Dialog library", "#ffa3bc"],
}

export default function TechStackIcon({ icon, language }) {
  const reveal = useReveal({ portfolio: true })
  const [failedIcon, setFailedIcon] = useState(null)
  const key = stackKey(language)
  const [category, accent] = Object.hasOwn(tools, key) ? tools[key] : [categories.get(key) || "Development tool", "#6ee7b7"]
  return (
    <li {...reveal} className="folio-tool" style={{ "--tool-accent": accent }}>
      <span className="tool-icon" aria-hidden="true">
        {icon && icon !== failedIcon ? (
          <img src={icon} loading="lazy" width="36" height="36" alt="" onError={() => setFailedIcon(icon)} />
        ) : language.slice(0, 2).toUpperCase()}
      </span>
      <div className="tool-name">
        <strong>{language}</strong>
        <span>{category}</span>
      </div>
      <svg className="tool-traces" viewBox="0 0 92 68" aria-hidden="true" fill="none" stroke="currentColor">
        <path d="M94 10H62L44 28H24M94 23H67L50 40H37M94 36H73L57 52H12" />
        <circle cx="21" cy="28" r="2.5" />
        <circle cx="34" cy="40" r="2.5" />
        <circle cx="9" cy="52" r="2.5" />
        <path className="tool-signal" d="M94 23H67L50 40H37" pathLength="1" />
      </svg>
    </li>
  )
}
TechStackIcon.propTypes = { icon: PropTypes.string, language: PropTypes.string.isRequired }
