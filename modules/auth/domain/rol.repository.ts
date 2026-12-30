import { type RolEntity } from "@/modules/auth/domain/rol.entity"
import { type PermissionSet } from "@/shared/domain/authorization/permission-statement"

export interface CreateRolData {
  key: string
  name: string
  description: string
  permissions: PermissionSet
  system: boolean
  sedeScoped: boolean
  createdBy: string
}

export interface UpdateRolData {
  name: string
  description: string
  permissions: PermissionSet
  sedeScoped: boolean
  updatedBy: string
}

export interface IRolRepository {
  findAll(): Promise<RolEntity[]>
  findByKey(key: string): Promise<RolEntity | null>
  findPersistedByKey(key: string): Promise<RolEntity | null>
  create(data: CreateRolData): Promise<RolEntity>
  update(
    key: string,
    expectedLockVersion: number,
    data: UpdateRolData
  ): Promise<RolEntity | null>
  delete(key: string): Promise<void>
}

export interface IRolAccessCache {
  invalidate(key: string): void
}
