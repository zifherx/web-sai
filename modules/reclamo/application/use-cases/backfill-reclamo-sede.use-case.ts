import {
  type IReclamoRepository,
  type ISedeLookupPort,
} from "@/modules/reclamo/domain/reclamo.repository"

export interface BackfillReclamoSedeResult {
  revisados: number
  actualizados: number
  /** Reclamos cuyo código HR no corresponde a ninguna sede (máx. 50). */
  sinCoincidencia: { numeroReclamo: string; sedeCodexHR: string }[]
}

/**
 * Migración A1, idempotente: asigna `sedeId` a los reclamos que no lo tienen,
 * a partir de su `sedeCodexHR`. Los que no se puedan resolver se reportan.
 */
export class BackfillReclamoSedeUseCase {
  constructor(
    private readonly repository: IReclamoRepository,
    private readonly sedes: ISedeLookupPort
  ) {}

  async execute(): Promise<BackfillReclamoSedeResult> {
    const pendientes = await this.repository.findSinSede()
    const cache = new Map<string, string | null>()
    const sinCoincidencia: BackfillReclamoSedeResult["sinCoincidencia"] = []
    let actualizados = 0

    for (const reclamo of pendientes) {
      const cacheKey = `${reclamo.sedeCodexHR}|${reclamo.sedeCompra}`
      if (!cache.has(cacheKey)) {
        cache.set(
          cacheKey,
          await this.sedes.findSedeIdByCodexHR(
            reclamo.sedeCodexHR,
            reclamo.sedeCompra
          )
        )
      }
      const sedeId = cache.get(cacheKey)
      if (sedeId) {
        await this.repository.asignarSede(reclamo.id, sedeId)
        actualizados++
      } else if (sinCoincidencia.length < 50) {
        sinCoincidencia.push({
          numeroReclamo: reclamo.numeroReclamo,
          sedeCodexHR: reclamo.sedeCodexHR,
        })
      }
    }

    return { revisados: pendientes.length, actualizados, sinCoincidencia }
  }
}
