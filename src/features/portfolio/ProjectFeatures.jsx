import PropTypes from "prop-types"
import {
  Activity, AudioLines, Calculator, CalendarDays, CalendarCheck, ChartNoAxesCombined, CheckCheck,
  ClipboardCheck, Code2, CreditCard, Download, FileText, Gamepad2, Image, KeyRound,
  LayoutDashboard, ListChecks, LockKeyhole, Mail, MessageCircle, Mic2, Monitor, Music2,
  Network, NotebookPen, PanelsTopLeft, PencilLine, QrCode, RefreshCw, Search, Send,
  ShieldCheck, Sigma, Smartphone, Sparkles, Timer, TrendingUp, Trophy, Upload, Users, Video, Wrench,
} from "lucide-react"
import useReveal from "../../shared/useReveal"
import "./ProjectFeatures.css"

// Feature descriptions come from the editor in either language.
// Prefer the specific action over broader terms such as "member" or "task".
const symbols = [
  [/sum of|jumlah n|deret aritmatika/i, Sigma],
  [/nth term|suku ke|sequence/i, TrendingUp],
  [/calculate|menghitung|beda|harga|pricing/i, Calculator],
  [/rank|peringkat|prestasi|award|achievement|sertifikat|certificate/i, Trophy],
  [/absen|attendance/i, CalendarCheck],
  [/izin|leave|permission request/i, ClipboardCheck],
  [/evaluasi|performance|progress|tracking|profit|analys|analisis/i, ChartNoAxesCombined],
  [/dashboard/i, LayoutDashboard],
  [/rapat|meeting/i, Video],
  [/deadline|jadwal|schedule|calendar/i, CalendarDays],
  [/sync.*lyric|lyric|lirik/i, Mic2],
  [/spotify/i, Music2],
  [/sync|sinkron|refresh/i, RefreshCw],
  [/laporan|report|export/i, FileText],
  [/access|akses kontrol|permission|privacy|anonim|anonymous/i, LockKeyhole],
  [/auth|login|sign.in/i, KeyRound],
  [/registr|verification|verifikasi/i, ShieldCheck],
  [/anggota|member|team|avatar|pemain|player/i, Users],
  [/tugas|task|checklist/i, ListChecks],
  [/structure|struktur|kepengurusan/i, Network],
  [/audio|visualizer/i, AudioLines],
  [/display|oled|screen/i, Monitor],
  [/responsive|pwa|mobile/i, Smartphone],
  [/delay|timer|interval|waktu/i, Timer],
  [/payment|subscription|pembayaran/i, CreditCard],
  [/download|unduh/i, Download],
  [/upload|unggah/i, Upload],
  [/qr code/i, QrCode],
  [/search|seo|kata kunci|keyword/i, Search],
  [/edit|customize|mengedit/i, PencilLine],
  [/generate|generator|animasi|animation/i, Sparkles],
  [/gallery|galeri|photo|foto|image/i, Image],
  [/game/i, Gamepad2],
  [/discussion|komentar|comment|chat|menfess/i, MessageCircle],
  [/send|kirim/i, Send],
  [/contact|kontak/i, Mail],
  [/centang|read receipt/i, CheckCheck],
  [/realtime|real.time|stream|continuous/i, Activity],
  [/maintenance|service|tools/i, Wrench],
  [/catatan|note/i, NotebookPen],
  [/project|proyek|profile|profil|showcase/i, PanelsTopLeft],
  [/teknologi|technolog|api|code/i, Code2],
]

// Spread spare slots across rows, e.g. ten cards in three columns become 3/3/2/2.
function rowSize(count, index, limit) {
  const rows = Math.ceil(count / limit)
  const base = Math.floor(count / rows)
  const largerRows = count % rows
  return index < largerRows * (base + 1) ? base + 1 : base
}

function Feature({ text, index, count }) {
  const Icon = symbols.find(([pattern]) => pattern.test(text))?.[1] || CheckCheck
  return (
    <li style={{
      "--delay": Math.min(index, 7) * 45 + "ms",
      "--small": rowSize(count, index, 3),
      "--medium": rowSize(count, index, 4),
      "--large": rowSize(count, index, 5),
    }}>
      <div className="feature-tile">
        <div className="feature-meta" aria-hidden="true">
          <div className="feature-icon"><Icon size={22} strokeWidth={1.7} /></div>
          <svg className="feature-circuit" width="76" height="24" viewBox="0 0 76 24" fill="none" stroke="currentColor">
            <path d="M0 18H24L36 6H69" />
            <circle cx="72" cy="6" r="2.5" />
            <path className="feature-signal" pathLength="1" d="M0 18H24L36 6H69" />
          </svg>
          <span>{String(index + 1).padStart(2, "0")}</span>
        </div>
        <div className="feature-text">{text}</div>
      </div>
    </li>
  )
}

Feature.propTypes = { text: PropTypes.string.isRequired, index: PropTypes.number.isRequired, count: PropTypes.number.isRequired }

export default function ProjectFeatures({ items }) {
  const reveal = useReveal()
  const count = items.length
  if (!count) return null
  const detailed = items.some(item => item.length > 52)
  return (
    <section {...reveal} className="feature-panel" aria-labelledby="features-title">
      <div className="feature-heading">
        <h2 id="features-title">Key features</h2>
        <span aria-hidden="true">{String(count).padStart(2, "0")}</span>
      </div>
      <ol className={detailed ? "feature-descriptions" : undefined}>
        {items.map((text, index) => <Feature key={index} text={text} index={index} count={count} />)}
      </ol>
    </section>
  )
}

ProjectFeatures.propTypes = { items: PropTypes.arrayOf(PropTypes.string).isRequired }
