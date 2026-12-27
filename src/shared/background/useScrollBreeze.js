import { useEffect } from "react"
export default function useScrollBreeze(root) {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    // Individual rotation leaves the idle CSS transform animation running.
    const layers = [
      [root.current.querySelector(".canopy-foreground"), 3.5],
      [root.current.querySelector(".canopy-vine-left"), -5],
      [root.current.querySelector(".canopy-bottom-left"), -3],
    ]
    let frame = 0
    let previousY = window.scrollY
    let previousTime = 0
    let speed = 0
    let momentum = 0
    let breeze = 0

    const update = (time) => {
      const elapsed = Math.max(1, Math.min(40, time - previousTime))
      const y = window.scrollY
      const distance = Math.max(-240, Math.min(240, y - previousY))
      previousY = y
      previousTime = time

      // Average wheel ticks over 120 ms, then ease into the wind with a critically damped spring.
      speed += (distance / elapsed - speed) * (1 - Math.exp(-elapsed / 120))
      const target = Math.tanh(speed / 2)
      const step = elapsed / 105
      const decay = Math.exp(-step)
      const offset = breeze - target
      const change = (momentum + offset) * step
      breeze = target + (offset + change) * decay
      momentum = (momentum - change) * decay
      if (!distance && Math.abs(speed) + Math.abs(momentum) + Math.abs(breeze) < 0.002) {
        reset()
        return
      }
      for (const [layer, angle] of layers) layer.style.rotate = `${angle * breeze}deg`
      frame = requestAnimationFrame(update)
    }

    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      speed = 0
      momentum = 0
      breeze = 0
      previousY = window.scrollY
      for (const [layer] of layers) layer.style.removeProperty("rotate")
    }

    const onScroll = () => {
      if (frame || motion.matches || document.hidden) return
      previousTime = performance.now() - 16
      frame = requestAnimationFrame(update)
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    document.addEventListener("visibilitychange", reset)
    motion.addEventListener("change", reset)
    return () => {
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("visibilitychange", reset)
      motion.removeEventListener("change", reset)
      reset()
    }
  }, [root])
}
