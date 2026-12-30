export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

export function containsInsensitive(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), "i")
}
