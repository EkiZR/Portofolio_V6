import { useEffect, useLayoutEffect, useState } from "react"
import { createPortal } from "react-dom"
import PropTypes from "prop-types"
import { name } from "../../../shared/seo/site"
import "./Welcome.css"

const useBrowserLayout = typeof window === "undefined" ? useEffect : useLayoutEffect
const motionQuery = "(prefers-reduced-motion: reduce)"

function Contours() {
  return (
    <svg className="welcome-contours" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="contour-stroke">
          <stop stopColor="#a5e9c8" />
          <stop offset=".5" stopColor="#58bdab" stopOpacity=".3" />
          <stop offset="1" stopColor="#d7d9aa" />
        </linearGradient>
        <g id="contour-band" fill="none" stroke="url(#contour-stroke)" strokeWidth=".8">
          {Array.from({ length: 18 }, (_, i) => (
            <path key={i} opacity={.34 - i * .016}
              d={`M-20 ${100 + i * 8} C420 ${415 - i * 21} 920 ${-260 + i * 18} 1460 ${134 - i * 11}`} />
          ))}
        </g>
      </defs>
      <use href="#contour-band" />
      <use href="#contour-band" transform="rotate(180 720 400)" />
    </svg>
  )
}

export default function Welcome({ onReady, onWrite, lines }) {
  const [active, setActive] = useState(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("intro-boot") &&
    !location.hash && !matchMedia(motionQuery).matches
  )

  useBrowserLayout(() => {
    const root = document.documentElement
    if (!active) {
      document.getElementById("welcome-first")?.remove()
      if (root.classList.contains("intro-boot")) {
        root.classList.remove("intro-boot")
        history.scrollRestoration = "auto"
      }
      onReady(true)
      return
    }

    const app = document.getElementById("root")
    const motion = matchMedia(motionQuery)
    const finish = () => setActive(false)
    const skip = event => {
      if (event.key === "Escape") finish()
    }
    window.addEventListener("keydown", skip)
    root.classList.toggle("intro-gutter", root.clientWidth < window.innerWidth)
    root.classList.add("intro-running")
    root.classList.remove("intro-boot")
    history.scrollRestoration = "manual"
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    app.inert = true
    motion.addEventListener("change", finish)
    onWrite(lines)

    let disposed = false
    let stop
    // Load in parallel with the compositor-driven entrance. Hand off on its
    // actual last frame so a slow first paint cannot replay the opening.
    const fallback = setTimeout(finish, 3500)
    const entrance = document.querySelector(".welcome-name span:last-child b").getAnimations?.()[0]
    Promise.all([import("./playIntro"), document.fonts.ready, entrance?.finished]).then(([{ playIntro }]) => {
      if (disposed) return
      clearTimeout(fallback)
      stop = playIntro(finish)
    }).catch(error => {
      if (disposed) return
      console.warn("Intro unavailable", error)
      finish()
    })

    return () => {
      window.removeEventListener("keydown", skip)
      disposed = true
      stop?.()
      clearTimeout(fallback)
      motion.removeEventListener("change", finish)
      app.inert = false
      history.scrollRestoration = "auto"
      root.classList.remove("intro-running", "intro-playing", "intro-gutter")
    }
  }, [active, onReady, onWrite, lines])

  // Reuse the server-rendered title so its entrance never restarts.
  if (!active || document.getElementById("welcome-first")) return null
  return createPortal(<WelcomeTitle />, document.body)
}

export function WelcomeTitle() {
  return (
    <div className="welcome fixed inset-0 z-[60] grid place-items-center overflow-hidden touch-none select-none" role="status" aria-label={name + ", Web Developer"}>
      <Contours />
      <div className="welcome-title text-center" aria-hidden="true">
        <div className="welcome-name">
          {name.split(" ").map((word, i, words) => (
            <span key={word} className="relative">
              <b>
                {i === words.length - 1 ? word : Array.from(word, (letter, j) => (
                  <i key={j} style={{ "--order": name.indexOf(word) + j }}>{letter}</i>
                ))}
              </b>
              {i === words.length - 1 && (
                <svg className="name-stroke" viewBox="0 0 360 18" fill="none">
                  <path pathLength="1" d="M3 15 Q148 -4 357 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path className="name-glint" pathLength="1" d="M3 15 Q148 -4 357 9" stroke="#ebfff1" strokeWidth="3" strokeLinecap="round" />
                </svg>
              )}
            </span>
          ))}
        </div>
        <div className="welcome-byline">
          <div className="welcome-role">Web Developer</div>
        </div>
      </div>
    </div>
  )
}

Welcome.propTypes = {
  onReady: PropTypes.func.isRequired,
  onWrite: PropTypes.func.isRequired,
  lines: PropTypes.number.isRequired,
}
