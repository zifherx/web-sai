import { BitacoraFiltersSchema } from "@/modules/bitacora/application/dto/bitacora.dto"
import { bitacoraFactory } from "@/modules/bitacora/infrastructure/bitacora.factory"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { type NextRequest } from "next/server"

/**
 * GET /api/bitacora
 *
 * Registros de auditoría de llamadas a Novaly. Solo CMS autenticado.
 * Tier por defecto con sesión: "cms-read" (20/60s por userId).
 *
 * Filtros opcionales: from, to (ISO), responseCode (HTTP status).
 * Ordenados por fecha de creación descendente.
 */
export function getAllBitacorasHandler(req: NextRequest) {
  return apiHandler(req, { access: { bitacora: ["read"] } }, async () => {
    const filtersDTO = BitacoraFiltersSchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )
    const data = await bitacoraFactory().getAll.execute(filtersDTO)
    return ResponseFactory.success(data, "Bitácoras obtenidas")
  })
}
