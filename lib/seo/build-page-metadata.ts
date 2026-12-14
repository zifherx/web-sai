import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/seo/site"
import type { Metadata } from "next"

interface OgImage {
  url: string
  alt: string
  width?: number
  height?: number
}

interface PageMetadataInput {
  title: string
  description: string
  path: `/${string}`
  image?: OgImage
  noindex?: boolean
  absoluteTitle?: boolean
}

export function buildPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  noindex = false,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} - ${SITE_NAME}`

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "es_PE",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: path,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image.url],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
