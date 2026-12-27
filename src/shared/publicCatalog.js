// Only public fields, shared by the static build and the visitor-facing pages.
const columns = {
  projects: "id,Title,Description,Img,TechStack,Features,Link,Github",
  certificates: "id,Img",
  tech_stacks: "id,language,icon",
}

export async function readPublished(table, signal, env = import.meta.env) {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = env
  if (!url || !key) throw new Error("Missing public Supabase configuration")
  if (!Object.hasOwn(columns, table)) throw new Error("Unknown public collection")
  const endpoint = new URL("/rest/v1/" + table, url)
  endpoint.searchParams.set("select", columns[table])
  endpoint.searchParams.set("order", "id.desc")
  const response = await fetch(endpoint, { headers: { apikey: key }, signal })
  if (!response.ok) throw new Error("Public " + table + " returned HTTP " + response.status)
  return response.json()
}
