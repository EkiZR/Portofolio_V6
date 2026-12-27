import { outDir } from "./scripts/output.js"
import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  server: {
    fs: {
      deny: ["**/.env", "**/.env.*", "**/*.{crt,pem,key,p12,pfx,docx}", "**/.git/**", "**/.private.local/**", "**/.cache/**", "**/archive/**", "**/showcase/**", "**/supabase/.temp/**"],
    },
  },
  plugins: [
    react(),
    {
      name: "preview-public-routes",
      configurePreviewServer(server) {
        const dist = resolve(server.config.root, server.config.build.outDir)
        server.middlewares.use((req, _res, next) => {
          const path = req.url.split("?")[0]
          if (/^\/(about|cv|project\/[a-z0-9-]+)\/?$/.test(path)) {
            const file = path.replace(/\/$/, "") + ".html"
            req.url = existsSync(dist + file) ? file : "/app.html"
          } else if (path !== "/" && !path.includes(".") && req.headers.accept?.includes("text/html")) {
            req.url = /^\/(login|dashboard)(\/|$)/.test(path) ? "/app.html" : "/404.html"
          }
          next()
        })
      },
    },
  ],
  build: { outDir, manifest: true, rollupOptions: { output: { experimentalMinChunkSize: 8000 } } },
})
