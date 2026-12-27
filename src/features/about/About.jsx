import { CountSkeleton } from "../../shared/ui/LoadingScreen"
import Portrait from "./OrbitPortrait"
import ProfileBio from "./ProfileBio"
import { memo } from "react"
import PropTypes from "prop-types"
import { Link } from "react-router-dom"
import { ArrowUpRight, Award, BriefcaseBusiness, Layers3, FileText } from "lucide-react"
import "./About.css"
import useReveal from "../../shared/useReveal"

function AboutPage({ projectCount, certificateCount, onSelectTab }) {
  const portrait = useReveal()
  const heading = useReveal()
  const bio = useReveal()
  const actions = useReveal()
  const projects = useReveal()
  const certificates = useReveal()
  const journey = useReveal()
  const stats = [
    { reveal: projects, label: "Projects", value: projectCount, icon: Layers3, tab: 0 },
    { reveal: certificates, label: "Certificates", value: certificateCount, icon: Award, tab: 1 },
    { reveal: journey, label: "Freelance since", value: 2024, icon: BriefcaseBusiness },
  ]

  function openTab(tab) {
    onSelectTab(tab)
    const portfolio = document.getElementById("Portofolio")
    portfolio?.focus({ preventScroll: true })
    portfolio?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  return (
    <section
      id="About"
      lang="en"
      aria-labelledby="about-name"
      itemID="https://ekizr.com/#eki"
      itemScope
      itemType="https://schema.org/Person"
      className="relative bg-transparent px-[5%] py-24 text-[#f3f7f4] lg:px-[7%] lg:py-52"
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-y-5 md:gap-y-7 md:grid-cols-[42%_minmax(0,1fr)] md:gap-x-[5%] lg:gap-x-[6%]">
        <div {...portrait} data-reveal="left" className="mx-auto w-full max-w-xl max-md:row-start-2 md:max-w-none">
          <Portrait />
        </div>

        <div className="contents md:flex md:min-w-0 md:flex-col md:gap-5 xl:gap-6">
          <header {...heading} data-reveal="right" className="mx-auto w-full max-w-xl text-left max-md:row-start-1 md:max-w-none">
            <div className="mb-4 md:mb-5 flex items-center gap-3 font-mono-jb text-[11px] uppercase tracking-[.22em] text-emerald-300">
              <span className="rounded border border-emerald-500/30 bg-emerald-500/5 px-2 py-1 font-mono-jb">02</span>
              <span className="h-px w-10 bg-emerald-400/40" />
              About me
            </div>
            <h2
              id="about-name"
              itemProp="name"
              className="font-syne text-[clamp(2.25rem,9.6vw,4.5rem)] font-extrabold leading-[1.04] tracking-[-.045em] md:text-[clamp(2rem,4.6vw,4.8rem)]"
            >
              Eki Zulfar{" "}
              <span className="block w-fit bg-[linear-gradient(115deg,#34d399,#06d6a0_45%,#06b6d4)] bg-clip-text pb-1 font-syne text-transparent">
                Rachman
              </span>
            </h2>
            <p
              itemProp="jobTitle"
              className="about-role mt-3 md:mt-4 flex items-center gap-2 font-mono-jb text-base text-emerald-100 sm:text-lg"
            >
              <span aria-hidden="true" className="font-mono-jb text-emerald-400">
                &lt;{" "}
              </span>
              Web Developer
              <span aria-hidden="true" className="font-mono-jb text-cyan-400">
                {" "}
                /&gt;
              </span>
            </p>
          </header>

          <div className="mx-auto w-full max-w-xl space-y-6 md:mx-0 md:max-w-none xl:space-y-7">
            <div {...bio} className="max-w-[68ch] text-[15px] leading-7 text-[#bed0c8] lg:text-base lg:leading-7">
              <ProfileBio />
            </div>
            <nav aria-label="Portfolio highlights" className="about-stats grid grid-cols-6 gap-2 lg:gap-3">
              {stats.map(({ reveal, label, value, icon: Icon, tab }) => {
                const isJourney = tab === undefined
                const Action = isJourney ? Link : "button"
                const actionProps = isJourney
                  ? { to: "/about#journey" }
                  : { type: "button", onClick: () => openTab(tab) }
                return (
                  <Action
                    key={label}
                    {...actionProps}
                    {...reveal}
                    className="about-stat backdrop-blur-md group relative isolate flex flex-col items-start gap-1 overflow-hidden rounded-2xl border py-4"
                  >
                    <span className="mb-2 flex w-full items-center justify-between">
                      <Icon className="stat-icon" aria-hidden="true" size={22} strokeWidth={1.7} />
                      <ArrowUpRight
                        aria-hidden="true"
                        size={16}
                        className="stat-arrow size-4"
                      />
                    </span>
                    <span className="font-mono-jb text-2xl font-bold tabular-nums xl:text-4xl">
                      {value ?? <CountSkeleton />}
                    </span>
                    <span className="font-mono-jb text-[10px] text-[#c5dcd5] min-[360px]:text-[11px] lg:text-xs">
                      {label}
                    </span>
                    <svg
                      aria-hidden="true"
                      className="stat-art"
                      viewBox="0 0 100 100"
                      fill="none"
                      stroke="currentColor"
                    >
                      {Array.from({ length: 7 }, (_, i) => (
                        <g key={i}>
                          {tab === 0 && <path d={`M4 ${30 + i * 8} l46 -22 46 22 -46 22Z`} />}
                          {tab === 1 && <circle cx="50" cy="50" r={12 + i * 6} />}

                          {isJourney && (
                            <rect
                              x={14 + i * 5}
                              y={12 + i * 5}
                              width="62"
                              height="62"
                              rx="12"
                              transform="rotate(-22 50 50)"
                            />
                          )}
                        </g>
                      ))}
                    </svg>
                  </Action>
                )
              })}
            </nav>
            <div {...actions} className="flex flex-wrap gap-3">
              <Link
                to="/about"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#10b981] px-4 font-mono-jb text-sm font-bold text-[#020c09] shadow-[0_14px_36px_#10b98130] transition hover:bg-emerald-400 focus-visible:outline-cyan-300 motion-safe:hover:-translate-y-0.5 max-sm:grow lg:px-6"
              >
                Full profile
                <ArrowUpRight
                  size={17}
                  aria-hidden="true"
                  className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </Link>
              <a
                href="/cv"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-[#031610]/50 px-4 font-mono-jb text-sm text-white backdrop-blur-sm transition hover:border-cyan-400/60 hover:bg-cyan-500/10 focus-visible:outline-cyan-300 motion-safe:hover:-translate-y-0.5 max-sm:grow lg:px-6"
              >
                <FileText size={17} aria-hidden="true" className="text-emerald-300" />
                View CV
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

AboutPage.propTypes = {
  onSelectTab: PropTypes.func.isRequired,
  projectCount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  certificateCount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
}

export default memo(AboutPage)
