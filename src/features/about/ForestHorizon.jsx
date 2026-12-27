import { memo } from "react"

// Fixed placement keeps the tree line identical across renders and screen sizes.
function treeLine(count, base, depth, height) {
  return Array.from({ length: count }, (_, i) => {
    const x = (i / (count - 1)) * 440
    const edge = Math.abs(x - 220) / 220
    const variation = Math.sin(i * 41.7) * 0.2 + Math.cos(i * 13.5) * 0.22
    const size = height * (0.62 + variation) * (0.32 + edge)
    const y = base - depth * edge ** 1.5 + Math.sin(i * 0.28) * 4
    return <use key={i} href="#horizon-pine" transform={`translate(${x} ${y}) scale(${size / 100})`} />
  })
}

const ForestHorizon = memo(function ForestHorizon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 440 400"
      className="profile-forest pointer-events-none absolute inset-0 size-full"
    >
      <defs>
        <path
          id="horizon-pine"
          d="M0 0L-2 -13 -23 -10 -13 -19 -22 -17 -10 -29 -19 -26 -9 -38 -16 -34 -7 -48 -13 -45 -5 -59 -10 -56 -4 -70 -7 -67 0 -100 6 -70 3 -71 10 -58 5 -60 14 -44 7 -47 17 -34 9 -36 20 -23 11 -26 23 -14 12 -17 21 -9 2 -13 1 0Z"
        />
        <radialGradient id="horizon-mist">
          <stop stopColor="#eeffcc" />
          <stop offset=".19" stopColor="#85f7c8" stopOpacity=".88" />
          <stop offset=".55" stopColor="#14b8a6" stopOpacity=".44" />
          <stop offset="1" stopColor="#14b8a6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="horizon-shade" x2="0" y2="1">
          <stop stopColor="#021710" stopOpacity="0" />
          <stop offset=".86" stopColor="#02130e" />
        </linearGradient>
      </defs>
      <path
        d="M0 274L48 268 94 289 139 280 170 299 187 296 212 309 242 316 276 296 291 299 320 283 347 290 395 264 440 282V400H0Z"
        fill="#195851"
        fillOpacity=".76"
      />
      <path
        d="M0 280L67 289 100 305 147 300 175 311 201 316 220 322 248 312 266 313 300 300 327 302 383 276 440 251V400H0Z"
        fill="#0a3b38"
      />
      <g fill="#052b27">
        {treeLine(90, 338, 42, 44)}
        <path d="M0 285 Q207 366 440 285V400H0Z" />
      </g>
      <ellipse cx="227" cy="329" rx="231" ry="35" fill="url(#horizon-mist)" opacity=".45" />
      <g fill="#021a15">
        {treeLine(57, 369, 56, 85)}
        <path d="M0 298Q220 402 440 298V400H0Z" />
      </g>
      <path d="M0 320H440V400H0Z" fill="url(#horizon-shade)" />
    </svg>
  )
})

export default ForestHorizon
