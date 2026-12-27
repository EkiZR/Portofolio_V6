import { renderToStaticMarkup } from "react-dom/server"
import { StaticRouter } from "react-router-dom/server"
import { HelmetProvider } from "react-helmet-async"
import PageHead from "../src/shared/seo/PageHead"
import Navbar from "../src/shared/layout/Navbar"
import Footer from "../src/shared/layout/Footer"
import Home from "../src/features/home/Home"
import { WelcomeTitle } from "../src/features/home/welcome/Welcome"
import About from "../src/features/about/About"
import AboutDetail from "../src/features/about/AboutDetail"
import ProjectArticle from "../src/features/portfolio/ProjectArticle"
import CardProject from "../src/features/portfolio/CardProject"
import SocialLinks from "../src/features/contact/SocialLinks"

// A readable first response even before React starts. The interactive application
// takes over the same root and refreshes the published projects in the browser.
function landing(projects) {
  return (
    <>
      <Navbar />
      <main>
        <Home projects={{ rows: projects }} />
        <About projectCount={projects.length} onSelectTab={() => {}} />
        <section id="Portofolio" className="folio px-[7%]">
          <header className="folio-header">
            <h2>
              Portfolio<span>.</span>
            </h2>
          </header>
          <div className="work-list">
            {projects.map((project, i) => (
              <CardProject key={project.id} project={project} number={i + 1} compact />
            ))}
          </div>
        </section>
        <section id="Contact" className="px-[7%] text-emerald-100">
          <h2>Contact</h2>
          <SocialLinks />
        </section>
      </main>
    </>
  )
}

export function renderPage(path, page, projects, index, covers) {
  const context = {}
  const body = renderToStaticMarkup(
    <HelmetProvider context={context}>
      <StaticRouter location={path}>
        <PageHead page={page} project={projects[index]} />
        {page === "home" ? (
          landing(projects)
        ) : page === "cv" ? (
          <main className="mx-auto max-w-5xl px-6 py-16 text-white">
            <h1 className="font-syne text-4xl font-bold">Eki Zulfar Rachman · CV</h1>
            <p className="my-5 text-emerald-200">Freelance Web Developer</p>
            <p className="mb-5">Eki is an Informatics student at Universitas Bina Sarana Informatika.
              He develops responsive websites and applications using React, JavaScript and Tailwind CSS.</p>
            <a href="/about">View experience and education</a>
          </main>
        ) : page === "about" ? (
          <AboutDetail />
        ) : (
          <ProjectArticle covers={covers} projects={projects} index={index} />
        )}
        <Footer />
      </StaticRouter>
    </HelmetProvider>,
  )
  const { helmet } = context
  const head = ["title", "meta", "link", "script"].map((key) => helmet[key].toString()).join("\n")
  const welcome = page === "home" ? renderToStaticMarkup(<WelcomeTitle />) : ""
  return { head, body, welcome }
}
