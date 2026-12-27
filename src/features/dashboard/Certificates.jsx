import { Skeleton, CountSkeleton } from "../../shared/ui/LoadingScreen"
import { useState } from "react"
import { Plus, Trash2, Award, Upload } from "lucide-react"
import { supabase } from "../../shared/supabase"
import { useCollection } from "../../shared/useCollection"
import ProjectImage from "../portfolio/ProjectImage"
import CoverInput from "./editor/CoverInput"
import Editor from "./editor/Editor"
import "../portfolio/Portfolio.css"

export default function Certificates() {
  const { rows, error, retry } = useCollection("certificates")
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  function close() {
    setOpen(false)
    setFile(null)
    setMessage("")
  }
  async function publish() {
    if (!file || busy) return
    setBusy(true)
    setMessage("")
    const bucket = supabase.storage.from("certificate-images")
    const name = "cert-" + crypto.randomUUID() + "." + file.type.split("/")[1]
    try {
      const upload = await bucket.upload(name, file)
      if (upload.error) throw upload.error
      const { error } = await supabase
        .from("certificates")
        .insert({ Img: bucket.getPublicUrl(name).data.publicUrl })
        .select("id")
        .single()
      if (error) {
        if (error.code) await bucket.remove([name])
        throw error
      }
      close()
      retry()
    } catch (err) {
      setMessage("Could not publish. " + err.message)
    } finally {
      setBusy(false)
    }
  }
  async function remove(id) {
    if (!confirm("Remove this certificate from your portfolio?")) return
    const { error } = await supabase.from("certificates").delete().eq("id", id).select("id").single()
    if (error) return setMessage(error.message)
    setMessage("")
    retry()
  }
  return (
    <div className="studio-page">
      <header>
        <div>
          <small>PORTFOLIO / {rows?.length ?? (error ? "—" : <CountSkeleton />)} PUBLISHED</small>
          <h1>Certificates</h1>
          <p className="studio-help">Select a certificate to view it at full size.</p>
        </div>
        <button
          className="studio-btn primary"
          onClick={() => {
            setMessage("")
            setOpen(true)
          }}
        >
          <Plus size={18} />
          Add certificate
        </button>
      </header>
      {error ? (
        <button onClick={retry}>Could not load certificates. Retry</button>
      ) : !rows ? (
        <Skeleton admin kind="certificates" />
      ) : !rows.length ? (
        "No certificates yet."
      ) : null}
      {message && !open && <p role="alert">{message}</p>}
      <div className="studio-grid folio">
        {rows?.map((row, i) => (
          <article key={row.id} className="cert-tile">
            <ProjectImage src={row.Img} title={"Certificate " + (i + 1)} zoom />
            <div className="flex items-center gap-2 pt-3">
              <Award size={19} className="text-emerald-300" />
              <strong>Certificate {String(i + 1).padStart(2, "0")}</strong>
              <button
                className="studio-btn danger ml-auto"
                aria-label={"Remove certificate " + (i + 1)}
                onClick={() => remove(row.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {open && (
        <Editor small title="Add certificate" busy={busy} onClose={close}>
          <fieldset className="p-5 min-w-0" disabled={busy}>
            <CoverInput certificate onBusy={setBusy} onChange={setFile} />
          </fieldset>
          <footer>
            {message && <p role="alert">{message}</p>}
            <button className="studio-btn" disabled={busy} onClick={close}>
              Cancel
            </button>
            <button
              aria-busy={busy}
              className={busy ? "studio-btn primary sk-busy" : "studio-btn primary"}
              disabled={!file || busy}
              onClick={publish}
            >
              <Upload size={16} />
              {busy ? "Processing…" : "Publish certificate"}
            </button>
          </footer>
        </Editor>
      )}
    </div>
  )
}
