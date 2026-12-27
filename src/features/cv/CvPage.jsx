import { lazy, Suspense, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowUpRight, Check, Download, FileText, Link2, Share2 } from "lucide-react"
import { downloadName, formatSize } from "./cv"
import { useCv } from "./useCv"
import "./CvPage.css"

const PdfReader = lazy(() =>
  import("./PdfReader").catch(() => ({
    default: function PreviewUnavailable() {
      return (
        <p role="alert" className="m-auto">
          Preview unavailable. Download the PDF to read it on your device.
        </p>
      )
    },
  })),
)

function ShareLink() {
  const [status, setStatus] = useState("")
  const url = new URL("/cv", window.location.origin).href
  useEffect(() => {
    if (status !== "copied") return
    const timer = setTimeout(() => setStatus(""), 2500)
    return () => clearTimeout(timer)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus("copied")
    } catch {
      setStatus("manual")
    }
  }
  async function share() {
    try {
      await navigator.share({ title: "Eki Zulfar Rachman · CV", url })
    } catch (error) {
      if (error.name !== "AbortError") await copy()
    }
  }
  return (
    <>
      <button className="cv-button" onClick={copy} aria-live="polite">
        {status === "copied" ? (
          <>
            <Check size={17} /> Copied
          </>
        ) : (
          <>
            <Link2 size={17} /> Copy link
          </>
        )}
      </button>
      {navigator.share && (
        <button className="cv-button cv-share" aria-label="Share CV" title="Share CV" onClick={share}>
          <Share2 size={17} />
        </button>
      )}
      {status === "manual" && (
        <input
          aria-label="Copy CV link"
          className="w-full rounded-lg bg-emerald-950 p-2"
          readOnly
          value={url}
          onFocus={(event) => event.target.select()}
          autoFocus
        />
      )}
    </>
  )
}

export default function CvPage() {
  const navigate = useNavigate()
  const cv = useCv()
  const [pdf, setPdf] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!cv?.url) return
    const controller = new AbortController()
    let url
    async function read() {
      const response = await fetch(cv.url, { signal: controller.signal })
      if (!response.ok) throw new Error("PDF unavailable")
      const blob = await response.blob()
      if (controller.signal.aborted) return
      url = URL.createObjectURL(blob)
      setPdf({ url, size: blob.size })
    }
    read().catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => {
      controller.abort()
      if (url) URL.revokeObjectURL(url)
    }
  }, [cv?.url])

  const loading = (
    <div role="status" className="m-auto text-emerald-100">
      Loading CV…
    </div>
  )
  return (
    <main className="cv-page" lang="en">
      <nav>
        <button
          type="button"
          onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate("/#About", { replace: true })}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <Link className="cv-compact-profile" to="/about">Full profile</Link>
        <Link to="/#Contact">
          Contact me <ArrowUpRight size={16} />
        </Link>
      </nav>
      <div className="cv-layout">
        <header>
          <div className="cv-identity">
            <img src="/eki-96.png" srcSet="/eki-180.png 2x" alt="" width="76" height="76" />
            <div>
              <p className="cv-label">Curriculum vitae</p>
              <h1 className="font-syne">
                Eki Zulfar <span className="font-syne">Rachman</span>
              </h1>
              <p className="cv-role">
                Web Developer
                <Link to="/about" className="cv-profile">
                  Full profile <ArrowUpRight size={14} />
                </Link>
              </p>
            </div>
          </div>
          {!cv?.empty && (
            <div className="cv-meta">
              <FileText size={16} /> PDF {pdf && " · " + formatSize(pdf.size)}
              {cv?.updated && " · " + new Date(cv.updated).toLocaleDateString("en-GB", { dateStyle: "medium" })}
            </div>
          )}
          <div className="cv-actions">
            {!cv?.empty && (
              <a className="cv-button cv-download" href={pdf?.url} download={downloadName} aria-disabled={!pdf}>
                <Download size={17} /> Download PDF
              </a>
            )}
            <ShareLink />
          </div>
          {pdf && (
            <a className="cv-original" href={pdf.url} target="_blank" rel="noreferrer">
              Open original PDF <ArrowUpRight size={15} />
            </a>
          )}
        </header>
        {cv?.empty ? (
          <p className="m-auto text-center">No PDF published yet. <Link className="underline" to="/about">View full profile</Link></p>
        ) : cv?.error || failed ? (
          <div className="m-auto text-center" role="alert">
            <p>We couldn’t load the latest CV.</p>
            <button className="cv-button mx-auto mt-4" onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        ) : (
          <Suspense fallback={loading}>{pdf ? <PdfReader file={pdf.url} /> : loading}</Suspense>
        )}
      </div>
    </main>
  )
}
