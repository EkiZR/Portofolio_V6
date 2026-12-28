import PropTypes from "prop-types"
import { useEffect, useState } from "react"
import { Cpu } from "lucide-react"
import { useMotion } from "./useMotion"
const TYPING_SPEED = 90
const ERASING_SPEED = 45
const PAUSE_DURATION = 2200
const WORDS = ["Web Developer", "Roblox Developer", "Informatics Student"]
export default function TypingRole({ ready }) {
  const { ref, playing, reduced } = useMotion()
  const [index, setIndex] = useState(0)
  const [length, setLength] = useState(WORDS[0].length)
  const [erasing, setErasing] = useState(false)
  const word = WORDS[index]
  useEffect(() => {
    if (!ready || !playing) return
    const complete = length === word.length && !erasing
    const delay = complete ? PAUSE_DURATION : erasing ? ERASING_SPEED : TYPING_SPEED
    const timer = setTimeout(() => {
      if (complete) setErasing(true)
      else if (erasing && !length) {
        setIndex((index + 1) % WORDS.length)
        setErasing(false)
      } else setLength((n) => n + (erasing ? -1 : 1))
    }, delay)
    return () => clearTimeout(timer)
  }, [word, length, index, erasing, playing, ready])
  return (
    <div
      ref={ref}
      data-playing={playing}
      className="hero-role hero-fade-3 inline-flex max-w-full items-center gap-3 rounded-full border border-[rgba(52,211,153,0.22)] bg-[rgba(6,24,17,0.62)] px-3 py-2 shadow-[inset_0_1px_0_rgba(243,247,244,0.07),0_0_24px_rgba(16,185,129,0.05)]"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(110,231,183,0.26)] bg-[rgba(16,185,129,0.12)] text-[#6ee7b7]">
        <Cpu className="w-4 h-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 truncate font-mono-jb text-sm sm:text-base text-[#b4c4bb]">
        {reduced ? word : word.slice(0, length)}
        <span className="cursor-blink ml-0.5 inline-block w-0.5 h-4 bg-[#6ee7b7] align-middle" />
      </span>
    </div>
  )
}

TypingRole.propTypes = { ready: PropTypes.bool.isRequired }
