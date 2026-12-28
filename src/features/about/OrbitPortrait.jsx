import { memo, useRef } from "react"
import { ArrowUpRight, Globe, GraduationCap, X } from "lucide-react"
import usePointerMotion from "../../shared/usePointerMotion"
import "./OrbitPortrait.css"

const Portrait = memo(function Portrait() {
  const dialog = useRef(null)
  const pointer = usePointerMotion()

  return (
    <figure className="profile-pass" {...pointer}>
      <div className="profile-stage">
        <img
          itemProp="image"
          src="/eki-800.webp"
          srcSet="/eki-480.webp 480w, /eki-800.webp 800w, /eki-1280.webp 1280w"
          sizes="(max-width: 767px) min(90vw, 576px), min(40vw, 560px)"
          alt="Eki Zulfar Rachman looking out over the ocean"
          loading="lazy"
          decoding="async"
          width="800"
          height="1000"
          className="profile-photo absolute inset-0 size-full object-cover"
        />
        <div className="profile-tint" aria-hidden="true" />
        <div className="portrait-light" aria-hidden="true" />
        <div className="portrait-row">
          <span className="portrait-brand font-syne"><b>&lt;</b>EKIZR<b>/&gt;</b></span>
          <span className="portrait-study font-mono-jb">
            <GraduationCap size={16} aria-hidden="true" /> Informatics Student
          </span>
        </div>
      </div>
      <figcaption className="profile-footer">
        <svg className="portrait-contours" viewBox="0 0 360 140" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <path
              key={i}
              transform={`translate(222 64) scale(${0.15 + i * 0.078})`}
              vectorEffect="non-scaling-stroke"
              d="M-142 36C-142 5-96 9-76-36S-46-113 10-79S40-11 99-9S164 65 96 77S16 38-26 49S-140 101-142 36Z"
            />
          ))}
        </svg>
        <div className="portrait-site">
          <Globe aria-hidden="true" strokeWidth={1.4} />
          <div>
          <a href="https://ekizr.com/" className="portrait-link font-syne">
            ekizr.com <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <p className="font-mono-jb">Scan to visit</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Enlarge portfolio QR code"
          aria-haspopup="dialog"
          onClick={() => dialog.current.showModal()}
          className="portrait-qr"
        >
          <img src="/ekizr-qr.png" alt="" width="99" height="99" />
        </button>
      </figcaption>

      <dialog
        ref={dialog}
        aria-labelledby="qr-title"
        className="m-auto w-[min(90vw,353px)] rounded-3xl border border-emerald-300/30 bg-[#031610] p-6 text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close()
        }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 id="qr-title" className="font-syne font-bold">
            Scan to visit
          </h3>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current.close()}
            className="rounded-full bg-emerald-400/10 p-2 text-emerald-200 hover:bg-emerald-400/20"
          >
            <X size={20} />
          </button>
        </div>
        <img src="/ekizr-qr.png" alt="QR code for ekizr.com" width="297" height="297" className="mx-auto rounded-xl" />
        <a href="https://ekizr.com/" className="mt-5 block text-center font-mono-jb text-emerald-300 hover:underline">
          ekizr.com <ArrowUpRight className="inline" size={16} aria-hidden="true" />
        </a>
      </dialog>
    </figure>
  )
})

export default Portrait
