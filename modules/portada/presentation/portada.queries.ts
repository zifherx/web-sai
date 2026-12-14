//aquí iran los services(Server-only) RSC
import { portadaFactory } from "@/modules/portada/infrastructure/portada.factory"
import { connectDB } from "@/shared/infrastructure/connection"
import { toPlain } from "@/shared/presentation/to-plain"
import { type PortadaType } from "@/types/api.types"
import "server-only"

export const portadaQueries = {
  getActive: async (): Promise<PortadaType[]> => {
    await connectDB()
    return toPlain(await portadaFactory().getActive.execute())
  },
}
