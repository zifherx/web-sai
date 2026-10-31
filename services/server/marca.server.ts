import { toGlobalPlain } from "@/lib/global.functions"
import { marcaFactory } from "@/modules/marca/infrastructure/marca.factory"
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
  getBySlug: async (slug: string): Promise<MarcaType> => {
    await connectDB()
    const { getBySlug } = marcaFactory()
    const data = await getBySlug.execute(slug)
    return toGlobalPlain(data)
  },
}
