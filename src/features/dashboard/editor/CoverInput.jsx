import { useState, useEffect } from "react"
import PropTypes from "prop-types"
import { UploadCloud, Crop, ImageIcon } from "lucide-react"
import Cropper from "react-easy-crop"
import Editor from "./Editor"
import { MAX_IMAGE_BYTES } from "../../../shared/images"

function CropDialog({ source, certificate, onApply, onClose }) {
  const [zoom, setZoom] = useState(1)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [area, setArea] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const ratio = certificate ? (source.portrait ? 1 / Math.SQRT2 : Math.SQRT2) : 16 / 9
  async function apply() {
    setBusy(true)
    try {
      const canvas = document.createElement("canvas")
      canvas.width = certificate
        ? Math.min(2400, area.width)
        : Math.max(16, Math.floor(Math.min(1920, area.width) / 16) * 16)
      canvas.height = Math.max(1, Math.round(canvas.width / ratio))
      const ctx = canvas.getContext("2d")
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(source.image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.94))
      if (!blob) throw new Error()
      if (blob.size > MAX_IMAGE_BYTES)
        return setError("The cropped file exceeds 5 MB. Zoom in or choose a smaller image.")
      onApply(new File([blob], "crop." + blob.type.split("/")[1], { type: blob.type }))
    } catch {
      setError("Could not crop the image. Try another file.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <Editor small title={certificate ? "Frame your certificate" : "Crop cover · 16:9"} busy={busy} onClose={onClose}>
      <div className="relative h-[min(41dvh,390px)] bg-black">
        <Cropper
          image={source.image.src}
          aspect={ratio}
          crop={crop}
          zoom={zoom}
          onZoomChange={setZoom}
          onCropChange={setCrop}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
      </div>
      <div className="p-5 grid gap-3">
        <p>
          Drag to reposition and zoom to adjust the crop.{" "}
          {certificate
            ? "Keep all text, signatures and seals inside the frame, or keep the full image."
            : "Only the area inside the frame will appear on your project card."}
        </p>
        <label className="flex gap-3">
          Zoom
          <input
            className="grow accent-emerald-400 min-w-0"
            type="range"
            min="1"
            max="3"
            step="0.01"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
          {zoom.toFixed(1)}×
        </label>
        {error && <p role="alert">{error}</p>}
      </div>
      <footer>
        <button type="button" className="studio-btn" disabled={busy} onClick={onClose}>
          Cancel
        </button>
        {certificate && (
          <button type="button" className="studio-btn" disabled={busy} onClick={() => onApply(source.file)}>
            Keep original
          </button>
        )}
        <button type="button" className="studio-btn primary" disabled={!area || busy} onClick={apply}>
          Apply crop
        </button>
      </footer>
    </Editor>
  )
}
CropDialog.propTypes = {
  source: PropTypes.object,
  certificate: PropTypes.bool,
  onApply: PropTypes.func,
  onClose: PropTypes.func,
}

export default function CoverInput({ initial, onChange, onBusy, certificate = false }) {
  const [source, setSource] = useState(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(initial)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  useEffect(
    () => () => {
      if (source) URL.revokeObjectURL(source.image.src)
    },
    [source],
  )
  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  function commit(next) {
    setFile(next)
    onChange(next)
    setOpen(false)
    setError("")
  }
  async function select(selected) {
    if (!selected) return
    setError("")
    if (!["image/png", "image/jpeg", "image/webp"].includes(selected.type) || selected.size > MAX_IMAGE_BYTES)
      return setError("Choose a PNG, JPG or WebP image up to 5 MB.")
    onBusy(true)
    const image = new Image()
    image.src = URL.createObjectURL(selected)
    try {
      await image.decode()
      setSource({ file: selected, image, portrait: image.naturalWidth < image.naturalHeight })
      if (!certificate && image.naturalWidth * 9 === image.naturalHeight * 16) commit(selected)
      else setOpen(true)
    } catch {
      URL.revokeObjectURL(image.src)
      setError("This image could not be opened. Try another file.")
    } finally {
      onBusy(false)
    }
  }
  return (
    <div>
      <h3 className="studio-section">
        <ImageIcon size={17} />
        {certificate ? "Certificate image" : "Project cover"}
        <small>{certificate ? "A4 or original" : "16:9"}</small>
      </h3>
      <label
        className={"studio-cover " + (certificate ? "cert-cover" : "")}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          if (!e.currentTarget.querySelector("input").matches(":disabled")) select(e.dataTransfer.files[0])
        }}
      >
        {preview ? (
          <>
            <img referrerPolicy="no-referrer" src={preview} alt="Selected image" />
            <span>Replace image · 5 MB max</span>
          </>
        ) : (
          <>
            <UploadCloud size={36} />
            <strong>Drop an image or browse</strong>
            <em>PNG, JPG, WebP · Up to 5 MB</em>
          </>
        )}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => {
            select(e.target.files[0])
            e.target.value = ""
          }}
        />
      </label>
      <div className="flex justify-between items-center gap-3 mt-2">
        <p className="studio-help">
          {certificate
            ? "Crop to an A4 frame or keep the original to preserve every edge."
            : "For best results, use 1920 × 1080. Other shapes open the crop tool automatically."}
        </p>
        {source && (
          <button type="button" className="studio-btn" onClick={() => setOpen(true)}>
            <Crop size={15} />
            Crop
          </button>
        )}
      </div>
      {file && (
        <small>
          {file.name} · {Math.ceil(file.size / 1024)} KB
        </small>
      )}
      {open && <CropDialog source={source} certificate={certificate} onApply={commit} onClose={() => setOpen(false)} />}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
CoverInput.propTypes = {
  initial: PropTypes.string,
  onChange: PropTypes.func,
  onBusy: PropTypes.func,
  certificate: PropTypes.bool,
}
