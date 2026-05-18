/* eslint-disable react/prop-types */
import { memo, useEffect, useMemo, useRef, useState } from "react"
import { ArrowUpRight, Award, BriefcaseBusiness, Code2, FileText, GraduationCap, ShieldCheck, Sparkles } from "lucide-react"
import AOS from "aos"
import "aos/dist/aos.css"

const FACTS = [
  { label: "Education", value: "Teknik Informatika" },
  { label: "Focus", value: "Frontend Development" },
  { label: "Availability", value: "Open to Work", highlight: true },
]

const JOURNEY = [
  { year: "2021", title: "Started", text: "Mulai membangun fondasi web dan front-end." },
  { year: "2024", title: "Sharper", text: "Merapikan React, Tailwind, data, dan deployment." },
  { year: "Now", title: "Ready", text: "Siap kolaborasi membangun interface yang jelas dan rapi." },
]

const safeReadCount = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]")
    return Array.isArray(value) ? value.length : 0
  } catch {
    return 0
  }
}

const Counter = memo(function Counter({ to, suffix = "" }) {
  const [value, setValue] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()

        let current = 0
        const step = Math.max(1, Math.ceil(to / 42))
        const timer = window.setInterval(() => {
          current = Math.min(current + step, to)
          setValue(current)
          if (current >= to) window.clearInterval(timer)
        }, 32)
      },
      { threshold: 0.5 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [to])

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  )
})

const OpenMetric = memo(function OpenMetric({ icon: Icon, value, suffix = "", label, tone }) {
  return (
    <div className="open-metric">
      <div className="mb-2 flex items-center gap-2 font-mono-jb text-[10px] uppercase tracking-[0.22em]" style={{ color: `${tone}cc` }}>
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="font-syne text-5xl font-extrabold leading-none text-white tabular-nums">
        <Counter to={value} suffix={suffix} />
      </p>
    </div>
  )
})

const PortraitColumn = memo(function PortraitColumn() {
  return (
    <aside className="portrait-column relative" data-aos="fade-right" data-aos-duration="850">
      <div className="portrait-mark pointer-events-none absolute -left-6 top-8 hidden font-syne text-[8rem] font-extrabold leading-none text-[#10b981]/[0.035] lg:block">
        02
      </div>

      <div className="portrait-wrap relative mx-auto w-[min(82vw,390px)]">
        <div className="portrait-frame relative h-[min(61vh,520px)] min-h-[390px] overflow-hidden">
          <img
            src="/Photo.jpg"
            alt="Eki Zulfar Rachman"
            className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.035]"
            loading="lazy"
            style={{ filter: "contrast(1.08) saturate(0.96)" }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,12,9,0)_30%,rgba(2,12,9,0.68)_100%)]" />
          <div className="absolute bottom-5 left-5 right-5">
            <p className="font-mono-jb text-[10px] uppercase tracking-[0.26em] text-[#a3e6d3]">Eki Zulfar Rachman</p>
            <p className="mt-1 font-syne text-xl font-bold text-white">Frontend Developer</p>
          </div>
        </div>

        <div className="absolute -right-7 top-12 hidden origin-top rotate-90 font-mono-jb text-[10px] uppercase tracking-[0.34em] text-[#10b981]/70 sm:block">
          Available for work
        </div>
        <div className="absolute -bottom-5 left-10 h-px w-44 bg-gradient-to-r from-[#10b981] via-[#06b6d4]/50 to-transparent" />
      </div>
    </aside>
  )
})

const FactList = memo(function FactList() {
  return (
    <div className="fact-list">
      {FACTS.map((fact) => (
        <div key={fact.label} className="fact-row">
          <span className="font-mono-jb text-[10px] uppercase tracking-[0.22em] text-[#6fa58f]">{fact.label}</span>
          <span className={fact.highlight ? "font-mono-jb text-[11px] uppercase tracking-[0.16em] text-[#10b981]" : "text-sm font-medium text-[#d8f3e8]"}>
            {fact.value}
          </span>
        </div>
      ))}
    </div>
  )
})

const JourneyLine = memo(function JourneyLine() {
  return (
    <div className="journey-line" data-aos="fade-up" data-aos-delay="120">
      <div className="mb-3 flex items-center gap-3">
        <span className="font-mono-jb text-[10px] uppercase tracking-[0.24em] text-[#f59e0b]/80">Path</span>
        <span className="h-px flex-1 bg-gradient-to-r from-[#f59e0b]/35 via-[#10b981]/18 to-transparent" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {JOURNEY.map((item) => (
          <div key={item.year} className="journey-item">
            <p className="font-mono-jb text-[10px] uppercase tracking-[0.2em] text-[#10b981]/80">{item.year}</p>
            <h3 className="mt-1 font-syne text-sm font-bold text-white">{item.title}</h3>
            <p className="mt-1 text-xs leading-5 text-[#96a39d]">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
})

const AboutPage = () => {
  const { totalProjects, totalCertificates, yearExperience } = useMemo(() => {
    const startDate = new Date("2021-11-06")
    const today = new Date()
    const experience =
      today.getFullYear() -
      startDate.getFullYear() -
      (today < new Date(today.getFullYear(), startDate.getMonth(), startDate.getDate()) ? 1 : 0)

    return {
      totalProjects: safeReadCount("projects"),
      totalCertificates: safeReadCount("certificates"),
      yearExperience: experience,
    }
  }, [])

  useEffect(() => {
    AOS.init({ once: false, offset: 50, duration: 750 })
  }, [])

  return (
    <section
      id="About"
      className="relative flex min-h-screen overflow-hidden px-[5%] py-20 text-white sm:px-[5%] sm:py-24 lg:h-screen lg:px-[10%] lg:py-12"
      itemScope
      itemType="https://schema.org/Person"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

        .font-syne { font-family: 'Syne', sans-serif; }
        .font-mono-jb { font-family: 'JetBrains Mono', monospace; }

        @keyframes fieldDrift {
          from { background-position: 0 0; }
          to { background-position: 96px 96px; }
        }

        @keyframes shapeBreath {
          0%, 100% { border-radius: 58% 42% 46% 54% / 40% 52% 48% 60%; }
          50% { border-radius: 46% 54% 58% 42% / 56% 42% 58% 44%; }
        }

        @keyframes lineReveal {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }

        .about-field {
          background-image:
            linear-gradient(rgba(16,185,129,.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6,182,212,.035) 1px, transparent 1px);
          background-size: 96px 96px;
          animation: fieldDrift 38s linear infinite;
          mask-image: radial-gradient(circle at 44% 42%, #000 0%, transparent 74%);
        }

        .portrait-frame {
          border: 1px solid rgba(16,185,129,.22);
          box-shadow: 0 34px 88px rgba(0,0,0,.48), 0 0 0 1px rgba(6,182,212,.08);
          animation: shapeBreath 11s ease-in-out infinite;
        }

        .section-rule {
          transform-origin: left;
          animation: lineReveal .9s ease forwards;
        }

        .fact-row {
          display: grid;
          grid-template-columns: minmax(7rem, .46fr) minmax(0, 1fr);
          gap: 1rem;
          align-items: center;
          padding: .55rem 0;
        }

        .fact-row + .fact-row,
        .journey-item + .journey-item {
          border-top: 1px solid rgba(16,185,129,.12);
        }

        .open-metrics {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: clamp(1.2rem, 3vw, 3rem);
        }

        .open-metric {
          position: relative;
          padding-top: .8rem;
        }

        .open-metric::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0;
          height: 1px;
          width: min(100%, 8rem);
          background: linear-gradient(90deg, rgba(16,185,129,.75), rgba(6,182,212,.22), transparent);
        }

        .journey-line {
          padding-top: .85rem;
        }

        .journey-item {
          padding-top: .7rem;
        }

        @media (min-width: 768px) {
          .journey-item + .journey-item {
            border-top: 0;
          }
        }

        @media (max-width: 767px) {
          .open-metrics {
            grid-template-columns: 1fr;
            gap: 1.1rem;
          }
        }

        @media (max-width: 430px) {
          .about-title {
            font-size: clamp(2.5rem, 15vw, 3.35rem) !important;
          }
        }
      `}</style>

      <div className="about-field pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-[5%] top-24 h-px bg-gradient-to-r from-transparent via-[#10b981]/24 to-transparent lg:inset-x-[10%]" />

      <div className="relative z-10 container mx-auto flex min-h-0 flex-col justify-center">
        <div className="mb-6 flex items-center gap-3" data-aos="fade-down">
          <span className="font-mono-jb text-[10px] tracking-[0.34em] text-[#10b981]/30">02</span>
          <span className="h-px w-7 bg-[#10b981]/24" />
          <div className="inline-flex items-center gap-2 px-1 py-1">
            <BriefcaseBusiness className="h-3.5 w-3.5 text-[#10b981]" />
            <span className="font-mono-jb text-[10px] uppercase tracking-[0.28em] text-[#10b981]">Candidate Profile</span>
          </div>
          <span className="h-px flex-1 bg-gradient-to-r from-[#10b981]/18 to-transparent" />
        </div>

        <div className="grid min-h-0 items-center gap-10 lg:grid-cols-[minmax(320px,0.78fr)_minmax(0,1.22fr)] xl:gap-16">
          <PortraitColumn />

          <main data-aos="fade-left" data-aos-duration="850">
            <p className="font-mono-jb text-[10px] uppercase tracking-[0.34em] text-[#06b6d4]/70">Frontend profile for real opportunities</p>

            <h2
              className="about-title mt-4 max-w-4xl font-syne text-[clamp(3.05rem,6vw,5.9rem)] font-extrabold leading-[0.94] text-white"
              itemProp="name"
            >
              Eki Zulfar
              <span className="block bg-[linear-gradient(135deg,#10b981_0%,#06d6a0_42%,#06b6d4_82%,#f59e0b_118%)] bg-clip-text text-transparent">
                Rachman.
              </span>
            </h2>

            <div className="mt-5 h-px w-[min(430px,72vw)] overflow-hidden bg-[#10b981]/12">
              <span className="section-rule block h-full w-full bg-gradient-to-r from-[#10b981] via-[#06b6d4]/60 to-transparent" />
            </div>

            <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(260px,0.56fr)]">
              <div>
                <p className="max-w-2xl text-[15px] leading-8 text-[#96a39d]">
                  Saya adalah mahasiswa <span className="font-semibold text-[#d8f3e8]">Teknik Informatika</span> yang berfokus pada pengembangan{" "}
                  <span className="font-semibold text-[#d8f3e8]">Front-End</span>. Saya membangun interface yang jelas, responsif, dan punya detail visual
                  yang rapi tanpa mengorbankan keterbacaan.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#06b6d4]/22 bg-[#06b6d4]/6 px-3 py-1.5 font-mono-jb text-[10px] uppercase tracking-[0.16em] text-[#67e8f9]">
                    <Code2 className="h-3.5 w-3.5" />
                    Frontend Developer
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#10b981]/22 bg-[#10b981]/6 px-3 py-1.5 font-mono-jb text-[10px] uppercase tracking-[0.16em] text-[#a3e6d3]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Open to Work
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#f59e0b]/22 bg-[#f59e0b]/7 px-3 py-1.5 font-mono-jb text-[10px] uppercase tracking-[0.16em] text-[#facc15]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    Teknik Informatika
                  </span>
                </div>
              </div>

              <FactList />
            </div>

            <div className="open-metrics mt-7">
              <OpenMetric icon={Code2} value={totalProjects} label="Projects" tone="#10b981" />
              <OpenMetric icon={Award} value={totalCertificates} label="Certificates" tone="#06b6d4" />
              <OpenMetric icon={Sparkles} value={yearExperience} suffix="+" label="Years Exp" tone="#f59e0b" />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://drive.google.com/drive/folders/1BOm51Grsabb3zj6Xk27K-iRwI1zITcpo"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-[#10b981] px-5 py-3 font-mono-jb text-xs font-bold text-[#020c09] transition duration-300 hover:-translate-y-0.5 hover:bg-[#06d6a0]"
              >
                <FileText className="h-4 w-4" />
                Download CV
                <ArrowUpRight className="h-3.5 w-3.5 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href="#Portofolio"
                className="group inline-flex items-center gap-2 rounded-full border border-[#10b981]/22 bg-transparent px-5 py-3 font-mono-jb text-xs font-bold text-[#d1d5db] transition duration-300 hover:-translate-y-0.5 hover:border-[#06b6d4]/40 hover:text-white"
              >
                <Code2 className="h-4 w-4 text-[#06b6d4]" />
                View Projects
              </a>
            </div>

            <div className="mt-6">
              <JourneyLine />
            </div>
          </main>
        </div>

        <meta itemProp="jobTitle" content="Frontend Developer" />
        <meta itemProp="knowsAbout" content="React, JavaScript, Tailwind CSS, Node.js, Firebase, Web Development" />
        <span className="hidden" itemProp="description">
          Frontend Developer and Teknik Informatika student focused on readable, responsive web interfaces.
        </span>
      </div>
    </section>
  )
}

export default memo(AboutPage)
