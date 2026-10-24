import { toGlobalPlain } from "@/lib/global.functions"
import { vehiculoFactory } from "@/modules/vehiculo/factories/vehiculo.factory"
import { connectDB } from "@/shared/infrastructure/connection"
import { type VehiculoType } from "@/types/api.types"
import "server-only"

export const vehiculoServerService = {
  getByMarca: async (marcaId: string): Promise<VehiculoType[]> => {
    await connectDB()
    const { getByMarca } = vehiculoFactory()
    const data = await getByMarca.execute(marcaId)
    return toGlobalPlain(data)
  },
}
