import {
  IdParamSchema,
  optionalObjectId,
} from "@/shared/application/validation/object-id.schema"
import z from "zod"

export const CreateLeadCorporativoSchema = z.object({
  // Datos de contacto
  nombres: z.string().min(2, "Nombre requerido"),
  apellidos: z.string().optional(),
  dni: z.string().optional().default(""),
  correoElectronico: z.string().email("Email inválido"),
  celular: z.string().regex(/^9\d{8}$/, "Celular inválido"),
  // Datos de empresa
  razonSocial: z.string().optional().default(""),
  ruc: z.string().optional().default(""),
  // Información adicional
  marcaId: z.string().optional().default(""),
  marcaText: z.string().optional().default(""),
  ciudad: z.string().optional().default(""),
  intencionCompra: z.string().optional().default(""),
  sector: z.string().optional().default(""),
})

export const LeadCorporativoIdSchema = IdParamSchema

export const LeadCorporativoFiltersSchema = z.object({
  marcaId: optionalObjectId("ID de marca inválido"),
  ciudad: z.string().optional(),
  sector: z.string().optional(),
})

export type CreateLeadCorporativoDTO = z.infer<
  typeof CreateLeadCorporativoSchema
>
export type LeadCorporativoFiltersDTO = z.infer<
  typeof LeadCorporativoFiltersSchema
>

export type LeadCorporativoResponseDTO = {
  id: string
  nombres: string
  apellidos: string
  dni: string
  correoElectronico: string
  celular: string
  razonSocial: string
  ruc: string
  marcaId: string
  marcaText: string
  ciudad: string
  intencionCompra: string
  sector: string
  createdAt?: string
  updatedAt?: string
}
