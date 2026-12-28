import { useEffect, useLayoutEffect } from "react"
import { Link } from "react-router-dom"
import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, BriefcaseBusiness, Code2, FileText, Github, GraduationCap, Linkedin, Send, UserRound } from "lucide-react"
import ProfileStory from "./ProfileStory"
import usePointerMotion from "../../shared/usePointerMotion"
import useSmoothWheel from "../../shared/useSmoothWheel"
import "./AboutDetail.css"

const useScrollEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

export default function AboutDetail() {
  useSmoothWheel()
  const portrait = usePointerMotion()
  // Resolve deep links once the lazy route mounts. In-page links use native smooth scrolling.
  useScrollEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1))
    if (section) section.scrollIntoView({ behavior: "instant" })
    else window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  return (
    <main
      id="top"
      lang="en"
      className="full-profile mx-auto min-h-screen max-w-[1440px] bg-transparent px-[5%] pb-10 text-[#f3f7f4] lg:px-[min(6%,96px)]"
    >
      <nav aria-label="Profile navigation" className="profile-nav">
        <Link to="/#About" className="profile-brand" aria-label="Back to About" title="Back to About">
          <ArrowLeft size={18} />
          <span>&lt;<b>EKIZR</b> /&gt;</span>
        </Link>
        <div className="profile-tabs">
          <a href="#top" aria-current="location"><UserRound size={16} /> Profile</a>
          <a href="#journey"><BriefcaseBusiness size={16} /> Experience</a>
          <a href="#education"><GraduationCap size={18} /> Campus</a>
        </div>
        <div className="profile-networks">
          <a
            className="profile-social"
            href="https://github.com/EkiZR"
            aria-label="GitHub"
            title="GitHub"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={18} />
          </a>
          <a
            className="profile-social"
            href="https://www.linkedin.com/in/ekizr/"
            aria-label="LinkedIn"
            title="LinkedIn"
            target="_blank"
            rel="noreferrer"
          >
            <Linkedin size={18} />
          </a>
        </div>
      </nav>

      <header className="profile-layout">
        <div className="profile-heading">
          <p className="profile-label profile-byline">
            <Code2 size={17} aria-hidden="true" /> Web Developer
          </p>
          <h1 className="profile-name font-syne">
            Eki Zulfar <span className="profile-last font-syne">Rachman</span>
          </h1>
        </div>
        <div className="profile-landscape" {...portrait}>
          <div className="profile-photo-layer">
            <img
              src="/eki-800.webp"
              srcSet="/eki-480.webp 480w, /eki-800.webp 800w, /eki-1280.webp 1280w"
              sizes="(max-width: 800px) 95vw, min(50vw, 700px)"
              width="800" height="1000" {...{ fetchpriority: "high" }}
              alt="Eki Zulfar Rachman looking out over the ocean"
            />
          </div>
          <a className="profile-seal" href="#journey" aria-label="Explore my experience">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <defs>
                <path id="profile-ring" d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1 -74 0" />
              </defs>
              <text><textPath href="#profile-ring" textLength="231">MY STORY / SCROLL TO EXPLORE / </textPath></text>
            </svg>
            <ArrowDown size={28} aria-hidden="true" />
          </a>
        </div>
        <div className="profile-intro">
          <div className="profile-lead">
            <p>
              Hi, I’m Eki. I study <strong>Informatics</strong> and work as a freelance web developer.
              I built my first website with a friend so our classmates could check schedules and share messages.
            </p>
            <p>
              Outside of coding, I write for my university’s news portal and analyze student surveys.
              Both have taught me to ask better questions before I start building.
            </p>
          </div>
          <div className="profile-actions">
            <a
              href="/cv"
              target="_blank"
              rel="noreferrer"
              className="profile-action bg-emerald-400 text-[#02130e] hover:bg-emerald-300"
            >
              <FileText size={17} /> View CV <ArrowUpRight size={15} />
            </a>
            <Link
              to="/#Contact"
              className="profile-action border border-emerald-300/30 bg-[#041b16]/70 hover:border-cyan-300"
            >
              <Send size={16} /> Contact me
            </Link>
          </div>
        </div>
        <nav className="profile-chapters" aria-label="Jump to a section">
          <a href="#journey"><span>01</span> Experience <ArrowDown size={14} /></a>
          <a href="#education"><span>02</span> Campus <ArrowDown size={14} /></a>
        </nav>
      </header>

      <ProfileStory />

      <footer className="profile-end">
        <Link to="/#Contact" className="font-syne">
          Let’s talk <ArrowUpRight />
        </Link>
        <a className="profile-link" href="#top">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </main>
  )
}
