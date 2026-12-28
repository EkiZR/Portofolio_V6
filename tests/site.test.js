import assert from "node:assert/strict"
import { test } from "node:test"
import { readFileSync } from "node:fs"
import { presentProject } from "../src/features/portfolio/projects.js"
import { jsonLd, metadata } from "../src/shared/seo/site.js"
import { readPublished } from "../src/shared/publicCatalog.js"
import { validateCv, formatSize } from "../src/features/cv/cv.js"
import { avatarExtension, publicAvatar } from "../src/shared/images.js"

test("Guestbook avatars use approved image types and the configured Storage bucket", () => {
  const base = "https://demo.supabase.co"
  const folder = base + "/storage/v1/object/public/profile-images/profile-images/"
  assert.equal(avatarExtension("image/jpeg"), "jpg")
  assert.equal(avatarExtension("image/svg+xml"), undefined)
  assert.equal(avatarExtension("text/html"), undefined)
  for (const file of ["1700000000_guest.JPEG", "00000000-0000-4000-8000-000000000001.webp"]) {
    assert.equal(publicAvatar(folder + file, base), folder + file)
  }
  for (const src of [
    folder + "note.svg",
    folder + "note.html?image=.jpg",
    folder + "note.jpg.svg",
    folder.replace("demo.", "other.") + "note.jpg",
    base + "/storage/v1/object/public/project-images/note.jpg",
    "data:image/png;base64,AA==",
    "invalid",
  ]) {
    assert.equal(publicAvatar(src, base), null)
  }
})

test("Public project copy preserves database text and project URLs", () => {
  const row = { Title: "Oprec 24", Description: "A digital archive.", Features: ["Photo gallery", "New feature"] }
  const project = presentProject(row)
  assert.equal(project.Description, row.Description)
  assert.deepEqual(project.Features, row.Features)
  assert.equal(project.slug, "oprec-24")
  assert.equal(metadata("project", project).lang, "en")
  assert.equal(metadata("home").lang, "en")
  assert.doesNotMatch(metadata("about").description, /Bekasi/i)
})

test("The shareable CV page stays independent of the storage path", () => {
  const cv = metadata("cv")
  assert.equal(cv.url, new URL("/cv", metadata("home").url).href)
  assert.equal(cv.entities[0].author.url, metadata("about").url)
  assert.equal(cv.entities[0]["@type"], "DigitalDocument")
})

test("CV validation checks the file name, type, size and PDF signature before preview", async () => {
  const file = (content, name = "cv.PDF", type = "application/pdf") => new File([content], name, { type })
  await validateCv(file("%PDF-1.7"))
  await validateCv(file("%PDF-1.4", "cv.pdf", ""))
  await assert.rejects(validateCv(file("%PDF-1.7", "cv.txt")), /Choose a PDF/)
  await assert.rejects(validateCv(file("%PDF-1.7", "cv.pdf", "text/html")), /Choose a PDF/)
  await assert.rejects(validateCv(file("not a PDF")), /valid PDF/)
  await assert.rejects(validateCv(file(new Uint8Array(5242881))), /5 MB/)
  assert.equal(formatSize(5242880), "5.0 MB")
})

test("The public site identifies Eki and links its publisher to the profile", () => {
  const home = metadata("home")
  const [site, person] = home.entities
  assert.equal(site.publisher["@id"], person["@id"])
  assert.equal(person.url, metadata("about").url)
  for (const name of ["Eki", "Eki Zulfar", "EkiZR"]) assert(person.alternateName.includes(name))
  assert.match(home.title, /Eki Zulfar Rachman/)
  for (const page of ["login", "dashboard", "missing"]) assert.equal(metadata(page).url, undefined)
})

test("Legacy links, private repositories and published text survive presentation", () => {
  const row = { Title: "A & B", Description: "Bahasa asli", Link: "https://github.com/owner/repo", Github: "Private" }
  const project = presentProject(row)
  assert.equal(project.privateCode, true)
  assert.equal(project.Github, "")
  assert.equal(project.Link, "")
  assert.equal(project.Description, row.Description)
  assert.equal(project.slug, "a--b")
  assert.equal(presentProject({ ...row, Github: "" }).Github, row.Link)
  assert.equal(presentProject({ ...row, Link: "javascript:void(0)" }).Link, "")
})

test("Project JSON-LD can safely contain arbitrary project text", () => {
  const title = "Demo </script><script>test</script>"
  const project = presentProject({ Title: title, Description: "Description" })
  const data = jsonLd(metadata("project", project).entities)
  assert(!data.includes("</script>"))
  assert.equal(JSON.parse(data)["@graph"][0].name, title)
})

test("Public reads only allow portfolio tables", async () => {
  await assert.rejects(
    readPublished("profiles", undefined, {
      VITE_SUPABASE_URL: "https://example.invalid",
      VITE_SUPABASE_ANON_KEY: "test",
    }),
    /Unknown public collection/,
  )
})

test("Every searchable icon points to an SVG in its sheet", () => {
  const files = new Map()
  const read = (path) => JSON.parse(readFileSync(new URL("../src/assets/" + path, import.meta.url), "utf8"))
  const icons = read("tech-icons.json")
  assert(icons.length > 0)
  for (const { id, batch } of icons) {
    if (!files.has(batch)) files.set(batch, read("icons/" + batch + ".json"))
    assert.match(files.get(batch)[id], /^<svg /)
  }
})

test("GitHub totals include every page, deduplicate repositories and reject partial results", async () => {
  const { readGitHubStats } = await import("../src/shared/githubStats.js")
  const rows = Array.from({ length: 100 }, (_, id) => ({ id, stargazers_count: 2 }))
  const request = async (url) => ({
    ok: true,
    json: async () => url.endsWith("page=1") ? rows : [rows[99], { id: 100, stargazers_count: 7 }],
  })
  const stats = await readGitHubStats(undefined, request)
  assert.equal(stats.stars, 207)
  assert.equal(stats.repos, 101)
  await assert.rejects(readGitHubStats(undefined, (url) =>
    url.endsWith("page=1") ? request(url) : { ok: false, status: 403 },
  ), /403/)
})

test("Home and About share the portrait while project pages keep their own covers", () => {
  const home = metadata("home")
  assert.equal(home.image, home.entities[1].image)
  assert.equal(metadata("about").image, home.image)
  const project = { Title: "Demo", Description: "", slug: "demo", Img: "https://example.com/demo.jpg" }
  assert.equal(metadata("project", project).image, project.Img)
})

test("A pre-rendered project retains its private source label on the client", () => {
  const entry = presentProject({ Title: "Demo", Github: "Private", Link: "https://example.com/" })
  assert.deepEqual(presentProject(entry), entry)
})

test("All identity pages share a public social card and distinct canonical URLs", () => {
  const pages = ["home", "about", "cv"].map(page => metadata(page))
  assert.equal(new Set(pages.map(page => page.url)).size, pages.length)
  for (const page of pages) {
    assert.equal(page.image, new URL("/eki-social.jpg", pages[0].url).href)
  }
  const [site, person, page] = pages[0].entities
  assert.equal(page.about["@id"], person["@id"])
  assert.equal(page.isPartOf["@id"], site["@id"])
})
