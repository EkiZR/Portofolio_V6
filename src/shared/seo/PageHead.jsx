import PropTypes from "prop-types"
import { Helmet } from "react-helmet-async"
import { brand, metadata, jsonLd } from "./site"

export default function PageHead({ page, project }) {
  const { url, title, description, image, entities, type, lang } = metadata(page, project)
  if (!url)
    return (
      <Helmet htmlAttributes={{ lang: "en" }}>
        <title>{title}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
    )
  return (
    <Helmet htmlAttributes={{ lang }}>
      <title>{title}</title>
      <link rel="canonical" href={url} />
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <meta property="og:site_name" content={brand} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      {image.endsWith("/eki-social.jpg") && <meta property="og:image:width" content="1200" />}
      {image.endsWith("/eki-social.jpg") && <meta property="og:image:height" content="630" />}
      <meta property="og:image:alt" content={project?.Img ? project.Title : "Eki Zulfar Rachman at the beach"} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={project?.Img ? project.Title : "Eki Zulfar Rachman at the beach"} />
      <script type="application/ld+json">{jsonLd(entities)}</script>
    </Helmet>
  )
}
PageHead.propTypes = {
  page: PropTypes.oneOf(["home", "about", "cv", "project", "login", "dashboard", "missing"]).isRequired,
  project: PropTypes.object,
}
