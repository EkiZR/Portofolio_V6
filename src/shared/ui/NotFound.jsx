import { Home, ArrowLeft } from "lucide-react"

export default function NotFoundPage() {
  const handleGoBack = () => {
    window.history.back()
  }

  const handleGoHome = () => {
    window.location.href = "/"
  }

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center px-4">
      <div className="tech-panel relative overflow-hidden rounded-2xl px-6 py-10 text-center sm:px-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(16,185,129,0.14),transparent_32%),radial-gradient(circle_at_82%_18%,rgba(131,185,167,0.12),transparent_34%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#83b9a7]/70 to-transparent" />

        <div className="relative mb-8">
          <h1 className="font-syne text-8xl sm:text-9xl font-extrabold mb-4 tech-title-gradient">404</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-[#10b981] to-[#83b9a7] mx-auto rounded-full" />
        </div>

        <div className="relative mb-8">
          <h2 className="font-syne text-3xl font-semibold text-white mb-4">Page not found</h2>
          <p className="text-lg text-[#A7B1A8] max-w-md mx-auto leading-relaxed">
            The page you’re looking for may have moved or no longer exists.
          </p>
        </div>

        <div className="relative mb-8">
          <div className="w-28 h-28 mx-auto border border-[#10b981]/20 bg-[#081a14]/45 rounded-full flex items-center justify-center mb-6 shadow-[0_0_36px_rgba(16,185,129,0.1)]">
            <span className="font-mono-jb text-5xl text-[#10b981]">?</span>
          </div>
        </div>

        <div className="relative flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={handleGoBack}
            className="flex items-center gap-2 px-6 py-3 border border-[#10b981]/20 bg-[#081a14]/45 text-[#D9D7CB] rounded-md hover:border-[#83b9a7]/45 hover:bg-[#83b9a7]/10 hover:text-white transition-all duration-200"
          >
            <ArrowLeft size={20} />
            Go back
          </button>

          <button
            onClick={handleGoHome}
            className="flex items-center gap-2 px-6 py-3 bg-[#10b981] text-[#020c09] rounded-md hover:bg-[#0d9e72] transition-all duration-200 shadow-[0_18px_45px_rgba(16,185,129,0.18)]"
          >
            <Home size={20} />
            Home
          </button>
        </div>
      </div>
    </div>
  )
}
