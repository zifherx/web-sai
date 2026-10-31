const PUBLIC_CACHE_CONTROL =
  "public, max-age=0, s-maxage=60, stale-while-revalidate=600"

export function withPublicCache(response: Response): Response {
  if (response.ok) {
    response.headers.set("Cache-Control", PUBLIC_CACHE_CONTROL)
  }
  return response
}
