import { loadEnv } from "vite"

// Allow a separate local preview when another process locks the normal output directory.
const local = loadEnv("production", process.cwd(), "PORTFOLIO_")
export const outDir = local.PORTFOLIO_LOCAL_BUILD === "1" && !process.env.VERCEL ? "dist.local" : "dist"
