export const statement = {
  // ── Sistema ─────────────────────────────────────────────────────────────
  usuario: ["read", "create", "update"],
  rol: ["read", "create", "update", "delete"],
  siteSettings: ["read", "update"],
  systemEmail: ["read", "create"],
  bitacora: ["read"],

  // ── Catálogo (contenido público) ────────────────────────────────────────
  portada: ["read", "create", "update", "delete"],
  marca: ["read", "create", "update", "delete"],
  carroceria: ["read", "create", "update", "delete"],
  vehiculo: ["read", "create", "update", "delete"],
  sede: ["read", "create", "update", "delete"],
  media: ["read", "create", "update", "delete"],

  // ── Leads (datos personales — Ley 29733) ────────────────────────────────
  cita: ["read"],
  cotizacion: ["read"],
  reclamo: ["read"],
  leadCorporativo: ["read"],

  // ── Legal (contenido versionado) ────────────────────────────────────────
  legalPage: ["read", "update", "publish", "restore"],
  legalPromotion: ["read", "create", "update", "publish", "restore", "delete"],
  vehicleLegalNote: ["read", "update", "publish", "restore"],
} as const

export type Statement = typeof statement
export type Recurso = keyof Statement
export type AccionDe<R extends Recurso> = Statement[R][number]
export type Accion = AccionDe<Recurso>

export type PermissionSet = { [R in Recurso]?: readonly AccionDe<R>[] }

export type PermissionRequest = { [R in Recurso]?: readonly AccionDe<R>[] }

export const RECURSOS = Object.keys(statement) as Recurso[]

export function isRecurso(value: string): value is Recurso {
  return Object.hasOwn(statement, value)
}

export function isAccionDe<R extends Recurso>(
  recurso: R,
  accion: string
): accion is AccionDe<R> {
  return (statement[recurso] as readonly string[]).includes(accion)
}

export function fullPermissions(): PermissionSet {
  const set: Record<string, readonly string[]> = {}
  for (const recurso of RECURSOS) set[recurso] = [...statement[recurso]]
  return set as PermissionSet
}

export function normalizePermissions(raw: unknown): PermissionSet {
  if (!raw || typeof raw !== "object") return {}
  const source = raw as Record<string, unknown>
  const set: Record<string, string[]> = {}
  for (const recurso of RECURSOS) {
    const value = source[recurso]
    if (!Array.isArray(value)) continue
    const pedidas = new Set(value.filter((v) => typeof v === "string"))
    const acciones = statement[recurso].filter((a) => pedidas.has(a))
    if (acciones.length > 0) set[recurso] = acciones
  }
  return set as PermissionSet
}

export function can(
  permissions: PermissionSet | null | undefined,
  request: PermissionRequest
): boolean {
  if (!permissions) return false
  const entries = Object.entries(request) as [Recurso, readonly string[]][]
  if (entries.length === 0) return false
  return entries.every(([recurso, acciones]) => {
    const concedidas = (permissions[recurso] ?? []) as readonly string[]
    return acciones.every((accion) => concedidas.includes(accion))
  })
}
