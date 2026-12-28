import "./Composer.css"
import NoteAvatar from "./NoteAvatar"
import { avatarAccept, avatarExtension, MAX_IMAGE_BYTES } from "../../shared/images"
import PropTypes from "prop-types"
import { useEffect, useRef, useState } from "react"
import { Camera, Send, X } from "lucide-react"
import { supabase } from "../../shared/supabase"
async function uploadPhoto(file) {
  if (!file) return null
  const bucket = supabase.storage.from("profile-images")
  const path = `profile-images/${crypto.randomUUID()}.${avatarExtension(file.type)}`
  const { error } = await bucket.upload(path, file)
  if (error) throw error
  return bucket.getPublicUrl(path).data.publicUrl
}

export default function Composer({ onPosted }) {
  const editor = useRef(null)
  const picker = useRef(null)
  const [author, setAuthor] = useState("")
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    if (!photo) return
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  function choosePhoto(event) {
    const file = event.target.files[0]
    event.target.value = ""
    if (!file) return
    if (!avatarExtension(file.type) || file.size > MAX_IMAGE_BYTES) {
      setError("Choose a JPG, PNG, WebP, GIF or AVIF image up to 5 MiB.")
      return
    }
    setError("")
    setPhoto(file)
  }

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const name = form.elements.author.value.trim()
    if (posting) return
    if (!name || !message.trim()) {
      setError("Please add your name and a message.")
      return
    }
    setPosting(true)
    setError("")
    try {
      const { error } = await supabase.from("portfolio_comments").insert({
        user_name: name,
        content: message.trim(),
        profile_image: await uploadPhoto(photo),
        is_pinned: false,
        created_at: new Date().toISOString(),
      })
      if (error) throw error
      form.reset()
      setAuthor("")
      setMessage("")
      setPhoto(null)

      onPosted()
    } catch {
      setError("Your comment couldn’t be posted. Please try again.")
    } finally {
      setPosting(false)
    }
  }

  function insertEmoji(emoji) {
    const input = editor.current
    const start = input.selectionStart
    const next = message.slice(0, start) + emoji + message.slice(input.selectionEnd)
    if (next.length > 200) return
    setMessage(next)
    input.focus()
    requestAnimationFrame(() => input.setSelectionRange(start + emoji.length, start + emoji.length))
  }

  return (
    <form onSubmit={submit} className="guest-compose" aria-label="Sign the guestbook">
      <fieldset disabled={posting}>
        <div className="guest-writer">
          <input ref={picker} type="file" accept={avatarAccept} hidden onChange={choosePhoto} />
          <button
            type="button"
            className="guest-photo"
            aria-label={photo ? "Remove profile photo" : "Add profile photo"}
            title={photo ? "Remove photo" : "Add a profile photo (optional, up to 5 MB)"}
            onClick={() => (photo ? setPhoto(null) : picker.current.click())}
          >
            <NoteAvatar name={author.trim()} src={photo ? preview : null} />
            <span className="guest-photo-action" aria-hidden="true">
              {photo ? <X size={14} /> : <Camera size={13} />}
            </span>
          </button>
          <label>
            <span className="sr-only">Display name</span>
            <input
              name="author"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              required
              maxLength={15}
              aria-label="Your name"
              placeholder="Your name or nickname"
            />
          </label>
        </div>
        <div className="guest-text">
          <div className="guest-text-box">
            <textarea
              id="guest-note"
              ref={editor}
              aria-label="Your public note"
              required
              rows={3}
              maxLength={200}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Say hi or share what caught your eye…"
            />
            <div className="guest-tools">
              {["👋", "🔥", "💚", "✨", "🚀"].map((emoji) => (
                <button key={emoji} type="button" aria-label={`Insert ${emoji}`} onClick={() => insertEmoji(emoji)}>
                  {emoji}
                </button>
              ))}
              <span>{message.length}/200</span>
            </div>
          </div>
        </div>
        {error && (
          <p role="alert" className="guest-warning">
            {error}
          </p>
        )}
        <div className="post-footer">
          <p>{photo ? "Photo attached" : "Photo optional · 5 MB max"}</p>
          <button aria-busy={posting} className={posting ? "contact-submit sk-busy" : "contact-submit"}>
            {posting ? "Posting…" : "Post publicly"}
            <Send size={16} />
          </button>
        </div>
      </fieldset>
    </form>
  )
}

Composer.propTypes = { onPosted: PropTypes.func.isRequired }
