import { useMemo } from "react"
import { observe } from "react-intersection-observer"

// Share observers across cards without re-rendering their React trees on scroll.
export default function useReveal({ portfolio = false } = {}) {
  return useMemo(() => {
    let stop
    return {
      ref(node) {
        stop?.()
        stop = undefined
        if (!node || !window.IntersectionObserver) return

        // Leave room for the entrance transform so it cannot reset itself at the edge.
        node.dataset.entered = "false"
        const enter = observe(node, (visible, entry) => {
          if (!visible || node.dataset.entered === "true") return
          if (portfolio) node.dataset.from = entry.boundingClientRect.top < 0 ? "above" : "below"
          node.dataset.entered = "true"
        }, { rootMargin: portfolio ? "0px" : "-24px 0px" })
        const exit = observe(node, (visible) => {
          if (!visible && !document.hidden) node.dataset.entered = "false"
        }, { rootMargin: portfolio ? "48px 0px" : "110px 0px" })
        stop = () => {
          enter()
          exit()
        }
      },
    }
  }, [portfolio])
}
