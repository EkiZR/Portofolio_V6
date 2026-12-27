import { useState } from "react"
import { ArrowUpRight, FileUp, Upload } from "lucide-react"
import { supabase } from "../../shared/supabase"
import { cvBucket, cvPath, formatSize, validateCv } from "../cv/cv"
import { useCv } from "../cv/useCv"
import PdfReader from "../cv/PdfReader"

export default function CvEditor() {
  const current = useCv()
  const [draft, setDraft] = useState(null)
  const [validated, setValidated] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [published, setPublished] = useState(null)

  async function choose(event) {
    const file = event.target.files[0]
    if (!file) return
    event.target.value = ""
    setError("")
    setValidated(null)
    setDraft(null)
    setBusy(true)
    try {
      await validateCv(file)
      setDraft(file.type ? file : new File([file], file.name, { type: "application/pdf" }))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function publish() {
    if (!draft || draft !== validated || busy) return
    setBusy(true)
    setError("")
    try {
      const { error } = await supabase.storage.from(cvBucket).upload(cvPath, draft, {
        upsert: true,
        contentType: "application/pdf",
        cacheControl: "0",
      })
      if (error) throw error
      setPublished(draft)
      setDraft(null)
    } catch (err) {
      setError("Upload failed. " + err.message)
    } finally {
      setBusy(false)
    }
  }

  const preview = draft || published || current?.url
  return (
    <div className="studio-page">
      <header>
        <div>
          <small>PUBLIC PROFILE</small>
          <h1>Curriculum vitae</h1>
        </div>
        <a href="/cv" target="_blank" rel="noreferrer" className="studio-btn">
          View public CV <ArrowUpRight size={16} />
        </a>
      </header>
      <div className="grid gap-6 xl:grid-cols-[minmax(270px,30%)_minmax(0,1fr)]">
        <section className="tech-panel h-fit space-y-5 rounded-2xl p-5">
          <h2 className="text-lg font-semibold">{draft ? "Review your PDF" : "Update CV"}</h2>
          <p className="text-sm leading-6 text-emerald-50/75">
            Publishing replaces the PDF visitors can read and download at <strong>/cv</strong>. Shared links stay the
            same.
          </p>
          <label className="relative flex cursor-pointer flex-col items-center gap-3 rounded-xl border border-dashed border-emerald-300/40 bg-emerald-400/5 p-5 text-sm hover:border-emerald-300 focus-within:outline">
            <FileUp className="text-emerald-300" />
            {draft ? "Choose another file" : "Choose PDF"}
            <small>PDF · Max 5 MB</small>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={choose}
              disabled={busy}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
          {draft && (
            <>
              <p className="break-all text-sm">
                {draft.name} · {formatSize(draft.size)}
              </p>
              <div className="flex flex-wrap gap-2">
                <button className="studio-btn primary" onClick={publish} disabled={busy || validated !== draft}>
                  <Upload size={16} /> {busy ? "Publishing…" : "Publish CV"}
                </button>
                <button
                  className="studio-btn"
                  disabled={busy}
                  onClick={() => {
                    setDraft(null)
                    setError("")
                  }}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="text-sm text-rose-200">
              {error}
            </p>
          )}
          {!draft && !error && published && (
            <p role="status" className="text-emerald-300">
              CV published successfully.
            </p>
          )}
          {!draft && !published && current?.updated && (
            <p className="text-sm text-emerald-100">Last published {new Date(current.updated).toLocaleString()}</p>
          )}
        </section>
        <section className="min-w-0">
          <h2 className="mb-3 font-medium">{draft ? "Draft preview" : "Published CV"}</h2>
          <div className="h-[72dvh] min-h-96">
            {preview ? (
              <PdfReader
                key={draft ? "draft" : "live"}
                file={preview}
                onReady={() => setValidated(draft)}
                onInvalid={() => setValidated(null)}
              />
            ) : current?.error ? (
              <p role="alert">Couldn’t load the published CV.</p>
            ) : (
              <p>{current?.empty ? "No CV published yet." : "Loading CV…"}</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
