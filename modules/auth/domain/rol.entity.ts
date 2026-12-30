import { type PermissionSet } from "@/shared/domain/authorization/permission-statement"
import { ADMIN_ROL_KEY } from "@/shared/domain/authorization/system-roles"

export class RolEntity {
  constructor(
    public readonly key: string,
    public readonly name: string,
    public readonly description: string,
    public readonly permissions: PermissionSet,
    public readonly system: boolean,
    public readonly sedeScoped: boolean,
    public readonly lockVersion: number,
    public readonly updatedBy: string,
    public readonly updatedAt: Date | null
  ) {}

  get isAdmin(): boolean {
    return this.key === ADMIN_ROL_KEY
  }

  get editable(): boolean {
    return !this.isAdmin
  }

  get deletable(): boolean {
    return !this.system
  }
}
