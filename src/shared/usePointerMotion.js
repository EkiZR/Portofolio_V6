import { useEffect, useRef } from "react"

// Local coordinates keep the moving layers independent of their steady hit area.
export default function usePointerMotion() {
  const frame = useRef(0)
  const enabled = useRef(null)
  useEffect(() => {
    enabled.current = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
    return () => cancelAnimationFrame(frame.current)
  }, [])

  function move({ pointerType, currentTarget, clientX, clientY }) {
    if (pointerType === "touch" || !enabled.current?.matches) return
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const { left, top, width, height } = currentTarget.getBoundingClientRect()
      if (!width || !height) return
      currentTarget.style.setProperty("--px", (clientX - left) / width - 0.5)
      currentTarget.style.setProperty("--py", (clientY - top) / height - 0.5)
    })
  }

  function reset({ currentTarget }) {
    cancelAnimationFrame(frame.current)
    currentTarget.style.removeProperty("--px")
    currentTarget.style.removeProperty("--py")
  }

  return { onPointerMove: move, onPointerLeave: reset, onPointerCancel: reset }
}
