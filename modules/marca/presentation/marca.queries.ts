import { marcaFactory } from "@/modules/marca/infrastructure/marca.factory"
import { connectDB } from "@/shared/infrastructure/connection"
import { toPlain } from "@/shared/presentation/to-plain"
import { type MarcaType } from "@/types/api.types"
import "server-only"

export const marcaQueries = {
  getActive: async (): Promise<MarcaType[]> => {
    await connectDB()
    return toPlain(await marcaFactory().getActive.execute())
  },
  getBySlug: async (slug: string): Promise<MarcaType> => {
    await connectDB()
    return toPlain(await marcaFactory().getBySlug.execute(slug))
  },
}
