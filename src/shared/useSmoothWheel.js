import { useEffect } from "react"

export default function useSmoothWheel() {
  useEffect(() => {
    const enabled = matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)")
    let wheel
    let revision = 0
    async function update() {
      const current = ++revision
      wheel?.destroy()
      wheel = undefined
      if (!enabled.matches) return
      const Lenis = await import("lenis").then(module => module.default).catch(() => null)
      if (!Lenis || current !== revision) return
      wheel = new Lenis({
        autoRaf: true,
        lerp: .115,
        stopInertiaOnNavigate: true,
        virtualScroll: ({ event }) =>
          event.type === "wheel" && !event.shiftKey && !document.documentElement.classList.contains("intro-running") &&
          document.body.style.overflow !== "hidden",
        prevent: node => node.matches?.("dialog, textarea, .guest-list, [data-lenis-prevent]"),
      })
    }
    update()
    enabled.addEventListener("change", update)
    return () => {
      revision++
      enabled.removeEventListener("change", update)
      wheel?.destroy()
    }
  }, [])
}
