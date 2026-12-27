const lines = [
  [0, 34, 60, 24],
  [12, 47, 24, 55],
  [12, 16, 72, 42],
  [24, 32, 50, 12],
  [24, 57, 27, 57],
  [12, 20],
  [0, 12],
  [],
  [0, 40, 63, 15],
  [12, 27, 34, 72],
  [24, 54, 25, 29],
  [24, 22, 72, 15],
  [12, 22],
  [0, 12],
]
const colors = ["#63e8c2", "#9cc6b6", "#f1ce89", "#70d7ed"]

export default function Workstation() {
  return (
    <svg className="workstation" aria-hidden="true" viewBox="0 0 600 458" fill="none">
      <defs>
        <linearGradient id="case-metal" x1="0" y1="0" x2=".85" y2="1">
          <stop stopColor="#a0f8d3" />
          <stop offset=".36" stopColor="#3a897f" />
          <stop offset="1" stopColor="#193c40" />
        </linearGradient>
        <linearGradient id="case-base">
          <stop stopColor="#133f3b" />
          <stop offset=".23" stopColor="#74b9a4" />
          <stop offset=".25" stopColor="#38756b" />
          <stop offset="1" stopColor="#0a272d" />
        </linearGradient>
        <linearGradient id="editor-glass" x2="1" y2="1">
          <stop stopColor="#0a413a" />
          <stop offset="1" stopColor="#031720" />
        </linearGradient>
        <linearGradient id="code-tile" x2=".8" y2="1">
          <stop stopColor="#52edb6" />
          <stop offset="1" stopColor="#057470" />
        </linearGradient>
        <pattern id="keycaps" width="21" height="11" patternUnits="userSpaceOnUse">
          <rect width="18" height="9" rx="2" fill="#84c9af" />
          <rect width="18" height="8" rx="2" fill="#102e32" />
          <path d="M4 3h4" stroke="#a9ffe1" strokeWidth=".7" />
        </pattern>
      </defs>
      <g stroke="#5deace" strokeOpacity=".34">
        <ellipse cx="310" cy="338" rx="270" ry="84" transform="rotate(-7 310 338)" />
        <ellipse cx="310" cy="338" rx="288" ry="98" strokeDasharray="2 9" transform="rotate(-7 310 338)" />
        <path d="M37 322L511 221M129 413L583 317" strokeDasharray="4 9" />
      </g>
      <g className="island-sparks" fill="#a9ffde">
        <path d="M61 93q0 14 14 14-14 0-14 14 0-14-14-14 14 0 14-14M523 46q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9" />
        <circle cx="530" cy="279" r="3" />
        <circle cx="83" cy="354" r="3" />
        <circle cx="174" cy="39" r="2" />
        <circle cx="439" cy="409" r="3" />
      </g>
      <path d="M87 350L460 274 570 347 218 426Z" fill="#011812" opacity=".75" />
      <g transform="translate(105 88) skewY(-12)">
        <rect x="-6" y="-3" width="359" height="249" rx="15" fill="url(#case-metal)" />
        <rect width="355" height="245" rx="14" fill="#051519" stroke="#6dbfa9" strokeWidth="1.5" />
        <rect x="10" y="12" width="335" height="220" rx="6" fill="url(#editor-glass)" stroke="#20524d" />
        <circle cx="178" cy="6" r="2" fill="#437d72" />
        <path d="M10 36h335M83 36v196" stroke="#50ac94" opacity=".38" />
        <circle cx="24" cy="24" r="3.4" fill="#fc9b85" />
        <circle cx="36" cy="24" r="3.4" fill="#f8d081" />
        <circle cx="48" cy="24" r="3.4" fill="#5becbd" />
        <path d="M91 35h65" stroke="#5cffcb" strokeWidth="2" />
        <path d="M105 20l-4 4 4 4m5-8 4 4-4 4M121 24h21" stroke="#9ceacc" strokeWidth="2" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} transform={`translate(${i % 3 ? 34 : 23} ${52 + i * 13})`}>
            <rect width="6" height="6" rx="1" fill={i % 3 ? "#64c1c0" : "#e3c587"} />
            <rect x="11" y="1" width={i % 2 ? 18 : 27} height="3.5" rx="1" fill="#558e84" />
          </g>
        ))}
        <g className="editor-lines">
          {lines.map(([indent, ...widths], i) => (
            <g key={i} transform={`translate(108 ${53 + i * 11.5})`} style={{ "--line": i }}>
              <path d="M-14 0h4" stroke="#417977" strokeWidth="3" />
              {widths.map((w, j) => (
                <rect
                  key={j}
                  x={indent + widths.slice(0, j).reduce((x, v) => x + v + 6, 0)}
                  width={w}
                  height="4"
                  rx="2"
                  fill={colors[(i + j) % 4]}
                />
              ))}
            </g>
          ))}
        </g>
        <path d="M10 219h335" stroke="#4af7b2" strokeOpacity=".3" />
        <path d="M20 226h32m249 0h34" stroke="#73c5b0" strokeWidth="3" />
      </g>
      <path d="M105 333L460 257 575 335V343L220 419 105 341Z" fill="url(#case-base)" />
      <g transform="matrix(1 -.213 1.15 .78 105 333)">
        <rect width="355" height="100" rx="4" fill="url(#case-metal)" stroke="#8cd3bc" />
        <rect x="20" y="9" width="315" height="58" rx="5" fill="#134342" />
        <rect x="21" y="11" width="314" height="54" fill="url(#keycaps)" />
        <rect x="115" y="55" width="120" height="8" rx="2" fill="#09272a" />
        <rect x="124" y="70" width="107" height="26" rx="4" stroke="#98d1bd" fill="#36726c" />
      </g>
      <g className="floating-code">
        <g transform="translate(421 133) skewY(12)">
          <rect x="6" y="-5" width="116" height="105" rx="21" fill="#115752" stroke="#63edbd" />
          <rect width="116" height="105" rx="21" fill="url(#code-tile)" stroke="#a8ffde" strokeWidth="2" />
          <path
            d="M39 36L22 52 39 68M77 36L94 52 77 68M65 28L51 76"
            stroke="#e1fff3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="7"
          />
        </g>
      </g>
      <g className="floating-chart">
        <g transform="translate(22 188) skewY(12)">
          <rect width="131" height="87" rx="12" fill="#072d2f" fillOpacity=".97" stroke="#74e6c9" />
          <path d="M15 16h28M15 24h43" stroke="#7bd4bc" strokeWidth="3" />
          <path d="M15 70L36 45 58 53 82 30 102 36 117 18V74H15Z" fill="#28dca3" opacity=".18" />
          <path
            className="chart-trace"
            pathLength="1"
            d="M15 70L36 45 58 53 82 30 102 36 117 18"
            stroke="#5ffcd2"
            strokeWidth="3"
          />
          <circle cx="117" cy="18" r="4" fill="#a0ffde" />
        </g>
      </g>
    </svg>
  )
}
