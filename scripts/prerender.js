import { outDir } from "./output.js"
import { readGitHubStats } from "../src/shared/githubStats.js"
import { copyFile, readFile, writeFile, mkdir, rm } from "node:fs/promises"
import { createRequire } from "node:module"
import { resolve } from "node:path"
import { build } from "esbuild"
import { generateCovers } from "./covers.js"
import { loadEnv } from "vite"
import { readPublished } from "../src/shared/publicCatalog.js"
import { origin } from "../src/shared/seo/site.js"
import { presentProject } from "../src/features/portfolio/projects.js"

async function getRenderer() {
  const outfile = resolve("node_modules/.cache/portfolio/render.cjs")
  await build({
    entryPoints: ["scripts/render.jsx"],
    bundle: true,
    jsx: "automatic",
    platform: "node",
    packages: "external",
    format: "cjs",
    loader: { ".css": "empty", ".webp": "dataurl" },
    outfile,
  })
  try {
    return createRequire(import.meta.url)(outfile).renderPage
  } finally {
    await rm(outfile, { force: true })
  }
}

const env = loadEnv("production", process.cwd())
const cache = ".cache/portfolio"
let offline = false
async function publicRows() {
  if (!env.VITE_SUPABASE_URL && !env.VITE_SUPABASE_ANON_KEY) {
    console.warn("No Supabase configured. Building a static preview without projects.")
    return []
  }
  try {
    const rows = await readPublished("projects", AbortSignal.timeout(10000), env)
    await mkdir(cache, { recursive: true })
    await writeFile(cache + "/projects.json", JSON.stringify({ source: env.VITE_SUPABASE_URL, rows }))
    return rows
  } catch (error) {
    // Never overwrite the production sitemap with an incomplete or stale catalog.
    if (process.env.VERCEL || process.env.CI) throw error
    const cached = JSON.parse(await readFile(cache + "/projects.json", "utf8").catch(() => "null"))
    if (cached?.source !== env.VITE_SUPABASE_URL || !Array.isArray(cached.rows) || !cached.rows.length) throw error
    console.warn("Offline preview using the last public catalog. Rebuild online before publishing.")
    offline = true
    return cached.rows
  }
}

async function publishedProjects() {
  const rows = await publicRows()
  const slugs = new Set()
  return rows.map(presentProject).filter((project) => {
    const slug = project.slug
    // Keep existing URL spelling and the same first-match behavior as the router.
    if (!slug || slugs.has(slug) || /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(slug) || slug.length > 200) return false
    slugs.add(slug)
    return true
  })
}

const [renderPage, template, manifest, projects, github] = await Promise.all([
  getRenderer(),
  readFile(outDir + "/index.html", "utf8"),
  readFile(outDir + "/.vite/manifest.json", "utf8").then(JSON.parse),
  publishedProjects(),
  readGitHubStats(AbortSignal.timeout(6000)).catch(() => null),
])
const covers = offline
  ? JSON.parse(await readFile(cache + "/covers.json", "utf8").catch(() => "{}"))
  : await generateCovers(projects, env.VITE_SUPABASE_URL)
for (const [src, sizes] of Object.entries(covers)) {
  for (const [, file] of sizes.matchAll(/\/assets\/(cover-[a-f0-9]+\.webp)/g)) {
    const from = offline ? cache : outDir + "/assets"
    const to = offline ? outDir + "/assets" : cache
    await copyFile(from + "/" + file, to + "/" + file).catch(() => delete covers[src])
  }
}
if (!offline && projects.length) await writeFile(cache + "/covers.json", JSON.stringify(covers))
const catalog = '<script type="application/json" id="published-projects">' + JSON.stringify(projects).replaceAll("<", "\\u003c") + "</script>"
const githubData = '<script type="application/json" id="github-stats">' + JSON.stringify(github) + "</script>"
const gallery =
  '<script type="application/json" id="cover-sizes">' + JSON.stringify(covers).replaceAll("<", "\\u003c") + "</script>"
// Don't return the home canonical or its HTML for an unlisted project or private route.
await writeFile(outDir + "/app.html", template.replace("</head>", '<meta data-rh="true" name="robots" content="noindex, nofollow"></head>'))
await writeFile(
  outDir + "/404.html",
  template.replace("</head>", '<meta data-rh="true" name="robots" content="noindex, nofollow"></head>'),
)
await mkdir(outDir + "/project", { recursive: true })
const pages = [
  { path: "/", page: "home", chunks: ["portfolio/Portfolio", "contact/Contact"] },
  { path: "/about", page: "about", chunks: ["about/AboutDetail"] },
  { path: "/cv", page: "cv", chunks: ["cv/CvPage"] },
  ...projects.map(({ slug }, index) => ({
    path: "/project/" + slug,
    page: "project",
    index,
    chunks: ["portfolio/ProjectDetail"],
  })),
]

function routeAssets(chunks) {
  const files = new Set()
  const modules = new Set()
  const visited = new Set()
  function collect(key) {
    if (visited.has(key)) return
    visited.add(key)
    const asset = manifest[key]
    if (asset && !template.includes(asset.file)) modules.add(asset.file)
    for (const file of asset?.css || []) if (!template.includes(file)) files.add(file)
    for (const dependency of asset?.imports || []) collect(dependency)
  }
  for (const chunk of chunks) {
    // Rollup can merge small entry chunks under a generated manifest key.
    const source = "src/features/" + chunk + ".jsx"
    const key = manifest[source] ? source : Object.keys(manifest).find(k => manifest[k].name === chunk.split("/").pop())
    if (!key) throw new Error("Missing entry for " + source)
    collect(key)
  }
  return [
    ...Array.from(modules, (file) => '<link rel="modulepreload" href="/' + file + '">'),
    ...Array.from(files, (file) => '<link rel="stylesheet" href="/' + file + '">'),
  ].join("\n")
}

for (const { path, page, index, chunks } of pages) {
  const { head, body, welcome } = renderPage(path, page, projects, index, covers)
  const home = page === "home"
  const project = page === "project"
  const intro = manifest["src/features/home/welcome/playIntro.js"]?.file
  const primaryFont = manifest["index.html"].assets.find(file => file.includes("poppins-latin-500") && file.endsWith(".woff2"))
  const preload = home ? [
    '<link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/intro/instrument-serif-latin-400-italic.woff2">',
    primaryFont && '<link rel="preload" as="font" type="font/woff2" crossorigin href="/' + primaryFont + '">',
    intro && '<link rel="modulepreload" media="(prefers-reduced-motion: no-preference)" href="/' + intro + '">',
  ].filter(Boolean).join("\n") : ""
  const html = template
    .replace(/<title>.*?<\/title>/, () => head)
    .replace("</head>", () => preload + routeAssets(chunks) + "\n</head>")
    .replace("</body>", () => (home || project ? gallery + catalog : "") + (home ? githubData : "") + "\n</body>")
    .replace("<body>", () => welcome ? '<body><div id="welcome-first">' + welcome + '</div>' : "<body>")
    .replace('<div id="root"></div>', () => '<div id="root"><div data-static="' + page + '">' + body + "</div></div>")
  await writeFile(outDir + (path === "/" ? "/index" : path) + ".html", html)
}

const urls = pages.map(({ path }) => "  <url><loc>" + origin + path + "</loc></url>")
await writeFile(
  outDir + "/sitemap.xml",
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n"),
)
console.log("Generated " + pages.length + " public pages and sitemap.xml")
