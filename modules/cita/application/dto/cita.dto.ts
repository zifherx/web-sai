import {
  IdParamSchema,
  objectId,
  optionalObjectId,
} from "@/shared/application/validation/object-id.schema"
import { z } from "zod"

export const CreateCitaSchema = z.object({
  // Datos del cliente (upsert por numeroDocumento)
  nombres: z.string().min(2, "El nombre es requerido"),
  tipoDocumento: z.string().min(1, "El tipo de documento es requerido"),
  numeroDocumento: z.string().min(8).max(15),
  celular: z.string().regex(/^9\d{8}$/, "Celular inválido"),
  email: z.string().email("Email inválido"),
  // Vehículo
  placa: z.string().min(1, "La placa es requerida"),
  kilometraje: z.string().min(1, "El kilometraje es requerido"),
  // IDs directos desde los selects del frontend
  marcaId: objectId("ID de marca inválido"),
  modeloId: z.string().optional().default(""), // opcional si es servicio sin modelo
  marcaFlat: z.string().min(1, "La marca es requerida"),
  modeloFlat: z.string().optional().default(""),
  // Servicio
  sedeId: objectId("ID de sede inválido"),
  ciudadSede: z.string().min(1, "La ciudad es requerida"),
  tipoServicio: z.string().min(1, "El tipo de servicio es requerido"),
  comentario: z.string().optional().default(""),
})

export const CitaIdSchema = IdParamSchema

export const CitaFiltersSchema = z.object({
  sedeId: optionalObjectId("ID de sede inválido"),
  tipoServicio: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
})

export type CreateCitaDTO = z.infer<typeof CreateCitaSchema>
export type CitaFiltersDTO = z.infer<typeof CitaFiltersSchema>

// ─── DTO de respuesta ─────────────────────────────────────────

export type CitaResponseDTO = {
  id: string
  clienteId: string
  placa: string
  kilometraje: string
  marcaId: string
  modeloId: string
  marcaFlat: string
  modeloFlat: string
  sedeId: string
  ciudadSede: string
  tipoServicio: string
  comentario: string
  whatsappMessage: string
  whatsappContact: string
  // Populated — solo en lecturas
  cliente?: {
    id: string
    name: string
    tipoDocumento: string
    numeroDocumento: string
    celular: string
    email: string
  }
  marca?: {
    id: string
    name: string
    slug: string
    imageUrl: string
  }
  modelo?: {
    id: string
    name: string
    slug: string
    imageUrl: string
  }
  concesionario?: {
    id: string
    name: string
    ciudad: string
    codexHR: string
    address: string
    celularCitas: string
  }
  createdAt?: string
  updatedAt?: string
}
