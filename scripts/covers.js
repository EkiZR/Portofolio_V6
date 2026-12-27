import { outDir } from "./output.js"
import { createHash } from "node:crypto"
import { writeFile } from "node:fs/promises"
import sharp from "sharp"
import { MAX_IMAGE_BYTES } from "../src/shared/images.js"

// Only fetch a cover from this site's own public storage bucket.
// Older external images and newly uploaded covers continue to use their original URL.
async function variants(src, storage) {
  const url = new URL(src, storage)
  if (url.origin !== storage.origin || !url.pathname.startsWith(storage.pathname)) return
  const response = await fetch(url, { signal: AbortSignal.timeout(7500), redirect: "error" })
  const type = response.headers.get("content-type")
  if (!response.ok || !/^image\/(png|jpeg|webp)$/i.test(type)) return
  const size = Number(response.headers.get("content-length"))
  if (!size || size > MAX_IMAGE_BYTES) {
    await response.body.cancel()
    return
  }
  const source = Buffer.from(await response.arrayBuffer())
  const image = sharp(source, { limitInputPixels: 32000000 })
  const { width } = await image.metadata()
  const sizes = []
  for (const target of [640, 1280]) {
    if (width < target) break
    const out = await image.clone().rotate().resize({ width: target }).webp({ quality: 90 }).toBuffer()
    if (out.length >= source.length) continue
    const digest = createHash("sha256").update(out).digest("hex").slice(0, 16)
    const file = "/assets/cover-" + digest + ".webp"
    await writeFile(outDir + file, out)
    sizes.push(file + " " + target + "w")
  }
  if (sizes.length) return sizes.join(", ")
}

export async function generateCovers(projects, baseUrl) {
  const covers = {}
  if (!baseUrl) return covers
  const storage = new URL("/storage/v1/object/public/project-images/", baseUrl)
  // Bound concurrent image decodes on small build runners.
  for (let start = 0; start < projects.length; start += 4) {
    await Promise.all(projects.slice(start, start + 4).map(async ({ Img, slug }) => {
      if (!Img) return
      try {
        const srcset = await variants(Img, storage)
        if (srcset) covers[Img] = srcset
      } catch {
        console.warn("Using original image for " + slug)
      }
    }))
  }
  return covers
}
