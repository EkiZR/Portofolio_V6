import { useEffect, useRef, useState } from "react"
import PropTypes from "prop-types"
import { Maximize2, X } from "lucide-react"

export default function ProjectImage(props) {
  return <Cover key={props.src} {...props} />
}

const variants =
  typeof document === "undefined" ? {} : JSON.parse(document.getElementById("cover-sizes")?.textContent || "{}")
const delays = [800, 2400]

function Cover({ src, title: Title, zoom = false, covers = variants, sizes }) {
  const dialog = useRef(null)
  const [enlarged, setEnlarged] = useState(false)
  const [ready, setReady] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const Img = src?.trim()
  useEffect(() => {
    if (!failed) return
    function retry() {
      setAttempt((n) => n + 1)
      setFailed(false)
    }
    const timer = attempt < delays.length ? setTimeout(retry, delays[attempt]) : null
    window.addEventListener("online", retry)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("online", retry)
    }
  }, [failed, attempt])

  if (failed && attempt < delays.length)
    return <span className="sk-img block aspect-video" aria-label="Retrying image" role="status" />
  if (!Img || failed) return <span className="folio-placeholder">{Title.slice(0, 2)}</span>
  const srcSet = attempt === 0 && Object.hasOwn(covers, Img) ? covers[Img] : undefined
  const defaultSizes = zoom
    ? "(max-width:960px) 90vw, min(49vw, 690px)"
    : "(max-width:800px) 90vw, (max-width:1674px) 43vw, 700px"
  const shot = (
    <img
      srcSet={srcSet}
      sizes={srcSet ? sizes || defaultSizes : undefined}
      className={ready ? undefined : "sk-img"}
      onLoad={() => setReady(true)}
      key={attempt}
      loading={zoom ? "eager" : "lazy"}
      {...(zoom ? { fetchpriority: "high" } : {})}
      decoding="async"
      referrerPolicy="no-referrer"
      src={Img}
      alt={`${Title} preview`}
      onError={() => setFailed(true)}
    />
  )
  if (!zoom) return shot
  return (
    <>
      <button className="folio-zoom" aria-label="Enlarge preview" onClick={() => { setEnlarged(true); dialog.current.showModal() }}>
        <span className="preview-toolbar" aria-hidden="true">
          <span className="preview-lights" />
          Project preview
          <Maximize2 size={16} />
        </span>
        {shot}
      </button>
      <dialog className="folio-lightbox" ref={dialog} aria-label={Title} onClick={() => dialog.current.close()}>
        <button aria-label="Close preview">
          <X size={20} />
        </button>
        {enlarged && <img
          referrerPolicy="no-referrer"
          src={Img}
          alt={Title}
          onClick={(event) => event.stopPropagation()}
        />}
      </dialog>
    </>
  )
}

Cover.propTypes = ProjectImage.propTypes = {
  src: PropTypes.string,
  title: PropTypes.string.isRequired,
  zoom: PropTypes.bool,
  covers: PropTypes.object,
  sizes: PropTypes.string,
}
