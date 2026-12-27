import useReveal from "../../shared/useReveal"
import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { email } from "./profile"
import ContactForm from "./ContactForm"
import { useInView } from "react-intersection-observer"

import SocialLinks from "./SocialLinks"
import GuestbookSection from "./GuestbookSection"
import { hasBackend } from "../../shared/config"
import "./Contact.css"

function ContactIntro() {
  const heading = useReveal()
  const [copyStatus, setCopyStatus] = useState("")
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopyStatus("Copied!")
    } catch {
      setCopyStatus("Select the address to copy it manually.")
    }
  }

  return (
    <header {...heading} data-reveal="left" className="contact-intro">
      <div className="contact-kicker">
        04 <span /> Contact
      </div>
      <h2 id="contact-heading">
        Let’s <strong>connect.</strong>
        <svg className="contact-plane" viewBox="0 0 260 150" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="contact-wing" x1="0" y1="1" x2="1" y2="0">
              <stop stopColor="#10b981" />
              <stop offset="1" stopColor="#bcfff1" />
            </linearGradient>
          </defs>
          <path
            d="M5 122C78 154 140 59 97 67C59 74 103 167 183 80"
            stroke="#6ee7b7"
            strokeOpacity=".65"
            strokeWidth="1.6"
            strokeDasharray="5 6"
          />
          <g className="contact-stars" fill="#bcfff1">
            <path d="M115 4q1 13 12 14-11 1-12 14-1-13-12-14 11-1 12-14" />
            <path d="M241 93q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10" />
          </g>
          <g className="contact-fold">
            <path d="M148 52L249 8L175 68Z" fill="url(#contact-wing)" />
            <path d="M175 68L249 8L190 76L181 98Z" fill="#047857" />
            <path d="M181 98L190 76L203 82Z" fill="#06b6d4" />
            <path d="M185 70L249 8L221 95Z" fill="url(#contact-wing)" />
            <path d="M148 52L249 8L185 70" stroke="#dbfff6" strokeWidth="1.3" />
          </g>
        </svg>
        <svg className="contact-ink" viewBox="0 0 280 25" fill="none" aria-hidden="true">
          <path
            pathLength="1"
            d="M3 18Q103 -1 275 6Q132 8 69 22"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </h2>
      <div className="contact-address">
        <a href={`mailto:${email}`}>{email}</a>
        <button
          type="button"
          onClick={copyEmail}
          onBlur={() => setCopyStatus("")}
          aria-label="Copy email address"
          title="Copy email address"
        >
          {copyStatus === "Copied!" ? <Check size={18} /> : <Copy size={18} />}
        </button>
        <span role="status">{copyStatus}</span>
      </div>
    </header>
  )
}

export default function ContactPage() {
  const { ref, inView } = useInView({ rootMargin: "-24px 0px", fallbackInView: true })
  const inbox = useReveal()

  return (
    <section
      id="Contact"
      lang="en"
      aria-labelledby="contact-heading"
      className="bg-transparent px-[5%] text-[#f3f7f4] lg:px-[7%]"
    >
      <div className="contact-layout" ref={ref} data-visible={inView}>
        <ContactIntro />
        <div {...inbox} className="contact-inbox">
          <ContactForm />
        </div>
        <SocialLinks />
      </div>
      {hasBackend && <GuestbookSection />}
    </section>
  )
}
