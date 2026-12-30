import {
  fullPermissions,
  normalizePermissions,
  type PermissionSet,
} from "@/shared/domain/authorization/permission-statement"
import {
  ADMIN_ROL_KEY,
  findSystemRole,
} from "@/shared/domain/authorization/system-roles"
import { RolModel } from "@/shared/infrastructure/auth/rol.schema"
import { connectDB } from "@/shared/infrastructure/connection"

export interface RoleAccess {
  key: string
  name: string
  permissions: PermissionSet
  sedeScoped: boolean
}

const TTL_MS = 60_000

interface CacheEntry {
  value: RoleAccess | null
  expiresAt: number
}

const cache = new Map<string, CacheEntry>()

const ADMIN_ACCESS: RoleAccess = {
  key: ADMIN_ROL_KEY,
  name: "Administrador",
  permissions: fullPermissions(),
  sedeScoped: false,
}

export async function resolveRoleAccess(
  key: string | null | undefined
): Promise<RoleAccess | null> {
  if (!key) return null
  if (key === ADMIN_ROL_KEY) return ADMIN_ACCESS

  const hit = cache.get(key)
  if (hit && hit.expiresAt > Date.now()) return hit.value

  await connectDB()
  const doc = await RolModel.findOne({ key })
    .select({ key: 1, name: 1, permissions: 1, sedeScoped: 1 })
    .lean()

  const value: RoleAccess | null = doc
    ? {
        key: doc.key,
        name: doc.name,
        permissions: normalizePermissions(doc.permissions),
        sedeScoped: doc.sedeScoped,
      }
    : fromSystemDefinition(key)

  cache.set(key, { value, expiresAt: Date.now() + TTL_MS })
  return value
}

function fromSystemDefinition(key: string): RoleAccess | null {
  const def = findSystemRole(key)
  return def
    ? {
        key: def.key,
        name: def.name,
        permissions: def.permissions,
        sedeScoped: def.sedeScoped,
      }
    : null
}

export function invalidateRoleAccess(key?: string): void {
  if (key) cache.delete(key)
  else cache.clear()
}
