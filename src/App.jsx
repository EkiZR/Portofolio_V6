import LoadingScreen from "./shared/ui/LoadingScreen"
import { usePageView } from "./shared/usePageView"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import { lazy, Suspense } from "react"
import { HelmetProvider } from "react-helmet-async"
import LandingPage from "./features/LandingPage"
import PageHead from "./shared/seo/PageHead"
import AnimatedBackground from "./shared/background/Background"
import Footer from "./shared/layout/Footer"
import { hasBackend } from "./shared/config"

const Login = lazy(() => import("./features/auth/Login"))
const Dashboard = lazy(() => import("./features/dashboard/Dashboard"))
const ProtectedRoute = lazy(() => import("./features/auth/ProtectedRoute"))

const ProjectDetails = lazy(() => import("./features/portfolio/ProjectDetail"))
const AboutDetail = lazy(() => import("./features/about/AboutDetail"))
const CvPage = lazy(() => import("./features/cv/CvPage"))
const NotFoundPage = lazy(() => import("./shared/ui/NotFound"))

const ProjectPageLayout = () => (
  <>
    <Suspense fallback={<LoadingScreen page="project" />}>
      <ProjectDetails />
    </Suspense>
    <Footer />
  </>
)

const AboutPageLayout = () => {
  usePageView("about")
  return (
    <>
      <PageHead page="about" />
      <Suspense fallback={<LoadingScreen page="about" />}>
        <AboutDetail />
      </Suspense>
      <Footer />
    </>
  )
}

function App() {
  return (
    <HelmetProvider>
      <div className="fixed inset-0 z-0 pointer-events-none">
        <AnimatedBackground />
      </div>
      <div className="relative z-10">
        <BrowserRouter>
          <Routes>
            {/* PUBLIC */}
            <Route path="/" element={<LandingPage />} />

            <Route path="/about" element={<AboutPageLayout />} />
            <Route path="/cv" element={
              <>
                <PageHead page="cv" />
                <Suspense fallback={<LoadingScreen page="about" />}>
                  <CvPage />
                </Suspense>
              </>
            } />
            <Route path="/project/:slug" element={<ProjectPageLayout />} />

            {/* AUTH */}
            {hasBackend && <Route
              path="/login"
              element={
                <>
                  <PageHead page="login" />
                  <Suspense fallback={<LoadingScreen page="missing" />}>
                    <Login />
                  </Suspense>
                </>
              }
            />}

            {/* ADMIN (PROTECTED) */}
            {hasBackend && <Route
              path="/dashboard/*"
              element={
                <>
                  <PageHead page="dashboard" />
                  <Suspense fallback={<LoadingScreen page="dashboard" />}>
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  </Suspense>
                </>
              }
            />}

            {/* 404 */}
            <Route
              path="*"
              element={
                <Suspense fallback={<LoadingScreen page="missing" />}>
                  <PageHead page="missing" />
                  <NotFoundPage />
                </Suspense>
              }
            />
          </Routes>
        </BrowserRouter>
      </div>
    </HelmetProvider>
  )
}

export default App
