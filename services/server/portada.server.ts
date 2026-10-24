import { toGlobalPlain } from "@/lib/global.functions"
import { portadaFactory } from "@/modules/portada/factories/portada.factory"
import { connectDB } from "@/shared/infrastructure/connection"
import { type PortadaType } from "@/types"
import "server-only"

export const portadaServerService = {
  getActive: async (): Promise<PortadaType[]> => {
    await connectDB()
    const { getActive } = portadaFactory()
    const data = getActive.execute()
    return toGlobalPlain(data)
  },
}
