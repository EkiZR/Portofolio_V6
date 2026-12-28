import { useEffect, useRef } from "react"
// Pre-render soft radial glow sprite once to avoid per-frame createRadialGradient on mobile GPUs
function createGlowSprite(rgb, size = 48) {
  const off = document.createElement("canvas")
  off.width = size
  off.height = size
  const octx = off.getContext("2d")
  if (!octx) return off
  const half = size / 2
  const grad = octx.createRadialGradient(half, half, 0, half, half, half)
  grad.addColorStop(0, `rgba(${rgb}, 0.82)`)
  grad.addColorStop(0.12, `rgba(${rgb}, 0.58)`)
  grad.addColorStop(0.32, `rgba(${rgb}, 0.24)`)
  grad.addColorStop(0.65, `rgba(${rgb}, 0.045)`)
  grad.addColorStop(1, `rgba(${rgb}, 0)`)
  octx.fillStyle = grad
  octx.fillRect(0, 0, size, size)
  return off
}

export default function NatureParticlesCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let animationId = 0
    let width = 0
    let height = 0
    let isMobile = false
    let isPageVisible = !document.hidden

    const glowSprites = {
      lime: createGlowSprite("190, 242, 138"),
      emerald: createGlowSprite("110, 231, 183"),
      gold: createGlowSprite("242, 224, 154"),
    }

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      isMobile = width < 768
      // The soft glow sprites do not need a full resolution backing store.
      const dpr = isMobile ? Math.min(window.devicePixelRatio || 1, 1) : Math.min(window.devicePixelRatio || 1, 1.25)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()

    const particleCount = 32
    const fireflyCount = 8
    const leafCount = 6

    const particles = Array.from({ length: particleCount }, (_, idx) => {
      const isFirefly = idx < fireflyCount
      const spriteKey = idx % 3 === 0 ? "gold" : idx % 2 === 0 ? "lime" : "emerald"
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isFirefly ? 1.2 + Math.random() * 0.7 : 0.75 + Math.random() * 1.15,
        vx: (Math.random() - 0.6) * (isFirefly ? 0.16 : 0.1) - 0.04,
        vy: (Math.random() - 0.42) * 0.12 - 0.04,
        phase: Math.random() * Math.PI * 2,
        speed: isFirefly ? 0.01 + Math.random() * 0.008 : 0.008 + Math.random() * 0.01,
        baseAlpha: isFirefly ? 0.18 + Math.random() * 0.1 : 0.15 + Math.random() * 0.2,
        isFirefly,
        spriteKey,
      }
    })

    // Gentle drifting forest leaves rendered in canvas (0 extra DOM nodes)
    const driftingLeaves = Array.from({ length: leafCount }, () => ({
      x: width * (0.45 + Math.random() * 0.65),
      y: -30 - Math.random() * height * 0.7,
      vx: -0.22 - Math.random() * 0.22,
      vy: 0.28 + Math.random() * 0.26,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.009,
      swayPhase: Math.random() * Math.PI * 2,
      size: 6 + Math.random() * 5,
      alpha: 0.18 + Math.random() * 0.22,
      fill: Math.random() > 0.45 ? "rgba(86, 134, 82, 1)" : "rgba(52, 98, 66, 1)",
    }))

    const leafPath = new Path2D()
    leafPath.moveTo(0, 0)
    leafPath.quadraticCurveTo(.55, -.42, 1.35, 0)
    leafPath.quadraticCurveTo(.55, .38, 0, 0)

    let lastTime = 0
    const frameInterval = 1000 / 30

    const drawFrame = (time) => {
      if (!isPageVisible) return

      const reducedMotion = motion.matches
      if (!reducedMotion && time - lastTime < frameInterval) {
        animationId = requestAnimationFrame(drawFrame)
        return
      }
      lastTime = time - (time - lastTime) % frameInterval

      ctx.clearRect(0, 0, width, height)

      // 1. Fireflies & sunlit pollen motes
      for (let i = 0; i < particles.length; i += isMobile ? 2 : 1) {
        const p = particles[i]
        if (!reducedMotion) {
          p.phase += p.speed
          p.x += p.vx + Math.sin(time * 0.0004 + p.phase) * 0.11
          p.y += p.vy + Math.cos(time * 0.00035 + p.phase) * 0.08

          if (p.x < -20) p.x = width + 20
          if (p.x > width + 20) p.x = -20
          if (p.y < -20) p.y = height + 20
          if (p.y > height + 20) p.y = -20
        }

        const pulse = 0.5 + 0.5 * Math.sin(p.phase)
        const alpha = p.baseAlpha * pulse

        ctx.globalAlpha = alpha
        if (p.isFirefly) {
          const glowSize = p.r * 13
          ctx.drawImage(glowSprites[p.spriteKey], p.x - glowSize / 2, p.y - glowSize / 2, glowSize, glowSize)
          continue
        }

        ctx.fillStyle = "#d4e8b9"
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1

      // 2. Drifting breeze leaves
      for (let i = 0; i < driftingLeaves.length; i += isMobile ? 2 : 1) {
        const leaf = driftingLeaves[i]
        if (!reducedMotion) {
          leaf.swayPhase += 0.014
          leaf.x += leaf.vx + Math.sin(leaf.swayPhase) * 0.25
          leaf.y += leaf.vy
          leaf.rot += leaf.vRot + Math.cos(leaf.swayPhase) * 0.004

          if (leaf.y > height + 30 || leaf.x < -40) {
            leaf.x = width * (0.4 + Math.random() * 0.7)
            leaf.y = -25
          }
        }

        ctx.save()
        ctx.translate(leaf.x, leaf.y)
        ctx.rotate(leaf.rot)
        ctx.globalAlpha = leaf.alpha
        ctx.fillStyle = leaf.fill
        ctx.scale(leaf.size, leaf.size)
        ctx.fill(leafPath)
        ctx.restore()
      }

      if (!reducedMotion) {
        animationId = requestAnimationFrame(drawFrame)
      }
    }

    const restart = () => {
      cancelAnimationFrame(animationId)
      isPageVisible = !document.hidden
      if (isPageVisible) animationId = requestAnimationFrame(drawFrame)
    }
    // Keep the current canvas stretched while mobile browser chrome slides in/out.
    let resizeTimer
    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(applyResize, 120)
    }
    const applyResize = () => {
      if (!canvas.clientWidth || !canvas.clientHeight) return
      if (width === canvas.clientWidth && height === canvas.clientHeight) return
      const previousWidth = width
      const previousHeight = height
      resize()
      for (const item of [...particles, ...driftingLeaves]) {
        item.x *= width / previousWidth
        item.y *= height / previousHeight
      }
      lastTime = 0
      restart()
    }

    const observer = new ResizeObserver(handleResize)
    observer.observe(canvas)
    document.addEventListener("visibilitychange", restart)
    motion.addEventListener("change", restart)
    restart()

    return () => {
      clearTimeout(resizeTimer)
      cancelAnimationFrame(animationId)
      observer.disconnect()
      document.removeEventListener("visibilitychange", restart)
      motion.removeEventListener("change", restart)
    }
  }, [])

  return <canvas ref={canvasRef} className="nature-particles" aria-hidden="true" />
}
