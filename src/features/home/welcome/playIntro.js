import { gsap } from "gsap"

const centerX = rect => rect.left + rect.width / 2
const centerY = rect => rect.top + rect.height / 2

function sequence(finish) {
  const home = document.getElementById("Home")
  const panel = home.querySelector(".ide-panel")
  const copy = home.querySelector(".hero-content")
  const title = document.querySelector(".welcome-name")
  const viewport = document.querySelector(".welcome").getBoundingClientRect()
  const box = panel.getBoundingClientRect()
  const source = title.getBoundingClientRect()
  const words = [...title.children]
  const bounds = words.map(word => word.getBoundingClientRect())
  const wordWidth = bounds.reduce((sum, rect) => sum + rect.width, 0)
  const textWidth = wordWidth * 1.06

  // Move the actual editor first, then measure the line the name will land on.
  gsap.set(panel, {
    x: centerX(viewport) - centerX(box),
    y: centerY(viewport) - centerY(box),
    scale: Math.min(1.36, viewport.width * .9 / box.width, viewport.height * .81 / box.height),
  })
  const target = panel.querySelector(".ide-name").getBoundingClientRect()
  const frame = panel.getBoundingClientRect()
  const stacked = window.matchMedia("(max-width: 1023px)").matches
  const inset = [target.top - frame.top, frame.right - target.right, frame.bottom - target.bottom, target.left - frame.left]
    .map((distance, i) => Math.max(0, distance * 100 / (i % 2 ? frame.width : frame.height) - 3) + "%")
    .join(" ")
  const lines = [...panel.querySelectorAll(".ide-line")]
  const tl = gsap.timeline({ onComplete: finish, defaults: { ease: "power3.out" } })

  tl.to(".welcome-byline", { opacity: 0, y: -10, duration: .3 }, .15)
    .to(".welcome-contours", { opacity: 0, duration: .6 }, .23)
    .to(".name-stroke", { opacity: 0, scaleX: 0, transformOrigin: "right", duration: .32 }, .22)
    .to(title, {
      x: centerX(target) - centerX(source),
      y: centerY(target) - centerY(source),
      scale: target.width / textWidth,
      duration: .84, ease: "power2.inOut",
    }, .18)

  // Fold the two-line mobile signature into one string while it shrinks.
  let left = centerX(source) - textWidth / 2
  words.forEach((word, i) => {
    tl.to(word, {
      x: left - bounds[i].left,
      y: centerY(source) - centerY(bounds[i]),
      duration: .5, ease: "power2.inOut",
    }, .38)
    left += bounds[i].width + (textWidth - wordWidth) / (words.length - 1)
  })

  // Unfold the frame from the name, with the rest of the code following it.
  tl.fromTo(panel, { opacity: 0, clipPath: `inset(${inset} round 12px)` },
      { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 16px)", duration: .56 }, .75)
    .set(panel, { clipPath: "none" }, 1.31)
    .from([".ide-header", ".showcase-nav", ".ide-footer"], { opacity: 0, duration: .24 }, .98)
    .from(lines[1], { opacity: 0, duration: .15 }, .9)
    .from(".ide-name", { opacity: 0, duration: .14 }, .9)
    .to(title, { opacity: 0, duration: .14 }, .9)
    .from([lines[0], ...lines.slice(2)], { opacity: 0, y: 7, duration: .27, stagger: .052 }, .94)

    // Approach Run on a curve, then let the click ripple lead into the landing.
    .from(".intro-pointer", { x: -106, rotation: -14, opacity: 0, duration: .56, ease: "power2.inOut" }, 1.12)
    .from(".intro-pointer", { y: 85, duration: .56, ease: "power2.out" }, 1.12)
    .to(".intro-run", { scale: .91, duration: .1, repeat: 1, yoyo: true }, 1.68)
    .fromTo(".intro-ripple", { opacity: 1, scale: .45 },
      { opacity: 0, scale: 2.1, duration: .32, immediateRender: false }, 1.78)
    .to(".intro-pointer", { x: 12, y: 8, opacity: 0, duration: .24 }, 1.86)
    .addLabel("run", 1.78)
    .to(".intro-run", { opacity: 0, scale: .75, duration: .24 }, "run+=.22")
    .from(".ide-copy", { opacity: 0, duration: .3 }, "run+=.46")
    .call(() => document.documentElement.classList.add("intro-landing"), [], "run")
    // Let the editor turn slightly in transit and settle flat above its base.
    .to(panel, {
      x: 0, y: 0, scale: 1, duration: stacked ? 1.05 : 1.2, ease: "power1.inOut",
    }, "run+=.05")
    .from(["nav:has([data-brand])", ".hero-copy > [aria-hidden]"], { opacity: 0, duration: .78 }, "run+=.24")
    .addLabel("home", stacked ? "run+=.29" : "run+=.41")
    .from(copy.children, {
      opacity: 0, y: stacked ? 24 : 32, duration: .64, stagger: .092, ease: "power3.out",
    }, "home")
    .fromTo(copy.querySelectorAll(".hero-word"),
      { yPercent: 48, rotation: 3, transformOrigin: "0% 100%", clipPath: "inset(-20% -12% 120% -12%)" },
      { yPercent: 0, rotation: 0, clipPath: "inset(-20% -12% -30% -12%)",
        duration: .76, stagger: .075, ease: "power3.out" }, "home+=.06")
    .from(copy.querySelector(".divider-line"), {
      scaleX: 0, transformOrigin: "left", duration: .55,
    }, "home+=.59")
  if (!stacked) {
    tl.set(panel, { transformPerspective: 1400 }, "run")
      .to(panel, { rotationY: -4, rotationZ: .55, duration: .5, ease: "sine.inOut" }, "run+=.05")
      .to(panel, { rotationY: 0, rotationZ: 0, duration: .7, ease: "sine.inOut" }, "run+=.55")
  }
  return tl.timeScale(1.32)
}

export function playIntro(finish) {
  let context, timeline
  function layout() {
    const time = timeline?.time() ?? 0
    context?.revert()
    context = gsap.context(() => {
      timeline = sequence(finish)
      timeline.seek(time)
    })
  }
  layout()
  document.documentElement.classList.add("intro-playing")
  let frame
  function resize() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(layout)
  }
  window.addEventListener("resize", resize)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener("resize", resize)
    document.documentElement.classList.remove("intro-landing")
    context.revert()
  }
}
