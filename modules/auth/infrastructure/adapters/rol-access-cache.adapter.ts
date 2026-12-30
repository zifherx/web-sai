import { type IRolAccessCache } from "@/modules/auth/domain/rol.repository"
import { invalidateRoleAccess } from "@/shared/infrastructure/auth/role-access"

export class RolAccessCacheAdapter implements IRolAccessCache {
  invalidate(key: string): void {
    invalidateRoleAccess(key)
  }
}
