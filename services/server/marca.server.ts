import { toGlobalPlain } from "@/lib/global.functions"
import { marcaFactory } from "@/modules/marca/factories/marca.factory"
import { connectDB } from "@/shared/infrastructure/connection"
import { type MarcaType } from "@/types/api.types"
import "server-only"

export const marcaServerService = {
  getActive: async (): Promise<MarcaType[]> => {
    await connectDB()
    const { getActive } = marcaFactory()
    const data = await getActive.execute()
    return toGlobalPlain(data)
  },
}
