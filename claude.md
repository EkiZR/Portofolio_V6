# Task: Redesign About.jsx to match Home.jsx Theme

Please redesign the `About.jsx` component to match the visual language, color palette, and cyberpunk/holographic aesthetics of `Home.jsx`.

## 1. Design Guidelines (from Home.jsx)
- **Primary Colors**: Emerald (`#10b981`), Cyan (`#06b6d4`), and Dark Green/Black (`#020c09`). 
- **Current Issue**: The current `About.jsx` uses Purple/Indigo gradients (`#6366f1` and `#a855f7`) which clash completely with the new V6 theme.
- **Aesthetics**: Glassmorphism (`backdrop-blur-md`), thin glowing borders (`border-[rgba(16,185,129,0.22)]`), dark translucent backgrounds (`bg-[rgba(3,22,16,0.42)]`), and holographic glows.
- **Typography**: `font-syne` for main headings, `font-mono-jb` for small tech details/badges.
- **Components to replicate**:
  - Use "Tech Pill" style buttons or badges.
  - Apply similar "hero-fade" or `AOS` animations but keep it highly performant.
  - The background is now globally handled by `<AnimatedBackground />` (canvas particles + aurora), so `About.jsx` must remain `bg-transparent`.

---

## 2. The Target Component (`About.jsx` to be rewritten)

```jsx
import React, { useEffect, memo, useMemo } from "react"
import { FileText, Code, Award, Globe, ArrowUpRight, Sparkles, UserCheck } from "lucide-react"
import AOS from 'aos'
import 'aos/dist/aos.css'

// [Insert the current About.jsx code here, which you will completely revamp]
// Make sure to:
// 1. Change the purple/indigo gradients to emerald/cyan.
// 2. Wrap cards in glassmorphic styles similar to the Terminal panel in Home.jsx.
// 3. Make the image frame look more "cyberpunk" or "tech" (e.g. glowing borders, scanlines).
// 4. Use JetBrains Mono for the stats and labels.
```

## 3. Reference Component (`Home.jsx` Snippets for Style Matching)

### Badge Style
```jsx
<div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border border-[#10b981]/30 bg-[#10b981]/5 backdrop-blur-sm">
  <span className="text-[#10b981] text-xs font-mono tracking-widest uppercase">{"{ }"}</span>
</div>
```

### Text / Headline Style
```jsx
<h1 className="font-syne text-4xl font-extrabold tracking-tight">
  <span className="text-white">Building</span>
  <span style={{
    background: "linear-gradient(135deg, #10b981 0%, #06d6a0 40%, #06b6d4 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent"
  }}> Modern</span>
</h1>
```

### Button Style
```jsx
<button className="group relative flex items-center gap-2 overflow-hidden rounded-md bg-[#10b981] px-6 py-3 text-[#020c09] text-sm font-bold font-mono tracking-wider shadow-[0_18px_45px_rgba(16,185,129,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:gap-3 hover:bg-[#0d9e72]">
  {/* Hover effects */}
</button>

<button className="group flex items-center gap-2 rounded-md border border-[#10b981]/18 bg-[#031610]/35 px-6 py-3 text-[#d1d5db] text-sm font-mono tracking-wider backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:gap-3 hover:border-[#06b6d4]/45 hover:bg-[#06b6d4]/5 hover:text-white">
</button>
```

### Card/Panel Style
```jsx
<div className="relative rounded-2xl overflow-hidden" style={{
  background: "linear-gradient(135deg, rgba(7,27,20,0.78) 0%, rgba(3,15,12,0.9) 58%, rgba(4,26,30,0.72) 100%)",
  border: "1px solid rgba(16,185,129,0.24)",
  boxShadow: "0 34px 90px rgba(0,0,0,0.58), inset 0 1px 0 rgba(163,230,211,0.08)",
}}>
  {/* Card Content */}
</div>
```

## Objective
Provide the complete, updated code for `About.jsx` that replaces the purple elements with this new Tech/Emerald/Cyan identity, ensuring layout responsiveness is preserved.
