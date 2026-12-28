export const origin = "https://ekizr.com"
// Match the origins in supabase/setup.sql. Use [origin] for a single domain.
export const analyticsOrigins = [origin, "https://www.ekizr.com"]
export const name = "Eki Zulfar Rachman"
export const brand = "EkiZR"

const author = {
  "@type": "Person",
  "@id": origin + "/#eki",
  name,
  alternateName: [brand, "Eki Zulfar", "Eki"],
  url: origin + "/about",
  image: origin + "/eki-social.jpg",
  jobTitle: "Web Developer",
  knowsAbout: ["React", "JavaScript", "Node.js", "Tailwind CSS", "Web development", "Roblox development"],
  sameAs: [
    "https://github.com/EkiZR",
    "https://www.linkedin.com/in/ekizr/",
    "https://www.instagram.com/ekizr_/",
    "https://www.youtube.com/@eki_zulfar",
    "https://www.tiktok.com/@eki_zulfar",
  ],
}

const site = {
  "@type": "WebSite",
  "@id": origin + "/#website",
  name: brand,
  alternateName: [name, "Eki", "Eki Zulfar", "ekizr.com"],
  url: origin + "/",
  publisher: { "@id": author["@id"] },
}

export function metadata(page, project) {
  const common = { image: author.image, lang: "en", type: "website" }
  switch (page) {
    case "home":
      return {
        ...common,
        url: site.url,
        title: name + " (" + brand + ") | Web Developer Portfolio",
        description:
          "Meet Eki Zulfar Rachman (EkiZR), a web developer in Indonesia. Explore React projects, dashboards and student apps, or view Eki’s experience and CV.",
        entities: [site, author, {
          "@type": "WebPage",
          "@id": origin + "/#home",
          url: site.url,
          name: name + " | Developer Portfolio",
          about: { "@id": author["@id"] },
          isPartOf: { "@id": site["@id"] },
        }],
      }
    case "about": {
      const url = origin + "/about"
      return {
        ...common,
        url,
        type: "profile",
        title: "About " + name + " (EkiZR) | Web Developer",
        description:
          "Meet Eki Zulfar Rachman, a freelance web developer and Informatics student. Explore his client work, technical experience, and campus projects.",
        entities: [{ "@type": "ProfilePage", url, mainEntity: author }],
      }
    }
    case "cv": {
      const url = origin + "/cv"
      return {
        ...common,
        url,
        title: name + " (EkiZR) | Web Developer CV",
        description: "Read, download or share Eki Zulfar Rachman’s CV, including freelance development, networking experience and Informatics studies.",
        entities: [{ "@type": "DigitalDocument", name: name + " CV", url, author }],
      }
    }
    case "project": {
      const url = origin + "/project/" + project.slug
      const image = /^https?:\/\//i.test(project.Img) ? project.Img : common.image
      const description = project.Description.trim().slice(0, 155) || project.Title + ", a project by " + name + " (EkiZR)."
      return {
        ...common,
        url,
        image,
        title: project.Title + " | " + name + " (EkiZR)",
        description,
        entities: [{ "@type": "CreativeWork", url, image, name: project.Title, description, author }],
      }
    }
    default:
      return { title: { login: "Sign in", dashboard: "Dashboard", missing: "Page not found" }[page] + " | " + brand }
  }
}

export function jsonLd(entities) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": entities }).replaceAll("<", "\\u003c")
}
