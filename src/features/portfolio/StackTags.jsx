import PropTypes from "prop-types"

export default function StackTags({ items, iconFor, limit = items.length }) {
  if (!items.length) return null
  return (
    <ul className="folio-stack">
      {items.slice(0, limit).map((item, i) => {
        const icon = iconFor?.(item)
        return (
          <li key={i}>
            {icon && <img src={icon} alt="" loading="lazy" />}
            {item}
          </li>
        )
      })}
      {items.length > limit && <li>+{items.length - limit}</li>}
    </ul>
  )
}

StackTags.propTypes = { iconFor: PropTypes.func, items: PropTypes.array.isRequired, limit: PropTypes.number }
