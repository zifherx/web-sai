import {
  can,
  type PermissionRequest,
} from "@/shared/domain/authorization/permission-statement"
import { resolveRoleAccess } from "@/shared/infrastructure/auth/role-access"

export {
  can,
  statement,
  type PermissionRequest,
  type PermissionSet,
} from "@/shared/domain/authorization/permission-statement"

export async function rolePermits(
  rol: string | null | undefined,
  request: PermissionRequest
): Promise<boolean> {
  const access = await resolveRoleAccess(rol)
  return can(access?.permissions, request)
}
