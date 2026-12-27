import { toSlug } from "./slug.js"
const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : [])
const webUrl = (value) => (/^https?:\/\//i.test(value?.trim()) ? value.trim() : "")

export function presentProject(row) {
  const link = webUrl(row.Link)
  const privateCode = row.privateCode === true || row.Github?.trim().toLowerCase() === "private"
  const repo = /^https?:\/\/github\.com\//i.test(link)
  return {
    ...row,
    slug: toSlug(row.Title),
    Title: row.Title,
    Description: row.Description || "",
    Features: list(row.Features),
    TechStack: list(row.TechStack),
    Link: repo ? "" : link,
    Github: privateCode ? "" : repo ? link : webUrl(row.Github),
    privateCode,
  }
}
