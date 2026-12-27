import { ArrowUpRight, FileText, Linkedin, Mail, MapPin } from "lucide-react"
import { Link } from "react-router-dom"
import { email } from "../../features/contact/profile"
import { brand, name } from "../seo/site"
import useReveal from "../useReveal"
import "./Footer.css"

const [first, middle, last] = name.split(" ")

export default function Footer() {
  const reveal = useReveal()
  return (
    <footer className="site-footer" lang="en" {...reveal}>
      <div className="footer-main">
        <Link className="footer-signature" to="/about">
          {first} {middle} <em>{last}</em>
        </Link>
        <div className="footer-links">
          <a href="https://www.linkedin.com/in/ekizr/" target="_blank" rel="noopener noreferrer">
            <Linkedin size={16} aria-hidden="true" /> LinkedIn
          </a>
          <a href={`mailto:${email}`}>
            <Mail size={17} aria-hidden="true" /> Email
          </a>
          <a className="footer-cv" href="/cv" target="_blank" rel="noopener noreferrer">
            <FileText size={16} aria-hidden="true" /> View CV <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="footer-meta">
        <small>&copy; {new Date().getFullYear()} {brand}. All rights reserved.</small>
        <span><MapPin size={13} aria-hidden="true" /> Indonesia</span>
      </div>
    </footer>
  )
}
