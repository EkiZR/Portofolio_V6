import PropTypes from "prop-types"
function sampleCubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t
  const tt = t * t
  const uu = u * u
  const uuu = uu * u
  const ttt = tt * t

  const x = uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x
  const y = uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y

  const dx = 3 * uu * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * tt * (p3.x - p2.x)
  const dy = 3 * uu * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * tt * (p3.y - p2.y)

  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return { x, y, angle }
}

// Reuse the same small set of blades. Different widths suggest leaves turning away from the light.
const bladeWidths = [0.71, 1.05, 0.96, 0.52, 1.12, 0.83, 0.65]
const pointType = PropTypes.shape({ x: PropTypes.number.isRequired, y: PropTypes.number.isRequired }).isRequired
const curveTypes = { p0: pointType, p1: pointType, p2: pointType, p3: pointType }

function BotanicalBranch({ p0, p1, p2, p3, leaves, stemWidth = 3.2 }) {
  const tip = sampleCubicBezier(p0, p1, p2, p3, 1)
  return (
    <g>
      <path
        d={`M${p0.x},${p0.y} C${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}
          C${p2.x + 1},${p2.y} ${p1.x + stemWidth},${p1.y} ${p0.x + stemWidth},${p0.y}Z`}
        fill="url(#stem-grad)"
        stroke="var(--branch-edge, none)"
        strokeWidth="1.4"
      />
      {leaves.map(([t, side, scale, angle, variant], i) => {
        const pt = sampleCubicBezier(p0, p1, p2, p3, t)
        const width = bladeWidths[i % bladeWidths.length]
        return (
          <use
            key={t}
            href={i % 3 === 1 ? "#curved-blade" : "#wide-blade"}
            fill={`url(#leaf-${variant})`}
            transform={`translate(${pt.x} ${pt.y}) rotate(${pt.angle + angle}) scale(${scale} ${side * scale * width})`}
          />
        )
      })}
      <use
        href="#curved-blade"
        fill="url(#leaf-sunlit)"
        transform={`translate(${tip.x} ${tip.y}) rotate(${tip.angle - 8}) scale(.62 .48)`}
      />
    </g>
  )
}

BotanicalBranch.propTypes = {
  ...curveTypes,
  leaves: PropTypes.arrayOf(PropTypes.array).isRequired,
  stemWidth: PropTypes.number,
}

function FernFrond({ p0, p1, p2, p3, pairs = 13, maxScale = 0.9, fillId = "leaf-fern" }) {
  const pathD = `M ${p0.x},${p0.y} C ${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`
  const steps = Array.from({ length: pairs }, (_, i) => {
    const progress = (i + 1) / (pairs + 0.4)
    const pt = sampleCubicBezier(p0, p1, p2, p3, progress)
    const envelope = Math.sin(progress * Math.PI * 0.92)
    const size = maxScale * (0.16 + 0.94 * envelope)
    return { pt, size }
  })

  return (
    <g>
      <path d={pathD} stroke="url(#stem-grad)" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      {steps.map(({ pt, size }, idx) => (
        <g key={idx}>
          <use
            href="#fern-blade"
            fill={`url(#${fillId})`}
            transform={`translate(${pt.x} ${pt.y}) rotate(${pt.angle - 52 - 6 * Math.sin(idx)}) scale(${size})`}
          />
          <use
            href="#fern-blade"
            fill={`url(#${fillId})`}
            transform={`translate(${pt.x} ${pt.y}) rotate(${pt.angle + 49 + 7 * Math.cos(idx)}) scale(${size * 0.91} ${-size})`}
          />
        </g>
      ))}
    </g>
  )
}

FernFrond.propTypes = {
  ...curveTypes,
  pairs: PropTypes.number,
  maxScale: PropTypes.number,
  fillId: PropTypes.string,
}

function SharedLeafDefs() {
  return (
    <svg width="0" height="0" className="nature-defs" aria-hidden="true">
      <defs>
        <linearGradient id="leaf-sunlit" x1="0%" y1="0%" x2="22%" y2="100%">
          <stop stopColor="#254d34" />
          <stop offset=".26" stopColor="#83ae5e" />
          <stop offset=".58" stopColor="#477844" />
          <stop offset="1" stopColor="#123629" />
        </linearGradient>
        <linearGradient id="leaf-deep" x1="0%" y1="0%" x2="30%" y2="100%">
          <stop stopColor="#112e23" />
          <stop offset=".4" stopColor="#508152" />
          <stop offset="1" stopColor="#09281d" />
        </linearGradient>
        <linearGradient id="blade-fold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stopColor="#021c14" stopOpacity=".72" />
          <stop offset=".7" stopColor="#092819" stopOpacity=".26" />
          <stop offset="1" stopColor="#a4be67" stopOpacity=".16" />
        </linearGradient>
        <g id="wide-blade">
          <path d="M-1 0 Q6 -2 14 1" fill="none" stroke="#62814b" strokeWidth="1.6" />
          <path d="M10 0 C24 -23 52 -26 75 -13 Q93 -3 109 -5 C82 6 73 20 42 18 Q20 16 10 0Z" />
          <path d="M10 0 Q61 6 109 -5 C82 6 73 20 42 18 Q20 16 10 0" fill="url(#blade-fold)" />
          <g stroke="#d3ed92" fill="none">
            <path d="M10 0 Q61 6 107 -5 M11 -1 Q25 -21 53 -20" strokeOpacity=".56" strokeWidth=".85" />
            <path
              d="M18 1 Q26 -10 34 -15 M26 1 Q36 -13 47 -18 M36 2 Q46 -10 59 -16 M47 2 Q59 -8 70 -13 M59 2 Q70 -6 80 -8 M72 0 L90 -5 M22 1 Q32 12 41 16 M34 2 Q42 11 54 16 M47 2 Q55 10 66 13 M61 1 L79 8 M73 0 L88 4"
              strokeWidth=".68"
              strokeOpacity=".31"
            />
          </g>
        </g>
        <g id="curved-blade">
          <path d="M-1 0 Q7 0 14 2" fill="none" stroke="#789357" strokeWidth="1.5" />
          <path d="M10 1 C40 -28 78 -9 92 3 Q104 14 115 16 C87 11 45 34 10 1Z" />
          <path d="M10 1 Q62 -5 115 16 C87 11 45 34 10 1Z" fill="url(#blade-fold)" />
          <path
            d="M10 1 Q62 -5 115 16 M13 -1 Q32 -17 54 -12"
            fill="none"
            stroke="#e1efad"
            strokeWidth=".85"
            strokeOpacity=".48"
          />
          <path
            d="M22 0 L38 -10 M35 1 L53 -11 M48 1 L67 -7 M64 4 L81 -1 M80 6 L91 5 M23 1 Q33 11 42 15 M36 1 L56 16 M52 2 L71 16 M68 5 L87 14"
            stroke="#c2df99"
            fill="none"
            strokeWidth=".65"
            strokeOpacity=".32"
          />
        </g>
        <g id="fern-blade">
          <path d="M0 0 C17 -12 36 -2 47 0 Q58 3 69 1 C43 12 19 9 0 0Z" />
          <path d="M0 0 Q25 1 57 4" stroke="#bdd586" strokeOpacity=".25" strokeWidth=".7" fill="none" />
        </g>
        <linearGradient id="leaf-fern" x1="0%" y1="0%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#5b8856" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#284b34" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#0d2217" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="stem-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6c8956" stopOpacity="0.74" />
          <stop offset="70%" stopColor="#325238" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#173324" stopOpacity="0.18" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export { BotanicalBranch, FernFrond, SharedLeafDefs }
