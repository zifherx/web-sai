export const formatSegment = (segment: string): string => {
  return segment
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export const buildPath = (segments: string[], index: number): string => {
  return "/" + segments.slice(0, index + 1).join("/")
}
