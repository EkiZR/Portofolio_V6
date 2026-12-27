import { useState, useEffect } from "react"
import { useInView } from "react-intersection-observer"

// Stop the typewriters when their section is out of sight.
export function useMotion() {
  const { ref, inView } = useInView({ fallbackInView: true })
  const [reduced, setReduced] = useState(typeof window === "undefined")
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => {
      setReduced(motion.matches)
      setVisible(!document.hidden)
    }
    update()
    motion.addEventListener("change", update)
    document.addEventListener("visibilitychange", update)
    return () => {
      motion.removeEventListener("change", update)
      document.removeEventListener("visibilitychange", update)
    }
  }, [])
  return { ref, reduced, playing: inView && visible && !reduced }
}
