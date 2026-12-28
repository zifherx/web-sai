import { IdParamSchema } from "@/shared/application/validation/object-id.schema"
import z from "zod/v3"

export const VALID_AREAS = [
  "Comercial",
  "Corporativo",
  "Reclamos",
  "Citas",
  "General",
] as const

export const CreateSystemEmailSchema = z.object({
  area: z.string().min(1, "El área es requerida"),
  email: z.string().email("Email inválido"),
  isActive: z.boolean().default(true),
})

export const SystemEmailIdSchema = IdParamSchema

export const SystemEmailAreaSchema = z.object({
  area: z.string().min(1, "El área es requerida"),
})

export type CreateSystemEmailDTO = z.infer<typeof CreateSystemEmailSchema>

export type SystemEmailResponseDTO = {
  id: string
  area: string
  email: string
  isActive: boolean
  createdBy: string
  createdAt?: string
  updatedAt?: string
}

export type SystemEmailByAreaResponseDTO = {
  area: string
  email: string
}
