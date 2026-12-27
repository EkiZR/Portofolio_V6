import useReveal from "../../shared/useReveal"
import { ArrowUpRight, FileText, Github, Instagram, Linkedin, Music2, Youtube } from "lucide-react"

const profiles = [
  [Linkedin, "LinkedIn", "Eki Zulfar Rachman", "https://www.linkedin.com/in/ekizr/"],
  [Github, "GitHub", "@EkiZR", "https://github.com/EkiZR"],
  [FileText, "Résumé", "View CV", "/cv"],
]

export default function SocialLinks() {
  const profilesReveal = useReveal()
  return (
    <nav {...profilesReveal} aria-label="Profiles and CV" className="contact-directory">
      {profiles.map(([Icon, name, label, url]) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer">
          <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
          {name}
          <span>{label}</span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      ))}
      <div>
        <a href="https://www.instagram.com/ekizr_/?hl=id" target="_blank" rel="noopener noreferrer">
          <Instagram size={16} aria-hidden="true" /> Instagram
        </a>
        <a href="https://www.youtube.com/@eki_zulfar" target="_blank" rel="noopener noreferrer">
          <Youtube size={17} aria-hidden="true" /> YouTube
        </a>
        <a href="https://tiktok.com/@eki_zulfar" target="_blank" rel="noopener noreferrer">
          <Music2 size={16} aria-hidden="true" /> TikTok
        </a>
      </div>
    </nav>
  )
}
