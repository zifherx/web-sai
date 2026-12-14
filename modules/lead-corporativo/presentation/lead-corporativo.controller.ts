import {
  CreateLeadCorporativoSchema,
  LeadCorporativoFiltersSchema,
  LeadCorporativoIdSchema,
} from "@/modules/lead-corporativo/application/dto/lead-corporativo.dto"
import { leadCorporativoFactory } from "@/modules/lead-corporativo/infrastructure/lead-corporativo.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type RouteContext } from "@/shared/presentation/http/route-context"
import { type NextRequest } from "next/server"

type IdContext = RouteContext<{ id: string }>

/**
 * GET /api/lead-corporativo
 *
 * Filtros opcionales: marcaId, ciudad, sector.
 */
export function getAllLeadsCorporativosHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { leadCorporativo: ["read"] }, tier: "authenticated" },
    async () => {
      const filtersDTO = LeadCorporativoFiltersSchema.parse(
        Object.fromEntries(req.nextUrl.searchParams)
      )
      const data = await leadCorporativoFactory().getAll.execute(filtersDTO)
      return ResponseFactory.success(data, "Leads corporativos obtenidos")
    }
  )
}

/**
 * GET /api/lead-corporativo/[id]
 */
export function getLeadCorporativoByIdHandler(
  req: NextRequest,
  ctx: IdContext
) {
  return apiHandler(
    req,
    { access: { leadCorporativo: ["read"] }, tier: "authenticated" },
    async () => {
      const { id } = LeadCorporativoIdSchema.parse(await ctx.params)
      const data = await leadCorporativoFactory().getById.execute(id)
      return ResponseFactory.success(data, "Lead corporativo obtenido")
    }
  )
}

/**
 * POST /api/lead-corporativo
 */
export function createLeadCorporativoHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: "public", tier: "public-write" },
    async () => {
      const body = CreateLeadCorporativoSchema.parse(await req.json())
      const data = await leadCorporativoFactory().create.execute(body)
      return ResponseFactory.created(
        data,
        "Lead corporativo registrado exitosamente"
      )
    }
  )
}
