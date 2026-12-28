import { useInView } from "react-intersection-observer"
import { memo, useState } from "react"
import PropTypes from "prop-types"
import { Github, Linkedin, Mail, ArrowUpRight, Instagram, Terminal } from "lucide-react"
import TypingRole from "./TypingRole"
import CodeTerminal from "./CodeTerminal"
import "./Home.css"
const TECH_STACK = ["React", "JavaScript", "Node.js", "Tailwind"]
const SOCIAL_LINKS = [
  { icon: Github, link: "https://github.com/EkiZR", label: "GitHub" },
  { icon: Linkedin, link: "https://www.linkedin.com/in/ekizr/", label: "LinkedIn" },
  { icon: Instagram, link: "https://www.instagram.com/ekizr_/?hl=id", label: "Instagram" },
]

function TechPill({ tech, delay }) {
  return (
    <span
      className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-md border border-[rgba(52,211,153,0.22)] bg-[rgba(6,24,17,0.62)] px-3 py-1.5 text-xs font-mono text-[#b4c4bb] shadow-[inset_0_1px_0_rgba(243,247,244,0.06),0_0_16px_rgba(16,185,129,0.04)] transition-all duration-300 cursor-default hero-fade-5 hover:-translate-y-0.5 hover:border-[#6ee7b7]/45 hover:text-[#f3f7f4]"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-[#e6c675]/14 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
      <Terminal className="relative w-3 h-3 text-[#6ee7b7]/80" />
      <span className="relative">{tech}</span>
    </span>
  )
}

function CTAButton({ href, text, primary }) {
  return primary ? (
    <a
      href={href}
      className="group relative flex items-center gap-2 overflow-hidden rounded-md bg-gradient-to-r from-[#10b981] to-[#34d399] px-6 py-3 text-[#020c08] text-sm font-bold font-mono tracking-wider shadow-[0_14px_36px_rgba(16,185,129,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:gap-3"
    >
      <span className="absolute inset-0 bg-gradient-to-r from-[#34d399] to-[#e6c675] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
      <span className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent" />
      <span className="relative z-10">{text}</span>
      <ArrowUpRight className="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  ) : (
    <a
      href={href}
      className="group flex items-center gap-2 rounded-md border border-[#10b981]/24 bg-[#041912]/50 px-6 py-3 text-[#f3f7f4] text-sm font-mono tracking-wider transition-all duration-300 hover:-translate-y-0.5 hover:gap-3 hover:border-[#e6c675]/50 hover:bg-[#10b981]/10 hover:text-white"
    >
      <span>{text}</span>
      <Mail className="w-4 h-4 text-[#6ee7b7] opacity-80 group-hover:text-[#e6c675] group-hover:opacity-100 transition-all" />
    </a>
  )
}

function SocialLink({ icon: Icon, link, label }) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="group w-9 h-9 flex items-center justify-center border border-[#10b981]/20 bg-[rgba(6,24,17,0.5)] rounded-sm text-[#6b8075] hover:text-[#6ee7b7] hover:border-[#e6c675]/45 hover:bg-[#10b981]/10 transition-all duration-300 hover:-translate-y-0.5"
    >
      <Icon className="w-4 h-4" />
    </a>
  )
}

TechPill.propTypes = { tech: PropTypes.string, delay: PropTypes.number }
CTAButton.propTypes = { href: PropTypes.string, text: PropTypes.string, primary: PropTypes.bool }
SocialLink.propTypes = { icon: PropTypes.elementType, link: PropTypes.string, label: PropTypes.string }
function Home({ projects }) {
  const [ready, setReady] = useState(false)
  const hero = useInView({ initialInView: true, fallbackInView: true, rootMargin: "-24px 0px" })
  const { ref, inView } = useInView({ fallbackInView: true })
  return (
    <div
      className="min-h-screen relative px-[5%] sm:px-[5%] lg:px-[10%]"
      style={{ background: "transparent" }}
      ref={hero.ref}
      data-in-view={hero.inView}
      id="Home"
    >
      {/* ── CONTENT ── */}
      <div className="relative z-10 container mx-auto min-h-screen">
        <div className="hero-layout flex flex-col lg:flex-row items-center justify-center min-h-screen gap-16 lg:gap-0 pt-28 pb-16 lg:pt-28 lg:pb-16">
          {/* ── LEFT COLUMN ── */}
          <div className="hero-copy relative w-full lg:w-[55%] order-1">
            {/* Zero-blur soft sunlit canopy glow behind hero copy */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 top-4 h-72 w-72 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(16,185,129,0.14) 0%, rgba(245,158,11,0.05) 45%, transparent 72%)",
              }}
            />

            <div className="hero-content relative md:space-y-7">
              <div className="hero-fade-2 inline-flex items-center gap-3 overflow-hidden rounded-full border border-[rgba(52,211,153,0.24)] bg-[rgba(6,24,17,0.62)] px-3.5 py-2 shadow-[inset_0_1px_0_rgba(243,247,244,0.08),0_0_24px_rgba(16,185,129,0.06)]">
                <span className="relative flex h-2 w-2">
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10b981] shadow-[0_0_10px_rgba(16,185,129,0.9)]" />
                </span>
                <span className="h-px w-8 bg-gradient-to-r from-[#10b981]/75 to-[#e6c675]/45 reveal-line" />
                <span className="text-[11px] font-mono-jb text-[#f3f7f4] tracking-[0.16em] md:tracking-[0.24em] uppercase">Eki<span className="md:hidden font-mono-jb"> Zulfar Rachman</span></span>
                <span className="hidden md:inline text-[11px] font-mono-jb text-[#34d399]/40">/</span>
                <span className="hidden md:inline text-[11px] font-mono-jb text-[#6ee7b7]/90 tracking-[0.24em] uppercase">
                  Web Developer
                </span>
              </div>

              {/* Headline */}
              <div ref={ref} data-playing={inView} className="hero-heading hero-fade-3 relative max-w-3xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-5 -top-3 h-10 w-10 rounded-tl-2xl border-l border-t border-[#6ee7b7]/30"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-3 left-1 h-px w-[min(72vw,520px)] overflow-hidden bg-[#10b981]/12"
                >
                  <span className="signal-sweep block h-full w-1/2 bg-gradient-to-r from-transparent via-[#e6c675]/70 to-transparent" />
                </div>
                <h1
                  lang="en"
                  className="holo-title font-syne text-[clamp(3rem,7vw,5.5rem)] font-extrabold leading-[1.0] tracking-tight"
                >
                  <span className="sr-only">Eki Zulfar Rachman — </span>
                  <span className="hero-word text-[#f3f7f4] drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]">Building</span>{" "}
                  <br />
                  <span
                    className="hero-word relative"
                    style={{
                      background: "linear-gradient(135deg, #10b981 0%, #6ee7b7 56%, #e6c675 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Modern
                  </span>{" "}
                  <span className="hero-word name-shimmer">Digital</span>{" "}
                  <br className="md:hidden" />
                  <span className="hero-word name-shimmer">Interfaces.</span>
                </h1>
              </div>

              <TypingRole ready={ready} />

              <p className="hero-fade-4 relative max-w-xl border-l border-[rgba(52,211,153,0.24)] pl-4 text-base leading-relaxed text-[#b4c4bb] font-light">
                <span
                  aria-hidden="true"
                  className="absolute -left-px top-0 h-12 w-px bg-gradient-to-b from-[#10b981] via-[#e6c675]/65 to-transparent"
                />
                I build <span className="text-[#f3f7f4] font-normal">responsive websites</span> and{" "}
                <span className="text-[#6ee7b7] font-normal">web applications</span> that help teams manage their work and stay connected.
              </p>

              <div className="hero-stack hero-fade-5 flex flex-wrap gap-2">
                {TECH_STACK.map((t, i) => (
                  <TechPill key={t} tech={t} delay={i * 80} />
                ))}
              </div>

              <div className="hero-actions hero-fade-6 flex flex-row gap-3 flex-wrap">
                <CTAButton href="#Portofolio" text="View Projects" primary />
                <CTAButton href="#Contact" text="Contact Me" />
              </div>

              {/* Social icons */}
              <div className="hero-socials hero-fade-6 pt-2">
                <div className="divider-line mb-4 w-48" />
                <div className="flex gap-2">
                  {SOCIAL_LINKS.map((s) => (
                    <SocialLink key={s.label} {...s} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="w-full lg:w-[45%] flex items-center justify-center order-2 hero-right lg:pl-8">
            <CodeTerminal projects={projects} ready={ready} onReady={setReady} />
          </div>
        </div>
      </div>
    </div>
  )
}

Home.propTypes = { projects: PropTypes.object.isRequired }

export default memo(Home)

