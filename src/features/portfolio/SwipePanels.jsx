import { useRef } from "react"
import PropTypes from "prop-types"

export default function SwipePanels({ value, setValue, children }) {
  const start = useRef(null)
  const onStart = (e) => {
    start.current = e.touches.length === 1 ? e.touches[0] : null
  }
  const onEnd = (e) => {
    const first = start.current
    start.current = null
    if (!first || e.touches.length) return
    const dx = e.changedTouches[0].clientX - first.clientX
    const dy = e.changedTouches[0].clientY - first.clientY
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    const next = value - Math.sign(dx)
    if (next >= 0 && next < children.length) setValue(next)
  }
  return (
    <div
      className="work-panels"
      onTouchStart={onStart}
      onTouchEnd={onEnd}
      onTouchCancel={() => {
        start.current = null
      }}
    >
      {children}
    </div>
  )
}
SwipePanels.propTypes = {
  value: PropTypes.number.isRequired,
  setValue: PropTypes.func.isRequired,
  children: PropTypes.arrayOf(PropTypes.node).isRequired,
}
