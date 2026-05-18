import React, { useState, useEffect, useCallback, memo, useRef } from "react"
import { Helmet } from "react-helmet-async"
import { Github, Linkedin, Mail, ArrowUpRight, Instagram, Terminal, Cpu } from "lucide-react"

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const TYPING_SPEED = 90
const ERASING_SPEED = 45
const PAUSE_DURATION = 2200
const WORDS = ["Junior Network Engineer", "Tech Enthusiast", "Digital Experience Builder"]
const TECH_STACK = ["React", "JavaScript", "Node.js", "Tailwind"]
const SOCIAL_LINKS = [
  { icon: Github, link: "https://github.com/EkiZR", label: "GitHub" },
  { icon: Linkedin, link: "https://www.linkedin.com/in/ekizr/", label: "LinkedIn" },
  { icon: Instagram, link: "https://www.instagram.com/ekizr_/?hl=id", label: "Instagram" },
]

// ─── CODE LINES for terminal animation ────────────────────────────────────────
const CODE_LINES = [
  { indent: 0, text: "const developer = {", color: "#e2e8f0" },
  { indent: 1, text: 'name: "Eki Zulfar Rachman",', color: "#a3e6d3" },
  { indent: 1, text: 'role: "Frontend Developer",', color: "#a3e6d3" },
  { indent: 1, text: 'stack: ["React", "Node.js", "JavaScript"],', color: "#a3e6d3" },
  { indent: 1, text: 'principle: "Leveraging AI as a professional tool, not a replacement.",', color: "#93c5fd" },
  { indent: 1, text: 'focus: "building engaging websites",', color: "#f59e0b" },
  { indent: 1, text: "build: () => {", color: "#e2e8f0" },
  { indent: 2, text: 'return "interactive digital experiences";', color: "#c084fc" },
  { indent: 1, text: "}", color: "#e2e8f0" },
  { indent: 0, text: "}", color: "#e2e8f0" },
]

// ─── NOISE SVG ────────────────────────────────────────────────────────────────
// ─── HEX GRID ────────────────────────────────────────────────────────────────
// ─── SCANLINE ────────────────────────────────────────────────────────────────
// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
const StatusBadge = memo(() => (
  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border border-[#10b981]/30 bg-[#10b981]/5 backdrop-blur-sm hero-fade-1">
    <span className="text-[#10b981] text-xs font-mono tracking-widest uppercase">{"{ }"}</span>
    <span className="w-px h-3 bg-[#10b981]/30" />
    <span className="text-[#10b981] text-xs font-mono tracking-widest uppercase">Frontend Developer</span>
  </div>
))

// ─── TECH PILL ────────────────────────────────────────────────────────────────
const TechPill = memo(({ tech, delay }) => (
  <span
    className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-md border border-[#10b981]/25 bg-[#031610]/55 px-3 py-1.5 text-xs font-mono text-[#a3e6d3] shadow-[inset_0_1px_0_rgba(163,230,211,0.05),0_0_18px_rgba(16,185,129,0.04)] backdrop-blur-sm transition-all duration-300 cursor-default hero-fade-5 hover:-translate-y-0.5 hover:border-[#06b6d4]/45 hover:text-white"
    style={{ animationDelay: `${delay}ms` }}
  >
    <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-[#06b6d4]/10 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
    <Terminal className="relative w-3 h-3 opacity-70" />
    <span className="relative">{tech}</span>
  </span>
))

// ─── CTA BUTTON ───────────────────────────────────────────────────────────────
const CTAButton = memo(({ href, text, primary }) => (
  <a href={href}>
    {primary ? (
      <button className="group relative flex items-center gap-2 overflow-hidden rounded-md bg-[#10b981] px-6 py-3 text-[#020c09] text-sm font-bold font-mono tracking-wider shadow-[0_18px_45px_rgba(16,185,129,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:gap-3 hover:bg-[#0d9e72]">
        <span className="absolute inset-0 bg-[#06b6d4] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
        <span className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        <span className="relative z-10">{text}</span>
        <ArrowUpRight className="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </button>
    ) : (
      <button className="group flex items-center gap-2 rounded-md border border-[#10b981]/18 bg-[#031610]/35 px-6 py-3 text-[#d1d5db] text-sm font-mono tracking-wider backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:gap-3 hover:border-[#06b6d4]/45 hover:bg-[#06b6d4]/5 hover:text-white">
        <span>{text}</span>
        <Mail className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
      </button>
    )}
  </a>
))

// ─── SOCIAL LINK ──────────────────────────────────────────────────────────────
const SocialLink = memo(({ icon: Icon, link, label }) => (
  <a
    href={link} target="_blank" rel="noopener noreferrer" aria-label={label}
    className="group w-9 h-9 flex items-center justify-center border border-white/10 rounded-sm text-[#6b7280] hover:text-[#10b981] hover:border-[#10b981]/40 transition-all duration-300 hover:-translate-y-0.5"
  >
    <Icon className="w-4 h-4" />
  </a>
))

// ─── ANIMATED TERMINAL ─────────────────────────────────────────────────────────
const CodeTerminal = memo(() => {
  const [visibleLines, setVisibleLines] = useState(0)
  const [activeLine, setActiveLine] = useState(0)
  const [cursorVisible, setCursorVisible] = useState(true)

  useEffect(() => {
    if (visibleLines >= CODE_LINES.length) {
      const t = setTimeout(() => setVisibleLines(0), 3200)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      setVisibleLines(v => v + 1)
      setActiveLine(visibleLines)
    }, 340)
    return () => clearTimeout(t)
  }, [visibleLines])

  useEffect(() => {
    const t = setInterval(() => setCursorVisible(v => !v), 530)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="relative w-full max-w-[520px] mx-auto [perspective:1100px]">
      <div className="absolute -inset-10 rounded-[2rem] bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.16),transparent_48%)] blur-3xl pointer-events-none" />
      <div className="absolute -inset-x-8 -bottom-10 h-24 rounded-full bg-[#06b6d4]/12 blur-2xl pointer-events-none" />
      <div
        className="holo-beam pointer-events-none absolute inset-x-12 bottom-[-52px] top-20 bg-gradient-to-b from-[#06b6d4]/0 via-[#10b981]/10 to-[#06b6d4]/18 blur-[2px]"
        style={{ clipPath: "polygon(50% 100%, 0 0, 100% 0)" }}
      />

      <div className="holo-base pointer-events-none absolute -inset-x-3 bottom-[-36px] h-16 rounded-[50%] border border-[#10b981]/18 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.22),transparent_66%)] blur-[1px]" />
      <div className="holo-base-delayed pointer-events-none absolute inset-x-8 bottom-[-26px] h-10 rounded-[50%] border border-[#06b6d4]/18" />

      <div
        className="holo-panel relative rounded-2xl overflow-hidden"
        style={{
          background: "linear-gradient(135deg, rgba(7,27,20,0.78) 0%, rgba(3,15,12,0.9) 58%, rgba(4,26,30,0.72) 100%)",
          border: "1px solid rgba(16,185,129,0.24)",
          boxShadow: "0 34px 90px rgba(0,0,0,0.58), 0 0 0 1px rgba(6,182,212,0.08), 0 0 54px rgba(16,185,129,0.10), inset 0 1px 0 rgba(163,230,211,0.08)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_16%,rgba(16,185,129,0.14),transparent_30%),radial-gradient(circle_at_82%_18%,rgba(6,182,212,0.12),transparent_32%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-30 bg-[linear-gradient(to_bottom,transparent,rgba(6,182,212,0.08),transparent)] holo-scan" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#06b6d4]/70 to-transparent" />
        <div className="pointer-events-none absolute inset-y-8 left-0 w-px bg-gradient-to-b from-transparent via-[#10b981]/50 to-transparent" />
        <div className="pointer-events-none absolute inset-y-8 right-0 w-px bg-gradient-to-b from-transparent via-[#06b6d4]/50 to-transparent" />
        {/* Title bar */}
        <div
          className="relative flex items-center justify-between px-4 py-3 border-b border-[#10b981]/10"
          style={{ background: "rgba(2,12,9,0.42)" }}
        >
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
            <div className="w-3 h-3 rounded-full bg-[#28c840]" />
          </div>
          <span className="text-[10px] font-mono text-[#a3e6d3]/50 tracking-[0.22em]">developer.js</span>
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-[#10b981]/60">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981] shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
            status
          </div>
        </div>

        {/* Tab strip */}
        <div className="relative flex items-center border-b border-[#10b981]/10 px-2">
          <div className="flex items-center gap-2 px-3 py-2 border-b-2 border-[#10b981] bg-[#10b981]/8 shadow-[0_8px_24px_rgba(16,185,129,0.08)]">
            <div className="w-2 h-2 rounded-full bg-[#10b981] shadow-[0_0_10px_rgba(16,185,129,0.7)]" />
            <span className="text-[10px] font-mono text-[#10b981]">developer.js</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 opacity-40">
            <div className="w-2 h-2 rounded-full bg-[#6b7280]" />
            <span className="text-[10px] font-mono text-[#6b7280]">portfolio.jsx</span>
          </div>
        </div>

        {/* Code area */}
        <div className="relative p-5 font-mono text-xs leading-6 min-h-[300px]">
          <div className="pointer-events-none absolute inset-5 rounded-xl bg-[#020c09]/24 shadow-[inset_0_0_36px_rgba(16,185,129,0.05)]" />
          <div className="relative flex gap-4">
            {/* Gutter */}
            <div className="flex flex-col items-end min-w-[1.2rem] select-none">
              {CODE_LINES.map((_, i) => (
                <span
                  key={i}
                  className="transition-colors duration-200"
                  style={{ color: i < visibleLines ? (i === activeLine ? "#10b981" : "#2d4a3e") : "transparent" }}
                >
                  {i + 1}
                </span>
              ))}
            </div>

            {/* Code */}
            <div className="relative flex flex-col flex-1">
              {CODE_LINES.map((line, i) => (
                <div
                  key={i}
                  className="transition-all duration-300 flex items-start min-w-0"
                  style={{
                    paddingLeft: `${line.indent * 1.2}rem`,
                    opacity: i < visibleLines ? 1 : 0,
                    transform: i < visibleLines ? "translateX(0)" : "translateX(-6px)",
                    background: i === activeLine && i < visibleLines ? "linear-gradient(90deg, rgba(16,185,129,0.08), rgba(6,182,212,0.025), transparent)" : "transparent",
                    borderRadius: "3px",
                  }}
                >
                  <span className="break-words whitespace-pre-wrap min-w-0" style={{ color: line.color }}>{line.text}</span>
                  {i === activeLine && i < visibleLines && (
                    <span
                      className="ml-0.5 inline-block w-[2px] h-3.5 bg-[#10b981] align-middle"
                      style={{ opacity: cursorVisible ? 1 : 0, transition: "opacity 0.1s" }}
                    />
                  )}
                </div>
              ))}
              {visibleLines >= CODE_LINES.length && (
                <div className="flex items-center mt-0">
                  <span
                    className="inline-block w-[2px] h-3.5 bg-[#10b981]"
                    style={{ opacity: cursorVisible ? 1 : 0, transition: "opacity 0.1s" }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status bar */}
        <div
          className="relative flex items-center justify-between px-4 py-1.5 border-t border-[#10b981]/10 text-[9px] font-mono"
          style={{ background: "rgba(16,185,129,0.09)", color: "#4b5563" }}
        >
          <div className="flex items-center gap-3">
            <span className="text-[#10b981]">⎇ main</span>
            <span>Ln {Math.min(visibleLines, CODE_LINES.length)}, Col 1</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[#10b981]">● Live</span>
            <span>JavaScript</span>
          </div>
        </div>
      </div>
    </div>
  )
})

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const Home = () => {
  const [text, setText] = useState("")
  const [isTyping, setIsTyping] = useState(true)
  const [wordIndex, setWordIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => { setIsLoaded(true) }, [])

  const handleTyping = useCallback(() => {
    if (isTyping) {
      if (charIndex < WORDS[wordIndex].length) {
        setText(prev => prev + WORDS[wordIndex][charIndex])
        setCharIndex(prev => prev + 1)
      } else {
        setTimeout(() => setIsTyping(false), PAUSE_DURATION)
      }
    } else {
      if (charIndex > 0) {
        setText(prev => prev.slice(0, -1))
        setCharIndex(prev => prev - 1)
      } else {
        setWordIndex(prev => (prev + 1) % WORDS.length)
        setIsTyping(true)
      }
    }
  }, [charIndex, isTyping, wordIndex])

  useEffect(() => {
    const t = setTimeout(handleTyping, isTyping ? TYPING_SPEED : ERASING_SPEED)
    return () => clearTimeout(t)
  }, [handleTyping])

  return (
    <>
      <Helmet>
        <title>Eki Zulfar Rachman — Frontend Web Developer</title>
        <meta name="description" content="Portfolio Eki Zulfar Rachman — Frontend Developer yang berfokus membangun antarmuka web inovatif, fungsional, dan user-friendly." />
        <meta name="robots" content="index, follow" />
        <meta name="theme-color" content="#020c09" />
        <link rel="canonical" href="https://ekizr.com" />
        <meta property="og:title" content="Eki Zulfar Rachman — Frontend Web Developer" />
        <meta property="og:description" content="Portfolio resmi Eki Zulfar Rachman, Frontend Developer." />
        <meta property="og:url" content="https://ekizr.com" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://ekizr.com/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Eki Zulfar Rachman — Frontend Web Developer" />
        <meta name="twitter:description" content="Portfolio resmi Eki Zulfar Rachman, Frontend Developer." />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          "name": "Eki Zulfar Rachman",
          "jobTitle": "Frontend Developer",
          "url": "https://ekizr.com",
          "knowsAbout": ["React", "JavaScript", "Node.js", "Tailwind CSS", "Web Development"],
          "sameAs": [
            "https://github.com/EkiZR",
            "https://www.linkedin.com/in/ekizr/",
            "https://www.instagram.com/ekizr_/"
          ]
        })}</script>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

          :root { --em: #10b981; --cyan: #06b6d4; --gold: #f59e0b; --bg: #020c09; }

          @keyframes heroFadeUp   { from { opacity:0; transform: translateY(22px); } to { opacity:1; transform: translateY(0); } }
          @keyframes heroFloat    { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
          @keyframes blinkCursor  { 0%,100% { opacity:1 } 50% { opacity:0 } }
          @keyframes slideInRight { from { opacity:0; transform: translateX(40px); } to { opacity:1; transform: translateX(0); } }
          @keyframes revealLine   { from { transform: scaleX(0); transform-origin: left; } to { transform: scaleX(1); transform-origin: left; } }
          @keyframes holoFloat {
            0%, 100% { transform: translateY(0) rotateX(0deg) rotateY(0deg); }
            50% { transform: translateY(-8px) rotateX(1.2deg) rotateY(-1.2deg); }
          }
          @keyframes holoScan {
            0% { transform: translateY(-120%); opacity: 0; }
            12% { opacity: .45; }
            55% { opacity: .18; }
            100% { transform: translateY(120%); opacity: 0; }
          }
          @keyframes holoBeam {
            0%, 100% { opacity: .34; transform: scaleX(.92); }
            50% { opacity: .58; transform: scaleX(1.04); }
          }
          @keyframes holoBase {
            0%, 100% { transform: scaleX(.94); opacity: .56; }
            50% { transform: scaleX(1.06); opacity: .9; }
          }
          @keyframes holoOrbit {
            0% { transform: translateY(-50%) rotate(0deg) scale(.98); opacity: .34; }
            50% { transform: translateY(-50%) rotate(180deg) scale(1.08); opacity: .65; }
            100% { transform: translateY(-50%) rotate(360deg) scale(.98); opacity: .34; }
          }
          @keyframes holoOrbitReverse {
            0% { transform: rotate(360deg) scale(.96); opacity: .28; }
            50% { transform: rotate(180deg) scale(1.08); opacity: .62; }
            100% { transform: rotate(0deg) scale(.96); opacity: .28; }
          }
          @keyframes signalSweep {
            0% { transform: translateX(-120%); opacity: 0; }
            20% { opacity: .75; }
            100% { transform: translateX(120%); opacity: 0; }
          }
          @keyframes focusPulse {
            0%, 100% { opacity: .38; transform: scale(1); }
            50% { opacity: .8; transform: scale(1.04); }
          }
          @keyframes holoTextGlow {
            0%, 100% { text-shadow: 0 0 18px rgba(6,182,212,.08); }
            50% { text-shadow: 0 0 30px rgba(16,185,129,.18), 0 0 54px rgba(6,182,212,.08); }
          }

          .hero-fade-1 { opacity:0; animation: heroFadeUp .7s ease forwards; animation-delay: .1s; }
          .hero-fade-2 { opacity:0; animation: heroFadeUp .7s ease forwards; animation-delay: .3s; }
          .hero-fade-3 { opacity:0; animation: heroFadeUp .7s ease forwards; animation-delay: .55s; }
          .hero-fade-4 { opacity:0; animation: heroFadeUp .7s ease forwards; animation-delay: .75s; }
          .hero-fade-5 { opacity:0; animation: heroFadeUp .7s ease forwards; animation-delay: .95s; }
          .hero-fade-6 { opacity:0; animation: heroFadeUp .7s ease forwards; animation-delay: 1.15s; }
          .hero-right  { opacity:0; animation: slideInRight .9s ease forwards; animation-delay: .5s; }
          .hero-float  { animation: heroFloat 5s ease-in-out infinite; }
          .cursor-blink{ animation: blinkCursor .85s step-end infinite; }
          .reveal-line { animation: revealLine .8s ease forwards; animation-delay: .5s; }
          .holo-panel  { animation: holoFloat 7s ease-in-out infinite; transform-style: preserve-3d; }
          .holo-scan   { animation: holoScan 4.8s ease-in-out infinite; }
          .holo-beam   { animation: holoBeam 4.5s ease-in-out infinite; transform-origin: bottom center; }
          .holo-base   { animation: holoBase 3.6s ease-in-out infinite; }
          .holo-base-delayed { animation: holoBase 3.6s ease-in-out infinite; animation-delay: 1.1s; }
          .holo-orbit  { animation: holoOrbit 9s linear infinite; }
          .holo-orbit-reverse { animation: holoOrbitReverse 7s linear infinite; }
          .signal-sweep { animation: signalSweep 3.8s ease-in-out infinite; }
          .focus-pulse { animation: focusPulse 4s ease-in-out infinite; }
          .holo-title { animation: holoTextGlow 5s ease-in-out infinite; }

          .font-syne    { font-family: 'Syne', sans-serif; }
          .font-mono-jb { font-family: 'JetBrains Mono', monospace; }

          .name-shimmer {
            background: linear-gradient(90deg, #fff 0%, #fff 40%, #06b6d4 50%, #fff 60%, #fff 100%);
            background-size: 200%;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            transition: background-position .6s ease;
          }
          .name-shimmer:hover { background-position: -100%; }

          .divider-line {
            height: 1px;
            background: linear-gradient(90deg, transparent, rgba(16,185,129,0.2), rgba(6,182,212,0.15), transparent);
          }
        `}</style>
      </Helmet>

      {/* ── PAGE WRAPPER ── */}
      <div
        className="min-h-screen overflow-hidden relative px-[5%] sm:px-[5%] lg:px-[10%]"
        style={{ background: "transparent" }}
        id="Home"
      >
        {/* ── CONTENT ── */}
        <div className={`relative z-10 container mx-auto min-h-screen transition-opacity duration-700 ${isLoaded ? "opacity-100" : "opacity-0"}`}>
          <div className="flex flex-col lg:flex-row items-center justify-center min-h-screen gap-16 lg:gap-0 pt-28 pb-16 lg:pt-28 lg:pb-16">

            {/* ── LEFT COLUMN ── */}
            <div className="relative w-full lg:w-[55%] order-1">
              <div aria-hidden="true" className="pointer-events-none absolute -left-12 top-10 h-64 w-64 rounded-full bg-[conic-gradient(from_180deg,rgba(16,185,129,0.22),rgba(6,182,212,0.08),transparent,rgba(16,185,129,0.16))] blur-3xl aurora" />

              <div className="relative space-y-7">
                <div className="hero-fade-2 inline-flex items-center gap-3 overflow-hidden rounded-full border border-[rgba(16,185,129,0.22)] bg-[rgba(3,22,16,0.42)] px-3.5 py-2 shadow-[inset_0_1px_0_rgba(163,230,211,0.07),0_0_32px_rgba(16,185,129,0.06)] backdrop-blur-md">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-70 blur-[1px]" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10b981] shadow-[0_0_14px_rgba(16,185,129,0.9)]" />
                  </span>
                  <span className="h-px w-8 bg-gradient-to-r from-[#10b981]/70 to-[#06b6d4]/20 reveal-line" />
                  <span className="text-[11px] font-mono-jb text-[#a3e6d3] tracking-[0.24em] uppercase">Eki</span>
                  <span className="text-[11px] font-mono-jb text-[#10b981]/35">/</span>
                  <span className="text-[11px] font-mono-jb text-[#10b981]/75 tracking-[0.24em] uppercase">Frontend Developer</span>
                </div>

                {/* ── HEADLINE ── */}
                <div className="hero-fade-3 relative max-w-3xl">
                  <div aria-hidden="true" className="pointer-events-none absolute -left-5 -top-4 h-10 w-10 border-l border-t border-[#06b6d4]/30" />
                  <div aria-hidden="true" className="pointer-events-none absolute -bottom-3 left-1 h-px w-[min(72vw,520px)] overflow-hidden bg-[#10b981]/10">
                    <span className="signal-sweep block h-full w-1/2 bg-gradient-to-r from-transparent via-[#06b6d4]/70 to-transparent" />
                  </div>
                  <h1 className="holo-title font-syne text-[clamp(3rem,7vw,5.5rem)] font-extrabold leading-[1.0] tracking-tight">
                    <span className="text-white drop-shadow-[0_0_22px_rgba(255,255,255,0.08)]">Building</span>
                    <br />
                    <span
                      className="relative inline-block"
                      style={{
                        background: "linear-gradient(135deg, #10b981 0%, #06d6a0 40%, #06b6d4 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                      }}
                    >
                      Modern
                    </span>
                    {" "}
                    <span className="name-shimmer">Digital Interfaces.</span>
                  </h1>
                </div>

                <div className="hero-fade-3 inline-flex max-w-full items-center gap-3 rounded-full border border-[rgba(6,182,212,0.22)] bg-[rgba(2,20,17,0.52)] px-3 py-2 shadow-[inset_0_1px_0_rgba(147,197,253,0.07),0_0_28px_rgba(6,182,212,0.06)] backdrop-blur-md">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(6,182,212,0.24)] bg-[rgba(6,182,212,0.08)] text-[#06b6d4] shadow-[0_0_18px_rgba(6,182,212,0.12)]">
                    <Cpu className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 truncate font-mono-jb text-sm sm:text-base text-[#a3aeb8]">
                    {text}
                    <span className="cursor-blink ml-0.5 inline-block w-0.5 h-4 bg-[#10b981] align-middle" />
                  </span>
                </div>

                <p className="hero-fade-4 relative max-w-xl border-l border-[rgba(16,185,129,0.22)] pl-4 text-base leading-relaxed text-[#7f8b94] font-light">
                  <span aria-hidden="true" className="absolute -left-px top-0 h-12 w-px bg-gradient-to-b from-[#10b981] via-[#06b6d4]/60 to-transparent" />
                  Menciptakan antarmuka web yang <span className="text-[#d1d5db]">inovatif</span>,{" "}
                  <span className="text-[#d1d5db]">fungsional</span>, dan{" "}
                  <span className="text-[#d1d5db]">user-friendly</span> dari konsep hingga produk nyata.
                </p>

                <div className="hero-fade-5 flex flex-wrap gap-2">
                  {TECH_STACK.map((t, i) => (
                    <TechPill key={t} tech={t} delay={i * 80} />
                  ))}
                </div>

                <div className="hero-fade-6 flex flex-row gap-3 flex-wrap">
                  <CTAButton href="#Portofolio" text="View Projects" primary />
                  <CTAButton href="#Contact" text="Contact Me" />
                </div>

                {/* Social icons — label dihapus */}
                <div className="hero-fade-6 pt-2">
                  <div className="divider-line mb-4 w-48" />
                  <div className="flex gap-2">
                    {SOCIAL_LINKS.map(s => <SocialLink key={s.label} {...s} />)}
                  </div>
                </div>
              </div>
            </div>

            {/* ── RIGHT COLUMN ── */}
            <div className="w-full lg:w-[45%] flex items-center justify-center order-2 hero-right lg:pl-8">
              <CodeTerminal />
            </div>

          </div>
        </div>

      </div>
    </>
  )
}

export default memo(Home)
