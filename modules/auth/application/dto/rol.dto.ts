import { type RolEntity } from "@/modules/auth/domain/rol.entity"
import {
  isAccionDe,
  isRecurso,
  normalizePermissions,
  type PermissionSet,
} from "@/shared/domain/authorization/permission-statement"
import { z } from "zod"

export const PermissionSetSchema = z
  .record(z.string(), z.array(z.string()))
  .superRefine((value, ctx) => {
    for (const [recurso, acciones] of Object.entries(value)) {
      if (!isRecurso(recurso)) {
        ctx.addIssue({
          code: "custom",
          path: [recurso],
          message: `Recurso desconocido: ${recurso}`,
        })
        continue
      }
      for (const accion of acciones) {
        if (!isAccionDe(recurso, accion)) {
          ctx.addIssue({
            code: "custom",
            path: [recurso],
            message: `Acción "${accion}" no válida para ${recurso}`,
          })
        }
      }
    }
  })
  .transform((value): PermissionSet => normalizePermissions(value))

export const RolKeySchema = z
  .string()
  .trim()
  .regex(
    /^[a-z][a-zA-Z0-9-]{1,39}$/,
    "Usa entre 2 y 40 caracteres: letras, números o guiones, empezando por minúscula"
  )

export const RolKeyParamSchema = z.object({ key: RolKeySchema })

const baseFields = {
  name: z.string().trim().min(2, "El nombre es requerido").max(60),
  description: z.string().trim().max(240).default(""),
  sedeScoped: z.boolean().default(false),
  permissions: PermissionSetSchema,
}

export const CreateRolSchema = z.object({ key: RolKeySchema, ...baseFields })

export const UpdateRolSchema = z.object({
  ...baseFields,
  lockVersion: z.number().int().min(0),
})

export type CreateRolDTO = z.infer<typeof CreateRolSchema>
export type UpdateRolDTO = z.infer<typeof UpdateRolSchema>

export interface RolResponseDTO {
  key: string
  name: string
  description: string
  permissions: PermissionSet
  system: boolean
  sedeScoped: boolean
  editable: boolean
  deletable: boolean
  usuarios: number
  lockVersion: number
  updatedBy: string
  updatedAt: string | null
}

export function toRolDTO(entity: RolEntity, usuarios: number): RolResponseDTO {
  return {
    key: entity.key,
    name: entity.name,
    description: entity.description,
    permissions: entity.permissions,
    system: entity.system,
    sedeScoped: entity.sedeScoped,
    editable: entity.editable,
    deletable: entity.deletable,
    usuarios,
    lockVersion: entity.lockVersion,
    updatedBy: entity.updatedBy,
    updatedAt: entity.updatedAt?.toISOString() ?? null,
  }
}
