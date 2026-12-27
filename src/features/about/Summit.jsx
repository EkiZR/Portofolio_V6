export default function Summit() {
  return (
    <svg viewBox="0 0 520 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="summit">
      <defs>
        <linearGradient id="summit-sky" x2="0" y2="1">
          <stop stopColor="#032521" />
          <stop offset=".65" stopColor="#0d7766" />
          <stop offset="1" stopColor="#86eed0" />
        </linearGradient>
        <linearGradient id="summit-rock" x2=".8" y2="1">
          <stop stopColor="#59dbbe" />
          <stop offset=".58" stopColor="#107369" />
          <stop offset="1" stopColor="#02211c" />
        </linearGradient>
      </defs>
      <path fill="url(#summit-sky)" d="M0 0H520V220H0Z" />
      <g fill="none" stroke="#b5ffe7" strokeOpacity=".18">
        {[78, 103, 128, 153].map((r) => (
          <circle key={r} cx="350" cy="116" r={r} />
        ))}
      </g>
      <path fill="#18695f" d="M0 150L93 110 144 134 197 89 262 145 375 123 432 94 520 136V220H0Z" />
      <path
        fill="url(#summit-rock)"
        d="M91 220L201 150 253 127 279 101 296 97 353 49 379 83 396 90 429 131 520 166V220Z"
      />
      <path fill="#073f38" d="M353 49L379 83 396 90 429 131 520 166V220H280L358 117 346 102 360 87Z" />
      <path fill="#8cf3d2" d="M353 49L338 78 315 89 290 125 300 104 279 110 296 97Z" />
      <path fill="#042925" d="M0 140L114 177 179 159 305 204 438 144 520 128V220H0Z" />
      <path fill="#031711" d="M0 171Q136 183 260 209L380 181 444 184 520 151V220H0Z" />
      <path
        className="summit-trail"
        d="M132 208Q251 167 225 161T269 140Q334 140 317 119T353 49"
        stroke="#bdffe9"
        strokeWidth="1.6"
        fill="none"
        strokeDasharray="4 5"
      />
      <circle cx="353" cy="49" r="9" stroke="#dcfff1" fill="none" opacity=".55" />
      <circle cx="353" cy="49" r="3.5" fill="#fff" />
    </svg>
  )
}
