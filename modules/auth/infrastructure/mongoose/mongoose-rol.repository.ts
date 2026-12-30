import { RolEntity } from "@/modules/auth/domain/rol.entity"
import {
  type CreateRolData,
  type IRolRepository,
  type UpdateRolData,
} from "@/modules/auth/domain/rol.repository"
import {
  normalizePermissions,
  type PermissionSet,
} from "@/shared/domain/authorization/permission-statement"
import {
  findSystemRole,
  SYSTEM_ROLES,
  type SystemRoleDefinition,
} from "@/shared/domain/authorization/system-roles"
import {
  type RolDocument,
  RolModel,
} from "@/shared/infrastructure/auth/rol.schema"

type RolLean = Omit<RolDocument, "createdAt" | "updatedAt"> & {
  updatedAt?: Date
}

function toEntity(doc: RolLean): RolEntity {
  return new RolEntity(
    doc.key,
    doc.name,
    doc.description ?? "",
    normalizePermissions(doc.permissions),
    doc.system,
    doc.sedeScoped,
    doc.lockVersion ?? 0,
    doc.updatedBy ?? "",
    doc.updatedAt ?? null
  )
}

function fromDefinition(def: SystemRoleDefinition): RolEntity {
  return new RolEntity(
    def.key,
    def.name,
    def.description,
    def.permissions,
    true,
    def.sedeScoped,
    0,
    "",
    null
  )
}

function toStored(permissions: PermissionSet): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(permissions).map(([recurso, acciones]) => [
      recurso,
      [...(acciones ?? [])],
    ])
  )
}

const SYSTEM_ORDER = new Map(SYSTEM_ROLES.map((r, i) => [r.key, i]))

export class MongooseRolRepository implements IRolRepository {
  async findAll(): Promise<RolEntity[]> {
    const docs = await RolModel.find().lean()
    const persisted = docs.map(toEntity)
    const keys = new Set(persisted.map((r) => r.key))
    const pendientes = SYSTEM_ROLES.filter((d) => !keys.has(d.key)).map(
      fromDefinition
    )
    return [...persisted, ...pendientes].sort((a, b) => {
      const oa = SYSTEM_ORDER.get(a.key) ?? Number.MAX_SAFE_INTEGER
      const ob = SYSTEM_ORDER.get(b.key) ?? Number.MAX_SAFE_INTEGER
      return oa - ob || a.name.localeCompare(b.name, "es")
    })
  }

  async findByKey(key: string): Promise<RolEntity | null> {
    const persisted = await this.findPersistedByKey(key)
    if (persisted) return persisted
    const def = findSystemRole(key)
    return def ? fromDefinition(def) : null
  }

  async findPersistedByKey(key: string): Promise<RolEntity | null> {
    const doc = await RolModel.findOne({ key }).lean()
    return doc ? toEntity(doc) : null
  }

  async create(data: CreateRolData): Promise<RolEntity> {
    const doc = await RolModel.create({
      ...data,
      permissions: toStored(data.permissions),
      updatedBy: data.createdBy,
      lockVersion: 0,
    })
    return toEntity(doc.toObject())
  }

  async update(
    key: string,
    expectedLockVersion: number,
    data: UpdateRolData
  ): Promise<RolEntity | null> {
    const doc = await RolModel.findOneAndUpdate(
      { key, lockVersion: expectedLockVersion },
      {
        $set: { ...data, permissions: toStored(data.permissions) },
        $inc: { lockVersion: 1 },
      },
      { returnDocument: "after" }
    ).lean()
    if (doc) return toEntity(doc)

    const def = findSystemRole(key)
    const existe = await RolModel.exists({ key })
    if (def && !existe && expectedLockVersion === 0) {
      const created = await RolModel.create({
        key,
        system: true,
        createdBy: data.updatedBy,
        lockVersion: 1,
        ...data,
        permissions: toStored(data.permissions),
      })
      return toEntity(created.toObject())
    }
    return null
  }

  async delete(key: string): Promise<void> {
    await RolModel.deleteOne({ key, system: false })
  }
}
