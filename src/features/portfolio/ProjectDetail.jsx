import LoadingScreen from "../../shared/ui/LoadingScreen"
import { usePageView } from "../../shared/usePageView"
import { stackIcons } from "./stack"
import { useLayoutEffect } from "react"
import { Link, useParams } from "react-router-dom"
import PageHead from "../../shared/seo/PageHead"
import ProjectArticle from "./ProjectArticle"
import { ArrowLeft } from "lucide-react"
import { presentProject } from "./projects"
import { usePublished } from "../../shared/useCollection"

export default function ProjectDetails() {
  const stack = usePublished("tech_stacks")
  const { slug } = useParams()
  const { rows, error, retry } = usePublished("projects")
  const projects = rows?.map(presentProject) || []
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]
  usePageView(Number.isInteger(project?.id) ? "project:" + project.id : null)
  const back = (
    <Link className="folio-back" to="/#Portofolio">
      <ArrowLeft size={17} /> All projects
    </Link>
  )
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [slug])

  if (!rows && !error) return <LoadingScreen page="project" />
  if (!project)
    return (
      <main className="folio folio-detail">
        {!error && <PageHead page="missing" />}
        {back}
        <p role="status" className="folio-state">
          {error ? (
            <>
              Couldn’t load this project. <button onClick={retry}>Retry</button>
            </>
          ) : (
            "Project not found."
          )}
        </p>
      </main>
    )

  return (
    <>
      <PageHead page="project" project={project} />
      <ProjectArticle projects={projects} index={index} iconFor={stackIcons(stack.rows)} />
    </>
  )
}
