import { ArrowLeft, Home } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import StandalonePage from "./StandalonePage"
import "./NotFound.css"

function Compass404() {
  return (
    <svg className="missing-art" viewBox="0 0 580 222" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="missing-ink" x1="0" y1="0" x2=".45" y2="1">
          <stop stopColor="#edfff8" />
          <stop offset=".55" stopColor="#75ebbe" />
          <stop offset="1" stopColor="#23bca7" />
        </linearGradient>
        <path id="missing-four" fill="url(#missing-ink)" fillRule="evenodd"
          d="M115 29H75L10 136V160H82V193H115V160H136V132H115ZM82 73V132H46Z" />
      </defs>
      <use href="#missing-four" x="28" />
      <use href="#missing-four" x="405" />
      <g transform="translate(290 111)">
        <circle r="105" stroke="#6ee7b736" strokeDasharray="2 6" />
        <circle r="92" fill="#04251fd4" stroke="#6ee7b78c" />
        <circle r="82" stroke="#78efc9" strokeWidth="7" strokeDasharray="1.2 7.39" />
        <circle r="58" stroke="#71eccc35" />
        <path d="M0-70V70M-70 0H70" stroke="#72fbd541" strokeDasharray="3 4" />
        <path d="M-5-93L0-101L5-93Z" fill="#f0cc83" />
        <g className="compass-needle">
          <path d="M0-67L19 0L0 67L-19 0Z" fill="#10584b" stroke="#6ee7b7" />
          <path d="M0-67L19 0H-19Z" fill="#6ff3c9" />
          <path d="M0-67L-19 0H0Z" fill="#edfff8" />
          <path d="M0 67L19 0H0Z" fill="#0c8276" />
          <circle r="9" fill="#08271f" stroke="#cdfff0" strokeWidth="2" />
          <circle r="3" fill="#f0cc83" />
        </g>
      </g>
    </svg>
  )
}

export default function NotFoundPage() {
  const navigate = useNavigate()
  function goBack() {
    if (window.history.length > 1) navigate(-1)
    else navigate("/#Portofolio", { replace: true })
  }

  return (
    <StandalonePage projects>
      <section className="missing-page">
        <Compass404 />
        <h1><span className="sr-only">404 — </span>Page not found</h1>
        <p>This page may have moved or no longer exists.</p>
        <div className="missing-actions">
          <Link className="standalone-action standalone-primary" to="/#Home">
            <Home size={17} aria-hidden="true" /> Home
          </Link>
          <button className="standalone-action" onClick={goBack}>
            <ArrowLeft size={17} aria-hidden="true" /> Go back
          </button>
        </div>
      </section>
    </StandalonePage>
  )
}
