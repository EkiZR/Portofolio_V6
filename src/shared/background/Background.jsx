import { useRef } from "react"
import { BotanicalBranch, FernFrond, SharedLeafDefs } from "./Foliage"
import { MAIN_BRANCH_LEAVES, SECONDARY_BRANCH_LEAVES, VINE_LEAVES } from "./leaves"
import NatureParticlesCanvas from "./NatureParticlesCanvas"
import useScrollBreeze from "./useScrollBreeze"
import "./background.css"

export default function AnimatedBackground() {
  const root = useRef(null)
  useScrollBreeze(root)
  return (
    <div ref={root} className="portfolio-nature" aria-hidden="true">
      <SharedLeafDefs />

      {/* Warm forest canopy glow + morning sunbeams (Komorebi) using zero-blur gradients */}
      <div className="nature-canopy-glow" />
      <div className="sunbeam sunbeam-primary" />
      <div className="sunbeam sunbeam-secondary" />
      <div className="dappled-bokeh" />
      <div className="forest-mist" />

      {/* Distant blurred forest canopy layer for depth of field */}
      <div className="canopy-layer canopy-distant">
        <svg viewBox="0 0 800 760" className="canopy-svg" preserveAspectRatio="xMaxYMin slice">
          <FernFrond
            p0={{ x: 790, y: -20 }}
            p1={{ x: 640, y: 120 }}
            p2={{ x: 520, y: 290 }}
            p3={{ x: 430, y: 520 }}
            pairs={14}
            maxScale={1.08}
            fillId="leaf-deep"
          />
          <BotanicalBranch
            p0={{ x: 680, y: -30 }}
            p1={{ x: 560, y: 150 }}
            p2={{ x: 480, y: 310 }}
            p3={{ x: 410, y: 470 }}
            leaves={SECONDARY_BRANCH_LEAVES}
            stemWidth={3}
          />
        </svg>
      </div>

      {/* Midground lush fern & sunlit foliage */}
      <div className="canopy-layer canopy-midground">
        <svg viewBox="0 0 800 760" className="canopy-svg" preserveAspectRatio="xMaxYMin slice">
          <FernFrond
            p0={{ x: 830, y: 110 }}
            p1={{ x: 660, y: 180 }}
            p2={{ x: 520, y: 310 }}
            p3={{ x: 370, y: 500 }}
            pairs={13}
            maxScale={0.94}
            fillId="leaf-fern"
          />
          <BotanicalBranch
            p0={{ x: 580, y: -25 }}
            p1={{ x: 520, y: 115 }}
            p2={{ x: 470, y: 255 }}
            p3={{ x: 435, y: 405 }}
            leaves={SECONDARY_BRANCH_LEAVES}
            stemWidth={2.8}
          />
        </svg>
      </div>

      {/* Foreground crisper botanical branches framing top-right */}
      <div className="canopy-layer canopy-foreground">
        <svg viewBox="0 0 800 760" className="canopy-svg" preserveAspectRatio="xMaxYMin slice">
          <BotanicalBranch
            p0={{ x: 740, y: -35 }}
            p1={{ x: 593, y: 112 }}
            p2={{ x: 584, y: 328 }}
            p3={{ x: 446, y: 485 }}
            leaves={MAIN_BRANCH_LEAVES}
            stemWidth={3.4}
          />
          <FernFrond
            p0={{ x: 815, y: 230 }}
            p1={{ x: 705, y: 320 }}
            p2={{ x: 625, y: 435 }}
            p3={{ x: 575, y: 600 }}
            pairs={15}
            maxScale={0.78}
            fillId="leaf-fern"
          />
        </svg>
      </div>

      {/* Subtle trailing vine framing top-left edge */}
      <div className="canopy-vine-left">
        <svg viewBox="0 0 240 320" className="canopy-svg">
          <BotanicalBranch
            p0={{ x: -12, y: 18 }}
            p1={{ x: 42, y: 94 }}
            p2={{ x: 130, y: 114 }}
            p3={{ x: 142, y: 240 }}
            leaves={VINE_LEAVES}
            stemWidth={3}
          />
        </svg>
      </div>

      {/* Subtle forest floor fern silhouettes framing bottom-left */}
      <div className="canopy-bottom-left">
        <svg viewBox="0 0 520 420" className="canopy-svg" preserveAspectRatio="xMinYMax slice">
          <FernFrond
            p0={{ x: -30, y: 440 }}
            p1={{ x: 65, y: 315 }}
            p2={{ x: 175, y: 230 }}
            p3={{ x: 315, y: 175 }}
            pairs={12}
            maxScale={0.86}
            fillId="leaf-deep"
          />
          <FernFrond
            p0={{ x: 60, y: 455 }}
            p1={{ x: 145, y: 365 }}
            p2={{ x: 245, y: 300 }}
            p3={{ x: 375, y: 270 }}
            pairs={10}
            maxScale={0.72}
            fillId="leaf-fern"
          />
        </svg>
      </div>

      {/* Drifting fireflies, sunlit pollen & floating leaves */}
      <NatureParticlesCanvas />

      {/* Center vignette keeps hero & terminal text high-contrast */}
      <div className="nature-vignette" />
    </div>
  )
}
