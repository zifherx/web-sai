import { type MarcaRef } from "@/modules/sede/domain/sede.entity"
import {
  IdParamSchema,
  objectId,
  optionalObjectId,
} from "@/shared/application/validation/object-id.schema"
import z from "zod"

const horarioFields = {
  scheduleRegular: z.string().trim(),
  scheduleExtended: z.string().trim(),
}

const HorarioVentasSchema = z.object({
  scheduleRegular: horarioFields.scheduleRegular.min(
    1,
    "El horario regular es requerido"
  ),
  scheduleExtended: horarioFields.scheduleExtended,
})

const HorarioTallerSchema = z.object(horarioFields)

const CoordenadasSchema = z.object({
  latitud: z.string().trim().min(1, "Latitud es requerida"),
  longitud: z.string().trim().min(1, "Longitud es requerida"),
})

/** Booleano de query string: "true"/"false" (z.coerce.boolean convertía "false" en true). */
const queryBoolean = z
  .enum(["true", "false"])
  .transform((value) => value === "true")
  .optional()

/**
 * Campos de una sede SIN valores por defecto. Importante para el PATCH: con
 * `.default()`, `.partial()` los vuelve a inyectar y un `{ isActive: false }`
 * borraba marcas, isTaller, celular y horario de taller.
 */
const sedeFields = {
  name: z.string().trim().min(1, "El nombre es requerido"),
  slug: z
    .string()
    .trim()
    .min(1, "El slug es requerido")
    .regex(/^[a-z0-9-]+$/, "Solo minúsculas, números y guiones"),
  idTiendaNovaly: z.coerce.number().int().min(0).max(15, "No puede exceder 15"),
  codexHR: z
    .string()
    .trim()
    .min(3, "Debe tener al menos 3 caracteres")
    .toLowerCase(),
  imageUrl: z.url("Debe ser una URL válida").or(z.literal("")),
  ciudad: z.string().trim().min(1, "La ciudad es requerida"),
  address: z.string().trim().min(1, "La dirección es requerida"),
  scheduleRegular: z.string().trim(),
  scheduleExtended: z.string().trim(),
  horarioVentas: HorarioVentasSchema,
  horarioTaller: HorarioTallerSchema,
  linkHowArrived: z.url("Debe ser una URL válida"),
  coordenadasMapa: CoordenadasSchema,
  celularCitas: z.string().trim(),
  correoCitas: z.email("Correo de citas inválido"),
  isTaller: z.boolean(),
  isActive: z.boolean(),
  marcasDisponiblesVentas: z.array(objectId("ID de marca inválido")),
  marcasDisponiblesTaller: z.array(objectId("ID de marca inválido")),
}

/** Un taller necesita su horario de taller; una sede solo de ventas, no. */
function horarioTallerRule(
  data: { isTaller?: boolean; horarioTaller?: { scheduleRegular?: string } },
  ctx: z.RefinementCtx
) {
  if (data.isTaller && !data.horarioTaller?.scheduleRegular?.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["horarioTaller", "scheduleRegular"],
      message: "El horario de taller es requerido para un taller",
    })
  }
}

const VACIO = { scheduleRegular: "", scheduleExtended: "" }

export const CreateSedeSchema = z
  .object({
    ...sedeFields,
    imageUrl: sedeFields.imageUrl.default(""),
    scheduleRegular: sedeFields.scheduleRegular.default(""),
    scheduleExtended: sedeFields.scheduleExtended.default(""),
    horarioTaller: sedeFields.horarioTaller.default(VACIO),
    celularCitas: sedeFields.celularCitas.default(""),
    isTaller: sedeFields.isTaller.default(false),
    isActive: sedeFields.isActive.default(true),
    marcasDisponiblesVentas: sedeFields.marcasDisponiblesVentas.default([]),
    marcasDisponiblesTaller: sedeFields.marcasDisponiblesTaller.default([]),
  })
  .superRefine(horarioTallerRule)

/** PATCH parcial: solo cambia lo que se envía. */
export const UpdateSedeSchema = z
  .object(sedeFields)
  .partial()
  .superRefine(horarioTallerRule)

export const SedeIdSchema = IdParamSchema

export const SedeSlugSchema = z.object({
  slug: z.string().min(1, "El slug es requerido"),
})

export const SedeFiltersSchema = z.object({
  ciudad: z.string().optional(),
  isActive: queryBoolean,
  isTaller: queryBoolean,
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

/** Lo que envía el CMS al crear o editar (antes de aplicar defaults). */
export type SedePayloadDTO = z.input<typeof CreateSedeSchema>
