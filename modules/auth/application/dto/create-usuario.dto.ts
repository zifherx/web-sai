import { RolKeySchema } from "@/modules/auth/application/dto/rol.dto"
import { type IUsuario } from "@/modules/auth/application/dto/usuario.dto"
import { objectId } from "@/shared/application/validation/object-id.schema"
import z from "zod"

const sedeIdsSchema = z
  .array(objectId("Sede inválida"))
  .max(50)
  .default([])
  .transform((ids) => [...new Set(ids)])

export const createUsuarioSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  nombre: z.string().trim().min(2),
  rol: RolKeySchema,
  sedeIds: sedeIdsSchema,
})

export const updateUsuarioSchema = z.object({
  nombre: z.string().trim().min(2).optional(),
  rol: RolKeySchema,
  sedeIds: sedeIdsSchema,
})

export type CreateUsuarioInput = z.infer<typeof createUsuarioSchema>
export type UpdateUsuarioInput = z.infer<typeof updateUsuarioSchema>

export interface CreateUsuarioOutput {
  usuario: IUsuario
}
