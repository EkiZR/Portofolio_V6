import { usePublished } from "../shared/useCollection"
import useSmoothWheel from "../shared/useSmoothWheel"
import React, { lazy, Suspense } from "react"
import { useLocation } from "react-router-dom"
import LoadingScreen from "../shared/ui/LoadingScreen"
import { usePageView } from "../shared/usePageView"
import PageHead from "../shared/seo/PageHead"
import Navbar from "../shared/layout/Navbar"
import Home from "./home/Home"
import About from "./about/About"
import Footer from "../shared/layout/Footer"
const Portfolio = lazy(() => import("./portfolio/Portfolio.jsx"))
const ContactPage = lazy(() => import("./contact/Contact"))

// Run after the lazy sections mount so deep links have a target.
function LandingAnchor() {
  const { hash } = useLocation()
  React.useLayoutEffect(() => {
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    if (hash === "#Contact") {
      window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - 72, behavior: "instant" })
    } else {
      target.scrollIntoView({ behavior: "instant" })
    }
  }, [hash])
  return null
}

export default function LandingPage() {
  usePageView("home")
  useSmoothWheel()
  const projects = usePublished("projects")
  const certificates = usePublished("certificates")
  const [portfolioTab, setPortfolioTab] = React.useState(0)
  const projectCount = projects.rows?.length ?? (projects.error ? "—" : undefined)
  return (
    <>
      <PageHead page="home" />
      <Navbar />
      <main>
        <Home projects={projects} />
        <About
          projectCount={projectCount}
          certificateCount={certificates.rows?.length ?? (certificates.error ? "—" : undefined)}
          onSelectTab={setPortfolioTab}
        />
        <Suspense fallback={<LoadingScreen />}>
          <Portfolio projects={projects} certificates={certificates} value={portfolioTab} setValue={setPortfolioTab} />
          <ContactPage />
          <LandingAnchor />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
