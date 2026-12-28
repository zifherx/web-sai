import { type MarcaRef } from "@/modules/sede/domain/sede.entity"
import {
  IdParamSchema,
  objectId,
  optionalObjectId,
} from "@/shared/application/validation/object-id.schema"
import z from "zod"

const HorarioSchema = z.object({
  scheduleRegular: z.string().min(1, "El horario regular es requerido"),
  scheduleExtended: z.string().min(1, "El horario extendido es requerido"),
})

const CoordenadasSchema = z.object({
  latitud: z.string().min(1, "Latitud es requerida"),
  longitud: z.string().min(1, "Longitud es requerida"),
})

export const CreateSedeSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").trim(),
  slug: z
    .string()
    .min(1, "El slug es requerido")
    .regex(/^[a-z0-9-]+$/, "Solo minúsculas, números y guiones"),
  idTiendaNovaly: z.coerce.number().min(0).max(15, "No puede exceder 15"),
  codexHR: z.string().min(3, "Debe tener al menos 3 caracteres").toLowerCase(),
  imageUrl: z.string().url("Debe ser una URL válida").or(z.literal("")),
  ciudad: z.string().min(1, "La ciudad es requerida"),
  address: z.string().min(1, "La dirección es requerida"),
  scheduleRegular: z
    .string()
    .min(1, "El horario regular es requerido")
    .optional(),
  scheduleExtended: z
    .string()
    .min(1, "El horario extendido es requerido")
    .optional(),
  horarioVentas: HorarioSchema,
  horarioTaller: HorarioSchema,
  linkHowArrived: z.string().url("Debe ser una URL válida"),
  coordenadasMapa: CoordenadasSchema,
  celularCitas: z.string().default(""),
  correoCitas: z.email("Correo de citas inválido"),
  isTaller: z.boolean().default(false),
  isActive: z.boolean().default(true),
  marcasDisponiblesVentas: z
    .array(objectId("ID de marca inválido"))
    .default([]),
  marcasDisponiblesTaller: z
    .array(objectId("ID de marca inválido"))
    .default([]),
})

export const UpdateSedeSchema = CreateSedeSchema.partial()

export const SedeIdSchema = IdParamSchema

export const SedeSlugSchema = z.object({
  slug: z.string().min(1, "El slug es requerido"),
})

export const SedeFiltersSchema = z.object({
  ciudad: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
  isTaller: z.coerce.boolean().optional(),
  marcaVentaId: optionalObjectId("ID de marca inválido"),
  marcaTallerId: optionalObjectId("ID de marca inválido"),
})

export type CreateSedeDTO = z.infer<typeof CreateSedeSchema>
export type UpdateSedeDTO = z.infer<typeof UpdateSedeSchema>
export type SedeFiltersDTO = z.infer<typeof SedeFiltersSchema>

export type CoordenadasResponseDTO = {
  latitud: string
  longitud: string
}

export type HorarioResponseDTO = {
  scheduleRegular: string
  scheduleExtended: string
}

export type SedeResponseDTO = {
  id: string
  name: string
  slug: string
  idTiendaNovaly: number
  codexHR: string
  imageUrl: string
  ciudad: string
  address: string
  scheduleRegular: string
  scheduleExtended: string
  horarioVentas: HorarioResponseDTO
  horarioTaller: HorarioResponseDTO
  linkHowArrived: string
  marcasDisponiblesVentas: MarcaRef[]
  marcasDisponiblesTaller: MarcaRef[]
  coordenadasMapa: CoordenadasResponseDTO
  celularCitas: string
  correoCitas: string
  isTaller: boolean
  isActive: boolean
  createdBy: string
  createdAt?: string
  updatedAt?: string
}
