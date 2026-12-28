import PropTypes from "prop-types"
import { publicAvatar } from "../../shared/images"
import { UserRound } from "lucide-react"
import "./NoteAvatar.css"

export default function NoteAvatar({ name, src }) {
  const image = src?.startsWith("blob:") ? src : publicAvatar(src, import.meta.env.VITE_SUPABASE_URL)
  const initials = (name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase()
  const hue = initials ? (initials.codePointAt(0) * 37) % 360 : 158
  return (
    <span className="note-avatar" aria-hidden="true" style={{ "--hue": hue }}>
      {initials || <UserRound size={22} />}
      {image && (
        <img
          key={image}
          src={image}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(event) => {
            event.currentTarget.hidden = true
          }}
        />
      )}
    </span>
  )
}
NoteAvatar.propTypes = { name: PropTypes.string, src: PropTypes.string }
