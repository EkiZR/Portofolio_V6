import { useRef, useLayoutEffect } from "react"
import PropTypes from "prop-types"
import { CountSkeleton } from "../../shared/ui/LoadingScreen"

export default function PortfolioTabs({ tabs, value, setValue, collections }) {
  const list = useRef(null)
  useLayoutEffect(() => {
    const group = list.current
    const active = group.children[value]
    function align() {
      group.style.setProperty("--marker-x", active.offsetLeft + "px")
      group.style.setProperty("--marker-width", active.offsetWidth + "px")
    }
    align()
    if (!window.ResizeObserver) return
    const observer = new ResizeObserver(align)
    observer.observe(group)
    for (const node of group.children) observer.observe(node)
    return () => observer.disconnect()
  }, [value])
  function navigate(e, index) {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key]
    if (!Number.isInteger(next)) return
    e.preventDefault()
    list.current.children[next].focus()
    setValue(next)
  }
  return (
    <div ref={list} role="tablist" aria-label="Portfolio" className="folio-tabs">
      {tabs.map((name, i) => (
        <button
          type="button"
          role="tab"
          key={name}
          id={"work-tab-" + i}
          aria-controls={"work-panel-" + i}
          tabIndex={value === i ? 0 : -1}
          aria-selected={value === i}
          onClick={() => setValue(i)}
          onKeyDown={(e) => navigate(e, i)}
        >
          {name}
          <sup>{collections[i].rows?.length ?? (!collections[i].error && <CountSkeleton />)}</sup>
        </button>
      ))}
    </div>
  )
}
PortfolioTabs.propTypes = {
  tabs: PropTypes.array.isRequired,
  value: PropTypes.number.isRequired,
  setValue: PropTypes.func.isRequired,
  collections: PropTypes.array.isRequired,
}
