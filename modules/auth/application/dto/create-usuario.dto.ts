import { type IUsuario } from "@/modules/auth/application/dto/usuario.dto"
import { objectId } from "@/shared/application/validation/object-id.schema"
import { ROLES_USUARIO } from "@/shared/domain/rol-usuario"
import z from "zod"

export const createUsuarioSchema = z
  .object({
    email: z.email(),
    password: z.string().min(8),
    nombre: z.string().min(2),
    rol: z.enum(ROLES_USUARIO),
    sedeId: objectId("Sede inválida").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.rol === "sede" && !data.sedeId) {
      ctx.addIssue({
        code: "custom",
        path: ["sedeId"],
        message: "El rol sede requiere una sede asignada",
      })
    }
  })
  .transform((data) => ({
    ...data,
    sedeId: data.rol === "sede" ? (data.sedeId ?? null) : null,
  }))

export type CreateUsuarioInput = z.infer<typeof createUsuarioSchema>

export interface CreateUsuarioOutput {
  usuario: IUsuario
}
