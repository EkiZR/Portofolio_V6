import { outDir } from "./output.js"
import assert from "node:assert/strict"
import { readFileSync, existsSync, readdirSync } from "node:fs"
import { origin } from "../src/shared/seo/site.js"

const read = (file) => readFileSync(outDir + "/" + file, "utf8")
const files = readdirSync(outDir, { recursive: true })
for (const file of files) {
  assert(!/(?:^|[\\/])(?:\.env(?:\..*)?|.*\.(?:docx?|pdf|pem|key|sql|pfx))$/i.test(file), "Unexpected private file in output: " + file)
}
for (const file of ["eki-96.png", "eki-180.png", "eki-480.webp", "eki-800.webp", "eki-1280.webp", "eki-social.jpg"]) {
  assert(files.includes(file), "Missing portrait variant " + file)
}
const urls = Array.from(read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1])
assert(urls.includes(origin + "/") && urls.includes(origin + "/about") && urls.includes(origin + "/cv"))
assert.equal(new Set(urls).size, urls.length)
const titles = new Set()
for (const url of urls) {
  const { pathname } = new URL(url)
  assert.equal(url, origin + pathname)
  assert(/^\/(about|cv|project\/[a-z0-9-]+)?$/.test(pathname))
  const html = read(pathname === "/" ? "index.html" : pathname.slice(1) + ".html")
  const title = html.match(/<title[^>]*>(.*?)<\/title>/)?.[1]
  assert(title?.includes("EkiZR"), url)
  assert(!titles.has(title), title)
  titles.add(title)
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, url)
  assert(html.includes('rel="canonical" href="' + url + '"'))
  assert.equal((html.match(/name="description"/g) || []).length, 1, url)
  assert(html.includes('href="/eki-96.png"') && html.includes('href="/eki-180.png"'), url)
  assert(!html.includes("/eki-coast.jpeg") && !html.includes("/favicon.jpg"), url)
  assert(!html.includes("\uFFFD"), url)
  assert.equal((html.match(/<h1\b/g) || []).length, 1, url)
  assert(!html.includes('content="noindex'), url)
  const scripts = Array.from(html.matchAll(/<script [^>]*type="application\/ld\+json">([\s\S]*?)<\/script>/g))
  assert.equal(scripts.length, 1, url)
  const entities = JSON.parse(scripts[0][1])["@graph"]
  assert(entities.some((entity) => entity.url === url))
  for (const [, file] of html.matchAll(/(?:href|src)="\/(assets\/[^"]+)"/g)) {
    assert(existsSync(outDir + "/" + file), file)
  }
}
const home = read("index.html")
assert(home.includes('property="og:image" content="' + origin + '/eki-social.jpg"'))
assert(home.includes('href="/assets/Portfolio-'), "Missing gallery style or module")
for (const url of urls.filter(url => url.includes("/project/"))) {
  assert(home.includes('href="' + new URL(url).pathname + '"'), "Unlinked project " + url)
}
assert(read("app.html").includes("noindex"))
const snapshot = JSON.parse(home.match(/id="published-projects">([^<]*)<\/script>/)[1])
assert.deepEqual(snapshot.map(p => origin + "/project/" + p.slug), urls.filter(url => url.includes("/project/")))
assert(!read("app.html").includes('rel="canonical"'))
for (const file of ["index.html", "about.html"]) {
  assert(read(file).includes('href="/cv"'), file)
  assert(!read(file).includes("drive.google.com/drive/folders/"), file)
}
const profile = read("about.html").match(/<main\b[\s\S]*?<\/main>/)?.[0]
for (const file of ["index.html", "about.html", "cv.html"]) {
  assert(!/front[ -]?end (web )?developer/i.test(read(file)), file)
}
assert(profile?.includes('id="journey"') && profile.includes('id="education"'))
assert(!/\b(GPA|IPK|Dicoding|certificates|skills|tools)\b/i.test(profile))
assert(read("404.html").includes("noindex"))
assert(read("robots.txt").includes(origin + "/sitemap.xml"))
console.log("Verified metadata, content and assets for " + urls.length + " public URLs.")
