import React, { useState, useEffect } from "react";
import { BriefcaseBusiness, Home, Mail, Menu, UserRound, X } from "lucide-react";

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState("Home");
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const [dockLight, setDockLight] = useState({ x: 50, y: 50 });
    
    const navItems = [
        { href: "#Home", label: "Home", icon: Home },
        { href: "#About", label: "About", icon: UserRound },
        { href: "#Portofolio", label: "Portofolio", icon: BriefcaseBusiness },
        { href: "#Contact", label: "Contact", icon: Mail },
    ];
    const activeIndex = Math.max(
        navItems.findIndex((item) => item.href.substring(1) === activeSection),
        0
    );
    const dockIndex = hoveredIndex ?? activeIndex;

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
            const sections = navItems.map(item => {
                const section = document.querySelector(item.href);
                if (section) {
                    return {
                        id: item.href.replace("#", ""),
                        offset: section.offsetTop - 550,
                        height: section.offsetHeight
                    };
                }
                return null;
            }).filter(Boolean);

            const currentPosition = window.scrollY;
            const active = sections.find(section => 
                currentPosition >= section.offset && 
                currentPosition < section.offset + section.height
            );

            if (active) {
                setActiveSection(active.id);
            }
        };

        window.addEventListener("scroll", handleScroll);
        handleScroll();
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [isOpen]);

    const scrollToSection = (e, href) => {
        e.preventDefault();
        const section = document.querySelector(href);
        if (section) {
            const top = section.offsetTop - 100;
            window.scrollTo({
                top: top,
                behavior: "smooth"
            });
        }
        setIsOpen(false);
    };

    return (
        <nav
            className={`fixed top-0 z-50 w-full px-[5%] transition-all duration-500 sm:px-[5%] lg:px-[10%] ${
                scrolled || isOpen
                    ? "bg-[#020c09]/72 py-2 shadow-[0_14px_34px_rgba(0,0,0,0.24)] backdrop-blur-xl"
                    : "bg-transparent py-3.5"
            }`}
        >
            <div className="mx-auto flex h-10 items-center justify-between">
                {/* Logo */}
                <a
                    href="#Home"
                    onClick={(e) => scrollToSection(e, "#Home")}
                    className="group relative inline-flex h-10 items-center"
                >
                    <span className="absolute inset-y-2 left-1/2 w-16 -translate-x-1/2 rounded-full bg-[#10b981]/10 blur-xl opacity-70 transition-all duration-500 group-hover:bg-[#06b6d4]/14 group-hover:opacity-100" />
                    <span className="relative inline-flex h-9 items-center px-4">
                        <span className="absolute left-0 top-0 h-2.5 w-2.5 border-l border-t border-[#10b981]/75 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#06b6d4]" />
                        <span className="absolute right-0 top-0 h-2.5 w-2.5 border-r border-t border-[#06b6d4]/65 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#10b981]" />
                        <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-[#06b6d4]/65 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:translate-y-0.5 group-hover:border-[#10b981]" />
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-[#10b981]/75 transition-all duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:border-[#06b6d4]" />
                        <span className="absolute inset-x-4 bottom-1 h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#06b6d4]/80 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
                        <span className="relative font-mono text-[15px] font-black uppercase tracking-[0.12em] transition-colors duration-300">
                            <span className="text-[#10b981]">&lt;</span>
                            <span className="text-white">EKIZR</span>
                            <span className="text-[#06b6d4]"> /&gt;</span>
                        </span>
                    </span>
                </a>
        
                {/* Desktop Navigation */}
                <div className="hidden md:flex">
                    <div
                        className="relative grid w-[560px] grid-cols-4 overflow-hidden rounded-xl bg-[#020c09]/32 p-1 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.09),0_12px_34px_rgba(0,0,0,0.16)] backdrop-blur-xl"
                        onMouseMove={(event) => {
                            const rect = event.currentTarget.getBoundingClientRect();
                            setDockLight({
                                x: ((event.clientX - rect.left) / rect.width) * 100,
                                y: ((event.clientY - rect.top) / rect.height) * 100,
                            });
                        }}
                        onMouseLeave={() => setHoveredIndex(null)}
                    >
                        <span
                            className="pointer-events-none absolute inset-0 opacity-80 transition-opacity duration-500"
                            style={{
                                background: `radial-gradient(circle at ${dockLight.x}% ${dockLight.y}%, rgba(6,182,212,0.14), transparent 32%)`,
                            }}
                        />
                        <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#10b981]/45 to-transparent" />
                        <span
                            className="pointer-events-none absolute bottom-1 top-1 z-0 rounded-lg bg-[linear-gradient(135deg,rgba(16,185,129,0.16),rgba(6,182,212,0.08))] shadow-[inset_0_0_0_1px_rgba(16,185,129,0.18),0_0_24px_rgba(16,185,129,0.12)] transition-transform duration-500 ease-out"
                            style={{
                                left: "0.25rem",
                                width: "calc((100% - 0.5rem) / 4)",
                                transform: `translateX(${dockIndex * 100}%)`,
                            }}
                        />
                        {navItems.map((item, index) => {
                            const isActive = activeSection === item.href.substring(1);
                            const isFocused = dockIndex === index;
                            const Icon = item.icon;

                            return (
                            <a
                                key={item.label}
                                href={item.href}
                                onClick={(e) => scrollToSection(e, item.href)}
                                onMouseEnter={() => setHoveredIndex(index)}
                                className={`group relative z-10 flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                                    isActive || isFocused
                                        ? "text-[#10b981]"
                                        : "text-[#cbd5e1] hover:text-white"
                                }`}
                            >
                                <span className={`flex h-6 w-6 items-center justify-center rounded-md transition-all duration-300 ${
                                    isActive || isFocused
                                        ? "bg-[#06b6d4]/10 text-[#06b6d4]"
                                        : "bg-white/[0.03] text-[#64748b] group-hover:bg-[#10b981]/8 group-hover:text-[#10b981]"
                                }`}>
                                    <Icon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
                                </span>
                                <span>{item.label}</span>
                                <span className={`absolute bottom-1 left-1/2 h-px -translate-x-1/2 bg-gradient-to-r from-transparent via-[#06b6d4] to-transparent transition-all duration-300 ${isActive ? "w-14 opacity-100" : "w-0 opacity-0 group-hover:w-10 group-hover:opacity-60"}`} />
                            </a>
                            );
                        })}
                    </div>
                </div>
        
                {/* Mobile Menu Button */}
                <div className="md:hidden">
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        aria-label="Toggle navigation menu"
                        className={`relative rounded-lg bg-[#10b981]/8 p-2 text-[#10b981] backdrop-blur-xl transition-all duration-300 hover:bg-[#10b981]/12 hover:text-[#06b6d4] ${
                            isOpen ? "rotate-90" : "rotate-0"
                        }`}
                    >
                        {isOpen ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </div>
        
            {/* Mobile Menu */}
            <div
                className={`mx-auto mt-3 overflow-hidden rounded-xl bg-[#020c09]/94 shadow-[0_22px_70px_rgba(0,0,0,0.42)] backdrop-blur-2xl transition-all duration-300 ease-in-out md:hidden ${
                    isOpen
                        ? "max-h-screen opacity-100"
                        : "max-h-0 opacity-0"
                }`}
            >
                <div className="space-y-2 p-3">
                    {navItems.map((item, index) => {
                        const isActive = activeSection === item.href.substring(1);
                        const Icon = item.icon;

                        return (
                        <a
                            key={item.label}
                            href={item.href}
                            onClick={(e) => scrollToSection(e, item.href)}
                            className={`flex items-center gap-3 rounded-lg px-4 py-3 text-base font-semibold transition-all duration-300 ease ${
                                isActive
                                    ? "bg-[#10b981]/12 text-[#10b981]"
                                    : "text-[#d1d5db] hover:bg-white/[0.04] hover:text-white"
                            }`}
                            style={{
                                transitionDelay: `${index * 100}ms`,
                                transform: isOpen ? "translateX(0)" : "translateX(50px)",
                                opacity: isOpen ? 1 : 0,
                            }}
                        >
                            <Icon className={`h-4 w-4 ${isActive ? "text-[#06b6d4]" : "text-[#6b7280]"}`} />
                            {item.label}
                        </a>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
