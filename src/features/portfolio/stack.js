import { useCollection } from "../../shared/useCollection"

export function useStack() {
  return useCollection("tech_stacks")
}

export function stackKey(name) {
  return name
    .toLowerCase()
    .replace(/\s+v?\d+(?:\.\d+)*$/, "")
    .replace(/[. -]/g, "")
    .replace(/^reactjs$/, "react")
}

export function stackIcons(rows) {
  const icons = new Map(rows?.map(({ language, icon }) => [stackKey(language), icon]))
  return (name) => icons.get(stackKey(name))
}
