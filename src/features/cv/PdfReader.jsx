import { useEffect, useRef, useState } from "react"
import PropTypes from "prop-types"
import { ChevronDown, ChevronUp, Maximize, Minus, Plus } from "lucide-react"
import { Document, Page, pdfjs } from "react-pdf"
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url"
import { useInView } from "react-intersection-observer"
import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"
import "./PdfReader.css"

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

function Sheet({ number, width, onReady, onError }) {
  const { ref, inView } = useInView({ rootMargin: "500px 0px", fallbackInView: true })
  const [ratio, setRatio] = useState(1 / Math.SQRT2)
  return (
    <div className="pdf-sheet" ref={ref} style={{ width, aspectRatio: ratio }} aria-label={`Page ${number}`}>
      {inView && (
        <Page
          pageNumber={number}
          width={width}
          devicePixelRatio={Math.min(2, window.devicePixelRatio, 2600 / width)}
          loading={null}
          renderForms={false}
          onLoadSuccess={(page) => setRatio(page.originalWidth / page.originalHeight)}
          onRenderSuccess={number === 1 ? onReady : undefined}
          onLoadError={onError}
          onRenderError={onError}
        />
      )}
    </div>
  )
}

Sheet.propTypes = {
  number: PropTypes.number.isRequired,
  width: PropTypes.number.isRequired,
  onReady: PropTypes.func,
  onError: PropTypes.func,
}

export default function PdfReader({ file, onReady, onInvalid }) {
  const viewport = useRef(null)
  const [width, setWidth] = useState(0)
  const [zoom, setZoom] = useState(100)
  const [count, setCount] = useState(0)
  const [current, setCurrent] = useState(1)
  const [error, setError] = useState("")

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(viewport.current)
    return () => observer.disconnect()
  }, [])

  function reject(message) {
    setError(message)
    onInvalid?.(message)
  }
  function fail() {
    reject("Couldn’t display this PDF. Check the file or try another browser.")
  }
  function jump(number) {
    const sheet = viewport.current.querySelectorAll(".pdf-sheet")[number - 1]
    if (sheet) viewport.current.scrollTo({ top: sheet.offsetTop, left: 0, behavior: "instant" })
  }
  function changeZoom(value) {
    const el = viewport.current
    const proportion = el.scrollTop / el.scrollHeight
    setZoom(value)
    requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight * proportion, left: 0, behavior: "instant" })
    })
  }
  function trackPage() {
    const el = viewport.current
    if (el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 1) {
      setCurrent(count)
      return
    }
    const marker = el.scrollTop + el.clientHeight * 0.45
    const sheets = el.querySelectorAll(".pdf-sheet")
    let page = 1
    while (page < sheets.length && sheets[page].offsetTop <= marker) page++
    setCurrent(page)
  }

  const pageWidth = Math.round((Math.min(width, 900) * zoom) / 100)
  return (
    <div className="pdf-reader">
      <div className="pdf-tools">
        <div>
          <button type="button" aria-label="Previous page" disabled={current <= 1} onClick={() => jump(current - 1)}>
            <ChevronUp size={17} />
          </button>
          <span aria-live="polite">
            {current} / {count || "–"}
          </span>
          <button type="button" aria-label="Next page" disabled={current >= count} onClick={() => jump(current + 1)}>
            <ChevronDown size={17} />
          </button>
        </div>
        <div>
          <button type="button" aria-label="Zoom out" disabled={zoom <= 60} onClick={() => changeZoom(zoom - 20)}>
            <Minus size={16} />
          </button>
          <span>{zoom}%</span>
          <button type="button" aria-label="Zoom in" disabled={zoom >= 240} onClick={() => changeZoom(zoom + 20)}>
            <Plus size={16} />
          </button>
          <button type="button" aria-label="Fit to width" title="Fit to width" onClick={() => changeZoom(100)}>
            <Maximize size={16} />
          </button>
        </div>
      </div>
      <div className="pdf-scroll" tabIndex={0} role="region" aria-label="CV pages" ref={viewport} onScroll={trackPage}>
        {error ? (
          <p role="alert">{error}</p>
        ) : (
          <Document
            file={file}
            loading={<p role="status">Loading PDF…</p>}
            error={null}
            onLoadSuccess={({ numPages }) => setCount(numPages)}
            onLoadError={fail}
            onSourceError={fail}
            onPassword={() => reject("Please use a PDF without a password.")}
            onItemClick={({ pageNumber }) => jump(pageNumber)}
            externalLinkTarget="_blank"
          >
            {pageWidth > 0 &&
              Array.from({ length: count }, (_, index) => (
                <Sheet key={index} number={index + 1} width={pageWidth} onReady={onReady} onError={fail} />
              ))}
          </Document>
        )}
      </div>
    </div>
  )
}

PdfReader.propTypes = {
  file: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(File)]).isRequired,
  onReady: PropTypes.func,
  onInvalid: PropTypes.func,
}
