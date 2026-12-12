import { vehiculoFactory } from "@/modules/vehiculo/infrastructure/vehiculo.factory"
import { connectDB } from "@/shared/infrastructure/connection"
import { toPlain } from "@/shared/presentation/to-plain"
import { type VehiculoType } from "@/types/api.types"
import "server-only"

export const vehiculoQueries = {
  getByMarca: async (marcaId: string): Promise<VehiculoType[]> => {
    await connectDB()
    return toPlain(await vehiculoFactory().getByMarca.execute(marcaId))
  },
  getBySlug: async (slug: string): Promise<VehiculoType> => {
    await connectDB()
    return toPlain(await vehiculoFactory().getBySlug.execute(slug))
  },
}
