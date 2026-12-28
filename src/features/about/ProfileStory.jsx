import { useEffect } from "react"
import PropTypes from "prop-types"
import { Link } from "react-router-dom"
import { ArrowUpRight, GraduationCap } from "lucide-react"
import useReveal from "../../shared/useReveal"
import usePointerMotion from "../../shared/usePointerMotion"
import Workstation from "./Workstation"
import StoryIllustration from "./StoryIllustration"
import "./ProfileStory.css"

const work = [
  {
    title: "Web Developer",
    organization: "Freelance",
    period: "Dec 2024 – Present",
    details: [
      "I build responsive websites with React, JavaScript, and Tailwind CSS.",
      "I built real-time discussions into a class dashboard so each assignment has its own thread.",
    ],
  },
  {
    title: "Network Technician Intern",
    organization: "Internship",
    period: "Jan – Jul 2024",
    details: [
      "I helped technicians install network equipment and trace connection problems.",
      "I learned the basics of MikroTik configuration in the field.",
    ],
  },
]

const campus = [
  {
    title: "Copywriting & Data Analysis Staff",
    organization: "Campus media",
    period: "Current",
    details: [
      "I write campus news and adapt stories for social media, from captions to visual references.",
      "I use student surveys to help our editorial team choose what to cover next.",
    ],
  },
  {
    title: "Research & Development Staff",
    organization: "HIMAIF UBSI",
    period: "Feb 2026",
    details: [
      "I reviewed feedback from Informatics students to find gaps in our events and programs.",
      "I suggested changes to how our team coordinated activities based on that feedback.",
    ],
  },
]

function Role({ role }) {
  const reveal = useReveal()
  const pointer = usePointerMotion()
  return (
    <li {...reveal} {...pointer} className="story-role">
      <div className="role-content">
        <div className="story-meta">
          <span>{role.organization}</span>
          <span>{role.period}</span>
        </div>
        <h3>{role.title}</h3>
        <ul className="profile-copy">
          {role.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      </div>
    </li>
  )
}

Role.propTypes = {
  role: PropTypes.shape({
    title: PropTypes.string.isRequired,
    organization: PropTypes.string.isRequired,
    period: PropTypes.string.isRequired,
    details: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
}

export default function ProfileStory() {
  const career = useReveal()
  const university = useReveal()
  const laptopPointer = usePointerMotion()
  const campusPointer = usePointerMotion()

  useEffect(() => {
    const sections = ["top", "journey", "education"].map((id) => document.getElementById(id))
    let previous
    function track() {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const current = atEnd
        ? sections.at(-1)
        : sections.findLast((el) => el.getBoundingClientRect().top <= window.innerHeight * 0.35)
      if (!current || current === previous) return
      if (previous && window.location.hash !== "#" + current.id) {
        window.history.replaceState(window.history.state, "", "#" + current.id)
      }
      previous = current
    }
    track()
    window.addEventListener("scroll", track, { passive: true })
    return () => window.removeEventListener("scroll", track)
  }, [])

  return (
    <>
      {[
        {
          id: "journey",
          reveal: career,
          pointer: laptopPointer,
          label: "01 / Career",
          title: "Work",
          accent: "experience.",
          art: Workstation,
          roles: work,
        },
        {
          id: "education",
          reveal: university,
          pointer: campusPointer,
          label: "02 / Education",
          title: "Campus",
          accent: "life.",
          art: StoryIllustration,
          roles: campus,
        },
      ].map(({ id, reveal, pointer, label, title, accent, art: Artwork, roles }) => (
        <section key={id} id={id} className="profile-story" aria-labelledby={id + "-title"}>
          <header>
            <p className="profile-label">{label}</p>
            <h2 id={id + "-title"}>
              {title} <em>{accent}</em>
            </h2>
          </header>
          <div {...reveal} {...pointer} className="story-art">
            <div className="story-model"><Artwork /></div>
          </div>
          <div className="story-body">
            {id === "education" && (
              <p className="story-degree">
                <GraduationCap size={26} aria-hidden="true" />
                <span>
                  <strong>Universitas Bina Sarana Informatika</strong>
                  <span>Bachelor’s in Informatics · Sep 2025 – Present</span>
                </span>
              </p>
            )}
            <ol>
              {roles.map((role) => (
                <Role key={role.organization} role={role} />
              ))}
            </ol>
            {id === "journey" && (
              <Link className="profile-link story-projects" to="/#Portofolio">
                Explore projects <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        </section>
      ))}
    </>
  )
}
