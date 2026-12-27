import { useEffect, useRef } from "react"
import PropTypes from "prop-types"
import { X } from "lucide-react"

export default function Editor({ title, onClose, children, busy = false, small = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onClose()
      }}
      className={small ? "studio-modal narrow" : "studio-modal"}
    >
      <header>
        <h2>{title}</h2>
        <button disabled={busy} type="button" onClick={onClose} aria-label="Close">
          <X size={21} />
        </button>
      </header>
      {children}
    </dialog>
  )
}
Editor.propTypes = {
  title: PropTypes.string,
  onClose: PropTypes.func,
  children: PropTypes.node,
  busy: PropTypes.bool,
  small: PropTypes.bool,
}
