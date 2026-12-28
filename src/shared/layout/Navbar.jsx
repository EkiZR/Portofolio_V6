import { useState, useEffect, useRef } from "react"
import { ArrowUpRight, BriefcaseBusiness, Home, Mail, UserRound } from "lucide-react"

import "./Navbar.css"

const navItems = [
  { href: "#Home", label: "Home", icon: Home },
  { href: "#About", label: "About", icon: UserRound },
  { href: "#Portofolio", label: "Portfolio", icon: BriefcaseBusiness },
  { href: "#Contact", label: "Contact", icon: Mail },
]

function syncSectionHash(href) {
  if (window.location.hash !== href) {
    window.history.replaceState(window.history.state, "", href)
  }
}

const Navbar = () => {
  const menuButton = useRef(null)
  const nav = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState("Home")
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const activeIndex = Math.max(
    navItems.findIndex((item) => item.href.substring(1) === activeSection),
    0,
  )
  const SectionIcon = navItems[activeIndex].icon
  const dockIndex = hoveredIndex ?? activeIndex

  useEffect(() => {
    let previousSection
    let previousScrolled = false
    const handleScroll = () => {
      const nextScrolled = window.innerWidth >= 768 && window.scrollY > 20
      if (previousScrolled !== nextScrolled) {
        previousScrolled = nextScrolled
        setScrolled(nextScrolled)
      }
      const marker = window.innerHeight * 0.4
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      let current = "Home"
      for (const { href } of navItems) {
        const section = document.querySelector(href)
        if (!section) continue
        if (!atEnd && section.getBoundingClientRect().top > marker) break
        current = section.id
      }
      if (current === previousSection) return
      // Leave the initial hash intact while lazy sections mount.
      if (previousSection) syncSectionHash(`#${current}`)
      previousSection = current
      setActiveSection(current)
    }

    let frame
    function schedule() {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          handleScroll()
        })
    }
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    handleScroll()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const desktop = window.matchMedia("(min-width: 768px)")
    const close = () => setIsOpen(false)
    function outside(event) {
      if (!nav.current?.contains(event.target)) close()
    }
    function escape(event) {
      if (event.key === "Escape") {
        close()
        menuButton.current?.focus({ preventScroll: true })
      }
    }
    desktop.addEventListener("change", close)
    document.addEventListener("keydown", escape)
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    return () => {
      desktop.removeEventListener("change", close)
      document.removeEventListener("keydown", escape)
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
    }
  }, [isOpen])

  const scrollToSection = (e, href) => {
    e.preventDefault()
    const section = document.querySelector(href)
    if (section) {
      if (href === `#${activeSection}`) syncSectionHash(href)
      const offset = href === "#About" ? 0 : 100
      const top = window.scrollY + section.getBoundingClientRect().top - offset
      window.scrollTo({
        top: top,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      })
    }
    setIsOpen(false)
  }

  return (
    <nav
      ref={nav}
      aria-label="Main navigation"
      className={`site-nav fixed top-0 z-50 w-full px-[5%] transition-[padding,background-color,box-shadow] duration-500 sm:px-[5%] lg:px-[10%] ${
        scrolled
          ? "bg-[#020c08]/78 py-2 shadow-[0_14px_34px_rgba(0,0,0,0.28)] md:backdrop-blur-xl"
          : "bg-transparent py-3.5"
      }`}
    >
      <div className="mx-auto flex h-10 items-center justify-between">
        {/* Logo */}
        <a
          data-brand
          href="#Home"
          onClick={(e) => scrollToSection(e, "#Home")}
          className="group relative inline-flex h-10 items-center"
        >
          <span className="absolute inset-y-2 left-1/2 w-16 -translate-x-1/2 rounded-full bg-[#10b981]/12 blur-xl opacity-70 transition-all duration-500 group-hover:bg-[#6ee7b7]/18 group-hover:opacity-100" />
          <span className="relative inline-flex h-9 items-center px-4">
            <span className="absolute left-0 top-0 h-2.5 w-2.5 border-l border-t border-[#10b981]/75 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#e6c675]" />
            <span className="absolute right-0 top-0 h-2.5 w-2.5 border-r border-t border-[#6ee7b7]/65 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#10b981]" />
            <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-[#6ee7b7]/65 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:translate-y-0.5 group-hover:border-[#10b981]" />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-[#10b981]/75 transition-all duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:border-[#e6c675]" />
            <span className="absolute inset-x-4 bottom-1 h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#6ee7b7]/80 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
            <span
              data-wordmark
              className="relative font-mono text-[15px] font-black uppercase tracking-[0.12em] transition-colors duration-300"
            >
              <span className="font-mono text-[#10b981]">&lt;</span>
              <span className="font-mono text-[#f3f7f4]">EKIZR</span>
              <span className="font-mono text-[#6ee7b7]"> /&gt;</span>
            </span>
          </span>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden md:flex">
          <div
            className="relative grid w-[560px] grid-cols-4 overflow-hidden rounded-xl bg-[#04150f]/52 p-1 shadow-[inset_0_0_0_1px_rgba(52,211,153,0.14),0_12px_34px_rgba(0,0,0,0.22)] backdrop-blur-xl"
            onMouseMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              event.currentTarget.style.setProperty("--light-x", event.clientX - rect.left + "px")
              event.currentTarget.style.setProperty("--light-y", event.clientY - rect.top + "px")
            }}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <span
              className="pointer-events-none absolute inset-0 opacity-80 transition-opacity duration-500"
              style={{
                background: `radial-gradient(circle at var(--light-x,50%) var(--light-y,50%), rgba(110,231,183,0.13), transparent 34%)`,
              }}
            />
            <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#6ee7b7]/45 to-transparent" />
            <span
              className="pointer-events-none absolute bottom-1 top-1 z-0 rounded-lg bg-[linear-gradient(135deg,rgba(16,185,129,0.2),rgba(245,158,11,0.06))] shadow-[inset_0_0_0_1px_rgba(110,231,183,0.22),0_0_24px_rgba(16,185,129,0.12)] transition-transform duration-500 ease-out"
              style={{
                left: "0.25rem",
                width: "calc((100% - 0.5rem) / 4)",
                transform: `translateX(${dockIndex * 100}%)`,
              }}
            />
            {navItems.map((item, index) => {
              const isActive = activeSection === item.href.substring(1)
              const isFocused = dockIndex === index
              const Icon = item.icon

              return (
                <a
                  key={item.label}
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => scrollToSection(e, item.href)}
                  onMouseEnter={() => setHoveredIndex(index)}
                  className={`group relative z-10 flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                    isActive || isFocused ? "text-[#6ee7b7]" : "text-[#b4c4bb] hover:text-[#f3f7f4]"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md transition-all duration-300 ${
                      isActive || isFocused
                        ? "bg-[#10b981]/16 text-[#6ee7b7]"
                        : "bg-white/[0.03] text-[#6b8075] group-hover:bg-[#10b981]/10 group-hover:text-[#34d399]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
                  </span>
                  <span>{item.label}</span>
                  <span
                    className={`absolute bottom-1 left-1/2 h-px -translate-x-1/2 bg-gradient-to-r from-transparent via-[#e6c675]/80 to-transparent transition-all duration-300 ${isActive ? "w-14 opacity-100" : "w-0 opacity-0 group-hover:w-10 group-hover:opacity-65"}`}
                  />
                </a>
              )
            })}
          </div>
        </div>

        <button
          ref={menuButton}
          type="button"
          className="mobile-toggle md:hidden"
          onClick={() => setIsOpen(open => !open)}
          aria-controls="mobile-links"
          aria-expanded={isOpen}
          aria-label="Toggle navigation menu"
        >
          <span className="mobile-current font-mono-jb">
            {!isOpen && <SectionIcon size={15} strokeWidth={1.8} aria-hidden="true" />}
            {isOpen ? "Close" : navItems[activeIndex].label}
          </span>
          <span className="mobile-bars" aria-hidden="true" />
        </button>
      </div>
      <div id="mobile-links" className="mobile-links md:hidden" hidden={!isOpen}>
        {navItems.map(({ label, href, icon: Icon }, index) => (
          <a
            key={href}
            href={href}
            aria-current={index === activeIndex ? "location" : undefined}
            onClick={(event) => scrollToSection(event, href)}
            style={{ "--order": index }}
          >
            <Icon size={18} aria-hidden="true" />
            <span className="font-syne">{label}</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        ))}
      </div>
    </nav>
  )
}

export default Navbar

