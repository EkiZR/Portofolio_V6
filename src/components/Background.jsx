import React, { useEffect, useRef } from "react"

const AnimatedBackground = () => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    let raf
    
    // Gunakan window.innerWidth/innerHeight agar canvasnya 1 layar penuh
    const setSize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    setSize()

    let particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.4 + 0.3,
      dx: (Math.random() - 0.5) * 0.22,
      dy: (Math.random() - 0.5) * 0.22,
      o: Math.random() * 0.35 + 0.08,
      cyan: Math.random() > 0.65,
    }))

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.dx; p.y += p.dy
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.cyan
          ? `rgba(6,182,212,${p.o})`
          : `rgba(16,185,129,${p.o})`
        ctx.fill()
      })
      raf = requestAnimationFrame(draw)
    }
    draw()

    const onResize = () => {
      setSize()
    }
    window.addEventListener("resize", onResize)
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize) }
  }, [])

  return (
    <div className="absolute inset-0" style={{ background: "#020c09" }}>
      <style>{`
        @keyframes auroraShift {
          0%   { transform: translate(0, 0) scale(1); }
          33%  { transform: translate(30px, -20px) scale(1.05); }
          66%  { transform: translate(-20px, 15px) scale(0.97); }
          100% { transform: translate(0, 0) scale(1); }
        }
        .aurora {
          animation: auroraShift 12s ease-in-out infinite;
        }
      `}</style>
      
      {/* Ambient Backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_22%,rgba(16,185,129,0.14),transparent_30%),radial-gradient(circle_at_78%_36%,rgba(6,182,212,0.12),transparent_34%)]" />

      {/* Aurora Glows */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="aurora absolute -top-40 -left-40 w-[660px] h-[660px] rounded-full bg-[#10b981]/15 blur-[120px]" />
        <div className="aurora absolute top-1/3 -right-56 w-[560px] h-[560px] rounded-full bg-[#06b6d4]/10 blur-[130px]" style={{ animationDelay: "4s" }} />
        <div className="aurora absolute -bottom-24 left-1/3 w-[500px] h-[500px] rounded-full bg-[#10b981]/10 blur-[100px]" style={{ animationDelay: "8s" }} />
        <div className="aurora absolute top-[20%] left-[30%] w-[300px] h-[300px] rounded-full bg-[#c084fc]/4 blur-[90px]" style={{ animationDelay: "2s" }} />
      </div>

      {/* Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />
    </div>
  )
}

export default AnimatedBackground
