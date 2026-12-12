import { IS_PRODUCTION, SITE_URL } from "@/lib/seo/site"
import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  if (!IS_PRODUCTION) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    }
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/cms/", "/login"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
