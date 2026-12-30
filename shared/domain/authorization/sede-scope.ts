export interface SedeScope {
  sedeIds: readonly string[]
}

export function scopeAllows(
  scope: SedeScope | null | undefined,
  sedeId: string | null | undefined
): boolean {
  if (!scope) return true
  return !!sedeId && scope.sedeIds.includes(sedeId)
}

export function resolveSedeFilter(
  scope: SedeScope | null | undefined,
  requested: string | undefined
): string[] | undefined {
  if (!scope) return requested ? [requested] : undefined
  if (requested) return scope.sedeIds.includes(requested) ? [requested] : []
  return [...scope.sedeIds]
}
