import {
  CitaFiltersSchema,
  CitaIdSchema,
  CreateCitaSchema,
} from "@/modules/cita/application/dto/cita.dto"
import { citaFactory } from "@/modules/cita/infrastructure/cita.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>
/**
 * GET /api/cita
 *
 * Filtros opcionales: sedeId, tipoServicio, from, to.
 * Un rol por sede solo ve sus sedes (el filtro `sedeId` no amplía su alcance).
 */
export function getAllCitasHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { cita: ["read"] }, tier: "authenticated" },
    async ({ scope }) => {
      const filtersDTO = CitaFiltersSchema.parse(
        Object.fromEntries(req.nextUrl.searchParams)
      )
      const data = await citaFactory().getAll.execute(filtersDTO, scope)
      return ResponseFactory.success(data, "Citas obtenidas")
    }
  )
}

/**
 * GET /api/cita/[id]
 *
 * Detalle de una cita con todos sus campos populados.
 */
export function getCitaByIdHandler(req: NextRequest, ctx: IdContext) {
  return apiHandler(
    req,
    { access: { cita: ["read"] }, tier: "authenticated" },
    async ({ scope }) => {
      const { id } = CitaIdSchema.parse(await ctx.params)
      const data = await citaFactory().getById.execute(id, scope)
      return ResponseFactory.success(data, "Cita obtenida")
    }
  )
}

/**
 * POST /api/cita
 *
 * Agenda una cita de servicio técnico. El use-case hace upsert del cliente
 * y genera el mensaje de WhatsApp.
 */
export function createCitaHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write" },
    async () => {
      const body = CreateCitaSchema.parse(await req.json())
      const data = await citaFactory().create.execute(body)
      return ResponseFactory.created(data, "Cita agendada exitosamente")
    }
  )
}
