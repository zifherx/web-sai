import { type ISedeLookupPort } from "@/modules/reclamo/domain/reclamo.repository"
import { SedeModel } from "@/modules/sede/infrastructure/mongoose/sede.schema"

export class MongooseSedeLookupAdapter implements ISedeLookupPort {
  async findSedeIdByCodexHR(
    codexHR: string,
    sedeCompra?: string
  ): Promise<string | null> {
    const codigo = codexHR.trim().toLowerCase()
    if (!codigo) return null

    const sedes = await SedeModel.find({ codexHR: codigo })
      .select({ _id: 1, name: 1 })
      .lean<{ _id: { toString(): string }; name: string }[]>()

    if (sedes.length === 1) return sedes[0]._id.toString()
    if (sedes.length > 1 && sedeCompra) {
      const nombre = normalizar(sedeCompra)
      const coincidencias = sedes.filter((s) => normalizar(s.name) === nombre)
      if (coincidencias.length === 1) return coincidencias[0]._id.toString()
    }
    return null
  }
}

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
}
