import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import {
  BriefcaseBusiness,
  Check,
  Clock3,
  X,
  Ellipsis,
  Handshake,
  Layers3,
  LockKeyhole,
  Send,
  Mail,
  UserRound,
} from "lucide-react"
import { email } from "./profile"

const contactFormKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()

const errors = {
  draft: "Send this message with your email app.",
  timeout: "Delivery couldn’t be verified. Your message may already have arrived.",
  network: "Couldn’t reach the mail service. Check your connection.",
  offline: "You’re offline. Reconnect to send your message.",
  limited: "Too many attempts. Please wait before trying again.",
  unavailable: "The mail service is temporarily unavailable.",
  rejected: "The mail service declined this message.",
  unknown: "The mail service returned an unexpected response.",
}

const topics = [
  {
    name: "Hiring",
    icon: BriefcaseBusiness,
    label: "About the role",
    hint: "Tell me about your team and the role you’re hiring for.",
  },
  {
    name: "Project",
    icon: Layers3,
    label: "About the project",
    hint: "What are you building, and when would you like to launch?",
  },
  { name: "Collaboration", icon: Handshake, label: "Your idea", hint: "What would you like us to work on together?" },
  { name: "Other", icon: Ellipsis, label: "Your message", hint: "Ask a question or just say hello." },
]

export default function ContactForm() {
  const [topic, setTopic] = useState(topics[0])
  const [status, setStatus] = useState("idle")
  const [draft, setDraft] = useState("")
  const sending = status === "sending" || status === "waiting"

  const [notice, setNotice] = useState(false)
  const uncertain = status === "timeout" || status === "unknown"
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(false), 5500)
    return () => clearTimeout(timer)
  }, [notice])

  function handleShortcut(event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && !event.repeat && !event.nativeEvent.isComposing) {
      event.preventDefault()
      event.currentTarget.requestSubmit()
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (sending || uncertain) return
    const form = event.currentTarget
    const sender = form.elements.namedItem("name").value.trim().replace(/\s+/g, " ")
    const message = form.elements.namedItem("message").value.trim()
    if (!sender || !message) {
      setStatus("invalid")
      form.elements.namedItem(!sender ? "name" : "message").focus()
      return
    }
    const fields = new FormData()
    fields.set("Topic", topic.name)
    fields.set("name", sender)
    fields.set("email", form.elements.namedItem("email").value.trim())
    fields.set("message", message)
    const subject = "[Portfolio] " + topic.name + " - " + sender
    fields.set("access_key", contactFormKey)
    fields.set("subject", subject)
    fields.set("from_name", "EkiZR Portfolio")
    const body = message + "\n\n" + sender + "\n" + fields.get("email")
    setDraft(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`)
    if (!contactFormKey) {
      setStatus("draft")
      return
    }
    if (!navigator.onLine) {
      setStatus("offline")
      return
    }
    setNotice(false)
    setStatus("sending")
    const controller = new AbortController()
    const waiting = setTimeout(() => setStatus("waiting"), 3000)
    const timeout = setTimeout(() => controller.abort(), 90000)
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fields,
        signal: controller.signal,
      })
      const data = await response.json().catch(error => {
        if (error instanceof SyntaxError) return null
        throw error
      })
      if (response.status === 429) {
        setStatus("limited")
      } else if (response.status >= 500) {
        setStatus("unavailable")
      } else if (response.ok && (data?.success === true || data?.success === "true")) {
        form.reset()
        setTopic(topics[0])
        setDraft("")
        setStatus("sent")
        setNotice(true)
      } else {
        setStatus(!response.ok || data?.success != null ? "rejected" : "unknown")
      }
    } catch {
      setStatus(controller.signal.aborted ? "timeout" : navigator.onLine ? "network" : "offline")
    } finally {
      clearTimeout(waiting)
      clearTimeout(timeout)
    }
  }

  return (
    <form
      className="private-mail"
      aria-labelledby="compose-title"
      onSubmit={handleSubmit}
      onKeyDown={handleShortcut}
      onChange={() => { setStatus("idle"); setNotice(false) }}
    >
      <header className="mail-heading">
        <h3 id="compose-title">
          Send a <span>message.</span>
        </h3>
        <span className="mail-private">
          <LockKeyhole size={13} />
          Private
        </span>
      </header>
      <fieldset className="mail-fields" disabled={sending}>
        <fieldset className="mail-subject" aria-labelledby="compose-title">
          <legend>What’s this about?</legend>
          <div className="mail-options">
            {topics.map((item) => (
              <label key={item.name}>
                <input
                  className="sr-only"
                  type="radio"
                  name="topic"
                  value={item.name}
                  checked={topic === item}
                  onChange={() => setTopic(item)}
                />
                <span>
                  <item.icon size={17} aria-hidden="true" />
                  {item.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mail-sender">
          <label>
            Your name
            <UserRound size={16} aria-hidden="true" />
            <input name="name" maxLength={100} autoComplete="name" placeholder="Your full name" required />
          </label>
          <label>
            Email address
            <Mail size={16} aria-hidden="true" />
            <input type="email" name="email" autoComplete="email" placeholder="you@company.com" required />
          </label>
        </div>
        <label className="mail-message">
          <span>{topic.label}</span>
          <textarea name="message" rows={3} placeholder={topic.hint} required />
        </label>
        {status === "waiting" || uncertain ? (
          <div className="mail-progress" role="status" data-waiting={sending}>
            <Clock3 size={20} aria-hidden="true" />
            <div>
              <strong>{uncertain ? "Confirmation unavailable" : "Waiting for confirmation"}</strong>
              <p>{uncertain ? errors[status] : "You can keep browsing this page. No need to send again."}</p>
              {uncertain && <a href={draft}>Open email draft</a>}
            </div>
          </div>
        ) : (
          <div className="contact-actions">
            <div role="status">
              {status === "idle" && <span>I’ll reply by email.</span>}
              {status === "invalid" && <span>Please enter your name and a message.</span>}
              {status === "sent" && (
                <>
                  <Check size={16} /> Message sent
                </>
              )}
              {errors[status] && !uncertain && (
                <span>
                  {errors[status]}{" "}
                  <a className="underline" href={draft}>
                    Open email draft
                  </a>
                </span>
              )}
            </div>
            <button
              aria-busy={sending}
              className="contact-submit"
              title="Send email (Ctrl or Cmd + Enter)"
              aria-keyshortcuts="Control+Enter Meta+Enter"
            >
              {sending ? (
                <>
                  <span className="mail-spinner" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>{contactFormKey ? "Send message" : "Prepare email"} <Send size={17} aria-hidden="true" /></>
              )}
            </button>
          </div>
        )}
      </fieldset>
      {notice && createPortal(
        <div className="mail-receipt" lang="en">
          <Check size={40} aria-hidden="true" />
          <div role="status">
            <strong>Message sent</strong>
            <p>Thanks for reaching out. I’ll reply by email.</p>
          </div>
          <button type="button" aria-label="Dismiss confirmation" onClick={() => setNotice(false)}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>,
        document.body,
      )}
    </form>
  )
}
