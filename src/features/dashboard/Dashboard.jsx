import { lazy, Suspense, useState } from "react"
import { Routes, Route, Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { supabase } from "../../shared/supabase"
import "./Studio.css"
import "./editor/Editor.css"
import {
  ChartColumn,
  FileText,
  FolderGit2,
  Award,
  MessageSquare,
  LogOut,
  LayoutDashboard,
  Layers,
  Menu,
  ArrowUpRight,
} from "lucide-react"

import DashboardFallback from "./DashboardFallback"
const Insights = lazy(() => import("./insights/Insights"))
const TechStack = lazy(() => import("./TechStack"))
const Projects = lazy(() => import("./projects/Projects"))
const Certificates = lazy(() => import("./Certificates"))
const Comments = lazy(() => import("./Comments"))
const CvEditor = lazy(() => import("./CvEditor"))

const NAV_ITEMS = [
  { to: "projects", label: "Projects", icon: FolderGit2 },
  { to: "tech-stack", label: "Tech stack", icon: Layers },
  { to: "certificates", label: "Certificates", icon: Award },
  { to: "cv", label: "CV", icon: FileText },
  { to: "comments", label: "Comments", icon: MessageSquare },
  { to: "insights", label: "Insights", icon: ChartColumn },
]

export default function Dashboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate("/login")
  }

  const sidebarContent = (
    <div className="flex flex-col h-full p-5 gap-6 overflow-y-auto">
      {/* Logo */}
      <div className="flex items-center gap-3 px-1 shrink-0">
        <div className="relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-[#10b981] to-[#83b9a7] rounded-xl blur opacity-50" />
          <div className="relative w-9 h-9 bg-[#020c09] rounded-xl border border-white/15 flex items-center justify-center">
            <LayoutDashboard className="w-4 h-4 text-[#10b981]" />
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">EKIZR Studio</p>
          <p className="text-xs text-gray-500">Portfolio dashboard</p>
        </div>
      </div>

      <Link className="studio-btn" to="/#Portofolio">
        View portfolio <ArrowUpRight size={16} />
      </Link>
      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        <p className="text-[10px] text-gray-600 uppercase tracking-widest px-3 mb-2 shrink-0">Menu</p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname.includes(to)
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium shrink-0 ${
                active
                  ? "bg-gradient-to-r from-[#10b981]/20 to-[#83b9a7]/15 border border-[#10b981]/30 text-white"
                  : "text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#10b981]" : ""}`} />
              {label}
              {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#10b981]" />}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="shrink-0 flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/5 border border-transparent hover:border-red-500/15 transition-all duration-200 text-sm"
      >
        <LogOut className="w-4 h-4 shrink-0" />
        Sign Out
      </button>
    </div>
  )

  return (
    <div className="studio flex text-white" style={{ height: "100dvh" }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex w-60 shrink-0 flex-col border-r border-emerald-300/15 bg-[#041712]/90 backdrop-blur-xl"
        style={{ height: "100dvh", position: "sticky", top: 0 }}
      >
        {sidebarContent}
      </aside>

      {/* Sidebar - mobile drawer */}
      <aside
        inert={sidebarOpen ? undefined : ""}
        className={`fixed inset-y-0 left-0 z-30 w-60 flex flex-col border-r border-white/8 bg-[#081a14] backdrop-blur-xl transition-transform duration-300 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Mobile topbar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-white/8 bg-white/3 backdrop-blur-xl shrink-0">
          <button
            aria-label="Menu"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg border border-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-white">Dashboard</span>
        </div>

        {/* Keep scrolling within the active tab. */}
        <main key={location.pathname} className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<DashboardFallback />}>
            <Routes>
              <Route index element={<Navigate to="projects" replace />} />
              <Route path="tech-stack" element={<TechStack />} />
              <Route path="insights" element={<Insights />} />
              <Route path="projects" element={<Projects />} />
              <Route path="certificates" element={<Certificates />} />
              <Route path="cv" element={<CvEditor />} />
              <Route path="comments" element={<Comments />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  )
}
